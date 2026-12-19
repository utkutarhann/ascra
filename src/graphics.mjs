import * as icons from 'lucide'

export function icon(name, cls = '') {
  const nodes = icons[name]
  if (!nodes) throw Error(name)
  return `<svg class="icon ${cls}" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${nodes
    .map(
      ([tag, attrs]) =>
        `<${tag} ${Object.entries(attrs)
          .map(([k, v]) => k + '="' + v + '"')
          .join(' ')}/>`,
    )
    .join('')}</svg>`
}

export const symbol = '<path d="M1 31 18.5 2H27L10 31H1ZM16 31 28.8 9.2 41 31H31.8l-3.4-6.4-3.7 6.4H16Z"/>'
export const mark = `<svg viewBox="0 0 42 33" aria-hidden="true" class="mark" fill="currentColor">${symbol}</svg>`
export const apple = `<svg viewBox="0 0 24 24" fill="currentColor" class="apple" aria-hidden="true"><path d="M17.04.52c.12 1.4-.45 2.8-1.29 3.83-.87 1.06-2.31 1.88-3.68 1.77-.17-1.37.5-2.83 1.3-3.73C14.25 1.35 15.76.6 17.04.52ZM20.75 8.3c-.13.08-2.7 1.58-2.66 4.76.03 3.8 3.36 5.03 3.4 5.04-.03.09-.54 1.85-1.76 3.62-1.07 1.55-2.18 3.07-3.93 3.1-1.73.04-2.29-1-4.27-1-2 0-2.61.97-4.23 1.04-1.69.06-2.98-1.65-4.06-3.18-2.2-3.19-3.88-9.01-1.6-12.91 1.13-1.95 3.16-3.19 5.37-3.23 1.68-.03 3.27 1.13 4.3 1.13 1.01 0 2.92-1.39 4.96-1.19.86.04 3.25.35 4.48 2.82Z" transform="translate(1 .25) scale(.93)"/></svg>`
const chart = `<svg viewBox="0 0 196 52" fill="none" class="linegraph"><defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".28"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
<path d="M2 40 19 36 33 38 49 27 62 30 76 24 92 27 109 15 120 17 132 14 147 19 164 9 177 12 190 4V52H2Z" fill="url(#fade)"/>
<path d="M2 40 19 36 33 38 49 27 62 30 76 24 92 27 109 15 120 17 132 14 147 19 164 9 177 12 190 4" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4"/><circle cx="190" cy="4" r="3.5" fill="currentColor"/></svg>`

export function phone(t) {
  const days = t(['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'], ['M', 'T', 'W', 'T', 'F', 'S', 'S'])
  return `<div class="device" aria-hidden="true"><div class="sidekeys"></div>
    <div class="screen">
      <div class="status"><span>9:41</span><u></u><aside>${icon('Signal')}${icon('Wifi')}<b></b></aside></div>
      <div class="phone-title"><b>${t('Bugün', 'Today')}</b><span>${icon('Flame')} 12</span></div>
      <div class="week">${days.map((day, i) => `<div><span>${day}</span><b>${12 + i}</b></div>`).join('')}</div>
      <div class="workout">
        <small>${t('Bugünün antrenmanı', 'Today’s workout')}</small>
        <b>${t('Üst Vücut', 'Upper Body')}</b>
        <p>${icon('Dumbbell')} ${t('6 egzersiz', '6 exercises')}   ·   ${icon('Clock3')} ${t('45 dk', '45 min')}</p>
        <span>${t('Antrenmana başla', 'Start workout')} ${icon('ArrowRight')}</span>
        <div class="auto-review"><small>${icon('Sparkles')} ${t('Haftalık öneri', 'Weekly suggestion')}</small><b>Bench Press</b>
        <div>60 kg ${icon('ArrowRight')} <strong>${t('62,5', '62.5')} kg</strong></div>
        <p>${t('Üç sette de hedefine ulaştın.', 'You hit your target in all three sets.')}</p>
        <span>${t('Planıma ekle', 'Add to plan')} ${icon('Check')}</span></div>
      </div>
      <div class="phone-summary">${t('Haftalık özet', 'Weekly overview')} ${icon('ChevronRight')}</div>
      <div class="summary-card"><div class="ring"><b>3<em>/4</em></b></div><div><b>${t('Antrenman', 'Workouts')}</b><span>${t('1 antrenman kaldı', '1 workout left')}</span></div></div>
      <div class="phone-tabs">${['House', 'Dumbbell', 'ChartNoAxesCombined', 'UserRound'].map((item, i) => `<div>${icon(item)}${t(['Bugün', 'Plan', 'Gelişim', 'Profil'], ['Today', 'Plan', 'Progress', 'Profile'])[i]}</div>`).join('')}</div>
      <div class="phone-bar"></div>
    </div>
  </div>`
}
export function visual(t, full = true) {
  return `<div class="visual${full ? '' : ' isolated'}" role="group" aria-label="${t('Örnek iPhone ekranı. Bugün 6 egzersizden oluşan 45 dakikalık bir üst vücut antrenmanı var.', 'Example iPhone screen showing an upper body workout with six exercises in 45 minutes.')}">
    ${full ? `<picture><source media="(max-width: 650px)" srcset="/athlete-540.webp"><img class="athlete" width="1060" height="1325" fetchpriority="high" src="/athlete-1060.webp" alt=""></picture>` : ''}
    <div class="device-wrap">${phone(t)}<a class="phone-hotspot" aria-label="${t('Uygulama demosunu aç', 'Open app demo')}" href="${t('/tr/demo', '/demo')}"></a></div>
    ${full ? `<div class="stat" aria-hidden="true"><div>${t('Haftalık hacim', 'Weekly volume')} <span>${icon('TrendingUp')} 12%</span></div><strong>${t('8.450', '8,450')} <small>kg</small></strong>${chart}</div>` : ''}
  </div>`
}

export function sample(t, step) {
  const workout = `<div class="sample-top">${icon('Dumbbell')} Bench Press</div>
     <div class="sample-row caps"><span>Set</span><span>kg</span><span>${t('Tekrar', 'Reps')}</span><span></span></div>
     ${[1, 2, 3].map((n) => `<div class="sample-row"><span>0${n}</span><b>60</b><b>10</b>${icon('CircleCheck')}</div>`).join('')}`
  const checkin = `<div class="sample-top">${icon('ScanLine')} ${t('Fotoğraf takibi', 'Photo check-in')}</div>
    <div class="check-img">${icon('Scan')}<span>${icon('LockKeyhole')}${t('Özel', 'Private')}</span></div>`
  const review = `<div class="sample-top">${icon('Sparkles')} ${t('Haftalık öneri', 'Weekly suggestion')}</div>
     <div class="rep">Bench Press</div><div class="weight">60 kg ${icon('ArrowRight')} <b>${t('62,5', '62.5')} kg</b></div>
     <p>${t('Üç sette de 10 tekrara ulaştın. Bir sonraki antrenmanda 2,5 kg artış deneyebilirsin.', 'You hit 10 reps in all three sets. Try increasing the load by 2.5 kg next session.')}</p>`
  return `<div class="sample">${[workout, checkin, review][step]}</div>`
}
