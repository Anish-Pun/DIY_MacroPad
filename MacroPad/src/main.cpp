#include <Arduino.h>
#include "config.h"

static bool stable[NUM_SWITCHES];
static unsigned long change_time[NUM_SWITCHES];
static unsigned long last_scan = 0;

void setup() {
    Serial.begin(115200);

    for (int i = 0; i < NUM_SWITCHES; i++) {
        pinMode(SWITCH_PINS[i], INPUT_PULLUP);
        stable[i] = false;
        change_time[i] = 0;
    }

    Serial.println("MacroPad ready");
}

void loop() {
    unsigned long now = millis();
    if (now - last_scan < SCAN_INTERVAL_MS) return;
    last_scan = now;

    for (int i = 0; i < NUM_SWITCHES; i++) {
        bool pressed = (digitalRead(SWITCH_PINS[i]) == LOW);

        if (pressed != stable[i]) {
            if (change_time[i] == 0) {
                change_time[i] = now;
            } else if (now - change_time[i] >= DEBOUNCE_MS) {
                stable[i] = pressed;
                change_time[i] = 0;
                Serial.print(pressed ? "DOWN" : "UP  ");
                Serial.print("  gpio=");
                Serial.println(SWITCH_PINS[i]);
            }
        } else {
            change_time[i] = 0;
        }
    }
}
