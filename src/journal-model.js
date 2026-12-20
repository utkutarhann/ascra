import {
  extras,
  extra,
  personal,
  tracking,
  groups,
  baseGroups,
  tracks,
  simplified,
  cleanName,
} from './gym.js'
import { lastSession, approved, setCount, routineFor, upgrade, proposal } from './training.js'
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
export const catalogSize = Object.keys(movements).length + Object.keys(extras).length
export const moveName = (book, id, lang) =>
  personal(book, id)?.name || (extra(id)?.names ?? movements[id])[lang === 'tr' ? 0 : 1]
export function gymBook(book) {
  upgrade(book)
  if (book.version === 2) {
    book.version = 3
    book.equipment = []
  }
}
export const maxMoves = 30
export const timedMinutes = (sets) => sets.reduce((n, row) => n + (row.minutes ?? 0), 0)
export function insertMovement(b, entry, id, replace = false) {
  const custom = personal(b, id)
  const mode = Object.hasOwn(movements, id) ? movements[id][2] : extra(id) || custom ? 'gym' : null
  if (entry.done || entry.mode !== mode || custom?.archived || entry.moves.some((m) => m.id === id))
    throw Error('invalid-movement')
  if (replace ? entry.moves[entry.focus].sets.some((x) => x.checked) : entry.moves.length >= maxMoves)
    throw Error('invalid-movement')
  gymBook(b)
  const old = entry.moves[entry.focus]
  const move = makeMovement(
    b,
    entry.day,
    id,
    entry.goal,
    replace && tracking(b, old.id) !== 'time' ? old.sets.length : undefined,
  )
  if (replace) entry.moves[entry.focus] = move
  else {
    entry.moves.push(move)
    entry.focus = entry.moves.length - 1
  }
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
// Profile data lives only inside the encrypted journal. Empty fields stay unset.
export const genderChoices = ['private', 'woman', 'man', 'other']
export const fields = ['weight', 'waist', 'chest', 'hips']
export const limits = { weight: [20, 500], waist: [20, 350], chest: [20, 350], hips: [20, 350] }
export const validMeasurement = (field, n) =>
  n === null ||
  (typeof n === 'number' && n >= limits[field][0] && n <= limits[field][1] && Number(n.toFixed(1)) === n)
export function profileFor(book) {
  return (
    book.profile || {
      completed: false,
      age: null,
      gender: 'private',
      height: null,
      purpose: 'maintain',
      activity: null,
      estimate: false,
      size: 5,
      measurements: [],
    }
  )
}
function mutableProfile(book) {
  gymBook(book)
  book.profile = profileFor(book)
  book.version = 4
  return book.profile
}
export function recordMetrics(book, day, changes) {
  const profile = mutableProfile(book)
  const old = profile.measurements.find((x) => x.day === day)
  const item = { day }
  for (const field of fields) {
    const n = Object.hasOwn(changes, field) ? changes[field] : (old?.[field] ?? null)
    ensure(validMeasurement(field, n))
    item[field] = n
  }
  profile.measurements = profile.measurements.filter((x) => x.day !== day)
  if (fields.some((k) => item[k] !== null)) profile.measurements.push(item)
  profile.measurements.sort((a, b) => a.day.localeCompare(b.day))
}
export function currentWeight(book) {
  return book.profile?.measurements.findLast((x) => x.weight !== null)?.weight ?? null
}
export const activityFactors = { light: 1.4, medium: 1.6, high: 1.8 }
export const purposes = ['gain', 'lose', 'maintain']
export function calorieEstimate(p, weight) {
  if (!p?.estimate) return { status: 'off' }
  const { age, gender, height, purpose, activity } = p
  if (
    !integer(age, 18, 120) ||
    !integer(height, 100, 250) ||
    !['woman', 'man'].includes(gender) ||
    !weight ||
    !validMeasurement('weight', weight) ||
    !Object.hasOwn(activityFactors, activity) ||
    !purposes.includes(purpose)
  )
    return { status: 'missing' }
  // Mifflin et al. (1990), PMID 2305711. PAL includes training, so no exercise calories are added.
  const rest = 10 * weight + 6.25 * height - 5 * age + (gender === 'man' ? 5 : -161)
  const bmi = weight / (height / 100) ** 2
  const factor = activityFactors[activity]
  const maintenance = rest * factor
  // Conservative product limits and illustrative ranges, not clinical cut-offs or prescriptions.
  if (
    age < 19 ||
    age > 78 ||
    bmi < 18.5 ||
    bmi >= 40 ||
    maintenance < 1500 ||
    maintenance > 4800 ||
    (purpose === 'lose' && (bmi < 20 || maintenance * 0.9 < 1500)) ||
    (purpose === 'gain' && bmi >= 30)
  )
    return { status: 'review' }
  const [low, high] = { gain: [1.05, 1.1], lose: [0.9, 0.95], maintain: [0.97, 1.03] }[purpose]
  const round = (n) => Math.round(n / 10) * 10
  return {
    status: 'ready',
    rest: Math.round(rest),
    factor,
    maintenance: round(maintenance),
    low: round(maintenance * low),
    high: round(maintenance * high),
  }
}
export function saveProfile(book, { age, gender, size, weight, height, purpose, activity, estimate }, date) {
  ensure(age === null || integer(age, 18, 120))
  ensure(genderChoices.includes(gender) && [3, 5, 6].includes(size))
  const profile = mutableProfile(book)
  Object.assign(profile, { completed: true, age, gender, size, height, purpose, activity, estimate })
  validateProfile(profile)
  if (weight !== null && weight !== currentWeight(book)) recordMetrics(book, date, { weight })
}
function validateProfile(profile) {
  shape(profile, [
    'completed',
    'age',
    'gender',
    'size',
    'height',
    'purpose',
    'activity',
    'estimate',
    'measurements',
  ])
  ensure(profile.height === null || integer(profile.height, 100, 250))
  ensure(purposes.includes(profile.purpose) && typeof profile.estimate === 'boolean')
  ensure(
    profile.activity === null ||
      (typeof profile.activity === 'string' && Object.hasOwn(activityFactors, profile.activity)),
  )
  ensure(typeof profile.completed === 'boolean' && (profile.age === null || integer(profile.age, 18, 120)))
  ensure(genderChoices.includes(profile.gender) && [3, 5, 6].includes(profile.size))
  ensure(Array.isArray(profile.measurements) && profile.measurements.length <= 6000)
  let previous = ''
  for (const row of profile.measurements) {
    shape(row, ['day', ...fields])
    ensure(
      typeof row.day === 'string' &&
        /^20\d\d-\d\d-\d\d$/.test(row.day) &&
        shift(row.day, 0) === row.day &&
        row.day > previous,
    )
    ensure(fields.some((k) => row[k] !== null) && fields.every((k) => validMeasurement(k, row[k])))
    previous = row.day
  }
}

const sixth = {
  gym: { full: 'legcurl', upper: 'extension', lower: 'legcurl' },
  home: { full: 'superman', upper: 'wall', lower: 'kicks' },
}
export function exerciseIds(mode, routine, size = 5, level = 'regular') {
  const ids = routines[mode][routine].slice(0, size)
  if (size === 6) ids.push(sixth[mode][routine])
  if (mode === 'home' && level === 'new') {
    if (routine === 'full') ids[1] = 'wall'
    if (routine === 'upper') {
      ids[0] = 'wall'
      ids[2] = 'tap'
      if (size >= 5) ids[4] = 'push'
      if (size === 6) ids[5] = 'pike'
    }
  }
  return ids
}
export function plannedIds(book, mode, routine, day) {
  const program = book.program
  return !program || day < program.start
    ? routines[mode][routine]
    : exerciseIds(mode, routine, book.profile?.size, program.level)
}
export function estimatedMinutes(size, sets, rest) {
  return Math.round((300 + size * sets * 40 + size * (sets - 1) * rest + (size - 1) * 60) / 60)
}

// A personal best compares a completed session only with earlier completed sessions.
export function bests(book, session) {
  if (!session.done) return []
  const previous = new Map()
  const peak = (m) => {
    const track = session.mode === 'home' ? 'reps' : tracking(book, m.id)
    const rows = m.sets.filter((s) => s.checked)
    if (!rows.length) return null
    return Math.max(...rows.map((s) => (track === 'time' ? s.minutes : track === 'load' ? s.kg : s.reps)))
  }
  for (const old of book.sessions) {
    if (!old.done || old.day >= session.day) continue
    for (const m of old.moves) {
      const value = peak(m)
      if (value !== null) previous.set(m.id, Math.max(value, previous.get(m.id) ?? 0))
    }
  }
  return session.moves.flatMap((m) => {
    const prior = previous.get(m.id),
      best = peak(m)
    return prior !== undefined && best !== null && best > prior
      ? [{ id: m.id, prior, best, track: tracking(book, m.id) }]
      : []
  })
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
    minutes: timedMinutes(sets),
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
  if (extra(id) || personal(book, id)) gymBook(book)
  const track = tracking(book, id)
  if (track === 'time') return { id, sets: [{ checked: false, kg: 0, reps: 0, minutes: null, km: null }] }
  const target = goal === book.plan.goal ? approved(book, id, day) : null
  return {
    id,
    sets: Array.from({ length: count }, (_, i) => ({
      checked: false,
      kg:
        target?.kg ??
        (last[i] || last.at(-1))?.kg ??
        (movements[id]?.[2] === 'home' || track === 'reps' ? 0 : null),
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
    moves: plannedIds(book, mode, routine, day).map((id) => makeMovement(book, day, id)),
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
    book?.version === 4
      ? ['version', 'plan', 'sessions', 'program', 'decisions', 'equipment', 'profile']
      : book?.version === 3
        ? ['version', 'plan', 'sessions', 'program', 'decisions', 'equipment']
        : book?.version === 2
          ? ['version', 'plan', 'sessions', 'program', 'decisions']
          : ['version', 'plan', 'sessions'],
  )
  if (book.version === 4) validateProfile(book.profile)
  ensure([1, 2, 3, 4].includes(book.version) && Array.isArray(book.sessions) && book.sessions.length <= 6000)
  const catalog = new Map()
  if (book.version >= 3) {
    ensure(Array.isArray(book.equipment) && book.equipment.length <= 2000)
    const names = new Set()
    for (const item of book.equipment) {
      shape(item, ['id', 'gear', 'name', 'group', 'track', 'note', 'archived'])
      ensure(typeof item.id === 'string' && /^mine_[a-f0-9]{32}$/.test(item.id) && !catalog.has(item.id))
      ensure(
        cleanName(item.gear, 60) &&
          item.gear &&
          cleanName(item.name, 64) &&
          item.name &&
          cleanName(item.note, 180),
      )
      ensure(
        typeof item.group === 'string' &&
          Object.hasOwn(groups, item.group) &&
          typeof item.track === 'string' &&
          Object.hasOwn(tracks, item.track) &&
          typeof item.archived === 'boolean',
      )
      const key = JSON.stringify([simplified(item.gear), simplified(item.name)])
      ensure(!names.has(key))
      names.add(key)
      catalog.set(item.id, item)
    }
  }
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
      Array.isArray(s.moves) &&
        integer(s.moves.length, 1, book.version >= 3 ? maxMoves : 12) &&
        integer(s.focus, 0, s.moves.length - 1),
    )
    const ids = new Set()
    for (const m of s.moves) {
      shape(m, ['id', 'sets'])
      ensure(typeof m.id === 'string' && !ids.has(m.id))
      const added = extra(m.id) || catalog.get(m.id)
      ensure(
        added
          ? book.version >= 3 && s.mode === 'gym'
          : Object.hasOwn(movements, m.id) && movements[m.id][2] === s.mode,
      )
      ids.add(m.id)
      ensure(Array.isArray(m.sets) && integer(m.sets.length, 1, 8))
      for (const l of m.sets) {
        if (added?.track === 'time') {
          shape(l, ['checked', 'kg', 'reps', 'minutes', 'km'])
          ensure(typeof l.checked === 'boolean' && l.kg === 0 && l.reps === 0)
          ensure((l.minutes === null && !l.checked) || integer(l.minutes, 1, 600))
          ensure(
            l.km === null ||
              (typeof l.km === 'number' && l.km >= 0 && l.km <= 500 && Number(l.km.toFixed(2)) === l.km),
          )
          continue
        }
        shape(l, ['checked', 'kg', 'reps'])
        ensure(typeof l.checked === 'boolean' && integer(l.reps, 1, 100))
        ensure(
          s.mode === 'home' || added?.track === 'reps'
            ? l.kg === 0
            : (l.kg === null && !l.checked) || (typeof l.kg === 'number' && integer(l.kg * 4, 0, 2000)),
        )
      }
    }
    ensure(!s.done || completedSets(s).length > 0)
  }
  if (book.version >= 2) {
    const v = book.program
    if (v !== null) {
      const hasReview = book.version === 4 && Object.hasOwn(v, 'review')
      shape(v, hasReview ? ['start', 'slots', 'level', 'review'] : ['start', 'slots', 'level'])
      if (hasReview) {
        shape(v.review, ['start', 'accepted'])
        const d = v.review.start
        ensure(
          typeof d === 'string' &&
            /^20\d\d-\d\d-\d\d$/.test(d) &&
            d >= v.start &&
            shift(d, 0) === d &&
            typeof v.review.accepted === 'boolean',
        )
      }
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
  if (book.version >= 3)
    rows[0].push(...(lang === 'tr' ? ['Alet', 'Dakika', 'km'] : ['Equipment', 'Minutes', 'km']))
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
            moveName(book, m.id, lang),
            i + 1,
            s.mode === 'gym' && tracking(book, m.id) === 'load' ? l.kg : '',
            l.minutes ? '' : l.reps,
            status,
            ...(book.version >= 3
              ? [
                  personal(book, m.id)?.gear ?? extra(m.id)?.gear[lang === 'tr' ? 0 : 1] ?? '',
                  l.minutes ?? '',
                  l.km ?? '',
                ]
              : []),
          ])
      })
  }
  const cell = (value) => {
    let str = String(value)
    if (/^[=+@-]/.test(str)) str = "'" + str
    return /[",\r\n]/.test(str) ? '"' + str.replaceAll('"', '""') + '"' : str
  }
  return '\ufeff' + rows.map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n'
}

