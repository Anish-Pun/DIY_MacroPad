import { fetchKeymap, saveKeymap, fetchStatus, resetKeymap } from './api/client.js'
import { NAV_ITEMS } from './core/constants.js'
import { isAssigned } from './core/utils.js'
import { renderSidebar, attachNav } from './components/Sidebar.js'
import { renderHeader, setHeaderTitle, updateHeaderStatus } from './components/Header.js'
import { renderKeyCard, attachKeyCardEvents } from './components/KeyCard.js'
import { openActionEditor } from './components/ActionModal.js'
import { renderDevicePage } from './components/DevicePage.js'
import { showToast } from './components/Toast.js'
import { renderLoading, renderError } from './components/StateBox.js'
import * as Lucide from 'lucide'

const STATUS_POLL_MS = 5000

const state = {
  root: null,
  keymap: [],
  status: null,
  view: 'dashboard',
}
let pollTimer = null

function lsCustomIcons() {
  try { return JSON.parse(localStorage.getItem('mp_icons') || '{}') } catch { return {} }
}

function saveCustomIcons(map) {
  try { localStorage.setItem('mp_icons', JSON.stringify(map)) } catch { /* storage unavailable */ }
}

function refreshIcons() {
  Lucide.createIcons({ icons: Lucide.icons, attrs: { 'stroke-width': 2 } })
}

export async function App(root) {
  state.root = root
  clearInterval(pollTimer)
  root.innerHTML = renderLoading()

  try {
    const [switches, status] = await Promise.all([
      fetchKeymap(),
      fetchStatus().catch(() => null),
    ])
    state.keymap = switches.map(s => ({ ...s, type: s.type || 0, text: s.text || '', label: s.label || '' }))
    state.status = status
  } catch (e) {
    console.error(e)
    const msg = e.name === 'AbortError'
      ? 'Timed out — check that the ESP32 is powered and on WiFi'
      : e.message
    root.innerHTML = renderError(msg)
    document.getElementById('retryBtn')?.addEventListener('click', () => App(root))
    return
  }

  if (!state.keymap.length) {
    root.innerHTML = renderError('No switches received from ESP32.')
    return
  }

  const custom = lsCustomIcons()
  state.keymap.forEach((sw, i) => { if (custom[i]) sw.icon = custom[i] })

  renderShell()
  pollTimer = setInterval(pollStatus, STATUS_POLL_MS)
}

function renderShell() {
  state.root.innerHTML = `
    ${renderSidebar(state.view)}
    <div class="main">
      ${renderHeader(viewTitle())}
      <div class="content" id="content"></div>
      <div class="toast" id="toast"></div>
    </div>
  `
  attachNav(view => { state.view = view; renderView() })
  updateHeaderStatus(state.status)
  renderView()
}

function viewTitle() {
  return NAV_ITEMS.find(n => n.id === state.view)?.label || ''
}

function renderView() {
  const content = document.getElementById('content')
  setHeaderTitle(viewTitle())

  if (state.view === 'dashboard') {
    const assigned = state.keymap.filter(isAssigned).length
    content.innerHTML = `
      <div class="kb-block">
        <div class="kb-grid">
          ${state.keymap.map((sw, i) => renderKeyCard(sw, i)).join('')}
        </div>
        <div class="kb-footnote">
          Click a key to change what it does · ${assigned} of ${state.keymap.length} keys assigned
        </div>
      </div>
    `
    attachKeyCardEvents(openEditor)
  } else {
    content.innerHTML = renderDevicePage(state.status, state.keymap)
    document.getElementById('resetBtn')?.addEventListener('click', reset)
  }
  refreshIcons()
}

function openEditor(index) {
  openActionEditor(index, state.keymap[index], {
    onSave: async fields => {
      const previous = state.keymap[index]
      state.keymap[index] = { ...previous, ...fields }
      try {
        await persist()
      } catch (e) {
        state.keymap[index] = previous
        throw e
      }
      renderView()
      showToast(`Key ${index + 1} saved`, 'success')
    },
  })
}

// Writes the whole keymap to the board. Uploaded images stay in this browser only.
async function persist() {
  const custom = {}
  const fwData = state.keymap.map((s, i) => {
    const isImage = s.icon && s.icon.startsWith('data:image/')
    if (isImage) custom[i] = s.icon
    return {
      mod: s.mod || 0,
      key: s.key || 0,
      type: s.type || 0,
      icon: isImage ? '' : (s.icon || ''),
      text: s.text || '',
      label: s.label || '',
    }
  })
  await saveKeymap(fwData)
  saveCustomIcons(custom)
}

async function pollStatus() {
  state.status = await fetchStatus().catch(() => null)
  updateHeaderStatus(state.status)
  // Only the Device page shows live values; don't re-render the dashboard under the user
  if (state.view === 'device' && !document.querySelector('.overlay')) renderView()
}

async function reset() {
  if (!confirm('Reset all keys to the default keymap? This replaces what is saved on the board.')) return
  try {
    await resetKeymap()
    saveCustomIcons({})
    state.view = 'dashboard'
    await App(state.root)
    showToast('Keymap reset to defaults', 'success')
  } catch (e) {
    showToast('Reset failed: ' + e.message, 'error')
  }
}
