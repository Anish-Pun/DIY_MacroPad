import { ACTION_TYPES, ACTION_NUMBERS, SUPPORTED_ACTIONS, MODIFIERS, KEYS, MEDIA_KEYS } from '../core/constants.js'
import { findIdx, optionsHtml } from '../core/utils.js'
import { refreshKeyCard } from './KeyCard.js'
import * as Lucide from 'lucide'

const ICON_SETS = [
  'Globe', 'Music', 'Camera', 'MessageCircle', 'Play', 'Zap',
  'Mic', 'MicOff', 'Volume2', 'VolumeX', 'Headphones',
  'Mail', 'Settings', 'User', 'Image', 'Video', 'BookOpen',
  'Terminal', 'Command', 'Monitor', 'Gamepad', 'PenTool',
  'Palette', 'Star', 'Heart', 'Bell', 'Clock', 'Calendar',
  'Cloud', 'Sun', 'Moon', 'Download', 'Upload', 'Share',
  'Lock', 'Home', 'Search', 'Trash2', 'Edit', 'Copy',
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'CornerDownLeft', 'XCircle', 'Delete', 'Hash',
  'FunctionSquare', 'TextCursorInput', 'SkipForward', 'SkipBack',
  'Coffee', 'Rocket', 'Target', 'Award', 'Trophy',
]

const APP_ICONS = [
  { id: 'discord', label: 'Discord' },
  { id: 'chrome', label: 'Chrome' },
  { id: 'spotify', label: 'Spotify' },
]