// Assign each completed strength set once, including custom equipment.
// Time-based activities are reported separately as cardio minutes.
export function weeklyMuscles(book, date) {
  const start = weekStart(date),
    end = shift(start, 6)
  const result = new Map()
  const custom = new Map(book.equipment?.map((x) => [x.id, x]))
  for (const s of book.sessions) {
    if (!s.done || s.day < start || s.day > end) continue
    for (const m of s.moves) {
      const item = extra(m.id) ?? custom.get(m.id)
      const group = item?.group ?? baseGroups[m.id]
      const sets = m.sets.filter((x) => x.checked).length
      if (!sets || item?.track === 'time' || group === 'cardio' || !group) continue
      if (!result.has(group)) result.set(group, { group, count: 0, moves: new Map() })
      const row = result.get(group)
      row.count += sets
      row.moves.set(m.id, (row.moves.get(m.id) || 0) + sets)
    }
  }
  return [...result.values()].sort((a, b) => b.count - a.count)
}
export function weekReason(b, now) {
  if (!b.program || b.program.start > now) return null
  const start = shift(now, -6)
  const recent = b.sessions
    .filter((s) => s.done && s.day >= start && s.day <= now && s.day >= b.program.start)
    .sort((a, b) => b.day.localeCompare(a.day))
  const seen = new Set()
  for (const s of recent)
    for (const m of s.moves) {
      if (seen.has(m.id) || !Object.hasOwn(movements, m.id)) continue
      seen.add(m.id)
      if (['ease', 'easeReps'].includes(proposal(b, s, m.id, now)?.reason))
        return { kind: 'repeats', id: m.id }
    }
  const previous = shift(weekStart(now), -7)
  if (previous >= b.program.start) {
    const count = statistics(b.sessions, previous).count
    if (count > 0 && count < b.plan.days) return { kind: 'time', count }
  }
  return null
}
export function chooseWeek(b, now, accepted) {
  ensure(b.program && now >= b.program.start && typeof accepted === 'boolean')
  mutableProfile(b)
  b.program.review = { start: now, accepted }
}
