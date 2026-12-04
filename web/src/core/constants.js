export const ACTION_TYPES = [
  { id: 'keyboard', label: 'Shortcut', icon: 'Keyboard', desc: 'Press keys or a key combo' },
  { id: 'app', label: 'Open app', icon: 'AppWindow', desc: 'Launch an app or website' },
  { id: 'media', label: 'Media', icon: 'Disc3', desc: 'Volume and playback', soon: true },
  { id: 'text', label: 'Type text', icon: 'TextCursorInput', desc: 'Type a saved phrase', soon: true },
]

export const ACTION_NUMBERS = {
  keyboard: 0,
  app: 1,
  text: 2,
  media: 3,
  discord: 4,
}

// Modifier bitmask, matches MOD_* in firmware config.h
export const MODIFIERS = [
  { label: 'Ctrl', bit: 0x01, code: ['ControlLeft', 'ControlRight'] },
  { label: 'Shift', bit: 0x02, code: ['ShiftLeft', 'ShiftRight'] },
  { label: 'Alt', bit: 0x04, code: ['AltLeft', 'AltRight'] },
  { label: 'Win', bit: 0x08, code: ['MetaLeft', 'MetaRight', 'OSLeft', 'OSRight'] },
]
export const MOD = { CTRL: 0x01, SHIFT: 0x02, ALT: 0x04, WIN: 0x08 }

// value = BLE Keyboard key code, code = browser KeyboardEvent.code (for recording)
// Letters use lowercase codes: the BLE keyboard adds Shift for uppercase ASCII
const letters = Array.from({ length: 26 }, (_, i) => {
  const ch = String.fromCharCode(65 + i)
  return { label: ch, value: 97 + i, code: `Key${ch}`, group: 'Letters' }
})
const digits = Array.from({ length: 10 }, (_, i) => (
  { label: String(i), value: 48 + i, code: `Digit${i}`, group: 'Numbers' }
))
const fkeys = Array.from({ length: 24 }, (_, i) => (
  { label: `F${i + 1}`, value: i < 12 ? 0xC2 + i : 0xF0 + (i - 12), code: `F${i + 1}`, group: 'Function keys' }
))

export const KEYS = [
  ...letters,
  ...digits,
  ...fkeys,
  { label: 'Enter', value: 0xB0, code: 'Enter', group: 'Editing' },
  { label: 'Esc', value: 0xB1, code: 'Escape', group: 'Editing' },
  { label: 'Backspace', value: 0xB2, code: 'Backspace', group: 'Editing' },
  { label: 'Tab', value: 0xB3, code: 'Tab', group: 'Editing' },
  { label: 'Space', value: 0x20, code: 'Space', group: 'Editing' },
  { label: 'Delete', value: 0xD4, code: 'Delete', group: 'Editing' },
  { label: 'Insert', value: 0xD1, code: 'Insert', group: 'Editing' },
  { label: '↑ Up', value: 0xDA, code: 'ArrowUp', group: 'Navigation' },
  { label: '↓ Down', value: 0xD9, code: 'ArrowDown', group: 'Navigation' },
  { label: '← Left', value: 0xD8, code: 'ArrowLeft', group: 'Navigation' },
  { label: '→ Right', value: 0xD7, code: 'ArrowRight', group: 'Navigation' },
  { label: 'Home', value: 0xD2, code: 'Home', group: 'Navigation' },
  { label: 'End', value: 0xD5, code: 'End', group: 'Navigation' },
  { label: 'Page Up', value: 0xD3, code: 'PageUp', group: 'Navigation' },
  { label: 'Page Down', value: 0xD6, code: 'PageDown', group: 'Navigation' },
  { label: 'Print Screen', value: 0xCE, code: 'PrintScreen', group: 'System' },
  { label: 'Caps Lock', value: 0xC1, code: 'CapsLock', group: 'System' },
  { label: '-', value: 0x2D, code: 'Minus', group: 'Symbols' },
  { label: '=', value: 0x3D, code: 'Equal', group: 'Symbols' },
  { label: '[', value: 0x5B, code: 'BracketLeft', group: 'Symbols' },
  { label: ']', value: 0x5D, code: 'BracketRight', group: 'Symbols' },
  { label: '\\', value: 0x5C, code: 'Backslash', group: 'Symbols' },
  { label: ';', value: 0x3B, code: 'Semicolon', group: 'Symbols' },
  { label: "'", value: 0x27, code: 'Quote', group: 'Symbols' },
  { label: ',', value: 0x2C, code: 'Comma', group: 'Symbols' },
  { label: '.', value: 0x2E, code: 'Period', group: 'Symbols' },
  { label: '/', value: 0x2F, code: 'Slash', group: 'Symbols' },
  { label: '`', value: 0x60, code: 'Backquote', group: 'Symbols' },
]

