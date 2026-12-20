import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto'
import { validMail } from './config.mjs'

const minute = 60000,
  hour = 60 * minute,
  lifetime = 5 * minute,
  resend = minute
const sample = { sms: '+905XXXXX0147', email: 'demo@example.test' }
const random = () => randomBytes(32).toString('base64url')
const hash = (s) => createHash('sha256').update(s).digest('hex')
const keyOf = (channel, value) => hash(channel + '|' + value)
const failure = (status, error, retryAfter) => ({ status, error, retryAfter })
const forbidden = () => failure(403, 'forbidden')
const unavailable = () => failure(503, 'unavailable')
const invalid = () => failure(400, 'invalid')
const blocked = (ms) => failure(429, 'wait', Math.max(1, Math.ceil(ms / 1000)))
const expired = () => failure(410, 'expired')

export function authConfig(env = process.env) {
  const mode = env.AUTH_MODE || 'off'
  const channels = []
  if (mode === 'off') return { mode, channels }
  if (mode === 'demo') {
    if (env.NODE_ENV === 'production') throw Error('Demo accounts are disabled in production')
    return { mode, channels: ['sms', 'email'] }
  }
  if (mode !== 'supabase') throw Error('Unknown AUTH_MODE')
  const url = env.SUPABASE_URL || '',
    key = env.SUPABASE_PUBLISHABLE_KEY || ''
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) || !/^sb_publishable_[a-zA-Z0-9_-]{12,}$/.test(key))
    throw Error('A hosted Supabase URL and a publishable API key are required')
  if (env.AUTH_SMS_ENABLED === '1') channels.push('sms')
  if (env.AUTH_EMAIL_ENABLED === '1') channels.push('email')
  const google = env.AUTH_GOOGLE_ENABLED === '1'
  if ((!channels.length && !google) || !env.SITE_ORIGIN?.startsWith('https://'))
    throw Error('Select a sign-in method and configure SITE_ORIGIN with HTTPS')
  return { mode, channels, url, key, google }
}

function normalize(channel, value) {
  if (typeof value !== 'string' || value.length > 254) throw invalid()
  if (channel === 'email') {
    const mail = value.trim().toLowerCase()
    if (!validMail(mail)) throw invalid()
    return mail
  }
  const digits = value.replace(/[\s()-]/g, '')
  if (digits === sample.sms.slice(3)) return sample.sms
  const local = digits.replace(/^(?:\+90|0090|90|0)/, '')
  if (!/^5\d{9}$/.test(local)) throw invalid()
  return '+90' + local
}
function mask(channel, value) {
  return channel === 'sms'
    ? value.slice(0, -10) + ' ••• ••• ' + value.slice(-4)
    : value.slice(0, 1) + '•••@' + value.split('@')[1]
}

