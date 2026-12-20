import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { headers, settings } from './lib/config.mjs'
import { authHandler, authConfig } from './lib/auth.mjs'
import { sender, supportHandler } from './lib/support.mjs'

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml',
  '.webp': 'image/webp',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.txt': 'text/plain; charset=utf-8',
  '': 'application/json',
}
export function app(cfg, send, authOptions = authConfig({}), dependencies) {
  const auth = authHandler(cfg, authOptions, dependencies)
  const routes = JSON.parse(readFileSync('dist/routes.json', 'utf8'))
  const support = supportHandler(cfg, send)
  const server = createServer(
    { requestTimeout: 15000, headersTimeout: 10000, maxHeaderSize: 16384 },
    async (req, res) => {
      for (const [k, v] of Object.entries(headers)) res.setHeader(k, v)
      res.setHeader('Cache-Control', 'no-store')
      try {
        const path = req.url.split('?')[0].replace(/\/$/, '') || '/'
        if (path.startsWith('/api/auth/')) {
          await auth(req, res, path.slice('/api/auth/'.length))
          return
        }
        if (path === '/api/support') {
          const code = await support(req)
          res.writeHead(code, { 'Content-Type': 'application/json', Allow: 'POST' })
          res.end(JSON.stringify({ ok: code === 200 }))
          return
        }
        if (!['GET', 'HEAD'].includes(req.method)) {
          res.writeHead(405, { Allow: 'GET, HEAD' }).end()
          return
        }
        const match = Object.hasOwn(routes, path)
        const file = match ? routes[path] : routes[path.startsWith('/tr/') ? '/tr/404' : '/404']
        const code = !match || path.endsWith('/404') ? 404 : path.endsWith('/maintenance') ? 503 : 200
        const data = readFileSync('dist/' + file)
        if (code === 503) res.setHeader('Retry-After', 300)
        if (code === 200)
          res.setHeader(
            'Cache-Control',
            file.endsWith('.html') ||
              file.endsWith('.webmanifest') ||
              file.endsWith('.js') ||
              file.endsWith('.css')
              ? 'no-cache'
              : 'public, max-age=1800',
          )
        res.writeHead(code, { 'Content-Type': mime[extname(file)], 'Content-Length': data.length })
        res.end(req.method === 'HEAD' ? undefined : data)
      } catch {
        if (!res.headersSent) res.writeHead(500)
        res.end()
      }
    },
  )
  if (authOptions.mode !== 'off') {
    const timer = setInterval(auth.clean, 60000)
    timer.unref()
    server.once('close', () => clearInterval(timer))
  }
  return server
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const cfg = settings(),
    port = Number(process.env.PORT || 3000)
  app(cfg, await sender(cfg), authConfig()).listen(port, '0.0.0.0', () => console.log('Ascra · ' + port))
}
