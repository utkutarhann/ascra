import { illustration, guides } from './exercises.js'
import { machineArt } from './gym-art.js'
import {
  extra,
  extras,
  groups,
  baseGroups,
  tracks,
  personal,
  cleanName,
  escapeText,
  simplified,
  inUse,
  duplicates,
} from './gym.js'
import {
  today,
  shift,
  movements,
  exerciseIds,
  estimatedMinutes,
  gymBook,
  saveProfile,
  profileFor,
  currentWeight,
} from './journal-model.js'
import { defaultDays, routineFor, setCount, activate, proposal, decide } from './training.js'

// The journal owns persistence. Dialog drafts never write to it until confirmation.
export function createCoach({
  signal,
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
  getBook,
  getNames,
  wellness,
  afterSetup,
  setNames,
  canAdd,
  putInWorkout,
  warn,
  current,
  resetDay,
}) {
  const sheet = document.querySelector('#sheet')
  const idx = lang === 'tr' ? 0 : 1
  const trDate = (d) => fmt(d, { weekday: 'short', day: 'numeric', month: 'short' })
  const back = (action) => actions(action, icon('ChevronLeft') + t('Geri', 'Back'), 'link-btn')
  const tab = (a, txt, key, val, active) =>
    actions(a, txt, '', 'data-' + key + '="' + val + '" aria-pressed="' + (active === val) + '"')
  const seconds = (n) => (n ? n + t(' sn', ' s') : t('Yok', 'Off'))
  const levels = { new: t('Yeni başladım', 'New to training'), regular: t('Deneyimliyim', 'Experienced') }
  const restName = t('Dinlenme', 'Rest')
  const example = t('Örnek plan. Ağrı hissedersen dur.', 'Sample plan. Stop if you feel pain.')
  let draft,
    search = '',
    filter = 'all',
    libraryY = 0
  function clear() {
    draft = null
    pick = muscle = ''
    filter = 'all'
    search = ''
    libraryY = 0
  }
  sheet.addEventListener(
    'close',
    () => {
      if (!sheet.open) clear()
    },
    { signal },
  )
  function tile(book) {
    const p = book.program
    return actions(
      p ? 'schedule' : 'setup',
      '<span class="coach-badge">' +
        (p ? icon('CalendarRange') : illustration('press')) +
        '</span><span><strong>' +
        (p ? t('Haftalık programım', 'My weekly plan') : t('Planımı oluştur', 'Build my plan')) +
        '</strong><small>' +
        (p
          ? book.plan.days + t(' gün · ', ' days · ') + levels[p.level]
          : t('Hedefini seç, ilk haftanı gör.', 'Pick a goal and preview your week.')) +
        '</small></span>' +
        icon('ChevronRight'),
      'setup-tile' + (p ? ' planned' : ''),
    )
  }
  function begin(personal = false, registered = false) {
    const book = getBook(),
      p = book.plan,
      start = today()
    const level = book.program?.level || 'new'
    const slots = book.program
      ? Array.from({ length: 7 }, (_, n) => n).filter((i) => routineFor(book.program, shift(start, i)))
      : [...defaultDays[book.sessions.length ? p.days : 3]]
    const profile = profileFor(book)
    const full = personal || !profile.completed
    draft = {
      plan: { ...p },
      program: { level, start, slots },
      adult: profile.completed,
      full,
      registered,
      custom: !!book.program,
      bio: { ...profile, weight: currentWeight(book) },
      originalSlots: slots.join(),
    }
    wizard(full ? -2 : 0)
  }
  function progress(n) {
    return (
      '<div class="stage-bar ' +
      (draft.full ? 'five' : '') +
      '" aria-hidden="true">' +
      (draft.full ? [-2, -1, 0, 1, 2] : [0, 1, 2])
        .map((i) => '<i class="' + (i <= n ? 'lit' : '') + '"></i>')
        .join('') +
      '</div>' +
      label(t('Adım ', 'Step ') + (n + (draft.full ? 3 : 1)) + (draft.full ? ' / 5' : ' / 3'))
    )
  }
  function stage(n, body, act, cta) {
    const title = [
      t('Profilim', 'My profile'),
      t('Günlük hedefim', 'Daily goal'),
      t('Sana uygun plan', 'Your training plan'),
      t('Haftanı düzenle', 'Plan your week'),
      getBook().program ? t('Plan önizlemesi', 'Plan preview') : t('İlk haftan', 'Your first week'),
    ][n + 2]
    pop(
      title,
      '<div class="wizard">' +
        progress(n) +
        body +
        '<div class="wizard-nav">' +
        (n > (draft.full ? -2 : 0) ? back('setup-back') : '') +
        pill(act, cta, n === 2 ? 'Check' : 'ArrowRight') +
        '</div>' +
        (n === -2 ? actions('close', t('Daha sonra', 'Maybe later'), 'soft') : '') +
        '</div>',
    )
    const titleNode = sheet.querySelector('h2')
    titleNode.tabIndex = -1
    titleNode.focus({ preventScroll: true })
  }
  function wizard(n) {
    draft.step = n
    const p = draft.plan,
      v = draft.program
    if (n === -2) stage(n, wellness.bodyForm(draft.bio), 'setup-next', t('Devam et', 'Continue'))
    else if (n === -1)
      stage(n, wellness.targetForm(draft.bio), 'setup-next', t('Antrenmanı seç', 'Choose training'))
    else if (n === 0) {
      stage(
        0,
        '<div class="wizard-art"><strong>' +
          t('Neye odaklanmak istiyorsun?', 'What is your focus?') +
          '</strong>' +
          illustration('goblet') +
          '</div>' +
          '<form id="base-plan">' +
          formGroup(
            t('Hedefin', 'Your goal'),
            'goal',
            [8, 10, 12].map((k) => [k, goals[k]]),
            p.goal,
          ) +
          formGroup(t('Deneyimin', 'Experience'), 'level', Object.entries(levels), v.level) +
          formGroup(
            t('Nerede çalışacaksın?', 'Where will you train?'),
            'mode',
            [
              ['gym', venues.gym],
              ['home', t('Evde · Aletsiz', 'At home · No gear')],
            ],
            p.mode,
          ) +
          '</form>' +
          text(
            t(
              'Ağırlıklar kilogram cinsinden. Kayıt için hesap gerekmez.',
              'Weights are in kilograms. No account required.',
            ),
          ),
        'setup-next',
        t('Günleri seç', 'Choose days'),
      )
    } else if (n === 1) {
      stage(
        1,
        '<h3>' +
          t('Haftada kaç gün?', 'How often?') +
          '</h3>' +
          '<div class="day-presets">' +
          [3, 4, 5, 6].map((i) => tab('frequency', i + t(' gün', ' days'), 'n', i, v.slots.length)).join('') +
          '</div>' +
          text(
            t(
              'Günlere dokunarak takvimini düzenle. Seçimin her hafta tekrarlanır.',
              'Tap dates to adjust your schedule. It repeats every week.',
            ),
          ) +
          '<div class="slot-picker">' +
          Array.from({ length: 7 }, (_, i) => {
            const d = shift(v.start, i)
            return tab(
              'slot',
              '<span>' + fmt(d, { weekday: 'short' }) + '</span><b>' + Number(d.slice(-2)) + '</b>',
              'n',
              i,
              v.slots.includes(i) ? i : null,
            )
          }).join('') +
          '</div><div class="slot-summary" role="status"></div>' +
          '<form id="pace">' +
          formGroup(
            t('Seans başına süre', 'Session length'),
            'size',
            [3, 5, 6].map((n) => [
              n,
              '~' + estimatedMinutes(n, setCount(v, v.start), p.rest) + t(' dk', ' min'),
            ]),
            draft.bio.size,
          ) +
          formGroup(
            t('Set arası dinlenme', 'Rest between sets'),
            'rest',
            [0, 30, 60, 90, 120, 180].map((k) => [k, seconds(k)]),
            p.rest,
          ) +
          '</form>' +
          summaryLine(p, v),
        'setup-next',
        t('Haftayı gör', 'Preview week'),
      )
      slotSummary()
    } else {
      stage(
        2,
        summaryLine(p, v) +
          text(rationale(p, v)) +
          weekList(p, unchanged() ? getBook().program : v, v.start) +
          wellness.energy(draft.bio, draft.bio.weight, true) +
          text(
            getBook().sessions.length
              ? t(
                  'Kayıtların korunur. Program değişirse bekleyen hareket hedefleri sıfırlanır.',
                  'Existing sessions stay intact. Changing your program resets pending targets.',
                )
              : t(
                  'Hareketleri görmek için bir antrenman gününe dokun. Süreler tahminidir.',
                  'Tap a training day to see the exercises. Session lengths are estimates.',
                ),
          ) +
          (draft.bio.age !== null || draft.bio.completed
            ? ''
            : '<label class="adult"><input id="adult" type="checkbox" ' +
              (draft.adult ? 'checked' : '') +
              '>' +
              t('18 yaşında veya daha büyüğüm.', 'I am 18 or older.') +
              '</label>'),
        'activate',
        t('Planı uygula', 'Apply plan'),
      )
      sheet.querySelector('[data-act=activate]').disabled = !isAdult()
    }
  }
  const isAdult = () =>
    draft.bio.completed || draft.bio.age >= 18 || sheet.querySelector('#adult')?.checked === true
  const size = () => draft?.bio.size ?? getBook().profile?.size ?? 5
  function unchanged() {
    const b = getBook()
    return (
      b.program &&
      draft.originalSlots === draft.program.slots.join() &&
      b.program.level === draft.program.level &&
      ['mode', 'goal', 'rest'].every((k) => b.plan[k] === draft.plan[k]) &&
      size() === (b.profile?.size ?? 5)
    )
  }
  function rationale(p, v) {
    const days = v.slots.length
    const split =
      days === 3
        ? t('tüm vücut', 'full-body sessions')
        : days === 5
          ? t('tüm vücut ve üst/alt vücut dönüşümü', 'full-body and upper/lower rotation')
          : t('dönüşümlü üst ve alt vücut', 'alternating upper/lower sessions')
    return (
      days +
      t(' günlük programında ', ' days → ') +
      split +
      t(' var. ', '. ') +
      (v.level === 'new'
        ? t('Başlangıç için hareket başına 2 set.', 'Two sets per move for beginners.')
        : t(
            'Deneyim düzeyine göre hareket başına 3 set.',
            'Three sets per move for your experience level.',
          )) +
      ' ' +
      t('Her seansta ', 'Each session has ') +
      size() +
      t(' hareket var.', ' exercises.')
    )
  }
  function summaryLine(p, v) {
    return (
      '<div class="plan-line">' +
      icon('Dumbbell') +
      '<span><strong>' +
      goals[p.goal] +
      ' · ' +
      venues[p.mode] +
      '</strong><small>' +
      setCount(v, today()) +
      t(' set × ', ' sets × ') +
      p.goal +
      t(' tekrar · ', ' reps · ') +
      size() +
      t(' hareket', ' exercises') +
      '</small></span></div>'
    )
  }
  function saveStep(forward) {
    if (draft.step === -2) return wellness.readBody(draft.bio)
    if (draft.step === -1) return wellness.readTarget(draft.bio, draft.plan, forward)
    const base = sheet.querySelector('#base-plan'),
      pace = sheet.querySelector('#pace')
    if (base) {
      const data = new FormData(base)
      const goal = Number(data.get('goal'))
      if (goal !== draft.plan.goal) draft.plan.rest = { 8: 120, 10: 90, 12: 60 }[goal]
      draft.plan.goal = goal
      draft.plan.mode = data.get('mode')
      const level = data.get('level')
      if (draft.program.level !== level && !draft.custom)
        draft.program.slots = [...defaultDays[level === 'new' ? 3 : 4]]
      draft.program.level = level
    } else if (pace) {
      const data = new FormData(pace)
      draft.plan.rest = Number(data.get('rest'))
      draft.bio.size = Number(data.get('size'))
    } else if (sheet.querySelector('#adult')) draft.adult = sheet.querySelector('#adult').checked
    return true
  }
  function slotSummary() {
    const slots = draft.program.slots
    const count = slots.length
    for (const button of sheet.querySelectorAll('[data-act=frequency]'))
      button.setAttribute('aria-pressed', String(Number(button.dataset.n) === count))
    const consecutive = slots.some((i) => slots.includes((i + 1) % 7))
    const invalid = count < 3 || count > 6
    sheet.querySelector('.slot-summary').textContent = invalid
      ? t('3 ile 6 gün seç.', 'Choose 3 to 6 days.')
      : count +
        t(' antrenman · ', ' workouts · ') +
        (7 - count) +
        t(' dinlenme günü', ' rest days') +
        (count === 3 && consecutive
          ? t(
              '. Tüm vücut antrenmanları arasına dinlenme günü koymayı düşün.',
              '. Consider a rest day between full-body workouts.',
            )
          : '')
    sheet.querySelector('[data-act=setup-next]').disabled = invalid
  }
  function weekList(plan, v, start) {
    return (
      '<div class="week-list">' +
      Array.from({ length: 7 }, (_, i) => {
        const date = shift(start, i),
          routine = routineFor(v, date)
        const sets = setCount(v, date)
        const minutes = estimatedMinutes(size(), sets, plan.rest)
        const existing = getBook().sessions.find((s) => s.day === date)
        const title = existing ? splits[existing.routine] : routine ? splits[routine] : restName
        const info = existing ? t('Kayıtlı', 'Logged') : routine ? '~' + minutes + t(' dk', ' min') : ''
        const row = '<span>' + trDate(date) + '</span><b>' + title + '</b><small>' + info + '</small>'
        if (!routine || existing)
          return '<div class="schedule-row ' + (existing ? '' : 'rest-day') + '">' + row + '</div>'
        const ids = exerciseIds(plan.mode, routine, size(), v.level)
        return (
          '<details><summary class="schedule-row">' +
          row +
          icon('ChevronRight') +
          '</summary><div class="agenda">' +
          ids
            .map(
              (id) =>
                '<div>' +
                name(id) +
                '<small>' +
                sets +
                ' × ' +
                plan.goal +
                ' · ' +
                tag(id) +
                '</small></div>',
            )
            .join('') +
          '</div></details>'
        )
      }).join('') +
      '</div>'
    )
  }
  function schedule() {
    const { plan, program } = getBook()
    pop(
      t('Önümüzdeki 7 gün', 'Next seven days'),
      summaryLine(plan, program) +
        wellness.lightStatus() +
        weekList(plan, program, today()) +
        text(example) +
        pill('setup', t('Programı düzenle', 'Edit schedule'), 'Settings2'),
    )
  }
  const activeGear = () => getBook().equipment || []
  const mine = (id) => personal(getBook(), id)
  const category = (id) => extra(id) || mine(id)
  const picture = (id) => (category(id) ? machineArt(extra(id)?.art || 'personal') : illustration(id))
  const equipmentIndex = () => (getNames() === 'tr' ? 0 : 1)
  const tag = (id) =>
    mine(id) ? escapeText(mine(id).gear) : (extra(id)?.gear[equipmentIndex()] ?? guides[id][equipmentIndex()])
  const focus = (id) => (category(id) ? groups[category(id).group][idx] : guides[id][idx + 2])
  const mode = (id) => movements[id]?.[2] ?? 'gym'
  const labelTrack = (item) => tracks[item.track][idx]
  const personalCount = () =>
    new Set(
      activeGear()
        .filter((x) => !x.archived)
        .map((x) => simplified(x.gear)),
    ).size
  let pick = '',
    muscle = ''
  function listButton(id, detail, origin = 'day') {
    const act = origin === 'swap' ? 'replace' : origin === 'add' ? 'append' : 'guide'
    return actions(
      act,
      picture(id) +
        '<span><strong>' +
        name(id) +
        '</strong><small>' +
        tag(id) +
        (origin !== 'day' && category(id) ? ' · ' + focus(id) : '') +
        '</small></span><small>' +
        detail +
        '</small>' +
        icon(act === 'append' ? 'Plus' : 'ChevronRight'),
      'exercise-row',
      'data-id="' + id + '" data-from="' + origin + '"',
    )
  }
  function matches(id) {
    const m = mine(id),
      x = extra(id),
      group = m?.group || x?.group || baseGroups[id]
    if (pick && (mode(id) !== pickerMode() || current()?.moves.some((item) => item.id === id))) return false
    if (filter === 'archive' ? !m?.archived : m?.archived) return false
    if (filter === 'mine' && !m) return false
    if ((filter === 'gym' || filter === 'home') && mode(id) !== filter) return false
    if (muscle && group !== muscle) return false
    const terms = m
      ? [m.name, m.gear]
      : x
        ? [...x.names, ...x.gear]
        : [...movements[id].slice(0, 2), ...guides[id].slice(0, 4)]
    const keywords = simplified([...terms, ...groups[group]].join(' '))
    return simplified(search)
      .split(' ')
      .every((word) => keywords.includes(word))
  }
  const pickerMode = () => current()?.mode || getBook().plan.mode
  function results() {
    const ids = [...activeGear().map((x) => x.id), ...Object.keys(movements), ...Object.keys(extras)].filter(
      matches,
    )
    const empty = filter === 'mine' && !activeGear().some((item) => !item.archived)
    sheet.querySelector('.catalog-count').textContent = ids.length
      ? ids.length + t(' hareket', ' exercises')
      : empty
        ? t('Henüz alet eklemedin.', 'Your gym is empty.')
        : t('Hareket bulunamadı.', 'No matching exercises.')
    const list = sheet.querySelector('.catalog-items')
    list.scrollTop = 0
    list.innerHTML =
      ids.map((id) => listButton(id, '', pick || 'catalog')).join('') ||
      '<div class="empty-gym">' +
        machineArt('personal') +
        text(
          empty
            ? t(
                'Salonundaki aleti adıyla kaydet. Aynı alete birden fazla hareket ekleyebilirsin.',
                'Save any equipment by name. Add more than one exercise per machine.',
              )
            : t('Aramayı veya filtreleri değiştir.', 'Try a different search or filter.'),
        ) +
        '</div>'
  }
  function catalog(fromId) {
    const homeOnly = pick && pickerMode() === 'home'
    const tabs = pick
      ? { all: t('Tümü', 'All'), ...(!homeOnly ? { mine: t('Aletlerim', 'My gym') } : {}) }
      : {
          all: t('Tümü', 'All'),
          gym: t('Salon', 'Gym'),
          home: t('Ev', 'Home'),
          mine: t('Aletlerim', 'My gym'),
        }
    const archive = !pick && activeGear().some((x) => x.archived)
    pop(
      pick === 'swap'
        ? t('Hareketi değiştir', 'Swap exercise')
        : pick === 'add'
          ? t('Hareket ekle', 'Add exercise')
          : t('Hareket rehberi', 'Exercise library'),
      '<div class="gym-search">' +
        icon('Search') +
        '<input id="find-exercise" type="search" placeholder="' +
        t('Hareket, kas veya alet ara', 'Exercise, muscle or machine') +
        '" aria-label="' +
        t('Hareket, kas veya alet ara', 'Exercise, muscle or machine') +
        '" autocomplete="off" maxlength="60"></div>' +
        (homeOnly
          ? ''
          : '<div class="filters-j catalog-filters">' +
            Object.entries(tabs)
              .map(([id, title]) => tab('catalog-filter', title, 'filter', id, filter))
              .join('') +
            '</div>') +
        '<div class="gym-tools"><select id="gym-group" aria-label="' +
        t('Kas grubu', 'Muscle group') +
        '"><option value="">' +
        t('Tüm bölgeler', 'All groups') +
        '</option>' +
        groupOptions(muscle) +
        '</select>' +
        (homeOnly ? '' : actions('new-gear', icon('Plus') + t('Alet ekle', 'New gear'), 'new-gear')) +
        '</div>' +
        '<div class="gym-meta"><div role="status" class="catalog-count"></div>' +
        '<div class="name-toggle" role="group" aria-label="' +
        t('Alet isimleri', 'Equipment names') +
        '">' +
        ['tr', 'en']
          .map((code) =>
            actions(
              'name-lang',
              code === 'tr' ? 'TR' : 'ENG',
              '',
              'data-lang="' +
                code +
                '" aria-label="' +
                (code === 'tr' ? 'TR' : 'ENG') +
                ' · ' +
                t('Alet isimleri', 'Equipment names') +
                '" aria-pressed="' +
                (code === getNames()) +
                '"',
            ),
          )
          .join('') +
        '</div>' +
        (archive
          ? actions(
              'toggle-archive',
              filter === 'archive' ? t('Aletlerime dön', 'My gym') : t('Arşiv', 'Archive'),
              'link-btn',
            )
          : '') +
        '</div><div class="catalog-items"></div>',
    )
    sheet.querySelector('#find-exercise').value = search
    sheet.querySelector('#gym-group').onchange = (e) => {
      muscle = e.target.value
      results()
    }
    results()
    if (fromId) {
      sheet.querySelector('.catalog-items').scrollTop = libraryY
      sheet.querySelector('[data-id="' + fromId + '"]')?.focus({ preventScroll: true })
    }
  }
  function openPicker(action) {
    clear()
    pick = action
    catalog()
  }
  function groupOptions(group) {
    return Object.entries(groups)
      .map(
        ([value, n]) =>
          '<option value="' + value + '" ' + (value === group ? 'selected' : '') + '>' + n[idx] + '</option>',
      )
      .join('')
  }
  const idAttr = (id) => 'data-id="' + id + '"'
  function gymGuide(id, from) {
    const item = category(id),
      user = mine(id),
      archived = user?.archived
    const main =
      '<div class="gear-hero">' +
      picture(id) +
      '<div>' +
      label(focus(id)) +
      '<strong>' +
      tag(id) +
      '</strong><small>' +
      labelTrack(item) +
      '</small></div></div>'
    const cue = user
      ? item.note
        ? text(escapeText(item.note))
        : text(
            t(
              'Kendi eklediğin hareket. Ayarları not etmek için düzenle.',
              'Your exercise. Edit it to note the machine settings.',
            ),
          )
      : text(item.cue[idx]) +
        text(
          t(
            'Aletin talimatlarını izle. Ağrı hissedersen dur.',
            'Follow the machine instructions. Stop if you feel pain.',
          ),
        )
    const tools = archived
      ? pill('restore-gear', t('Arşivden çıkar', 'Restore'), 'RotateCcw', idAttr(id))
      : user
        ? actions('edit-gear', icon('Pencil') + t('Düzenle', 'Edit'), 'soft', idAttr(id)) +
          actions(
            'clone-gear',
            icon('Plus') + t('Aynı alete hareket ekle', 'Add exercise on this machine'),
            'soft',
            idAttr(id),
          ) +
          actions(
            'retire-gear',
            inUse(getBook(), id) ? t('Arşivle', 'Archive') : t('Sil', 'Delete'),
            'link-btn gear-delete',
            idAttr(id),
          )
        : actions('copy-gear', icon('Plus') + t('Aletlerime ekle', 'Save to my gym'), 'soft', idAttr(id))
    const canAppend =
      from === 'catalog' &&
      !archived &&
      canAdd() &&
      pickerMode() === 'gym' &&
      !current()?.moves.some((m) => m.id === id)
    pop(
      name(id),
      '<div class="form-guide gear-detail">' +
        main +
        cue +
        (canAppend ? pill('append', t('Antrenmana ekle', 'Add to workout'), 'Plus', idAttr(id)) : '') +
        (from === 'catalog'
          ? tools +
            actions(
              'catalog-return',
              icon('ArrowLeft') + t('Rehbere dön', 'Back to library'),
              'soft',
              idAttr(id),
            )
          : pill('close', t('Kapat', 'Close'), 'Check')) +
        '</div>',
    )
  }
  function editor(id, copy = false) {
    const source = category(id),
      edit = mine(id) && !copy,
      locked = edit && inUse(getBook(), id)
    const gear = source ? (mine(id)?.gear ?? extra(id).gear[idx]) : ''
    const title = edit ? mine(id).name : extra(id)?.names[idx] || ''
    const options = [...new Set(activeGear().map((x) => x.gear))]
    const selected = source?.track || 'load'
    const types = Object.entries(tracks)
      .map(
        ([key, n]) =>
          '<option value="' + key + '" ' + (key === selected ? 'selected' : '') + '>' + n[idx] + '</option>',
      )
      .join('')
    const input = (key, caption, placeholder, value, max, required = '') =>
      '<label class="field" for="gear-' +
      key +
      '">' +
      caption +
      '</label><input id="gear-' +
      key +
      '" name="' +
      key +
      '" type="text" autocomplete="off" maxlength="' +
      max +
      '" placeholder="' +
      placeholder +
      '" value="' +
      escapeText(value) +
      '" ' +
      required +
      '>'
    pop(
      edit
        ? t('Aleti düzenle', 'Edit equipment')
        : copy
          ? t('Hareket ekle', 'New exercise')
          : t('Alet ekle', 'New equipment'),
      '<form id="gear-form" data-id="' +
        (edit ? id : '') +
        '">' +
        input(
          'gear',
          t('Alet adı', 'Equipment name'),
          t('Ör. Technogym • İstasyon 4', 'e.g. Cable station 4'),
          gear,
          60,
          'required list="gear-options"',
        ) +
        '<datalist id="gear-options">' +
        options.map((x) => '<option value="' + escapeText(x) + '"></option>').join('') +
        '</datalist>' +
        input(
          'name',
          t('Hareket adı (isteğe bağlı)', 'Exercise name (optional)'),
          t('Boşsa alet adı kullanılır', 'Defaults to equipment name'),
          title,
          64,
        ) +
        '<label class="field" for="gear-group">' +
        t('Bölge', 'Group') +
        '</label><select id="gear-group" name="group">' +
        groupOptions(source?.group || muscle || 'full') +
        '</select>' +
        '<label class="field" for="gear-track">' +
        t('Kayıt biçimi', 'Tracking') +
        '</label><select id="gear-track" name="track" ' +
        (locked ? 'disabled' : '') +
        '>' +
        types +
        '</select>' +
        (locked
          ? text(
              t(
                'Geçmiş kayıtlar bu adı kullanır. Kayıt biçimi sabittir.',
                'Previous entries use this name. Tracking type is locked.',
              ),
            )
          : '') +
        input(
          'note',
          t('Not (isteğe bağlı)', 'Note (optional)'),
          t('Koltuk, makara, tutuş…', 'Seat, pulley, grip…'),
          edit ? mine(id).note : '',
          180,
        ) +
        text(
          t(
            'Günlüğünde saklanır. Geçici moddaysan yenilemeden önce Cihaza kaydet.',
            'Saved in your journal. In temporary mode, choose Save on device before reloading.',
          ),
        ) +
        '<button type="submit" class="primary">' +
        icon('Check') +
        (pick === 'swap'
          ? t('Kaydet ve değiştir', 'Save and swap')
          : pick
            ? t('Kaydet ve ekle', 'Save and add')
            : t('Kaydet', 'Save')) +
        '</button>' +
        actions('gear-cancel', t('Vazgeç', 'Cancel'), 'soft') +
        '</form>',
    )
    if (!locked)
      sheet.querySelector('#gear-group').onchange = (e) => {
        if (e.target.value === 'cardio') sheet.querySelector('#gear-track').value = 'time'
      }
  }
  async function saveGear(form) {
    const data = new FormData(form),
      id = form.dataset.id
    const old = mine(id)
    const gear = data.get('gear').trim(),
      title = data.get('name').trim() || gear
    const note = data.get('note').trim()
    if (!gear || !cleanName(gear, 60) || !cleanName(title, 64) || !cleanName(note, 180))
      return warn(t('Alet adını ve alanları kontrol et.', 'Check your equipment name and fields.'))
    const item = {
      id: id || 'mine_' + crypto.randomUUID().replaceAll('-', ''),
      name: title,
      gear,
      note,
      group: data.get('group'),
      track: data.get('track') ?? old?.track,
      archived: false,
    }
    const duplicate = activeGear().find((x) => duplicates(x, item))
    if (duplicate)
      return warn(
        duplicate.archived
          ? t('Bu hareket arşivde. Önce arşivden çıkar.', 'Restore this exercise from the archive first.')
          : t(
              'Bu alet ve hareket zaten kayıtlı. Başka bir hareket adı yaz.',
              'This combination already exists. Use a different exercise name.',
            ),
      )
    if (!id && activeGear().length >= 2000)
      return warn(t('Kayıt sınırına ulaştın.', 'Storage limit reached.'))
    const action = pick
    const saved = await update(
      (s, b) => {
        gymBook(b)
        if (id) Object.assign(personal(b, id), item)
        else b.equipment.push(item)
        if (action) putInWorkout(s, b, item.id, action === 'swap')
      },
      action ? 'workout' : undefined,
      !!action,
    )
    if (saved && !action) {
      clear()
      filter = 'mine'
      catalog(item.id)
    }
  }
  async function retire(id, restore) {
    const used = inUse(getBook(), id)
    if (
      await update((s, b) => {
        if (restore || used) personal(b, id).archived = !restore
        else b.equipment = b.equipment.filter((x) => x.id !== id)
      })
    ) {
      clear()
      filter = 'mine'
      catalog()
    }
  }
  function guide(id, from) {
    if (from === 'catalog') libraryY = sheet.querySelector('.catalog-items').scrollTop
    if (category(id)) return gymGuide(id, from)
    const item = guides[id]
    const parts = [t('Başlangıç', 'Start'), t('Hareket', 'Movement')]
    pop(
      name(id),
      '<div class="form-guide">' +
        label(tag(id) + ' · ' + focus(id)) +
        '<div class="frames">' +
        parts
          .map((part, i) => '<div>' + illustration(id, Boolean(i)) + '<b>' + part + '</b></div>')
          .join('') +
        '</div>' +
        parts
          .map((part, i) => '<p><b>' + (i + 1) + '</b><span>' + item[idx + 4 + 2 * i] + '</span></p>')
          .join('') +
        text(
          t(
            'Yavaş ve kontrollü çalış. Ağrı hissedersen dur.',
            'Move slowly and with control. Stop if you feel pain.',
          ),
        ) +
        '</div>' +
        (from === 'catalog' &&
        canAdd() &&
        pickerMode() === mode(id) &&
        !current()?.moves.some((m) => m.id === id)
          ? pill('append', t('Antrenmana ekle', 'Add to workout'), 'Plus', idAttr(id))
          : '') +
        (from === 'catalog'
          ? pill('catalog-return', t('Rehbere dön', 'Back to library'), 'ArrowLeft', 'data-id="' + id + '"')
          : pill('close', t('Anladım', 'Got it'), 'Check')),
    )
    const title = sheet.querySelector('h2')
    title.tabIndex = -1
    title.focus({ preventScroll: true })
  }
  function inSession(id) {
    return actions(
      'guide',
      picture(id) +
        '<span>' +
        icon('BookOpen') +
        (category(id) ? t('Bilgi', 'Info') : t('Teknik', 'Guide')) +
        '</span>',
      'technique',
      'data-id="' +
        id +
        '" data-from="workout" aria-label="' +
        name(id) +
        ' · ' +
        (category(id) ? t('Bilgi', 'Info') : t('Teknik', 'Guide')) +
        '"',
    )
  }
  function reasons(info) {
    return {
      incomplete: t(
        'Hedef için tüm setleri aynı yükle tamamla. En az iki set gerekli.',
        'For a target, finish all sets at the same load, with at least two sets.',
      ),
      repeat: t(
        'Karşılaştırma için aynı hedefi bir antrenman daha koru.',
        'Keep this target for one more session for comparison.',
      ),
      rep: t(
        'İki antrenmanda da hedefi tutturdun. Set başına bir tekrar eklemeyi deneyebilirsin.',
        'You met the target twice. Try one more rep per set.',
      ),
      load: t(
        'Son iki antrenmanda tüm setlerde hedefe ulaştın. Formun rahatsa küçük bir artış deneyebilirsin.',
        'You reached the target in every set twice. Try a small increase if your form feels comfortable.',
      ),
      steady: t(
        'Bu kez aynı yükte çalışıp tekrarlarını takip edebilirsin.',
        'Keep the same load and track your reps.',
      ),
      ease: t(
        'İki antrenmanda tüm setler hedefin altında kaldı. Daha hafif bir yük deneyebilirsin.',
        'All sets were below target twice. Try a lighter load.',
      ),
      easeReps: t(
        'İki antrenmanda hedefin altında kaldın. Daha az tekrarla çalışmayı deneyebilirsin.',
        'You were below target twice. Try fewer reps per set.',
      ),
    }[info.reason]
  }
  const value = (s, d) => (s.mode === 'gym' ? num(d.kg) + ' kg × ' : '') + d.reps + t(' tekrar', ' reps')
  function recommendations(s) {
    const book = getBook()
    const rows = s.moves
      .map(({ id }) => {
        const info = proposal(book, s, id, today())
        if (!info) return ''
        const d = book.decisions?.find((x) => x.id === id && x.day === s.day)
        if (info.kg === undefined)
          return '<div class="no-target"><strong>' + name(id) + '</strong>' + text(reasons(info)) + '</div>'
        return actions(
          'review',
          '<span><strong>' +
            name(id) +
            '</strong><small>' +
            (d && !d.accepted ? t('Atlandı', 'Skipped') : value(s, d ?? info)) +
            '</small></span>' +
            (d?.accepted ? icon('CircleCheck') : icon('ChevronRight')),
          'review-row',
          'data-id="' + id + '"',
        )
      })
      .join('')
    return rows
      ? card(
          head(t('Sonraki antrenman', 'Next workout'), icon('TrendingUp')) +
            text(
              t(
                'Hedefler cihazında hesaplanır. Her birini onaylayabilir, azaltabilir veya atlayabilirsin.',
                'Targets are calculated on your device. Accept, reduce or skip each one.',
              ),
            ) +
            rows,
          'proposals',
        )
      : ''
  }
  function review(id) {
    const s = current(),
      book = getBook(),
      info = proposal(book, s, id, today())
    if (!info || info.kg === undefined) return
    const decision = book.decisions?.find((x) => x.id === id && x.day === s.day && x.accepted)
    const selected = decision || info
    const weights = s.mode === 'gym'
    const kg = weights
      ? '<label>kg<input name="kg" type="text" value="' +
        num(selected.kg) +
        '" inputmode="decimal" maxlength="6" autocomplete="off" required></label>'
      : ''
    pop(
      t('Hedefi gözden geçir', 'Review target'),
      '<div class="review-hero">' +
        illustration(id) +
        '<div>' +
        label(name(id)) +
        '<b>' +
        value(s, info) +
        '</b></div></div>' +
        text(reasons(info)) +
        '<details class="rule-note"><summary>' +
        t('Nasıl hesaplandı?', 'How was this calculated?') +
        '</summary>' +
        text(
          t(
            'Aynı hedef ve yükle yaptığın son iki antrenmanda tüm setlere bakılır. Ağırlık artışı %2,5 ve 2,5 kg sınırlarından küçük olanını aşmaz. Ekipmansız harekette bir tekrar eklenebilir. İki kez hedefin altında kalırsan daha hafif bir seçenek görebilirsin. Ağrı hissedersen dur.',
            'The last two comparable workouts are checked for full sets. Increases are capped at the lower of 2.5% and 2.5 kg, or one rep for bodyweight. Two sessions below target may prompt a lighter option. Stop if you feel pain.',
          ),
        ) +
        '</details>' +
        '<form id="review-form" data-id="' +
        id +
        '"><div class="target-fields">' +
        kg +
        '<label>' +
        t('Tekrar', 'Reps') +
        '<input name="reps" type="number" min="1" max="' +
        info.reps +
        '" inputmode="numeric" value="' +
        selected.reps +
        '" required></label></div>' +
        text(
          t(
            'Değerleri azaltabilirsin. Hedef, bu antrenmandan sonraki 21 gün içinde aynı hareketi içeren ilk yeni antrenman için geçerli.',
            'Reduce the values if needed. This target applies to the next new workout with this exercise within 21 days of this session.',
          ),
        ) +
        '<button class="primary">' +
        t('Hedefi onayla', 'Accept target') +
        icon('Check') +
        '</button></form>' +
        actions('skip-target', t('Bu hedefi atla', 'Skip target'), 'soft', 'data-id="' + id + '"'),
    )
  }
  async function confirmReview(form) {
    const data = new FormData(form)
    const id = form.dataset.id
    const limit = proposal(getBook(), current(), id, today())
    const raw = String(data.get('kg') || '0')
      .trim()
      .replace(',', '.')
    const kg = Number(raw),
      reps = Number(data.get('reps'))
    if (!/^\d{1,3}(?:\.\d{1,2})?$/.test(raw) || kg > limit.kg || !Number.isInteger(kg * 4)) {
      const el = form.elements.kg
      el.setCustomValidity(
        t('0,25 kg adımlarla en fazla ', 'Use 0.25 kg steps up to ') + num(limit.kg) + ' kg.',
      )
      el.reportValidity()
      return
    }
    await update(
      (s, b) => decide(b, s, id, { kg, reps }, today()),
      'summary',
      false,
      t('Hedef onaylandı.', 'Target accepted.'),
    )
  }
  sheet.addEventListener(
    'input',
    ({ target: el }) => {
      if (el.id.startsWith('bio-')) warn('')
      if (el.form?.id === 'objective') wellness.refreshEstimate(draft.bio)
      if (el.id === 'find-exercise') {
        search = el.value
        results()
      }
      if ((el.name === 'rest' || el.name === 'size') && el.form?.id === 'pace') {
        saveStep(true)
        const sets = setCount(draft.program, draft.program.start)
        for (const radio of sheet.querySelectorAll('[name=size]'))
          radio.nextElementSibling.textContent =
            '~' + estimatedMinutes(Number(radio.value), sets, draft.plan.rest) + t(' dk', ' min')
        sheet.querySelector('.plan-line').outerHTML = summaryLine(draft.plan, draft.program)
      }
      if (el.id === 'adult') sheet.querySelector('[data-act=activate]').disabled = !el.checked
      if (el.name === 'kg') el.setCustomValidity('')
    },
    { signal },
  )
  async function handle(el) {
    const { act, id, from } = el.dataset
    switch (act) {
      case 'profile':
      case 'setup':
        begin(act === 'profile')
        break
      case 'setup-next':
      case 'setup-back':
        if (!saveStep(act === 'setup-next')) break
        wizard(draft.step + (act === 'setup-next' ? 1 : -1))
        break
      case 'frequency': {
        draft.program.slots = [...defaultDays[Number(el.dataset.n)]]
        draft.custom = true
        for (const d of sheet.querySelectorAll('[data-act=slot]'))
          d.setAttribute('aria-pressed', String(draft.program.slots.includes(Number(d.dataset.n))))
        slotSummary()
        break
      }
      case 'slot': {
        const n = Number(el.dataset.n),
          slots = draft.program.slots
        draft.custom = true
        if (slots.includes(n)) slots.splice(slots.indexOf(n), 1)
        else {
          slots.push(n)
          slots.sort((a, b) => a - b)
        }
        el.setAttribute('aria-pressed', String(slots.includes(n)))
        slotSummary()
        break
      }
      case 'activate': {
        if (!isAdult() || draft.program.slots.length < 3 || draft.program.slots.length > 6) break
        const { plan, program, bio, registered } = draft
        const keep = unchanged()
        resetDay()
        const applied = await update(
          (_, b) => {
            if (!keep) activate(b, plan, program)
            saveProfile(b, bio, today())
          },
          'home',
          true,
          t('Haftalık planın hazır.', 'Weekly plan applied.'),
        )
        if (applied) clear()
        if (applied && registered) afterSetup()
        break
      }
      case 'schedule':
        schedule()
        break
      case 'name-lang': {
        const list = sheet.querySelector('.catalog-items')
        const y = list.scrollTop
        setNames(el.dataset.lang)
        for (const button of sheet.querySelectorAll('[data-act=name-lang]'))
          button.setAttribute('aria-pressed', String(el === button))
        results()
        list.scrollTop = y
        break
      }
      case 'my-gym':
        clear()
        filter = 'mine'
        catalog()
        break
      case 'new-gear':
        editor()
        break
      case 'edit-gear':
        editor(id)
        break
      case 'clone-gear':
      case 'copy-gear':
        editor(id, true)
        break
      case 'gear-cancel':
        catalog()
        break
      case 'toggle-archive':
        filter = filter === 'archive' ? 'mine' : 'archive'
        muscle = search = ''
        catalog()
        break
      case 'retire-gear': {
        const used = inUse(getBook(), id)
        pop(
          used
            ? t('Hareket arşivlensin mi?', 'Archive exercise?')
            : t('Hareket silinsin mi?', 'Delete exercise?'),
          text(
            name(id) +
              ' · ' +
              (used
                ? t(
                    'Eski kayıtların korunur. Arşivden geri alabilirsin.',
                    'Your previous logs stay intact. You can restore this exercise.',
                  )
                : t('Bu işlem geri alınamaz.', 'This cannot be undone.')),
          ) +
            pill('confirm-retire', used ? t('Arşivle', 'Archive') : t('Sil', 'Delete'), 'Check', idAttr(id)) +
            actions('gear-cancel', t('Vazgeç', 'Cancel'), 'soft'),
        )
        break
      }
      case 'confirm-retire':
        await retire(id, false)
        break
      case 'restore-gear':
        await retire(id, true)
        break
      case 'library':
        clear()
        catalog()
        break
      case 'catalog-return':
        catalog(id)
        break
      case 'catalog-filter':
        filter = el.dataset.filter
        for (const node of sheet.querySelectorAll('[data-act=catalog-filter]'))
          node.setAttribute('aria-pressed', String(node === el))
        results()
        break
      case 'guide':
        guide(id, from)
        break
      case 'review':
        review(id)
        break
      case 'skip-target':
        await update(
          (s, b) => decide(b, s, id, null, today()),
          'summary',
          false,
          t('Hedef atlandı.', 'Target skipped.'),
        )
        break
      default:
        return false
    }
    return true
  }
  return {
    tile,
    begin,
    handle,
    confirmReview,
    clear,
    saveGear,
    openPicker,
    personalCount,
    listButton,
    inSession,
    recommendations,
  }
}
