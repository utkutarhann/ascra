export function settings(env = process.env) {
  const origin = env.SITE_ORIGIN || 'http://localhost:3000'
  if (
    new URL(origin).origin !== origin ||
    (!origin.startsWith('https://') && origin !== 'http://localhost:3000')
  )
    throw Error('Set SITE_ORIGIN to a bare HTTPS origin.')
  const appleId = env.APPLE_ID || ''
  const app = env.APP_IDENTIFIER || ''
  if (appleId && !/^\d{6,12}$/.test(appleId)) throw Error('Invalid App Store ID')
  if (app && !/^[A-Z0-9]{10}\.[\w-]+(\.[\w-]+)+$/.test(app)) throw Error('Invalid App Identifier')
  const contact = env.SUPPORT_ENABLED === '1',
    email = env.SUPPORT_EMAIL
  if (contact && (!origin.startsWith('https://') || !validMail(email)))
    throw Error('Support requires a public HTTPS origin and an inbox')
  const store = appleId ? 'https://apps.apple.com/app/id' + appleId + '?mt=8' : null
  return {
    origin,
    appleId,
    app,
    store,
    email,
    contact,
    index: env.ALLOW_INDEX === '1' && origin.startsWith('https://'),
  }
}
export function validMail(s) {
  return (
    typeof s === 'string' &&
    s.length <= 254 &&
    /^[A-Z0-9._+-]{1,64}@[A-Z0-9-]+(?:\.[A-Z0-9-]+)*\.[a-z]{2,63}$/i.test(s)
  )
}
export const headers = {
  'Content-Security-Policy':
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Permissions-Policy':
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), display-capture=(), accelerometer=(), gyroscope=(), browsing-topics=()',
  'Strict-Transport-Security': 'max-age=31536000',
}
