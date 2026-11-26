import { fetchKeymap, saveKeymap, fetchStatus, resetKeymap } from './api/client.js'
import { NAV_ITEMS } from './core/constants.js'
import { isAssigned } from './core/utils.js'
import { renderSidebar, attachNav } from './components/Sidebar.js'
import { renderHeader, setHeaderTitle, updateHeaderStatus } from './components/Header.js'
import { renderKeyCard, attachKeyCardEvents } from './components/KeyCard.js'
import { openActionEditor } from './components/ActionModal.js'
import { renderActionBar, attachActionBarEvents } from './components/ActionBar.js'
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
    state.keymap = switches.map(s => ({ ...s, type: s.type || 0, text: s.text || '' }))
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
      ${renderActionBar()}
      <div class="toast" id="toast"></div>
    </div>
  `
  attachNav(view => { state.view = view; renderView() })
  attachActionBarEvents({
    onSave: save,
    onReload: () => App(state.root),
    onReset: reset,
  })
  updateHeaderStatus(state.status)
  renderView()
}

function viewTitle() {
  return NAV_ITEMS.find(n => n.id === state.view)?.label || ''
}

function renderView() {
  const content = document.getElementById('content')
  const onDashboard = state.view === 'dashboard'
  setHeaderTitle(viewTitle())
  document.getElementById('actionBar').style.display = onDashboard ? '' : 'none'

  if (onDashboard) {
    const assigned = state.keymap.filter(isAssigned).length
    content.innerHTML = `
      <div class="kb-block">
        <div class="kb-grid">
          ${state.keymap.map((sw, i) => renderKeyCard(sw, i)).join('')}
        </div>
        <div class="kb-footnote">${assigned} of ${state.keymap.length} keys assigned</div>
      </div>
    `
    attachKeyCardEvents(state.keymap, openActionEditor)
  } else {
    content.innerHTML = renderDevicePage(state.status, state.keymap)
  }
  refreshIcons()
}

async function pollStatus() {
  state.status = await fetchStatus().catch(() => null)
  updateHeaderStatus(state.status)
  // Only the Device page shows live values; don't re-render the dashboard under the user
  if (state.view === 'device') renderView()
}

async function save() {
  const btn = document.getElementById('saveBtn')
  btn.disabled = true
  btn.innerHTML = '<i data-lucide="Loader" width="14" height="14" class="spinning"></i> Saving…'
  refreshIcons()
  try {
    const custom = {}
    const fwData = state.keymap.map((s, i) => {
      const isImage = s.icon && s.icon.startsWith('data:image/')
      if (isImage) custom[i] = s.icon
      return {
        mod: s.mod,
        key: s.key,
        type: s.type || 0,
        icon: isImage ? '' : (s.icon || ''),
        text: s.text || '',
      }
    })
    saveCustomIcons(custom)
    await saveKeymap(fwData)
    showToast('Keymap saved to ESP32', 'success')
  } catch (e) {
    showToast('Save failed: ' + e.message, 'error')
  }
  btn.disabled = false
  btn.innerHTML = '<i data-lucide="Save" width="14" height="14"></i> Save to ESP32'
  refreshIcons()
}

async function reset() {
  if (!confirm('Reset all keys to the default keymap? This replaces what is saved on the board.')) return
  try {
    await resetKeymap()
    saveCustomIcons({})
    await App(state.root)
    showToast('Keymap reset to defaults', 'success')
  } catch (e) {
    showToast('Reset failed: ' + e.message, 'error')
  }
}
