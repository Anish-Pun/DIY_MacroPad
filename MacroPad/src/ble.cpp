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

void BleHid::send_key_down(uint8_t modifier, uint8_t key_code) {
    if (modifier != 0) {
        keyboard_.press(modifier);
    }
    keyboard_.press(key_code);
}

void BleHid::send_key_up() {
    keyboard_.releaseAll();
}

void BleHid::send_keypress(uint8_t modifier, uint8_t key_code) {
    send_key_down(modifier, key_code);
    delay(10);
    send_key_up();
}

void BleHid::send_string(const char* text) {
    keyboard_.print(text);
}
