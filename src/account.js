import { api } from './account-api.js'
const $ = (q) => document.querySelector(q)
const tr = document.documentElement.lang === 'tr'
const t = (a, b) => (tr ? a : b)
const heading = $('#account-heading'),
  info = $('#auth-info'),
  error = $('#auth-error')
const identify = $('#identify'),
  verify = $('#verify'),
  profile = $('#profile'),
  field = $('#identity'),
  code = $('#otp')
const messages = {
  googleAge: t(
    'Google ile devam etmek için önce yaşını onayla.',
    'Confirm your age before continuing with Google.',
  ),
  invalid: t(
    'Bilgilerini kontrol et. Telefon için 5 ile başlayan 10 hane gir.',
    'Check your details. For a Turkish mobile number enter 10 digits starting with 5.',
  ),
  incorrect: t(
    'Kod yanlış veya süresi doldu. Kontrol edip yeniden dene.',
    'Code invalid or expired. Check it and try again.',
  ),
  expired: t(
    'Doğrulama süresi veya deneme hakkı bitti. Yeni bir kod iste.',
    'Verification expired or out of attempts. Request a new code.',
  ),
  unavailable: t(
    'Şu anda doğrulama yapılamıyor. Bağlantını kontrol edip tekrar dene.',
    'Verification unavailable. Check your connection and retry.',
  ),
  forbidden: t(
    'Bu bağlantıda doğrulama yapılamıyor. Hesap sayfasını doğrudan aç.',
    'Verification unavailable from here. Open the account page directly.',
  ),
  processing: t('Doğrulama sürüyor.', 'Verification in progress.'),
}
let config,
  method,
  intent = location.hash === '#register' ? 'register' : 'login',
  busy = false,
  retry = 0,
  until = 0,
  original = null
