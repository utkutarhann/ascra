import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  emptyBook,
  validate,
  gymBook,
  insertMovement,
  recordMetrics,
  currentWeight,
  saveProfile,
  profileFor,
  calorieEstimate,
  bests,
  exerciseIds,
  statistics,
  makeWorkout,
  exportCSV,
} from '../src/journal-model.js'
import { activate } from '../src/training.js'
import { keyFor, seal, openBook } from '../src/vault.js'
const day = '2026-12-20',
  tomorrow = '2026-12-21'
const profile = {
  age: 30,
  weight: 80,
  height: 180,
  gender: 'man',
  purpose: 'gain',
  activity: 'medium',
  estimate: true,
  size: 3,
}
test('Kalori formülü, katsayılar ve hedef aralıkları', () => {
  assert.deepEqual(calorieEstimate(profile, 80), {
    status: 'ready',
    rest: 1780,
    factor: 1.6,
    maintenance: 2850,
    low: 2990,
    high: 3130,
  })
  const female = calorieEstimate({ ...profile, gender: 'woman', purpose: 'maintain', activity: 'light' }, 80)
  assert.equal(female.rest, 1614)
  assert.equal(female.maintenance, 2260)
  assert.ok(female.high > female.maintenance && female.low < female.maintenance)
  const loss = calorieEstimate({ ...profile, purpose: 'lose' }, 80)
  assert.ok(loss.high < loss.maintenance)
  assert.equal(calorieEstimate({ ...profile, estimate: false }, 80).status, 'off')
  for (const p of [
    { age: null },
    { height: null },
    { activity: null },
    { gender: 'private' },
    { gender: 'other' },
    { age: 17 },
    { gender: 'constructor' },
  ])
    assert.equal(calorieEstimate({ ...profile, ...p }, 80).status, 'missing')
  for (const p of [{ age: 18 }, { age: 79 }, { height: 225 }, { height: 110 }])
    assert.equal(calorieEstimate({ ...profile, ...p }, 80).status, 'review')
  assert.equal(calorieEstimate({ ...profile, purpose: 'lose' }, 63).status, 'review')
  assert.equal(calorieEstimate(profile, null).status, 'missing')
})
test('Ölçümler gün bazında birleşir, şifreli yedekte saklanır, set CSV dosyasına çıkmaz', async () => {
  const b = emptyBook()
  recordMetrics(b, day, { waist: 83.5 })
  assert.equal(profileFor(b).completed, false)
  saveProfile(b, profile, day)
  assert.equal(b.profile.measurements[0].waist, 83.5)
  recordMetrics(b, tomorrow, { weight: 79.6, chest: 95 })
  assert.equal(currentWeight(b), 79.6)
  assert.equal(b.profile.measurements.length, 2)
  const key = await keyFor('sample test not production')
  const encrypted = await seal(validate(b), key)
  assert.doesNotMatch(JSON.stringify(encrypted), /waist|gender|height/)
  assert.doesNotMatch(exportCSV(b, 'en'), /79.6|83.5|waist|80|chest/i)
  assert.deepEqual((await openBook(encrypted, 'sample test not production')).book, b)
  for (const edit of [
    (p) => (p.age = 17),
    (p) => (p.gender = '<'),
    (p) => (p.measurements[0].day = '2026-02-31'),
    (p) => (p.measurements[1].day = day),
    (p) => (p.measurements[0].weight = 1),
    (p) => (p.measurements[0].hips = 84.111),
    (p) => (p.size = 30),
    (p) => (p.activity = 'bad'),
    (p) => (p.token = 'x'),
  ]) {
    const copy = structuredClone(b)
    edit(copy.profile)
    assert.throws(() => validate(copy))
  }
})
test('Plan önizlemesi ile gerçek hareketler eşleşir, profil değişikliği geçmişi korur', () => {
  for (const mode of ['gym', 'home'])
    for (const routine of ['full', 'upper', 'lower'])
      for (const level of ['new', 'regular'])
        for (const size of [3, 5, 6]) {
          const b = emptyBook()
          activate(b, { ...b.plan, mode }, { level, start: day, slots: [0, 2, 4] })
          saveProfile(b, { ...profile, size }, day)
          const ids = exerciseIds(mode, routine, size, level)
          assert.equal(new Set(ids).size, size)
          const s = makeWorkout(b, day, routine, mode)
          b.sessions.push(s)
          assert.deepEqual(
            s.moves.map((m) => m.id),
            ids,
          )
          assert.equal(s.moves[0].sets.length, level === 'new' ? 2 : 3)
          saveProfile(b, { ...profile, size: 5 }, day)
          assert.equal(validate(b).sessions[0].moves.length, size)
        }
})
test('Özel alet ve kardiyo kaydı, CSV hücre koruması, geçmişle rekor karşılaştırması', () => {
  const b = emptyBook(),
    s = makeWorkout(b, day)
  b.sessions.push(s)
  gymBook(b)
  const id = 'mine_' + 'a'.repeat(32)
  const item = { id, name: '=2+2', gear: 'A, "B"', group: 'back', track: 'load', note: '', archived: false }
  b.equipment.push(item)
  insertMovement(b, s, id)
  Object.assign(s.moves.at(-1).sets[0], { kg: 20, reps: 8, checked: true })
  assert.throws(() => insertMovement(b, s, id))
  assert.throws(() => insertMovement(b, makeWorkout(b, tomorrow, 'full', 'home'), id))
  insertMovement(b, s, 'treadmill')
  const cardio = s.moves.at(-1).sets[0]
  Object.assign(cardio, { minutes: 18, km: 2.35, checked: true })
  s.done = true
  assert.equal(statistics(b.sessions, day).minutes, 18)
  assert.equal(statistics(b.sessions, day).volume, 160)
  const csv = exportCSV(validate(b), 'en')
  assert.ok(csv.includes("'=2+2") && csv.includes('"A, ""B"""') && csv.includes('18,2.35'))
  for (const km of [-1, 502, 2.354]) {
    cardio.km = km
    assert.throws(() => validate(b))
  }
  cardio.km = 2.35
  const next = structuredClone(s)
  next.day = tomorrow
  next.moves.at(-1).sets[0].minutes = 19
  b.sessions.push(next)
  saveProfile(b, profile, tomorrow)
  assert.deepEqual(bests(validate(b), next), [{ id: 'treadmill', prior: 18, best: 19, track: 'time' }])
  assert.deepEqual(bests(b, s), [])
  item.archived = true
  assert.throws(() => insertMovement(b, makeWorkout(b, '2027-01-01'), id))
})

