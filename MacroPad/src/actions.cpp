#include <Arduino.h>
#include "actions.h"
#include "config.h"

SwitchActions::SwitchActions(BleHid& ble)
    : ble_(ble) {}

void SwitchActions::press(size_t index) {
    if (!ble_.is_connected()) {
        Serial.println("BLE not connected");
        return;
    }

    switch (index) {
        case 0:
            ble_.send_keypress(KEY_LEFT_GUI, 'r');
            delay(300);
            ble_.send_string("calc");
            ble_.send_keypress(0, KEY_RETURN);
            Serial.println("MACRO gpio=33 - Calculator");
            break;

        default:
            ble_.send_key_down(
                SWITCH_ACTIONS[index].modifier,
                SWITCH_ACTIONS[index].key_code);
            Serial.print("SEND  gpio=");
            Serial.print(SWITCH_PINS[index]);
            Serial.print("  key=");
            Serial.println((char)SWITCH_ACTIONS[index].key_code);
            break;
    }
}

void SwitchActions::release(size_t index) {
    if (index == 0) return;
    ble_.send_key_up();
    Serial.print("UP    gpio=");
    Serial.println(SWITCH_PINS[index]);
}
