# Hardware

## Parts

| Part | Qty | Notes |
|------|-----|-------|
| ESP32 Dev Module (ESP-WROOM-32) | 1 | Any devkit with a CH340 or CP2102 USB chip |
| MX-style key switches | 6 | Any switch type |
| Keycaps | 6 | 1u, MX stem |
| Perfboard | 1 | Optional, to mount the ESP32 |
| Hook-up wire | | One wire per key plus a shared GND |
| USB cable | 1 | Micro-USB or USB-C, whatever your ESP32 has. Power and flashing |

## Wiring

Every switch has two pins: one goes to its GPIO, the other to **GND**. All
six GND sides can share one wire. No diodes or resistors are needed: the
firmware turns on the ESP32's internal pull-up on each pin.

| Key | GPIO |
|-----|------|
| 1 | 14 |
| 2 | 32 |
| 3 | 33 |
| 4 | 25 |
| 5 | 26 |
| 6 | 27 |

<img src="../hardware/schematic.png" alt="Wiring schematic" width="500">

The pins are set in `SWITCH_PINS` in
[firmware/MacroPad/src/config.h](../firmware/MacroPad/src/config.h).

**Testing without switches:** briefly touch a key's GPIO pin to GND with a
jumper wire. The serial monitor prints `SEND gpio=…` and the PC receives the key.

### Free pins for add-ons

Good choices for LEDs, a rotary encoder or more keys:

| GPIO | Notes |
|------|-------|
| 4, 13, 16, 17, 18, 19, 21, 22, 23 | Free, safe for input or output |
| 21 / 22 | Default I2C (SDA / SCL), e.g. for an OLED |
| 34, 35, 36, 39 | **Input only**, no internal pull-up (needs an external resistor) |

Avoid **0, 2, 5, 12, 15** (boot strapping pins, can stop the board from
booting or flashing), **6–11** (connected to the flash chip) and **1, 3**
(USB serial).

For addressable RGB LEDs (WS2812 / SK6812) use one data pin, e.g. GPIO 13,
and power them from 5V (VIN). Keep the total brightness low when powered from USB.

## Case

The top shell comes from an existing 6-key case design that isn't included
in this repo. Its original bottom plate leaves too little room for an ESP32
devkit on a perfboard: the top shell sits about 15 mm too high. A taller
bottom tray fixes that. The 3D files aren't in this repo, the sizes are below.

<img src="../hardware/case.png" alt="Bottom tray (left) and top shell (right)" width="400">

*Left: the new bottom tray. Right: the top shell.*

### Bottom tray

The tray replaces the original bottom plate.

- 78 × 65.16 mm, the same footprint as the top shell, so the sides are flush
- 2 mm floor, 4.5 mm walls, 16 mm of extra height inside
- A 3 mm lip on top slides inside the shell's walls (about 0.2 mm play per side).
  It leaves the corners and the two standoffs on the back wall clear
- No screw holes: hold the shell on with glue, double-sided tape or magnets

### Printing

Tested on a Bambu Lab A1 with Bambu PLA Basic:

| Part | Profile | Supports | Notes |
|------|---------|----------|-------|
| Top shell (original) | 0.12–0.20 mm | No | Prints upside down, top surface on the plate |
| Bottom tray | 0.20 mm Standard, 4 walls | No | Floor down. About 52 min, 34 g |

### Assembly

1. Push the six switches into the top shell from the top until they click in.
2. Solder one wire from each switch to its GPIO and connect all the other
   switch pins to GND.
3. Put the ESP32 (on its perfboard) in the tray, with the USB port lined up
   with the slot in the shell.
4. Flash and test every key (the dashboard's Device page lists the pins).
5. Press the shell onto the tray's lip. Glue, tape or magnets once you're happy.
