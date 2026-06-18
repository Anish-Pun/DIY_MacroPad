let timer = null

export function showToast(msg, type) {
  const el = document.getElementById('toast')
  if (!el) return
  clearTimeout(timer)
  el.textContent = msg
  el.className = 'toast ' + type + ' show'
  timer = setTimeout(() => el.classList.remove('show'), 2500)
}
