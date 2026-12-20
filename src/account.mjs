import { registration } from './registration.mjs'
import { icon, mark } from './graphics.mjs'

export function accountHTML(t, link, alt, native = false) {
  const submit = (label) =>
    '<button class="send" type="submit"><span>' + label + '</span>' + icon('ArrowRight') + '</button>'
  return `<div class="account-wrap">
  <div class="account-head">
    <a href="${link('home')}" class="logo">${mark}Ascra</a>
    <div class="locale-pair" role="group" aria-label="${t('Dil seç', 'Choose language')}">${['tr', 'en'].map((l) => (l === t('tr', 'en') ? '<span aria-current="true">' + (l === 'tr' ? 'TR' : 'ENG') + '</span>' : '<a class="locale" href="' + alt + '" lang="' + l + '">' + (l === 'tr' ? 'TR' : 'ENG') + '</a>')).join('')}</div>
  </div>
  <div class="account-grid">
   ${registration(t)}
   <aside class="account-cover" aria-hidden="true">
    <div><span>${icon('Activity')} Ascra</span><strong>${t('Her tekrar<br>bir adım.', 'Every rep<br>counts.')}</strong></div>
   </aside>
   <section aria-labelledby="account-heading" class="account-panel">
    <div class="auth-mark">${icon('ShieldCheck')}${t('Ascra hesabı', 'Ascra account')}</div>
    <h1 id="account-heading" tabindex="-1">${t('Hesabım', 'My account')}</h1>
    <p id="auth-description">${t('Bağlantı kontrol ediliyor…', 'Checking connection…')}</p>
    <noscript>${t('Doğrulama için JavaScript gerekli.', 'Enable JavaScript to verify your account.')}</noscript>
    <div id="sample-notice" class="auth-note" hidden>${icon('FlaskConical')}<span><strong>${t('Deneme modu', 'Test mode')}</strong>${t('Örnek bilgilerle çalışır. Gerçek SMS veya e-posta gönderilmez.', 'Uses sample details. No real SMS or email is sent.')}</span></div>
    <div id="auth-error" role="alert" tabindex="-1" hidden></div>
    <button type="button" id="reconnect" class="subtle" hidden>${icon('RefreshCw')}${t('Tekrar dene', 'Try again')}</button>
    <form id="identify" method="post" autocomplete="on" hidden>
      <div class="auth-switch">
       <button type="button" data-method="sms">${icon('Smartphone')}SMS</button>
       <button type="button" data-method="email">${icon('Mail')}${t('E-posta', 'Email')}</button>
      </div>
      <label for="identity" id="contact-label"></label>
      <div class="address"><span id="dial">+90</span><input id="identity" required></div>
      <label class="confirm-age" id="age-row" hidden><input type="checkbox" id="age"><span>${t('18 yaşındayım veya daha büyüğüm.', 'I am 18 or older.')}</span></label>
      <p class="privacy">${t('Hesap ve doğrulama verilerin için', 'For account and verification data, read the')} <a href="${link('policy')}">${t('gizlilik metnini incele.', 'privacy notice.')}</a></p>
      ${submit(t('Kod gönder', 'Send code'))}
      <div id="google-option" hidden>
        <p id="google-info" class="privacy">${t('Google ile ilk girişinde hesap oluşturulur.', 'Your first Google sign-in creates an account.')}</p>
        <button type="button" id="google-button" aria-describedby="google-info">${icon('ArrowUpRight')}${t('Google ile devam et', 'Continue with Google')}</button>
      </div>
      <div class="intent"><span id="intent-prompt"></span> <button type="button" id="switch-intent"></button></div>
    </form>
    <form id="verify" method="post" hidden>
      <div class="sample-message" hidden><span>${t('Örnek mesaj', 'Sample message')}</span><b></b><button id="fill-code" type="button">${t('Kodu kullan', 'Use code')}</button></div>
      <label for="otp">${t('6 haneli kod', '6-digit code')}</label>
      <input id="otp" type="text" inputmode="numeric" autocomplete="one-time-code" autocapitalize="off" pattern="[0-9]{6}" maxlength="6" required placeholder="······" aria-describedby="code-help">
      <p id="code-help">${t('Kodu kimseyle paylaşma.', 'Keep this code private.')}</p>
      ${submit(t('Doğrula', 'Verify'))}
      <div class="verify-tools"><button type="button" id="change">${icon('ChevronLeft')}${t('Geri', 'Back')}</button><button type="button" id="resend"></button></div>
    </form>
    <div id="profile" hidden>
     <div class="verified">${icon('CircleCheck')}<span><b id="masked"></b><small id="verified-label"></small></span></div>
     <p>${native ? t('Antrenmanların bu cihazda kalır. Şifreli günlüğünü kendi parolanla açabilirsin.', 'Workouts stay on this device. Your encrypted journal opens with its own passphrase.') : t('Antrenmanların bu tarayıcıda kalır. Şifreli günlüğünü kendi parolanla açabilirsin.', 'Workouts stay in this browser. Your encrypted journal opens with its own passphrase.')}</p>
     <a class="send" href="${link('journal')}">${t('Günlüğümü aç', 'Open my journal')}${icon('ArrowRight')}</a>
     <button type="button" class="subtle" id="logout">${icon('LogOut')}${t('Çıkış yap', 'Sign out')}</button>
    </div>
    <p id="auth-info" role="status"></p>
    <a id="guest-link" href="${link('journal')}">${icon('NotebookPen')}${t('Hesapsız devam et', 'Continue without an account')}</a>
   </section>
  </div>
  <div class="account-foot"><a href="${link('home')}">${icon('ArrowLeft')}${native ? t('Günlüğe dön', 'Back to journal') : t('Ana sayfa', 'Home')}</a><a href="${link('support')}">${native ? t('Yardım ve gizlilik', 'Help and privacy') : t('Yardım al', 'Get help')}</a></div>
 </div>`
}
