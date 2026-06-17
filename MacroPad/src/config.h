#pragma once

#include <cstdint>

constexpr size_t NUM_SWITCHES = 6;
constexpr uint8_t SWITCH_PINS[NUM_SWITCHES] = {33, 32, 25, 26, 27, 14};

constexpr unsigned long DEBOUNCE_MS = 10;
constexpr unsigned long SCAN_INTERVAL_MS = 5;

struct KeyAction {
    uint8_t modifier;
    uint8_t key_code;
};

constexpr KeyAction SWITCH_ACTIONS[NUM_SWITCHES] = {
    {0, 'A'},
    {0, 'B'},
    {0, 'C'},
    {0, 'D'},
    {0, 'E'},
    {0, 'F'},
};
