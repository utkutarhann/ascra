import assert from 'node:assert/strict'
import {
  server,
  origin,
  browser,
  ctx,
  page,
  issues,
  errors,
  go,
  tap,
  visible,
  fits,
  axe,
} from './harness.mjs'

const wait = (selector) => page.locator(selector).waitFor({ state: 'visible' })
try {
  for (const prefix of ['/tr', '']) {
    const path = prefix + '/account'
    await page.setViewportSize({ width: prefix ? 320 : 390, height: 780 })
    await go(path)
    await wait('#identify')
    await visible('#sample-notice')
    await visible('#dial')
    assert.equal(await page.textContent('#dial'), '+90')
    assert.equal(await page.inputValue('#identity'), '5XX XXX 01 47')
    assert.equal(await page.locator('#identity').isEditable(), false)
    await fits()
    await axe('sign in')
    await tap('#switch-intent')
    await visible('#age')
    assert.equal(page.url(), origin + path + '#register')
    assert.equal(await page.locator('#identify').evaluate((form) => form.checkValidity()), false)
    await tap('#age')
    await tap('#story-next')
    assert.equal(await page.getAttribute('#register-stories', 'data-index'), '1')
    assert.equal(await page.isChecked('#age'), true)
    await tap('#story-prev')
    assert.equal(await page.getAttribute('#register-stories', 'data-index'), '0')
    await fits()
    await axe('register')
    await tap('#identify .send')
    await wait('#otp')
    await fits()
    await axe('code')
    assert.equal(await page.locator('#otp').getAttribute('autocomplete'), 'one-time-code')
    assert.equal(await page.locator('#resend').isDisabled(), true)
    await page.fill('#otp', '000000')
    await tap('#verify .send')
    await wait('#auth-error')
    await fits()
    await tap('#fill-code')
    assert.match(await page.inputValue('#otp'), /^[1-9][0-9]{5}$/)
    await tap('#verify .send')
    await wait('#bio-age')
    assert.equal(page.url(), origin + prefix + '/journal')
    await fits()
    await axe('after register')
    await tap('[data-act=close]')
    await go(path)
    await wait('#profile')
    await fits()
    await axe('account')
    assert.equal(page.url(), origin + path)
    assert.match(await page.textContent('#masked'), /••• .*0147/)
    assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0)
    assert.equal(await page.evaluate(() => document.cookie), '')
    const cookies = await ctx.cookies()
    assert.equal(cookies.length, 1)
    assert.equal(cookies[0].httpOnly, true)
    assert.equal(cookies[0].sameSite, 'Strict')
    await page.reload()
    await wait('#profile')
    await go(prefix || '/')
    await page.waitForFunction(
      (text) => document.querySelector('.account-link')?.textContent === text,
      prefix ? 'Hesabım' : 'My account',
    )
    await tap('.menu')
    await tap('.account-link')
    await wait('#profile')
    await tap('#logout')
    await wait('#identify')
    assert.equal((await ctx.cookies()).length, 0)
    await tap('[data-method=email]')
    assert.equal(await page.inputValue('#identity'), 'demo@example.test')
    await tap('#identify .send')
    await wait('#otp')
    await tap('#fill-code')
    await tap('#verify .send')
    await wait('#profile')
    assert.equal(await page.textContent('#masked'), 'd•••@example.test')
    const other = await ctx.newPage()
    await other.goto(origin + path)
    await other.waitForSelector('#profile')
    await other.locator('#logout').click()
    await other.waitForSelector('#identify')
    await other.close()
    await wait('#identify')
    await go(path + '#register')
    await wait('#age')
    await tap('.locale')
    await page.waitForURL(origin + (prefix ? '' : '/tr') + '/account#register')
    await wait('#age')
    await tap('.locale')
    await page.waitForURL(origin + path + '#register')
    await wait('#age')
    await tap('#switch-intent')
    await tap('#guest-link')
    await page.waitForURL(origin + prefix + '/journal')
    await visible('#workspace')
    console.log(
      (prefix ? 'TR' : 'EN') +
        ' · kayıt, SMS ve e-posta denemesi, kalıcı olmayan oturum, iki sekmede çıkış ve misafir akışı geçti.',
    )
  }
  await page.setViewportSize({ width: 1280, height: 850 })
  await go('/tr/account#register')
  await wait('#age')
  await fits()
  await axe('desktop')
  // Client-only render checks. No live login, redirects or provider credentials.
  await page.route(origin + '/api/auth/status', (route) =>
    route.fulfill({ json: { mode: 'supabase', channels: [], google: true, account: null } }),
  )
  await page.setViewportSize({ width: 390, height: 844 })
  await go('/tr/account')
  await wait('#google-button')
  assert.equal(await page.isHidden('#identity'), true)
  assert.equal(await page.isHidden('#identify .send'), true)
  await fits()
  await axe('google')
  await tap('#google-button')
  await wait('#auth-error')
  assert.match(await page.innerText('#auth-error'), /yaşını/)
  await tap('#age')
  assert.equal(await page.isHidden('#auth-error'), true)
  await go('/account#google-error')
  await wait('#auth-error')
  assert.match(await page.innerText('#auth-error'), /Google/)
  await tap('#age')
  assert.equal(await page.isVisible('#auth-error'), true)
  assert.equal(page.url(), origin + '/account')
  assert.deepEqual([...issues, ...new Set(errors)], [])
  console.log('Hesap sayfasının erişilebilirlik, gizlilik ve ağ kontrolleri geçti.')
} finally {
  await browser.close()
  server.close()
}
