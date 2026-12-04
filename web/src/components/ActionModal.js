import {
  ACTION_TYPES, ACTION_NUMBERS, MODIFIERS, KEYS, SHORTCUT_PRESETS, APP_PRESETS,
  MAX_TEXT_LEN, MAX_LABEL_LEN,
} from '../core/constants.js'
import { escapeHtml, shortcutParts, displayName, iconHtml } from '../core/utils.js'
import { autoIcon } from './KeyCard.js'
import * as Lucide from 'lucide'

const ICON_CHOICES = [
  'Globe', 'Music', 'Camera', 'MessageCircle', 'Play', 'Pause', 'SkipForward', 'SkipBack',
  'Mic', 'MicOff', 'Volume2', 'VolumeX', 'Headphones', 'Video', 'Image', 'Film',
  'Mail', 'Calendar', 'Clock', 'Bell', 'Settings', 'User', 'Lock', 'House',
  'Terminal', 'Code', 'Command', 'Monitor', 'Gamepad2', 'PenTool', 'Palette', 'BookOpen',
  'Copy', 'ClipboardPaste', 'Scissors', 'Save', 'Search', 'Trash2', 'Pencil', 'FolderOpen',
  'Download', 'Upload', 'Share', 'Cloud', 'Sun', 'Moon', 'Coffee', 'Rocket',
  'Star', 'Heart', 'Zap', 'Target', 'Trophy', 'Smile', 'Hash', 'Keyboard',
]
const APP_ICON_IDS = ['chrome', 'spotify', 'discord']
const MAX_UPLOAD_BYTES = 300 * 1024  // uploaded icons live in this browser's localStorage

const TYPE_BY_NUMBER = Object.fromEntries(Object.entries(ACTION_NUMBERS).map(([id, n]) => [n, id]))
const KEY_GROUPS = [...new Set(KEYS.map(k => k.group))]
const MOD_CODES = new Set(MODIFIERS.flatMap(m => m.code))

function eventMods(e) {
  return (e.ctrlKey ? 0x01 : 0) | (e.shiftKey ? 0x02 : 0) | (e.altKey ? 0x04 : 0) | (e.metaKey ? 0x08 : 0)
}

// "youtube.com" -> "https://youtube.com" (the Run box needs the full link); leaves apps and protocols alone
const RUN_FILE_EXT = /\.(exe|bat|cmd|msc|cpl|lnk|ps1|vbs)$/i
export function normalizeAppCommand(cmd) {
  const text = cmd.trim()
  const looksLikeWebsite = /^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?(\/\S*)?$/i.test(text) && !RUN_FILE_EXT.test(text)
  if (!looksLikeWebsite) return text
  // Local devices (like this MacroPad) usually only serve plain http
  return /^\d{1,3}(\.\d{1,3}){3}([:/]|$)/.test(text) ? `http://${text}` : `https://${text}`
}

function keycaps(parts) {
  return parts.map(p => `<kbd class="keycap">${escapeHtml(p)}</kbd>`).join('<span class="keycap-plus">+</span>')
}

/**
 * Opens the "assign key" dialog.
 * onSave(updatedFields) must persist the key and may throw; the dialog stays open on failure.
 */
