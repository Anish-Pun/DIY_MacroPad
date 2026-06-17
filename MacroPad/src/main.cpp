#include <Arduino.h>
#include "config.h"
#include "ble.h"

static BleHid ble_hid;

static bool stable_state[NUM_SWITCHES];
static unsigned long change_time[NUM_SWITCHES];
static unsigned long last_scan_ms;

void setup() {
    Serial.begin(115200);

    for (size_t i = 0; i < NUM_SWITCHES; ++i) {
        pinMode(SWITCH_PINS[i], INPUT_PULLUP);
        stable_state[i] = false;
        change_time[i] = 0;
    }

    ble_hid.begin();
    Serial.println("MacroPad ready");
}

void loop() {
    unsigned long now = millis();
    if (now - last_scan_ms < SCAN_INTERVAL_MS) {
        return;
    }
    last_scan_ms = now;

    for (size_t i = 0; i < NUM_SWITCHES; ++i) {
        bool pressed = (digitalRead(SWITCH_PINS[i]) == LOW);

        if (pressed == stable_state[i]) {
            change_time[i] = 0;
            continue;
        }

        if (change_time[i] == 0) {
            change_time[i] = now;
            continue;
        }

        if (now - change_time[i] < DEBOUNCE_MS) {
            continue;
        }

        stable_state[i] = pressed;
        change_time[i] = 0;

        if (pressed) {
            if (!ble_hid.is_connected()) {
                Serial.println("BLE not connected");
                continue;
            }
            ble_hid.send_key_down(
                SWITCH_ACTIONS[i].modifier,
                SWITCH_ACTIONS[i].key_code);
            Serial.print("SEND  gpio=");
            Serial.print(SWITCH_PINS[i]);
            Serial.print("  key=");
            Serial.println((char)SWITCH_ACTIONS[i].key_code);
        } else {
            ble_hid.send_key_up();
            Serial.print("UP    gpio=");
            Serial.println(SWITCH_PINS[i]);
        }
    }
}
