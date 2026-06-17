#include "matrix.h"
#include "config.h"

static matrix_callback_t user_callback = nullptr;

static bool stable_state[MATRIX_ROWS][MATRIX_COLS];
static bool raw_state[MATRIX_ROWS][MATRIX_COLS];
static unsigned long change_time[MATRIX_ROWS][MATRIX_COLS];

static unsigned long last_scan = 0;

void matrix_init() {
    for (int r = 0; r < MATRIX_ROWS; r++) {
        pinMode(ROW_PINS[r], OUTPUT);
        digitalWrite(ROW_PINS[r], HIGH);
    }
    for (int c = 0; c < MATRIX_COLS; c++) {
        pinMode(COL_PINS[c], INPUT_PULLUP);
    }

    memset(stable_state, 0, sizeof(stable_state));
    memset(raw_state, 0, sizeof(raw_state));
    memset(change_time, 0, sizeof(change_time));
}

void matrix_scan() {
    unsigned long now = millis();
    if (now - last_scan < SCAN_INTERVAL_MS) return;
    last_scan = now;

    for (int r = 0; r < MATRIX_ROWS; r++) {
        digitalWrite(ROW_PINS[r], LOW);

        delayMicroseconds(10);

        for (int c = 0; c < MATRIX_COLS; c++) {
            bool pressed = (digitalRead(COL_PINS[c]) == LOW);

            if (pressed != stable_state[r][c]) {
                if (change_time[r][c] == 0) {
                    change_time[r][c] = now;
                } else if (now - change_time[r][c] >= DEBOUNCE_MS) {
                    stable_state[r][c] = pressed;
                    change_time[r][c] = 0;
                    if (user_callback) {
                        user_callback(r, c, pressed);
                    }
                }
            } else {
                change_time[r][c] = 0;
            }
        }

        digitalWrite(ROW_PINS[r], HIGH);
    }
}

void matrix_set_callback(matrix_callback_t cb) {
    user_callback = cb;
}
