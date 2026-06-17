#pragma once

// Matrix dimensions
#define MATRIX_ROWS 4
#define MATRIX_COLS 4

// Row GPIO pins (outputs, driven LOW during scan)
const uint8_t ROW_PINS[MATRIX_ROWS] = {32, 33, 25, 26};

// Column GPIO pins (inputs with pull-up)
const uint8_t COL_PINS[MATRIX_COLS] = {13, 14, 27, 15};

// Debounce time in milliseconds
#define DEBOUNCE_MS 10

// Scan interval in milliseconds
#define SCAN_INTERVAL_MS 5
