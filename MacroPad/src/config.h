#pragma once

// Individual switch GPIOs (pin to GND)
#define NUM_SWITCHES 6
const uint8_t SWITCH_PINS[NUM_SWITCHES] = {33, 32, 25, 26, 27, 14};

// Debounce time in milliseconds
#define DEBOUNCE_MS 10

// Scan interval in milliseconds
#define SCAN_INTERVAL_MS 5
