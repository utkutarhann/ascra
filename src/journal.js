import { wellnessUI } from './wellness.js'
import { tracking, escapeText } from './gym.js'
import { createCoach } from './coach.js'
import { setCount, routineFor, forgetSource, approved } from './training.js'
import {
  today,
  weekStart,
  shift,
  statistics,
  completedSets,
  makeWorkout,
  previous,
  volume,
  emptyBook,
  insertMovement,
  moveName,
  maxMoves,
  catalogSize,
  timedMinutes,
  plannedIds,
  exportCSV,
} from './journal-model.js'
import { commit, keyFor, loadVault, openBook, seal, maxBytes } from './vault.js'

const native = document.body.hasAttribute('data-iphone')
const device = () => window.Capacitor?.Plugins?.AscraDevice
let lang = document.documentElement.lang
let tr = lang === 'tr'
const t = (a, b) => (tr ? a : b)
const $ = (s) => document.querySelector(s)
const view = $('#workspace'),
  sheet = $('#sheet'),
  tabs = $('#j-tabs')
const icons = $('#journal-icons').content
const icon = (n) => icons.querySelector('[data-name="' + n + '"]').innerHTML
let nameLang = lang
const name = (id) => escapeText(moveName(book, id, nameLang))
const num = (n) => n.toLocaleString(tr ? 'tr-TR' : 'en-US', { maximumFractionDigits: 2 })
const fmt = (date, opts = { day: 'numeric', month: 'short' }) =>
  new Date(date + 'T12:00:00').toLocaleDateString(tr ? 'tr-TR' : 'en-GB', opts)
const longDate = (day) => fmt(day, { day: 'numeric', month: 'long', weekday: 'long' })
let activeUrl, sections, splits, venues, goals, copy
function localize() {
  activeUrl = t('/tr/journal', '/journal')
  sections = {
    home: ['House', t('Bugün', 'Today')],
    history: ['History', t('Geçmiş', 'History')],
    insights: ['ChartNoAxesCombined', t('Gelişim', 'Progress')],
    settings: ['Settings2', t('Ayarlar', 'Settings')],
  }
  splits = {
    full: t('Tüm vücut', 'Full body'),
    upper: t('Üst vücut', 'Upper body'),
    lower: t('Alt vücut', 'Lower body'),
  }
  venues = { gym: t('Spor salonu', 'Gym'), home: t('Ekipmansız', 'Bodyweight') }
  goals = {
    8: t('Kuvvet', 'Strength'),
    10: t('Kas gelişimi', 'Muscle growth'),
    12: t('Dayanıklılık', 'Endurance'),
  }
  copy = {
    set: t('set', 'sets'),
    rep: t('tekrar', 'reps'),
    cancel: t('Vazgeç', 'Cancel'),
    save: t('Kaydet', 'Save'),
    device: t('Cihaza kaydet', 'Save on device'),
    lock: t('Kilitle', 'Lock'),
    start: t('Antrenmana başla', 'Start workout'),
    resume: t('Devam et', 'Resume workout'),
    done: t('Tamamlandı', 'Finished'),
    draft: t('Devam ediyor', 'In progress'),
    temporary: t(
      'Geçici mod. Sayfayı yenilersen kayıtların silinir.',
      'Temporary mode. Reloading clears your entries.',
    ),
    noStorage: t(
      'Tarayıcı güvenli kayıt alanına erişemiyor. Kayıtlar geçici.',
      'Secure storage is unavailable. Entries are temporary.',
    ),
    failure: t(
      'Kayıt tamamlanamadı. Depolama alanını kontrol edip yeniden dene.',
      'Could not save. Check your storage and try again.',
    ),
    password: t('Günlük parolası', 'Journal passphrase'),
    delete: t('Sil', 'Delete'),
    conflict: t(
      'Günlük başka bir sekmede değişti. Son sürümü açmak için sayfayı yenile.',
      'Another tab changed this journal. Reload to see the latest version.',
    ),
  }
}
localize()
let book,
  vault,
  credentials,
  screen = 'home',
  day = today(),
  backTo = 'home',
  dateToday = today(),
  span = 0
let busy = false,
  persistent = true,
  lastActive = Date.now(),
  hiddenAt = 0,
  offline = false,
  toastTimer,
  historyFilter = 'all'
const current = () => book?.sessions.find((s) => s.day === day)
const recent = () => [...book.sessions].sort((a, b) => b.day.localeCompare(a.day))
const lastOpen = () => recent().find((s) => !s.done)
const actions = (a, txt, cls = '', attr = '') =>
  `<button type="button" class="${cls}" data-act="${a}" ${attr}>${txt}</button>`
const small = (a, i, label, attr = '') => actions(a, icon(i), 'square', 'aria-label="' + label + '" ' + attr)
const option = (a, i, txt, hint = '', attr = '') =>
  actions(
    a,
    icon(i) + '<span>' + txt + (hint ? '<small>' + hint + '</small>' : '') + '</span>' + icon('ChevronRight'),
    'opt',
    attr,
  )
const pill = (a, txt, i = 'ArrowRight', extra = '') => actions(a, txt + (i ? icon(i) : ''), 'primary', extra)
const text = (value) => '<p class="explain">' + value + '</p>'
const label = (txt) => '<div class="micro">' + txt + '</div>'
const heading = (name, pre = '', addon = '') =>
  `<div class="j-heading"><div>${pre ? label(pre) : ''}<h1 tabindex="-1">${name}</h1></div>${addon}</div>`
const card = (body, cls = '') => '<section class="panel ' + cls + '">' + body + '</section>'
const head = (name, extra = '') => `<div class="panel-head"><h2>${name}</h2>${extra}</div>`
const status = (str, kind = '') => '<span class="tag ' + kind + '">' + str + '</span>'
function canAdd() {
  const s = current()
  return (
    ['home', 'workout'].includes(screen) && day <= today() && !s?.done && (s?.moves.length ?? 0) < maxMoves
  )
}
function putInWorkout(s, b, id, replace) {
  if (!canAdd() && !replace) throw Error('not-editable')
  if (!s) {
    s = makeWorkout(b, day)
    b.sessions.push(s)
    if (s.moves.some((m) => m.id === id)) {
      s.focus = s.moves.findIndex((m) => m.id === id)
      return
    }
  }
  insertMovement(b, s, id, replace)
}
let coach, coachEvents, wellness
let pendingSetup = location.hash === '#setup'
function initialScreen() {
  draw('home')
  if (!pendingSetup) return
  pendingSetup = false
  historyReplace()
  if (!book.profile?.completed) coach.begin(true, true)
}
function historyReplace() {
  window.history.replaceState(null, '', location.pathname)
}
function startCoach() {
  coachEvents?.abort()
  coachEvents = new AbortController()
  wellness = wellnessUI({
    t,
    fmt,
    num,
    icon,
    actions,
    text,
    pill,
    head,
    card,
    formGroup,
    pop,
    warn,
    getBook: () => book,
    update,
    name,
  })
  coach = createCoach({
    wellness,
    afterSetup: () => {
      if (!vault && persistent) protect(true)
    },
    signal: coachEvents.signal,
    getNames: () => nameLang,
    setNames: (lang) => {
      nameLang = lang
      draw(screen, false)
    },
    canAdd,
    putInWorkout,
    warn,
    t,
    lang,
    name,
    fmt,
    num,
    goals,
    venues,
    splits,
    icon,
    actions,
    pill,
    text,
    label,
    card,
    head,
    pop,
    formGroup,
    update,
    getBook: () => book,
    current,
    resetDay: () => {
      day = dateToday = today()
    },
  })
}
startCoach()
function setLanguage(next) {
  if (next === lang || !['tr', 'en'].includes(next)) return
  lang = nameLang = next
  tr = lang === 'tr'
  document.documentElement.lang = lang
  localize()
  startCoach()
  document.title = t('Antrenman günlüğü', 'Workout journal') + ' | Ascra'
  const account = $('.account-access')
  if (account) {
    account.href = t('/tr/account', '/account')
    account.setAttribute('aria-label', t('Hesabım · Yeni sekmede aç', 'Account · Opens in a new tab'))
  }
  if (!native) {
    $('.j-top .logo').href = t('/tr', '/')
    window.history.replaceState(null, '', activeUrl)
    document.querySelector('link[rel=canonical]').href = activeUrl
    document.querySelector('link[rel=manifest]').href = '/journal-' + lang + '.webmanifest'
    offline = false
    checkOffline()
  }
  draw(screen, false)
}
function toast(str) {
  clearTimeout(toastTimer)
  $('.toast').classList.toggle('announce-only', screen === 'workout')
  $('.toast').textContent = str
  toastTimer = setTimeout(() => ($('.toast').textContent = ''), 3200)
}
function warn(str) {
  const el = sheet.open ? $('#sheet-message') : $('.j-notice')
  el.textContent = str
  el.hidden = !str
  if (str) el.scrollIntoView({ block: 'center', behavior: 'instant' })
}
function pop(title, body) {
  sheet.innerHTML = `<div class="panel-head"><h2 id="sheet-title">${title}</h2>${small('close', 'X', t('Kapat', 'Close'))}</div><div id="sheet-message" role="alert" hidden></div>${body}`
  if (!sheet.open) sheet.showModal()
  sheet.scrollTop = 0
}
sheet.addEventListener('close', () => {
  if (!sheet.open) sheet.replaceChildren()
})

