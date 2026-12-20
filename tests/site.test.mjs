import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import { app } from '../server.mjs'
import { settings, headers } from '../lib/config.mjs'
import { supportHandler } from '../lib/support.mjs'
import { render } from '../src/site.mjs'
import { faq } from '../content/faq.mjs'

const cfg = settings({})
const routes = JSON.parse(readFileSync('dist/routes.json'))
test('Every localized page links only to valid paths, no inline event handlers or external assets', () => {
  const pages = Object.entries(routes).filter(([, file]) => file.endsWith('.html'))
  assert.equal(pages.length, 37)
  for (const [path, file] of pages) {
    const html = readFileSync('dist/' + file, 'utf8')
    assert.ok(html.includes('<html lang="' + (path.startsWith('/tr') ? 'tr' : 'en') + '">'))
    for (const [, link] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g))
      assert.ok(Object.hasOwn(routes, link), path + ' → ' + link)
    assert.doesNotMatch(html, /<(?:img|script|iframe)[^>]+src="https?:|\son(click|error|load)="/i)
  }
})
test('24 localized answers and matching FAQ structured data', () => {
  for (const lang of ['en', 'tr']) {
    assert.equal(faq[lang].length, 6)
    assert.equal(faq[lang].flatMap(([, items]) => items).length, 24)
    const html = render('faq', lang, cfg)
    assert.equal(JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)[1]).mainEntity.length, 24)
  }
})
test('Store and support use explicit configuration', () => {
  assert.doesNotMatch(render('download', 'tr', cfg), /apps.apple.com|apple-itunes-app/)
  assert.match(render('support', 'tr', cfg), /data-mode="draft"/)
  const store = render('download', 'en', settings({ APPLE_ID: '123456789' }))
  assert.match(store, /apple-itunes-app/)
  assert.match(store, /apps.apple.com\/app\/id123456789/)
  assert.match(store, /qr.svg/)
  assert.throws(() => settings({ SITE_ORIGIN: 'http://example.com' }))
  assert.throws(() => settings({ SUPPORT_ENABLED: '1' }))
})
test('Response headers, localized errors and default mail policy', async (t) => {
  const server = app(cfg).listen(0, '127.0.0.1')
  t.after(() => server.close())
  await once(server, 'listening')
  const url = 'http://127.0.0.1:' + server.address().port
  for (const [p, code, method = 'GET'] of [
    ['/tr', 200],
    ['/tr/support', 200],
    ['/site.css', 200],
    ['/tr/nonexistent', 404],
    ['/maintenance', 503],
    ['/api/support', 503, 'POST'],
    ['/tr', 405, 'POST'],
  ]) {
    const res = await fetch(url + p, { method })
    assert.equal(res.status, code)
    for (const [key, value] of Object.entries(headers)) assert.equal(res.headers.get(key), value)
    assert.equal(res.headers.has('set-cookie'), false)
    if (code === 404) assert.match(await res.text(), /Sayfa bulunamadı/)
    else await res.text()
  }
})
test('Support input contracts and message limits, mocked inbox', async () => {
  let sent = [],
    clock = 0
  const receive = supportHandler(
    { contact: true, origin: 'https://example.org' },
    async (mail) => sent.push(mail),
    () => clock,
  )
  const values = { topic: '2', email: 'test@example.org', message: 'A short test message.', website: '' }
  const send = (data, headers = {}) =>
    receive({
      method: 'POST',
      headers: { origin: 'https://example.org', 'content-type': 'application/json', ...headers },
      socket: { remoteAddress: '127.0.0.1' },
      async *[Symbol.asyncIterator]() {
        yield Buffer.from(JSON.stringify(data))
      },
    })
  assert.equal(await send(values, { origin: 'https://example.net' }), 403)
  assert.equal(await send(values, { 'content-type': 'text/plain' }), 415)
  assert.equal(await send({ ...values, website: 'filled' }), 400)
  assert.equal(await send({ ...values, message: 'x'.repeat(9000) }), 413)
  assert.equal(await send({ ...values, email: 'invalid' }), 400)
  assert.equal(await send({ ...values, topic: '7' }), 400)
  assert.equal(await send(values), 200)
  assert.equal(await send(values), 429)
  assert.equal(sent.length, 1)
  assert.equal(sent[0].text, values.message)
  assert.equal(sent[0].subject, 'Ascra – Subscription')
  clock += 600001
  assert.equal(await send(values), 200)
})
