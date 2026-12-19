import { chromium, webkit } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import { existsSync, readFileSync } from 'node:fs'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { app } from '../server.mjs'
import { settings } from '../lib/config.mjs'

const server = app(settings({})).listen(0, '127.0.0.1')
await once(server, 'listening')
const origin = 'http://127.0.0.1:' + server.address().port
const browser = process.env.WEBKIT
  ? await webkit.launch({ executablePath: process.env.WEBKIT_PATH })
  : await chromium.launch({
      executablePath:
        process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
    })
const ctx = await browser.newContext({ reducedMotion: 'reduce', isMobile: true, hasTouch: true })
const page = await ctx.newPage(),
  errors = [],
  issues = []
page.setDefaultTimeout(4000)
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error' && !m.text().includes('Failed to load resource')) errors.push(m.text())
})
page.on('request', (req) => {
  if (!req.url().startsWith(origin + '/') || req.method() !== 'GET') errors.push(req.url())
})
const go = (p) => page.goto(origin + p)
const tap = (sel) => page.locator(sel).first().tap()
const visible = async (sel) => assert.ok(await page.locator(sel).first().isVisible(), sel)
async function fits() {
  const mismatch = await page.evaluate(() =>
    [document.documentElement, ...document.querySelectorAll('#view,.tabs')]
      .filter((el) => el.scrollWidth > el.clientWidth + 2)
      .map((el) => [el.tagName, el.className, el.scrollWidth, el.clientWidth]),
  )
  if (mismatch.length) issues.push([page.url(), page.viewportSize(), mismatch])
}
async function axe(label) {
  const a = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze()
  for (const r of a.violations)
    issues.push([
      page.url(),
      label,
      r.id,
      r.nodes.map((n) => n.target).slice(0, 5),
      r.nodes[0].failureSummary.slice(0, 180),
    ])
}
try {
  const routes = Object.entries(JSON.parse(readFileSync('dist/routes.json'))).filter(([, v]) =>
    v.endsWith('.html'),
  )
  for (const width of process.env.FLOW_ONLY ? [] : [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    for (const [p] of routes) {
      await go(p)
      await page.evaluate(() => document.fonts.ready)
      await fits()
      if (
        width === 390 &&
        [
          '/tr',
          '/tr/demo',
          '/tr/faq',
          '/tr/support',
          '/tr/how-it-works',
          '/tr/pricing',
          '/tr/download',
          '/tr/privacy-first',
          '/tr/legal/kvkk',
        ].includes(p)
      )
        await axe('mobile')
      if (width === 1440 && ['/tr', '/demo'].includes(p)) await axe('desktop')
    }
    console.log(width + 'px · ' + routes.length + ' pages')
  }
  for (const prefix of ['/tr', '']) {
    await page.setViewportSize({ width: 360, height: 760 })
    await go(prefix + '/faq')
    await tap('.menu')
    await visible('nav.open')
    await page.keyboard.press('Escape')
    await tap('[data-group="4"]')
    assert.equal(await page.locator('.question:visible').count(), 5)
    await page.fill('input[name=q]', prefix ? 'zorunlu' : 'upload')
    assert.equal(await page.locator('.question:visible').count(), 1)
    await tap('.question:visible summary')
    await visible('details[open] p')
    await page.fill('input[name=q]', 'xxxxx')
    await visible('#results')
    await tap('.languages summary')
    await tap('.languages a')
    await page.waitForURL(origin + (prefix ? '' : '/tr') + '/faq')
    assert.equal(new URL(page.url()).pathname, (prefix ? '' : '/tr') + '/faq')
    await go(prefix + '/support')
    await page.fill('textarea', 'Test message in local browser.')
    await tap('#support button')
    await page.waitForFunction(() => document.querySelector('#support [role=status]').textContent.length > 10)
    await go(prefix || '/')
    await tap('.hero .demo-link')
    await page.waitForURL(origin + prefix + '/demo')
    await visible('.app .daily')
    await tap('#demo-info')
    await visible('#about-demo')
    await tap('#dismiss-info')
    await tap('.daily button')
    await page.fill('[data-set="0"][data-key=kg]', '55')
    await tap('[data-do=log]')
    await visible('.timer')
    await tap('[data-do=add-time]')
    await tap('[data-do=skip]')
    assert.equal(await page.isVisible('.timer'), false)
    for (const i of [1, 2]) {
      await page.fill('[data-set="' + i + '"][data-key=kg]', '55')
      await tap('[data-do=log][data-n="' + i + '"]')
    }
    await fits()
    if (prefix) await axe('sets')
    await tap('[data-do=finish]')
    assert.match(await page.textContent('.numbers'), /1[.,]650/)
    await tap('#view [data-go=review]')
    await visible('.review-card')
    await tap('[data-do=minus]')
    assert.match(await page.textContent('.weight b'), /57 kg/)
    await tap('[data-do=accept]')
    await tap('#view [data-go=plan]')
    assert.match(await page.textContent('#view'), /57 kg/)
    await fits()
    if (prefix) await axe('plan')
    await tap('[data-go=customize]')
    await tap('input[name=goal][value="12"]')
    await tap('input[value="3"]')
    await tap('input[name=equipment][value="1"]')
    await tap('#config button')
    assert.equal(await page.locator('[data-do=select]').count(), 3)
    await tap('[data-do=select]')
    await tap('.daily button')
    assert.equal(await page.locator('[data-key=kg]').count(), 0)
    assert.equal(await page.inputValue('[data-key=reps]'), '12')
    await tap('[data-do=swap]')
    await ctx.setOffline(true)
    await tap('[data-do=log]')
    await visible('.logged')
    await tap('[data-do=log]')
    await ctx.setOffline(false)
    assert.equal(await page.locator('[data-do=finish]').isDisabled(), true)
    await tap('.tabs [data-go=progress]')
    if (prefix) await axe('progress')
    await tap('[data-go=checkin]')
    await tap('[data-do=compare]')
    await tap('[data-do=slider]')
    await visible('#divider')
    await page.locator('#divider').press('ArrowRight')
    assert.equal(await page.inputValue('#divider'), '51')
    await fits()
    if (prefix) await axe('checkin')
    await tap('.tabs [data-go=profile]')
    await tap('[data-do=theme]')
    if (prefix) await axe('light')
    await tap('.tabs [data-go=today]')
    await tap('.app [data-go=review]')
    await tap('[data-do=ignore]')
    await visible('.success')
    if (prefix) await axe('review')
    await fits()
    await page.reload()
    assert.match(await page.textContent('.app'), /0 \/ 4/)
    console.log(
      prefix || 'en',
      '· FAQ, language, draft, gym session, plan, home workout, review, check-in, theme and reset OK',
    )
  }
  assert.deepEqual([...issues, ...new Set(errors)], [])
  console.log(
    'No horizontal overflow, unexpected requests, script errors or automated accessibility violations in tested views.',
  )
} finally {
  await browser.close()
  server.close()
}
