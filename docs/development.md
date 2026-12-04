# Development

## How the pieces fit

```
web/  ──npm run build──▶ web/dist ──embed_web.py──▶ src/web_assets.h ──▶ firmware
```

- The dashboard in `web/` is built with Vite.
- Before every firmware build, PlatformIO runs
  [scripts/embed_web.py](../firmware/MacroPad/scripts/embed_web.py). It builds
  the dashboard, gzips every file and writes them into `src/web_assets.h`
  (gitignored) as byte arrays.
- The ESP32 serves those files from flash, so one upload updates both the
  firmware and the dashboard.

If `npm` isn't installed, `embed_web.py` reuses the last `web/dist`.

## Working on the dashboard

You don't need to reflash for every UI change. Run the dev server on your
PC and point it at the pad:

```
cd web
copy .env.example .env      # then set VITE_ESP32_IP to your pad's IP
npm install
npm run dev
```

Open http://localhost:5173. It talks to the real pad over WiFi, so saving
keys works as usual. When you're done, upload the firmware to put the new
dashboard on the pad.

| File | What it does |
|------|--------------|
| `src/App.js` | App state, loading/saving the keymap, status polling |
| `src/components/ActionModal.js` | The "assign key" dialog: recorder, presets, icons |
| `src/components/KeyCard.js` | Key tiles on the dashboard |
| `src/components/DevicePage.js` | Device page: status cards, wiring, reset |
| `src/core/constants.js` | Action types, modifiers, key list, presets |
| `src/core/utils.js` | Display helpers (shortcut text, icons, names) |
| `src/api/client.js` | REST calls to the pad |

## Firmware

| File | What it does |
|------|--------------|
| `src/config.h` | Version, pins, timings, action types, default keymap |
| `src/main.cpp` | Scans and debounces the keys every 5 ms |
| `src/actions.cpp` | Runs the action for a pressed key |
| `src/ble.cpp` | Bluetooth keyboard (wraps ESP32-BLE-Keyboard) |
| `src/web_config.cpp` | WiFi, web server, REST API, keymap in NVS |

Notes:

- **Platform is pinned** to `espressif32@6.9.0` (Arduino core 2.x). The
  ESP32-BLE-Keyboard library doesn't compile on core 3.x.
- **Keymap storage:** the keymap is saved in NVS (`Preferences`) as one blob.
  Older layouts are migrated when loaded, so changing `KeyAction` means
  adding a migration in `load_from_nvs()`.
- **Letters are stored lowercase.** The BLE library adds Shift for uppercase
  letters, so `Ctrl + C` must be stored as `Ctrl` + `c`.
- **Modifiers** are a bitmask: Ctrl `0x01`, Shift `0x02`, Alt `0x04`, Win `0x08`.
- **Key codes** follow ESP32-BLE-Keyboard: printable ASCII for letters,
  digits and symbols, its `KEY_*` constants for the rest (Enter `0xB0`, F1 `0xC2`, …).
- **Open app** presses `Win + R`, waits `RUN_DIALOG_WAIT_MS` (600 ms), types
  the command and presses Enter.

Bump `FIRMWARE_VERSION` in `config.h` when you release a change. The
dashboard header shows it.

## REST API

All endpoints are on port 80 and return JSON.

### `GET /api/keymap`

```json
{
  "switches": [
    { "index": 0, "pin": 14, "type": 0, "mod": 1, "key": 99,
      "icon": "Copy", "text": "", "label": "Copy" }
  ]
}
```

| Field | Meaning |
|-------|---------|
| `type` | `0` shortcut, `1` open app (`2` text, `3` media and `4` are reserved, they act like `0` for now) |
| `mod` | Modifier bitmask |
| `key` | Key code, `0` for none |
| `icon` | Lucide icon name or `app:<name>` (max 31 characters) |
| `text` | Command for open-app keys (max 63 characters) |
| `label` | Custom name (max 23 characters) |

### `POST /api/keymap`

Body: `{ "switches": [ … ] }` with the same fields (`index` and `pin` are
ignored). Saves to flash immediately.

### `GET /api/status`

```json
{ "firmware": "0.3.1", "ble_name": "MacroPad", "ble_connected": true,
  "ip": "192.168.1.50", "wifi_rssi": -58, "uptime_s": 3600,
  "free_heap": 150000, "num_switches": 6 }
```

### `POST /api/reset`

Restores the default keymap from `config.h`.

## Adding an action type

Example: media keys.

1. **Firmware:** `ACTION_MEDIA` already exists in `config.h`. Add a
   `case ACTION_MEDIA:` to `SwitchActions::press()` in `actions.cpp` that
   sends a media key, and add a matching send method to `BleHid` in
   `ble.h` / `ble.cpp` (the library has `KEY_MEDIA_*` constants and a
   `write(const MediaKeyReport)` overload).
2. **Dashboard:** in `constants.js`, remove `soon: true` from the `media`
   action type and add the media keys the user can choose. Then add a panel
   for it in `ActionModal.js`, next to the shortcut and app panels.
3. Media keys are 2-byte reports, so store a small number in the existing
   `key` field (for example 1 = play/pause, 2 = next) and map it to the
   `KEY_MEDIA_*` report in the firmware. The NVS layout stays the same.

## Adding LEDs

1. Pick a free pin from [hardware.md](hardware.md#free-pins-for-add-ons).
2. For RGB LEDs, add a library such as `adafruit/Adafruit NeoPixel` to
   `lib_deps` in `platformio.ini`.
3. Put the pin and LED count in `config.h`, start the strip in `setup()` and
   update it from `loop()` without blocking. `loop()` must keep calling
   `web_config_handle_client()` and scanning keys, so avoid `delay()`.
