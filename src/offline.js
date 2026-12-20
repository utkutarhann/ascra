// Generated with a version and a fixed, same-origin allowlist. Never cache API requests.
const lang = new URL(self.registration.scope).pathname.startsWith('/tr/') ? 'tr' : 'en'
const prefix = 'ascra-shell-' + lang + '-'
const cacheId = prefix + '__REVISION__'
const path = lang === 'tr' ? '/tr/journal' : '/journal'
const assets = [path, '/journal-' + lang + '.webmanifest', ...__FILES__]

self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const responses = await Promise.all(
        assets.map(async (url) => {
          const result = await fetch(url, { cache: 'reload', redirect: 'error' })
          const type = result.headers.get('content-type') || ''
          if (
            !result.ok ||
            result.type !== 'basic' ||
            (url === path ? !type.includes('text/html') : type.includes('text/html'))
          )
            throw Error('Unexpected response')
          if (url === path && !(await result.clone().text()).includes('id="journal-icons"'))
            throw Error('Wrong shell')
          return result
        }),
      )
      const cache = await caches.open(cacheId)
      await Promise.all(assets.map((url, i) => cache.put(url, responses[i])))
    })(),
  ),
)

self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith(prefix) && k !== cacheId) await caches.delete(k)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  if (
    event.request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    url.search ||
    !assets.includes(url.pathname)
  )
    return
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheId)
      const stored = await cache.match(url.pathname)
      return stored || fetch(event.request)
    })(),
  )
})