const updates = typeof BroadcastChannel === 'function' ? new BroadcastChannel('ascra-account') : null
let state = 'loading'
function display(next, title, description, focus = true) {
  state = next
  const registering = next === 'identify' && intent === 'register'
  $('#register-stories').hidden = !registering
  $('.account-cover').hidden = registering
  document.body.classList.toggle('creating', registering)
  resetStoryClock()
  identify.hidden = next !== 'identify'
  verify.hidden = next !== 'verify'
  profile.hidden = next !== 'profile'
  $('#guest-link').hidden = next === 'profile'
  $('#reconnect').hidden = next !== 'error'
  $('#sample-notice').hidden = config?.mode !== 'demo'
  heading.textContent = title
  $('#auth-description').textContent = description
  if (focus) heading.focus({ preventScroll: true })
}
function clean() {
  field.value = code.value = ''
  $('#masked').textContent = $('.sample-message b').textContent = ''
  $('.sample-message').hidden = true
  original = null
  until = retry = 0
}
function announce(message) {
  error.textContent = message
  error.hidden = !message
  if (message) error.focus()
}
function countdown() {
  if (state !== 'verify') return
  const wait = Math.max(0, Math.ceil((retry - Date.now()) / 1000))
  const expired = until <= Date.now()
  $('#resend').disabled = busy || wait > 0
  $('#resend').textContent =
    t('Yeni kod iste', 'Resend code') + (wait ? ' (' + wait + ' ' + t('sn', 's') + ')' : '')
  $('#verify .send').disabled = busy || expired
  if (expired && !code.disabled) {
    code.disabled = true
    code.value = ''
    $('.sample-message').hidden = true
    $('.sample-message b').textContent = ''
    announce(messages.expired)
  }
}
async function run(fn) {
  if (busy) return
  busy = true
  info.textContent = ''
  announce('')
  for (const node of document.querySelectorAll('.account-panel button')) node.disabled = true
  try {
    await fn()
  } catch (e) {
    if (e.error === 'signedIn') return location.reload()
    if (e.error === 'expired') until = 0
    if (e.error === 'wait') {
      retry = Date.now() + e.retryAfter * 1000
      announce(
        t(
          'Yeni kod için ' + e.retryAfter + ' saniye bekle.',
          'Wait ' + e.retryAfter + ' seconds before requesting another code.',
        ),
      )
    } else if (e.error === 'invalid' && method === 'email')
      announce(t('E-posta adresini kontrol edip tekrar dene.', 'Check your email address and try again.'))
    else announce(messages[e.error] || messages.unavailable)
  } finally {
    busy = false
    for (const node of document.querySelectorAll('.account-panel button')) node.disabled = false
    countdown()
  }
}
function entry() {
  const register = intent === 'register'
  $('.locale').hash = register ? 'register' : ''
  const sms = method === 'sms',
    demo = config.mode === 'demo'
  display(
    'identify',
    register ? t('Hesap oluştur', 'Create account') : t('Giriş yap', 'Sign in'),
    register
      ? t('İlk adımda iletişim bilgini doğrula.', 'Verify your contact details to get started.')
      : t('Tek kullanımlık kodla devam et.', 'Continue with a one-time code.'),
  )
  const google = !!config.google
  const hasOtp = config.channels.length > 0
  $('#google-option').hidden = !google
  $('#contact-label').hidden = $('.address').hidden = $('#identify .send').hidden = !hasOtp
  field.disabled = !hasOtp
  field.required = hasOtp
  if (!hasOtp)
    $('#auth-description').textContent = t('Google hesabınla devam et.', 'Use your Google account.')
  $('.auth-switch').hidden = config.channels.length < 2
  for (const button of document.querySelectorAll('[data-method]')) {
    button.hidden = !config.channels.includes(button.dataset.method)
    button.setAttribute('aria-pressed', String(button.dataset.method === method))
  }
  $('#contact-label').textContent = sms
    ? t('Cep telefonu · Türkiye', 'Mobile number · Türkiye')
    : t('E-posta adresi', 'Email address')
  $('#dial').hidden = !sms
  field.type = sms ? 'tel' : 'email'
  field.inputMode = sms ? 'tel' : 'email'
  field.autocomplete = demo ? 'off' : sms ? 'tel-national' : 'email'
  field.maxLength = sms ? 22 : 254
  field.placeholder = sms ? '5XX XXX XX XX' : t('ornek@adres.com', 'name@example.com')
  field.readOnly = demo
  field.value = demo ? (sms ? '5XX XXX 01 47' : 'demo@example.test') : ''
  $('#age-row').hidden = !register && !google
  $('#age').required = register
  $('#age').checked = false
  $('#identify .send span').textContent = demo
    ? t('Test kodu al', 'Get test code')
    : t('Kod gönder', 'Send code')
  $('#intent-prompt').textContent = register
    ? t('Zaten hesabın var mı?', 'Already registered?')
    : t('Hesabın yok mu?', 'New to Ascra?')
  $('#switch-intent').textContent = register ? t('Giriş yap', 'Sign in') : t('Kayıt ol', 'Create account')
}
async function refresh() {
  clean()
  try {
    config = await api('status')
  } catch {
    config = null
    display('error', t('Bağlantı kurulamadı', 'Connection unavailable'), messages.unavailable)
    return
  }
  if (config.account) {
    $('.locale').hash = ''
    display(
      'profile',
      t('Hesabım', 'My account'),
      config.mode === 'demo'
        ? t('Deneme oturumu açık.', 'Test session active.')
        : t('Giriş yaptın.', 'Signed in.'),
    )
    $('#masked').textContent = config.account.masked
    $('#verified-label').textContent =
      config.mode === 'demo'
        ? t('Test hesabı', 'Test account')
        : config.account.channel === 'google'
          ? t('Google ile giriş', 'Signed in with Google')
          : config.account.channel === 'sms'
            ? t('Telefon doğrulandı', 'Phone verified')
            : t('E-posta doğrulandı', 'Email verified')
  } else if (config.channels?.length || config.google) {
    method = config.channels.includes(method) ? method : config.channels[0]
    entry()
    if (location.hash === '#google-error') {
      history.replaceState(null, '', location.pathname)
      announce(
        t(
          'Google girişi tamamlanmadı. İstersen tekrar deneyebilirsin.',
          'Google sign-in did not finish. You can try again.',
        ),
      )
    }
  } else
    display(
      'off',
      t('Hesabım', 'My account'),
      t(
        'Giriş henüz etkin değil. Antrenman günlüğünü hesapsız kullanabilirsin.',
        'Sign-in is currently disabled. You can still use your journal.',
      ),
    )
}
async function send(data) {
  const reply = await api('request', data)
  original = data
  retry = Date.now() + reply.retryAfter * 1000
  until = Date.now() + reply.expiresIn * 1000
  code.value = ''
  code.disabled = false
  display(
    'verify',
    t('Kodunu gir', 'Enter your code'),
    config.mode === 'demo'
      ? t('Aşağıdaki örnek kodu kullan.', 'Use the sample code below.')
      : data.intent === 'login'
        ? t(
            'Bu bilgiyle kayıtlıysan kodu ' + reply.masked + ' üzerinden alacaksın.',
            'If registered, a code will be sent to ' + reply.masked + '.',
          )
        : t(
            'Doğrulama kodunu ' + reply.masked + ' için istedin.',
            'Code requested for ' + reply.masked + '.',
          ),
  )
  $('.sample-message').hidden = config.mode !== 'demo'
  $('.sample-message b').textContent = config.mode === 'demo' ? reply.preview : ''
  $('#code-help').textContent = t(
    'Kod en fazla 5 dakika geçerli. Kimseyle paylaşma.',
    'Code valid for up to 5 minutes. Keep it private.',
  )
  field.value = ''
  code.focus()
}
$('#age').addEventListener('change', (event) => {
  if (event.target.checked && error.textContent === messages.googleAge) announce('')
})
$('#google-button').onclick = () =>
  run(async () => {
    if (!config.google) return
    const adult = $('#age').checked
    if (!adult) {
      announce(messages.googleAge)
      $('#age').focus()
      return
    }
    const result = await api('google', { intent, lang: tr ? 'tr' : 'en', adult })
    const target = new URL(result.authorize)
    if (
      target.protocol !== 'https:' ||
      !/^[a-z0-9-]+\.supabase\.co$/.test(target.hostname) ||
      target.pathname !== '/auth/v1/authorize'
    )
      throw Error()
    location.assign(target.href)
  })
