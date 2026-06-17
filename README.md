# DIY MacroPad

A customizable macro keypad built with an ESP32 development module and mechanical key switches. Each key can be programmed to execute custom actions like keyboard shortcuts, media controls, application launches, and more.

## Hardware

- **MCU:** ESP32 Dev Module (ESP-WROOM-32 or similar)
- **Switches:** Mechanical key switches (MX-compatible)
- **Connectivity:** USB (HID), Bluetooth (optional), WiFi
- **Expansion:** I/O pins available for RGB LEDs, OLED display, rotary encoders

## Features

- Programmable key mappings via firmware
- Multiple layers / profiles
- HID keyboard emulation over USB
- Over-the-air (OTA) firmware updates
- Configurable via web interface or serial commands

## Getting Started

### Prerequisites

- [PlatformIO](https://platformio.org/) or [Arduino IDE](https://www.arduino.cc/en/software)
- ESP32 board support installed

### Building

1. Clone this repo
2. Open the project in PlatformIO or Arduino IDE
3. Select your ESP32 board
4. Build and upload

### Pin Configuration

Edit `src/config.h` (or equivalent) to set your GPIO-to-switch matrix mapping. Default wiring:

| Row | GPIO Pin |
|-----|----------|
| R0  | GPIO32   |
| R1  | GPIO33   |
| R2  | GPIO25   |
| R3  | GPIO26   |

| Col | GPIO Pin |
|-----|----------|
| C0  | GPIO13   |
| C1  | GPIO14   |
| C2  | GPIO27   |
| C3  | GPIO15   |

## License

MIT
