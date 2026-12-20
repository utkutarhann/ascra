import { illustration } from './exercises.js'
import { icon } from './graphics.mjs'

const art = (id, x, y, width, end = true) =>
  illustration(id, end).replace(
    '<svg ',
    '<svg x="' + x + '" y="' + y + '" width="' + width + '" height="' + width * 0.9 + '" ',
  )
export function registration(t) {
  const calendar =
    '<g transform="rotate(-6 230 180)"><rect x="40" y="53" width="365" height="238" rx="30" fill="#1e2624" stroke="#546352" stroke-width="2"/>' +
    '<rect x="69" y="81" width="94" height="12" rx="6" fill="#c1fa54"/><rect x="69" y="106" width="133" height="7" rx="3.5" fill="#788583"/>' +
    [0, 1, 2, 3, 4, 5, 6]
      .map(
        (i) =>
          '<rect x="' +
          (66 + i * 45) +
          '" y="144" width="35" height="48" rx="12" fill="' +
          ([0, 2, 4, 6].includes(i) ? '#c1fa54' : '#36403d') +
          '"/><text x="' +
          (83 + i * 45) +
          '" y="175" font-weight="670" font-size="17" text-anchor="middle" fill="' +
          (i % 2 ? '#c1c9c4' : '#22271d') +
          '">' +
          t('PSÇPCPC', 'MTWTFSS')[i] +
          '</text>',
      )
      .join('') +
    '<path d="M71 233h98m-98 20h65" stroke="#94a39b" stroke-width="8" stroke-linecap="round"/><path d="M114 36v40m214-40v40" stroke="#d5dfdb" stroke-width="13" stroke-linecap="round"/></g>' +
    '<g class="story-float"><rect x="186" y="218" width="236" height="96" rx="22" fill="#c1fa54"/><circle cx="230" cy="264" r="23" fill="#1b241c"/><path d="M220 264l8 8 14-16" stroke="#c1fa54" stroke-width="5" fill="none" stroke-linecap="round"/><text x="268" y="262" font-size="19" font-weight="680" fill="#1b2318">' +
    t('İlk hafta', 'Week one') +
    '</text><text x="268" y="286" font-size="15" fill="#35432c">' +
    t('4 antrenman', '4 workouts') +
    '</text></g>'
  const workout =
    [
      ['legs', 14, 65, -10],
      ['press', 228, 56, 10],
      ['goblet', 113, 94, 0],
    ]
      .map(
        ([id, x, y, angle], i) =>
          '<g transform="translate(' +
          x +
          ' ' +
          y +
          ') rotate(' +
          angle +
          ' 108 112)"><rect x="0" y="0" width="218" height="228" rx="26" fill="' +
          (i === 2 ? '#28352a' : '#1d2428') +
          '" stroke="' +
          (i === 2 ? '#c1fa54' : '#525e61') +
          '" stroke-width="2"/>' +
          art(id, 5, 5, 208) +
          '<rect x="36" y="194" width="144" height="9" rx="4" fill="' +
          (i === 2 ? '#c1fa54' : '#8157a9') +
          '"/></g>',
      )
      .join('') +
    '<g class="story-float"><circle cx="319" cy="96" r="31" fill="#c1fa54"/><path d="M306 96h26m-13-13v26" stroke="#161c11" stroke-width="5" stroke-linecap="round"/></g>'
  const graph =
    '<rect x="44" y="50" width="366" height="252" rx="30" fill="#17272a" stroke="#3b5d5a" stroke-width="2"/><text x="75" y="98" font-size="19" font-weight="620" fill="#d8eae9">' +
    t('Son 6 hafta', 'Last 6 weeks') +
    '</text>' +
    [65, 96, 80, 127, 115, 154]
      .map(
        (h, i) =>
          '<rect x="' +
          (78 + i * 51) +
          '" y="' +
          (267 - h) +
          '" width="36" height="' +
          h +
          '" rx="11" fill="' +
          (i === 5 ? '#c1fa54' : i % 2 ? '#549d96' : '#336561') +
          '"/>',
      )
      .join('') +
    '<path d="M86 183l54-40 53 16 49-46 47 13 99-79m-35-4 38 1-5 37" fill="none" stroke="#daffa1" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/><g class="story-float"><circle cx="81" cy="263" r="48" fill="#d5fc9a"/><path d="M56 265h12l7-23 12 40 7-17h12" fill="none" stroke="#223120" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/></g>'
  const slides = [
    [
      calendar,
      t('Haftanı planla.', 'Plan your week.'),
      t(
        'Hedefini ve uygun günlerini seç. İlk haftanı başlamadan gör.',
        'Choose your goal and training days. Preview your first week before you start.',
      ),
    ],
    [
      workout,
      t('Salonunu ekle.', 'Make it yours.'),
      t(
        '122 hareketi keşfet. Kendi aletlerini ve koltuk ayarlarını kaydet.',
        'Explore 122 exercises. Save your own machines and seat settings.',
      ),
    ],
    [
      graph,
      t('Gelişimini izle.', 'See your progress.'),
      t(
        'Setlerini, ağırlıklarını ve kardiyo sürelerini haftalara göre karşılaştır.',
        'Compare sets, training volume and cardio minutes week by week.',
      ),
    ],
  ]
  return (
    '<section id="register-stories" aria-label="' +
    t('Ascra özellikleri', 'Ascra features') +
    '" hidden>' +
    '<div class="story-stage">' +
    slides
      .map(
        ([svg, title, caption], i) =>
          '<div class="story-slide" ' +
          (i ? 'hidden' : '') +
          '><svg class="story-art" viewBox="0 0 450 350" aria-hidden="true" focusable="false">' +
          svg +
          '</svg><div class="story-caption"><h2>' +
          title +
          '</h2><p>' +
          caption +
          '</p></div></div>',
      )
      .join('') +
    '</div>' +
    '<div class="story-tools"><div class="story-dots">' +
    slides
      .map(
        (s, i) =>
          '<button type="button" data-slide="' +
          i +
          '" aria-label="' +
          s[1] +
          '" aria-pressed="' +
          (i === 0) +
          '"></button>',
      )
      .join('') +
    '</div><button id="story-pause" type="button">' +
    icon('Pause') +
    icon('Play') +
    '</button><button id="story-prev" type="button" aria-label="' +
    t('Önceki özellik', 'Previous feature') +
    '">' +
    icon('ChevronLeft') +
    '</button><button id="story-next" type="button" aria-label="' +
    t('Sonraki özellik', 'Next feature') +
    '">' +
    icon('ChevronRight') +
    '</button></div></section>'
  )
}
