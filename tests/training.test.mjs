import { test } from 'node:test'
import assert from 'node:assert/strict'
import { emptyBook, makeWorkout, movements, shift, validate } from '../src/journal-model.js'
import {
  defaultDays,
  activate,
  routineFor,
  proposal,
  decide,
  approved,
  forgetSource,
} from '../src/training.js'
import { guides, illustration } from '../src/exercises.js'
import { keyFor, seal, openBook } from '../src/vault.js'
const d = '2026-12-28'
function plan(n = 3, level = 'new') {
  const b = emptyBook()
  activate(b, b.plan, { start: d, slots: defaultDays[n], level })
  return b
}
test('7 günlük döngü yıl değişiminde ve dinlenme günlerinde korunur', () => {
  for (const days of [3, 4, 5, 6]) {
    const book = plan(days)
    validate(book)
    assert.equal(routineFor(book.program, shift(d, -1), 'lower'), 'lower')
    const week = Array.from({ length: 7 }, (_, i) => routineFor(book.program, shift(d, i)))
    assert.equal(week.filter(Boolean).length, days)
    for (let i = 0; i < 7; i++) {
      assert.equal(week[i], routineFor(book.program, shift(d, i + 7)))
      if (week[i]) assert.equal(makeWorkout(book, shift(d, i)).routine, week[i])
    }
  }
  assert.equal(makeWorkout(plan(), d).moves[0].sets.length, 2)
  assert.equal(makeWorkout(plan(4, 'regular'), d).moves[0].sets.length, 3)
})
test('Önceki günlük ve eski şifreli yedek korunur, yeni haftalık plan geri yüklenir', async () => {
  const book = emptyBook()
  book.sessions.push(makeWorkout(book, d))
  const old = structuredClone(book)
  const pass = 'local sample only'
  const key = await keyFor(pass)
  const saved = await seal(book, key)
  const { book: upgraded } = await openBook(saved, pass)
  activate(
    upgraded,
    { ...book.plan, mode: 'home', goal: 8 },
    { start: shift(d, 1), level: 'regular', slots: [1, 3, 5] },
  )
  assert.deepEqual(upgraded.sessions, old.sessions)
  assert.deepEqual((await openBook(saved, pass)).book, old)
  assert.deepEqual((await openBook(await seal(upgraded, key), pass)).book, upgraded)
})
function logged(b, date, weight = 20, reps = 10) {
  const s = makeWorkout(b, date)
  s.done = true
  s.moves[0].sets.forEach((l) => Object.assign(l, { kg: weight, reps, checked: true }))
  b.sessions.push(s)
  return s
}
function pair(weight = 20, reps = 10, mode = 'gym') {
  const b = plan()
  b.plan.mode = mode
  const a = logged(b, d, weight, reps)
  const s = logged(b, shift(d, 2), weight, reps)
  return { a, b, s, id: s.moves[0].id }
}
test('Öneri ve atlama girdiyi değiştirmez, düzenlenen onay aynı harekete bir kez taşınır', () => {
  const { b, s, id } = pair()
  const nextDay = shift(d, 4)
  const original = structuredClone(b)
  const suggestion = proposal(b, s, id, s.day)
  assert.deepEqual(suggestion, { kg: 20.5, reps: 10, reason: 'load' })
  assert.deepEqual(b, original)
  assert.equal(makeWorkout(b, nextDay).moves[0].sets[0].kg, 20)
  decide(b, s, id, null, s.day)
  assert.equal(approved(b, id, nextDay), null)
  assert.throws(() => decide(b, s, id, { kg: 21, reps: 10 }, s.day))
  decide(b, s, id, { kg: 20.25, reps: 9 }, s.day)
  assert.equal(approved(b, id, s.day), null)
  assert.equal(approved(b, id, shift(s.day, 22)), null)
  const next = makeWorkout(b, nextDay)
  assert.deepEqual(next.moves[0].sets[0], { checked: false, kg: 20.25, reps: 9 })
  assert.equal(next.moves[1].sets[0].reps, 10)
  assert.deepEqual(b.sessions, original.sessions)
  b.sessions.push(next)
  next.moves[0].sets[0].checked = true
  next.done = true
  assert.equal(approved(b, id, shift(d, 6)), null)
  forgetSource(b, s.day)
  assert.equal(b.decisions.length, 0)
  validate(b)
})
test('Eksik, eski veya karşılaştırılamayan kayıtlarda artış yok', () => {
  for (const change of [
    ({ a }) => (a.done = false),
    ({ s }) => (s.moves[0].sets[1].checked = false),
    ({ a }) => (a.moves[0].sets[0].kg = 10),
    ({ s }) => (s.moves[0].sets[0].kg = 12),
    ({ a }) => a.moves[0].sets.pop(),
    ({ a }) => (a.goal = 8),
    ({ a }) => (a.day = shift(d, -30)),
    ({ s }) => (s.done = false),
  ]) {
    const sample = pair()
    change(sample)
    const { b, s, id } = sample
    assert.notEqual(proposal(b, s, id, s.day)?.reason, 'load')
  }
  const { b, s, id } = pair()
  assert.equal(proposal(b, s, id, shift(s.day, 22)), null)
})
test('Ağırlık artışı sınırlıdır, düşüş ve ekipmansız antrenman ayrı değerlendirilir', () => {
  for (const weight of [0, 5, 10, 20.25, 35, 150, 499.5, 500]) {
    const { b, s, id } = pair(weight)
    const p = proposal(b, s, id, s.day)
    assert.ok(p.kg <= Math.min(weight * 1.025 + 0.000001, weight + 2.5, 500))
    assert.ok(Number.isInteger(p.kg * 4))
  }
  const down = pair(20, 8)
  assert.equal(proposal(down.b, down.s, down.id, down.s.day).kg, 19)
  for (const reps of [9, 10, 14, 15]) {
    const { b, s, id } = pair(0, reps, 'home')
    const p = proposal(b, s, id, s.day)
    assert.equal(p.kg, 0)
    assert.equal(p.reps, Math.min(reps < 10 ? reps : reps + 1, 15))
  }
})
test('Hatalı program ve hedefler şifreli kayda alınmaz', () => {
  for (const change of [
    (b) => (b.program.slots = [0, 0, 3]),
    (b) => (b.program.slots = [1, 4, 7]),
    (b) => (b.program.start = '2026-02-30'),
    (b) => (b.program.level = 'unknown'),
    (b) => (b.decisions[0].id = 'other'),
    (b) => (b.decisions[0].reps = 200),
    (b) => (b.decisions[0].kg = -1),
    (b) => (b.decisions[0].day = '2000-01-01'),
    (b) => b.decisions.push(b.decisions[0]),
  ]) {
    const { b, s, id } = pair()
    decide(b, s, id, { kg: 20, reps: 10 }, s.day)
    change(b)
    assert.throws(() => validate(b))
  }
})
test('24 hareketin iki ayrı çizimi ve iki dilde ekipman, kas, uygulama bilgisi bulunur', () => {
  assert.deepEqual(Object.keys(movements).sort(), Object.keys(guides).sort())
  assert.equal(Object.keys(guides).length, 24)
  const unique = new Set()
  for (const id of Object.keys(movements)) {
    const start = illustration(id, false),
      end = illustration(id, true)
    assert.notEqual(start, end)
    assert.doesNotMatch(start + end, /NaN|undefined|Infinity|<image|<script/)
    unique.add(end)
    assert.equal(guides[id].length, 8)
    assert.ok(guides[id].every((t) => typeof t === 'string' && t.trim()))
  }
  assert.equal(unique.size, 24)
})