identify.addEventListener('submit', (event) => {
  event.preventDefault()
  if (!method) return
  run(() => send({ channel: method, value: field.value.trim(), intent, adult: $('#age').checked }))
})
verify.addEventListener('submit', (event) => {
  event.preventDefault()
  if (until <= Date.now()) return countdown()
  run(async () => {
    await api('verify', { code: code.value })
    if (original?.intent === 'register') {
      updates?.postMessage('login')
      location.replace($('#profile .send').href + '#setup')
      return
    }
    intent = 'login'
    if (location.hash) history.replaceState(null, '', location.pathname)
    await refresh()
    updates?.postMessage('login')
  })
})
code.addEventListener('input', () => {
  code.value = code.value.replace(/\D/g, '').slice(0, 6)
})
$('#fill-code').onclick = () => {
  code.value = $('.sample-message b').textContent
  code.focus()
}
$('#resend').onclick = () => run(() => send(original))
$('#change').onclick = () =>
  run(() => {
    const data = original
    clean()
    entry()
    field.value = data.value
    $('#age').checked = data.adult
  })
$('#switch-intent').onclick = () =>
  run(() => {
    intent = intent === 'login' ? 'register' : 'login'
    history.replaceState(null, '', location.pathname + (intent === 'register' ? '#register' : ''))
    const value = field.value
    entry()
    field.value = value
  })
