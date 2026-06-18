export function renderOverview(cfgCount, firmware = 'v0.1.0', profile = 'Default') {
  return `
    <div class="overview">
      <div class="overview-card">
        <div class="overview-card-header">
          <div class="overview-card-icon success">
            <i data-lucide="Usb" width="14" height="14"></i>
          </div>
          <span class="overview-card-label">Connection</span>
        </div>
        <div class="overview-card-value">Online</div>
      </div>
      <div class="overview-card">
        <div class="overview-card-header">
          <div class="overview-card-icon accent">
            <i data-lucide="Microchip" width="14" height="14"></i>
          </div>
          <span class="overview-card-label">Firmware</span>
        </div>
        <div class="overview-card-value">${firmware}</div>
      </div>
      <div class="overview-card">
        <div class="overview-card-header">
          <div class="overview-card-icon warning">
            <i data-lucide="Layers" width="14" height="14"></i>
          </div>
          <span class="overview-card-label">Profile</span>
        </div>
        <div class="overview-card-value">${profile}</div>
      </div>
      <div class="overview-card">
        <div class="overview-card-header">
          <div class="overview-card-icon accent">
            <i data-lucide="Keyboard" width="14" height="14"></i>
          </div>
          <span class="overview-card-label">Keys Configured</span>
        </div>
        <div class="overview-card-value">${cfgCount} <small>/ 6</small></div>
      </div>
    </div>
  `
}
