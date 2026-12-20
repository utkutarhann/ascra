import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { app } from '../server.mjs'
import { authConfig } from '../lib/auth.mjs'
import { settings } from '../lib/config.mjs'

const origin = 'https://ascra.test'
const env = {
  SITE_ORIGIN: origin,
  AUTH_MODE: 'supabase',
  AUTH_SMS_ENABLED: '1',
  AUTH_EMAIL_ENABLED: '1',
  SUPABASE_URL: 'https://fixture.supabase.co',
  SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test_fixture_only',
}
const sms = { channel: 'sms', intent: 'login', adult: false, value: '0 (555) 010 00 00' }
const mail = { channel: 'email', intent: 'register', adult: true, value: 'Sample@Example.test' }
const code = { code: '012345' }
const validUser = { id: 'example', phone: '905550100000', phone_confirmed_at: '2026-01-01T00:00:00Z' }
const success = (user = validUser) =>
  Response.json({ user, access_token: 'private-access', refresh_token: 'private-refresh', expires_in: 3600 })
const bad = (status, code) => Response.json({ code, message: 'details must stay private' }, { status })
async function setup(t, respond = () => Response.json({}), config = env) {
  let time = 1000000
  const outbound = []
  const request = async (url, opts) => {
    const call = { url, body: JSON.parse(opts.body), headers: opts.headers, method: opts.method }
    outbound.push(call)
    return respond(call)
  }
  const server = app(settings({ SITE_ORIGIN: origin }), undefined, authConfig(config), {
    request,
    now: () => time,
  }).listen(0, '127.0.0.1')
  t.after(() => server.close())
  await once(server, 'listening')
  const api = async (path, body, cookie = '', headers = {}) => {
    const res = await fetch('http://127.0.0.1:' + server.address().port + '/api/auth/' + path, {
      redirect: 'manual',
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', origin, cookie, ...headers },
      ...(body ? { body: JSON.stringify(body) } : {}),
    })
    assert.match(res.headers.get('cache-control'), /no-store/)
    const cookies = res.headers.getSetCookie()
    const set = cookies.find((value) => !value.includes('Max-Age=0'))
    const text = await res.text()
    assert.doesNotMatch(
      text,
      /private-access|private-refresh|details must stay private|sb_publishable_|905550100000|sample@example\.test|012345/i,
    )
    return {
      status: res.status,
      data: text ? JSON.parse(text) : null,
      cookie: set?.split(';')[0],
      cookies,
      headers: res.headers,
    }
  }
  return { api, outbound, advance: (ms) => (time += ms) }
}
test('OTP requires explicit configuration, and production cannot use test accounts', async (t) => {
  assert.throws(() => authConfig({ AUTH_MODE: 'demo', NODE_ENV: 'production' }))
  for (const change of [
    { AUTH_MODE: 'unknown' },
    { SUPABASE_URL: env.SUPABASE_URL + '.example.net' },
    { SUPABASE_PUBLISHABLE_KEY: 'sb_secret_test' },
    { SITE_ORIGIN: 'http://localhost:3000' },
    { AUTH_EMAIL_ENABLED: '0', AUTH_SMS_ENABLED: '0' },
  ])
    assert.throws(() => authConfig({ ...env, ...change }))
  const { api, outbound } = await setup(t, undefined, {})
  assert.deepEqual((await api('status')).data, { mode: 'off', channels: [], account: null })
  assert.equal((await api('request', sms)).status, 503)
  assert.equal(outbound.length, 0)
})
test('Reject cross-origin, malformed and unsupported requests before sending any OTP', async (t) => {
  const { api, outbound } = await setup(t)
  assert.equal((await api('request', sms, '', { origin: 'https://other.test' })).status, 403)
  assert.equal((await api('request', sms, '', { 'sec-fetch-site': 'same-site' })).status, 403)
  assert.equal((await api('request', sms, '', { 'content-type': 'text/plain' })).status, 415)
  assert.equal((await api('request', { value: 'x'.repeat(2000) })).status, 413)
  assert.equal((await api('verify')).status, 405)
  assert.equal((await api('request?otp=private', sms)).status, 400)
  for (const data of [
    { ...mail, adult: false },
    { ...sms, value: '+12025550147' },
    { ...sms, value: '+491701234567' },
    { ...sms, value: '5XX XXX 01 47' },
    { ...sms, value: '+902121111111' },
    { ...sms, value: '+12345678901' },
    { ...sms, channel: 'other' },
    { ...sms, extra: 1 },
    { ...mail, value: 'bad@email' },
  ])
    assert.equal((await api('request', data)).status, 400)
  assert.equal(outbound.length, 0)
})
test('Supabase SMS sign-in does not create users, leaks no token, binds the code and revokes the cookie', async (t) => {
  const { api, outbound } = await setup(t, ({ url }) =>
    url.endsWith('/verify') ? success() : Response.json({}),
  )
  const start = await api('request', sms)
  assert.deepEqual(start.data, { masked: '+90 ••• ••• 0000', retryAfter: 60, expiresIn: 300 })
  assert.match(
    start.cookies[0],
    /^__Host-ascra-supabase-challenge=.+; Path=\/; HttpOnly; SameSite=Strict; Max-Age=300; Secure$/,
  )
  assert.equal(outbound[0].url, env.SUPABASE_URL + '/auth/v1/otp')
  assert.equal(outbound[0].method, 'POST')
  assert.equal(outbound[0].headers.apikey, env.SUPABASE_PUBLISHABLE_KEY)
  assert.deepEqual(outbound[0].body, { phone: '+905550100000', channel: 'sms', create_user: false })
  assert.equal((await api('verify', code)).status, 410)
  assert.equal((await api('verify', { ...code, value: sms.value }, start.cookie)).status, 400)
  const login = await api('verify', code, start.cookie)
  assert.deepEqual(login.data, { ok: true })
  assert.match(login.cookie, /^__Host-ascra-supabase-session=/)
  assert.deepEqual(outbound[1].body, { type: 'sms', token: code.code, phone: '+905550100000' })
  assert.equal((await api('verify', code, start.cookie)).status, 410)
  assert.equal((await api('status', undefined, login.cookie)).data.account.masked, start.data.masked)
  assert.equal((await api('request', mail, login.cookie)).status, 409)
  const logout = await api('logout', {}, login.cookie)
  assert.equal(logout.data.revoked, true)
  assert.equal(outbound[2].url, env.SUPABASE_URL + '/auth/v1/logout?scope=local')
  assert.equal(outbound[2].headers.Authorization, 'Bearer private-access')
  assert.equal((await api('status', undefined, login.cookie)).data.account, null)
})
test('Email registration normalizes mail and requires confirmed matching identity', async (t) => {
  const { api, outbound, advance } = await setup(
    t,
    ({ url }) =>
      url.endsWith('/verify')
        ? success({ id: 'id', email: 'sample@example.test', email_confirmed_at: '2026-01-01T00:00:00Z' })
        : Response.json({}),
    { ...env, AUTH_SMS_ENABLED: '0' },
  )
  assert.equal((await api('request', sms)).status, 400)
  const register = await api('request', mail)
  assert.deepEqual(outbound[0].body, { email: 'sample@example.test', create_user: true })
  const verified = await api('verify', code, register.cookie)
  assert.equal(verified.status, 200)
  assert.deepEqual(outbound[1].body, { type: 'email', token: code.code, email: 'sample@example.test' })
  assert.equal((await api('status', undefined, verified.cookie)).data.account.channel, 'email')
  advance(3600000)
  assert.equal((await api('status', undefined, verified.cookie)).data.account, null)
})
test('Refuse a different user and unidentified or unconfirmed provider responses', async (t) => {
  const { api } = await setup(t, ({ url }) =>
    url.endsWith('/verify') ? success({ ...validUser, phone: '905550100001' }) : Response.json({}),
  )
  const start = await api('request', sms)
  const result = await api('verify', code, start.cookie)
  assert.equal(result.status, 503)
  assert.equal(result.cookies.length, 0)
})
test('Resend throttle, replacement, five attempts and five minute expiry apply on server', async (t) => {
  const { api, advance, outbound } = await setup(t, ({ url }) =>
    url.endsWith('/verify') ? bad(403, 'otp_expired') : Response.json({}),
  )
  const first = await api('request', sms)
  const limited = await api('request', { ...sms, value: '+905550100000' })
  assert.equal(limited.status, 429)
  assert.equal(limited.headers.get('retry-after'), '60')
  assert.equal(outbound.length, 1)
  advance(60000)
  const next = await api('request', sms)
  assert.equal((await api('verify', code, first.cookie)).status, 410)
  for (let i = 1; i <= 6; i++)
    assert.equal((await api('verify', code, next.cookie)).status, i >= 5 ? 410 : 400)
  assert.equal(outbound.length, 7)
  advance(60000)
  const last = await api('request', sms)
  advance(300000)
  assert.equal((await api('verify', code, last.cookie)).status, 410)
})
test('Demo uses reserved identities only and never contacts Supabase', async (t) => {
  const { api, outbound, advance } = await setup(t, undefined, { AUTH_MODE: 'demo' })
  assert.equal((await api('request', sms)).status, 400)
  const first = await api('request', { ...sms, value: '5XX XXX 01 47' })
  assert.match(first.data.preview, /^\d{6}$/)
  const login = await api('verify', { code: first.data.preview }, first.cookie)
  assert.equal(login.status, 200)
  assert.equal((await api('status', undefined, login.cookie)).data.account.channel, 'sms')
  advance(900000)
  assert.equal((await api('status', undefined, login.cookie)).data.account, null)
  assert.equal(outbound.length, 0)
})
test('Provider errors are generic, missing users do not become a sign-in lookup', async (t) => {
  const { api } = await setup(t, ({ body }) => (body.phone ? bad(422, 'otp_disabled') : bad(500, 'other')))
  assert.equal((await api('request', sms)).status, 200)
  const result = await api('request', mail)
  assert.equal(result.status, 503)
  assert.deepEqual(result.data, { error: 'unavailable' })
})

