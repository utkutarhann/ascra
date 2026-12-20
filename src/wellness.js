import { activeReview } from './training.js'
import { groups } from './gym.js'
import {
  calorieEstimate,
  profileFor,
  currentWeight,
  genderChoices,
  fields,
  limits,
  validMeasurement,
  recordMetrics,
  today,
  bests,
  statistics,
  shift,
  weekStart,
  weeklyMuscles,
  chooseWeek,
  weekReason,
} from './journal-model.js'
import { illustration } from './exercises.js'

export function wellnessUI({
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
  getBook,
  update,
  name,
}) {
  const purposes = {
    gain: t('Kas kazanımı', 'Build muscle'),
    lose: t('Kilo kaybı', 'Lose weight'),
    maintain: t('Sağlıklı yaşam', 'Stay healthy'),
  }
  const differences = {
    gain: t('%5–10 üzeri', '5–10% above'),
    lose: t('%5–10 altı', '5–10% below'),
    maintain: t('±%3', '±3%'),
  }
  const activities = {
    light: t('Çoğunlukla oturarak', 'Mostly seated'),
    medium: t('Orta düzeyde hareketli', 'Moderately active'),
    high: t('Gün boyu hareketli', 'Active all day'),
  }
  const genderLabels = [
    t('Belirtmek istemiyorum', 'Prefer not to say'),
    t('Kadın', 'Female'),
    t('Erkek', 'Male'),
    t('Diğer', 'Other'),
  ]
  const labels = {
    age: t('Yaş', 'Age'),
    height: t('Boy', 'Height'),
    weight: t('Kilo', 'Weight'),
    waist: t('Bel', 'Waist'),
    chest: t('Göğüs', 'Chest'),
    hips: t('Kalça', 'Hips'),
  }
  const unit = (k) => (k === 'weight' ? 'kg' : k === 'age' ? '' : 'cm')
  const field = (k, value) =>
    '<label>' +
    labels[k] +
    (unit(k) ? ' · ' + unit(k) : '') +
    '<input autocomplete="off" inputmode="' +
    (['age', 'height'].includes(k) ? 'numeric' : 'decimal') +
    '" maxlength="5" type="text" id="bio-' +
    k +
    '" placeholder="—" value="' +
    (value == null ? '' : num(value)) +
    '"></label>'
  const select = (k, title, options, current) =>
    '<label class="bio-select">' +
    title +
    '<select id="bio-' +
    k +
    '">' +
    Object.entries(options)
      .map(
        ([key, value]) =>
          '<option value="' + key + '" ' + (key === current ? 'selected' : '') + '>' + value + '</option>',
      )
      .join('') +
    '</select></label>'
  const lookup = (k) => document.getElementById('bio-' + k)
  function parse(keys) {
    const values = {}
    for (const k of keys) {
      const input = lookup(k),
        raw = input.value.trim().replace(',', '.')
      const n = raw === '' ? null : Number(raw)
      const [min, max] = limits[k] ?? (k === 'age' ? [18, 120] : [100, 250])
      if (
        n !== null &&
        (!/^\d{1,3}(\.\d)?$/.test(raw) ||
          (limits[k] ? !validMeasurement(k, n) : !Number.isInteger(n) || n < min || n > max))
      ) {
        warn(
          labels[k] +
            t(' için ', ' should be between ') +
            min +
            t(' ile ', ' and ') +
            max +
            t(' arasında bir değer gir.', '.') +
            (k === 'age' ? t(' Ascra 18 yaş ve üzeri içindir.', ' Ascra is for adults only.') : ''),
        )
        input.focus()
        return
      }
      values[k] = n
    }
    return values
  }
  const bodyForm = (p) =>
    '<div class="wizard-art personal-art"><strong>' +
    t('Seni tanıyalım', 'A little about you') +
    '</strong>' +
    illustration('row') +
    '</div>' +
    text(
      t(
        'Bu bilgiler isteğe bağlı. Kalori tahmini için kullanılır. Sonradan Ayarlar’dan değiştirebilirsin.',
        'Optional details for estimating calories. You can change them in Settings.',
      ),
    ) +
    '<div class="bio-fields">' +
    ['age', 'height', 'weight'].map((k) => field(k, p[k])).join('') +
    '</div>' +
    select(
      'gender',
      t('Cinsiyet · Kalori formülü için', 'Sex · For the calorie equation'),
      Object.fromEntries(genderChoices.map((k, i) => [k, genderLabels[i]])),
      p.gender,
    ) +
    (currentWeight(getBook()) != null
      ? text(
          t(
            'Kilo değişikliği bugüne kaydedilir. Eski kayıtları Gelişim’den silebilirsin.',
            'A new weight is recorded today. You can delete earlier entries in Progress.',
          ),
        )
      : '') +
    '<div class="caution">' +
    icon('LockKeyhole') +
    t(
      'Bilgilerin bu cihazda kalır. Kalıcı kayıt için planın sonunda bir parola seçebilirsin.',
      'Your data stays on this device. Set a passphrase at the end to keep it.',
    ) +
    '</div>'
  function readBody(p) {
    const result = parse(['age', 'height', 'weight'])
    if (!result) return false
    Object.assign(p, result, { gender: lookup('gender').value })
    p.weight ??= currentWeight(getBook())
    if (!p.weight || !p.height || !p.age || !['woman', 'man'].includes(p.gender)) p.estimate = false
    return true
  }
  function targetForm(p) {
    const possible = p.weight && p.height && p.age && ['woman', 'man'].includes(p.gender)
    return (
      '<form id="objective" autocomplete="off">' +
      formGroup(t('Önceliğin ne?', 'What’s your priority?'), 'purpose', Object.entries(purposes), p.purpose) +
      select(
        'activity',
        t('Tipik bir günün nasıl geçiyor?', 'How active is a typical day?'),
        { '': t('Seçim yap', 'Choose an option'), ...activities },
        p.activity || '',
      ) +
      text(
        t(
          'İşini, yürüyüşlerini ve haftalık antrenmanlarını birlikte düşün.',
          'Include work, walks and your usual training in this choice.',
        ),
      ) +
      '<label class="adult"><input id="bio-estimate" type="checkbox" ' +
      (p.estimate ? 'checked ' : '') +
      (possible ? '' : 'disabled') +
      '>' +
      t('Günlük kalori tahminimi göster', 'Show my daily calorie estimate') +
      '</label><div id="daily-preview" role="status" aria-atomic="true">' +
      targetPreview(p) +
      '</div>' +
      text(
        possible
          ? t(
              'Genel bir tahmindir. Hamilelik, emzirme, yeme bozukluğu veya tıbbi beslenme ihtiyacında kullanma.',
              'An estimate only. Avoid during pregnancy, breastfeeding, disordered eating or if you need medical nutrition care.',
            )
          : t(
              'Tahmin için önceki adımda yaş, boy, kilo ve formüldeki kadın veya erkek katsayısı gerekiyor. Bu bilgiler olmadan da plan oluşturabilirsin.',
              'Estimates need age, height, weight and the female or male coefficient from the previous step. You can still make a plan without them.',
            ),
      ) +
      '</form>'
    )
  }
  function targetPreview(p) {
    if (!p.estimate || !p.activity) return ''
    const e = calorieEstimate(p, p.weight)
    if (e.status !== 'ready') return energy(p, p.weight, true)
    return (
      '<strong>' +
      num(e.low) +
      '–' +
      num(e.high) +
      kcal +
      '</strong><span>' +
      t('Tahmini koruma', 'Estimated maintenance') +
      ' · ' +
      num(e.maintenance) +
      kcal +
      '</span>'
    )
  }
  function refreshEstimate(p) {
    document.querySelector('#daily-preview').innerHTML = targetPreview({
      ...p,
      activity: lookup('activity').value,
      purpose: document.querySelector('[name=purpose]:checked').value,
      estimate: lookup('estimate').checked,
    })
  }
  function readTarget(p, plan, forward) {
    const purpose = document.querySelector('[name=purpose]:checked').value
    const activity = lookup('activity').value || null
    const estimate = lookup('estimate').checked
    if (forward && estimate && !activity) {
      warn(t('Tahmin için hareket düzeyini seç.', 'Select an activity level to estimate calories.'))
      lookup('activity').focus()
      return false
    }
    if (purpose !== p.purpose) {
      plan.goal = { gain: 10, lose: 12, maintain: 10 }[purpose]
      plan.rest = plan.goal === 10 ? 90 : 60
    }
    Object.assign(p, { purpose, activity, estimate })
    return true
  }
  const kcal = t(' kcal/gün', ' kcal/day')
  function energy(p, weight, compact = false) {
    const e = calorieEstimate(p, weight)
    if (e.status !== 'ready') {
      if (compact && e.status === 'off') return ''
      return text(
        e.status === 'review'
          ? t(
              'Bu bilgilerle otomatik bir kalori hedefi önermiyoruz. Bireysel ihtiyaçların için diyetisyene danış.',
              'No automatic target is suggested for these values. Ask a dietitian about your needs.',
            )
          : e.status === 'off'
            ? t(
                'İstersen profilinden günlük kalori tahminini açabilirsin.',
                'Enable daily calorie estimates in your profile if you like.',
              )
            : t(
                'Tahmini görmek için profilindeki eksik bilgileri tamamla.',
                'Complete your profile to see an estimate.',
              ),
      )
    }
    return (
      '<div class="energy-box">' +
      '<span>' +
      icon('Zap') +
      purposes[p.purpose] +
      '</span><strong>' +
      num(e.low) +
      '–' +
      num(e.high) +
      '<small>' +
      kcal +
      '</small></strong>' +
      '<div>' +
      t('Kiloyu koruma tahmini', 'Estimated maintenance') +
      ' · ' +
      num(e.maintenance) +
      kcal +
      '</div>' +
      '<details><summary>' +
      t('Nasıl hesaplandı?', 'How is this calculated?') +
      '</summary>' +
      text(
        'Mifflin–St Jeor · ' +
          t('Dinlenme enerjisi', 'Resting energy') +
          ' ' +
          num(e.rest) +
          ' kcal × ' +
          num(e.factor) +
          ' (' +
          activities[p.activity] +
          '). ' +
          t('Koruma değerine göre ', 'Relative to maintenance, ') +
          differences[p.purpose] +
          '.',
      ) +
      text(
        '10 × ' +
          num(weight) +
          ' kg + ' +
          num(6.25) +
          ' × ' +
          num(p.height) +
          ' cm − 5 × ' +
          p.age +
          (p.gender === 'man' ? ' + 5' : ' − 161'),
      ) +
      text(
        t(
          'Hareket katsayısı antrenmanı içerir. Egzersiz kalorilerini tekrar ekleme. Aralık yaklaşık bir başlangıç değeridir, tıbbi öneri değildir.',
          'The activity factor includes training. Do not add exercise calories again. This is an illustrative range, not medical advice.',
        ),
      ) +
      '</details></div>'
    )
  }
  const prompt = () =>
    actions('profile', t('Profilimi düzenle', 'Edit my profile') + icon('ChevronRight'), 'link-btn')
  function energyCard() {
    const b = getBook(),
      p = profileFor(b)
    return card(
      head(t('Günlük kalori tahmini', 'Daily calorie estimate')) + energy(p, currentWeight(b)) + prompt(),
      'nutrition',
    )
  }
  const dateName = (d) => fmt(d, { day: 'numeric', month: 'short', year: 'numeric' })
  function measuresCard() {
    const p = profileFor(getBook())
    return card(
      head(
        t('Vücut ölçülerim', 'Body measurements'),
        actions('measure', icon('Plus') + t('Ölçüm', 'Log'), 'link-btn'),
      ) +
        (!p.measurements.length
          ? text(
              t(
                'Kilonu veya çevre ölçülerini kaydet. Ölçümler yalnızca bu cihazda kalır.',
                'Log your weight or tape measurements on this device.',
              ),
            )
          : '<div class="metric-grid">' +
            fields
              .map((k) => {
                const values = p.measurements.filter((x) => x[k] !== null)
                if (!values.length) return ''
                const last = values.at(-1),
                  delta = last[k] - values[0][k]
                return (
                  '<div><span>' +
                  labels[k] +
                  '</span><strong>' +
                  num(last[k]) +
                  ' ' +
                  unit(k) +
                  '</strong><small>' +
                  dateName(last.day) +
                  '</small>' +
                  (values.length > 1
                    ? '<small>' +
                      t('İlk ölçüme göre ', 'Since first entry ') +
                      (delta > 0 ? '+' : '') +
                      num(delta) +
                      ' ' +
                      unit(k) +
                      '</small>'
                    : '') +
                  '</div>'
                )
              })
              .join('') +
            '</div>' +
            actions('measure-list', t('Ölçüm geçmişi', 'Measurement history') + icon('History'), 'soft')),
    )
  }
  function showMeasurement(day = today()) {
    const row = profileFor(getBook()).measurements.find((x) => x.day === day)
    pop(
      t('Ölçüm ekle veya düzenle', 'Log or edit measurements'),
      text(dateName(day)) +
        '<form id="measurement-form" autocomplete="off" data-day="' +
        day +
        '"><div class="bio-fields measures">' +
        fields.map((k) => field(k, row?.[k])).join('') +
        '</div>' +
        text(
          t(
            'En az bir alan gir. Aynı gün için tek kayıt tutulur.',
            'Enter at least one value. Each day has a single entry.',
          ),
        ) +
        '<button class="primary">' +
        t('Ölçümü kaydet', 'Save entry') +
        icon('Check') +
        '</button></form>' +
        (row
          ? actions(
              'measure-delete',
              t('Bu ölçümü sil', 'Delete this entry'),
              'soft',
              'data-day="' + day + '"',
            )
          : ''),
    )
  }
  function list() {
    const rows = profileFor(getBook()).measurements
    pop(
      t('Ölçüm geçmişi', 'Measurement history'),
      [...rows]
        .reverse()
        .map((m) =>
          actions(
            'measure',
            '<span>' +
              dateName(m.day) +
              '<small>' +
              fields
                .filter((k) => m[k] != null)
                .map((k) => labels[k] + ' ' + num(m[k]) + ' ' + unit(k))
                .join(' · ') +
              '</small></span>' +
              icon('Pencil'),
            'opt',
            'data-day="' + m.day + '"',
          ),
        )
        .join(''),
    )
  }
  async function saveMeasure(form) {
    const values = parse(fields)
    if (!values) return
    if (fields.every((k) => values[k] === null))
      return warn(t('En az bir ölçüm gir.', 'Enter at least one measurement.'))
    await update(
      (_, b) => recordMetrics(b, form.dataset.day, values),
      'insights',
      false,
      t('Ölçüm kaydedildi.', 'Measurement saved.'),
    )
  }
  async function handle({ act, day }) {
    if (act === 'review-week') showWeekReview()
    else if (act === 'light-week' || act === 'keep-week') {
      const accept = act === 'light-week'
      await update(
        (_, b) => chooseWeek(b, today(), accept),
        undefined,
        false,
        accept
          ? t('Hafif hafta başladı.', 'Lighter week started.')
          : t('Normal planın geçerli.', 'Your usual plan is in place.'),
      )
    } else if (act === 'measure') showMeasurement(day)
    else if (act === 'measure-list') list()
    else if (act === 'measure-delete')
      pop(
        t('Ölçüm silinsin mi?', 'Delete measurement?'),
        text(dateName(day)) +
          actions(
            'measure-confirm',
            t('Ölçümü kalıcı olarak sil', 'Delete entry permanently'),
            'primary danger',
            'data-day="' + day + '"',
          ) +
          actions('measure-list', t('Vazgeç', 'Cancel'), 'soft'),
      )
    else if (act === 'measure-confirm')
      await update(
        (_, b) => {
          b.profile.measurements = b.profile.measurements.filter((x) => x.day !== day)
        },
        'insights',
        false,
        t('Ölçüm silindi.', 'Measurement deleted.'),
      )
    else return false
    return true
  }
  function records(session) {
    const rows = bests(getBook(), session)
    if (!rows.length) return ''
    return card(
      head(t('Yeni kişisel rekorlar', 'New personal bests')) +
        rows
          .map(
            ({ id, prior, best, track }) =>
              '<div class="pr-line">' +
              icon('TrendingUp') +
              '<span>' +
              name(id) +
              '</span><b>' +
              num(prior) +
              ' → ' +
              num(best) +
              (track === 'load' ? ' kg' : track === 'time' ? t(' dk', ' min') : t(' tekrar', ' reps')) +
              '</b></div>',
          )
          .join(''),
    )
  }
  function lightStatus() {
    const review = activeReview(getBook().program, today())
    if (!review?.accepted) return ''
    return actions(
      'review-week',
      icon('CalendarRange') +
        '<span>' +
        t('Hafif hafta', 'Lighter week') +
        '<small>' +
        t('Son gün · ', 'Through ') +
        dateName(shift(review.start, 6)) +
        '</small></span>' +
        icon('ChevronRight'),
      'opt light-status',
    )
  }
  function reviewText(b) {
    const reason = weekReason(b, today())
    if (reason?.kind === 'repeats')
      return (
        name(reason.id) +
        t(
          ' hareketinde aynı yükteki son iki antrenmanda tüm setler tekrar hedefinin altında kaldı. Bir hafta daha az set deneyebilirsin.',
          ' was below the rep target for all sets across two comparable sessions. Consider a week with fewer sets.',
        )
      )
    if (reason?.kind === 'time')
      return (
        t('Geçen hafta ', 'Last week you completed ') +
        reason.count +
        ' / ' +
        b.plan.days +
        t(
          ' antrenman tamamladın. Zamanın kısıtlıysa daha kısa seanslar deneyebilirsin.',
          ' sessions. If time is tight, consider shorter workouts.',
        )
      )
    return t(
      'Günlerini koruyarak bir hafta daha az setle çalışabilirsin.',
      'You can keep your schedule and do fewer sets for one week.',
    )
  }
  function showWeekReview() {
    const b = getBook()
    if (!b.program) return
    const active = activeReview(b.program, today())
    const count = b.program.level === 'new' ? 2 : 3
    const from = active?.accepted ? active.start : today()
    pop(
      t('Hafif hafta', 'Lighter week'),
      text(dateName(from) + ' – ' + dateName(shift(from, 6))) +
        '<div class="wizard-art"><strong>' +
        count +
        ' → ' +
        (count - 1) +
        t(' set / hareket', ' sets per exercise') +
        '</strong>' +
        illustration('goblet') +
        '</div>' +
        (active?.accepted ? '' : text(reviewText(b))) +
        text(
          t(
            'Yedi gün boyunca yeni kuvvet hareketleri bir set eksik başlar. Günler ve önceki kayıtlar korunur. Bu sürede yük artışı uygulanmaz. Ardından normal set sayısı geri gelir.',
            'For seven days, new strength exercises start with one fewer set. Dates and existing sessions stay intact. Load increases pause. Your usual sets return automatically.',
          ),
        ) +
        (active?.accepted
          ? pill('keep-week', t('Normal plana dön', 'Restore usual plan'), 'RotateCcw')
          : pill('light-week', t('Hafif haftayı uygula', 'Apply lighter week'), 'Check') +
            actions('keep-week', t('Planımı koru', 'Keep my plan'), 'soft')),
    )
  }
  function strengthDistribution(b, first, last) {
    const rows = weeklyMuscles(b, first)
    const prev = weeklyMuscles(b, last)
    if (!rows.length && !prev.length) return ''
    const max = Math.max(1, ...rows.map((r) => r.count), ...prev.map((r) => r.count))
    const language = t(0, 1)
    function list(data) {
      if (!data.length)
        return text(t('Bu hafta bitirilmiş kuvvet seti yok.', 'No completed strength sets this week.'))
      return data
        .map(
          ({ group, count, moves }) =>
            '<details class="muscle-line"><summary><span>' +
            groups[group][language] +
            '</span><svg viewBox="0 0 100 7" aria-hidden="true"><rect width="100" height="7" rx="3.5" fill="#35393e"/><rect width="' +
            Math.round((100 * count) / max) +
            '" height="7" rx="3.5" fill="currentColor"/></svg><b>' +
            num(count) +
            t(' set', count === 1 ? ' set' : ' sets') +
            '</b>' +
            icon('ChevronRight') +
            '</summary>' +
            [...moves]
              .map(([id, n]) => '<div><span>' + name(id) + '</span><b>' + num(n) + '</b></div>')
              .join('') +
            '</details>',
        )
        .join('')
    }
    return card(
      head(t('Kas gruplarına göre setler', 'Sets by muscle group')) +
        text(
          t(
            'Bu hafta · Tamamlanmış her set yalnızca bir ana bölgeye yazılır. Süreli kardiyo hariç.',
            'This week · Each completed set counts towards a single primary group. Timed cardio excluded.',
          ),
        ) +
        list(rows) +
        (prev.length
          ? '<details class="prior-week"><summary>' +
            t('Geçen hafta', 'Last week') +
            '</summary>' +
            list(prev) +
            '</details>'
          : ''),
    )
  }

  function weekly() {
    const b = getBook(),
      monday = weekStart(today()),
      last = shift(monday, -7)
    const done = b.sessions.filter((s) => s.done)
    const prev = statistics(done, last),
      now = statistics(done, monday)
    if (!prev.count && !now.count) return lightStatus()
    const review = activeReview(b.program, today())
    return (
      card(
        head(t('Haftalık değerlendirme', 'Weekly review')) +
          '<div class="week-compare"><span></span><b>' +
          t('Geçen', 'Last') +
          '</b><b>' +
          t('Bu hafta', 'This week') +
          '</b>' +
          [
            ['count', t('Antrenman', 'Sessions')],
            ['sets', t('Set', 'Sets')],
            ['volume', t('Hacim (kg)', 'Volume (kg)')],
            ['minutes', t('Kardiyo (dk)', 'Cardio (min)')],
          ]
            .map(
              ([k, label]) =>
                '<span>' + label + '</span><b>' + num(prev[k]) + '</b><b>' + num(now[k]) + '</b>',
            )
            .join('') +
          '</div>' +
          text(t('Yalnızca bitirdiğin antrenmanlar sayılır.', 'Only completed workouts are counted.')) +
          (review?.accepted
            ? lightStatus()
            : b.program
              ? (review ? text(t('Planını korudun.', 'You kept your current plan.')) : text(reviewText(b))) +
                actions(
                  'review-week',
                  t('Hafif hafta seçeneği', 'Review lighter week') + icon('ChevronRight'),
                  'soft',
                )
              : '') +
          actions('setup', t('Planı gözden geçir', 'Review plan') + icon('ArrowRight'), 'link-btn'),
      ) + strengthDistribution(b, monday, last)
    )
  }
  return {
    bodyForm,
    readBody,
    targetForm,
    readTarget,
    refreshEstimate,
    energy,
    energyCard,
    measuresCard,
    records,
    saveMeasure,
    handle,
    weekly,
    lightStatus,
    purposes,
  }
}
