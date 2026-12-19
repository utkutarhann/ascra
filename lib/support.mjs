import { validMail } from './config.mjs'

const topics = ['General', 'Account', 'Subscription', 'Privacy', 'Bug', 'Idea']
function format(values) {
  if (
    !values ||
    typeof values !== 'object' ||
    Object.keys(values).some((k) => !['topic', 'email', 'message', 'website'].includes(k))
  )
    return null
  const { topic, email, message, website } = values
  if (website !== '' || typeof topic !== 'string' || !/^[0-5]$/.test(topic) || !validMail(email)) return null
  if (
    typeof message !== 'string' ||
    message.trim().length < 10 ||
    message.length > 1500 ||
    message.includes('\0')
  )
    return null
  return {
    replyTo: email,
    subject: 'Ascra – ' + topics[Number(topic)],
    text: message.trim(),
    disableFileAccess: true,
    disableUrlAccess: true,
  }
}

export function supportHandler(cfg, send, now = Date.now) {
  let start = now(),
    total = 0
  const counts = new Map()
  return async function support(req) {
    if (req.method !== 'POST') return 405
    if (!cfg.contact || !send) return 503
    if (
      req.headers.origin !== cfg.origin ||
      (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')
    )
      return 403
    if (!/^application\/json(;\s*charset=utf-8)?$/i.test(req.headers['content-type'] || '')) return 415
    if (now() - start >= 600000) {
      start = now()
      total = 0
      counts.clear()
    }
    // No forwarded headers are trusted. Reverse proxies should also limit by client IP.
    const key = req.socket.remoteAddress
    const count = counts.get(key) || 0
    if (total >= 50 || count >= 5) return 429
    total++
    counts.set(key, count + 1)
    const chunks = []
    let size = 0
    if (Number(req.headers['content-length']) > 8192) return 413
    for await (const chunk of req) {
      size += chunk.length
      if (size > 8192) return 413
      chunks.push(chunk)
    }
    let mail
    try {
      mail = format(JSON.parse(Buffer.concat(chunks).toString('utf8')))
    } catch {
      return 400
    }
    if (!mail) return 400
    try {
      await send(mail)
      return 200
    } catch {
      return 503
    }
  }
}

export async function sender(cfg, env = process.env) {
  if (!cfg.contact) return null
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASSWORD: pass } = env
  if (!host || !user || !pass) throw Error('SMTP configuration missing')
  const { default: mailer } = await import('nodemailer')
  const transport = mailer.createTransport({
    host,
    port: 465,
    secure: true,
    auth: { user, pass },
    tls: { minVersion: 'TLSv1.2' },
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 10000,
    logger: false,
    debug: false,
  })
  return (mail) => transport.sendMail({ ...mail, to: cfg.email, from: cfg.email })
}
