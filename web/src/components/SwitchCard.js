import { MODIFIERS, KEYS } from '../constants.js'
import { findIdx, optionsHtml } from '../utils.js'

export function renderSwitchCard(sw, index) {
  const modIdx = findIdx(MODIFIERS, sw.mod)
  const keyIdx = findIdx(KEYS, sw.key)

  return `
    <div class="switch-card" data-index="${index}">
      <span class="switch-idx">${index}</span>
      <span class="switch-pin">GP${sw.pin}</span>
      <div class="switch-controls">
        <select data-role="mod" data-index="${index}">
          ${optionsHtml(MODIFIERS, modIdx)}
        </select>
        <select data-role="key" data-index="${index}">
          ${optionsHtml(KEYS, keyIdx)}
        </select>
      </div>
    </div>
  `
}

export function attachCardEvents(keymap) {
  document.querySelectorAll('select[data-role="mod"]').forEach(el => {
    el.addEventListener('change', () => {
      const i = parseInt(el.dataset.index)
      keymap[i].mod = MODIFIERS[parseInt(el.value)].value
    })
  })

  document.querySelectorAll('select[data-role="key"]').forEach(el => {
    el.addEventListener('change', () => {
      const i = parseInt(el.dataset.index)
      keymap[i].key = KEYS[parseInt(el.value)].value
    })
  })
}