const k = label => KEYS.find(key => key.label === label).value

// One-click shortcuts (Windows)
export const SHORTCUT_PRESETS = [
  { name: 'Copy', icon: 'Copy', mod: MOD.CTRL, key: k('C') },
  { name: 'Paste', icon: 'ClipboardPaste', mod: MOD.CTRL, key: k('V') },
  { name: 'Cut', icon: 'Scissors', mod: MOD.CTRL, key: k('X') },
  { name: 'Undo', icon: 'Undo2', mod: MOD.CTRL, key: k('Z') },
  { name: 'Redo', icon: 'Redo2', mod: MOD.CTRL, key: k('Y') },
  { name: 'Save', icon: 'Save', mod: MOD.CTRL, key: k('S') },
  { name: 'Find', icon: 'Search', mod: MOD.CTRL, key: k('F') },
  { name: 'Screenshot', icon: 'Camera', mod: MOD.WIN | MOD.SHIFT, key: k('S') },
  { name: 'Lock PC', icon: 'Lock', mod: MOD.WIN, key: k('L') },
  { name: 'Desktop', icon: 'Monitor', mod: MOD.WIN, key: k('D') },
  { name: 'Explorer', icon: 'FolderOpen', mod: MOD.WIN, key: k('E') },
  { name: 'Task Mgr', icon: 'Activity', mod: MOD.CTRL | MOD.SHIFT, key: k('Esc') },
  { name: 'Emoji', icon: 'Smile', mod: MOD.WIN, key: k('.') },
  { name: 'Clipboard', icon: 'Clipboard', mod: MOD.WIN, key: k('V') },
  { name: 'New tab', icon: 'Plus', mod: MOD.CTRL, key: k('T') },
  { name: 'Close tab', icon: 'X', mod: MOD.CTRL, key: k('W') },
  { name: 'Reopen tab', icon: 'RotateCcw', mod: MOD.CTRL | MOD.SHIFT, key: k('T') },
  { name: 'Close app', icon: 'Power', mod: MOD.ALT, key: k('F4') },
  { name: 'Discord mute', icon: 'MicOff', mod: MOD.CTRL | MOD.SHIFT, key: k('M') },
  { name: 'Discord deafen', icon: 'HeadphoneOff', mod: MOD.CTRL | MOD.SHIFT, key: k('D') },
]

// One-click apps: command typed into Win+R
export const APP_PRESETS = [
  { name: 'Chrome', icon: 'app:chrome', cmd: 'chrome' },
  { name: 'Spotify', icon: 'app:spotify', cmd: 'spotify:' },
  { name: 'Discord', icon: 'app:discord', cmd: 'discord://' },
  { name: 'Calculator', icon: 'Calculator', cmd: 'calc' },
  { name: 'Notepad', icon: 'NotebookPen', cmd: 'notepad' },
  { name: 'Explorer', icon: 'FolderOpen', cmd: 'explorer' },
  { name: 'Terminal', icon: 'SquareTerminal', cmd: 'wt' },
  { name: 'Task Mgr', icon: 'Activity', cmd: 'taskmgr' },
  { name: 'Settings', icon: 'Settings', cmd: 'ms-settings:' },
  { name: 'YouTube', icon: 'Play', cmd: 'https://youtube.com' },
]

export const MAX_TEXT_LEN = 63   // firmware MAX_TEXT_LEN - 1
export const MAX_LABEL_LEN = 23  // firmware MAX_LABEL_LEN - 1

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
  { id: 'device', label: 'Device', icon: 'Cpu' },
]
