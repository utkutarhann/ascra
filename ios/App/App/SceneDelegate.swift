import UIKit
import Capacitor
import UserNotifications

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    private let cover = UIView()

    func sceneWillResignActive(_ scene: UIScene) {
        guard let window else { return }
        cover.backgroundColor = UIColor(red: 0.043, green: 0.051, blue: 0.059, alpha: 1)
        cover.frame = window.bounds
        cover.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        window.addSubview(cover)
    }

    func sceneDidBecomeActive(_ scene: UIScene) {
        cover.removeFromSuperview()
    }

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = JournalController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}

final class JournalController: CAPBridgeViewController {
    #if targetEnvironment(simulator) && ASC_SMOKE
    // This code is compiled only into the unsigned CI simulator build.
    private var checking = false
    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        if checking { return }
        checking = true
        probe(0)
    }

    private func probe(_ attempts: Int) {
        let script = """
        (() => {
          if (window.ascraProbe) return window.ascraProbe;
          if (!document.querySelector('.poster')) return 'waiting';
          window.ascraProbe = 'waiting';
          (async () => {
            document.querySelector('[data-act=library]').click();
            await new Promise(resolve => setTimeout(resolve, 150));
            const count = document.querySelectorAll('.catalog-items button').length;
            if (count < 122) return 'library-failed';
            if (!window.Capacitor?.Plugins?.AscraDevice) return 'bridge-failed';
            const account = await window.Capacitor.Plugins.AscraAccount.action({path: 'status'});
            if (account.mode !== 'off' || account.channels.length) return 'account-config-failed';
            if (!crypto.subtle || !indexedDB) return 'crypto-unavailable';
            const store = await import('/vault.js');
            const model = await import('/journal-model.js');
            const key = await store.keyFor('simulator-only-test');
            const b = model.emptyBook();
            b.sessions.push(model.makeWorkout(b, model.today()));
            const sealed = await store.seal(b, key);
            const opened = await store.openBook(sealed, 'simulator-only-test');
            return opened.book.sessions.length === 1 ? 'passed' : 'vault-failed';
          })().then(code => { window.ascraProbe = code }).catch(() => { window.ascraProbe = 'javascript-failed' });
          return 'waiting';
        })()
        """
        webView?.evaluateJavaScript(script) { [weak self] result, _ in
            let state = result as? String ?? "waiting"
            if state == "waiting" && attempts < 45 {
                DispatchQueue.main.asyncAfter(deadline: .now() + 1) { self?.probe(attempts + 1) }
                return
            }
            let directory = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
            try? state.write(to: directory.appendingPathComponent("smoke.txt"), atomically: true, encoding: .utf8)
        }
    }
    #endif
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(AscraDevice())
        bridge?.registerPluginInstance(AscraAccount())
    }
}

@objc(AscraDevice)
final class AscraDevice: CAPPlugin, CAPBridgedPlugin {
    let identifier = "AscraDevice"
    let jsName = "AscraDevice"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "shareFile", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "reminderStatus", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setReminder", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stopReminder", returnType: CAPPluginReturnPromise)
    ]
    private let reminderID = "ascra-local-workout"
    private let center = UNUserNotificationCenter.current()

    @objc func reminderStatus(_ call: CAPPluginCall) {
        center.getPendingNotificationRequests { requests in
            let trigger = requests.first { $0.identifier == self.reminderID }?.trigger as? UNCalendarNotificationTrigger
            guard let parts = trigger?.dateComponents, let h = parts.hour, let m = parts.minute else {
                call.resolve(["time": ""])
                return
            }
            call.resolve(["time": String(format: "%02d:%02d", h, m)])
        }
    }

    @objc func stopReminder(_ call: CAPPluginCall) {
        center.removePendingNotificationRequests(withIdentifiers: [reminderID])
        center.removeDeliveredNotifications(withIdentifiers: [reminderID])
        call.resolve()
    }

    @objc func setReminder(_ call: CAPPluginCall) {
        let parts = (call.getString("time") ?? "").split(separator: ":")
        guard parts.count == 2, let h = Int(parts[0]), let m = Int(parts[1]),
              (0...23).contains(h), (0...59).contains(m) else {
            call.reject("Invalid time")
            return
        }
        let tr = call.getString("lang") == "tr"
        center.requestAuthorization(options: [.alert, .sound]) { granted, _ in
            guard granted else { call.reject("Notifications disabled"); return }
            let content = UNMutableNotificationContent()
            content.title = "Ascra"
            content.body = tr ? "Bugünkü planına göz at." : "Check your plan for today."
            content.sound = .default
            let trigger = UNCalendarNotificationTrigger(dateMatching: DateComponents(hour: h, minute: m), repeats: true)
            let request = UNNotificationRequest(identifier: self.reminderID, content: content, trigger: trigger)
            self.center.add(request) { error in
                if error != nil { call.reject("Could not save reminder") } else { call.resolve() }
            }
        }
    }

    @objc func shareFile(_ call: CAPPluginCall) {
        guard let file = call.getString("file"),
              file.range(of: #"^Ascra-[0-9]{4}-[0-9]{2}-[0-9]{2}\.(ascra|csv)$"#, options: .regularExpression) != nil,
              let value = call.getString("contents"), let data = value.data(using: .utf8),
              data.count <= 32 * 1024 * 1024 else {
            call.reject("Invalid export")
            return
        }
        DispatchQueue.main.async {
            guard let controller = self.bridge?.viewController, controller.presentedViewController == nil else {
                call.reject("Unavailable")
                return
            }
            let fm = FileManager.default
            let dir = fm.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
            let url = dir.appendingPathComponent(file)
            do {
                try fm.createDirectory(at: dir, withIntermediateDirectories: true)
                try data.write(to: url, options: [.atomic, .completeFileProtection])
            } catch {
                try? fm.removeItem(at: dir)
                call.reject("Export failed")
                return
            }
            let panel = UIActivityViewController(activityItems: [url], applicationActivities: nil)
            panel.popoverPresentationController?.sourceView = controller.view
            panel.completionWithItemsHandler = { _, _, _, _ in
                try? fm.removeItem(at: dir)
                call.resolve()
            }
            controller.present(panel, animated: true)
        }
    }
}
