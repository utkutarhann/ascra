import Foundation
import Security
import Capacitor

// Only the masked identity crosses the Capacitor bridge. The device-specific
// session and the selected project are kept separate from journal encryption.
@objc(AscraAccount)
final class AscraAccount: CAPPlugin, CAPBridgedPlugin {
    let identifier = "AscraAccount"
    let jsName = "AscraAccount"
    let pluginMethods: [CAPPluginMethod] = [CAPPluginMethod(name: "action", returnType: CAPPluginReturnPromise)]

    private struct Config: Decodable {
        let url: String
        let key: String
        let channels: [String]
    }
    private struct Session: Codable {
        let token: String
        let masked: String
        let channel: String
        let expires: Date
    }
    private struct Pending {
        let channel: String
        let value: String
        let masked: String
        let expires: Date
        var attempts = 0
        var field: String { channel == "sms" ? "phone" : "email" }
    }
    private final class NoRedirect: NSObject, URLSessionTaskDelegate {
        func urlSession(_ session: URLSession, task: URLSessionTask,
                        willPerformHTTPRedirection response: HTTPURLResponse,
                        newRequest request: URLRequest, completionHandler: @escaping (URLRequest?) -> Void) {
            completionHandler(nil)
        }
    }
    private let network = URLSession(configuration: .ephemeral, delegate: NoRedirect(), delegateQueue: nil)
    private let config: Config? = {
        guard let file = Bundle.main.url(forResource: "provider", withExtension: "json", subdirectory: "public"),
              let data = try? Data(contentsOf: file),
              let config = try? JSONDecoder().decode(Config.self, from: data),
              config.url.range(of: #"^https://[a-z0-9-]+\.supabase\.co$"#, options: .regularExpression) != nil,
              config.key.hasPrefix("sb_publishable_") else { return nil }
        return config
    }()
    private var challenge: Pending?
    private var busy = false
    private var retry = Date.distantPast
    private var query: [String: Any] {
        [kSecClass as String: kSecClassGenericPassword,
         kSecAttrService as String: (Bundle.main.bundleIdentifier ?? "Ascra") + ".account",
         kSecAttrAccount as String: config?.url ?? "off"]
    }

    private func forget() -> Bool {
        let result = SecItemDelete(query as CFDictionary)
        return result == errSecSuccess || result == errSecItemNotFound
    }

    private func session() -> Session? {
        var item = query
        item[kSecReturnData as String] = true
        var value: CFTypeRef?
        guard SecItemCopyMatching(item as CFDictionary, &value) == errSecSuccess,
              let bytes = value as? Data, let stored = try? JSONDecoder().decode(Session.self, from: bytes) else { return nil }
        if stored.expires <= Date() { _ = forget(); return nil }
        return stored
    }

    private func save(_ session: Session) -> Bool {
        guard let data = try? JSONEncoder().encode(session), forget() else { return false }
        var item = query
        item[kSecAttrAccessible as String] = kSecAttrAccessibleWhenUnlockedThisDeviceOnly
        item[kSecValueData as String] = data
        return SecItemAdd(item as CFDictionary, nil) == errSecSuccess
    }

    private func post(_ path: String, body: [String: Any], access: String? = nil,
                      then: @escaping (Int, [String: Any]) -> Void) {
        guard let config, let url = URL(string: config.url + "/auth/v1/" + path),
              let payload = try? JSONSerialization.data(withJSONObject: body) else { then(0, [:]); return }
        var request = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 10)
        request.httpMethod = "POST"
        request.httpBody = payload
        request.setValue(config.key, forHTTPHeaderField: "apikey")
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        if let access { request.setValue("Bearer " + access, forHTTPHeaderField: "Authorization") }
        busy = true
        network.dataTask(with: request) { data, response, _ in
            let status = (response as? HTTPURLResponse)?.statusCode ?? 0
            let obj = (try? JSONSerialization.jsonObject(with: data ?? Data())) as? [String: Any] ?? [:]
            DispatchQueue.main.async {
                self.busy = false
                then(status, obj)
            }
        }.resume()
    }

    @objc func action(_ call: CAPPluginCall) {
        DispatchQueue.main.async { self.handle(call) }
    }