// Supabase Auth REST, deliberately without admin permissions or user-managed redirects.
function supabase({ url, key }, request) {
  async function post(path, body, access) {
    let response
    try {
      response = await request(url + '/auth/v1/' + path, {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(8000),
        headers: {
          apikey: key,
          'Content-Type': 'application/json',
          ...(access ? { Authorization: 'Bearer ' + access } : {}),
        },
        body: JSON.stringify(body),
      })
    } catch {
      throw unavailable()
    }
    if (response.status === 429) throw blocked(minute)
    const result = await response.json().catch(() => null)
    if (!response.ok) {
      // Never turn an unauthenticated sign-in attempt into an account lookup.
      if (path === 'otp' && ['signup_disabled', 'otp_disabled', 'user_not_found'].includes(result?.code))
        return null
      if (path === 'verify' && [400, 401, 403, 422].includes(response.status)) throw failure(400, 'incorrect')
      throw unavailable()
    }
    return result
  }
  const identity = ({ channel, value }) => (channel === 'sms' ? { phone: value } : { email: value })
  return {
    async send(c) {
      await post('otp', {
        ...identity(c),
        create_user: c.intent === 'register',
        ...(c.channel === 'sms' ? { channel: 'sms' } : {}),
      })
    },
    async verify(c, code) {
      const data = await post('verify', { ...identity(c), type: c.channel, token: code })
      const key = c.channel === 'sms' ? 'phone' : 'email'
      const verified = data?.user?.[key]
      if (
        typeof verified !== 'string' ||
        !data.user.id ||
        !data.user[key + '_confirmed_at'] ||
        (key === 'phone' ? '+' + verified.replace(/^\+/, '') : verified.toLowerCase()) !== c.value ||
        typeof data.access_token !== 'string' ||
        !data.access_token ||
        !Number.isInteger(data.expires_in) ||
        data.expires_in < 1
      )
        throw unavailable()
      return { access: data.access_token, ttl: Math.min(hour, data.expires_in * 1000) }
    },
    async exchangeGoogle(code, verifier) {
      const data = await post('token?grant_type=pkce', { auth_code: code, code_verifier: verifier })
      const user = data?.user
      if (
        !user?.id ||
        !user.email_confirmed_at ||
        !validMail(user.email) ||
        !user.identities?.some(
          (identity) =>
            identity.provider === 'google' &&
            identity.identity_data?.email_verified === true &&
            identity.identity_data?.email?.toLowerCase() === user.email.toLowerCase(),
        ) ||
        typeof data.access_token !== 'string' ||
        !data.access_token ||
        !Number.isInteger(data.expires_in) ||
        data.expires_in < 1
      )
        throw unavailable()
      return {
        access: data.access_token,
        ttl: Math.min(hour, data.expires_in * 1000),
        channel: 'google',
        masked: mask('email', user.email),
      }
    },
    async logout(access) {
      await post('logout?scope=local', {}, access)
    },
  }
}

async function payload(req) {
  if (!/^application\/json(?:;\s*charset=utf-8)?$/i.test(req.headers['content-type'] || ''))
    throw failure(415, 'format')
  if (Number(req.headers['content-length']) > 1024) throw failure(413, 'size')
  let size = 0
  const chunks = []
  for await (const buf of req) {
    size += buf.length
    if (size > 1024) throw failure(413, 'size')
    chunks.push(buf)
  }
  try {
    const data = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (!data || Array.isArray(data) || typeof data !== 'object') throw invalid()
    return data
  } catch {
    throw invalid()
  }
}
function shape(data, keys) {
  if (Object.keys(data).length !== keys.length || keys.some((key) => !Object.hasOwn(data, key)))
    throw invalid()
}

