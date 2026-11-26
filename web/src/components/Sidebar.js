import { NAV_ITEMS } from '../core/constants.js'

export function renderSidebar(activeView) {
  return `
    <aside class="sidebar">
      <div class="sidebar-brand">
        <div class="sidebar-logo">
          <i data-lucide="Keyboard" width="16" height="16"></i>
        </div>
        <span class="sidebar-brand-text">MacroPad</span>
      </div>
      <nav class="nav">
        ${NAV_ITEMS.map(item => `
          <button class="nav-item${item.id === activeView ? ' active' : ''}" data-nav="${item.id}">
            <i data-lucide="${item.icon}" width="16" height="16"></i>
            ${item.label}
          </button>
        `).join('')}
      </nav>
    </aside>
  `
}

export function attachNav(onNavigate) {
  document.querySelectorAll('.nav-item').forEach(el => {
    el.addEventListener('click', () => {
      document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'))
      el.classList.add('active')
      onNavigate(el.dataset.nav)
    })
  })
}
