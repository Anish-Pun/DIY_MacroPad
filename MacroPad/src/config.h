#pragma once

#include <BleKeyboard.h>
#include <cstdint>

constexpr size_t NUM_SWITCHES = 6;
constexpr uint8_t SWITCH_PINS[NUM_SWITCHES] = {33, 32, 25, 26, 27, 14};

constexpr unsigned long DEBOUNCE_MS = 10;
constexpr unsigned long SCAN_INTERVAL_MS = 5;

// Simple key action (modifier + key code)
struct KeyAction {
    uint8_t modifier;
    uint8_t key_code;
};

// Used for switches that just send a single keypress
// Custom actions (like macros) are defined in main.cpp
constexpr KeyAction SWITCH_ACTIONS[NUM_SWITCHES] = {
    {0, KEY_RETURN},  // GPIO 33 — custom action takes priority
    {0, 'B'},         // GPIO 32
    {0, 'C'},         // GPIO 25
    {0, 'D'},         // GPIO 26
    {0, 'E'},         // GPIO 27
    {0, 'F'},         // GPIO 14
};