// A single Node instance owns the short-lived challenges and sessions. There is
// no refresh-token cookie. A restart requires a new OTP. Workout data never enters this module.
export function authHandler(site, config, { now = Date.now, request = fetch } = {}) {
  const { mode, channels } = config
  const secure = site.origin.startsWith('https://'),
    demo = mode === 'demo'
  const provider = mode === 'supabase' ? supabase(config, request) : null
  const prefix = (secure ? '__Host-' : '') + 'ascra-' + mode + '-'
  if (!secure && provider) throw Error('Live authentication requires HTTPS')
  const challenges = new Map(),
    sessions = new Map(),
    limits = new Map()
  const active = new Map(),
    flows = new Map()
  function clean() {
    const time = now()
    for (const map of [challenges, sessions, limits, flows])
      for (const [key, v] of map) if (v.until <= time) map.delete(key)
    for (const [target, id] of active) if (!challenges.has(id)) active.delete(target)
  }
  function limit(key, max, period) {
    let current = limits.get(key)
    if (!current) {
      if (limits.size >= 5000) throw blocked(minute)
      current = { count: 0, until: now() + period }
      limits.set(key, current)
    }
    if (current.count >= max) throw blocked(current.until - now())
    current.count++
  }
  async function auth(req, res, path) {
    const answer = (status, data) => {
      res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'private, no-store',
      })
      res.end(JSON.stringify(data))
    }
    const getCookie = (part) => {
      const item = req.headers.cookie
        ?.split(';')
        .map((s) => s.trim())
        .find((s) => s.startsWith(prefix + part + '='))
      return hash(item?.slice(prefix.length + part.length + 1) || '')
    }
    const cookie = (part, value, ms = 0) => {
      res.appendHeader(
        'Set-Cookie',
        prefix +
          part +
          '=' +
          value +
          '; Path=/; HttpOnly; SameSite=' +
          (part === 'oauth' ? 'Lax' : 'Strict') +
          '; Max-Age=' +
          Math.floor(ms / 1000) +
          (secure ? '; Secure' : ''),
      )
    }
    const removeChallenge = (id) => {
      const c = challenges.get(id)
      if (c && active.get(c.target) === id) active.delete(c.target)
      challenges.delete(id)
    }
    try {
      // The callback is a cross-site top-level navigation. Only the temporary
      // Lax cookie can identify a flow. Its verifier and destination remain server-side.
      if (path === 'callback' && config.google && provider) {
        if (req.method !== 'GET') throw failure(405, 'method')
        if (req.headers['sec-fetch-dest'] && req.headers['sec-fetch-dest'] !== 'document') throw forbidden()
        clean()
        const key = getCookie('oauth'),
          flow = flows.get(key)
        const base = flow?.lang === 'en' ? '' : '/tr'
        const redirect = (location) =>
          res.writeHead(303, { Location: location, 'Cache-Control': 'private, no-store' }).end()
        const failed = () => redirect(base + '/account#google-error')
        if (!flow) return failed()
        flows.delete(key)
        cookie('oauth', '')
        const params = new URL(req.url, site.origin).searchParams
        const code = params.get('code')
        if (
          params.has('error') ||
          params.has('error_code') ||
          params.getAll('code').length !== 1 ||
          !code ||
          !/^[A-Za-z0-9_-]{12,256}$/.test(code)
        )
          return failed()
        try {
          const auth = await provider.exchangeGoogle(code, flow.verifier)
          if (flow.until <= now()) return failed()
          const token = random()
          sessions.set(hash(token), { ...auth, until: now() + auth.ttl })
          cookie('session', token, auth.ttl)
          return redirect(base + (flow.intent === 'register' ? '/journal#setup' : '/account'))
        } catch {
          return failed()
        }
      }
      if (!['status', 'request', 'verify', 'logout', 'google'].includes(path)) throw failure(404, 'missing')
      if (req.method !== (path === 'status' ? 'GET' : 'POST')) throw failure(405, 'method')
      if (req.url.includes('?')) throw invalid()
      if (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin') throw forbidden()
      if (path !== 'status' && req.headers.origin !== site.origin) throw forbidden()
      clean()
      const sid = getCookie('session'),
        cid = getCookie('challenge')
      const session = sessions.get(sid)
      const status = () => ({
        mode,
        channels,
        ...(config.google ? { google: true } : {}),
        account: session
          ? { masked: session.masked, channel: session.channel, expiresAt: session.until }
          : null,
      })
      if (path === 'status') return answer(200, status())
      if (mode === 'off') throw unavailable()
      const data = await payload(req)
      if (path === 'logout') {
        shape(data, [])
        sessions.delete(sid)
        if (config.google) {
          flows.delete(getCookie('oauth'))
          cookie('oauth', '')
        }
        removeChallenge(cid)
        cookie('session', '')
        cookie('challenge', '')
        let revoked = true
        if (provider && session)
          try {
            await provider.logout(session.access)
          } catch {
            revoked = false
          }
        return answer(200, { revoked })
      }
      if (session) throw failure(409, 'signedIn')
      const ip = hash(req.socket.remoteAddress || 'unknown')
      if (path === 'google') {
        if (!config.google || !provider) throw unavailable()
        shape(data, ['lang', 'intent', 'adult'])
        if (
          !['tr', 'en'].includes(data.lang) ||
          !['register', 'login'].includes(data.intent) ||
          data.adult !== true
        )
          throw invalid()
        limit('oauth' + ip, 20, 10 * minute)
        limit('oauth-total', 500, 10 * minute)
        removeChallenge(cid)
        cookie('challenge', '')
        flows.delete(getCookie('oauth'))
        const verifier = random(),
          secret = random()
        const url = new URL('/auth/v1/authorize', config.url)
        url.searchParams.set('provider', 'google')
        url.searchParams.set('redirect_to', site.origin + '/api/auth/callback')
        url.searchParams.set('code_challenge', createHash('sha256').update(verifier).digest('base64url'))
        url.searchParams.set('code_challenge_method', 's256')
        flows.set(hash(secret), { verifier, intent: data.intent, lang: data.lang, until: now() + lifetime })
        cookie('oauth', secret, lifetime)
        return answer(200, { authorize: url.href })
      }
      if (path === 'request') {
        shape(data, ['channel', 'value', 'intent', 'adult'])
        const { intent, channel, adult } = data
        if (
          !channels.includes(channel) ||
          !['login', 'register'].includes(intent) ||
          typeof adult !== 'boolean' ||
          (intent === 'register' && !adult)
        )
          throw invalid()
        if (config.google) {
          flows.delete(getCookie('oauth'))
          cookie('oauth', '')
        }
        const value = normalize(channel, data.value)
        if (demo ? value !== sample[channel] : value === sample[channel]) throw invalid()
        const target = keyOf(channel, value)
        // Simulations are isolated by browser, even when using the same sample address.
        if (demo) {
          if (challenges.has(cid) && challenges.get(cid).until - lifetime + resend > now())
            throw blocked(challenges.get(cid).until - lifetime + resend - now())
        } else limit('delay' + target, 1, resend)
        if (!demo) limit('destination' + target, 5, hour)
        limit('source' + ip, demo ? 120 : 12, 10 * minute)
        limit('global', demo ? 300 : 50, hour)
        const secret = random(),
          id = hash(secret)
        const challenge = {
          value,
          channel,
          intent,
          target: demo ? id : target,
          tries: 0,
          until: now() + lifetime,
        }
        let preview
        if (demo) {
          preview = String(randomInt(100000, 1000000))
          challenge.digest = hash(id + preview)
        } else {
          if (!provider) throw unavailable()
          await provider.send(challenge)
        }
        removeChallenge(cid)
        removeChallenge(active.get(challenge.target))
        active.set(challenge.target, id)
        challenges.set(id, challenge)
        cookie('challenge', secret, lifetime)
        return answer(200, {
          masked: mask(channel, value),
          retryAfter: resend / 1000,
          expiresIn: lifetime / 1000,
          ...(demo ? { preview } : {}),
        })
      }
      shape(data, ['code'])
      const c = challenges.get(cid)
      if (!c || active.get(c.target) !== cid) throw expired()
      if (c.busy) throw failure(409, 'processing')
      if (typeof data.code !== 'string' || !/^\d{6}$/.test(data.code)) throw invalid()
      limit('verify' + ip, 60, 10 * minute)
      c.busy = true
      c.tries++
      let auth
      try {
        if (demo) {
          if (!timingSafeEqual(Buffer.from(c.digest), Buffer.from(hash(cid + data.code))))
            throw failure(400, 'incorrect')
          auth = { ttl: 15 * minute }
        } else auth = await provider.verify(c, data.code)
      } catch (err) {
        if (c.tries >= 5) {
          removeChallenge(cid)
          throw expired()
        }
        throw err
      } finally {
        c.busy = false
      }
      if (c.until <= now() || challenges.get(cid) !== c) throw expired()
      removeChallenge(cid)
      cookie('challenge', '')
      const token = random()
      sessions.set(hash(token), {
        ...auth,
        until: now() + auth.ttl,
        channel: c.channel,
        masked: mask(c.channel, c.value),
      })
      cookie('session', token, auth.ttl)
      return answer(200, { ok: true })
    } catch (e) {
      const err = Number.isInteger(e?.status) && typeof e?.error === 'string' ? e : unavailable()
      if (err.retryAfter) res.setHeader('Retry-After', err.retryAfter)
      return answer(err.status, { error: err.error, retryAfter: err.retryAfter })
    }
  }
  auth.clean = clean
  return auth
}
