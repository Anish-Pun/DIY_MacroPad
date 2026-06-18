import { fetchKeymap, saveKeymap } from './api/client.js'
import { renderSidebar, attachNav } from './components/Sidebar.js'
import { renderHeader } from './components/Header.js'
import { renderKeyCard, attachKeyCardEvents } from './components/KeyCard.js'
import { openActionEditor } from './components/ActionModal.js'
import { renderActionBar, attachActionBarEvents } from './components/ActionBar.js'
import { showToast } from './components/Toast.js'
import { renderLoading, renderError } from './components/StateBox.js'
import * as Lucide from 'lucide'

function lsCustomIcons() {
  try { return JSON.parse(localStorage.getItem('mp_icons') || '{}') } catch { return {} }
}

function saveCustomIcons(map) {
  localStorage.setItem('mp_icons', JSON.stringify(map))
}

function mergeIcons(fwIcon, idx) {
  const custom = lsCustomIcons()
  if (custom[idx]) return custom[idx]
  return fwIcon || ''
}

export async function App(root) {
  root.innerHTML = renderLoading()

  let keymap = []

  try {
    const data = await fetchKeymap()
    keymap = data.map(s => ({ ...s, type: s.type || 0, text: s.text || '' }))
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

  keymap.forEach((sw, i) => { sw.icon = mergeIcons(sw.icon, i) })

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
        <div class="kb-block">
          <div class="kb-grid">
            ${keymap.map((sw, i) => renderKeyCard(sw, i)).join('')}
          </div>
          <div class="kb-footnote">${keymap.filter(s => s.key !== 0).length} of 6 slots assigned</div>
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
  btn.innerHTML = '<i data-lucide="Loader" width="14" height="14" class="spinning"></i> Saving…'
  Lucide.createIcons({ icons: Lucide.icons, attrs: { 'stroke-width': 2 } })
  try {
    const custom = {}
    const fwData = keymap.map((s, i) => {
      const isImage = s.icon && (s.icon.startsWith('data:image/'))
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
  Lucide.createIcons({ icons: Lucide.icons, attrs: { 'stroke-width': 2 } })
}
