export const ACTION_TYPES = [
  { id: 'keyboard', label: 'Keyboard', icon: 'keyboard' },
  { id: 'media', label: 'Media', icon: 'disc-3' },
  { id: 'text', label: 'Text Macro', icon: 'text-cursor-input' },
  { id: 'app', label: 'Launch App', icon: 'terminal' },
  { id: 'discord', label: 'Discord', icon: 'headphones' },
]

export const MODIFIERS = [
  { label: 'None', value: 0 },
  { label: 'Win', value: 0x83 },
  { label: 'Ctrl', value: 0x80 },
  { label: 'Shift', value: 0x81 },
  { label: 'Alt', value: 0x82 },
]

const alpha = Array.from({ length: 26 }, (_, i) => ({ label: String.fromCharCode(65 + i), value: 65 + i }))
const digits = Array.from({ length: 10 }, (_, i) => ({ label: String(i), value: 48 + i }))
const funcs = Array.from({ length: 12 }, (_, i) => ({ label: `F${i + 1}`, value: 0xC2 + i }))

export const KEYS = [
  ...alpha,
  ...digits,
  { label: 'Enter', value: 0xB0 },
  { label: 'Tab', value: 0xB3 },
  { label: 'Esc', value: 0xB1 },
  { label: 'Bksp', value: 0xB2 },
  { label: 'Space', value: 0x20 },
  { label: 'Del', value: 0xD4 },
  ...funcs,
]

export const MEDIA_KEYS = [
  { label: 'Volume Up', value: 1 },
  { label: 'Volume Down', value: 2 },
  { label: 'Mute', value: 4 },
  { label: 'Play / Pause', value: 8 },
  { label: 'Next Track', value: 16 },
  { label: 'Prev Track', value: 32 },
  { label: 'Stop', value: 64 },
]

export const SWITCH_COLORS = [
  { from: '#6366f1', to: '#8b5cf6' },
  { from: '#ec4899', to: '#f43f5e' },
  { from: '#14b8a6', to: '#06b6d4' },
  { from: '#f59e0b', to: '#f97316' },
  { from: '#8b5cf6', to: '#a855f7' },
  { from: '#3b82f6', to: '#6366f1' },
]

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
  { id: 'macros', label: 'Macros', icon: 'scroll-text' },
  { id: 'profiles', label: 'Profiles', icon: 'layers' },
  { id: 'device', label: 'Device', icon: 'cpu' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
]
