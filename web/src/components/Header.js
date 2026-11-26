import { escapeHtml } from '../core/utils.js'

export function renderHeader(title) {
  return `
    <header class="header">
      <div class="header-left">
        <h2 id="headerTitle">${escapeHtml(title)}</h2>
      </div>
      <div class="header-right">
        <div class="header-badge">
          <span>Firmware</span>
          <strong id="fwVersion" style="color:var(--text-bright);font-weight:500">—</strong>
        </div>
        <div class="header-badge">
          <span class="status-dot" id="statusDot"></span>
          <span id="statusText">Checking…</span>
        </div>
      </div>
    </header>
  `
}

export function setHeaderTitle(title) {
  const el = document.getElementById('headerTitle')
  if (el) el.textContent = title
}

// status: object from /api/status, or null when the board can't be reached
export function updateHeaderStatus(status) {
  const dot = document.getElementById('statusDot')
  const text = document.getElementById('statusText')
  const fw = document.getElementById('fwVersion')
  if (!dot || !text || !fw) return

  if (!status) {
    dot.className = 'status-dot'
    text.textContent = 'Board offline'
    return
  }
  fw.textContent = `v${status.firmware}`
  if (status.ble_connected) {
    dot.className = 'status-dot on'
    text.textContent = 'Connected to PC'
  } else {
    dot.className = 'status-dot warn'
    text.textContent = 'Bluetooth not connected'
  }
}
