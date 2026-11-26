#pragma once

#include <BleKeyboard.h>
#include <cstdint>

struct BleConfig {
    const char* device_name = "MacroPad";
    const char* manufacturer = "DIY";
};

class BleHid {
public:
    explicit BleHid(const BleConfig& config = BleConfig());

    BleHid(const BleHid&) = delete;
    BleHid& operator=(const BleHid&) = delete;

    bool begin();
    bool is_connected();
    const char* name() const { return config_.device_name; }

    void send_key_down(uint8_t modifiers, uint8_t key_code);  // modifiers: MOD_* bitmask
    void send_key_up();
    void send_keypress(uint8_t modifiers, uint8_t key_code);
    void send_string(const char* text);

private:
    BleConfig config_;
    BleKeyboard keyboard_;
};
