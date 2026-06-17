#include <Arduino.h>
#include "actions.h"
#include "config.h"
#include "web_config.h"

SwitchActions::SwitchActions(BleHid& ble)
    : ble_(ble) {}

void SwitchActions::press(size_t index) {
    if (!ble_.is_connected()) {
        Serial.println("BLE not connected");
        return;
    }

    const KeyAction& action = web_config_get_action(index);

    if (index == 0
        && action.modifier == SWITCH_ACTIONS[0].modifier
        && action.key_code == SWITCH_ACTIONS[0].key_code)
    {
        // Default config — run calculator macro
        ble_.send_keypress(KEY_LEFT_GUI, 'r');
        delay(300);
        ble_.send_string("calc");
        ble_.send_keypress(0, KEY_RETURN);
        Serial.println("MACRO gpio=33 - Calculator");
    } else {
        // User-configured key from web UI
        if (action.modifier != 0 || action.key_code != 0) {
            ble_.send_key_down(action.modifier, action.key_code);
            Serial.print("SEND  gpio=");
            Serial.print(SWITCH_PINS[index]);
            Serial.print("  key=");
            Serial.println((char)action.key_code);
        }
    }
}

void SwitchActions::release(size_t index) {
    const KeyAction& action = web_config_get_action(index);

    if (index == 0
        && action.modifier == SWITCH_ACTIONS[0].modifier
        && action.key_code == SWITCH_ACTIONS[0].key_code)
    {
        return;  // calculator macro already released all keys
    }

    ble_.send_key_up();
    Serial.print("UP    gpio=");
    Serial.println(SWITCH_PINS[index]);
}
