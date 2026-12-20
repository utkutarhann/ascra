import { chromium, webkit } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import { existsSync } from 'node:fs'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { app } from '../server.mjs'
import { settings } from '../lib/config.mjs'

import { authConfig } from '../lib/auth.mjs'

const accountRun = /\/(account|profile)-browser\.mjs$/.test(process.argv[1])
const site = settings({})
const server = app(site, undefined, authConfig(accountRun ? { AUTH_MODE: 'demo' } : {})).listen(
  0,
  '127.0.0.1',
)
await once(server, 'listening')
const origin = 'http://127.0.0.1:' + server.address().port
site.origin = origin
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
page.setDefaultTimeout(8000)
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error' && !m.text().includes('Failed to load resource')) errors.push(m.text())
})
page.on('request', (req) => {
  const allowedPost =
    accountRun &&
    req.method() === 'POST' &&
    ['request', 'verify', 'logout'].some((action) => req.url() === origin + '/api/auth/' + action)
  if (!req.url().startsWith(origin + '/') || (req.method() !== 'GET' && !allowedPost)) errors.push(req.url())
})
const go = (p) => page.goto(origin + p)
const tap = (sel) => page.locator(sel).first().tap()
const visible = async (sel) => assert.ok(await page.locator(sel).first().isVisible(), sel)
async function fits() {
  const mismatch = await page.evaluate(() =>
    [
      document.documentElement,
      ...document.querySelectorAll('#view,.tabs,#workspace,.panel,.log-row,#sheet[open],#j-tabs'),
    ]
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
export { server, origin, browser, ctx, page, issues, errors, go, tap, visible, fits, axe }
