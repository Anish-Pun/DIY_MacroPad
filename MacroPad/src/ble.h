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

    void send_key_down(uint8_t modifier, uint8_t key_code);
    void send_key_up();
    void send_keypress(uint8_t modifier, uint8_t key_code);

private:
    BleConfig config_;
    BleKeyboard keyboard_;
};
