#include <Arduino.h>
#include "ble.h"

BleHid::BleHid(const BleConfig& config)
    : config_(config)
    , keyboard_(config.device_name, config.manufacturer) {}

bool BleHid::begin() {
    keyboard_.begin();
    return true;
}

bool BleHid::is_connected() {
    return keyboard_.isConnected();
}

void BleHid::send_key_down(uint8_t modifiers, uint8_t key_code) {
    for (uint8_t bit = 0; bit < 4; ++bit) {
        if (modifiers & (1 << bit)) keyboard_.press(KEY_LEFT_CTRL + bit);
    }
    if (key_code != 0) keyboard_.press(key_code);
}

void BleHid::send_key_up() {
    keyboard_.releaseAll();
}

void BleHid::send_keypress(uint8_t modifiers, uint8_t key_code) {
    send_key_down(modifiers, key_code);
    delay(10);
    send_key_up();
}

void BleHid::send_string(const char* text) {
    keyboard_.print(text);
}
