import { mkdir, cp, copyFile, writeFile } from 'node:fs/promises'
import { render, pages, path } from './src/site.mjs'
import { symbol } from './src/graphics.mjs'
import { headers, settings } from './lib/config.mjs'
import QRCode from 'qrcode'
import sharp from 'sharp'

const cfg = settings()
const out = './dist/'
await mkdir(out, { recursive: true })
await cp('public', out, { recursive: true })
for (const file of ['site.js', 'site.css', 'demo.js', 'demo.css']) {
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
    if (!['missing', 'maintenance', 'demo'].includes(id)) site.push(p)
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
  'site.css',
  'demo.js',
  'demo.css',
  'sitemap.xml',
  'robots.txt',
  aasa,
  ...(cfg.store ? ['qr.svg'] : []),
])
  routes['/' + f] = f
await writeFile(out + 'routes.json', JSON.stringify(routes))
console.log('Ascra · ' + Object.keys(routes).length + ' routes and assets')