for (const btn of document.querySelectorAll('[data-method]'))
  btn.onclick = () =>
    run(() => {
      if (method !== btn.dataset.method) {
        const age = $('#age').checked
        method = btn.dataset.method
        entry()
        $('#age').checked = age
      }
    })
$('#logout').onclick = () =>
  run(async () => {
    const result = await api('logout', {})
    updates?.postMessage('logout')
    await refresh()
    info.textContent = result.revoked
      ? t('Çıkış yaptın.', 'Signed out.')
      : t(
          'Bu cihazda çıkış yaptın. Sağlayıcı oturumu kapatılamadı.',
          'Signed out locally. Provider sign-out could not be confirmed.',
        )
  })
$('#reconnect').onclick = () => run(refresh)
if (updates) updates.onmessage = () => run(refresh)
window.addEventListener('hashchange', () => {
  const next = location.hash === '#register' ? 'register' : 'login'
  if (next === intent || !['identify', 'verify'].includes(state)) return
  run(() => {
    const value = field.value
    clean()
    intent = next
    entry()
    field.value = value || field.value
  })
})
window.addEventListener('pagehide', () => {
  clean()
  profile.hidden = verify.hidden = true
})
window.addEventListener('pageshow', (e) => {
  if (e.persisted) run(refresh)
})
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && state === 'profile') run(refresh)
})
setInterval(() => {
  countdown()
  if (!busy && state === 'profile' && Date.now() >= config.account.expiresAt) run(refresh)
}, 1000)

const stories = $('#register-stories')
const slides = [...stories.querySelectorAll('.story-slide')]
const pauseStory = $('#story-pause')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let playing = !reduced.matches,
  currentSlide = 0,
  storyTimer,
  swipeStart
function resetStoryClock() {
  clearTimeout(storyTimer)
  if (playing && !stories.hidden && !document.hidden)
    storyTimer = setTimeout(() => showSlide(currentSlide + 1), 6500)
  pauseStory.setAttribute(
    'aria-label',
    playing ? t('Geçişleri duraklat', 'Pause slideshow') : t('Geçişleri oynat', 'Play slideshow'),
  )
  pauseStory.classList.toggle('paused', !playing)
}
function showSlide(n, manual = false) {
  if (manual) playing = false
  currentSlide = (n + slides.length) % slides.length
  slides.forEach((slide, i) => {
    slide.hidden = i !== currentSlide
    stories.querySelector('[data-slide="' + i + '"]').setAttribute('aria-pressed', String(i === currentSlide))
  })
  stories.dataset.index = currentSlide
  resetStoryClock()
}
for (const button of stories.querySelectorAll('[data-slide]'))
  button.onclick = () => showSlide(+button.dataset.slide, true)
$('#story-prev').onclick = () => showSlide(currentSlide - 1, true)
$('#story-next').onclick = () => showSlide(currentSlide + 1, true)
pauseStory.onclick = () => {
  playing = !playing
  resetStoryClock()
}
reduced.addEventListener('change', () => {
  playing = !reduced.matches
  resetStoryClock()
})
stories.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    showSlide(currentSlide + (e.key === 'ArrowRight' ? 1 : -1), true)
  }
})
stories.addEventListener(
  'touchstart',
  (e) => {
    swipeStart = e.touches[0]
  },
  { passive: true },
)
stories.addEventListener(
  'touchend',
  (e) => {
    if (!swipeStart) return
    const dx = e.changedTouches[0].clientX - swipeStart.clientX
    const dy = e.changedTouches[0].clientY - swipeStart.clientY
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) showSlide(currentSlide + (dx < 0 ? 1 : -1), true)
    swipeStart = null
  },
  { passive: true },
)
document.addEventListener('visibilitychange', resetStoryClock)
run(refresh)
