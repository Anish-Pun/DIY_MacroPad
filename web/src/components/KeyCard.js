import { KEYS } from '../core/constants.js'

const POSITION_ICONS = ['MicOff', 'Volume2', 'Volume1', 'Globe', 'Headphones', 'Zap']

const APP_ICONS = {
  1: 'Volume2', 2: 'Volume1', 4: 'VolumeX', 8: 'Play',
  16: 'SkipForward', 32: 'SkipBack', 64: 'Square',
  0x20: 'Space', 0xB0: 'CornerDownLeft', 0xB1: 'XCircle',
  0xB2: 'Delete', 0xB3: 'ArrowRightToLine', 0xD4: 'Trash2',
}

function hasSpecificIcon(value) {
  return !!(APP_ICONS[value] || (value >= 0xC2 && value <= 0xCD))
}

function specificIcon(value) {
  if (APP_ICONS[value]) return APP_ICONS[value]
  if (value >= 0xC2 && value <= 0xCD) return 'FunctionSquare'
  return ''
}

function keyLabel(value) {
  const k = KEYS.find(k => k.value === value)
  return k ? k.label : ''
}

function isImageIcon(icon) {
  return icon && (icon.startsWith('data:image/') || icon.startsWith('app:'))
}

function iconSrc(icon) {
  if (icon.startsWith('app:')) return `/icons/${icon.slice(4)}.svg`
  return icon
}

export function renderKeyCard(sw, index) {
  const t = sw.type || 0
  const isEmpty = t === 1 ? !(sw.text && sw.text.trim()) : (!sw.key || sw.key === 0)
  const customIcon = sw.icon
  const icon = isEmpty ? 'Plus' : customIcon || (t === 1 ? 'Terminal' : (hasSpecificIcon(sw.key) ? specificIcon(sw.key) : POSITION_ICONS[index]))
  let label
  if (isEmpty) label = 'Empty'
  else if (t === 1 && sw.text) label = sw.text
  else label = keyLabel(sw.key) || '—'

  return `
    <div class="app-tile ${isEmpty ? 'empty' : ''}" data-index="${index}">
      <div class="app-tile-inner">
        <div class="app-tile-icon">
          ${isImageIcon(icon)
            ? `<img src="${iconSrc(icon)}" width="40" height="40" alt="">`
            : `<i data-lucide="${icon}" width="40" height="40"></i>`}
        </div>
        <span class="app-tile-label">${label}</span>
      </div>
    </div>
  `
}

export function attachKeyCardEvents(keymap, openEditor) {
  document.querySelectorAll('.app-tile').forEach(el => {
    el.addEventListener('click', () => {
      const i = parseInt(el.dataset.index)
      openEditor(i, keymap)
    })
  })
}

export function refreshKeyCard(index, sw) {
  const el = document.querySelector(`.app-tile[data-index="${index}"]`)
  if (!el) return
  const t = sw.type || 0
  const isEmpty = t === 1 ? !(sw.text && sw.text.trim()) : (!sw.key || sw.key === 0)
  const customIcon = sw.icon
  const icon = isEmpty ? 'Plus' : customIcon || (t === 1 ? 'Terminal' : (hasSpecificIcon(sw.key) ? specificIcon(sw.key) : POSITION_ICONS[index]))
  let label
  if (isEmpty) label = 'Empty'
  else if (t === 1 && sw.text) label = sw.text
  else label = keyLabel(sw.key) || '—'
  el.className = `app-tile ${isEmpty ? 'empty' : ''}`

  const iconWrap = el.querySelector('.app-tile-icon')
  iconWrap.innerHTML = isImageIcon(icon)
    ? `<img src="${iconSrc(icon)}" width="40" height="40" alt="">`
    : `<i data-lucide="${icon}" width="40" height="40"></i>`

  el.querySelector('.app-tile-label').textContent = label
}