export function openActionEditor(index, sw, { onSave }) {
  const startType = TYPE_BY_NUMBER[sw.type || 0]
  const draft = {
    type: startType === 'app' ? 'app' : 'keyboard',
    mod: sw.mod || 0,
    key: sw.key || 0,
    text: sw.text || '',
    label: sw.label || '',
    icon: sw.icon || '',
  }
  let recording = false
  let recordMods = 0       // modifiers seen while recording (for modifier-only shortcuts)
  let saving = false

  const overlay = document.createElement('div')
  overlay.className = 'overlay'
  overlay.innerHTML = `
    <div class="modal modal-assign" role="dialog" aria-modal="true" aria-labelledby="assignTitle" tabindex="-1">
      <div class="modal-header">
        <div class="modal-header-left">
          <span class="modal-chip">KEY ${index + 1}</span>
          <h2 id="assignTitle">What should this key do?</h2>
        </div>
        <button class="modal-close" data-act="close" aria-label="Close">
          <i data-lucide="X" width="14" height="14"></i>
        </button>
      </div>

      <div class="modal-body">
        <div class="type-picker" role="tablist">
          ${ACTION_TYPES.map(t => `
            <button class="type-option" role="tab" data-type="${t.id}" ${t.soon ? 'disabled' : ''}>
              <i data-lucide="${t.icon}" width="18" height="18"></i>
              <span class="type-option-label">${t.label}</span>
              <span class="type-option-desc">${t.soon ? 'Coming soon' : t.desc}</span>
            </button>
          `).join('')}
        </div>

        <section class="assign-panel" data-panel="keyboard">
          <button class="recorder" id="recorder" type="button">
            <span class="recorder-keys" id="recorderKeys"></span>
            <span class="recorder-hint" id="recorderHint"></span>
          </button>

          <div class="manual-row">
            <div class="mod-toggles" role="group" aria-label="Modifier keys">
              ${MODIFIERS.map(m => `<button class="mod-toggle" type="button" data-bit="${m.bit}" aria-pressed="false">${m.label}</button>`).join('')}
            </div>
            <span class="manual-plus">+</span>
            <select id="keySelect" class="field-input" aria-label="Key">
              <option value="0">No key</option>
              ${KEY_GROUPS.map(g => `
                <optgroup label="${g}">
                  ${KEYS.filter(k => k.group === g).map(k => `<option value="${k.value}">${escapeHtml(k.label)}</option>`).join('')}
                </optgroup>
              `).join('')}
            </select>
          </div>

          <div class="preset-head">Popular shortcuts</div>
          <div class="preset-grid">
            ${SHORTCUT_PRESETS.map((p, i) => `
              <button class="preset" type="button" data-shortcut="${i}">
                <span class="preset-icon">${iconHtml(p.icon, 16)}</span>
                <span class="preset-text">
                  <span class="preset-name">${escapeHtml(p.name)}</span>
                  <span class="preset-combo">${escapeHtml(shortcutParts(p.mod, p.key).join('+'))}</span>
                </span>
              </button>
            `).join('')}
          </div>
        </section>

        <section class="assign-panel" data-panel="app">
          <label class="field-label" for="appCmd">App or website</label>
          <input id="appCmd" class="field-input" maxlength="${MAX_TEXT_LEN}" autocomplete="off" spellcheck="false"
            placeholder="calc, notepad, discord:// or youtube.com" value="${escapeHtml(draft.text)}">
          <p class="field-hint">Opens through Win + R. Use an app name (calc, chrome), a link type (spotify:, discord://)
            or a website address (youtube.com). A name on its own like "youtube" won't work.</p>

          <div class="preset-head">Popular apps</div>
          <div class="preset-grid">
            ${APP_PRESETS.map((p, i) => `
              <button class="preset" type="button" data-app="${i}">
                <span class="preset-icon">${iconHtml(p.icon, 16)}</span>
                <span class="preset-text">
                  <span class="preset-name">${escapeHtml(p.name)}</span>
                  <span class="preset-combo">${escapeHtml(p.cmd)}</span>
                </span>
              </button>
            `).join('')}
          </div>
        </section>

        <section class="appearance">
          <div class="appearance-row">
            <button class="icon-preview" id="iconBtn" type="button" title="Change icon" aria-expanded="false"></button>
            <div class="appearance-fields">
              <label class="field-label" for="keyName">Name on dashboard</label>
              <input id="keyName" class="field-input" maxlength="${MAX_LABEL_LEN}" autocomplete="off" value="${escapeHtml(draft.label)}">
            </div>
          </div>
          <div class="icon-picker" id="iconPicker" hidden>
            <div class="icon-picker-tools">
              <button class="btn btn-secondary btn-sm" type="button" data-act="icon-auto">
                <i data-lucide="Sparkles" width="12" height="12"></i> Automatic
              </button>
              <button class="btn btn-secondary btn-sm" type="button" data-act="icon-upload">
                <i data-lucide="ImagePlus" width="12" height="12"></i> Upload image
              </button>
              <input type="file" id="iconFile" accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml" hidden>
            </div>
            <div class="icon-grid">
              ${APP_ICON_IDS.map(id => `<button class="icon-option" type="button" data-icon="app:${id}" title="${id}">${iconHtml('app:' + id, 18)}</button>`).join('')}
              ${ICON_CHOICES.map(name => `<button class="icon-option" type="button" data-icon="${name}" title="${name}">${iconHtml(name, 16)}</button>`).join('')}
            </div>
          </div>
        </section>

        <p class="form-error" id="formError" role="alert" hidden></p>
      </div>

      <div class="modal-footer">
        <button class="btn btn-text-danger" type="button" data-act="clear">
          <i data-lucide="Eraser" width="14" height="14"></i> Clear key
        </button>
        <span class="footer-spacer"></span>
        <button class="btn btn-secondary" type="button" data-act="close">Cancel</button>
        <button class="btn btn-primary" type="button" data-act="save" id="saveKeyBtn">
          <i data-lucide="Check" width="14" height="14"></i> Save
        </button>
      </div>
    </div>
  `
  document.body.appendChild(overlay)
  const $ = sel => overlay.querySelector(sel)
  const dialog = $('.modal')

  function draftAsKey() {
    return { type: ACTION_NUMBERS[draft.type], mod: draft.mod, key: draft.key, text: draft.text, label: '' }
  }

  function showError(msg) {
    const el = $('#formError')
    el.textContent = msg || ''
    el.hidden = !msg
  }

  function sync() {
    overlay.querySelectorAll('.type-option').forEach(b => {
      const active = b.dataset.type === draft.type
      b.classList.toggle('active', active)
      b.setAttribute('aria-selected', active)
    })
    overlay.querySelectorAll('.assign-panel').forEach(p => { p.hidden = p.dataset.panel !== draft.type })

    // Recorder
    const recorder = $('#recorder')
    recorder.classList.toggle('recording', recording)
    const parts = recording ? shortcutParts(recordMods, 0) : shortcutParts(draft.mod, draft.key)
    $('#recorderKeys').innerHTML = parts.length
      ? keycaps(parts)
      : `<i data-lucide="${recording ? 'Circle' : 'Keyboard'}" width="18" height="18"></i>`
    $('#recorderHint').textContent = recording
      ? 'Press your shortcut now…'
      : parts.length ? 'Click to record a different shortcut' : 'Click here, then press the keys you want'

    overlay.querySelectorAll('.mod-toggle').forEach(b => {
      b.setAttribute('aria-pressed', String(!!(draft.mod & Number(b.dataset.bit))))
    })
    $('#keySelect').value = String(KEYS.some(k => k.value === draft.key) ? draft.key : 0)

    overlay.querySelectorAll('[data-shortcut]').forEach(b => {
      const p = SHORTCUT_PRESETS[b.dataset.shortcut]
      b.classList.toggle('selected', draft.type === 'keyboard' && p.mod === draft.mod && p.key === draft.key)
    })
    overlay.querySelectorAll('[data-app]').forEach(b => {
      const p = APP_PRESETS[b.dataset.app]
      b.classList.toggle('selected', draft.type === 'app' && p.cmd.toLowerCase() === draft.text.trim().toLowerCase())
    })

    // Appearance
    $('#keyName').placeholder = displayName(draftAsKey()) || 'Name'
    $('#iconBtn').innerHTML = iconHtml(draft.icon || autoIcon(draftAsKey()), 22) +
      '<span class="icon-preview-edit"><i data-lucide="Pencil" width="10" height="10"></i></span>'
    overlay.querySelectorAll('.icon-option').forEach(b => b.classList.toggle('selected', b.dataset.icon === draft.icon))

    Lucide.createIcons({ icons: Lucide.icons, attrs: { 'stroke-width': 2 } })
  }

  function setType(type) {
    draft.type = type
    showError('')
    sync()
    if (type === 'app') $('#appCmd').focus()
  }

  // ─── Shortcut recording ───
  function startRecording() {
    recording = true
    recordMods = 0
    showError('')
    sync()
    $('#recorder').focus()
  }

  function stopRecording() {
    if (!recording) return
    recording = false
    sync()
  }

  function onRecordKeyDown(e) {
    if (!recording) return
    e.preventDefault()
    e.stopPropagation()
    if (MOD_CODES.has(e.code)) {
      recordMods |= eventMods(e)
      sync()
      return
    }
    const key = KEYS.find(k => k.code === e.code)
    if (!key) {
      showError(`"${e.key}" can't be sent by the MacroPad yet. Pick a key from the list instead.`)
      return
    }
    draft.mod = eventMods(e)
    draft.key = key.value
    finishRecording()
  }

  // Blur so releasing Space/Enter doesn't "click" the recorder and start recording again
  function finishRecording() {
    recording = false
    showError('')
    sync()
    $('#recorder').blur()
  }

  function onRecordKeyUp(e) {
    if (!recording || !MOD_CODES.has(e.code)) return
    e.preventDefault()
    // All modifiers released without another key: assign the modifiers on their own (e.g. just Win)
    if (eventMods(e) === 0 && recordMods) {
      draft.mod = recordMods
      draft.key = 0
      finishRecording()
    }
  }

  // ─── Saving ───
  async function commit(fields) {
    if (saving) return
    saving = true
    dialog.classList.add('saving')
    const btn = $('#saveKeyBtn')
    btn.disabled = true
    btn.innerHTML = '<i data-lucide="Loader" width="14" height="14" class="spinning"></i> Saving…'
    Lucide.createIcons({ icons: Lucide.icons, attrs: { 'stroke-width': 2 } })
    try {
      await onSave(fields)
      close()
    } catch (e) {
      saving = false
      dialog.classList.remove('saving')
      btn.disabled = false
      btn.innerHTML = '<i data-lucide="Check" width="14" height="14"></i> Save'
      showError(`Couldn't save to the MacroPad: ${e.message}`)
      sync()
    }
  }

  function save() {
    const label = draft.label.trim()
    if (draft.type === 'keyboard') {
      if (!draft.mod && !draft.key) {
        showError('Record a shortcut, pick a popular one, or choose a key.')
        return
      }
      commit({ type: ACTION_NUMBERS.keyboard, mod: draft.mod, key: draft.key, text: '', label, icon: draft.icon })
    } else {
      const text = normalizeAppCommand(draft.text)
      if (!text) {
        showError('Type an app name or link, or pick a popular app.')
        $('#appCmd').focus()
        return
      }
      commit({ type: ACTION_NUMBERS.app, mod: 0, key: 0, text, label, icon: draft.icon })
    }
  }

  function close() {
    document.removeEventListener('keydown', onDocKeyDown, true)
    document.removeEventListener('keyup', onRecordKeyUp, true)
    overlay.remove()
  }

  function onDocKeyDown(e) {
    if (recording) { onRecordKeyDown(e); return }
    if (saving) return
    if (e.key === 'Escape') { e.preventDefault(); close() }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); save() }
  }

  // ─── Events ───
  document.addEventListener('keydown', onDocKeyDown, true)
  document.addEventListener('keyup', onRecordKeyUp, true)
  overlay.addEventListener('mousedown', e => { if (e.target === overlay && !saving) close() })

  overlay.addEventListener('click', e => {
    const btn = e.target.closest('button')
    if (!btn || saving) return
    const act = btn.dataset.act
    if (act === 'close') close()
    else if (act === 'save') save()
    else if (act === 'clear') commit({ type: 0, mod: 0, key: 0, text: '', label: '', icon: '' })
    else if (act === 'icon-auto') { draft.icon = ''; sync() }
    else if (act === 'icon-upload') $('#iconFile').click()
    else if (btn.dataset.type) setType(btn.dataset.type)
    else if (btn.dataset.shortcut) {
      const p = SHORTCUT_PRESETS[btn.dataset.shortcut]
      draft.mod = p.mod
      draft.key = p.key
      showError('')
      sync()
    } else if (btn.dataset.app) {
      const p = APP_PRESETS[btn.dataset.app]
      draft.text = p.cmd
      $('#appCmd').value = p.cmd
      showError('')
      sync()
    } else if (btn.dataset.bit) {
      draft.mod ^= Number(btn.dataset.bit)
      sync()
    } else if (btn.dataset.icon) {
      draft.icon = btn.dataset.icon
      sync()
    } else if (btn.id === 'iconBtn') {
      const picker = $('#iconPicker')
      picker.hidden = !picker.hidden
      btn.setAttribute('aria-expanded', String(!picker.hidden))
    } else if (btn.id === 'recorder') {
      recording ? stopRecording() : startRecording()
    }
  })

  $('#recorder').addEventListener('blur', stopRecording)
  $('#keySelect').addEventListener('change', e => { draft.key = Number(e.target.value); sync() })
  $('#appCmd').addEventListener('input', e => { draft.text = e.target.value; sync() })
  $('#keyName').addEventListener('input', e => { draft.label = e.target.value })

  $('#iconFile').addEventListener('change', e => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    if (file.size > MAX_UPLOAD_BYTES) {
      showError('That image is too big. Use one under 300 KB.')
      return
    }
    const reader = new FileReader()
    reader.onload = ev => { draft.icon = ev.target.result; showError(''); sync() }
    reader.readAsDataURL(file)
  })

  sync()
  dialog.focus()
}
