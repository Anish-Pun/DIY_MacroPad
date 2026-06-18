import { API_BASE } from './config.js'

export async function fetchKeymap() {
  const res = await fetch(`${API_BASE}/api/keymap`)
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  const data = await res.json()
  return data.switches || []
}

export async function saveKeymap(switches) {
  const res = await fetch(`${API_BASE}/api/keymap`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ switches }),
  })
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
}
