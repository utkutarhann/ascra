import { icon, mark } from './graphics.mjs'
const barbell = `<svg viewBox="0 0 360 165" aria-hidden="true" class="barbell">
  <defs>
    <linearGradient id="iron" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#848782"/><stop offset=".28" stop-color="#323537"/><stop offset=".78" stop-color="#131416"/><stop offset="1" stop-color="#4a4b4e"/></linearGradient>
    <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ebffd0"/><stop offset=".4" stop-color="#9cdb43"/><stop offset="1" stop-color="#476222"/></linearGradient>
    <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#444"/><stop offset=".32" stop-color="#e6e7ea"/><stop offset=".59" stop-color="#616467"/><stop offset="1" stop-color="#292b2f"/></linearGradient>
    <g id="plate"><path d="M0 -53H21A24 53 0 0 1 21 53H0A24 53 0 0 1 0-53" stroke="#a1a69b" stroke-width=".7" fill="url(#iron)"/>
    <ellipse rx="24" ry="53" fill="#222426" stroke="#777975"/><ellipse rx="20" ry="45" fill="url(#iron)" stroke="#111" stroke-width="2"/><ellipse rx="14" ry="32" fill="#1c1e20" stroke="#616361"/>
    <ellipse rx="8" ry="18" fill="url(#rim)"/><ellipse rx="5" ry="11" fill="#16171a"/></g>
  </defs>
  <g fill="none" stroke="#c1fa54" opacity=".38" transform="rotate(-15 180 82)"><ellipse cx="180" cy="80" rx="172" ry="44"/><ellipse cx="180" cy="80" rx="156" ry="53" stroke-dasharray="3 6"/><ellipse cx="180" cy="80" rx="137" ry="59" opacity=".45"/></g>
  <g class="weight-art"><g transform="translate(180 82) rotate(-17) scale(.91 .95) skewX(10)">
  <use href="#plate" x="88"/><use href="#plate" x="64"/><use href="#plate" x="40"/>
  <path d="M-78-9H40Q48 0 40 9H-78Z" fill="url(#steel)"/><path d="M-42 0H30" stroke="#232527" stroke-width="16" opacity=".45" stroke-dasharray="1 2"/>
  <use href="#plate" x="-64"/><use href="#plate" x="-88"/><use href="#plate" x="-112"/>
  <path d="M-132-10H-112Q-103 0-112 10H-132Z" fill="url(#steel)"/><ellipse cx="-132" rx="5" ry="10" fill="#16181a" stroke="#aaa"/><ellipse cx="-132" rx="3" ry="6" fill="#c1fa54"/>
  </g></g><g fill="#c1fa54"><path d="m50 12 3 10 10 3-10 3-3 10-3-10-10-3 10-3zM307 103l2 7 8 2-8 2-2 8-2-8-7-2 7-2z"/><circle cx="281" cy="142" r="3"/><circle cx="102" cy="18" r="2"/></g>
</svg>`
export function demoHTML(t, alt, home) {
  const icons = [
    'ArrowLeft',
    'ArrowRight',
    'House',
    'Dumbbell',
    'ChartNoAxesCombined',
    'UserRound',
    'Flame',
    'Clock3',
    'ChevronRight',
    'ChevronLeft',
    'CircleCheck',
    'Sparkles',
    'ScanLine',
    'ShieldCheck',
    'Check',
    'Timer',
    'CalendarDays',
    'RotateCcw',
    'LockKeyhole',
    'Sun',
    'Moon',
    'Plus',
    'Minus',
    'Settings2',
    'Pencil',
    'X',
    'Repeat2',
    'Target',
    'ArrowUpRight',
    'Camera',
    'Info',
    'CircleHelp',
    'Zap',
  ]
  return `<div class="demo-wrap">
    <div class="guide"><a href="${home}" class="logo">${mark}Ascra</a>
      <div class="eyebrow">${t('Etkileşimli demo', 'Interactive demo')}</div><h1>${t('İlk haftanı', 'One week')}<br><span>${t('keşfet.', 'in your hands.')}</span></h1>
      <p>${t('Planını düzenle, bir set kaydet ve gelecek haftanın önerisini gör. Demodaki değişiklikler sayfayı yenilediğinde silinir.', 'Explore a sample week. Your changes disappear when you reload the page.')}</p>
      <div class="prompts">${[t('Planını seç', 'Pick a plan'), t('Bir set kaydet', 'Log a set'), t('Öneriyi değerlendir', 'Review the suggestion')].map((v, i) => `<button data-go="${['plan', 'session', 'review'][i]}"><b>0${i + 1}</b>${v} ${icon('ArrowUpRight')}</button>`).join('')}</div>
    </div>
    <div class="app"><h1 class="sr mobile-title">Ascra · ${t('Uygulama demosu', 'App demo')}</h1><div class="demo-top"><a href="${home}" aria-label="${t('Ascra ana sayfasına dön', 'Back to Ascra')}">${icon('ArrowLeft')} Ascra</a><button id="demo-info" aria-haspopup="dialog">${t('Örnek hafta', 'Sample week')} ${icon('Info')}</button><a href="${alt}" aria-label="${t('ENG · Switch to English', 'TR · Türkçeye geç')}">${t('ENG', 'TR')}</a></div>
    <dialog id="about-demo" aria-labelledby="demo-heading"><h2 id="demo-heading">${t('Demo nasıl çalışır?', 'How does this demo work?')}</h2>
    <p>${t('Haftalık planını denemek için Plan → Düzenle bölümünden hedefini, gün sayısını ve ekipmanını seç. Bugün ekranından antrenmana başla.', 'In Plan → Edit, pick your goal, training days and equipment. Start a workout from Today.')}</p>
    <p>${t('Yalnızca örnek veriler kullan. Kayıtların sunucuya gitmez. Sayfayı yenilediğinde veya dil değiştirdiğinde sıfırlanır. Öneriler örnek kurallara dayanır.', 'Use sample data only. Entries stay in memory and reset when you reload or switch languages. Suggestions use sample rules.')}</p>
    <p>${t('18 yaş ve üzeri için hazırlanmıştır. Tıbbi tavsiye içermez.', 'For ages 18 and up. No medical advice is provided.')}</p>
    <p><a class="more" href="${t('/tr/journal', '/journal')}">${t('Kendi günlüğümü aç', 'Open my journal')} ${icon('ArrowUpRight')}</a></p>
    <button class="pill" id="dismiss-info">${t('Anladım', 'Got it')}</button></dialog>
    <div id="view"><noscript>${t('Demoyu kullanmak için JavaScript’i aç.', 'Enable JavaScript to use this demo.')}</noscript></div>
    <div role="status" id="feedback" class="sr"></div>
    <nav class="tabs" aria-label="${t('Uygulama', 'App')}">${['today', 'plan', 'progress', 'profile'].map((key, i) => `<button data-go="${key}">${icon(icons[i + 2])}${t(['Bugün', 'Plan', 'Gelişim', 'Profil'], ['Today', 'Plan', 'Progress', 'Profile'])[i]}</button>`).join('')}</nav>
    </div></div>
    <template id="symbols">${icons.map((key) => `<span data-icon="${key}">${icon(key)}</span>`).join('')}<div data-icon="art">${barbell}</div></template>`
}
