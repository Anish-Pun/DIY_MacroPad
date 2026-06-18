export function findIdx(list, value) {
  return list.findIndex(item => item.value === value)
}

export function optionsHtml(list, selectedIdx) {
  return list.map((item, i) =>
    `<option value="${i}"${i === selectedIdx ? ' selected' : ''}>${item.label}</option>`
  ).join('')
}
