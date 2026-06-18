import './style.css'

const ESP32_IP = import.meta.env.VITE_ESP32_IP || '192.168.4.1'
const API_BASE = `http://${ESP32_IP}`
console.log('ESP32 IP:', ESP32_IP)
console.log('API Base:', API_BASE)

const MODIFIERS = [
  { label: 'None', value: 0 },
  { label: 'Win', value: 0x83 },
  { label: 'Ctrl', value: 0x80 },
  { label: 'Shift', value: 0x81 },
  { label: 'Alt', value: 0x82 },
]

const KEYS = [
  ...[...Array(26)].map((_, i) => ({ label: String.fromCharCode(65 + i), value: 65 + i })),
  ...[...Array(10)].map((_, i) => ({ label: String(i), value: 48 + i })),
  { label: 'Enter', value: 0xB0 },
  { label: 'Tab', value: 0xB3 },
  { label: 'Esc', value: 0xB1 },
  { label: 'Bksp', value: 0xB2 },
  { label: 'Space', value: 0x20 },
  { label: 'Del', value: 0xD4 },
  ...[...Array(12)].map((_, i) => ({ label: `F${i + 1}`, value: 0xC2 + i })),
]

function findMod(value) {
  return MODIFIERS.findIndex(m => m.value === value)
}

function findKey(value) {
  return KEYS.findIndex(k => k.value === value)
}

function opts(list, selected) {
  return list.map((item, i) =>
    `<option value="${i}"${i === selected ? ' selected' : ''}>${item.label}</option>`
  ).join('')
}

let keymap = []
let espIp = API_BASE

async function api(method, path, body) {
  const opts = { method, headers: {} }
  if (body) {
    opts.headers['Content-Type'] = 'application/json'
    opts.body = JSON.stringify(body)
  }
  const res = await fetch(`${espIp}${path}`, opts)
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  return res.json()
}

async function fetchKeymap() {
  const data = await api('GET', '/api/keymap')
  return data.switches || data || []
}

async function saveKeymap() {
  const data = { switches: keymap.map(s => ({ mod: s.mod, key: s.key })) }
  await api('POST', '/api/keymap', data)
}

function render() {
  const app = document.getElementById('app')

  if (!keymap.length) {
    app.innerHTML = `<div class="empty-state"><h2>MacroPad</h2><p>No keymap data received.</p></div>`
    return
  }

  app.innerHTML = `
    <div class="header">
      <h1>MacroPad</h1>
      <div class="status">
        <span class="status-dot connected" id="statusDot"></span>
        <span id="statusText">Connected</span>
      </div>
    </div>
    <div class="switch-list">
      ${keymap.map((sw, i) => `
        <div class="switch-card" data-index="${i}">
          <div class="switch-label">
            <span class="switch-index">${i}</span>
            <span class="switch-pin">GP${sw.pin}</span>
          </div>
          <div class="switch-controls">
            <select data-role="mod" data-index="${i}">
              ${opts(MODIFIERS, findMod(sw.mod))}
            </select>
            <select data-role="key" data-index="${i}">
              ${opts(KEYS, findKey(sw.key))}
            </select>
          </div>
        </div>
      `).join('')}
    </div>
    <div class="actions">
      <button class="btn btn-primary" id="saveBtn">Save</button>
      <button class="btn btn-secondary" id="resetBtn">Reset</button>
    </div>
    <div class="toast" id="toast"></div>
  `

  attachEvents()
}

function attachEvents() {
  document.querySelectorAll('select[data-role="mod"]').forEach(el => {
    el.addEventListener('change', () => {
      const i = parseInt(el.dataset.index)
      keymap[i].mod = MODIFIERS[parseInt(el.value)].value
    })
  })

  document.querySelectorAll('select[data-role="key"]').forEach(el => {
    el.addEventListener('change', () => {
      const i = parseInt(el.dataset.index)
      keymap[i].key = KEYS[parseInt(el.value)].value
    })
  })

  document.getElementById('saveBtn').addEventListener('click', async () => {
    const btn = document.getElementById('saveBtn')
    btn.disabled = true
    btn.textContent = 'Saving...'
    try {
      await saveKeymap()
      showToast('Saved', 'success')
    } catch (e) {
      showToast('Save failed: ' + e.message, 'error')
    }
    btn.disabled = false
    btn.textContent = 'Save'
  })

  document.getElementById('resetBtn').addEventListener('click', () => load())
}

function showToast(msg, type) {
  const el = document.getElementById('toast')
  el.textContent = msg
  el.className = 'toast ' + type + ' show'
  setTimeout(() => el.classList.remove('show'), 2000)
}

async function load() {
  try {
    const data = await fetchKeymap()
    keymap = data
    render()
  } catch (e) {
    console.error(e)
    document.getElementById('app').innerHTML = `
      <div class="empty-state">
        <h2>Cannot connect</h2>
        <p>Target: ${API_BASE}<br>
        Error: ${e.message}<br>
        <button class="btn btn-primary" id="retryBtn" style="margin-top:16px">Retry</button></p>
      </div>
    `
    document.getElementById('retryBtn')?.addEventListener('click', () => load())
  }
}

load()
