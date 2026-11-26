import { API_BASE } from '../config.js'

const TIMEOUT = 5000

function fetchWithTimeout(url, opts = {}) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT)
  return fetch(url, { ...opts, signal: ctrl.signal }).finally(() => clearTimeout(timer))
}

export async function fetchKeymap() {
  const res = await fetchWithTimeout(`${API_BASE}/api/keymap`)
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  const data = await res.json()
  return data.switches || []
}

export async function saveKeymap(switches) {
  const res = await fetchWithTimeout(`${API_BASE}/api/keymap`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ switches }),
  })
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
}

export async function fetchStatus() {
  const res = await fetchWithTimeout(`${API_BASE}/api/status`)
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  return res.json()
}

export async function resetKeymap() {
  const res = await fetchWithTimeout(`${API_BASE}/api/reset`, { method: 'POST' })
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
}
