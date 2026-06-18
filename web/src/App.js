import { fetchKeymap, saveKeymap } from './api.js'
import { renderHeader } from './components/Header.js'
import { renderSwitchCard, attachCardEvents } from './components/SwitchCard.js'
import { showToast } from './components/Toast.js'
import { renderLoading, renderError } from './components/StateBox.js'

export async function App(root) {
  root.innerHTML = renderLoading()

  let keymap = []

  try {
    const data = await fetchKeymap()
    keymap = data
  } catch (e) {
    console.error(e)
    root.innerHTML = renderError(e.message)
    document.getElementById('retryBtn')?.addEventListener('click', () => App(root))
    return
  }

  if (!keymap.length) {
    root.innerHTML = renderError('No switches received from ESP32.')
    return
  }

  render(keymap)
  attachEvents(keymap)
}

function render(keymap) {
  const app = document.getElementById('app')
  app.innerHTML = `
    ${renderHeader()}
    <div class="switch-list">
      ${keymap.map((sw, i) => renderSwitchCard(sw, i)).join('')}
    </div>
    <div class="actions">
      <button class="btn btn-primary" id="saveBtn">Save to ESP32</button>
      <button class="btn btn-secondary" id="resetBtn">Reset</button>
    </div>
    <div class="toast" id="toast"></div>
  `
}

function attachEvents(keymap) {
  attachCardEvents(keymap)

  document.getElementById('saveBtn').addEventListener('click', async () => {
    const btn = document.getElementById('saveBtn')
    btn.disabled = true
    btn.textContent = 'Saving…'
    try {
      const data = keymap.map(s => ({ mod: s.mod, key: s.key }))
      await saveKeymap(data)
      showToast('Saved', 'success')
    } catch (e) {
      showToast('Save failed: ' + e.message, 'error')
    }
    btn.disabled = false
    btn.textContent = 'Save to ESP32'
  })

  document.getElementById('resetBtn').addEventListener('click', () => {
    App(document.getElementById('app'))
  })
}
