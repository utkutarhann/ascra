import { pages, articles } from '../content/pages.mjs'
import { faq } from '../content/faq.mjs'
import { icon, mark, apple, sample, visual } from './graphics.mjs'
import { journalHTML } from './journal.mjs'
import { accountHTML } from './account.mjs'
import { demoHTML } from './demo.mjs'

pages.account = [
  '/account',
  'Hesabım',
  'Ascra hesabına tek kullanımlık kodla giriş yap veya yeni bir hesap oluştur.',
  'My account',
  'Sign in or create an Ascra account with a one-time code.',
]
pages.demo = [
  '/demo',
  'Uygulamayı dene',
  'Ascra mobil uygulamasını örnek verilerle keşfet.',
  'Try the app',
  'Explore the Ascra mobile app with sample data.',
]
pages.journal = [
  '/journal',
  'Antrenman günlüğü',
  'Antrenmanlarını kaydet, haftalık ilerlemeni gör ve istersen günlüğünü bu cihazda şifreyle sakla.',
  'Workout journal',
  'Log workouts, track weekly progress and save an encrypted journal on this device if you choose.',
]
export { pages }
export function path(id, lang) {
  return (lang === 'tr' ? '/tr' : '') + pages[id][0] || '/'
}
export const escapeHTML = (s) =>
  s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
