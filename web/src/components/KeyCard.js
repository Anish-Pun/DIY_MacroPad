import {
  escapeHtml, isAssigned, actionSummary, displayName, iconHtml,
  findShortcutPreset, findAppPreset,
} from '../core/utils.js'

const KEY_ICONS = {
  0x20: 'Space', 0xB0: 'CornerDownLeft', 0xB1: 'CircleX', 0xB2: 'Delete', 0xB3: 'ArrowRightToLine',
  0xD4: 'Trash2', 0xDA: 'ArrowUp', 0xD9: 'ArrowDown', 0xD8: 'ArrowLeft', 0xD7: 'ArrowRight',
  0xCE: 'Camera',
}

// Icon used when the user hasn't picked one
export function autoIcon(sw) {
  if ((sw.type || 0) === 1) return findAppPreset(sw.text)?.icon || 'AppWindow'
  const preset = findShortcutPreset(sw.mod || 0, sw.key || 0)
  if (preset) return preset.icon
  if (KEY_ICONS[sw.key]) return KEY_ICONS[sw.key]
  if ((sw.key >= 0xC2 && sw.key <= 0xCD) || (sw.key >= 0xF0 && sw.key <= 0xFB)) return 'SquareFunction'
  return 'Keyboard'
}

export function renderKeyCard(sw, index) {
  if (!isAssigned(sw)) {
    return `
      <button class="app-tile empty" data-index="${index}" title="Key ${index + 1}: not assigned">
        <span class="app-tile-num">${index + 1}</span>
        <div class="app-tile-inner">
          <div class="app-tile-icon"><i data-lucide="Plus" width="40" height="40"></i></div>
          <span class="app-tile-label">Assign key</span>
        </div>
      </button>
    `
  }

  const name = displayName(sw)
  const summary = actionSummary(sw)
  const hint = summary && summary !== name ? summary : ''
  return `
    <button class="app-tile" data-index="${index}" title="Key ${index + 1}: ${escapeHtml(name)}${hint ? ` (${escapeHtml(hint)})` : ''}">
      <span class="app-tile-num">${index + 1}</span>
      <div class="app-tile-inner">
        <div class="app-tile-icon">${iconHtml(sw.icon || autoIcon(sw), 40)}</div>
        <span class="app-tile-label">${escapeHtml(name)}</span>
        ${hint ? `<span class="app-tile-hint">${escapeHtml(hint)}</span>` : ''}
      </div>
    </button>
  `
}

export function attachKeyCardEvents(onOpen) {
  document.querySelectorAll('.app-tile').forEach(el => {
    el.addEventListener('click', () => onOpen(parseInt(el.dataset.index)))
  })
}