function week(day) {
  const monday = weekStart(day)
  return `<div class="week-strip">${Array.from({ length: 7 }, (_, i) => {
    const key = shift(monday, i),
      s = book.sessions.find((v) => v.day === key)
    const planned = book.program && key >= book.program.start && routineFor(book.program, key)
    const desc = s ? (s.done ? copy.done : copy.draft) : planned ? splits[planned] : ''
    return (
      actions(
        'day',
        `<span>${fmt(key, { weekday: 'short' })}</span> <b>${Number(key.slice(-2))}</b>${s?.done ? icon('Check') : '<i></i>'}`,
        (s ? 'marked ' : planned ? 'scheduled ' : '') + (key === dateToday ? 'is-today' : ''),
        `aria-describedby="date-${key}" data-day="${key}" aria-pressed="${key === day}"`,
      ) + `<span hidden id="date-${key}">${longDate(key)} ${desc}</span>`
    )
  }).join('')}</div>`
}
function sessionItem(s) {
  const sets = completedSets(s)
  return actions(
    'open',
    `<span class="calendar-stamp"><b>${Number(s.day.slice(-2))}</b>${fmt(s.day, { month: 'short' })}</span>
    <span>${splits[s.routine]}<small>${sets.length} ${copy.set} · ${timedMinutes(sets) ? num(timedMinutes(sets)) + t(' dk', ' min') : s.mode === 'gym' ? num(volume(s)) + ' kg' : sets.reduce((v, x) => v + x.reps, 0) + ' ' + copy.rep}</small></span>
    ${s.done ? icon('CircleCheck') : status(t('Sürüyor', 'Active'))}${icon('ChevronRight')}`,
    'entry',
    'data-day="' + s.day + '"',
  )
}
function empty(filter = 'all') {
  return (
    `<div class="empty"><svg class="journal-art" viewBox="0 0 164 84" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="82" cy="72" rx="65" ry="6" fill="#101214"/>
    <path d="M13 45h9m-4.5-4.5v9M133 19h9m-4.5-4.5v9m6 26h6m-3-3v6" stroke="#99c44a" stroke-width="2"/>
    <g transform="rotate(-12 73 39)" stroke-width="2">
      <rect x="43" y="11" rx="7" width="57" height="57" fill="#272b30" stroke="#68717a"/>
      <rect x="48" y="8" rx="6" width="56" height="55" fill="#202327" stroke="#c1fa54"/>
      <path d="M61 4v9M76 4v9M91 4v9M49 21h54" stroke="#c1fa54" stroke-width="3"/>
      <path d="M58 32l3 3 5-6m-8 16 3 3 5-6" stroke="#c1fa54"/>
      <path d="M72 33h20m-20 12h12" stroke="#89919c"/>
    </g>
    <g transform="rotate(22 109 57)" stroke="#15171a" stroke-width="2">
      <rect x="80" y="53" width="57" height="7" rx="2" fill="#cad2d8"/>
      <path d="M88 47h5v19h-5zM124 47h5v19h-5z" fill="#89919c"/>
      <rect x="92" y="41" width="10" height="30" rx="3" fill="#c1fa54"/>
      <rect x="115" y="41" width="10" height="30" rx="3" fill="#c1fa54"/>
    </g></svg>` +
    text(
      filter === 'done'
        ? t('Henüz tamamlanmış antrenman yok.', 'No completed workouts yet.')
        : filter === 'pending'
          ? t('Yarım kalan antrenmanın yok.', 'No workouts in progress.')
          : t('İlk antrenmanını başlattığında burada görünecek.', 'Start your first workout to see it here.'),
    ) +
    '</div>'
  )
}
function recentCard() {
  return card(
    head(
      t('Son antrenmanlar', 'Recent workouts'),
      small('history', 'ArrowUpRight', t('Geçmişi aç', 'Open history')),
    ) + (recent().slice(0, 3).map(sessionItem).join('') || empty()),
  )
}
function numbers(values) {
  return (
    '<div class="metrics">' +
    values.map(([n, unit]) => '<div><b>' + num(n) + '</b><span>' + unit + '</span></div>').join('') +
    '</div>'
  )
}
function weekly() {
  const stats = statistics(book.sessions, day),
    goal = book.plan.days
  const progress = Math.min(100, (stats.count / goal) * 100)
  const remaining = Math.max(0, goal - stats.count)
  return card(
    head(t('Haftalık hedef', 'Weekly goal'), small('plan', 'Settings2', t('Hedefi düzenle', 'Edit goal'))) +
      `<div class="goal-box"><div class="goal-dial"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43"/><circle cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="${progress} 100"/></svg><b>${stats.count}<span>/${goal}</span></b></div>
    <div><h3>${remaining ? t(remaining + ' antrenman kaldı', remaining + ' workout' + (remaining > 1 ? 's' : '') + ' to go') : t('Hedefe ulaştın!', 'Goal reached!')}</h3>${text(fmt(weekStart(day)) + ' – ' + fmt(shift(weekStart(day), 6)))}</div></div>` +
      numbers([
        [stats.sets, t('Set', 'Sets')],
        [stats.reps, t('Tekrar', 'Reps')],
        [stats.volume, t('Hacim (kg)', 'Volume (kg)')],
      ]),
    'weekly',
  )
}
function temporary() {
  if (vault) return ''
  return `<div class="local-note">${icon('LockKeyholeOpen')}<span>${persistent ? copy.temporary : copy.noStorage}</span>${persistent ? actions('protect', t('Sakla', 'Save'), 'link-btn') : ''}</div>`
}
function home() {
  const s = current(),
    routine = routineFor(book.program, day, book.plan.routine),
    restDay = !s && !routine,
    plan = s || { ...book.plan, routine: routine || book.plan.routine },
    pending = lastOpen()
  const moves = s?.moves.map((m) => m.id) || plannedIds(book, plan.mode, plan.routine, day)
  const future = day > dateToday
  return (
    heading(
      day === dateToday ? sections.home[1] : fmt(day, { weekday: 'long' }),
      fmt(day, { day: 'numeric', month: 'long', year: 'numeric' }),
      small('calendar', 'CalendarDays', t('Tarih seç', 'Select date')),
    ) +
    '<div class="journal-grid"><div class="col">' +
    week(day) +
    `<section class="poster ${plan.routine === 'lower' ? 'alternate' : ''}">
      <div class="poster-tag">${icon('Dumbbell')}${s ? (s.done ? copy.done : copy.draft) : restDay ? t('Haftalık plan', 'Weekly plan') : t('Antrenman planı', 'Workout plan')}</div>
      <h2>${restDay ? t('Dinlenme günü', 'Rest day') : splits[plan.routine]}</h2>
      <p>${restDay ? t('Bugün planlanmış antrenmanın yok.', 'No workout scheduled today.') : venues[plan.mode] + ' · ' + moves.length + t(' egzersiz', ' exercises')}</p>
      <div>${future ? pill('today', t('Bugüne dön', 'Return to today')) : pill('start', s ? (s.done ? t('Özeti gör', 'View summary') : copy.resume) : restDay ? t('Antrenman ekle', 'Add workout') : copy.start, s?.done ? 'ArrowRight' : 'Play')}
      ${s ? '' : small('plan', 'Settings2', t('Planı düzenle', 'Edit plan'))}</div>
    </section>` +
    coach.tile(book) +
    wellness.lightStatus() +
    (book.profile?.estimate ? wellness.energyCard() : '') +
    (pending && pending.day !== day
      ? option(
          'open',
          'Timer',
          copy.resume + ' · ' + splits[pending.routine],
          longDate(pending.day),
          'data-day="' + pending.day + '"',
        )
      : '') +
    temporary() +
    card(
      head(
        restDay ? t('Ek antrenman', 'Extra workout') : t('Hareketler', 'Exercises'),
        actions('library', icon('BookOpen') + t('Tümü', 'All'), 'link-btn'),
      ) +
        '<div class="exercise-list">' +
        moves
          .map((id, i) => {
            const target = !s ? approved(book, id, day) : null
            const detail = s
              ? s.moves[i].sets.filter((x) => x.checked).length +
                ' / ' +
                s.moves[i].sets.length +
                ' ' +
                copy.set
              : setCount(book.program, day) + ' × ' + (target?.reps ?? plan.goal)
            return coach.listButton(id, detail)
          })
          .join('') +
        '</div>' +
        (canAdd() ? actions('add-move', icon('Plus') + t('Hareket ekle', 'Add exercise'), 'soft') : ''),
      'moves-panel',
    ) +
    '</div><div class="col side-col">' +
    weekly() +
    recentCard() +
    '</div></div>'
  )
}
function history() {
  const items = recent().filter(
    (s) => historyFilter === 'all' || (historyFilter === 'done' ? s.done : !s.done),
  )
  let month = ''
  return (
    heading(
      sections.history[1],
      t('Antrenman günlüğü', 'Workout journal'),
      small('calendar', 'CalendarDays', t('Tarih seç', 'Select date')),
    ) +
    '<div class="journal-grid"><div class="col">' +
    '<div class="filters-j">' +
    ['all', 'done', 'pending']
      .map((k, i) =>
        actions(
          'filter',
          [t('Tümü', 'All'), copy.done, copy.draft][i],
          '',
          `data-filter="${k}" aria-pressed="${historyFilter === k}"`,
        ),
      )
      .join('') +
    '</div>' +
    (items.length
      ? items
          .map((s) => {
            const m = fmt(s.day, { month: 'long', year: 'numeric' })
            const h = month === m ? '' : label(m)
            month = m
            return h + sessionItem(s)
          })
          .join('')
      : card(empty(historyFilter) + pill('today', t('Bugüne dön', 'Back to today')))) +
    '</div><div class="col side-col">' +
    weekly() +
    temporary() +
    '</div></div>'
  )
}
function progress() {
  const keys = Array.from({ length: 6 }, (_, i) => shift(weekStart(dateToday), 7 * (i - 5)))
  const dataset = keys.map((date) => statistics(book.sessions, date))
  const metric = ['sets', 'volume', 'reps', 'minutes'][span],
    values = dataset.map((x) => x[metric]),
    max = Math.max(...values, 1)
  const curr = values[5],
    diff = curr - values[4]
  const names = t(['Set', 'Hacim (kg)', 'Tekrar', 'Dakika'], ['Sets', 'Volume (kg)', 'Reps', 'Minutes'])
  const count = book.sessions.filter((s) => s.done).length
  const chart = card(
    `<div class="filters-j">${names.map((n, i) => actions('metric', n, '', `data-n="${i}" aria-pressed="${span === i}"`)).join('')}</div>
   <div class="chart-title"><b>${num(curr)}</b> ${names[span]}</div>
   ${text(t('Geçen haftaya göre', 'Change from last week') + ' ' + (diff > 0 ? '+' : '') + num(diff))}
   <div class="j-chart">${values
     .map((v, i) => {
       const h = (v / max) * 118
       return `<div><b>${num(v)}</b><svg viewBox="0 0 38 122" aria-hidden="true"><rect y="${120 - h}" x="1" width="36" height="${Math.max(2, h)}" rx="6"/></svg><span>${fmt(keys[i])}</span></div>`
     })
     .join(
       '',
     )}</div>${text(t('Son 6 hafta · Kayıtlı setler dahil. Hacim, ek ağırlık ile tekrar sayısının çarpımlarının toplamıdır.', 'Last six weeks · Includes logged sets. Volume sums external weight multiplied by reps.'))}`,
    'progress-chart',
  )
  return (
    heading(sections.insights[1], t('Kendi kayıtların', 'Your own data')) +
    '<div class="journal-grid"><div class="col">' +
    chart +
    wellness.weekly() +
    wellness.energyCard() +
    wellness.measuresCard() +
    card(
      head(t('Toplam', 'All time')) +
        numbers([
          [count, t('Antrenman', 'Workouts')],
          [book.sessions.reduce((n, s) => n + completedSets(s).length, 0), t('Set', 'Sets')],
          [book.sessions.reduce((n, s) => n + volume(s), 0), t('Hacim (kg)', 'Volume (kg)')],
        ]),
    ) +
    '</div><div class="col side-col">' +
    recentCard() +
    temporary() +
    '</div></div>'
  )
}
function settings() {
  const allowExport = book.sessions.some((s) => completedSets(s).length)
  return (
    heading(sections.settings[1], t('Antrenman günlüğü', 'Workout journal')) +
    '<div class="journal-grid"><div class="col">' +
    card(
      head(t('Tercihler', 'Preferences')) +
        option(
          'profile',
          'UserRound',
          t('Profilim ve hedeflerim', 'Profile and goals'),
          t('Vücut bilgileri, kalori ve antrenman planı', 'Body details, calories and workout plan'),
        ) +
        option(
          'measure',
          'Activity',
          t('Ölçüm ekle', 'Log measurements'),
          t('Kilo, bel, göğüs ve kalça', 'Weight, waist, chest and hips'),
        ) +
        (native && document.body.hasAttribute('data-account')
          ? option(
              'iphone-account',
              'KeyRound',
              t('Hesabım', 'My account'),
              t('Giriş yap veya kayıt ol', 'Sign in or register'),
            )
          : '') +
        (native
          ? option(
              'reminder',
              'Clock3',
              t('Hatırlatıcılar', 'Reminders'),
              t('Antrenman saatini seç', 'Set a workout time'),
            ) + option('quick-help', 'CircleHelp', t('Yardım ve gizlilik', 'Help and privacy'))
          : '<a class="opt" target="_blank" rel="noopener" href="' +
            t('/tr/account', '/account') +
            '">' +
            icon('KeyRound') +
            '<span>' +
            t('Hesabım', 'My account') +
            '<small>' +
            t('Giriş yap veya kayıt ol · Yeni sekme', 'Sign in or register · New tab') +
            '</small></span>' +
            icon('ArrowUpRight') +
            '</a>') +
        option(
          book.program ? 'schedule' : 'setup',
          'CalendarRange',
          book.program ? t('Haftalık programım', 'Weekly plan') : t('Planımı oluştur', 'Build my plan'),
          book.program
            ? book.plan.days + t(' gün', ' days')
            : t('İlk haftanı planla', 'Plan your first week'),
        ) +
        option(
          'library',
          'BookOpen',
          t('Hareket rehberi', 'Exercise library'),
          catalogSize + t(' hazır hareket', ' built-in exercises'),
        ) +
        option(
          'my-gym',
          'Dumbbell',
          t('Aletlerim', 'My gym'),
          coach.personalCount() + t(' alet · Yeni alet ekle', ' items · Add equipment'),
        ) +
        option(
          'plan',
          'Settings2',
          t('Antrenman planı', 'Training plan'),
          (book.program ? t('Haftalık', 'Weekly') : splits[book.plan.routine]) +
            ' · ' +
            venues[book.plan.mode],
        ) +
        option(
          'plan',
          'Timer',
          t('Dinlenme süresi', 'Rest timer'),
          book.plan.rest ? book.plan.rest + t(' sn', ' s') : t('Kapalı', 'Off'),
        ) +
        (native
          ? ''
          : option(
              'offline',
              'CloudOff',
              t('Çevrimdışı kullanım', 'Offline access'),
              offline ? t('Etkin', 'Enabled') : t('Bu dilde çevrimdışı aç', 'Open offline in this language'),
            )) +
        option('lang', 'Globe2', t('Dili değiştir', 'Change language'), t('English', 'Türkçe')),
    ) +
    text(
      t(
        '18 yaş ve üzeri için. Hareket ve tekrarlar örnektir. Ağırlığı kendi seviyene göre belirle.',
        'For ages 18+. Exercises and rep counts are examples. Choose weights appropriate for your experience.',
      ),
    ) +
    '</div><div class="col side-col">' +
    card(
      head(t('Verilerim', 'My data')) +
        (vault
          ? option(
              'lock',
              'LockKeyhole',
              copy.lock,
              t(
                '10 dakika işlem yapılmazsa otomatik kilitlenir.',
                'Auto-locks after 10 minutes of inactivity.',
              ),
            ) + option('backup', 'Download', t('Şifreli yedek indir', 'Download encrypted backup'), '.ascra')
          : option('protect', 'ShieldCheck', copy.device, copy.temporary) +
            (book.sessions.length || book.profile || book.equipment?.length
              ? ''
              : option('restore', 'Upload', t('Yedekten yükle', 'Restore backup')))) +
        (allowExport ? option('csv', 'FileSpreadsheet', t('Setleri dışa aktar', 'Export sets'), 'CSV') : '') +
        (vault || book.profile || book.program || book.equipment?.length || book.sessions.length
          ? option('clear', 'Trash2', t('Günlüğü sil', 'Delete journal'))
          : ''),
    ) +
    text(
      t(
        'Bu tarayıcıya özel. Site verilerini temizlemek kayıtları siler. Cihaz değiştirmeden önce yedek al.',
        'Only on this browser. Clearing site data erases entries. Save a backup before switching devices.',
      ),
    ) +
    '</div></div>'
  )
}
function entryInput(row, index, field) {
  if (field === 'minutes' || field === 'km') {
    const km = field === 'km'
    const desc = km ? t('km (isteğe bağlı)', 'km (optional)') : t('Dakika', 'Minutes')
    const attr = km
      ? 'type="text" inputmode="decimal" maxlength="6"'
      : 'type="number" inputmode="numeric" min="1" max="600" step="1" required'
    return (
      '<input ' +
      attr +
      ' autocomplete="off" aria-label="' +
      (index + 1) +
      '. ' +
      desc +
      '" data-key="' +
      field +
      '" data-row="' +
      index +
      '" value="' +
      (row[field] === null ? '' : num(row[field])) +
      '" placeholder="—" ' +
      (row.checked ? 'disabled' : '') +
      '>'
    )
  }
  const kg = field === 'kg'
  const value = row[field] === null ? '' : kg ? num(row.kg) : row.reps
  const attrs = kg
    ? 'type="text" inputmode="decimal" maxlength="6"'
    : 'type="number" inputmode="numeric" min="1" max="100" step="1"'
  return `<input ${attrs} aria-label="${index + 1}. set · ${kg ? 'kg' : copy.rep}" autocomplete="off" data-key="${field}" data-row="${index}" value="${value}" placeholder="—" ${row.checked ? 'disabled' : ''} required>`
}
function readInput(input) {
  if (input.dataset.key === 'km') {
    const str = input.value.trim().replace(',', '.')
    const ok = !str || (/^\d{1,3}(?:\.\d{1,2})?$/.test(str) && Number(str) <= 500)
    input.setCustomValidity(
      ok ? '' : t('0 ile 500 km arasında bir mesafe gir.', 'Use a distance between 0 and 500 km.'),
    )
    return str ? Number(str) : null
  }
  if (input.dataset.key !== 'kg') return input.valueAsNumber
  const raw = input.value.trim().replace(',', '.')
  const weight = Number(raw)
  const valid = /^\d{1,3}(?:\.\d{1,2})?$/.test(raw) && weight <= 500 && Number.isInteger(weight * 4)
  input.setCustomValidity(
    valid
      ? ''
      : t(
          '0 ile 500 kg arasında, 0,25 kg adımlarla gir. Örneğin 22,5.',
          'Use 0 to 500 kg in steps of 0.25, such as 22.5.',
        ),
  )
  return weight
}
const duration = (l) => num(l.minutes) + t(' dk', ' min') + (l.km === null ? '' : ' · ' + num(l.km) + ' km')
function workout() {
  const s = current(),
    m = s.moves[s.focus],
    timed = tracking(book, m.id) === 'time',
    weighted = s.mode === 'gym' && tracking(book, m.id) === 'load'
  const prior = previous(book, m.id, day)
  const target = approved(book, m.id, day)
  const total = s.moves.reduce((n, x) => n + x.sets.length, 0),
    checked = completedSets(s).length
  const rows = m.sets
    .map(
      (l, i) => `<div class="log-row ${l.checked ? 'logged' : ''}"><strong>${i + 1}</strong>
    ${(timed ? ['minutes', 'km'] : weighted ? ['kg', 'reps'] : ['reps']).map((k) => entryInput(l, i, k)).join('')}
    ${actions('tick', icon('Check'), 'square', `data-n="${i}" aria-pressed="${l.checked}" aria-label="${l.checked ? t('Geri al', 'Undo') : t('Kaydet', 'Save')} · ${i + 1}. set"`)}</div>`,
    )
    .join('')
  const list = s.moves
    .map((move, i) =>
      actions(
        'focus',
        `<b>${i + 1}</b><span>${name(move.id)}</span><small>${move.sets.filter((l) => l.checked).length}/${move.sets.length}</small>`,
        'list-move',
        `data-n="${i}" aria-pressed="${i === s.focus}"`,
      ),
    )
    .join('')
  const last = prior
    .map((l) => (timed ? duration(l) : (weighted ? num(l.kg) + ' kg × ' : '') + l.reps))
    .join(' · ')
  return `<div class="work-title">${small('back', 'ChevronLeft', t('Geri', 'Back'))}<h1 tabindex="-1">${splits[s.routine]}</h1><span>${checked} / ${total} ${copy.set}</span>${small('remove', 'Trash2', t('Antrenmanı sil', 'Delete workout'))}</div>
    <div class="journal-grid"><div class="col">
    <div class="focus-steps">${s.moves.map((v, i) => actions('focus', String(i + 1), v.sets.every((x) => x.checked) ? 'checked' : '', `data-n="${i}" aria-label="${i + 1} · ${name(v.id)}" aria-pressed="${s.focus === i}"`)).join('')}</div>
    <section class="panel active-move">
    <div class="panel-head">${label(s.focus + 1 + ' / ' + s.moves.length + ' · ' + fmt(day))}
    ${actions('swap', icon('Repeat2') + t('Değiştir', 'Swap'), 'link-btn', m.sets.some((l) => l.checked) ? 'disabled' : '')}</div>
    <div class="exercise-title"><div><h2>${name(m.id)}</h2>
    ${text(target ? t('Onaylı hedef · ', 'Accepted target · ') + (weighted ? num(target.kg) + ' kg × ' : '') + target.reps + ' ' + copy.rep : last ? t('Son kayıt', 'Last session') + ' · ' + last : timed ? t('Mesafe isteğe bağlı.', 'Distance is optional.') : t('Hedef', 'Target') + ' · ' + m.sets.length + ' × ' + s.goal + ' ' + copy.rep)}</div>${coach.inSession(m.id)}</div>
    <div class="log-table ${weighted || timed ? '' : 'body-only'}"><div class="log-row colheads"><span>Set</span>${timed ? '<span>' + t('Dakika', 'Min') + '</span><span>km</span>' : (weighted ? '<span>kg</span>' : '') + '<span>' + t('Tekrar', 'Reps') + '</span>'}<span></span></div>${rows}</div>
    <div class="set-tools">${actions('add', icon('Plus') + t('Set ekle', 'Add set'), 'link-btn', m.sets.length >= 8 ? 'disabled' : '')}
    ${m.sets.length > 1 && !m.sets.at(-1).checked ? actions('drop', icon('Minus') + t('Son seti kaldır', 'Remove last'), 'link-btn') : ''}</div>
    <div class="j-timer" hidden>${icon('Timer')}<b id="remaining"></b>${actions('extend', '+15 ' + t('sn', 's'))}${actions('skip', t('Atla', 'Skip'))}</div>
    ${s.focus < s.moves.length - 1 ? pill('next', t('Sonraki hareket', 'Next exercise')) : ''}
    ${actions('finish', t('Antrenmanı bitir', 'Finish workout') + icon('CheckCheck'), s.focus === s.moves.length - 1 ? 'primary' : 'soft', checked ? '' : 'disabled')}
    </section>${s.moves.length < maxMoves ? actions('add-move', icon('Plus') + t('Hareket ekle', 'Add exercise'), 'soft add-exercise') : ''}${temporary()}</div>
    <div class="col side-col">${card(
      head(
        t('Hareketler', 'Exercises'),
        s.moves.length < maxMoves ? actions('add-move', icon('Plus') + t('Ekle', 'Add'), 'link-btn') : '',
      ) +
        list +
        (s.moves.length > 1 && !m.sets.some((x) => x.checked)
          ? actions(
              'remove-move',
              icon('Minus') + t('Seçili hareketi kaldır', 'Remove selected exercise'),
              'link-btn',
            )
          : '') +
        numbers([
          [checked, t('Set', 'Sets')],
          [completedSets(s).reduce((v, x) => v + x.reps, 0), t('Tekrar', 'Reps')],
          [volume(s), t('Hacim (kg)', 'Volume (kg)')],
        ]),
    )}</div></div>`
}
function summary() {
  const s = current(),
    sets = completedSets(s)
  return (
    heading(
      t('Antrenman özeti', 'Workout summary'),
      longDate(day),
      small('remove', 'Trash2', t('Antrenmanı sil', 'Delete workout')),
    ) +
    '<div class="journal-grid"><div class="col">' +
    card(
      `<div class="finished">${icon('CircleCheck')}${label(copy.done)}<h2>${splits[s.routine]}</h2></div>` +
        numbers([
          [sets.length, t('Set', 'Sets')],
          [sets.reduce((n, x) => n + x.reps, 0), t('Tekrar', 'Reps')],
          [volume(s), t('Hacim (kg)', 'Volume (kg)')],
        ]) +
        (timedMinutes(sets)
          ? text(t('Kardiyo', 'Cardio') + ' · ' + num(timedMinutes(sets)) + t(' dk', ' min'))
          : '') +
        (vault
          ? pill('history', t('Geçmişi gör', 'View history'))
          : pill('protect', copy.device, 'ShieldCheck')) +
        actions('reopen', t('Düzenlemeye devam et', 'Reopen workout'), 'soft'),
    ) +
    wellness.records(s) +
    coach.recommendations(s) +
    temporary() +
    '</div><div class="col side-col">' +
    card(
      head(t('Kaydedilen setler', 'Logged sets')) +
        s.moves
          .map((m) => {
            const entries = m.sets
              .filter((l) => l.checked)
              .map((l) =>
                l.minutes
                  ? duration(l)
                  : (s.mode === 'gym' && tracking(book, m.id) === 'load' ? num(l.kg) + ' kg × ' : '') +
                    l.reps,
              )
            return entries.length
              ? `<div class="recap"><strong>${name(m.id)}</strong>${text(entries.join(' · '))}</div>`
              : ''
          })
          .join(''),
    ) +
    '</div></div>'
  )
}
function locked() {
  return `<div class="unlock"><div class="badge-art">${icon('LockKeyhole')}</div>
 ${label(t('Özel günlük', 'Private journal'))}<h1 tabindex="-1">${t('Tekrar hoş geldin.', 'Welcome back.')}</h1>
 ${text(t('Antrenmanlarına devam etmek için bu cihazdaki günlüğünü aç.', 'Unlock the journal on this device to continue training.'))}
 <form id="unlock-form">${password('unlock', copy.password)}<p class="form-alert" role="alert"></p>
 <button class="primary">${t('Günlüğü aç', 'Unlock journal')}${icon('ArrowRight')}</button></form>
 ${actions('forgot', t('Parolamı unuttum', 'Forgot passphrase'), 'soft')}</div>`
}
const pages = { home, workout, summary, history, insights: progress, settings, locked }
function draw(next = screen, reset = true) {
  $('.toast').textContent = ''
  screen = next
  const lock = next === 'locked'
  if (!lock && next !== 'workout' && next !== 'summary') backTo = next
  $('#j-controls').innerHTML = lock
    ? ''
    : actions(
        vault ? 'lock' : 'protect',
        icon(vault ? 'LockKeyhole' : 'LockKeyholeOpen') +
          '<span>' +
          (vault ? copy.lock : copy.device) +
          '</span>',
        vault ? 'storage saved' : 'storage',
        'aria-label="' + (vault ? copy.lock : copy.device) + '"',
      )
  $('#ui-language').innerHTML = ['tr', 'en']
    .map((code) =>
      actions(
        'ui-language',
        code === 'tr' ? 'TR' : 'ENG',
        '',
        'lang="' +
          code +
          '" data-lang="' +
          code +
          '" aria-label="' +
          (code === 'tr' ? 'TR · Türkçe' : 'ENG · English') +
          '" aria-pressed="' +
          (code === lang) +
          '"',
      ),
    )
    .join('')
  $('#ui-language').setAttribute('aria-label', t('Dil seç', 'Language'))
  tabs.hidden = lock
  tabs.innerHTML = lock
    ? ''
    : Object.entries(sections)
        .map(([id, [i, txt]]) => actions(id, icon(i) + txt, '', backTo === id ? 'aria-current="page"' : ''))
        .join('')
  const prevY = window.scrollY
  view.innerHTML = pages[next]()
  view.setAttribute('aria-busy', 'false')
  if (reset) {
    window.scrollTo({ top: 0, behavior: 'instant' })
    view.querySelector('h1')?.focus({ preventScroll: true })
    view.classList.remove('appear')
    requestAnimationFrame(() => view.classList.add('appear'))
  } else {
    view.classList.remove('appear')
    window.scrollTo({ top: prevY, behavior: 'instant' })
  }
  tick()
}
function tick() {
  const timer = $('#remaining')
  if (timer && current()) {
    const seconds = Math.ceil((current().until - Date.now()) / 1000)
    timer.closest('.j-timer').hidden = seconds <= 0
    if (seconds > 0)
      timer.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
  }
}
function password(id, txt, fresh = false) {
  return `<label class="field" for="${id}">${txt}</label><div class="pw"><input type="password" autocomplete="${fresh ? 'new-password' : 'current-password'}" id="${id}" required minlength="${fresh ? 12 : 1}" maxlength="256">${small('reveal', 'Eye', t('Parolayı göster', 'Show passphrase'), 'data-id="' + id + '"')}</div>`
}
function protect(first = false) {
  if (!persistent) {
    warn(copy.noStorage)
    return
  }
  pop(
    first
      ? t('Planını bu cihazda sakla', 'Keep your plan on this device')
      : t('Günlüğünü koru', 'Protect your journal'),
    text(
      t(
        'Profilin ve antrenmanların bu cihazda şifrelenir. Parolan ve kayıtların sunucuya gönderilmez. Parola seçmezsen sayfa yenilendiğinde kayıtların silinir.',
        'Your profile and workouts are encrypted locally. Your passphrase and entries stay on this device. Without a passphrase your changes disappear on reload.',
      ),
    ) +
      `<form id="protect-form">${password('secret', t('Parola · En az 12 karakter', 'Passphrase · At least 12 characters'), true)}${password('confirm', t('Parolayı tekrarla', 'Repeat passphrase'), true)}
    <div class="caution">${icon('KeyRound')}${t('Unutulan parola kurtarılamaz. Site verilerini temizlemek günlüğü siler. Ayarlardan şifreli yedek alabilirsin.', 'A lost passphrase cannot be recovered. Clearing site data deletes this journal. Save an encrypted backup in Settings.')}</div>
    <button class="primary">${copy.device}${icon('ShieldCheck')}</button></form>` +
      (first
        ? actions('close', t('Yalnızca bu oturumda kullan', 'Use for this session only'), 'soft')
        : book.sessions.length || book.equipment?.length || book.profile
          ? ''
          : actions('restore', t('Yedekten yükle', 'Restore backup'), 'soft')),
  )
}
function formGroup(title, id, options, active) {
  return (
    '<fieldset><legend>' +
    title +
    '</legend><div class="choices">' +
    options
      .map(
        ([key, value]) =>
          `<label><input type="radio" name="${id}" value="${key}" ${active === key ? 'checked' : ''}><b>${value}</b></label>`,
      )
      .join('') +
    '</div></fieldset>'
  )
}
function plan(manual = false) {
  const scheduled = book.program && !manual
  const p = book.plan
  pop(
    t('Planı düzenle', 'Edit plan'),
    (scheduled
      ? option('setup', 'CalendarRange', t('Haftalık programı düzenle', 'Change weekly schedule'))
      : '') +
      (manual
        ? text(
            t(
              'Kaydettiğinde haftalık takvim kapanır. Kayıtların korunur.',
              'Saving switches off your weekly schedule. Your logs are preserved.',
            ),
          )
        : '') +
      `<form id="plan-form" data-manual="${manual}">
   ${scheduled ? '' : formGroup(t('Antrenman', 'Workout'), 'routine', Object.entries(splits), p.routine)}
   ${formGroup(t('Ekipman', 'Equipment'), 'mode', Object.entries(venues), p.mode)}
   ${formGroup(
     t('Set başına tekrar', 'Reps per set'),
     'goal',
     [8, 10, 12].map((n) => [n, n + ' · ' + goals[n]]),
     p.goal,
   )}
   ${
     scheduled
       ? ''
       : formGroup(
           t('Haftalık hedef (gün)', 'Weekly goal (days)'),
           'days',
           [3, 4, 5, 6].map((n) => [n, n]),
           p.days,
         )
   }
   ${formGroup(
     t('Dinlenme (saniye)', 'Rest (seconds)'),
     'rest',
     [0, 30, 60, 90, 120, 180].map((n) => [n, n || t('Yok', 'Off')]),
     p.rest,
   )}
   ${text(t('Hareket ve tekrar değişiklikleri yeni antrenmanlarda geçerli olur.', 'Exercise and rep changes apply to new workouts.'))}
   <button class="primary">${copy.save}${icon('Check')}</button></form>` +
      (scheduled ? actions('manual', t('Sabit plana geç', 'Switch to a fixed routine'), 'soft') : ''),
  )
}
function calendar() {
  pop(
    t('Tarihe git', 'Go to date'),
    `<form id="date-form"><label class="field" for="date-input">${t('Antrenman günü', 'Training day')}</label>
  <input type="date" id="date-input" value="${day}" min="2000-01-01" max="${dateToday}" required>
  <button class="primary">${t('Günü göster', 'Show day')}${icon('CalendarDays')}</button></form>` +
      actions('today', t('Bugüne dön', 'Return to today'), 'soft'),
  )
}
function confirmChoice(title, body, action, button, danger = false) {
  pop(
    title,
    text(body) +
      actions(action, button, danger ? 'primary danger' : 'primary') +
      actions('close', copy.cancel, 'soft'),
  )
}
async function enableOffline() {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) throw Error('offline')
  const reg = await navigator.serviceWorker.register('/offline.js', {
    scope: activeUrl,
    updateViaCache: 'none',
  })
  if (!reg.active) {
    await new Promise((resolve, reject) => {
      const worker = reg.installing || reg.waiting
      if (!worker) return reject(Error('offline'))
      const timeout = setTimeout(() => reject(Error('offline')), 18000)
      function check() {
        if (worker.state === 'redundant' || worker.state === 'activated') {
          clearTimeout(timeout)
          if (worker.state === 'activated') resolve()
          else reject(Error('offline'))
        }
      }
      worker.addEventListener('statechange', check)
      check()
    })
  }
  offline = true
}
async function disableOffline() {
  const reg = await navigator.serviceWorker.getRegistration(activeUrl)
  if (reg && reg.scope === location.origin + activeUrl) await reg.unregister()
  for (const k of await caches.keys()) if (k.startsWith('ascra-shell-' + lang + '-')) await caches.delete(k)
  offline = false
}
function download(contents, file, type) {
  if (native) return device().shareFile({ contents, file })
  const href = URL.createObjectURL(new Blob([contents], { type }))
  const a = document.createElement('a')
  a.href = href
  a.download = file
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(href), 10000)
}

