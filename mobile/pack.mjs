// Build a self-contained iPhone journal. No remote WebView, API proxy or test credentials.
import { mkdir, writeFile, copyFile, readFile, readdir } from 'node:fs/promises'
import { journalHTML } from '../src/journal.mjs'
import { symbol } from '../src/graphics.mjs'
import sharp from 'sharp'

const out = 'mobile-dist/'
await mkdir(out, { recursive: true })
const assets = [
  'journal.js',
  'journal-model.js',
  'training.js',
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
    '</head><body data-iphone class="journal"><main id="main">' +
    journalHTML(t, '/', true) +
    '</main></body></html>'
  await writeFile(out + t('index.html', 'en.html'), html)
}
for (const file of await readdir(out)) {
  if (![...assets, 'index.html', 'en.html'].includes(file)) throw Error('Unexpected mobile asset: ' + file)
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
