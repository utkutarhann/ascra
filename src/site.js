'use strict'
const $ = (s) => document.querySelector(s)
const tr = document.documentElement.lang === 'tr'
const menu = $('.menu'),
  nav = $('nav'),
  langs = $('.languages')
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false')
  nav.classList.remove('open')
}
menu.addEventListener('click', () => {
  langs.open = false
  if (nav.classList.toggle('open')) menu.setAttribute('aria-expanded', 'true')
  else closeMenu()
})
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) closeMenu()
  if (!langs.contains(e.target)) langs.open = false
})
document.addEventListener('focusin', (e) => {
  if (!menu.contains(e.target) && !nav.contains(e.target)) closeMenu()
  if (!langs.contains(e.target)) langs.open = false
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (langs.open) {
      langs.open = false
      langs.querySelector('summary').focus()
    }
    if (nav.classList.contains('open')) {
      closeMenu()
      menu.focus()
    }
  }
  if (e.key === 'Tab' && !e.shiftKey && e.target === menu && nav.classList.contains('open')) {
    e.preventDefault()
    nav.querySelector('a').focus()
  }
})
const accountLink = $('.account-link')
if (accountLink) {
  const signedOut = accountLink.textContent
  const showAccount = async () => {
    try {
      const result = await fetch('/api/auth/status', {
        cache: 'no-store',
        credentials: 'same-origin',
        redirect: 'error',
      })
      if (result.ok)
        accountLink.textContent = (await result.json()).account ? (tr ? 'Hesabım' : 'My account') : signedOut
    } catch {}
  }
  window.addEventListener('pageshow', showAccount)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) showAccount()
  })
}
const store = document.body.dataset.store
if (store && /iPhone|iPod/.test(navigator.userAgent)) location.replace(store)

if ($('.filters')) {
  const field = $('.search input'),
    groups = document.querySelectorAll('[data-group]')
  const normalize = (s) =>
    s
      .toLowerCase()
      .replaceAll('ı', 'i')
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
  let active = '0'
  function filter() {
    let count = 0
    const term = normalize(field.value.trim())
    for (const section of document.querySelectorAll('.category')) {
      let visible = false
      for (const item of section.querySelectorAll('details')) {
        item.hidden =
          !(active === '0' || active === section.dataset.index) || !normalize(item.textContent).includes(term)
        if (!item.hidden) {
          visible = true
          count++
        } else item.open = false
      }
      section.hidden = !visible
    }
    $('#results').hidden = !!count
  }
  groups.forEach((btn) =>
    btn.addEventListener('click', () => {
      active = btn.dataset.group
      groups.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)))
      filter()
    }),
  )
  field.value = (new URLSearchParams(location.search).get('q') || '').slice(0, 80)
  field.addEventListener('input', filter)
  $('.search').addEventListener('submit', (e) => {
    e.preventDefault()
    filter()
  })
  filter()
}
const form = $('#support')
if (form) {
  const btn = form.querySelector('button'),
    status = form.querySelector('[role=status]')
  btn.disabled = false
  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    const values = Object.fromEntries(new FormData(form))
    if (values.message.trim().length < 10) {
      status.textContent = tr ? 'Lütfen en az 10 karakter yaz.' : 'Please enter at least 10 characters.'
      return
    }
    if (form.dataset.mode === 'draft') {
      try {
        await navigator.clipboard.writeText(
          form.elements.topic.selectedOptions[0].textContent + '\n' + values.message,
        )
        status.textContent = tr ? 'Taslak kopyalandı. Mesaj gönderilmedi.' : 'Draft copied. Nothing was sent.'
      } catch {
        form.elements.message.select()
        status.textContent = tr
          ? 'Seçili metni kopyalamak için cihazının Kopyala komutunu kullan.'
          : 'Use Copy on your device to copy the selected text.'
      }
      return
    }
    btn.disabled = true
    status.textContent = tr ? 'Gönderiliyor…' : 'Sending…'
    try {
      const r = await fetch('/api/support', {
        method: 'POST',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
        signal: AbortSignal.timeout(20000),
      })
      if (!r.ok || !(await r.json()).ok) throw Error()
      form.reset()
      status.textContent = tr ? 'Mesajın destek ekibine iletildi.' : 'Message sent to support.'
    } catch {
      status.textContent = tr
        ? 'Gönderim doğrulanamadı. Biraz sonra tekrar dene.'
        : 'Delivery could not be confirmed. Try again later.'
    } finally {
      btn.disabled = false
    }
  })
}