const googleOnly = { ...env, AUTH_GOOGLE_ENABLED: '1', AUTH_EMAIL_ENABLED: '0', AUTH_SMS_ENABLED: '0' }
const googleStart = { lang: 'tr', intent: 'register', adult: true }
const googleAccount = {
  id: 'example',
  email: mail.value,
  email_confirmed_at: 'confirmed',
  identities: [{ provider: 'google', identity_data: { email: mail.value, email_verified: true } }],
}
const callback = 'callback?code=sample-authorization-code'
test('Google OAuth is opt-in and exchanges the one-time PKCE code only for the original browser', async (t) => {
  const { api, outbound } = await setup(t, () => success(googleAccount), googleOnly)
  assert.equal((await api('status')).data.google, true)
  assert.deepEqual((await api('status')).data.channels, [])
  assert.equal((await api('google', { ...googleStart, adult: false })).status, 400)
  assert.equal((await api('google', { ...googleStart, redirect: 'https://example.test/' })).status, 400)
  assert.equal((await api('google', googleStart, '', { origin: 'https://example.test' })).status, 403)
  const start = await api('google', googleStart)
  assert.match(start.cookie, /^__Host-ascra-supabase-oauth=/)
  assert.ok(start.cookies.some((x) => x.includes('HttpOnly; SameSite=Lax; Max-Age=300; Secure')))
  const url = new URL(start.data.authorize)
  assert.equal(url.origin, env.SUPABASE_URL)
  assert.equal(url.pathname, '/auth/v1/authorize')
  assert.equal(url.searchParams.get('provider'), 'google')
  assert.equal(url.searchParams.get('redirect_to'), origin + '/api/auth/callback')
  assert.equal(url.searchParams.get('code_challenge_method'), 's256')
  assert.equal((await api(callback)).headers.get('location'), '/tr/account#google-error')
  assert.equal(outbound.length, 0)
  const result = await api(callback, null, start.cookie, {
    'sec-fetch-site': 'cross-site',
    'sec-fetch-dest': 'document',
  })
  assert.equal(result.status, 303)
  assert.equal(result.headers.get('location'), '/tr/journal#setup')
  assert.match(result.cookie, /^__Host-ascra-supabase-session=/)
  assert.equal(outbound[0].url, env.SUPABASE_URL + '/auth/v1/token?grant_type=pkce')
  assert.equal(outbound[0].body.auth_code, 'sample-authorization-code')
  const { createHash } = await import('node:crypto')
  assert.equal(
    createHash('sha256').update(outbound[0].body.code_verifier).digest('base64url'),
    url.searchParams.get('code_challenge'),
  )
  assert.equal((await api('status', null, result.cookie)).data.account.channel, 'google')
  assert.equal((await api(callback, null, start.cookie)).headers.get('location'), '/tr/account#google-error')
  assert.equal(outbound.length, 1)
  await api('logout', {}, result.cookie)
  assert.equal((await api('status', null, result.cookie)).data.account, null)
})
test('Google rejects cancelled, stale, disabled and unconfirmed flows without exposing details', async (t) => {
  const { api, outbound, advance } = await setup(
    t,
    () => success({ ...googleAccount, identities: [] }),
    googleOnly,
  )
  for (const path of ['callback?error=denied', callback + '&code=duplicate', callback]) {
    const start = await api('google', { ...googleStart, intent: 'login', lang: 'en' })
    const res = await api(path, null, start.cookie)
    assert.equal(res.headers.get('location'), '/account#google-error')
    assert.equal(res.cookie, undefined)
  }
  const pending = await api('google', googleStart)
  advance(301000)
  assert.equal(
    (await api(callback, null, pending.cookie)).headers.get('location'),
    '/tr/account#google-error',
  )
  assert.equal(outbound.length, 1)
  const disabled = await setup(t)
  assert.equal((await disabled.api('google', googleStart)).status, 503)
  assert.equal(disabled.outbound.length, 0)
})
