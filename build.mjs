import { mkdir, cp, copyFile, writeFile, readFile } from 'node:fs/promises'
import { render, pages, path } from './src/site.mjs'
import { symbol } from './src/graphics.mjs'
import { headers, settings } from './lib/config.mjs'
import QRCode from 'qrcode'
import sharp from 'sharp'
import { createHash } from 'node:crypto'

const cfg = settings()
const out = './dist/'
await mkdir(out, { recursive: true })
await cp('public', out, { recursive: true })
const journalFiles = [
  'journal.js',
  'journal-model.js',
  'training.js',
  'wellness.js',
  'exercises.js',
  'gym.js',
  'gym-art.js',
  'coach.js',
  'coach.css',
  'vault.js',
  'journal.css',
]
for (const file of [
  'account.js',
  'account-api.js',
  'account.css',
  'site.js',
  'site.css',
  'demo.js',
  'demo.css',
  ...journalFiles,
]) {
  await copyFile('src/' + file, out + file)
}
for (const ext of ['', '-ext'])
  await copyFile(
    'node_modules/@fontsource-variable/inter/files/inter-latin' + ext + '-wght-normal.woff2',
    out + 'inter' + ext + '.woff2',
  )
await writeFile(
  out + 'icon.svg',
  `<svg viewBox="0 0 52 52" xmlns="http://www.w3.org/2000/svg"><rect width="52" height="52" rx="13" fill="#090a0b"/><g transform="translate(5 9)" fill="#c1fa54">${symbol}</g></svg>`,
)
if (cfg.store)
  await writeFile(
    out + 'qr.svg',
    await QRCode.toString(cfg.store + '&ct=desktop-qr', { type: 'svg', margin: 2 }),
  )
const routes = {},
  site = []
for (const lang of ['tr', 'en']) {
  for (const id of Object.keys(pages)) {
    if (id === 'kvkk' && lang === 'en') continue
    const p = path(id, lang),
      file = p === '/' ? 'index.html' : p.slice(1) + '.html'
    await mkdir(out + file.split('/').slice(0, -1).join('/'), { recursive: true })
    await writeFile(out + file, render(id, lang, cfg))
    routes[p] = file
    if (!['missing', 'maintenance', 'demo', 'journal', 'account'].includes(id)) site.push(p)
  }
  const title =
    lang === 'tr' ? ['Sen geliştikçe', 'planın da gelişir.'] : ['Train smarter.', 'Grow stronger.']
  const svg = Buffer.from(
    `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><g fill="#c1fa54" transform="translate(72 83) scale(1.5)">${symbol}</g><g font-family="DejaVu Sans" font-weight="bold" fill="white" letter-spacing="-3"><text x="150" y="126" font-size="52">Ascra</text><text x="70" y="305" font-size="74">${title[0]}</text><text x="70" y="400" font-size="74" fill="#c1fa54">${title[1]}</text></g></svg>`,
  )
  const athlete = await sharp('public/athlete-1060.webp').resize(504, 630).toBuffer()
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#090a0b' } })
    .composite([{ input: athlete, left: 696, top: 0 }, { input: svg }])
    .jpeg({ quality: 88 })
    .toFile(out + 'share-' + lang + '.jpg')
}
for (const size of [192, 512]) {
  const artwork = Buffer.from(
    `<svg width="${size}" height="${size}" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" fill="#121510"/><g transform="translate(11 15)" fill="#c1fa54">${symbol}</g></svg>`,
  )
  await sharp(artwork)
    .png()
    .toFile(out + 'journal-' + size + '.png')
}
for (const lang of ['en', 'tr']) {
  const start = path('journal', lang)
  await writeFile(
    out + 'journal-' + lang + '.webmanifest',
    JSON.stringify({
      id: start,
      name: lang === 'tr' ? 'Ascra Günlük' : 'Ascra Journal',
      short_name: 'Ascra',
      lang,
      start_url: start,
      scope: start,
      display: 'standalone',
      background_color: '#090a0b',
      theme_color: '#090a0b',
      icons: [192, 512].map((size) => ({
        src: '/journal-' + size + '.png',
        type: 'image/png',
        sizes: size + 'x' + size,
        purpose: 'any maskable',
      })),
    }),
  )
}
const shellFiles = [
  ...journalFiles,
  'site.css',
  'athlete-540.webp',
  'workout.webp',
  'icon.svg',
  'inter.woff2',
  'inter-ext.woff2',
  'journal-192.png',
  'journal-512.png',
]
const workerTemplate = await readFile('src/offline.js', 'utf8')
const revision = createHash('sha256').update(workerTemplate)
for (const file of [
  ...shellFiles,
  'journal.html',
  'tr/journal.html',
  'journal-en.webmanifest',
  'journal-tr.webmanifest',
])
  revision.update(await readFile(out + file))
await writeFile(
  out + 'offline.js',
  workerTemplate
    .replace('__REVISION__', revision.digest('hex').slice(0, 16))
    .replace('__FILES__', JSON.stringify(shellFiles.map((s) => '/' + s))),
)
const aasa = '.well-known/apple-app-site-association'
await mkdir(out + '.well-known', { recursive: true })
await writeFile(
  out + aasa,
  JSON.stringify({
    applinks: {
      details: cfg.app
        ? [{ appIDs: [cfg.app], components: [{ '/': '/download' }, { '/': '/tr/download' }] }]
        : [],
    },
  }),
)
await writeFile(
  out + 'sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    site.map((p) => '<url><loc>' + cfg.origin + p + '</loc></url>').join('') +
    '</urlset>',
)
await writeFile(
  out + 'robots.txt',
  cfg.index
    ? 'User-agent: *\nAllow: /\nSitemap: ' + cfg.origin + '/sitemap.xml\n'
    : 'User-agent: *\nDisallow: /\n',
)
await writeFile(
  out + '_headers',
  '/*\n' +
    Object.entries(headers)
      .map(([k, v]) => '  ' + k + ': ' + v)
      .join('\n') +
    '\n/' +
    aasa +
    '\n  Content-Type: application/json\n',
)
for (const f of [
  'athlete-540.webp',
  'athlete-1060.webp',
  'workout.webp',
  'icon.svg',
  'share-tr.jpg',
  'share-en.jpg',
  'inter.woff2',
  'inter-ext.woff2',
  'site.js',
  'account.js',
  'account-api.js',
  'account.css',
  'site.css',
  'demo.js',
  'demo.css',
  ...journalFiles,
  'journal-192.png',
  'journal-512.png',
  'journal-tr.webmanifest',
  'journal-en.webmanifest',
  'offline.js',
  'sitemap.xml',
  'robots.txt',
  aasa,
  ...(cfg.store ? ['qr.svg'] : []),
])
  routes['/' + f] = f
await writeFile(out + 'routes.json', JSON.stringify(routes))
console.log('Ascra · ' + Object.keys(routes).length + ' routes and assets')
