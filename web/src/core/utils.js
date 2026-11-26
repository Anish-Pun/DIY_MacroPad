import { KEYS, MODIFIERS, SHORTCUT_PRESETS, APP_PRESETS } from './constants.js'

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}

// App keys are assigned when they have a command; shortcut keys when they press anything
export function isAssigned(sw) {
  return (sw.type || 0) === 1 ? !!(sw.text && sw.text.trim()) : !!(sw.key || sw.mod)
}

export function keyLabel(value) {
  return KEYS.find(k => k.value === value)?.label || ''
}

// Windows writes combos as Win + Ctrl + Alt + Shift + key
const MOD_DISPLAY_ORDER = ['Win', 'Ctrl', 'Alt', 'Shift']

// ['Ctrl', 'Shift', 'T']
export function shortcutParts(mod, key) {
  const parts = MOD_DISPLAY_ORDER
    .map(label => MODIFIERS.find(m => m.label === label))
    .filter(m => mod & m.bit)
    .map(m => m.label)
  const label = keyLabel(key)
  if (label) parts.push(label)
  return parts
}

export function shortcutText(mod, key) {
  return shortcutParts(mod, key).join(' + ')
}

export function findShortcutPreset(mod, key) {
  return SHORTCUT_PRESETS.find(p => p.mod === mod && p.key === key)
}

export function findAppPreset(cmd) {
  const c = (cmd || '').trim().toLowerCase()
  return APP_PRESETS.find(p => p.cmd.toLowerCase() === c)
}

// What the key does, in words: "Copy", "Ctrl + Shift + T", "calc"
export function actionSummary(sw) {
  if ((sw.type || 0) === 1) return (sw.text || '').trim()
  return shortcutText(sw.mod || 0, sw.key || 0)
}

// Name shown on the tile: custom name, else preset name, else the action itself
export function displayName(sw) {
  if (sw.label) return sw.label
  const preset = (sw.type || 0) === 1 ? findAppPreset(sw.text) : findShortcutPreset(sw.mod || 0, sw.key || 0)
  return preset ? preset.name : actionSummary(sw)
}

// "app:chrome" and uploaded data URLs are images; anything else is a lucide icon name
export function isImageIcon(icon) {
  return !!icon && (icon.startsWith('data:image/') || icon.startsWith('app:'))
}

export function iconSrc(icon) {
  return icon.startsWith('app:') ? `/icons/${icon.slice(4)}.svg` : icon
}

export function iconHtml(icon, size) {
  return isImageIcon(icon)
    ? `<img src="${escapeHtml(iconSrc(icon))}" width="${size}" height="${size}" alt="">`
    : `<i data-lucide="${escapeHtml(icon)}" width="${size}" height="${size}"></i>`
}
