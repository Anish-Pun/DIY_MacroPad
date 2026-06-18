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
