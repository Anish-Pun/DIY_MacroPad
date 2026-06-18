import { ACTION_TYPES, MODIFIERS, KEYS, MEDIA_KEYS } from '../core/constants.js'
import { findIdx, optionsHtml } from '../core/utils.js'
import { refreshKeyCard } from './KeyCard.js'
import * as Lucide from 'lucide'

export function openActionEditor(index, keymap) {
  const sw = keymap[index]

  const overlay = document.createElement('div')
  overlay.className = 'overlay'
  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <div class="modal-header-left">
          <span class="modal-chip">SW${index}</span>
          <h2>Assign Action</h2>
        </div>
        <button class="modal-close" id="modalClose">
          <i data-lucide="X" width="14" height="14"></i>
        </button>
      </div>

      <div class="modal-tabs-wrap">
        <div class="action-tabs" id="actionTabs">
          ${ACTION_TYPES.map((t, i) => `
            <button class="action-tab${i === 0 ? ' active' : ''}" data-tab="${t.id}">
              <i data-lucide="${t.icon}" width="13" height="13"></i>
              ${t.label}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="modal-body">

        <div class="action-panel active" data-panel="keyboard">
          <div class="modal-field">
            <label>Modifier</label>
            <select id="editMod">
              ${optionsHtml(MODIFIERS, findIdx(MODIFIERS, sw.mod))}
            </select>
          </div>
          <div class="modal-field">
            <label>Key</label>
            <select id="editKey">
              ${optionsHtml(KEYS, findIdx(KEYS, sw.key))}
            </select>
          </div>
        </div>

        <div class="action-panel" data-panel="media">
          <div class="modal-field">
            <label>Action</label>
            <select id="editMedia">
              ${MEDIA_KEYS.map((mk, i) =>
                `<option value="${i}">${mk.label}</option>`
              ).join('')}
            </select>
          </div>
          <p class="modal-note">Media keys require firmware support (coming soon).</p>
        </div>

        <div class="action-panel" data-panel="text">
          <div class="placeholder-panel">
            <i data-lucide="TextCursorInput" width="36" height="36"></i>
            <span class="placeholder-title">Text Macros</span>
            <span class="placeholder-desc">Type pre-defined text with a single press</span>
            <span class="placeholder-badge">Coming Soon</span>
          </div>
        </div>

        <div class="action-panel" data-panel="app">
          <div class="placeholder-panel">
            <i data-lucide="Terminal" width="36" height="36"></i>
            <span class="placeholder-title">Launch Applications</span>
            <span class="placeholder-desc">Open apps like Chrome, Figma, or Spotify</span>
            <span class="placeholder-badge">Coming Soon</span>
          </div>
        </div>

        <div class="action-panel" data-panel="discord">
          <div class="placeholder-panel">
            <i data-lucide="Headphones" width="36" height="36"></i>
            <span class="placeholder-title">Discord Actions</span>
            <span class="placeholder-desc">Mute, deafen, push-to-talk, and more</span>
            <span class="placeholder-badge">Coming Soon</span>
          </div>
        </div>

      </div>

      <div class="modal-footer">
        <button class="btn btn-secondary" id="cancelBtn">Cancel</button>
        <button class="btn btn-primary" id="applyBtn">
          Apply
        </button>
      </div>
    </div>
  `

  document.body.appendChild(overlay)
  Lucide.createIcons({ icons: Lucide.icons, attrs: { 'stroke-width': 2 } })

  attachModalEvents(overlay, index, keymap)
}

function attachModalEvents(overlay, index, keymap) {
  document.getElementById('modalClose').addEventListener('click', () => overlay.remove())
  document.getElementById('cancelBtn').addEventListener('click', () => overlay.remove())
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove() })

  document.querySelectorAll('.action-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.action-tab').forEach(t => t.classList.remove('active'))
      document.querySelectorAll('.action-panel').forEach(p => p.classList.remove('active'))
      tab.classList.add('active')
      document.querySelector(`[data-panel="${tab.dataset.tab}"]`).classList.add('active')
    })
  })

  document.getElementById('applyBtn').addEventListener('click', () => {
    const activeTab = document.querySelector('.action-tab.active')
    const tabId = activeTab.dataset.tab

    if (tabId === 'keyboard') {
      const modEl = document.getElementById('editMod')
      const keyEl = document.getElementById('editKey')
      keymap[index].mod = MODIFIERS[parseInt(modEl.value)].value
      keymap[index].key = KEYS[parseInt(keyEl.value)].value
    }

    overlay.remove()
    refreshKeyCard(index, keymap[index])
  })
}
