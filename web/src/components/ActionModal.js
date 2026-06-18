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
        <h2>Edit Switch #${index}</h2>
        <button class="modal-close" id="modalClose">
          <i data-lucide="x" width="14" height="14"></i>
        </button>
      </div>
      <div class="modal-body">
        <div class="action-tabs" id="actionTabs">
          ${ACTION_TYPES.map((t, i) => `
            <button class="action-tab${i === 0 ? ' active' : ''}" data-tab="${t.id}">
              <i data-lucide="${t.icon}" width="13" height="13"></i>
              ${t.label}
            </button>
          `).join('')}
        </div>

        <div class="action-panel active" data-panel="keyboard">
          <p>Assign a keyboard shortcut</p>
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
          <p>Assign a multimedia key</p>
          <div class="modal-field">
            <label>Action</label>
            <select id="editMedia">
              ${MEDIA_KEYS.map((mk, i) =>
                `<option value="${i}">${mk.label}</option>`
              ).join('')}
            </select>
          </div>
          <p style="font-size:11px;color:var(--text-dim);margin-top:4px">Media keys require firmware support (coming soon).</p>
        </div>

        <div class="action-panel" data-panel="text">
          <div class="coming-soon">
            <i data-lucide="text-cursor-input" width="32" height="32"></i>
            <p>Text macros coming soon</p>
          </div>
        </div>

        <div class="action-panel" data-panel="app">
          <div class="coming-soon">
            <i data-lucide="terminal" width="32" height="32"></i>
            <p>Application launching coming soon</p>
          </div>
        </div>

        <div class="action-panel" data-panel="discord">
          <div class="coming-soon">
            <i data-lucide="headphones" width="32" height="32"></i>
            <p>Discord integration coming soon</p>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" id="cancelBtn">Cancel</button>
        <button class="btn btn-primary" id="applyBtn">
          <i data-lucide="check" width="14" height="14"></i>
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
