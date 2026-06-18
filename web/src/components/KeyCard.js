import { KEYS } from '../core/constants.js'

const APP_ICONS = {
  1: 'volume-2',
  2: 'volume-1',
  4: 'volume-x',
  8: 'play',
  16: 'skip-forward',
  32: 'skip-back',
  64: 'square',
  0x20: 'space',
  0xB0: 'corner-down-left',
  0xB1: 'x-circle',
  0xB2: 'delete',
  0xB3: 'arrow-right-to-line',
  0xD4: 'trash-2',
}

function appIcon(value) {
  if (!value || value === 0) return 'plus'
  if (APP_ICONS[value]) return APP_ICONS[value]
  if (value >= 0xC2 && value <= 0xCD) return 'function-square'
  if (value >= 65 && value <= 90) return 'text-cursor-input'
  if (value >= 48 && value <= 57) return 'hash'
  return 'keyboard'
}

function keyLabel(value) {
  const k = KEYS.find(k => k.value === value)
  return k ? k.label : ''
}

export function renderKeyCard(sw, index) {
  const isEmpty = !sw.key || sw.key === 0
  const icon = isEmpty ? 'plus' : appIcon(sw.key)
  const label = isEmpty ? 'Empty' : (keyLabel(sw.key) || '—')

  return `
    <div class="app-tile ${isEmpty ? 'empty' : ''}" data-index="${index}">
      <div class="app-tile-inner">
        <div class="app-tile-icon"><i data-lucide="${icon}" width="40" height="40"></i></div>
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
  const isEmpty = !sw.key || sw.key === 0
  const icon = isEmpty ? 'plus' : appIcon(sw.key)
  const label = isEmpty ? 'Empty' : (keyLabel(sw.key) || '—')
  el.className = `app-tile ${isEmpty ? 'empty' : ''}`
  const iconEl = el.querySelector('[data-lucide]')
  if (iconEl) iconEl.setAttribute('data-lucide', icon)
  el.querySelector('.app-tile-label').textContent = label
}
