import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  today,
  shift,
  weekStart,
  emptyBook,
  makeWorkout,
  validate,
  statistics,
  previous,
  exportCSV,
} from '../src/journal-model.js'
import { keyFor, seal, openBook } from '../src/vault.js'

test('Yerel gün, pazartesi başlangıcı, artık gün ve yıl geçişi', () => {
  assert.equal(today(new Date(2026, 0, 1, 0, 2)), '2026-01-01')
  assert.equal(weekStart('2026-01-04'), '2025-12-29')
  assert.equal(weekStart('2026-01-05'), '2026-01-05')
  assert.equal(shift('2024-03-01', -1), '2024-02-29')
  assert.equal(shift('2026-03-29', 1), '2026-03-30')
})
function sample() {
  const b = emptyBook()
  const s = makeWorkout(b, '2026-01-05')
  b.sessions.push(s)
  s.moves[0].sets[0] = { kg: 22.5, reps: 8, checked: true }
  s.moves[0].sets[1] = { kg: 55, reps: 7, checked: false }
  s.done = true
  return b
}
test('Yalnızca işaretli setler sayılır, son tamamlanan antrenman ağırlığı taşınır', () => {
  const b = sample()
  const draft = makeWorkout(b, '2026-01-06')
  assert.deepEqual(draft.moves[0].sets[1], { kg: 22.5, checked: false, reps: 10 })
  draft.moves[0].sets[0] = { kg: 24, reps: 5, checked: true }
  b.sessions.push(draft)
  assert.deepEqual(previous(b, 'goblet', '2026-01-07'), [{ kg: 22.5, reps: 8, checked: true }])
  assert.deepEqual(statistics(b.sessions, '2026-01-11'), { count: 1, sets: 2, reps: 13, volume: 300, minutes: 0 })
  assert.equal(statistics(b.sessions, '2026-01-12').volume, 0)
  assert.match(exportCSV(b, 'tr'), /22.5,8,Tamamlandı/)
  assert.match(exportCSV(b, 'en'), /24,5,In progress/)
  assert.equal(exportCSV(b, 'tr').trim().split('\n').length, 3)
  validate(b)
})
test('Hatalı veya yinelenen kayıtlar ve tanımsız alanlar reddedilir', () => {
  for (const mutate of [
    (b) => b.sessions.push(b.sessions[0]),
    (b) => (b.plan.days = 10),
    (b) => (b.sessions[0].day = '2026-02-30'),
    (b) => (b.sessions[0].moves[0].id = 'bilinmeyen'),
    (b) => (b.sessions[0].moves[0].sets[0].kg = 0.12),
    (b) => (b.sessions[0].moves[0].sets[0].kg = null),
    (b) => (b.sessions[0].moves[0].sets[0].checked = false),
    (b) => (b.plan.extra = true),
    (b) => (b.sessions[0].focus = 7),
  ]) {
    const b = sample()
    mutate(b)
    assert.throws(() => validate(b))
  }
})
test('Şifreli yedek yalnızca doğru parolayla açılır ve her kayıtta yeni IV kullanılır', async () => {
  const b = sample()
  const passphrase = 'test only workout journal'
  const keys = await keyFor(passphrase)
  assert.equal(keys.key.extractable, false)
  const a = await seal(b, keys)
  const c = await seal(b, keys)
  assert.notEqual(a.iv, c.iv)
  assert.deepEqual(Object.keys(a).sort(), ['data', 'iv', 'salt', 'version'])
  assert.ok(!JSON.stringify(a).includes('goblet'))
  assert.deepEqual((await openBook(a, passphrase)).book, b)
  await assert.rejects(openBook(a, 'another phrase'))
  await assert.rejects(openBook({ ...a, version: 2 }, passphrase))
})
