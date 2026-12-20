// Build a self-contained iPhone journal. No remote WebView, API proxy or test credentials.
import { mkdir, writeFile, copyFile, readFile, readdir } from 'node:fs/promises'
import { authConfig } from '../lib/auth.mjs'
import { accountHTML } from '../src/account.mjs'
import { journalHTML } from '../src/journal.mjs'
import { symbol } from '../src/graphics.mjs'
import sharp from 'sharp'

const out = 'mobile-dist/'
await mkdir(out, { recursive: true })
const assets = [
  'account.js',
  'account.css',
  'journal.js',
  'journal-model.js',
  'training.js',
  'wellness.js',
  'exercises.js',
  'gym.js',
  'gym-art.js',
  'coach.js',
  'vault.js',
  'site.css',
  'journal.css',
  'coach.css',
  'workout.webp',
  'athlete-540.webp',
  'athlete-1060.webp',
  'inter.woff2',
  'inter-ext.woff2',
  'icon.svg',
]
for (const item of assets) await copyFile('dist/' + item, out + item)
const enabled = process.env.AUTH_EMAIL_ENABLED === '1' || process.env.AUTH_SMS_ENABLED === '1'
let provider = {}
if (enabled) {
  const { url, key, channels } = authConfig({
    ...process.env,
    AUTH_MODE: 'supabase',
    SITE_ORIGIN: 'https://localhost',
  })
  provider = { url, key, channels }
}
await writeFile(out + 'provider.json', JSON.stringify(provider))
await copyFile('mobile/account-api.js', out + 'account-api.js')
const bundled = [...assets, 'account-api.js', 'provider.json']
const csp =
  "default-src 'none'; base-uri 'none'; connect-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; form-action 'self'; object-src 'none'"
for (const lang of ['tr', 'en']) {
  const t = (a, b) => (lang === 'tr' ? a : b)
  const head =
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta http-equiv="Content-Security-Policy" content="' +
    csp +
    '"><title>Ascra</title><link rel="icon" href="/icon.svg">' +
    ['site', 'journal', 'coach'].map((file) => '<link rel="stylesheet" href="/' + file + '.css">').join('') +
    '<script type="module" src="/journal.js"></script>'
  const html =
    '<!doctype html><html lang="' +
    lang +
    '"><head>' +
    head +
    '</head><body data-iphone' +
    (enabled ? ' data-account' : '') +
    ' class="journal" ><main id="main">' +
    journalHTML(t, '/', true) +
    '</main></body></html>'
  const journal = t('index.html', 'en.html'),
    account = 'account-' + lang + '.html',
    privacy = 'privacy-' + lang + '.html'
  bundled.push(journal, account, privacy)
  await writeFile(out + journal, html)
  const sheet =
    '<!doctype html><html lang="' +
    lang +
    '"><head>' +
    head.split('<link rel="stylesheet" href="/journal.css">')[0] +
    '<link rel="stylesheet" href="/account.css">'
  const end = '</main></body></html>'
  const link = (key) => '/' + (['policy', 'support'].includes(key) ? privacy : journal)
  await writeFile(
    out + account,
    sheet +
      '<script type="module" src="/account.js"></script></head><body data-iphone class="account"><main id="main">' +
      accountHTML(t, link, t('/account-en.html', '/account-tr.html'), true) +
      end,
  )
  await writeFile(
    out + privacy,
    sheet +
      '</head><body class="account"><main class="account-wrap"><div class="account-panel"><h1>' +
      t('Yardım ve gizlilik', 'Help and privacy') +
      '</h1><p>' +
      t(
        'Hesap isteğe bağlı. Kod istediğinde e-posta adresin veya Türkiye cep telefonu numaran doğrulama için Supabase’e ve iletim sağlayıcısına gönderilir. Kodu kimseyle paylaşma. Kod gelmediyse bilgini kontrol edip bir dakika sonra yeniden dene.',
        'An account is optional. When you request a code, Supabase and the delivery provider process your email or Turkish mobile number for verification. Keep your code private. If it does not arrive, check your details and retry in one minute.',
      ) +
      '</p><p>' +
      t(
        'Oturum iOS Anahtar Zinciri’nde tutulur. Çıkış yapmak bu cihazdaki oturumu siler. Günlüğün hesabından ayrıdır. Antrenmanların sunucuya gönderilmez. Yerel kayıtları Ayarlar bölümünden silebilirsin.',
        'Your session is stored in iOS Keychain. Signing out removes the local session. The journal is separate from your account. Workouts stay on this device. Delete local data in Settings.',
      ) +
      '</p><a class="send" href="/' +
      account +
      '">' +
      t('Hesaba dön', 'Back to account') +
      '</a></div>' +
      end,
  )
}
for (const file of await readdir(out)) {
  if (!bundled.includes(file)) throw Error('Unexpected mobile asset: ' + file)
  if (
    /\.(js|html|css)$/.test(file) &&
    /sb_secret_|sb_publishable_|preview\.chatgpt\.site|\/api\/auth\//.test(await readFile(out + file, 'utf8'))
  )
    throw Error('Unexpected network reference')
}
const artwork = (size, width) => {
  const scale = width / 42,
    x = (size - width) / 2,
    y = (size - scale * 33) / 2
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
    size +
    ' ' +
    size +
    '" width="' +
    size +
    '" height="' +
    size +
    '"><rect width="100%" height="100%" fill="#0b0d0f"/><g transform="translate(' +
    x +
    ' ' +
    y +
    ') scale(' +
    scale +
    ')" color="#c1fa54">' +
    symbol +
    '</g></svg>'
  return sharp(Buffer.from(svg)).removeAlpha().png().toBuffer()
}
const images = 'ios/App/App/Assets.xcassets/'
await writeFile(images + 'AppIcon.appiconset/AppIcon-512@2x.png', await artwork(1024, 688))
const splash = await artwork(2732, 360)
for (const image of JSON.parse(await readFile(images + 'Splash.imageset/Contents.json', 'utf8')).images)
  await writeFile(images + 'Splash.imageset/' + image.filename, splash)
console.log('iPhone · TR / EN · ' + assets.length + ' offline assets')