    private func handle(_ call: CAPPluginCall) {
        guard !busy else { call.resolve(["error": "processing"]); return }
        let path = call.getString("path")
        let existing = session()
        if path == "status" {
            var result: [String: Any] = ["mode": config == nil ? "off" : "supabase", "channels": config?.channels ?? []]
            if let existing {
                result["account"] = ["masked": existing.masked, "channel": existing.channel, "expiresAt": existing.expires.timeIntervalSince1970 * 1000] as [String: Any]
            }
            call.resolve(result)
            return
        }
        guard let config else { call.resolve(["error": "unavailable"]); return }
        if path == "logout" {
            challenge = nil
            guard forget() else { call.resolve(["error": "unavailable"]); return }
            guard let existing else { call.resolve(["revoked": true]); return }
            post("logout?scope=local", body: [:], access: existing.token) { status, _ in
                call.resolve(["revoked": (200..<300).contains(status)])
            }
            return
        }
        guard existing == nil else { call.resolve(["error":"signedIn"]); return }
        if path == "request" {
            guard let channel = call.getString("channel"), config.channels.contains(channel),
                  let intent = call.getString("intent"), ["register", "login"].contains(intent),
                  intent == "login" || call.getBool("adult") == true,
                  var value = call.getString("value"), value.utf8.count <= 254 else {
                call.resolve(["error": "invalid"]); return
            }
            let masked: String
            if channel == "sms" {
                value = value.replacingOccurrences(of: #"[\s()-]"#, with: "", options: .regularExpression)
                value = value.replacingOccurrences(of: #"^(\+90|0090|90|0)"#, with: "", options: .regularExpression)
                guard value.range(of: #"^5[0-9]{9}$"#, options: .regularExpression) != nil else {
                    call.resolve(["error": "invalid"]); return
                }
                value = "+90" + value
                masked = "+90 ••• ••• " + String(value.suffix(4))
            } else {
                value = value.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
                guard value.range(of: #"^[a-z0-9._+-]{1,64}@[a-z0-9.-]+\.[a-z]{2,63}$"#, options: .regularExpression) != nil else {
                    call.resolve(["error": "invalid"]); return
                }
                masked = String(value.prefix(1)) + "•••@" + String(value.split(separator: "@").last ?? "")
            }
            guard retry <= Date() else {
                call.resolve(["error": "wait", "retryAfter": max(1, Int(ceil(retry.timeIntervalSinceNow)))]); return
            }
            let pending = Pending(channel: channel, value: value, masked: masked, expires: Date().addingTimeInterval(300))
            var body: [String: Any] = [pending.field: value, "create_user": intent == "register"]
            if channel == "sms" { body["channel"] = "sms" }
            retry = Date().addingTimeInterval(60)
            post("otp", body: body) { status, result in
                if status == 429 { call.resolve(["error": "wait","retryAfter": 60]); return }
                let hidden = intent == "login" && ["otp_disabled","signup_disabled","user_not_found"].contains(result["code"] as? String ?? "")
                guard (200..<300).contains(status) || hidden else { call.resolve(["error": "unavailable"]); return }
                self.challenge = pending
                call.resolve(["masked": masked, "retryAfter": 60, "expiresIn": Int(pending.expires.timeIntervalSinceNow)])
            }
            return
        }
        guard path == "verify", var pending = challenge, pending.expires > Date(), pending.attempts < 5 else {
            challenge = nil
            call.resolve(["error": "expired"]); return
        }
        guard let code = call.getString("code"), code.range(of: #"^[0-9]{6}$"#, options: .regularExpression) != nil else {
            call.resolve(["error": "invalid"]); return
        }
        pending.attempts += 1
        challenge = pending
        let attempt = pending
        post("verify", body: [attempt.field: attempt.value, "token": code, "type": attempt.channel]) { status, result in
            guard attempt.expires > Date() else { self.challenge = nil; call.resolve(["error":"expired"]); return }
            guard (200..<300).contains(status) else {
                if attempt.attempts >= 5 { self.challenge = nil; call.resolve(["error":"expired"]); return }
                if status == 429 { call.resolve(["error":"wait","retryAfter":60]); return }
                call.resolve(["error":[400,401,403,422].contains(status) ? "incorrect" : "unavailable"]); return
            }
            self.challenge = nil
            guard let user = result["user"] as? [String: Any], user["id"] is String,
                  let identity = user[attempt.field] as? String, user[attempt.field + "_confirmed_at"] is String,
                  (attempt.channel == "sms" && !identity.hasPrefix("+") ? "+" + identity : identity.lowercased()) == attempt.value,
                  let token = result["access_token"] as? String, !token.isEmpty,
                  let ttl = result["expires_in"] as? Int, ttl > 0,
                  self.save(Session(token: token, masked: attempt.masked, channel: attempt.channel,
                                    expires: Date().addingTimeInterval(Double(min(3600, ttl))))) else {
                call.resolve(["error":"unavailable"]); return
            }
            call.resolve(["ok":true])
        }
    }
}
