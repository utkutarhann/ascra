// Original, static two-position illustrations. Each pose specifies shoulder, hip,
// elbows, wrists, knees and ankles in the same 200 × 180 drawing space.
const lime = '#c1fa54',
  ink = '#151921',
  steel = '#75818e',
  light = '#dbe3e7',
  skin = '#e8a878',
  shade = '#aa6a4a'
const path = (d, fill, extra = '') => '<path d="' + d + '" fill="' + fill + '" ' + extra + '/>'
const bar = (x, y, a, b, w = 3, c = steel) =>
  '<path d="M' +
  x +
  ' ' +
  y +
  'L' +
  a +
  ' ' +
  b +
  '" fill="none" stroke="' +
  c +
  '" stroke-width="' +
  w +
  '" stroke-linecap="round"/>'
const rect = (x, y, w, h, c, r = 3) =>
  '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + c + '"/>'
const disk = (x, y, r, c) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>'
const group = (x, y, deg, art) =>
  '<g transform="translate(' + x + ' ' + y + ') rotate(' + deg + ')">' + art + '</g>'
const angle = (dx, dy) => (Math.atan2(dy, dx) * 180) / Math.PI
function segment(x, y, x2, y2, w1, w2, c) {
  const len = Math.hypot(x2 - x, y2 - y)
  return group(
    x,
    y,
    angle(x2 - x, y2 - y),
    path(
      'M0 ' +
        -w1 +
        ' Q' +
        len * 0.5 +
        ' ' +
        (-w1 - 1) +
        ' ' +
        len +
        ' ' +
        -w2 +
        ' A' +
        w2 +
        ' ' +
        w2 +
        ' 0 0 1 ' +
        len +
        ' ' +
        w2 +
        ' Q' +
        len * 0.45 +
        ' ' +
        (w1 + 1) +
        ' 0 ' +
        w1 +
        ' A' +
        w1 +
        ' ' +
        w1 +
        ' 0 0 1 0 ' +
        -w1,
      c,
    ),
  )
}
function dumbbell(x, y, tilt = 0) {
  return group(
    x,
    y,
    tilt,
    rect(-13, -2, 26, 4, light) +
      [-11, 6]
        .map(
          (i) =>
            rect(i, -8, 5, 16, ink, 1) + rect(i + 1, -7, 3, 14, steel, 1) + rect(i + 1, -5, 3, 2, lime, 0),
        )
        .join(''),
  )
}
function bench(x, y, w, h) {
  return (
    bar(x + 8, y, x + 8, y + h, 6) +
    bar(x + w - 8, y, x + w - 8, y + h, 6) +
    rect(x - 2, y - 2, w + 4, 10, '#455261') +
    rect(x - 2, y - 2, w + 4, 3, '#8995a1')
  )
}
const pulley = (x, y) => disk(x, y, 6, steel) + disk(x, y, 3, ink)
function leg(hx, hy, [kx, ky, ax, ay, foot = 0], rear, face) {
  const c = rear ? shade : skin
  const sx = hx + (face ? (rear ? -7 : 7) : 0)
  return (
    segment(sx, hy, kx, ky, 9, 5.6, c) +
    segment(kx, ky, ax, ay, 5.4, 3.5, c) +
    segment(sx, hy, sx + (kx - sx) * 0.61, hy + (ky - hy) * 0.61, 10.5, 8.6, rear ? '#293443' : '#414c60') +
    bar(sx, hy - 5, sx + (kx - sx) * 0.55, hy + (ky - hy) * 0.55 - 5, 1.6, rear ? '#617183' : lime) +
    group(
      ax,
      ay,
      foot,
      (face && rear ? '<g transform="scale(-1 1)">' : '<g>') +
        path('M-4 -2 Q0 1 4 -2 L8 1 Q17 2 14 7 H-4 Q-6 5 -4 -2', rear ? '#8d9baa' : light) +
        bar(-4, 6.5, 14, 6.5, 2, rear ? steel : lime) +
        bar(5, 1, 3, 3, 1.8, ink) +
        '</g>',
    )
  )
}
function arm(sx, sy, [ex, ey, wx, wy], rear, face) {
  const c = rear ? shade : skin
  return (
    segment(sx + (face ? (rear ? -11 : 11) : 0), sy, ex, ey, 6.4, 4.4, c) +
    segment(ex, ey, wx, wy, 4.6, 2.8, c) +
    disk(wx, wy, 4, c)
  )
}
function athlete({
  s: [x, y],
  h: [hx, hy],
  l,
  r,
  a,
  b,
  face = false,
  tilt = 0,
  weight = '',
  headFlip = false,
}) {
  const rotation = angle(x - hx, y - hy) + 90
  const size = Math.hypot(x - hx, y - hy)
  const shirt = face ? 16 : 12
  const head = group(
    x,
    y,
    rotation + tilt,
    (headFlip ? '<g transform="scale(-1 1)">' : '<g>') +
      rect(-4, -14, 8, 14, shade) +
      path('M-9 -21 Q-9 -31 1 -30 Q10 -29 9 -20 L11 -16 L9 -15 Q9 -8 4 -8 L-4 -10 L-9 -17Z', skin) +
      path(
        face
          ? 'M-9 -16 Q-14 -29 -6 -31 Q0 -35 8 -31 Q13 -29 9 -17 L6 -24 Q0 -21 -7 -24Z'
          : 'M-9 -12 Q-15 -26 -8 -30 Q-4 -35 5 -32 Q13 -32 11 -25 Q5 -21 1 -23 L-2 -17 L-5 -17 L-5 -12Z',
        '#131823',
        'stroke="#536071" stroke-width=".7"',
      ) +
      (face ? bar(-5, -18, -3, -18, 1.6, ink) : disk(-3, -16, 2.4, skin)) +
      bar(4, -18, 5, -18, 1.5, ink) +
      '</g>',
  )
  const torso = group(
    x,
    y,
    rotation,
    path(
      'M-9 ' +
        size +
        ' C-8 26 -19 0 -8 -4 Q0 -9 ' +
        (shirt - 3) +
        ' -4 Q' +
        (shirt + 5) +
        ' 7 ' +
        (shirt - 2) +
        ' 24 L10 ' +
        size +
        'Z',
      lime,
    ) +
      path('M-9 ' + size + ' Q-11 20 -12 5 Q-6 21 6 ' + (size - 3) + 'Z', '#81b731') +
      path('M-3 12 L4 1 H8 L1 12Z M3 12 L7 6 L11 12 H8 L7 10 L6 12Z', '#324022') +
      rect(-10, size - 6, 21, 6, '#28313f', 1),
  )
  const far = r || [l[0] - 8, l[1] - 1, l[2] - 9, l[3], l[4]]
  const other = b || [a[0] - 5, a[1] - 2, a[2] - 5, a[3]]
  const load = (v) =>
    weight === 'pair'
      ? dumbbell(v[2], v[3])
      : weight === 'disk'
        ? disk(v[2], v[3], 10, ink) + disk(v[2], v[3], 8, steel) + disk(v[2], v[3], 3, lime)
        : ''
  return (
    leg(hx, hy, far, true, face) +
    arm(x, y, other, true, face) +
    load(other) +
    leg(hx, hy, l, false, face) +
    head +
    torso +
    arm(x, y, a, false, face) +
    load(a)
  )
}
const standing = { s: [93, 49], h: [92, 93], l: [94, 125, 93, 157], a: [99, 72, 99, 93] }