test('Hafif hafta kullanıcı onayıyla yedi gün sürer, kayıtlı setlere ve sonraki haftaya dokunmaz', async () => {
  const { chooseWeek, weeklyMuscles, weekReason, shift } = await import('../src/journal-model.js')
  const book = emptyBook()
  activate(book, book.plan, { start: day, level: 'regular', slots: [0, 2, 4] })
  for (const n of [0, 2]) {
    const s = makeWorkout(book, shift(day, n))
    s.done = true
    for (const row of s.moves[0].sets) Object.assign(row, { kg: 20, reps: 6, checked: true })
    book.sessions.push(s)
  }
  assert.deepEqual(weekReason(book, shift(day, 2)), { kind: 'repeats', id: 'goblet' })
  assert.equal(weeklyMuscles(book, shift(day, 2))[0].count, 3)
  const start = shift(day, 3)
  chooseWeek(book, start, true)
  validate(book)
  assert.equal(makeWorkout(book, shift(start, 6)).moves[0].sets.length, 2)
  assert.equal(makeWorkout(book, shift(start, 7)).moves[0].sets.length, 3)
  assert.equal(book.sessions[0].moves[0].sets.length, 3)
  chooseWeek(book, start, false)
  assert.equal(makeWorkout(book, start).moves[0].sets.length, 3)
  book.program.review.start = '2026-02-30'
  assert.throws(() => validate(book))
})
test('Kas grubu toplamında kardiyo, taslak ve işaretlenmeyen setler hariç tutulur', async () => {
  const { weeklyMuscles } = await import('../src/journal-model.js')
  const book = emptyBook()
  const session = makeWorkout(book, day)
  book.sessions.push(session)
  insertMovement(book, session, 'treadmill')
  Object.assign(session.moves.at(-1).sets[0], { minutes: 10, checked: true })
  Object.assign(session.moves[0].sets[0], { kg: 10, checked: true })
  assert.equal(weeklyMuscles(book, day).length, 0)
  session.done = true
  assert.deepEqual(
    weeklyMuscles(book, day).map((x) => [x.group, x.count]),
    [['legs', 1]],
  )
})