export function openActionEditor(index, keymap) {
  const sw = keymap[index]
  const currentIcon = sw.icon || ''
  // Open on the tab matching the key's saved action, not always Keyboard
  const currentTab = Object.keys(ACTION_NUMBERS).find(id => ACTION_NUMBERS[id] === (sw.type || 0)) || 'keyboard'
  const panelClass = id => `action-panel${id === currentTab ? ' active' : ''}`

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
            <button class="action-tab${t.id === currentTab ? ' active' : ''}" data-tab="${t.id}">
              <i data-lucide="${t.icon}" width="13" height="13"></i>
              ${t.label}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="modal-body">

        <div class="${panelClass('keyboard')}" data-panel="keyboard">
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

        <div class="${panelClass('media')}" data-panel="media">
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

        <div class="${panelClass('text')}" data-panel="text">
          <div class="placeholder-panel">
            <i data-lucide="TextCursorInput" width="36" height="36"></i>
            <span class="placeholder-title">Text Macros</span>
            <span class="placeholder-desc">Type pre-defined text with a single press</span>
            <span class="placeholder-badge">Coming Soon</span>
          </div>
        </div>

        <div class="${panelClass('app')}" data-panel="app">
          <div class="modal-field">
            <label>App Command</label>
            <input type="text" id="editAppCmd" value="${escapeAttr(sw.text || '')}" placeholder="e.g. calc, chrome, spotify">
          </div>
          <p class="modal-note">Presses Win+R, types the command, and presses Enter.</p>
        </div>

        <div class="${panelClass('discord')}" data-panel="discord">
          <div class="placeholder-panel">
            <i data-lucide="Headphones" width="36" height="36"></i>
            <span class="placeholder-title">Discord Actions</span>
            <span class="placeholder-desc">Mute, deafen, push-to-talk, and more</span>
            <span class="placeholder-badge">Coming Soon</span>
          </div>
        </div>

        <div class="icon-section">
          <div class="icon-section-header">
            <span class="icon-section-label">Custom Icon</span>
            <span class="icon-section-hint">overrides default</span>
          </div>
          <div class="icon-preview-row">
            <div class="icon-preview" id="iconPreview">
              ${currentIcon.startsWith('data:image/')
                ? `<img src="${currentIcon}" width="36" height="36" alt="">`
                : currentIcon.startsWith('app:')
                  ? `<img src="/icons/${currentIcon.slice(4)}.svg" width="36" height="36" alt="">`
                  : `<i data-lucide="${currentIcon || 'Image'}" width="36" height="36"></i>`}
            </div>
            <div class="icon-picker-btns">
              <button class="btn btn-secondary btn-sm" id="pickIconBtn">Choose Icon</button>
              <button class="btn btn-secondary btn-sm" id="uploadIconBtn">Upload Image</button>
              <button class="btn btn-danger btn-sm" id="clearIconBtn" ${currentIcon ? '' : 'style="display:none"'}>Clear</button>
            </div>
            <input type="file" id="iconFileInput" accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml" style="display:none">
          </div>
          <div class="icon-grid" id="iconGrid" style="display:none">
            ${ICON_SETS.map(name => `
              <button class="icon-option${currentIcon === name ? ' selected' : ''}" data-icon="${name}">
                <i data-lucide="${name}" width="20" height="20"></i>
              </button>
            `).join('')}
          </div>

          <div class="icon-section-label" style="margin-top:12px">App Icons</div>
          <div class="icon-grid" style="display:grid">
            ${APP_ICONS.map(a => {
              const ref = 'app:' + a.id
              return `<button class="icon-option${currentIcon === ref ? ' selected' : ''}" data-icon="${ref}">
                <img src="/icons/${a.id}.svg" width="20" height="20" alt="${a.label}">
              </button>`
            }).join('')}
          </div>
        </div>

      </div>

      <div class="modal-footer">
        <button class="btn btn-secondary" id="cancelBtn">Cancel</button>
        <button class="btn btn-primary" id="applyBtn">Apply</button>
      </div>
    </div>
  `

  document.body.appendChild(overlay)
  Lucide.createIcons({ icons: Lucide.icons, attrs: { 'stroke-width': 2 } })

  attachModalEvents(overlay, index, keymap)
}

function attachModalEvents(overlay, index, keymap) {
  const sw = keymap[index]

  document.getElementById('modalClose').addEventListener('click', () => overlay.remove())
  document.getElementById('cancelBtn').addEventListener('click', () => overlay.remove())
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove() })

  // Tab switching
  document.querySelectorAll('.action-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.action-tab').forEach(t => t.classList.remove('active'))
      document.querySelectorAll('.action-panel').forEach(p => p.classList.remove('active'))
      tab.classList.add('active')
      document.querySelector(`[data-panel="${tab.dataset.tab}"]`).classList.add('active')
    })
  })

  // Icon picker toggle
  document.getElementById('pickIconBtn').addEventListener('click', () => {
    const grid = document.getElementById('iconGrid')
    grid.style.display = grid.style.display === 'none' ? 'grid' : 'none'
  })

  // Icon option selection
  document.querySelectorAll('.icon-option').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.icon-option').forEach(b => b.classList.remove('selected'))
      btn.classList.add('selected')
      const name = btn.dataset.icon
      sw.icon = name
      updatePreview(name)
      document.getElementById('clearIconBtn').style.display = ''
    })
  })

  // Image upload
  document.getElementById('uploadIconBtn').addEventListener('click', () => {
    document.getElementById('iconFileInput').click()
  })

  document.getElementById('iconFileInput').addEventListener('change', (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const dataUrl = ev.target.result
      sw.icon = dataUrl
      updatePreview(dataUrl)
      document.getElementById('clearIconBtn').style.display = ''
    }
    reader.readAsDataURL(file)
  })

  // Clear custom icon
  document.getElementById('clearIconBtn').addEventListener('click', () => {
    sw.icon = ''
    updatePreview('')
    document.querySelectorAll('.icon-option').forEach(b => b.classList.remove('selected'))
    document.getElementById('clearIconBtn').style.display = 'none'
  })

  // Apply
  document.getElementById('applyBtn').addEventListener('click', () => {
    const activeTab = document.querySelector('.action-tab.active')
    const tabId = activeTab.dataset.tab

    // "Coming soon" tabs only apply the icon; the key keeps its current action
    if (SUPPORTED_ACTIONS.includes(tabId)) keymap[index].type = ACTION_NUMBERS[tabId]

    if (tabId === 'keyboard') {
      const modEl = document.getElementById('editMod')
      const keyEl = document.getElementById('editKey')
      keymap[index].mod = MODIFIERS[parseInt(modEl.value)].value
      keymap[index].key = KEYS[parseInt(keyEl.value)].value
      keymap[index].text = ''
    } else if (tabId === 'app') {
      const cmd = document.getElementById('editAppCmd')
      keymap[index].text = cmd.value.trim()
      keymap[index].mod = 0  // default Win key
      keymap[index].key = 0  // default 'r'
    }

    overlay.remove()
    refreshKeyCard(index, keymap[index])
  })

  function updatePreview(icon) {
    const preview = document.getElementById('iconPreview')
    if (!icon) {
      preview.innerHTML = '<i data-lucide="Image" width="36" height="36"></i>'
    } else if (icon.startsWith('data:image/')) {
      preview.innerHTML = `<img src="${icon}" width="36" height="36" alt="">`
    } else if (icon.startsWith('app:')) {
      preview.innerHTML = `<img src="/icons/${icon.slice(4)}.svg" width="36" height="36" alt="">`
    } else {
      preview.innerHTML = `<i data-lucide="${icon}" width="36" height="36"></i>`
    }
    Lucide.createIcons({ icons: Lucide.icons, attrs: { 'stroke-width': 2 } })
  }
}

function escapeAttr(str) {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}
