import { illustration, guides } from './exercises.js'
import { today, shift, movements, routines } from './journal-model.js'
import { defaultDays, routineFor, setCount, activate, proposal, decide } from './training.js'

// The journal owns persistence. Dialog drafts never write to it until confirmation.
export function createCoach({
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
  current,
  resetDay,
}) {
  const sheet = document.querySelector('#sheet')
  const idx = lang === 'tr' ? 0 : 1
  const tag = (id) => guides[id][idx]
  const focus = (id) => guides[id][idx + 2]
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
    filter = 'all'
    search = ''
    libraryY = 0
  }
  sheet.addEventListener('close', () => {
    if (!sheet.open) clear()
  })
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
  function begin() {
    const book = getBook(),
      p = book.plan,
      start = today()
    const level = book.program?.level || 'new'
    const slots = book.program
      ? Array.from({ length: 7 }, (_, n) => n).filter((i) => routineFor(book.program, shift(start, i)))
      : [...defaultDays[book.sessions.length ? p.days : 3]]
    draft = { plan: { ...p }, program: { level, start, slots }, adult: false }
    wizard(0)
  }
  function progress(n) {
    return (
      '<div class="stage-bar" aria-hidden="true">' +
      [0, 1, 2].map((i) => '<i class="' + (i <= n ? 'lit' : '') + '"></i>').join('') +
      '</div>' +
      label(t('Adım ', 'Step ') + (n + 1) + ' / 3')
    )
  }
  function stage(n, body, act, cta) {
    const title = [
      t('Sana uygun plan', 'Your training plan'),
      t('Haftanı düzenle', 'Plan your week'),
      t('İlk haftan', 'Your first week'),
    ][n]
    pop(
      title,
      '<div class="wizard">' +
        progress(n) +
        body +
        '<div class="wizard-nav">' +
        (n ? back('setup-back') : '') +
        pill(act, cta, n === 2 ? 'Check' : 'ArrowRight') +
        '</div></div>',
    )
    const titleNode = sheet.querySelector('h2')
    titleNode.tabIndex = -1
    titleNode.focus({ preventScroll: true })
  }
  function wizard(n) {
    draft.step = n
    const p = draft.plan,
      v = draft.program
    if (n === 0) {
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
          formGroup(t('Ekipman', 'Equipment'), 'mode', Object.entries(venues), p.mode) +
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
          t('Hangi günler uygunsun?', 'Which days work for you?') +
          '</h3>' +
          text(
            t(
              'Önümüzdeki 7 günden 3 ile 6 gün seç. Bu düzen her hafta tekrarlanır.',
              'Choose 3 to 6 days in the next 7. This pattern repeats weekly.',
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
          weekList(p, v, v.start) +
          text(
            getBook().sessions.length
              ? t(
                  'Mevcut antrenmanların korunur. Bekleyen hareket hedefleri sıfırlanır.',
                  'Existing workouts are preserved. Pending exercise targets will reset.',
                )
              : t(
                  'Hareketleri görmek için bir antrenman gününe dokun. Süreler tahminidir.',
                  'Tap a training day to see the exercises. Session lengths are estimates.',
                ),
          ) +
          '<label class="adult"><input id="adult" type="checkbox" ' +
          (draft.adult ? 'checked' : '') +
          '>' +
          t('18 yaşında veya daha büyüğüm.', 'I am 18 or older.') +
          '</label>',
        'activate',
        t('Planı uygula', 'Apply plan'),
      )
      sheet.querySelector('[data-act=activate]').disabled = !draft.adult
    }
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
      setCount(v, v.start) +
      t(' set × ', ' sets × ') +
      p.goal +
      t(' tekrar · 5 hareket', ' reps · 5 exercises') +
      '</small></span></div>'
    )
  }
  function saveStep() {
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
    } else if (pace) draft.plan.rest = Number(new FormData(pace).get('rest'))
    else draft.adult = sheet.querySelector('#adult').checked
  }
  function slotSummary() {
    const slots = draft.program.slots
    const count = slots.length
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
    const sets = setCount(v, start)
    const minutes = Math.round((300 + 5 * sets * 40 + 5 * (sets - 1) * plan.rest + 4 * 60) / 60)
    return (
      '<div class="week-list">' +
      Array.from({ length: 7 }, (_, i) => {
        const date = shift(start, i),
          routine = routineFor(v, date)
        const existing = getBook().sessions.find((s) => s.day === date)
        const title = existing ? splits[existing.routine] : routine ? splits[routine] : restName
        const info = existing ? t('Kayıtlı', 'Logged') : routine ? '~' + minutes + t(' dk', ' min') : ''
        const row = '<span>' + trDate(date) + '</span><b>' + title + '</b><small>' + info + '</small>'
        if (!routine || existing)
          return '<div class="schedule-row ' + (existing ? '' : 'rest-day') + '">' + row + '</div>'
        const ids = routines[plan.mode][routine]
        return (
          '<details><summary class="schedule-row">' +
          row +
          icon('ChevronRight') +
          '</summary><div class="agenda">' +
          ids.map((id) => '<div>' + name(id) + '<small>' + tag(id) + '</small></div>').join('') +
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
        weekList(plan, program, today()) +
        text(example) +
        pill('setup', t('Programı düzenle', 'Edit schedule'), 'Settings2'),
    )
  }
  function listButton(id, detail, origin = 'day') {
    return actions(
      origin === 'swap' ? 'replace' : 'guide',
      illustration(id) +
        '<span><strong>' +
        name(id) +
        '</strong><small>' +
        tag(id) +
        '</small></span><small>' +
        detail +
        '</small>' +
        icon('ChevronRight'),
      'exercise-row',
      'data-id="' + id + '" data-from="' + origin + '"',
    )
  }
  function normalize(value) {
    return value
      .toLocaleLowerCase(lang === 'tr' ? 'tr-TR' : 'en-US')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replaceAll('ı', 'i')
      .trim()
  }
  function results() {
    const ids = Object.keys(movements).filter(
      (id) =>
        (filter === 'all' || movements[id][2] === filter) &&
        normalize(name(id) + ' ' + tag(id) + ' ' + focus(id)).includes(normalize(search)),
    )
    sheet.querySelector('.catalog-count').textContent = ids.length
      ? ids.length + t(' hareket', ' exercises')
      : t('Hareket bulunamadı.', 'No matching exercises.')
    sheet.querySelector('.catalog-items').scrollTop = 0
    sheet.querySelector('.catalog-items').innerHTML = ids.map((id) => listButton(id, '', 'catalog')).join('')
  }
  function catalog(fromId) {
    pop(
      t('Hareket rehberi', 'Exercise library'),
      '<input id="find-exercise" type="search" placeholder="' +
        t('Hareket, kas veya ekipman ara', 'Search exercises, muscles or gear') +
        '" aria-label="' +
        t('Hareket, kas veya ekipman ara', 'Search exercises, muscles or gear') +
        '" autocomplete="off" maxlength="60">' +
        '<div class="filters-j catalog-filters">' +
        Object.entries({ all: t('Tümü', 'All'), ...venues })
          .map(([id, title]) => tab('catalog-filter', title, 'filter', id, filter))
          .join('') +
        '</div><div role="status" class="catalog-count"></div><div class="catalog-items"></div>',
    )
    sheet.querySelector('#find-exercise').value = search
    results()
    if (fromId) {
      sheet.querySelector('.catalog-items').scrollTop = libraryY
      sheet.querySelector('[data-id="' + fromId + '"]')?.focus({ preventScroll: true })
    }
  }
  function guide(id, from) {
    if (from === 'catalog') libraryY = sheet.querySelector('.catalog-items').scrollTop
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
      illustration(id) + '<span>' + icon('BookOpen') + t('Teknik', 'Guide') + '</span>',
      'technique',
      'data-id="' + id + '" data-from="workout" aria-label="' + name(id) + ' · ' + t('Teknik', 'Guide') + '"',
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
  sheet.addEventListener('input', ({ target: el }) => {
    if (el.id === 'find-exercise') {
      search = el.value
      results()
    }
    if (el.id === 'adult') sheet.querySelector('[data-act=activate]').disabled = !el.checked
    if (el.name === 'kg') el.setCustomValidity('')
  })
  async function handle(el) {
    const { act, id, from } = el.dataset
    switch (act) {
      case 'setup':
        begin()
        break
      case 'setup-next':
      case 'setup-back':
        saveStep()
        wizard(draft.step + (act === 'setup-next' ? 1 : -1))
        break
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
        if (
          !sheet.querySelector('#adult').checked ||
          draft.program.slots.length < 3 ||
          draft.program.slots.length > 6
        )
          break
        const { plan, program } = draft
        resetDay()
        await update(
          (_, b) => activate(b, plan, program),
          'home',
          true,
          t('Haftalık planın hazır.', 'Weekly plan applied.'),
        )
        break
      }
      case 'schedule':
        schedule()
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
  return { tile, handle, confirmReview, clear, listButton, inSession, recommendations }
}
