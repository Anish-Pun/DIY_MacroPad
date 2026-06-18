export function renderHeader() {
  return `
    <header class="header">
      <div class="header-left">
        <h2>Dashboard</h2>
      </div>
      <div class="header-right">
        <div class="header-badge">
          <span>Firmware</span>
          <strong style="color:var(--text-bright);font-weight:500">v0.1.0</strong>
        </div>
        <div class="header-badge">
          <span class="status-dot on" id="statusDot"></span>
          <span id="statusText">Connected</span>
        </div>
        <div class="header-badge">
          <span>Profile</span>
          <strong style="color:var(--text-bright);font-weight:500">Default</strong>
        </div>
      </div>
    </header>
  `
}
