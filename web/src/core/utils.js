export function findIdx(list, value) {
  return list.findIndex(item => item.value === value)
}

export function optionsHtml(list, selectedIdx) {
  return list.map((item, i) =>
    `<option value="${i}"${i === selectedIdx ? ' selected' : ''}>${item.label}</option>`
  ).join('')
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}

// App keys are assigned when they have a command; other keys when they have a key code
export function isAssigned(sw) {
  return (sw.type || 0) === 1 ? !!(sw.text && sw.text.trim()) : !!sw.key
}
