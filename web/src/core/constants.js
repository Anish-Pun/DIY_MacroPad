export const ACTION_TYPES = [
  { id: 'keyboard', label: 'Keyboard', icon: 'Keyboard' },
  { id: 'media', label: 'Media', icon: 'Disc3' },
  { id: 'text', label: 'Text', icon: 'TextCursorInput' },
  { id: 'app', label: 'App', icon: 'Terminal' },
  { id: 'discord', label: 'Discord', icon: 'Headphones' },
]

export const MODIFIERS = [
  { label: 'None', value: 0 },
  { label: 'Win', value: 0x83 },
  { label: 'Ctrl', value: 0x80 },
  { label: 'Shift', value: 0x81 },
  { label: 'Alt', value: 0x82 },
]

// Lowercase codes: the BLE keyboard adds Shift for uppercase ASCII (Ctrl+C would become Ctrl+Shift+C)
const alpha = Array.from({ length: 26 }, (_, i) => ({ label: String.fromCharCode(65 + i), value: 97 + i }))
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

// Action tabs the firmware can run; the others are "coming soon" and must not change the key
export const SUPPORTED_ACTIONS = ['keyboard', 'app']

export const ACTION_NUMBERS = {
  keyboard: 0,
  app: 1,
  text: 2,
  media: 3,
  discord: 4,
}

export const SWITCH_COLORS = [
  { from: '#6366f1', to: '#8b5cf6' },
  { from: '#ec4899', to: '#f43f5e' },
  { from: '#14b8a6', to: '#06b6d4' },
  { from: '#f59e0b', to: '#f97316' },
  { from: '#8b5cf6', to: '#a855f7' },
  { from: '#3b82f6', to: '#6366f1' },
]

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
  { id: 'macros', label: 'Macros', icon: 'ScrollText' },
  { id: 'profiles', label: 'Profiles', icon: 'Layers' },
  { id: 'device', label: 'Device', icon: 'Cpu' },
  { id: 'settings', label: 'Settings', icon: 'Settings' },
]
