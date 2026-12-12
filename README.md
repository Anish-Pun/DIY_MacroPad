# DIY MacroPad

A 6-key macro pad built on an ESP32, powered over USB. It connects to your PC as a
**Bluetooth keyboard**, and you set up what each key does from a **web dashboard
served by the pad itself**: no app to install, no drivers.

- **Shortcuts:** any key or combo, like `Ctrl + C`, `Win + Shift + S`, `F13`
- **Open apps and websites:** Discord, Spotify, Chrome, `calc`, `https://youtube.com`, …
- **Record a shortcut** by pressing it on your keyboard, or pick from presets
- **Custom names and icons** per key
- **Saved on the pad** (flash memory), so the keys keep working after a reboot
  and look the same from any browser

## How it works

```
 6 key switches ──▶ ESP32 ──Bluetooth (BLE HID)──▶ PC types the shortcut
                      │
                      └── WiFi ──▶ http://<pad-ip>/  web dashboard to edit keys
```

The ESP32 joins your home WiFi and serves the dashboard on port 80. Changes
are saved to the ESP32's flash right away.

## Hardware

| Part | Notes |
|------|-------|
| ESP32 Dev Module (ESP-WROOM-32) | Any 30/38-pin ESP32 devkit with a CH340 or CP2102 USB chip |
| 6 × MX-style key switches | Plus keycaps |
| Wire | Each switch connects one GPIO to GND, no diodes or resistors needed |
| 3D-printed case | See [docs/hardware.md](docs/hardware.md) |

### Wiring

Each key connects its GPIO to **GND**. The firmware uses the ESP32's internal
pull-ups, so a pressed key reads LOW.

<img src="hardware/schematic.png" alt="Wiring schematic" width="500">

| Key | GPIO |
|-----|------|
| 1 | 14 |
| 2 | 32 |
| 3 | 33 |
| 4 | 25 |
| 5 | 26 |
| 6 | 27 |

To change pins, edit `SWITCH_PINS` in
[firmware/MacroPad/src/config.h](firmware/MacroPad/src/config.h). The
dashboard's **Device** page always shows the pins the firmware is using.

### Case

Two 3D-printed parts: a taller bottom tray (left) that makes room for the
ESP32, and the top shell (right) that holds the six switches.

<img src="hardware/case.png" alt="The two case parts" width="400">

Sizes, print settings and assembly are in [docs/hardware.md](docs/hardware.md).

## Setup

### 1. Install the tools

- [VS Code](https://code.visualstudio.com/) with the
  [PlatformIO extension](https://platformio.org/install/ide?install=vscode)
- [Node.js](https://nodejs.org/) 20.19 or newer (the build uses it to bundle the dashboard)

### 2. Add your WiFi

Copy the example file and fill in your network:

```
firmware/MacroPad/src/wifi_config.example.h  →  firmware/MacroPad/src/wifi_config.h
```

```cpp
#define WIFI_SSID "your_home_wifi_ssid"
#define WIFI_PASS "your_home_wifi_password"
```

`wifi_config.h` is gitignored, so your password never gets committed. The
ESP32 only supports **2.4 GHz** WiFi.

### 3. Build and flash

1. Open the `firmware/MacroPad` folder in VS Code.
2. Plug in the ESP32 and click **Upload** (→) in the PlatformIO toolbar.
   Every build bundles the dashboard automatically (and runs `npm ci` the first time).
3. If the upload says *"Failed to connect to ESP32"*, put the board in
   download mode: hold **BOOT**, tap **EN**, release **BOOT**, then upload again.
4. When it's done, press **EN** to restart the board.

Open the **Serial Monitor** (115200 baud) to see the pad's IP address:

```
WiFi connected
IP: http://192.168.1.50
```

### 4. Pair and configure

1. On your PC, open Bluetooth settings and pair **MacroPad**.
2. Open the IP address from the serial monitor in a browser.
3. Click a key, choose what it should do, and close the dialog. It saves instantly.

## Using the dashboard

- **Dashboard** shows your 6 keys. Click one to change it.
  - **Shortcut:** click *Record* and press the combo on your keyboard, or set
    modifiers and a key by hand, or pick a preset (Copy, Paste, Screenshot, Discord mute, …).
  - **Open app:** type what you'd type in Windows' *Run* box (`Win + R`):
    an app name (`calc`, `notepad`, `wt`), a protocol (`discord://`, `spotify:`)
    or a website (`youtube.com` becomes `https://youtube.com`).
  - Give the key a name and an icon. Built-in icons are saved on the pad;
    an uploaded image (up to 300 KB) is saved only in that browser.
- **Device** shows Bluetooth and WiFi status, firmware version, uptime,
  the key wiring, and a button to reset all keys to defaults.

> **Open app** works on Windows: the pad presses `Win + R`, types the command
> and presses Enter.

## Project layout

```
firmware/MacroPad/     ESP32 firmware (PlatformIO, Arduino core)
  src/config.h           pins, timings, default keys
  src/main.cpp           key scanning and debouncing
  src/actions.cpp        what a key press sends (shortcut / open app)
  src/ble.cpp            Bluetooth keyboard
  src/web_config.cpp     WiFi, web server, REST API, keymap storage (NVS)
  scripts/embed_web.py   builds web/ and embeds it into the firmware
web/                   Dashboard (Vite + vanilla JS + Lucide icons)
hardware/              Pictures of the schematic and the case
docs/                  Hardware and development notes
```

## More docs

- [docs/hardware.md](docs/hardware.md): case, printing, assembly, free GPIOs
  for LEDs and other add-ons
- [docs/development.md](docs/development.md): dashboard dev server, REST API,
  firmware structure, and how to add a new action type

## Roadmap

- [ ] Media keys (volume, play/pause, next/previous)
- [ ] Type text (saved phrases)
- [ ] LEDs / RGB under the keys
- [ ] Hold several keys at once (right now releasing any key releases all)
- [ ] Optional password for the dashboard
