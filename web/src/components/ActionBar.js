export function renderActionBar() {
  return `
    <div class="action-bar">
      <button class="btn btn-primary" id="saveBtn">
        <i data-lucide="save" width="14" height="14"></i>
        Save to ESP32
      </button>
      <button class="btn btn-secondary" id="reloadBtn">
        <i data-lucide="refresh-cw" width="14" height="14"></i>
        Reload
      </button>
      <button class="btn btn-secondary" id="testBtn" disabled style="opacity:0.35">
        <i data-lucide="play" width="14" height="14"></i>
        Test
      </button>
      <button class="btn btn-danger" id="resetBtn">
        <i data-lucide="rotate-ccw" width="14" height="14"></i>
        Reset
      </button>
    </div>
  `
}

export function attachActionBarEvents(keymap, saveFn, reloadFn) {
  document.getElementById('saveBtn').addEventListener('click', saveFn)
  document.getElementById('reloadBtn').addEventListener('click', reloadFn)
  document.getElementById('resetBtn').addEventListener('click', reloadFn)
}
