import { fetchKeymap, saveKeymap } from './api/client.js'
import { renderSidebar, attachNav } from './components/Sidebar.js'
import { renderHeader } from './components/Header.js'
import { renderKeyCard, attachKeyCardEvents } from './components/KeyCard.js'
import { openActionEditor } from './components/ActionModal.js'
import { renderActionBar, attachActionBarEvents } from './components/ActionBar.js'
import { showToast } from './components/Toast.js'
import { renderLoading, renderError } from './components/StateBox.js'
import * as Lucide from 'lucide'

export async function App(root) {
  root.innerHTML = renderLoading()

  let keymap = []

  try {
    const data = await fetchKeymap()
    keymap = data
  } catch (e) {
    console.error(e)
    const msg = e.name === 'AbortError'
      ? 'Timed out — check that the ESP32 is on and the IP in .env is correct'
      : e.message
    root.innerHTML = renderError(msg)
    document.getElementById('retryBtn')?.addEventListener('click', () => App(root))
    return
  }

  if (!keymap.length) {
    root.innerHTML = renderError('No switches received from ESP32.')
    return
  }

  renderDashboard(keymap)
  Lucide.createIcons({ icons: Lucide.icons, attrs: { 'stroke-width': 2 } })
  attachNav()
  attachKeyCardEvents(keymap, openActionEditor)
  attachActionBarEvents(keymap, () => save(keymap), () => App(root))
}

function renderDashboard(keymap) {
  const app = document.getElementById('app')
  app.innerHTML = `
    ${renderSidebar()}
    <div class="main">
      ${renderHeader()}
      <div class="content">
        <div class="center-layout">
          <div class="device-frame">
            <div class="device-frame-header">
              <div class="device-dots">
                <span></span><span></span><span></span>
              </div>
              <span class="device-label">MacroPad — Key Layout</span>
            </div>
            <div class="key-grid">
              ${keymap.map((sw, i) => renderKeyCard(sw, i)).join('')}
            </div>
          </div>
          <div class="key-stats">${keymap.filter(s => s.key !== 0).length} of 6 keys configured</div>
        </div>
      </div>
      ${renderActionBar()}
      <div class="toast" id="toast"></div>
    </div>
  `
}

async function save(keymap) {
  const btn = document.getElementById('saveBtn')
  btn.disabled = true
  btn.innerHTML = '<i data-lucide="loader" width="14" height="14" class="spinning"></i> Saving…'
  Lucide.createIcons({ icons: Lucide.icons, attrs: { 'stroke-width': 2 } })
  try {
    const data = keymap.map(s => ({ mod: s.mod, key: s.key }))
    await saveKeymap(data)
    showToast('Keymap saved to ESP32', 'success')
  } catch (e) {
    showToast('Save failed: ' + e.message, 'error')
  }
  btn.disabled = false
  btn.innerHTML = '<i data-lucide="save" width="14" height="14"></i> Save to ESP32'
  Lucide.createIcons({ icons: Lucide.icons, attrs: { 'stroke-width': 2 } })
}