let revision = 0
const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('ascra-journal-changed') : null
function closeSheet() {
  sheet.close()
  sheet.replaceChildren()
}
function lock() {
  if (!vault) return
  revision++
  credentials = null
  coach.clear()
  book = null
  day = dateToday = today()
  historyFilter = 'all'
  closeSheet()
  $('.toast').textContent = ''
  $('.j-notice').hidden = true
  draw('locked')
}
async function load() {
  const rev = ++revision
  try {
    if (!crypto.subtle || !globalThis.indexedDB) throw Error()
    const existing = await loadVault()
    if (rev !== revision) return
    vault = existing
    persistent = true
  } catch {
    if (rev !== revision) return
    persistent = false
    vault = null
  }
  credentials = null
  if (vault) lock()
  else {
    book = emptyBook()
    initialScreen()
  }
}
if (channel)
  channel.onmessage = () => {
    if (
      !busy &&
      (vault || (!book?.sessions.length && !book?.profile && !book?.program && !book?.equipment?.length))
    ) {
      if (vault) lock()
      load()
    }
  }
async function saveCopy(candidate, keys = credentials) {
  const rev = revision
  if (keys) {
    const encrypted = await seal(candidate, keys)
    if (rev !== revision) return false
    await commit(vault, encrypted)
    if (rev !== revision) return false
    vault = encrypted
    credentials = keys
    channel?.postMessage('change')
  }
  book = candidate
  return true
}
async function update(change, next = screen, reset = false, message = '') {
  const candidate = structuredClone(book)
  const entry = candidate.sessions.find((s) => s.day === day)
  change(entry, candidate)
  if (!(await saveCopy(candidate))) return
  if (sheet.open) closeSheet()
  draw(next, reset)
  if (message) toast(message)
  return true
}
function unlock(unsealed) {
  credentials = unsealed.credentials
  book = unsealed.book
  lastActive = Date.now()
  day = dateToday = today()
  initialScreen()
}
async function execute(fn) {
  if (busy) return
  busy = true
  const rev = revision
  warn('')
  try {
    await fn()
  } catch (error) {
    if (rev === revision) {
      if (error.message === 'conflict') {
        if (vault) lock()
        warn(copy.conflict)
      } else
        warn(
          error.message === 'offline'
            ? t(
                'Çevrimdışı erişim hazırlanamadı. Bağlantıyı ve tarayıcı iznini kontrol et.',
                'Offline access failed. Check the connection and browser permission.',
              )
            : copy.failure,
        )
    }
  } finally {
    busy = false
    lastActive = Date.now()
  }
}

