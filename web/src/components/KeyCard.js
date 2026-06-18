import { SWITCH_COLORS, KEYS } from '../core/constants.js'

function keyLabel(value) {
  const k = KEYS.find(k => k.value === value)
  return k ? k.label : ''
}

function keyIcon(value) {
  if (!value || value === 0) return 'plus'
  if (value === 0xB0) return 'corner-down-left'
  if (value === 0xB3) return 'arrow-right-to-line'
  if (value === 0xB1) return 'x-circle'
  if (value === 0xB2) return 'delete'
  if (value === 0x20) return 'space'
  if (value === 0xD4) return 'trash-2'
  if (value >= 0xC2 && value <= 0xCD) return 'function-square'
  if (value >= 65 && value <= 90) return 'text-cursor-input'
  if (value >= 48 && value <= 57) return 'hash'
  return 'keyboard'
}

export function renderKeyCard(sw, index) {
  const isEmpty = !sw.key || sw.key === 0
  const c = SWITCH_COLORS[index % SWITCH_COLORS.length]
  const icon = isEmpty ? 'plus' : keyIcon(sw.key)
  const label = isEmpty ? 'Empty' : (keyLabel(sw.key) || '—')

  return `
    <div class="app-tile ${isEmpty ? 'empty' : ''}" data-index="${index}" style="--tile-from:${c.from};--tile-to:${c.to}">
      <div class="app-tile-inner">
        <i data-lucide="${icon}" width="36" height="36"></i>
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
  const icon = isEmpty ? 'plus' : keyIcon(sw.key)
  const label = isEmpty ? 'Empty' : (keyLabel(sw.key) || '—')
  el.className = `app-tile ${isEmpty ? 'empty' : ''}`
  const iconEl = el.querySelector('[data-lucide]')
  if (iconEl) iconEl.setAttribute('data-lucide', icon)
  el.querySelector('.app-tile-label').textContent = label
}
