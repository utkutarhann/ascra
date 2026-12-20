export async function api(path, data) {
  const res = await fetch('/api/auth/' + path, {
    method: data ? 'POST' : 'GET',
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(12500),
    ...(data ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : {}),
  })
  const result = await res.json()
  if (!res.ok) throw result
  return result
}
