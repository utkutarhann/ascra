// Two-tone, 64px equipment symbols. Only fixed path data enters SVG.
const shapes = {
  machine: [
    'M11 53h43M18 51V12h28v39M26 52V36l9-12M26 43h16v9',
    'M13 20h10m18 0h10M23 15v12m18-12v12M27 40h12',
  ],
  pull: ['M9 53h46M28 53V10h22v42M37 26h10v21H37zM16 52V39h10', 'M8 18l7-5h21l6 5M17 37h9M40 31h4m-4 6h4'],
  leg: ['M8 53h48M21 52l31-33M14 50l30-32M10 33l5 13 14 3M47 20l6-6', 'M35 10l20 20M12 31l6 12h11M36 29l5 5'],
  dumbbell: [
    'M7 46l4-4m9-1L42 19m10 1l5-5M14 50l5 5M47 11l5 5',
    'M9 35l19 19M15 29l19 19M30 16l19 19M36 10l19 19',
  ],
  bar: ['M7 51h50M12 51V10m40 41V10M12 14h40M21 50V39h22v11', 'M6 26h52M18 20v12m28-12v12M24 38h16'],
  bell: [
    'M20 28C9 2 55 2 44 28M26 26C21 9 43 9 38 26',
    'M22 26h20c13 6 12 22 3 28H19c-9-6-10-22 3-28ZM22 40q0-5 5-6',
  ],
  cable: [
    'M9 54h46M14 52V10h36v42M20 51V18l10 12M44 51V18L34 30',
    'M23 13h18M26 35l5-5m7 5-5-5M12 22h7m26 0h7',
  ],
  run: ['M10 49h42l4-7H13zM47 42l-8-25h12M22 24h19', 'M34 16l15-4M16 40h32M27 30l-9 4'],
  bike: [
    'M8 54h48M22 52l8-13-8-20M29 39l17-16 6 29M46 23l-5-11',
    'M16 18h12M36 11h16M21 40a8 8 0 1 0 16 0a8 8 0 1 0-16 0M29 40l10 4',
  ],
  personal: ['M12 51h40M17 51V15h30v36M8 26h48M24 38h16v11', 'M12 20v12m40-12v12M26 26h12M32 20v12'],
}
export function machineArt(type) {
  const [base, accent] = shapes[type] || shapes.personal
  const color = type === 'run' || type === 'bike' ? '#6ee7d0' : type === 'personal' ? '#ffbd78' : '#c1fa54'
  return (
    '<svg class="pose gear-art" viewBox="0 0 64 60" fill="none" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="32" cy="31" r="24" fill="' +
    color +
    '" opacity=".07"/><path stroke="#a3b1bf" d="' +
    base +
    '"/><path stroke="' +
    color +
    '" d="' +
    accent +
    '"/></svg>'
  )
}
