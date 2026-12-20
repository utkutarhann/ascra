import { extra, personal } from './gym.js'
// The first date anchors a seven-day cycle. UTC arithmetic avoids DST drift.
const dayMs = 86400000
const offset = (from, to) => (Date.parse(to) - Date.parse(from)) / dayMs
export const defaultDays = { 3: [0, 2, 4], 4: [0, 1, 3, 5], 5: [0, 2, 3, 5, 6], 6: [0, 1, 2, 4, 5, 6] }
const cycles = {
  3: ['full', 'full', 'full'],
  4: ['upper', 'lower', 'upper', 'lower'],
  5: ['full', 'upper', 'lower', 'upper', 'lower'],
  6: ['upper', 'lower', 'upper', 'lower', 'upper', 'lower'],
}
export function routineFor(program, day, fallback = 'full') {
  if (!program || day < program.start) return fallback
  const i = program.slots.indexOf(offset(program.start, day) % 7)
  return cycles[program.slots.length][i] ?? null
}
export function activeReview(program, day) {
  const start = program?.review?.start
  return start && day >= start && offset(start, day) < 7 ? program.review : null
}
export const setCount = (program, day) =>
  (program?.level === 'new' && day >= program.start ? 2 : 3) - (activeReview(program, day)?.accepted ? 1 : 0)
export function upgrade(book) {
  if (book.version === 1) Object.assign(book, { version: 2, program: null, decisions: [] })
}
export function activate(book, plan, program) {
  upgrade(book)
  book.plan = { ...plan, days: program.slots.length, routine: 'full' }
  book.program = structuredClone(program)
  book.decisions = []
}

function exercise(entry, id) {
  return entry.moves.find((m) => m.id === id && m.sets.some((l) => l.checked))
}
export function lastSession(book, id, before) {
  let latest
  for (const s of book.sessions) {
    if (s.done && s.day < before && (!latest || latest.day < s.day) && exercise(s, id)) latest = s
  }
  return latest
}
function uniform(move, kg) {
  return move.sets.length >= 2 && move.sets.every((l) => l.checked && l.kg === kg)
}
// Proposals are displayed only for the most recent completed occurrence of a movement.
// No biometrics or inference about readiness. A gap, a set change or a change of
// weight/goal resets the comparison. Incomplete or mixed sets never trigger an increase.
export function proposal(book, s, id, now, forDay = null) {
  // Only the original illustrated movements have calibrated progression rules.
  if (extra(id) || personal(book, id)) return null
  const m = exercise(s, id)
  if (
    !s.done ||
    !m ||
    s.day > now ||
    offset(s.day, now) > 21 ||
    s.goal !== book.plan.goal ||
    book.sessions.some((x) => x.day > s.day && x.day !== forDay && x.moves.some((m) => m.id === id))
  )
    return null
  const kg = m.sets[0].kg
  if (!uniform(m, kg)) return { reason: 'incomplete' }
  const prev = lastSession(book, id, s.day)
  const before = prev && exercise(prev, id)
  const hold = { kg, reps: s.goal, reason: 'repeat' }
  if (
    !prev ||
    prev.goal !== s.goal ||
    offset(prev.day, s.day) > 21 ||
    !uniform(before, kg) ||
    before.sets.length !== m.sets.length
  )
    return hold
  const successful = (v) => v.sets.every((l) => l.reps >= s.goal)
  const short = (v) => v.sets.every((l) => l.reps < s.goal)
  if (successful(before) && successful(m)) {
    if (activeReview(book.program, s.day)?.accepted) return { ...hold, reason: 'steady' }
    if (s.mode === 'home') {
      const reps = Math.min(...m.sets.concat(before.sets).map((l) => l.reps))
      return reps < 15 ? { kg: 0, reps: reps + 1, reason: 'rep' } : { kg: 0, reps: 15, reason: 'steady' }
    }
    const delta = Math.min(2.5, Math.floor(kg * 0.1) / 4)
    if (delta > 0 && kg + delta <= 500) return { kg: kg + delta, reps: s.goal, reason: 'load' }
  }
  if (short(before) && short(m)) {
    if (s.mode === 'home')
      return { kg: 0, reps: Math.max(1, Math.min(...m.sets.map((l) => l.reps))), reason: 'easeReps' }
    if (kg >= 5) return { kg: Math.round(kg * 0.95 * 4) / 4, reps: s.goal, reason: 'ease' }
  }
  return { ...hold, reason: 'steady' }
}
export function decide(book, s, id, choice, now) {
  const suggestion = proposal(book, s, id, now)
  if (!suggestion || suggestion.kg === undefined) throw Error('no-suggestion')
  const { kg, reps } = choice || suggestion
  if (
    !Number.isInteger(kg * 4) ||
    kg < 0 ||
    kg > suggestion.kg ||
    !Number.isInteger(reps) ||
    reps < 1 ||
    reps > suggestion.reps
  )
    throw Error('invalid-choice')
  upgrade(book)
  book.decisions = book.decisions.filter((x) => x.id !== id)
  book.decisions.push({ id, day: s.day, kg, reps, accepted: Boolean(choice) })
}
export function forgetSource(book, day) {
  if (book.decisions) book.decisions = book.decisions.filter((x) => x.day !== day)
}
export function approved(book, id, day) {
  if (activeReview(book.program, day)?.accepted) return null
  const item = book.decisions?.find((x) => x.id === id && x.accepted)
  if (!item || day <= item.day || offset(item.day, day) > 21) return null
  const previous = lastSession(book, id, day)
  if (!previous || previous.day !== item.day || previous.goal !== book.plan.goal) return null
  const limit = proposal(book, previous, id, day, day)
  return limit && item.kg <= limit.kg && item.reps <= limit.reps ? item : null
}