const plank = {
  h: [90, 119],
  s: [133, 107],
  l: [59, 135, 30, 148, 77],
  r: [55, 130, 25, 145, 77],
  a: [132, 132, 136, 160],
  b: [123, 130, 125, 160],
  tilt: 4,
}
const kneel = {
  h: [82, 108],
  s: [126, 108],
  l: [84, 154, 48, 154, 18],
  r: [73, 152, 40, 151, 18],
  a: [124, 135, 125, 160],
  b: [118, 134, 116, 159],
}
const supine = {
  s: [48, 145],
  h: [94, 148],
  l: [123, 122, 137, 157],
  r: [116, 121, 128, 157],
  a: [67, 157, 90, 160],
  b: [64, 147, 82, 148],
  tilt: 0,
}
const wide = {
  s: [100, 47],
  h: [100, 90],
  l: [121, 120, 141, 157],
  r: [79, 120, 59, 157],
  a: [119, 65, 102, 59],
  b: [81, 65, 98, 59],
  face: true,
}
function pose(id, end) {
  let p = standing,
    behind = '',
    front = ''
  switch (id) {
    case 'goblet':
    case 'squat': {
      const loaded = id === 'goblet'
      p = end
        ? {
            s: [100, 88],
            h: [72, 124],
            l: [108, 124, 93, 157],
            r: [99, 122, 84, 157],
            a: loaded ? [123, 103, 124, 92] : [122, 87, 144, 87],
          }
        : { ...standing, a: loaded ? [109, 70, 114, 56] : [101, 71, 100, 94] }
      if (loaded) front = dumbbell(p.a[2], p.a[3], 90)
      break
    }
    case 'bench':
      behind = bench(22, 119, 91, 42)
      p = {
        s: [53, 108],
        h: [98, 109],
        l: [132, 118, 129, 157],
        r: [123, 116, 117, 157],
        a: end ? [54, 84, 54, 59] : [79, 105, 75, 81],
        b: end ? [48, 84, 48, 59] : [72, 101, 68, 77],
        weight: 'disk',
      }
      break
    case 'row': {
      p = {
        s: [73, 65],
        h: [74, 107],
        l: [110, 112, 142, 139, -35],
        a: end ? [54, 81, 78, 88] : [96, 78, 118, 86],
      }
      behind =
        bench(48, 117, 47, 43) +
        bar(140, 149, 159, 122, 7) +
        bar(174, 54, 174, 161, 7) +
        pulley(171, 91) +
        bar(171, 91, p.a[2], p.a[3], 2, light)
      front = bar(p.a[2], p.a[3] - 6, p.a[2], p.a[3] + 6, 4, lime)
      break
    }
    case 'press':
      p = {
        ...wide,
        s: [100, 68],
        h: [100, 111],
        l: [123, 126, 126, 157],
        r: [77, 126, 74, 157],
        a: end ? [115, 45, 114, 22] : [136, 72, 135, 49],
        b: end ? [85, 45, 86, 22] : [64, 72, 65, 49],
        weight: 'pair',
      }
      behind = bench(73, 120, 54, 41)
      break
    case 'pull':
      p = {
        ...wide,
        s: [100, 75],
        h: [100, 119],
        l: [121, 129, 125, 157],
        r: [79, 129, 75, 157],
        a: end ? [134, 93, 135, 69] : [124, 53, 133, 33],
        b: end ? [66, 93, 65, 69] : [76, 53, 67, 33],
      }
      behind =
        bench(75, 129, 50, 32) +
        bar(38, 10, 38, 161, 6) +
        bar(38, 10, 100, 10, 6) +
        pulley(100, 10) +
        bar(100, 10, 100, p.a[3], 2, light)
      front = bar(58, p.a[3], 142, p.a[3], 4, steel)
      break
    case 'curl':
      p = { ...standing, a: end ? [95, 73, 105, 53] : [95, 73, 99, 95], weight: 'disk' }
      break
    case 'extension':
      p = { ...standing, s: [104, 51], a: end ? [107, 75, 112, 98] : [107, 75, 129, 73] }
      behind = bar(160, 14, 160, 161, 6) + pulley(155, 18) + bar(155, 18, p.a[2], p.a[3], 2, light)
      front = bar(p.a[2] - 6, p.a[3], p.a[2] + 6, p.a[3], 4, steel)
      break
    case 'hips':
      behind = bench(19, 115, 46, 45)
      p = {
        s: [55, 105],
        h: end ? [98, 108] : [87, 135],
        l: end ? [133, 114, 133, 157] : [118, 120, 133, 157],
        r: end ? [125, 113, 124, 157] : [111, 118, 124, 157],
        a: end ? [76, 101, 97, 102] : [74, 114, 89, 129],
        tilt: end ? 28 : 16,
      }
      front =
        disk(p.h[0], p.h[1] - 6, 16, ink) +
        disk(p.h[0], p.h[1] - 6, 13, steel) +
        disk(p.h[0], p.h[1] - 6, 5, lime)
      break
    case 'legs':
      p = {
        s: [40, 103],
        h: [68, 138],
        l: end ? [99, 111, 136, 95, -60] : [74, 99, 108, 116, -60],
        a: [44, 126, 61, 141],
        tilt: 15,
      }
      behind =
        bar(18, 94, 63, 155, 10) +
        bar(64, 155, 98, 155, 10) +
        bar(75, 159, 179, 82, 5) +
        bar(p.l[2] - 4, p.l[3] - 23, p.l[2] + 26, p.l[3] + 19, 7)
      break
    case 'hinge':
      p = end
        ? { s: [105, 91], h: [63, 100], l: [93, 123, 93, 157], a: [106, 114, 106, 137] }
        : { ...standing, a: [101, 71, 106, 94] }
      p.weight = 'disk'
      break
    case 'toe':
    case 'calves':
      p = end ? { s: [93, 42], h: [92, 86], l: [94, 118, 97, 150, 32], a: [99, 65, 99, 86] } : standing
      if (id === 'calves') p = { ...p, weight: 'disk' }
      break
    case 'legcurl':
      p = {
        s: [137, 104],
        h: [92, 104],
        l: end ? [58, 108, 68, 76, 178] : [58, 108, 25, 109, 86],
        r: end ? [55, 106, 62, 74, 178] : [55, 104, 21, 105, 86],
        a: [157, 115, 149, 133],
        b: [155, 111, 142, 125],
      }
      behind = bench(63, 115, 84, 45) + bar(56, 108, p.l[2], p.l[3], 4)
      front = disk(p.l[2], p.l[3] - 5, 9, steel) + disk(p.l[2], p.l[3] - 5, 4, ink)
      break
    case 'push':
      p = end
        ? {
            ...plank,
            h: [91, 142],
            s: [134, 136],
            l: [59, 146, 27, 148, 77],
            r: [54, 143, 22, 145, 77],
            a: [108, 137, 123, 160],
            b: [100, 133, 116, 160],
          }
        : plank
      break
    case 'wall':
      behind = bar(155, 12, 155, 162, 6)
      p = end
        ? { s: [129, 65], h: [106, 101], l: [87, 127, 68, 157], a: [128, 89, 151, 74] }
        : { s: [104, 53], h: [89, 95], l: [78, 126, 68, 157], a: [128, 59, 151, 65] }
      break
    case 'tap':
      p = end ? { ...plank, a: [117, 126, 126, 108], b: [137, 130, 137, 160] } : plank
      break
    case 'dog':
      p = end ? { ...kneel, l: [49, 108, 18, 108, 86], b: [150, 99, 179, 93] } : kneel
      break
    case 'superman':
      p = end
        ? {
            s: [127, 129],
            h: [87, 149],
            l: [56, 137, 24, 123, 110],
            a: [149, 119, 170, 110],
            b: [146, 115, 166, 107],
          }
        : { s: [131, 146], h: [88, 149], l: [55, 152, 23, 151, 87], a: [154, 153, 177, 155] }
      break
    case 'pike':
      p = end
        ? {
            h: [97, 93],
            s: [119, 125],
            a: [97, 135, 113, 160],
            b: [101, 126, 126, 160],
            l: [72, 121, 48, 148, 65],
          }
        : { h: [90, 81], s: [120, 114], a: [132, 135, 144, 160], l: [66, 113, 46, 148, 68] }
      break
    case 'lunge':
      p = end
        ? {
            s: [108, 73],
            h: [101, 116],
            l: [137, 119, 139, 157],
            r: [83, 147, 45, 148, 68],
            a: [126, 87, 119, 66],
          }
        : { ...standing, s: [137, 49], h: [137, 93], l: [139, 125, 139, 157], a: [155, 61, 150, 41] }
      break
    case 'bridge':
      p = end
        ? { ...supine, h: [89, 129], l: [123, 118, 137, 157], r: [115, 118, 128, 157], tilt: 25 }
        : supine
      break
    case 'sidestep':
      p = end
        ? {
            s: [124, 75],
            h: [124, 117],
            l: [150, 123, 151, 157],
            r: [83, 136, 49, 157],
            a: [142, 92, 126, 82],
            b: [106, 92, 121, 82],
            face: true,
          }
        : wide
      break
    case 'kicks':
      p = end ? { ...kneel, l: [47, 107, 46, 74, 180] } : kneel
      break
    default:
      throw Error('Missing exercise')
  }
  return behind + athlete(p) + front
}
export function illustration(id, end = true) {
  return (
    '<svg class="pose" viewBox="0 0 200 180" aria-hidden="true" focusable="false">' +
    disk(100, 88, 70, '#27302a') +
    bar(10, 165, 190, 165, 2, '#516058') +
    '<ellipse cx="100" cy="165" rx="69" ry="3" fill="#0c0f13"/>' +
    pose(id, end) +
    '</svg>'
  )
}

