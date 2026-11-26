import { escapeHtml } from '../core/utils.js'

function formatUptime(totalSeconds) {
  const d = Math.floor(totalSeconds / 86400)
  const h = Math.floor((totalSeconds % 86400) / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  if (d) return `${d}d ${h}h ${m}m`
  if (h) return `${h}h ${m}m`
  if (m) return `${m}m ${s}s`
  return `${s}s`
}

function signalLabel(rssi) {
  if (rssi >= -55) return 'Excellent'
  if (rssi >= -67) return 'Good'
  if (rssi >= -75) return 'Fair'
  return 'Weak'
}

function card(icon, label, value, detail = '', tone = '') {
  return `
    <div class="info-card">
      <div class="info-card-head">
        <span class="info-card-icon ${tone}"><i data-lucide="${icon}" width="14" height="14"></i></span>
        <span class="info-card-label">${label}</span>
      </div>
      <div class="info-card-value">${value}</div>
      ${detail ? `<div class="info-card-detail">${detail}</div>` : ''}
    </div>
  `
}

export function renderDevicePage(status, keymap) {
  if (!status) {
    return `
      <div class="device-page">
        <div class="device-offline">
          <i data-lucide="WifiOff" width="28" height="28"></i>
          <p>Can't reach the MacroPad. Check that it's powered and on WiFi.</p>
        </div>
      </div>
    `
  }

  const ble = status.ble_connected
  const name = escapeHtml(status.ble_name || 'MacroPad')
  return `
    <div class="device-page">
      <div class="info-grid">
        ${card('Bluetooth', 'Bluetooth', ble ? 'Connected' : 'Not connected',
          ble ? `Paired as “${name}”` : `Pair “${name}” in your PC's Bluetooth settings`,
          ble ? 'success' : 'warning')}
        ${card('Wifi', 'WiFi', escapeHtml(status.ip),
          `${signalLabel(status.wifi_rssi)} signal (${status.wifi_rssi} dBm)`, 'accent')}
        ${card('Microchip', 'Firmware', `v${escapeHtml(status.firmware)}`, 'ESP32 Dev Module', 'accent')}
        ${card('Clock', 'Uptime', formatUptime(status.uptime_s),
          `${Math.round(status.free_heap / 1024)} KB memory free`, 'accent')}
      </div>

      <div class="pin-map">
        <div class="pin-map-title">Key wiring</div>
        <table>
          <thead><tr><th>Key</th><th>GPIO</th></tr></thead>
          <tbody>
            ${keymap.map((sw, i) => `<tr><td>Key ${i + 1}</td><td>GPIO ${sw.pin}</td></tr>`).join('')}
          </tbody>
        </table>
        <p class="pin-map-hint">Each key connects its GPIO pin to GND. To test without a switch,
          briefly touch the pin to GND with a jumper wire.</p>
      </div>

      <div class="danger-zone">
        <div>
          <div class="danger-zone-title">Reset all keys</div>
          <div class="danger-zone-desc">Restore the default keymap on the board. Your current keys are replaced.</div>
        </div>
        <button class="btn btn-danger" id="resetBtn">
          <i data-lucide="RotateCcw" width="14" height="14"></i>
          Reset to defaults
        </button>
      </div>
    </div>
  `
}
