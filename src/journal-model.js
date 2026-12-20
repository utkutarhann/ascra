import { lastSession, approved, setCount, routineFor } from './training.js'
// Civil dates in the device timezone. Date arithmetic uses UTC to avoid DST shifts.
const pad = (n) => String(n).padStart(2, '0')
export const today = (now = new Date()) =>
  [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('-')
export function shift(day, delta) {
  const d = new Date(day + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + delta)
  return d.toISOString().slice(0, 10)
}
export const weekStart = (day) => shift(day, -((new Date(day + 'T00:00:00Z').getUTCDay() + 6) % 7))
export const emptyBook = () => ({
  version: 1,
  plan: { goal: 10, days: 4, mode: 'gym', rest: 90, routine: 'full' },
  sessions: [],
})

// Stable IDs, independent of the interface language and the order of the list.
export const movements = {
  bench: ['Bench press', 'Bench press', 'gym', 'upper'],
  row: ['Oturarak kürek', 'Seated row', 'gym', 'upper'],
  press: ['Omuz press', 'Shoulder press', 'gym', 'upper'],
  pull: ['Lat pulldown', 'Lat pulldown', 'gym', 'upper'],
  curl: ['Dambıl curl', 'Dumbbell curl', 'gym', 'upper'],
  extension: ['Triseps itiş', 'Triceps pushdown', 'gym', 'upper'],
  goblet: ['Goblet squat', 'Goblet squat', 'gym', 'lower'],
  hips: ['Kalça itişi', 'Hip thrust', 'gym', 'lower'],
  legs: ['Bacak press', 'Leg press', 'gym', 'lower'],
  hinge: ['Romen deadlift', 'Romanian deadlift', 'gym', 'lower'],
  calves: ['Baldır kaldırma', 'Calf raise', 'gym', 'lower'],
  legcurl: ['Bacak bükme', 'Leg curl', 'gym', 'lower'],
  push: ['Şınav', 'Push-up', 'home', 'upper'],
  wall: ['Duvar şınavı', 'Wall push-up', 'home', 'upper'],
  tap: ['Plank omuz dokunuşu', 'Shoulder tap', 'home', 'upper'],
  dog: ['Bird dog', 'Bird dog', 'home', 'upper'],
  superman: ['Süpermen', 'Superman', 'home', 'upper'],
  pike: ['Pike şınav', 'Pike push-up', 'home', 'upper'],
  squat: ['Squat', 'Squat', 'home', 'lower'],
  lunge: ['Geri adım lunge', 'Reverse lunge', 'home', 'lower'],
  bridge: ['Kalça köprüsü', 'Glute bridge', 'home', 'lower'],
  sidestep: ['Yana lunge', 'Side lunge', 'home', 'lower'],
  kicks: ['Geri tekme', 'Donkey kick', 'home', 'lower'],
  toe: ['Parmak ucuna yükselme', 'Calf raise', 'home', 'lower'],
}
export const routines = {
  gym: {
    full: ['goblet', 'bench', 'row', 'hips', 'press'],
    upper: ['bench', 'pull', 'press', 'row', 'curl'],
    lower: ['goblet', 'hinge', 'legs', 'hips', 'calves'],
  },
  home: {
    full: ['squat', 'push', 'lunge', 'dog', 'bridge'],
    upper: ['push', 'dog', 'pike', 'superman', 'tap'],
    lower: ['squat', 'lunge', 'bridge', 'sidestep', 'toe'],
  },
}
export const completedSets = (s) => s.moves.flatMap((m) => m.sets).filter((l) => l.checked)
export const volume = (s) => completedSets(s).reduce((a, b) => a + b.kg * b.reps, 0)

export function statistics(sessions, day) {
  const first = weekStart(day),
    last = shift(first, 6)
  const workouts = sessions.filter((s) => s.day >= first && s.day <= last)
  const sets = workouts.flatMap(completedSets)
  return {
    count: workouts.filter((s) => s.done).length,
    volume: workouts.reduce((total, s) => total + volume(s), 0),
    sets: sets.length,
    reps: sets.reduce((a, b) => a + b.reps, 0),
  }
}
export function previous(book, id, before) {
  return (
    lastSession(book, id, before)
      ?.moves.find((m) => m.id === id)
      .sets.filter((l) => l.checked) || []
  )
}
export function makeMovement(book, day, id, goal = book.plan.goal, count = setCount(book.program, day)) {
  const last = previous(book, id, day)
  const target = goal === book.plan.goal ? approved(book, id, day) : null
  return {
    id,
    sets: Array.from({ length: count }, (_, i) => ({
      checked: false,
      kg: target?.kg ?? (last[i] || last.at(-1))?.kg ?? (movements[id][2] === 'home' ? 0 : null),
      reps: target?.reps ?? goal,
    })),
  }
}
export function makeWorkout(
  book,
  day,
  routine = routineFor(book.program, day, book.plan.routine) ?? book.plan.routine,
  mode = book.plan.mode,
) {
  return {
    day,
    mode,
    routine,
    goal: book.plan.goal,
    until: 0,
    focus: 0,
    done: false,
    moves: routines[mode][routine].map((id) => makeMovement(book, day, id)),
  }
}
function ensure(condition) {
  if (!condition) throw new Error('invalid-journal')
}
function shape(object, keys) {
  ensure(
    object &&
      typeof object === 'object' &&
      Object.keys(object).length === keys.length &&
      keys.every((k) => Object.hasOwn(object, k)),
  )
}
const integer = (n, min, max) => Number.isInteger(n) && n >= min && n <= max
export function validate(book) {
  shape(
    book,
    book?.version === 2
      ? ['version', 'plan', 'sessions', 'program', 'decisions']
      : ['version', 'plan', 'sessions'],
  )
  ensure([1, 2].includes(book.version) && Array.isArray(book.sessions) && book.sessions.length <= 6000)
  const p = book.plan
  shape(p, ['goal', 'days', 'mode', 'rest', 'routine'])
  ensure([8, 10, 12].includes(p.goal) && integer(p.days, 3, 6) && [0, 30, 60, 90, 120, 180].includes(p.rest))
  ensure(
    Object.hasOwn(routines, p.mode) &&
      typeof p.mode === 'string' &&
      typeof p.routine === 'string' &&
      Object.hasOwn(routines[p.mode], p.routine),
  )
  const days = new Set()
  for (const s of book.sessions) {
    shape(s, ['day', 'mode', 'routine', 'goal', 'until', 'focus', 'done', 'moves'])
    ensure(
      typeof s.day === 'string' &&
        /^20\d\d-\d\d-\d\d$/.test(s.day) &&
        shift(s.day, 0) === s.day &&
        !days.has(s.day),
    )
    days.add(s.day)
    ensure(
      typeof s.mode === 'string' &&
        Object.hasOwn(routines, s.mode) &&
        typeof s.routine === 'string' &&
        Object.hasOwn(routines[s.mode], s.routine),
    )
    ensure(typeof s.done === 'boolean' && [8, 10, 12].includes(s.goal) && integer(s.until, 0, 4102444800000))
    ensure(
      Array.isArray(s.moves) && integer(s.moves.length, 1, 12) && integer(s.focus, 0, s.moves.length - 1),
    )
    const ids = new Set()
    for (const m of s.moves) {
      shape(m, ['id', 'sets'])
      ensure(
        typeof m.id === 'string' &&
          Object.hasOwn(movements, m.id) &&
          movements[m.id][2] === s.mode &&
          !ids.has(m.id),
      )
      ids.add(m.id)
      ensure(Array.isArray(m.sets) && integer(m.sets.length, 1, 8))
      for (const l of m.sets) {
        shape(l, ['checked', 'kg', 'reps'])
        ensure(typeof l.checked === 'boolean' && integer(l.reps, 1, 100))
        ensure(
          s.mode === 'home'
            ? l.kg === 0
            : (l.kg === null && !l.checked) || (typeof l.kg === 'number' && integer(l.kg * 4, 0, 2000)),
        )
      }
    }
    ensure(!s.done || completedSets(s).length > 0)
  }
  if (book.version === 2) {
    const v = book.program
    if (v !== null) {
      shape(v, ['start', 'slots', 'level'])
      ensure(
        typeof v.start === 'string' && /^20\d\d-\d\d-\d\d$/.test(v.start) && shift(v.start, 0) === v.start,
      )
      ensure(['new', 'regular'].includes(v.level) && Array.isArray(v.slots) && v.slots.length === p.days)
      ensure(v.slots.every((value, i) => integer(value, 0, 6) && (!i || value > v.slots[i - 1])))
    }
    ensure(Array.isArray(book.decisions) && book.decisions.length <= Object.keys(movements).length)
    const reviewed = new Set()
    for (const d of book.decisions) {
      shape(d, ['id', 'day', 'kg', 'reps', 'accepted'])
      ensure(typeof d.id === 'string' && Object.hasOwn(movements, d.id) && !reviewed.has(d.id))
      reviewed.add(d.id)
      const source = book.sessions.find((s) => s.day === d.day && s.done)
      ensure(source && source.moves.some((m) => m.id === d.id && m.sets.some((l) => l.checked)))
      ensure(typeof d.accepted === 'boolean' && integer(d.reps, 1, 15))
      ensure(typeof d.kg === 'number' && integer(d.kg * 4, 0, 2000) && (source.mode === 'gym' || d.kg === 0))
    }
  }
  return book
}
export function exportCSV(book, lang) {
  const rows = [
    lang === 'tr'
      ? ['Tarih', 'Hareket', 'Set', 'kg', 'Tekrar', 'Durum']
      : ['Date', 'Exercise', 'Set', 'kg', 'Reps', 'Status'],
  ]
  const sorted = [...book.sessions].sort((a, b) => a.day.localeCompare(b.day))
  for (const s of sorted) {
    const status = s.done
      ? lang === 'tr'
        ? 'Tamamlandı'
        : 'Complete'
      : lang === 'tr'
        ? 'Sürüyor'
        : 'In progress'
    for (const m of s.moves)
      m.sets.forEach((l, i) => {
        if (l.checked)
          rows.push([
            s.day,
            movements[m.id][lang === 'tr' ? 0 : 1],
            i + 1,
            s.mode === 'gym' ? l.kg : '',
            l.reps,
            status,
          ])
      })
  }
  return '\ufeff' + rows.map((row) => row.join(',')).join('\r\n') + '\r\n'
}
