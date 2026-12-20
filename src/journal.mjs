import { icon, mark } from './graphics.mjs'
export function journalHTML(t, home, native = false) {
  const symbols = [
    'UserRound',
    'Dumbbell',
    'House',
    'History',
    'ChartNoAxesCombined',
    'Settings2',
    'LockKeyhole',
    'LockKeyholeOpen',
    'ShieldCheck',
    'ArrowRight',
    'ArrowLeft',
    'ArrowUpRight',
    'Check',
    'CheckCheck',
    'CircleCheck',
    'CalendarDays',
    'ChevronLeft',
    'ChevronRight',
    'Clock3',
    'Plus',
    'Minus',
    'X',
    'Target',
    'Zap',
    'CloudOff',
    'CircleAlert',
    'CircleHelp',
    'Timer',
    'Trash2',
    'Download',
    'Upload',
    'ListFilter',
    'Repeat2',
    'NotebookPen',
    'Pencil',
    'Play',
    'Eye',
    'EyeOff',
    'Wrench',
    'ListChecks',
    'BicepsFlexed',
    'Activity',
    'CalendarRange',
    'TrendingUp',
    'Search',
    'HardDrive',
    'KeyRound',
    'BookOpen',
    'FileSpreadsheet',
    'Smartphone',
    'Ellipsis',
    'RotateCcw',
    'PanelTop',
    'Globe2',
    'ArrowDownToLine',
  ]
  return `<div id="shell">
   <div class="j-top">${native ? '<span class="logo">' + mark + 'Ascra</span>' : `<a href="${home}" class="logo">${mark}Ascra</a>`}<div class="journal-tools">${native ? '' : `<a class="account-access" target="_blank" rel="noopener" href="${t('/tr/account', '/account')}" aria-label="${t('Hesabım · Yeni sekmede aç', 'Account · Opens in a new tab')}">${icon('UserRound')}</a>`}<div id="j-controls"></div><div id="ui-language" role="group"></div></div></div>
   <div class="j-notice" role="alert" hidden></div><div id="workspace" aria-busy="true"><p class="loading">${t('Günlük açılıyor…', 'Opening journal…')}</p>
     <noscript>${t('Günlük için JavaScript gerekli.', 'Enable JavaScript to use the journal.')}</noscript></div>
   <div id="j-tabs" role="navigation" aria-label="${t('Günlük bölümleri', 'Journal sections')}"></div>
   <div class="toast" role="status"></div>
   <dialog id="sheet" aria-labelledby="sheet-title"></dialog>
   <template id="journal-icons">${symbols.map((n) => `<span data-name="${n}">${icon(n)}</span>`).join('')}</template>
 </div>`
}