async function submit(form) {
  const rev = revision
  if (native && form.id === 'reminder-form') {
    try {
      await device().setReminder({ time: $('#reminder-time').value, lang })
      closeSheet()
      toast(t('Hatırlatıcı kaydedildi.', 'Reminder saved.'))
    } catch {
      warn(
        t(
          'iPhone ayarlarında bildirim iznini kontrol et.',
          'Check notification permissions in iPhone Settings.',
        ),
      )
    }
    return
  }
  if (form.id === 'unlock-form') {
    let decrypted
    try {
      decrypted = await openBook(vault, $('#unlock').value)
    } catch {
      if (rev === revision) {
        $('#unlock').value = ''
        $('.form-alert').textContent = t(
          'Günlük açılamadı. Parolanı kontrol et.',
          'Unable to unlock. Check your passphrase.',
        )
        $('#unlock').focus()
      }
      return
    }
    if (rev === revision) unlock(decrypted)
  }
  if (form.id === 'protect-form') {
    const pass = $('#secret').value
    if (pass.trim().length < 12) return warn(t('En az 12 karakter kullan.', 'Use at least 12 characters.'))
    if (pass !== $('#confirm').value) return warn(t('Parolalar eşleşmedi.', 'Passphrases do not match.'))
    const keys = await keyFor(pass)
    if (rev !== revision || !sheet.open) return
    if (await saveCopy(book, keys)) {
      closeSheet()
      draw(screen, false)
      toast(t('Günlüğün bu cihazda şifrelendi.', 'Journal encrypted on this device.'))
    }
  }
  if (form.id === 'restore-form') {
    const file = $('#backup-file').files[0]
    if (
      vault ||
      book.sessions.length ||
      book.profile ||
      book.equipment?.length ||
      !file ||
      file.size > maxBytes
    )
      return warn(t('Yedek dosyası uygun değil.', 'Invalid backup file.'))
    let result
    try {
      result = await openBook(JSON.parse(await file.text()), $('#backup-key').value)
    } catch {
      return warn(
        t(
          'Yedek açılamadı. Dosyayı ve parolayı kontrol et.',
          'Cannot open this backup. Check the file and passphrase.',
        ),
      )
    }
    if (rev !== revision || !sheet.open) return
    if (await saveCopy(result.book, result.credentials)) {
      closeSheet()
      unlock(result)
      toast(t('Yedek geri yüklendi.', 'Backup restored.'))
    }
  }
  if (form.id === 'clear-form') {
    if ($('#delete-word').value.trim() !== t('SİL', 'DELETE'))
      return warn(t('Onay için SİL yaz.', 'Type DELETE to confirm.'))
    if (vault) await commit(vault, null)
    channel?.postMessage('change')
    vault = credentials = null
    book = emptyBook()
    closeSheet()
    day = dateToday = today()
    historyFilter = 'all'
    draw('home')
    toast(t('Günlük silindi.', 'Journal deleted.'))
  }
  if (form.id === 'measurement-form' && book) return wellness.saveMeasure(form)
  if (form.id === 'gear-form' && book) return coach.saveGear(form)
  if (form.id === 'review-form') return coach.confirmReview(form)
  if (form.id === 'plan-form') {
    const data = new FormData(form)
    await update(
      (_, b) => {
        if (form.dataset.manual === 'true') b.program = null
        if (b.decisions && (b.plan.goal !== Number(data.get('goal')) || b.plan.mode !== data.get('mode')))
          b.decisions = []
        b.plan = {
          goal: Number(data.get('goal')),
          mode: data.get('mode'),
          routine: data.get('routine') || b.plan.routine,
          days: Number(data.get('days') || b.plan.days),
          rest: Number(data.get('rest')),
        }
      },
      screen,
      false,
      t('Plan güncellendi.', 'Plan updated.'),
    )
  }
  if (form.id === 'date-form') {
    day = $('#date-input').value
    closeSheet()
    draw('home')
  }
}
function showDelete() {
  pop(
    t('Günlüğü sil', 'Delete journal'),
    text(
      t(
        'Bu tarayıcıdaki tüm antrenmanlar ve tercihler kalıcı olarak silinecek. İndirdiğin yedekler kalır.',
        'All workouts and settings in this browser will be permanently deleted. Downloaded backups remain.',
      ),
    ) +
      `<form id="clear-form"><label class="field" for="delete-word">${t('Onaylamak için SİL yaz.', 'Type DELETE to confirm.')}</label><input id="delete-word" autocomplete="off" placeholder="${t('SİL', 'DELETE')}" required>
    <button class="primary danger">${t('Günlüğü kalıcı olarak sil', 'Permanently delete journal')}</button></form>` +
      actions('close', copy.cancel, 'soft'),
  )
}
async function handle(el) {
  const a = el.dataset.act,
    n = Number(el.dataset.n)
  const s = current()
  if (a === 'ui-language') return setLanguage(el.dataset.lang)
  if (a === 'close') {
    closeSheet()
    return
  }
  if (a === 'reveal') {
    const input = $('#' + el.dataset.id)
    const visible = input.type === 'password'
    input.type = visible ? 'text' : 'password'
    el.innerHTML = icon(visible ? 'EyeOff' : 'Eye')
    el.setAttribute(
      'aria-label',
      visible ? t('Parolayı gizle', 'Hide passphrase') : t('Parolayı göster', 'Show passphrase'),
    )
    return
  }
  if (a === 'forgot') {
    pop(
      t('Parola kurtarma', 'Passphrase recovery'),
      text(
        t(
          'Parolanın bir kopyası bizde bulunmaz. Başka bir sekmede açık günlüğün varsa oradan setlerini dışa aktarabilirsin. Verilerini silmek geri alınamaz.',
          'We have no copy of your passphrase. If the journal is open in another tab, export your sets there. Deletion is irreversible.',
        ),
      ) +
        actions('close', t('Tekrar dene', 'Try again'), 'primary') +
        actions('clear', t('Silme seçenekleri', 'Deletion options'), 'soft'),
    )
    return
  }
  if (a === 'clear') return showDelete()
  if (!book) return
  if (await coach.handle(el)) return
  if (await wellness.handle(el.dataset)) return
  if (native && a === 'quick-help') {
    pop(
      t('Yardım ve gizlilik', 'Help and privacy'),
      text(
        t(
          'Bu beta internet olmadan çalışır. Antrenman kayıtlarını saklamak için Cihaza kaydet ile parola oluştur. Parola kurtarılamaz.',
          'This beta works offline. Choose Save on device and create a passphrase to keep your workouts. Lost passphrases cannot be recovered.',
        ),
      ) +
        text(
          t(
            'Ayarlar bölümünde şifreli yedek alabilir veya günlüğü silebilirsin. Yedekler ve CSV dosyaları ayrıca silinir. Telefon değiştirmeden önce yedek al.',
            'Use Settings to back up or delete the journal. Delete exports and backups separately. Back up before switching phones.',
          ),
        ) +
        text(
          t(
            'Sağlık tavsiyesi sunmaz. Ağrı hissedersen dur. TestFlight üzerinden geri bildirim verirken kişisel bilgi ve antrenman verilerini paylaşma.',
            'This is not medical advice. Stop if you feel pain. Keep personal data and logs out of TestFlight feedback.',
          ),
        ) +
        pill('close', t('Anladım', 'Done'), 'Check'),
    )
    return
  }
  if (native && a === 'iphone-account' && document.body.hasAttribute('data-account')) {
    if (!vault && (book.sessions.length || book.profile || book.program || book.equipment?.length))
      return protect()
    location.assign(t('/account-tr.html', '/account-en.html'))
    return
  }
  if (native && a === 'reminder') {
    const notification = await device().reminderStatus()
    pop(
      t('Antrenman hatırlatıcısı', 'Workout reminder'),
      text(
        t(
          'Seçtiğin saatte her gün bu cihazda bir bildirim al. İlk kurulumda iOS izin ister.',
          'Get a daily reminder on this device at your chosen time. iOS asks for permission on first use.',
        ),
      ) +
        '<form id="reminder-form"><label class="field" for="reminder-time">' +
        t('Saat', 'Time') +
        '</label><input type="time" id="reminder-time" required value="' +
        (notification.time || '18:30') +
        '"><button class="primary">' +
        t('Hatırlatıcıyı kaydet', 'Save reminder') +
        '</button></form>' +
        (notification.time
          ? actions('stop-reminder', t('Hatırlatıcıyı kapat', 'Turn off reminder'), 'soft')
          : ''),
    )
    return
  }
  if (native && a === 'stop-reminder') {
    await device().stopReminder()
    closeSheet()
    toast(t('Hatırlatıcı kapatıldı.', 'Reminder off.'))
    return
  }
  if (a === 'manual') return plan(true)
  if (Object.hasOwn(sections, a)) {
    if (a === 'home') day = dateToday = today()
    draw(a)
    return
  }
  if (a === 'today' || a === 'day' || a === 'open') {
    if (sheet.open) closeSheet()
    day = el.dataset.day || today()
    draw(a === 'open' ? (current().done ? 'summary' : 'workout') : 'home', a !== 'day')
    return
  }
  if (a === 'back') return draw(backTo)
  if (a === 'plan') return plan()
  if (a === 'calendar') return calendar()
  if (a === 'protect') {
    if (!vault) protect()
    return
  }
  if (a === 'lock') return lock()
  if (a === 'start') {
    if (s) draw(s.done ? 'summary' : 'workout')
    else if (day <= today()) await update((_, b) => b.sessions.push(makeWorkout(b, day)), 'workout', true)
    return
  }
  if (a === 'add-move' && canAdd()) return coach.openPicker('add')
  if (a === 'swap' && !s.moves[s.focus].sets.some((l) => l.checked)) return coach.openPicker('swap')
  if (a === 'replace' || a === 'append')
    return update((entry, b) => putInWorkout(entry, b, el.dataset.id, a === 'replace'), 'workout', true)
  if (a === 'remove-move' && s.moves.length > 1 && !s.moves[s.focus].sets.some((l) => l.checked)) {
    return update(
      (entry) => {
        entry.moves.splice(entry.focus, 1)
        entry.focus = Math.min(entry.focus, entry.moves.length - 1)
      },
      'workout',
      true,
    )
  }
  if (a === 'focus' || a === 'next') {
    await update((entry) => (entry.focus = a === 'next' ? entry.focus + 1 : n), 'workout', true)
    return
  }
  if (a === 'tick') {
    const checked = s.moves[s.focus].sets[n].checked
    const data = {}
    if (!checked) {
      for (const input of document.querySelectorAll('[data-row="' + n + '"]')) {
        data[input.dataset.key] = readInput(input)
        if (!input.reportValidity()) return
      }
    }
    await update(
      (entry) => {
        const m = entry.moves[entry.focus]
        Object.assign(m.sets[n], data, { checked: !checked })
        if (!checked && entry.mode === 'gym' && data.kg !== undefined)
          for (const l of m.sets.slice(n + 1)) if (!l.checked && l.kg === null) l.kg = data.kg
        entry.until =
          checked || data.minutes !== undefined || !book.plan.rest ? 0 : Date.now() + book.plan.rest * 1000
      },
      screen,
      false,
      checked ? t('Kayıt geri alındı.', 'Set undone.') : t('Set kaydedildi.', 'Set logged.'),
    )
    return
  }
  if (a === 'skip' || a === 'extend') {
    await update(
      (entry) =>
        (entry.until =
          a === 'skip' ? 0 : Math.min(Date.now() + 300000, Math.max(Date.now(), entry.until) + 15000)),
    )
    return
  }
  if (a === 'add' || a === 'drop') {
    await update((entry) => {
      const sets = entry.moves[entry.focus].sets
      if (a === 'add' && sets.length < 8) sets.push({ ...sets.at(-1), checked: false })
      if (a === 'drop' && sets.length > 1 && !sets.at(-1).checked) sets.pop()
    })
    return
  }
  if (a === 'finish' && completedSets(s).length) {
    await update(
      (entry) => {
        entry.done = true
        entry.until = 0
      },
      'summary',
      true,
    )
    return
  }
  if (a === 'reopen') {
    await update(
      (entry, b) => {
        entry.done = false
        forgetSource(b, day)
      },
      'workout',
      true,
    )
    return
  }
  if (a === 'remove')
    return confirmChoice(
      t('Antrenman silinsin mi?', 'Delete workout?'),
      longDate(day) + ' · ' + splits[s.routine] + ' · ' + completedSets(s).length + ' ' + copy.set,
      'confirm-remove',
      copy.delete,
      true,
    )
  if (a === 'confirm-remove') {
    await update(
      (_, b) => {
        b.sessions = b.sessions.filter((item) => item.day !== day)
        forgetSource(b, day)
      },
      'history',
      true,
      t('Antrenman silindi.', 'Workout deleted.'),
    )
    return
  }
  if (a === 'filter') {
    historyFilter = el.dataset.filter
    draw(screen, false)
    return
  }
  if (a === 'metric') {
    span = n
    draw(screen, false)
    return
  }
  if (a === 'backup' && vault)
    return download(JSON.stringify(vault), 'Ascra-' + today() + '.ascra', 'application/octet-stream')
  if (a === 'restore' && !vault && !book.sessions.length && !book.profile && !book.equipment?.length) {
    pop(
      t('Yedekten yükle', 'Restore backup'),
      text(
        t(
          'Bu cihazda şifreli bir günlük oluşturur. Yedek dosyası cihazdan çıkmaz.',
          'Creates an encrypted journal here. The file stays on this device.',
        ),
      ) +
        `<form id="restore-form"><label class="field" for="backup-file">${t('Yedek dosyası', 'Backup file')} (.ascra)</label><input id="backup-file" type="file" accept=".ascra,application/octet-stream" required>
   ${password('backup-key', t('Yedek parolası', 'Backup passphrase'))}<button class="primary">${t('Geri yükle', 'Restore')}</button></form>`,
    )
    return
  }
  if (a === 'csv')
    return confirmChoice(
      t('CSV dosyası indir', 'Download CSV'),
      t(
        'Dosya şifresizdir. İndirdiğin dosyayı açabilen kişiler antrenmanlarını görebilir.',
        'This file is unencrypted. Anyone who can open the download can see your workouts.',
      ),
      'export',
      t('Şifresiz indir', 'Download unencrypted'),
    )
  if (a === 'export') {
    await download(exportCSV(book, lang), 'Ascra-' + today() + '.csv', 'text/csv;charset=utf-8')
    closeSheet()
    return
  }
  if (a === 'lang') return setLanguage(tr ? 'en' : 'tr')
  if (a === 'offline')
    return confirmChoice(
      offline
        ? t('Çevrimdışı kullanımı kapat', 'Disable offline access')
        : t('Çevrimdışı kullan', 'Use offline'),
      offline
        ? t(
            'Bu dilin arayüz dosyaları kaldırılır. Şifreli günlüğün kalır.',
            'Removes cached files for this language. The encrypted journal stays.',
          )
        : t(
            'Bu dildeki günlük ekranları bu tarayıcıya indirilir. Sonra aynı adresi internetsiz açabilirsin. Antrenmanları korumak için ayrıca Cihaza kaydet seçeneğini kullan.',
            'Downloads the journal interface in this language for offline access. To keep your workouts, also select Save on device.',
          ),
      'offline-toggle',
      offline ? t('Kapat', 'Disable') : t('Çevrimdışı aç', 'Enable offline'),
    )
  if (a === 'offline-toggle') {
    try {
      if (offline) await disableOffline()
      else await enableOffline()
    } catch {
      throw Error('offline')
    }
    closeSheet()
    draw(screen, false)
    toast(
      offline
        ? t('Çevrimdışı kullanıma hazır.', 'Ready offline.')
        : t('Çevrimdışı kullanım kapatıldı.', 'Offline access disabled.'),
    )
  }
}
document.addEventListener('submit', (e) => {
  e.preventDefault()
  execute(() => submit(e.target))
})
document.addEventListener('click', (event) => {
  const el = event.target.closest('button[data-act]')
  if (!el || el.disabled) return
  execute(async () => {
    await handle(el)
    if (!el.isConnected && !sheet.open && el.dataset.act !== 'reveal') {
      const next = [...document.querySelectorAll('button[data-act]')].find(
        (v) =>
          v.dataset.act === el.dataset.act &&
          v.dataset.n === el.dataset.n &&
          v.dataset.lang === el.dataset.lang &&
          v.dataset.day === el.dataset.day &&
          v.dataset.filter === el.dataset.filter,
      )
      next?.focus({ preventScroll: true })
    }
  })
})
document.addEventListener('input', (event) => {
  const input = event.target
  if (input.dataset.row && book && !busy) {
    const value = readInput(input)
    if (!input.validity.valid) return
    const s = current()
    s.moves[s.focus].sets[+input.dataset.row][input.dataset.key] = value
  }
})
function checkTimeout() {
  if (
    credentials &&
    !busy &&
    (Date.now() - lastActive >= 600000 || (hiddenAt && Date.now() - hiddenAt >= 60000))
  )
    lock()
}
for (const event of ['pointerdown', 'keydown'])
  document.addEventListener(
    event,
    () => {
      checkTimeout()
      lastActive = Date.now()
    },
    { capture: true },
  )
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hiddenAt = Date.now()
  else {
    checkTimeout()
    hiddenAt = 0
    const next = today()
    if (next !== dateToday && book) {
      if (day === dateToday && screen === 'home') day = next
      dateToday = next
      draw(screen, false)
    }
  }
})
window.addEventListener('beforeunload', (e) => {
  if (
    !vault &&
    (book?.profile ||
      book?.program ||
      book?.equipment?.length ||
      book?.sessions.some((s) => completedSets(s).length))
  ) {
    e.preventDefault()
    e.returnValue = true
  }
})
if (typeof BroadcastChannel === 'function') {
  const accountEvents = new BroadcastChannel('ascra-account')
  accountEvents.onmessage = (e) => {
    if (e.data === 'logout' && vault) lock()
  }
}
window.addEventListener('pagehide', () => {
  if (vault) lock()
})
window.addEventListener('pageshow', (e) => {
  if (e.persisted && vault) load()
})
setInterval(() => {
  checkTimeout()
  tick()
}, 500)
load()
function checkOffline() {
  const url = activeUrl
  if (native) return
  navigator.serviceWorker
    ?.getRegistration(url)
    .then((r) => {
      if (url !== activeUrl) return
      offline = Boolean(r?.active && r.scope === location.origin + activeUrl)
      if (screen === 'settings') draw(screen, false)
    })
    .catch(() => {})
}
checkOffline()
