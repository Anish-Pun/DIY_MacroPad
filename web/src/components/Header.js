export function renderHeader() {
  return `
    <div class="header">
      <h1>MacroPad</h1>
      <div class="status-badge">
        <span class="status-dot on" id="statusDot"></span>
        <span id="statusText">Connected</span>
      </div>
    </div>
  `
}