// Turkish and English equipment, focus, setup and movement notes.
export const guides = {
  goblet: [
    'Dambıl',
    'Dumbbell',
    'Ön bacak ve kalça',
    'Quads and glutes',
    'Dambılı iki elinle göğsüne yakın tut. Ayak tabanlarını yere bas.',
    'Hold one dumbbell close to your chest with both hands. Keep your feet planted.',
    'Dizlerini ayak uçlarınla aynı yönde bük. Rahat bir derinliğe inip kontrollü kalk.',
    'Bend your knees in line with your toes. Lower to a comfortable depth, then stand smoothly.',
  ],
  bench: [
    'Dambıl ve sehpa',
    'Dumbbells and bench',
    'Göğüs ve arka kol',
    'Chest and triceps',
    'Ayaklarını yere bas. Dambılları göğüs hizanda tut, bileklerini dirseklerin üzerinde hizala.',
    'Plant your feet. Hold the weights at chest level with wrists over elbows.',
    'Dambılları yukarı it. Omuzlarını sehpada tutarak yavaşça indir.',
    'Press up. Keep your shoulders against the bench as you lower slowly.',
  ],
  row: [
    'Kablo istasyonu',
    'Cable station',
    'Sırt ve ön kol',
    'Back and biceps',
    'Dizlerin hafif bükülü olsun. Dik otur ve tutacağı iki elinle kavra.',
    'Sit tall with soft knees and hold the handle with both hands.',
    'Dirseklerini geriye çekerek tutacağı karnına yaklaştır. Gövdeni sallamadan geri bırak.',
    'Drive your elbows back to draw the handle toward your abdomen. Return without rocking.',
  ],
  press: [
    'Dambıl ve sehpa',
    'Dumbbells and bench',
    'Omuz ve arka kol',
    'Shoulders and triceps',
    'Dik otur. Dambılları omuz hizasına al ve bileklerini dirseklerin üzerinde tut.',
    'Sit tall with the dumbbells at shoulder level and wrists stacked over elbows.',
    'Belini aşırı çukurlaştırmadan yukarı it. Kontrollü biçimde omuz hizasına dön.',
    'Press overhead without arching your back. Lower under control to your shoulders.',
  ],
  pull: [
    'Üst makara',
    'Lat pulldown machine',
    'Sırt ve ön kol',
    'Back and biceps',
    'Diz desteğini ayarla. Barı omuzlarından biraz geniş tut ve göğsünü açık bırak.',
    'Adjust the thigh pad. Grip slightly wider than your shoulders and keep your chest tall.',
    'Dirseklerini aşağı çekerek barı üst göğsüne yaklaştır. Kollarını yavaşça uzat.',
    'Pull your elbows down to bring the bar toward your upper chest. Slowly extend your arms.',
  ],
  curl: [
    'Dambıl',
    'Dumbbells',
    'Ön kol',
    'Biceps',
    'Kollarını iki yana bırak. Dirseklerini gövdene yakın tut.',
    'Let the weights hang by your sides. Keep your elbows close to your torso.',
    'Gövdeni sallamadan dirseklerini bük. Ağırlıkları yavaşça aşağı indir.',
    'Bend your elbows without swinging. Slowly lower the weights.',
  ],
  extension: [
    'Kablo istasyonu',
    'Cable station',
    'Arka kol',
    'Triceps',
    'Üst makaraya dön. Dirseklerini yanlarına yakın tutarak barı kavra.',
    'Face the high pulley. Grip the bar with elbows tucked close to your sides.',
    'Üst kollarını sabit tutup barı aşağı it. Dirseklerini kontrollü bükerek geri dön.',
    'Hold your upper arms still and press down. Bend your elbows slowly to return.',
  ],
  hips: [
    'Bar ve sehpa',
    'Barbell and bench',
    'Kalça',
    'Glutes',
    'Sabit sehpaya sırtının üstünü daya. Pedi olan barı kalçana yerleştir, ayaklarını yere bas.',
    'Rest your upper back on a stable bench. Position a padded bar across your hips and plant your feet.',
    'Kalçanı omuz ve dizlerinle hizalanana kadar kaldır. Belini aşırı germeden geri in.',
    'Raise your hips until shoulders, hips and knees line up. Lower without arching your back.',
  ],
  legs: [
    'Bacak press makinesi',
    'Leg press machine',
    'Ön bacak ve kalça',
    'Quads and glutes',
    'Sırtını mindere daya. Ayaklarını platforma omuz genişliğinde yerleştir.',
    'Set your back against the pad and plant your feet shoulder-width apart on the plate.',
    'Dizlerini kilitlemeden platformu it. Kalçan minderden kalkmadan yavaşça geri dön.',
    'Push the plate away without locking your knees. Return slowly with your hips on the pad.',
  ],
  hinge: [
    'Dambıl',
    'Dumbbells',
    'Arka bacak ve kalça',
    'Hamstrings and glutes',
    'Dambılları uyluklarının önünde tut. Dizlerini hafifçe bük.',
    'Hold the weights in front of your thighs with a slight bend in your knees.',
    'Kalçanı geriye gönder, ağırlıkları bacaklarına yakın indir. Sırtının doğal eğrisini koruyarak doğrul.',
    'Hinge back at your hips with the weights close to your legs. Stand back up with a neutral spine.',
  ],
  calves: [
    'Dambıl',
    'Dumbbells',
    'Baldır',
    'Calves',
    'Ayaklarını kalça genişliğinde aç. Hafif dambılları yanlarında tut.',
    'Stand with feet hip-width apart and light dumbbells at your sides.',
    'Topuklarını kaldır, kısa bir an bekle ve yavaşça indir. Ayak bileklerini yana yatırma.',
    'Lift your heels, pause and lower slowly. Keep your ankles from rolling out.',
  ],
  legcurl: [
    'Bacak bükme makinesi',
    'Leg curl machine',
    'Arka bacak',
    'Hamstrings',
    'Dizlerini makinenin dönme ekseniyle hizala. Silindiri topuklarının hemen üstüne ayarla.',
    'Line your knees up with the machine pivot. Set the roller just above your heels.',
    'Kalçanı minderden kaldırmadan dizlerini bük. Ağırlığı kontrollü biçimde indir.',
    'Curl your heels up with hips on the pad. Lower the weight steadily.',
  ],
  push: [
    'Ekipmansız',
    'Bodyweight',
    'Göğüs ve arka kol',
    'Chest and triceps',
    'Ellerin omuzlarından biraz geniş olsun. Başından topuklarına kadar düz bir çizgi oluştur.',
    'Place hands slightly wider than shoulders. Keep a straight line from head to heels.',
    'Dirseklerini hafifçe geriye bükerek göğsünü indir. Gövdeni tek parça halinde yukarı it.',
    'Angle your elbows slightly back as your chest lowers. Press up as one unit.',
  ],
  wall: [
    'Duvar',
    'Wall',
    'Göğüs ve arka kol',
    'Chest and triceps',
    'Sağlam bir duvara dön. Ellerini omuz hizasına koy ve geriye küçük bir adım at.',
    'Face a sturdy wall. Place hands at shoulder height and step back slightly.',
    'Vücudunu düz tutarak dirseklerini bük. Duvarı iterek başlangıca dön.',
    'Bend your elbows with your body straight. Press the wall away to return.',
  ],
  tap: [
    'Ekipmansız',
    'Bodyweight',
    'Karın ve omuz',
    'Core and shoulders',
    'Ellerini omuzlarının altına yerleştir. Denge için ayaklarını biraz aç.',
    'Start with hands under shoulders. Widen your feet slightly for balance.',
    'Kalçanı döndürmeden bir elinle karşı omzuna dokun. Elini indirip diğer tarafa geç.',
    'Tap your opposite shoulder without twisting your hips. Replace the hand and switch sides.',
  ],
  dog: [
    'Ekipmansız',
    'Bodyweight',
    'Karın ve kalça',
    'Core and glutes',
    'Ellerin omuzlarının, dizlerin kalçanın altında olacak şekilde dört ayak üzerine gel.',
    'Start on all fours with hands under shoulders and knees under hips.',
    'Bir kolunu ve karşı bacağını uzat. Kalçanı düz tut, geri dön ve taraf değiştir.',
    'Extend one arm and the opposite leg. Keep hips level, return and switch sides.',
  ],
  superman: [
    'Ekipmansız',
    'Bodyweight',
    'Sırt ve kalça',
    'Back and glutes',
    'Yüzüstü yat. Kollarını ileri uzat ve bakışını yerde tut.',
    'Lie face down with your arms reaching forward and your gaze down.',
    'Kollarını ve bacaklarını yerden hafifçe kaldır. Boynunu zorlamadan yavaşça geri bırak.',
    'Lift arms and legs slightly. Keep your neck relaxed and lower slowly.',
  ],
  pike: [
    'Ekipmansız',
    'Bodyweight',
    'Omuz ve arka kol',
    'Shoulders and triceps',
    'Ellerini yere koy. Kalçanı yukarı kaldırarak gövdenle ters V oluştur.',
    'Place hands on the floor. Lift your hips to form an inverted V.',
    'Dirseklerini bükerek başını yere yaklaştır. Başına yük vermeden ellerinle iterek yüksel.',
    'Bend your elbows to lower your head toward the floor. Press back up without bearing weight on your head.',
  ],
  squat: [
    'Ekipmansız',
    'Bodyweight',
    'Ön bacak ve kalça',
    'Quads and glutes',
    'Ayaklarını rahat bir genişlikte aç. Topuklarını yere bas.',
    'Stand with a comfortable stance and heels on the floor.',
    'Kalçanı geriye ve aşağıya gönder. Dizlerini ayak uçlarınla aynı yönde tutarak doğrul.',
    'Sit your hips back and down. Stand up with knees tracking in line with your toes.',
  ],
  lunge: [
    'Ekipmansız',
    'Bodyweight',
    'Ön bacak ve kalça',
    'Quads and glutes',
    'Dik dur. Ağırlığını dengeli dağıt ve bir ayağınla geriye adım at.',
    'Stand tall with your balance centered and take one step back.',
    'Her iki dizini bük. Ön ayağınla yeri iterek geri dön ve taraf değiştir.',
    'Bend both knees. Push through the front foot to stand, then switch sides.',
  ],
  bridge: [
    'Ekipmansız',
    'Bodyweight',
    'Kalça',
    'Glutes',
    'Sırtüstü yat. Dizlerini bük, ayak tabanlarını yere koy.',
    'Lie on your back with knees bent and feet flat.',
    'Ayaklarınla yere basarak kalçanı kaldır. Belini aşırı germeden kontrollü in.',
    'Press through your feet to lift your hips. Lower steadily without arching your back.',
  ],
  sidestep: [
    'Ekipmansız',
    'Bodyweight',
    'İç bacak ve kalça',
    'Inner thighs and glutes',
    'Ayaklarını geniş aç. Ayak uçlarını öne doğru çevir.',
    'Take a wide stance with your toes facing forward.',
    'Kalçanı geriye alıp bir dizini bük. Diğer bacağını uzat, merkeze dön ve taraf değiştir.',
    'Sit back over one bent knee. Keep the other leg long, return to center and switch sides.',
  ],
  kicks: [
    'Ekipmansız',
    'Bodyweight',
    'Kalça',
    'Glutes',
    'Dört ayak üzerinde sırtının doğal eğrisini koru.',
    'Start on all fours with a neutral spine.',
    'Dizini bükülü tutarak topuğunu yukarı kaldır. Kalçanı döndürmeden indir ve taraf değiştir.',
    'With your knee bent, lift your heel upward. Lower without rotating your hips and switch sides.',
  ],
  toe: [
    'Ekipmansız',
    'Bodyweight',
    'Baldır',
    'Calves',
    'Ayaklarını kalça genişliğinde aç. Gerekiyorsa dengeni korumak için duvardan destek al.',
    'Stand with feet hip-width apart. Use a wall for balance if needed.',
    'Topuklarını yavaşça kaldır. Parmak köklerinde dengeni bulup kontrollü olarak geri in.',
    'Lift your heels slowly. Balance on the balls of your feet and lower under control.',
  ],
}
