import { validate } from './journal-model.js'

const text = new TextEncoder()
const additionalData = text.encode('Ascra journal v1')
const bytes = (size) => crypto.getRandomValues(new Uint8Array(size))
export const maxBytes = 16 * 1024 * 1024

function encode(array) {
  let s = ''
  for (let i = 0; i < array.length; i += 8192) s += String.fromCharCode(...array.subarray(i, i + 8192))
  return btoa(s)
}
const decode = (base64) => Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))

export async function keyFor(passphrase, salt = encode(bytes(16))) {
  if (typeof salt !== 'string' || salt.length !== 24 || decode(salt).length !== 16)
    throw Error('invalid-backup')
  const secret = await crypto.subtle.importKey('raw', text.encode(passphrase), 'PBKDF2', false, ['deriveKey'])
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: decode(salt), iterations: 600000 },
    secret,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
  return { key, salt }
}
export async function seal(book, credentials) {
  const iv = bytes(12)
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData },
    credentials.key,
    text.encode(JSON.stringify(validate(book))),
  )
  const encrypted = {
    version: 1,
    salt: credentials.salt,
    iv: encode(iv),
    data: encode(new Uint8Array(ciphertext)),
  }
  if (JSON.stringify(encrypted).length > maxBytes) throw Error('journal-full')
  return encrypted
}
export async function openBook(envelope, passphrase) {
  if (
    envelope?.version !== 1 ||
    Object.keys(envelope).length !== 4 ||
    typeof envelope.iv !== 'string' ||
    envelope.iv.length !== 16 ||
    decode(envelope.iv).length !== 12 ||
    typeof envelope.data !== 'string' ||
    envelope.data.length > maxBytes
  )
    throw Error('invalid-backup')
  const credentials = await keyFor(passphrase, envelope.salt)
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: decode(envelope.iv), additionalData },
    credentials.key,
    decode(envelope.data),
  )
  return { credentials, book: validate(JSON.parse(new TextDecoder().decode(plain))) }
}

// A transaction compares the previous record before replacing it, including on deletion.
// An old tab must never overwrite a newer workout or recreate a deleted journal.
async function transaction(expected, next) {
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open('ascra-journal', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('private')
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)
  })
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('private', expected === undefined ? 'readonly' : 'readwrite')
      const store = tx.objectStore('private')
      const request = store.get('journal')
      let conflict = false
      tx.oncomplete = () => resolve(request.result ?? null)
      tx.onabort = () => reject(conflict ? Error('conflict') : tx.error || Error('failed'))
      request.onsuccess = () => {
        if (expected === undefined) return
        if ((request.result?.iv ?? null) !== expected) {
          conflict = true
          tx.abort()
        } else if (next === null) store.delete('journal')
        else store.put(next, 'journal')
      }
    })
  } finally {
    db.close()
  }
}
export const loadVault = () => transaction()
export const commit = (previous, next) => transaction(previous?.iv ?? null, next)
