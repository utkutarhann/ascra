'use strict'
const tr = document.documentElement.lang === 'tr'
const t = (a, b) => (tr ? a : b)
const $ = (s) => document.querySelector(s)
const svg = (n) => $('#symbols').content.querySelector('[data-icon="' + n + '"]').innerHTML
const view = $('#view')
$('#demo-info').addEventListener('click', () => $('#about-demo').showModal())
$('#dismiss-info').addEventListener('click', () => $('#about-demo').close())
const labels = t(
  ['Bugün', 'Haftalık plan', 'Gelişim', 'Profil'],
  ['Today', 'Weekly plan', 'Progress', 'Profile'],
)
const days = t(
  ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'],
  ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
)
const upper = t('Üst Vücut', 'Upper Body'),
  lower = t('Alt Vücut', 'Lower Body')
const schedules = { 3: [0, 2, 5], 4: [0, 1, 2, 5], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5] }
const exercises = [
  [
    ['Bench Press', 60],
    ['Lat Pulldown', 45],
    ['Shoulder Press', 15],
    ['Seated Row', 40],
    ['Biceps Curl', 10],
    ['Triceps Pushdown', 15],
    ['Chest Press', 35],
  ],
  [
    ['Goblet Squat', 15],
    ['Deadlift', 40],
    ['Leg Press', 60],
    ['Leg Curl', 25],
    ['Hip Thrust', 30],
    ['Calf Raise', 10],
    ['Leg Extension', 20],
  ],
  [
    [t('Şınav', 'Push-up'), 0],
    ['Superman', 0],
    ['Plank Tap', 0],
    ['Bird Dog', 0],
    ['Dead Bug', 0],
    ['Pike Push-up', 0],
    ['Wall Push-up', 0],
  ],
  [
    ['Squat', 0],
    ['Lunge', 0],
    ['Glute Bridge', 0],
    ['Calf Raise', 0],
    ['Donkey Kick', 0],
    ['Side Lunge', 0],
    ['Step Back', 0],
  ],
]
const num = (n) => n.toLocaleString(tr ? 'tr-TR' : 'en-US', { maximumFractionDigits: 2 })
const plus = (n, m) => Math.min(m, Math.max(0, n))
const btn = (action, text, cls = '', other = '') =>
  `<button class="${cls}" type="button" data-do="${action}" ${other}>${text}</button>`
const go = (key, text, cls = '') => `<button class="${cls}" type="button" data-go="${key}">${text}</button>`
const sub = (txt) => `<p class="sub">${txt}</p>`
const arrow = svg('ChevronRight')
const row = (key, i, name, detail = '') =>
  go(key, svg(i) + `<span>${name}${detail ? '<small>' + detail + '</small>' : ''}</span>` + arrow, 'app-row')
const back = (txt, key = 'today') =>
  `<div class="bar">${go(key, svg('ChevronLeft'), 'back')}<h2 tabindex="-1">${txt}</h2></div>`
const heading = (i, right = '') => `<div class="bar"><h2 tabindex="-1">${labels[i]}</h2>${right}</div>`
let screen = 'today',
  day = 2,
  daysPerWeek = 4,
  gym = true,
  index = 0,
  restUntil = 0,
  theme = 'dark',
  decision = '',
  choice = 0,
  compare = false
let sessions = {},
  reviewSource,
  previous = 'today',
  slider = false,
  repGoal = 10