export function render(id, lang, cfg) {
  const tr = lang === 'tr',
    t = (a, b) => (tr ? a : b),
    other = t('en', 'tr')
  const link = (k) => path(k, lang)
  const title = (k) => pages[k][t(1, 3)],
    intro = (k) => pages[k][t(2, 4)]
  const legal = pages[id][0].startsWith('/legal')
  const url = link(id),
    alt = id === 'kvkk' ? '/legal/privacy' : path(id, other)
  const a = (k, text, cls = '') =>
    `<a href="${link(k)}" class="${cls}"${k === id ? ' aria-current="page"' : ''}>${text || title(k)}</a>`
  const more = (k, text) => a(k, (text || title(k)) + icon('ArrowUpRight'), 'more')
  const logo = a('home', mark + 'Ascra', 'logo')
  const small = { faq: t('SSS', 'FAQ'), privacy: t('Gizlilik', 'Privacy'), pricing: t('Fiyatlar', 'Pricing') }
  const nav =
    a('how') +
    `<a href="${link('home')}#features">${t('Özellikler', 'Features')}</a>` +
    a('pricing', small.pricing) +
    a('faq', small.faq) +
    a('privacy', small.privacy) +
    a('account', t('Giriş yap', 'Sign in'), 'account-link')
  const download = cfg.store ? cfg.store + '&amp;ct=' + id + '-' + lang : link('download')
  const storeBtn = `<a class="store" href="${download}">${apple}<span>${cfg.store ? t('Şimdi indir', 'Download on the') : t('Çok yakında', 'Coming soon to the')}<b>${t(cfg.store ? 'App Store' : 'App Store’da', 'App Store')}</b></span></a>`
  const demoBtn = a('demo', icon('Play', 'play') + t('Uygulamayı dene', 'Try the app'), 'demo-link')
  const qr = cfg.store
    ? '<img class="qr" src="/qr.svg" width="82" height="82" alt="' +
      t('App Store karekodu', 'App Store QR code') +
      '">'
    : ''
  const header = `<a href="#main" class="skip">${t('İçeriğe geç', 'Skip to content')}</a><header><div class="wrap header-inner">${logo}
    <nav id="main-nav" aria-label="${t('Ana menü', 'Main menu')}">${nav}${a('support', null, 'mob')}</nav>
    <div class="actions">
      <details class="languages"><summary aria-label="${t('TR · Dil seç', 'ENG · Choose language')}">${icon('Globe2')} ${t('TR','ENG')} ${icon('ChevronDown')}</summary>
        <div><a lang="${other}" hreflang="${other}" href="${alt}">${t('ENG · English', 'TR · Türkçe')} ${icon('ArrowUpRight')}</a></div>
      </details>
      <a class="pill head-cta" href="${cfg.store ? download : link('journal')}">${cfg.store ? apple : icon('NotebookPen')} ${cfg.store ? t('App Store’dan indir', 'Download') : t('Günlüğüm', 'My journal')} ${icon('ArrowUpRight')}</a>
      <button class="menu mob" type="button" aria-label="${t('Menü', 'Menu')}" aria-expanded="false" aria-controls="main-nav">${icon('Menu')}${icon('X')}</button>
    </div></div></header>`
  const footer = `<footer><div class="wrap"><div class="footer-links"><div>${logo}<p>${t('Gelişimini takip et.', 'Track your progress.')}</p></div>
    <div><strong>${t('Ürün', 'Product')}</strong>${a('how')}${a('pricing')}${a('privacy')}${a('journal')}${a('account')}${a('demo')}${a('download', 'App Store')}</div>
    <div><strong>Ascra</strong>${a('about')}${a('support')}${a('faq', small.faq)}${a('delete')}</div>
    <div><strong>${t('Yasal', 'Legal')}</strong>${a('policy')}${a('terms')}${a('subscription')}${a('cookies')}${tr ? a('kvkk') : ''}</div></div>
    <div class="credits">© Ascra ${new Date().getFullYear()}<span>${t('18 yaş ve üzeri için', 'For ages 18 and up')}</span></div></div></footer>`
  const faqLink = (k) =>
    k === 'refund'
      ? '<a href="https://reportaproblem.apple.com/" rel="noreferrer">Apple ↗</a>'
      : k
        ? a(k)
        : ''
  const accordion = (items) =>
    items
      .map(
        ([q, ans, k]) =>
          `<details class="question"><summary>${q}${icon('Plus')}</summary><p>${ans} ${faqLink(k)}</p></details>`,
      )
      .join('')
  const features = [
    [
      'CalendarRange',
      t('Kişisel plan', 'Personal plan'),
      t('Hedefine ve ekipmanına göre.', 'Built around your goals.'),
      'how',
    ],
    [
      'ChartNoAxesCombined',
      t('Akıllı takip', 'Smart tracking'),
      t('Her set, her tekrar kayıtta.', 'Every set and rep logged.'),
      'journal',
    ],
    [
      'ScanLine',
      t('Fotoğrafla gelişim', 'Progress photos'),
      t('Değişimi yan yana gör.', 'See changes side by side.'),
      'privacy',
    ],
    [
      'ShieldCheck',
      t('Önce gizlilik', 'Privacy first'),
      t('Verilerin senin kontrolünde.', 'You control your data.'),
      'policy',
    ],
  ]
  const steps = [
    [
      t('Setlerini kaydet.', 'Log your sets.'),
      t(
        'Tekrarlarını ve ağırlıklarını kaydet. Bir sonraki antrenmanda en son nerede kaldığını gör.',
        'Record your reps and weights. Next time you train, see right where you left off.',
      ),
    ],
    [
      t('Değişimi gör.', 'Check in.'),
      t(
        'İstersen iki haftada bir aynı ışıkta ve açıda fotoğraf çek. İki tarihi yan yana karşılaştır.',
        'If you like, take a photo every two weeks with similar light and framing. Compare dates side by side.',
      ),
    ],
    [
      t('Planını güncelle.', 'Adapt your plan.'),
      t(
        'Haftalık önerinin nedenini incele. Kabul et, düzenle veya mevcut planınla devam et.',
        'Review the reason behind a suggestion. Accept it, adjust it or stick with your current plan.',
      ),
    ],
  ]
  const timeline = `<div class="timeline">${steps.map(([h, p], i) => `<article><div class="step-art">${sample(t, i)}</div><b>0${i + 1}</b><h3>${h}</h3><p>${p}</p></article>`).join('')}</div>`
  const cta = `<section class="cta"><div class="wrap"><h2>${t('İlk haftanı keşfet.', 'Explore your first week.')}</h2><div class="buttons">${storeBtn}${qr}${demoBtn}</div></div></section>`
  function home() {
    return `<section class="hero"><div class="wrap hero-layout">
      <div class="hero-text"><div class="eyebrow">${icon('Sparkles')}${t('Yapay zekâ destekli antrenman', 'AI-powered training')}</div>
      <h1>${t('Sen geliştikçe', 'Train smarter.')}<br><span>${t('planın da gelişir.', 'Grow stronger.')}</span></h1>
      <p>${t('Ascra, antrenman kayıtlarını ve isteğe bağlı gelişim fotoğraflarını analiz ederek her hafta sana özel bir plan önerir.', 'Ascra turns your workout logs and optional progress photos into a personalized training plan that adapts every week.')}</p>
      <div class="buttons">${storeBtn}${qr}${demoBtn}</div></div>
      ${visual(t)}</div></section>
    <section id="features" class="features"><div class="wrap feature-grid">${features.map(([i, h, p, k]) => a(k, icon(i) + `<div><h2>${h}</h2><p>${p}</p></div>`)).join('')}</div></section>
    <section class="wrap process"><div class="eyebrow">${title('how')}</div><h2>${t('Üç adımda yeni haftan.', 'Your next week in three steps.')}</h2>${timeline}${more('how', t('Haftalık değerlendirmeyi keşfet', 'Explore the weekly review'))}</section>
    <section class="paper"><div class="wrap home-cards">
    <div>${icon('ShieldCheck')}<h2>${t('Fotoğraf seçimi senin.', 'Photos are up to you.')}</h2><p>${intro('privacy')}</p>${more('privacy', t('Gizlilik yaklaşımımız', 'Our approach to privacy'))}</div>
    <div>${icon('Layers')}<h2>${t('Ücretsiz başla.', 'Start free.')}</h2><p>${intro('pricing')}</p>${more('pricing', t('Planları karşılaştır', 'Compare plans'))}</div></div>
    <div class="wrap teaser"><h2>${title('faq')}</h2>${accordion([faq[lang][0][1][0], faq[lang][3][1][1], faq[lang][4][1][1]])}${more('faq', t('Tüm sorular', 'All questions'))}</div></section>${cta}`
  }

  const search = `<form action="${link('faq')}" class="search" role="search">${icon('Search')}<input type="search" maxlength="80" name="q" aria-label="${t('Sorularda ara', 'Search questions')}" placeholder="${t('Sorularda ara…', 'Search questions…')}"><button aria-label="${t('Ara', 'Search')}">${icon('ArrowRight')}</button></form>`
  function questions() {
    const cats = faq[lang]
    return (
      search +
      `<div class="filters">${[t('Tümü', 'All'), ...cats.map((c) => c[0])].map((v, i) => `<button type="button" data-group="${i}" aria-pressed="${!i}">${v}</button>`).join('')}</div>
      <p role="status" id="results" hidden>${t('Eşleşen soru bulunamadı.', 'No questions found.')}</p>
      ${cats.map(([h, items], i) => `<section class="category" data-index="${i + 1}"><h2>${h}</h2>${accordion(items)}</section>`).join('')}
      ${more('support', t('Başka bir sorum var', 'Ask another question'))}`
    )
  }
  function pricing() {
    const rows = [
      [t('Set kaydı ve egzersiz kütüphanesi', 'Workout log and exercise library'), 1],
      [t('İlk hafta önizlemesi', 'First week preview'), 1],
      [t('Fotoğraf kaydı', 'Photo check-ins'), '1', t('Sınırsız', 'Unlimited')],
      [t('Haftalık plan güncellemesi', 'Weekly adaptive plan')],
      [t('Ağırlık ve tekrar önerileri', 'Weight and rep suggestions')],
      [t('Haftalık değerlendirme', 'Weekly review')],
      [t('Verileri dışa aktarma', 'Data export')],
    ]
    const yes = icon('Check') + '<span class="sr">' + t('Dahil', 'Included') + '</span>',
      no = '—<span class="sr">' + t('Dahil değil', 'Not included') + '</span>'
    return `<table><thead><tr><th>${t('Özellik', 'Feature')}</th><th>${t('Ücretsiz', 'Free')}</th><th>Premium</th></tr></thead><tbody>${rows.map(([k, f, p]) => `<tr><th scope="row">${k}</th><td>${f === 1 ? yes : f || no}</td><td>${p || yes}</td></tr>`).join('')}</tbody></table>
    <h2>${t('Ödeme ve deneme', 'Billing and trial')}</h2><p>${articles.subscription[0][t(1, 3)]} ${articles.subscription[1][t(1, 3)]}</p>${more('subscription')}${more('faq')}`
  }
  function support() {
    return `<form id="support" data-mode="${cfg.contact ? 'send' : 'draft'}" method="post" action="/api/support" autocomplete="off">
      ${
        cfg.contact
          ? `<p>${t('Yanıt hedefimiz iki iş günü.', 'Our target is two business days.')} <a href="mailto:${cfg.email}">${cfg.email}</a></p>
      <label>${t('E-posta', 'Email')}<input type="email" maxlength="254" name="email" required></label>`
          : `<p class="notice">${t('Destek kutusu henüz açık değil. Mesajını burada hazırlayıp kopyalayabilirsin. Site taslağını kaydetmez veya göndermez.', 'The support inbox is not open yet. Prepare and copy a draft here. This site won’t save or send it.')}</p>`
      }
      <label>${t('Konu', 'Topic')}<select name="topic">${t(
        ['Genel', 'Hesap', 'Abonelik', 'Gizlilik', 'Hata bildirimi', 'Öneri'],
        ['General', 'Account', 'Subscription', 'Privacy', 'Bug report', 'Suggestion'],
      )
        .map((s, i) => `<option value="${i}">${s}</option>`)
        .join('')}</select></label>
      <label>${t('Mesajın', 'Message')}<textarea maxlength="1500" minlength="10" required name="message" rows="6"></textarea></label>
      <input name="website" tabindex="-1" hidden>
      <button class="pill" type="submit" disabled>${cfg.contact ? t('Gönder', 'Send') : t('Taslağı kopyala', 'Copy draft')}${icon(cfg.contact ? 'Send' : 'Copy')}</button>
      <p role="status"></p><noscript>${t('Bu form için JavaScript gerekli.', 'Enable JavaScript to use this form.')}</noscript></form>${more('faq')}`
  }
  function body() {
    if (id === 'home') return home()
    if (id === 'account') return accountHTML(t, link, alt)
    if (id === 'journal') return journalHTML(t, link('home'))
    if (id === 'demo') return demoHTML(t, alt, link('home'))
    if (id === 'download')
      return `<section class="wrap hero-layout download"><div class="hero-text"><div class="eyebrow">${cfg.store ? 'App Store' : t('Yakında App Store’da', 'Coming soon to the App Store')}</div><h1>${title(id)}</h1><p>${intro(id)} ${cfg.store ? '' : t('Uygulama henüz yayımlanmadı. Beklerken örnek bir haftayı deneyebilirsin.', 'The app is not live yet. Explore a sample week while you wait.')}</p>
      <div class="buttons">${cfg.store ? storeBtn + qr : mark}${demoBtn}</div></div>${visual(t, false)}</section>`
    let extra = ''
    if (id === 'how')
      extra =
        '<h2 class="sr">' +
        t('Üç adım', 'Three steps') +
        '</h2>' +
        timeline +
        '<a class="more" href="' +
        link('demo') +
        '#review">' +
        t('Öneriyi değiştirmeyi dene', 'Try editing a suggestion') +
        icon('ArrowUpRight') +
        '</a>'
    else if (id === 'faq') extra = questions()
    else if (id === 'pricing') extra = pricing()
    else if (id === 'support') extra = support()
    else if (['missing', 'maintenance'].includes(id))
      extra = search + more('home', t('Ana sayfa', 'Home')) + more('download') + more('support')
    else {
      if (legal && id !== 'cookies')
        extra = `<p class="notice">${t('Yayın öncesi taslak. Hukuki inceleme henüz tamamlanmadı.', 'Pre-release draft pending legal review.')}</p>`
      extra += articles[id].map((row) => `<h2>${row[t(0, 2)]}</h2><p>${row[t(1, 3)]}</p>`).join('')
      if (id === 'policy')
        extra +=
          '<h2>' +
          title('support') +
          '</h2><p>' +
          (cfg.contact
            ? t(
                'Yalnızca gönderdiğin adres, konu ve mesaj destek kutusuna iletilir. Site ek bir kopya tutmaz.',
                'Only your email, topic and message are sent to the support inbox. The site stores no additional copy.',
              )
            : t(
                'Destek taslağın tarayıcıda hazırlanır. Sunucuya gönderilmez.',
                'Your draft stays in the browser. It is never submitted.',
              )) +
          '</p>'
      extra += more(id === 'privacy' || id === 'cookies' ? 'policy' : 'support')
    }
    return `<section class="paper"><div class="${id === 'how' ? 'wrap' : 'reader'} inner"><div class="eyebrow">${mark} Ascra ${id === 'missing' ? ' / 404' : ''}</div><h1>${title(id)}</h1><p class="intro">${intro(id)}</p>${extra}</div></section>${['how', 'pricing', 'privacy', 'about'].includes(id) ? cta : ''}`
  }
  const metaTitle = title(id) + ' | Ascra'
  const ld =
    id === 'faq'
      ? {
          '@type': 'FAQPage',
          mainEntity: faq[lang].flatMap(([_, items]) =>
            items.map(([name, text]) => ({
              '@type': 'Question',
              name,
              acceptedAnswer: { '@type': 'Answer', text },
            })),
          ),
        }
      : id === 'home'
        ? {
            '@type': 'MobileApplication',
            name: 'Ascra',
            operatingSystem: 'iOS',
            applicationCategory: 'HealthApplication',
            description: intro(id),
            ...(cfg.store ? { downloadUrl: cfg.store } : {}),
          }
        : null
  const demo = id === 'demo',
    journal = id === 'journal',
    account = id === 'account',
    isApp = demo || journal || account
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#090a0b">
    <title>${metaTitle}</title><meta name="description" content="${intro(id)}">
    <meta property="og:title" content="${metaTitle}"><meta property="og:description" content="${intro(id)}"><meta property="og:type" content="website"><meta property="og:image" content="${cfg.origin}/share-${lang}.jpg">
    <link rel="canonical" href="${cfg.origin}${url}">
    ${(id === 'kvkk' ? ['tr'] : ['tr', 'en', 'x-default']).map((l) => `<link rel="alternate" hreflang="${l}" href="${cfg.origin}${path(id, l)}">`).join('')}
    ${!cfg.index || isApp || ['maintenance', 'missing'].includes(id) ? '<meta name="robots" content="noindex,nofollow">' : ''}
    ${cfg.store ? `<meta name="apple-itunes-app" content="app-id=${cfg.appleId}">` : ''}
    <link rel="icon" href="/icon.svg"><link rel="preload" href="/inter.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="/site.css">${account ? '<link rel="stylesheet" href="/account.css">' : ''}${demo ? '<link rel="stylesheet" href="/demo.css">' : ''}
    ${journal ? `<link rel="manifest" href="/journal-${lang}.webmanifest"><link rel="apple-touch-icon" href="/journal-192.png"><link rel="stylesheet" href="/journal.css"><link rel="stylesheet" href="/coach.css"><meta name="apple-mobile-web-app-capable" content="yes">` : ''}
    ${ld ? '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', ...ld }).replaceAll('<', '\\u003c') + '</script>' : ''}
    ${account ? '<script type="module" src="/account.js"></script>' : journal ? '<script type="module" src="/journal.js"></script>' : `<script src="/${demo ? 'demo' : 'site'}.js" defer></script>`}</head>
    <body class="${id}"${cfg.store && id === 'download' ? ' data-store="' + escapeHTML(cfg.store) + '&amp;ct=download-' + lang + '"' : ''}>${isApp ? '' : header}<main id="main">${body()}</main>${isApp ? '' : footer}</body></html>`
}
