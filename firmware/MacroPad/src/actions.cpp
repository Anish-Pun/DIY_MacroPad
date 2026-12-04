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

    switch (action.action_type) {
        case ACTION_APP: {
            // Win+R → type text → Enter
            uint8_t mod = action.modifier ? action.modifier : MOD_WIN;
            uint8_t key = action.key_code ? action.key_code : 'r';
            ble_.send_keypress(mod, key);
            delay(RUN_DIALOG_WAIT_MS);  // the Run box must be open, or the first letters are lost
            if (strlen(action.text) > 0) {
                ble_.send_string(action.text);
                delay(150);
                ble_.send_keypress(0, KEY_RETURN);
            }
            Serial.print("APP   gpio=");
            Serial.print(SWITCH_PINS[index]);
            Serial.print("  cmd=");
            Serial.println(action.text);
            break;
        }

        case ACTION_KEYBOARD:
        default: {
            if (action.modifier != 0 || action.key_code != 0) {
                ble_.send_key_down(action.modifier, action.key_code);
                Serial.print("SEND  gpio=");
                Serial.print(SWITCH_PINS[index]);
                Serial.print("  key=");
                Serial.println((char)action.key_code);
            }
            break;
        }
    }
}

void SwitchActions::release(size_t index) {
    const KeyAction& action = web_config_get_action(index);

    if (action.action_type == ACTION_APP) {
        // Macro already released all keys, but safe to call
        ble_.send_key_up();
    } else {
        ble_.send_key_up();
    }
    Serial.print("UP    gpio=");
    Serial.println(SWITCH_PINS[index]);
}
