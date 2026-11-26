export function renderActionBar() {
  return `
    <div class="action-bar" id="actionBar">
      <button class="btn btn-primary" id="saveBtn">
        <i data-lucide="Save" width="14" height="14"></i>
        Save to ESP32
      </button>
      <button class="btn btn-secondary" id="reloadBtn" title="Discard unsaved changes and load the keymap from the board">
        <i data-lucide="RefreshCw" width="14" height="14"></i>
        Reload
      </button>
      <button class="btn btn-danger" id="resetBtn" title="Restore the default keymap on the board">
        <i data-lucide="RotateCcw" width="14" height="14"></i>
        Reset to defaults
      </button>
    </div>
  `
}

export function attachActionBarEvents({ onSave, onReload, onReset }) {
  document.getElementById('saveBtn').addEventListener('click', onSave)
  document.getElementById('reloadBtn').addEventListener('click', onReload)
  document.getElementById('resetBtn').addEventListener('click', onReset)
}
