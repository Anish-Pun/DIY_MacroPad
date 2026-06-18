export function renderLoading() {
  return `
    <div class="state-box">
      <div class="spinner"></div>
      <p>Connecting to MacroPad…</p>
    </div>
  `
}

export function renderError(msg) {
  return `
    <div class="state-box">
      <h2>Connection failed</h2>
      <p>${msg}</p>
      <button class="btn btn-primary" id="retryBtn">Retry</button>
    </div>
  `
}