const repOptions = [8, 10, 12]
const focusLabels = t(['Kuvvet', 'Kas gelişimi', 'Dayanıklılık'], ['Strength', 'Muscle gain', 'Endurance'])
function kind(d) {
  return (gym ? 0 : 2) + ([0, 2, 4].includes(d) ? 0 : 1)
}
function workoutName(d) {
  return kind(d) % 2 ? lower : upper
}
function session(d = day) {
  if (!sessions[d]) {
    const series = exercises[kind(d)].map(([name, w]) => ({
      name,
      w,
      sets: [1, 2, 3].map(() => ({ kg: w, reps: repGoal, logged: false })),
    }))
    sessions[d] = { moves: series.slice(0, 6), swap: series[6], done: false }
  }
  return sessions[d]
}
function logs(s) {
  return s.moves.flatMap((m) => m.sets).filter((l) => l.logged)
}
function volume(s) {
  return logs(s).reduce((sum, l) => sum + l.kg * l.reps, 0)
}
function totals() {
  const active = Object.entries(sessions).filter(([d]) => schedules[daysPerWeek].includes(+d))
  return {
    done: active.filter(([, s]) => s.done).length,
    kg: active.reduce((v, [, s]) => v + volume(s), 0),
    sets: active.reduce((v, [, s]) => v + logs(s).length, 0),
  }
}
function pickDay(d) {
  day = d
  const first = session().moves.findIndex((m) => m.sets.some((s) => !s.logged))
  index = first === -1 ? 0 : first
  restUntil = 0
}
function week() {
  return (
    '<div class="dates">' +
    days
      .map((d, i) =>
        btn(
          'day',
          `<span>${d}</span><b>${i + 12}</b><i></i>`,
          schedules[daysPerWeek].includes(i) ? 'train' : '',
          `data-n="${i}" aria-pressed="${i === day}"`,
        ),
      )
      .join('') +
    '</div>'
  )
}
function today() {
  const s = session(),
    scheduled = schedules[daysPerWeek].includes(day),
    count = logs(s).length
  const start = s.done
    ? t('Özeti gör', 'See summary')
    : count
      ? t('Devam et', 'Resume workout')
      : t('Antrenmana başla', 'Start workout')
  return (
    heading(0, '<span class="streak">' + svg('Flame') + t('12 hafta', '12 weeks') + '</span>') +
    week() +
    (scheduled
      ? `<div class="daily"><div class="eyebrow">${day === 2 ? t('Bugünün antrenmanı', 'Today’s workout') : days[day] + ' · ' + (12 + day)}</div><h3>${workoutName(day)}</h3>
    <div class="meta">${svg('Dumbbell')} ${t('6 egzersiz', '6 exercises')} · ${svg('Clock3')} ${t('45 dk', '45 min')}</div>
    ${go(s.done ? 'finish' : 'session', start + svg('ArrowRight'), 'pill')}</div>`
      : `<div class="rest-card">${svg('art')}<h3>${t('Dinlenme günü', 'Rest day')}</h3>${sub(t('Bugün planlanmış antrenman yok.', 'No workout scheduled today.'))}${go('plan', labels[1] + arrow, 'pill')}</div>`) +
    `<h3 class="section-title">${t('Haftalık özet', 'Weekly overview')}</h3>
    ${row('progress', 'ChartNoAxesCombined', totals().done + ' / ' + daysPerWeek + t(' antrenman', ' workouts'), totals().sets + t(' set tamamlandı', ' completed sets'))}
    ${row('review', 'Sparkles', t('Haftalık öneri', 'Weekly suggestion'), decision ? decisionLabel() : t('Önerini incele', 'Review your suggestion'))}
    ${row('checkin', 'ScanLine', t('Fotoğraf takibi', 'Photo check-in'), t('İsteğe bağlı · 14 günde bir', 'Optional · Every 14 days'))}`
  )
}
function plan() {
  return (
    heading(1, go('customize', svg('Settings2') + t('Düzenle', 'Edit'), 'text-btn')) +
    `<div class="plan-art">${svg('art')}<b>${daysPerWeek} ${t('gün', 'days')} · ${gym ? t('Spor salonu', 'Gym') : t('Ekipmansız', 'Bodyweight')} · ${focusLabels[repOptions.indexOf(repGoal)]}</b></div>` +
    (decision === 'accept'
      ? sub(t('Gelecek hafta', 'Next week') + ' · ' + suggestion().name + ' · ' + target())
      : '') +
    schedules[daysPerWeek]
      .map((d) =>
        btn(
          'select',
          `<strong>${days[d]} ${d + 12}</strong><span>${workoutName(d)}<small>${session(d).done ? t('Tamamlandı', 'Complete') : t('6 egzersiz · 45 dk', '6 exercises · 45 min')}</small></span>${arrow}`,
          'app-row',
          'data-n="' + d + '"',
        ),
      )
      .join('') +
    go('review', t('Gelecek haftayı planla', 'Plan next week') + svg('Sparkles'), 'pill')
  )
}
function customize() {
  return (
    back(t('Planı düzenle', 'Customize plan'), 'plan') +
    `<form id="config"><fieldset class="goals"><legend>${t('Antrenman hedefi', 'Training goal')}</legend>${repOptions.map((n, i) => `<label><input type="radio" name="goal" value="${n}" ${repGoal === n ? 'checked' : ''}><b>${focusLabels[i]}<small>${n} ${t('tekrar', 'reps')}</small></b></label>`).join('')}</fieldset>
    <fieldset><legend>${t('Haftada kaç gün?', 'Days per week')}</legend>${[3, 4, 5, 6].map((n) => `<label><input type="radio" name="days" value="${n}" ${daysPerWeek === n ? 'checked' : ''}><b>${n}</b></label>`).join('')}</fieldset>
    <fieldset><legend>${t('Ekipman', 'Equipment')}</legend>${t(
      ['Spor salonu', 'Ekipmansız'],
      ['Gym', 'Bodyweight'],
    )
      .map(
        (v, i) =>
          `<label><input type="radio" name="equipment" value="${i}" ${gym === !i ? 'checked' : ''}><b>${v}</b></label>`,
      )
      .join('')}</fieldset>
    ${sub(t('Ekipmanı değiştirdiğinde örnek setlerin ve haftalık önerin sıfırlanır.', 'Changing equipment resets your sample sets and weekly suggestion.'))}
    <button class="pill">${t('Planı güncelle', 'Update plan')}${svg('ArrowRight')}</button></form>`
  )
}
function training() {
  const s = session(),
    m = s.moves[index]
  return (
    back(workoutName(day)) +
    `<div class="segments">${s.moves.map((v, i) => btn('exercise', String(i + 1), v.sets.every((l) => l.logged) ? 'ready' : '', `data-n="${i}" aria-label="${i + 1} · ${v.name}" aria-pressed="${i === index}"`)).join('')}</div>
    <div class="lift"><div class="bar"><b>${index + 1} / 6 · ${t('Hedef', 'Goal')} 3 × ${repGoal}</b>${btn('swap', svg('Repeat2') + t('Değiştir', 'Swap'), 'text-btn', m.sets.some((l) => l.logged) ? 'disabled' : '')}</div>
    <h3>${m.name}</h3>${sub(t('Geçen sefer', 'Last time') + ' · ' + (gym ? m.w + ' kg × ' : '') + t('10 tekrar', '10 reps'))}</div>
    <div class="sets ${gym ? '' : 'bw'}"><div class="set-line"><span>Set</span>${gym ? '<span>kg</span>' : ''}<span>${t('Tekrar', 'Reps')}</span><span></span></div>
    ${m.sets
      .map(
        (l, i) => `<div class="set-line ${l.logged ? 'logged' : ''}"><b>${i + 1}</b>
      ${(gym ? ['kg', 'reps'] : ['reps']).map((k) => `<input type="number" value="${l[k]}" aria-label="${i + 1}. set · ${k === 'kg' ? 'kg' : t('Tekrar', 'Reps')}" inputmode="${k === 'kg' ? 'decimal' : 'numeric'}" min="${k === 'kg' ? 0 : 1}" max="${k === 'kg' ? 500 : 100}" step="${k === 'kg' ? 0.25 : 1}" data-set="${i}" data-key="${k}" ${l.logged ? 'disabled' : ''} required>`).join('')}
      ${btn('log', svg('Check'), 'tick', `data-n="${i}" aria-label="${l.logged ? t('Seti geri al', 'Undo set') : t('Seti kaydet', 'Log set')} ${i + 1}" aria-pressed="${l.logged}"`)}</div>`,
      )
      .join('')}</div>
    <div class="timer" ${restUntil > Date.now() ? '' : 'hidden'}>${svg('Timer')}<span>${t('Dinlen', 'Rest')} <b id="time"></b></span>${btn('add-time', '+15 s')}${btn('skip', t('Atla', 'Skip'))}</div>
    <div class="session-actions">${index < 5 ? btn('next', t('Sonraki egzersiz', 'Next exercise') + svg('ArrowRight'), 'pill') : ''}
    ${btn('finish', t('Antrenmanı bitir', 'Finish workout') + ' · ' + logs(s).length + '/18', index === 5 ? 'pill' : 'secondary', logs(s).length ? '' : 'disabled')}</div>`
  )
}
function finish() {
  const s = session()
  return (
    back(t('Antrenman özeti', 'Workout summary')) +
    svg('art') +
    '<h3>' +
    t('Eline sağlık!', 'Great work!') +
    '</h3>' +
    sub(workoutName(day)) +
    `<div class="numbers"><div><b>${logs(s).length}</b>${t('Set', 'Sets')}</div><div><b>${logs(s).reduce((x, v) => x + v.reps, 0)}</b>${t('Tekrar', 'Reps')}</div>${gym ? '<div><b>' + num(volume(s)) + '</b>kg</div>' : ''}</div>` +
    go('review', t('Haftalık öneriyi gör', 'See weekly suggestion') + svg('ArrowRight'), 'pill') +
    btn('resume', t('Antrenmana geri dön', 'Reopen workout'), 'secondary')
  )
}
function progress() {
  const total = totals(),
    value = gym ? total.kg : total.sets
  const data = [65, 73, 70, 85, 78, 93]
  return (
    heading(2) +
    `<div class="chart-panel"><div class="eyebrow">${t('Örnek geçmiş', 'Sample history')}</div>
    <b>${gym ? t('Haftalık hacim', 'Weekly volume') : t('Haftalık setler', 'Weekly sets')}</b>
    <div class="bars">${data.map((v, i) => `<div><strong>${gym ? num(v * 100) : Math.round(v / 2)}</strong><svg width="26" height="110" viewBox="0 0 26 110" aria-hidden="true"><rect y="${110 - v}" height="${v}" width="26" rx="6" fill="currentColor"/></svg>${i + 1}. ${t('hf.', 'wk')}</div>`).join('')}</div>
    ${sub(t('Bu haftaki kaydın', 'Logged this week') + ' · ' + num(value) + (gym ? ' kg' : t(' set', ' sets')))}</div>` +
    row(
      'review',
      'Sparkles',
      t('Haftalık öneri', 'Weekly suggestion'),
      decision ? decisionLabel() : t('Örnek öneriyi incele', 'See sample suggestion'),
    ) +
    row('checkin', 'ScanLine', t('Fotoğraf takibi', 'Photo check-in'), t('İsteğe bağlı', 'Optional')) +
    schedules[daysPerWeek]
      .filter((d) => logs(session(d)).length)
      .map((d) =>
        btn(
          'select',
          days[d] + ' · ' + workoutName(d) + ' · ' + logs(session(d)).length + t(' set', ' sets') + arrow,
          'app-row',
          'data-n="' + d + '"',
        ),
      )
      .join('')
  )
}
function suggestion() {
  if (reviewSource) return reviewSource
  return {
    name: gym ? 'Bench Press' : t('Şınav', 'Push-up'),
    base: gym ? 60 : repGoal,
    increase: true,
    sample: true,
  }
}
function target() {
  const r = suggestion()
  return num(Math.max(gym ? 0 : 1, r.base + choice * (gym ? 0.5 : 1))) + (gym ? ' kg' : t(' tekrar', ' reps'))
}
function resetSuggestion() {
  const moves = schedules[daysPerWeek].flatMap((d) => session(d).moves)
  const selected =
    moves.find((m) => m.sets.every((l) => l.logged)) || moves.find((m) => m.sets.some((l) => l.logged))
  reviewSource = null
  if (selected) {
    const entries = selected.sets.filter((l) => l.logged)
    const last = entries.at(-1)
    reviewSource = {
      name: selected.name,
      base: gym ? last.kg : last.reps,
      increase:
        entries.length === 3 &&
        entries.every((l) => l.reps >= repGoal && l.kg === last.kg) &&
        last.kg <= 497.5 &&
        last.reps < 100,
    }
  }
  choice = suggestion().increase ? (gym ? 5 : 1) : 0
  decision = ''
}
function decisionLabel() {
  return decision === 'accept'
    ? t('Planına eklendi', 'Added to plan') + ' · ' + target()
    : t('Mevcut plan korundu', 'Plan unchanged')
}
function review() {
  const r = suggestion(),
    n = r.base + choice * (gym ? 0.5 : 1)
  return (
    back(t('Haftalık öneri', 'Weekly suggestion'), previous) +
    `<div class="review-card"><div class="eyebrow">${svg('Sparkles')}${r.sample ? t('Örnek kayıt', 'Sample workout') : t('Demo kayıtların', 'Your demo log')}</div>
    <h3>${r.name}</h3><div class="weight">${num(r.base)} ${svg('ArrowRight')}<b>${target()}</b></div>
    ${sub(r.increase ? t('Üç sette de tekrar hedefine ulaştın. Gelecek hafta küçük bir artış deneyebilirsin.', 'You hit your rep target in all three sets. Try a small increase next week.') : t('Bu hafta artış önermek için yeterli kayıt yok. Son değerini koruyabilirsin.', 'There isn’t enough data to suggest an increase. Stay at the last logged value.'))}
    <div class="adjust">${btn('minus', svg('Minus'), 'back', 'aria-label="' + t('Azalt', 'Decrease') + '" ' + (n < (gym ? 0.5 : 2) || choice <= -10 ? 'disabled' : ''))}<span>${t('Hedefi düzenle', 'Adjust target')}</span>${btn('plus', svg('Plus'), 'back', 'aria-label="' + t('Artır', 'Increase') + '" ' + (n > (gym ? 499.5 : 99) || choice >= (gym ? 10 : 3) ? 'disabled' : ''))}</div></div>
    ${sub(t('Bu örnekte öneri basit kurallarla oluşturulur. Yalnızca onayladığın hedef planına eklenir.', 'This example uses simple rules. Only a target you approve appears in your plan.'))}
    ${decision ? '<p class="success">' + svg('CircleCheck') + decisionLabel() + '</p>' + go('plan', t('Planı gör', 'View plan'), 'pill') : btn('accept', t('Planıma ekle', 'Add to plan') + svg('Check'), 'pill') + btn('ignore', t('Bu haftayı atla', 'Skip this week'), 'secondary')}`
  )
}
function checkin() {
  return (
    back(t('Fotoğraf takibi', 'Photo check-in'), previous) +
    (slider
      ? `<div class="photo-slider"><img src="/workout.webp" alt=""><div class="overlay"><img src="/workout.webp" alt=""></div><i></i>
      <label><span class="sr">${t('Karşılaştırma çizgisini taşı', 'Move comparison line')}</span><input type="range" min="0" max="100" value="50" id="divider"></label></div>`
      : `<div class="photo-stage ${compare ? 'split' : ''}"><div>${svg('ScanLine')}<span>${t('1 Haziran', 'June 1')}</span></div>${compare ? '<div>' + svg('ScanLine') + '<span>' + t('15 Haziran', 'June 15') + '</span></div>' : ''}</div>`) +
    `<h3>${slider ? t('Çizgiyi kaydır', 'Slide to compare') : compare ? t('Yan yana karşılaştır', 'Compare side by side') : t('Kadrajını ayarla', 'Frame your photo')}</h3>
    ${sub(compare ? t('Aynı örnek görseli iki kadrajda görüyorsun. Vücut analizi yapılmadı.', 'The same sample appears in both frames. No body analysis was performed.') : t('Aynı ışığı ve açıyı kullan. Omuzlarını çerçeveye hizala.', 'Use consistent lighting and angle. Line your shoulders up with the frame.'))}
    <p class="privacy-note">${svg('LockKeyhole')}${t('Demo yalnızca örnek görsel kullanır. Kamera açılmaz, fotoğraf yüklenmez.', 'This demo uses a sample only. No camera or photo uploads.')}</p>
    ${compare ? btn('slider', slider ? t('Yan yana göster', 'Show side by side') : t('Kaydırarak karşılaştır', 'Slide to compare'), 'pill') : ''}
    ${btn('compare', compare ? t('Tek görünüme dön', 'Back to single view') : t('Örnekleri karşılaştır', 'Compare samples'), compare ? 'secondary' : 'pill')}
    ${btn('clear-photo', t('Örneği kapat', 'Close sample'), 'secondary')}`
  )
}
function profile() {
  return (
    heading(3) +
    sub(
      t(
        'Bu demo yalnızca örnek bir haftayı gösterir. Kayıtların sunucuya gönderilmez. Yenilediğinde tüm değişiklikler silinir.',
        'This is a sample week. Entries stay in memory and disappear when you reload.',
      ),
    ) +
    '<a class="app-row" href="' +
    (tr ? '/tr' : '') +
    '/journal">' +
    svg('LockKeyhole') +
    t('Kendi günlüğümü aç', 'Open my own journal') +
    arrow +
    '</a>' +
    row('customize', 'Settings2', t('Plan tercihleri', 'Plan settings')) +
    btn(
      'theme',
      svg(theme === 'dark' ? 'Sun' : 'Moon') +
        (theme === 'dark' ? t('Açık temaya geç', 'Use light theme') : t('Koyu temaya geç', 'Use dark theme')),
      'app-row',
    ) +
    '<a class="app-row" href="' +
    (tr ? '/tr' : '') +
    '/privacy-first">' +
    svg('ShieldCheck') +
    t('Gizlilik', 'Privacy') +
    '</a>' +
    '<a class="app-row" href="' +
    (tr ? '/tr' : '') +
    '/faq">' +
    svg('CircleHelp') +
    t('Yardım', 'Help') +
    '</a>' +
    btn('reset', svg('RotateCcw') + t('Demoyu sıfırla', 'Reset demo'), 'app-row')
  )
}
const screens = { today, plan, customize, session: training, progress, finish, profile, checkin, review }
function draw(next = screen, focus = true) {
  if (next === 'session' && !schedules[daysPerWeek].includes(day)) pickDay(2)
  if (next === 'session' && session().done) next = 'finish'
  if (next === 'review' || next === 'checkin') {
    if (next !== screen)
      previous = screen === 'finish' ? 'finish' : ['progress', 'plan'].includes(screen) ? screen : 'today'
  }
  screen = next
  view.innerHTML = screens[next]()
  view.querySelector('.back')?.setAttribute('aria-label', t('Geri', 'Back'))
  document.querySelectorAll('.tabs button').forEach((b) => {
    if (b.dataset.go === next) b.setAttribute('aria-current', 'page')
    else b.removeAttribute('aria-current')
  })
  view.classList.remove('animate')
  if (focus) {
    view.scrollTop = 0
    view.querySelector('h2')?.focus({ preventScroll: true })
    requestAnimationFrame(() => view.classList.add('animate'))
  }
  tick()
}
function tick() {
  if (!$('#time')) return
  const seconds = Math.ceil((restUntil - Date.now()) / 1000)
  $('.timer').hidden = seconds <= 0
  if (seconds > 0)
    $('#time').textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
}
function announce(txt) {
  $('#feedback').textContent = txt
}
document.addEventListener('submit', (e) => {
  e.preventDefault()
  const config = new FormData(e.target)
  const goal = Number(config.get('goal'))
  const changed =
    goal !== repGoal ||
    daysPerWeek !== Number(config.get('days')) ||
    gym !== (config.get('equipment') === '0')
  if (goal !== repGoal) {
    repGoal = goal
    for (const s of Object.values(sessions))
      for (const m of [...s.moves, s.swap])
        for (const entry of m.sets) if (!entry.logged) entry.reps = repGoal
  }
  daysPerWeek = Number(config.get('days'))
  const nextGym = config.get('equipment') === '0'
  if (gym !== nextGym) {
    sessions = {}
    gym = nextGym
  }
  if (changed) resetSuggestion()
  pickDay(2)
  draw('plan')
})
document.addEventListener('click', (event) => {
  const el = event.target.closest('button')
  if (!el || (!el.dataset.go && !el.dataset.do)) return
  if (el.dataset.go) {
    draw(el.dataset.go)
    return
  }
  const action = el.dataset.do,
    n = Number(el.dataset.n)
  const s = session(),
    move = s.moves[index]
  switch (action) {
    case 'day':
      pickDay(n)
      break
    case 'select':
      pickDay(n)
      draw('today')
      return
    case 'exercise':
      index = n
      break
    case 'log': {
      const l = move.sets[n]
      if (!l.logged) {
        for (const input of document.querySelectorAll('[data-set="' + n + '"]')) {
          if (!input.reportValidity()) return
          l[input.dataset.key] = input.valueAsNumber
        }
      }
      l.logged = !l.logged
      restUntil = l.logged ? Date.now() + 90000 : 0
      announce(l.logged ? t('Set kaydedildi', 'Set saved') : t('Kayıt geri alındı', 'Set undone'))
      resetSuggestion()
      break
    }
    case 'skip':
      restUntil = 0
      break
    case 'add-time':
      restUntil = Math.min(Date.now() + 300000, restUntil + 15000)
      break
    case 'swap':
      if (!move.sets.some((l) => l.logged)) [s.moves[index], s.swap] = [s.swap, move]
      break
    case 'next':
      index = plus(index + 1, 5)
      break
    case 'finish':
      s.done = true
      restUntil = 0
      draw('finish')
      return
    case 'resume':
      s.done = false
      draw('session')
      return
    case 'plus':
      choice++
      decision = ''
      break
    case 'minus':
      choice--
      decision = ''
      break
    case 'accept':
    case 'ignore':
      decision = action
      announce(decisionLabel())
      break
    case 'compare':
      compare = !compare
      slider = false
      break
    case 'slider':
      slider = !slider
      break
    case 'clear-photo':
      compare = false
      slider = false
      draw(previous)
      return
    case 'theme':
      theme = theme === 'dark' ? 'light' : 'dark'
      $('.app').dataset.theme = theme
      break
    case 'reset':
      location.reload()
      return
  }
  draw(screen, false)
  const restore = view.querySelector(
    '[data-do="' + action + '"]' + (Number.isFinite(n) ? '[data-n="' + n + '"]' : ''),
  )
  if (restore && !restore.disabled) restore.focus({ preventScroll: true })
  else if (decision) view.querySelector('.pill')?.focus({ preventScroll: true })
})
document.addEventListener('input', (event) => {
  const input = event.target
  if (input.id === 'divider') {
    const x = input.valueAsNumber
    $('.overlay').style.clipPath = 'inset(0 ' + (100 - x) + '% 0 0)'
    $('.photo-slider i').style.left = x + '%'
  }
  if (input.dataset.key && input.validity.valid)
    session().moves[index].sets[+input.dataset.set][input.dataset.key] = input.valueAsNumber
})
setInterval(tick, 500)
resetSuggestion()
draw(location.hash === '#review' ? 'review' : 'today', false)
