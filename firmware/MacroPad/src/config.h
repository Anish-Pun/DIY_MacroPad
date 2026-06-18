#pragma once

#include <BleKeyboard.h>
#include <cstdint>

constexpr size_t NUM_SWITCHES = 6;
constexpr uint8_t SWITCH_PINS[NUM_SWITCHES] = {33, 32, 25, 26, 27, 14};

constexpr unsigned long DEBOUNCE_MS = 10;
constexpr unsigned long SCAN_INTERVAL_MS = 5;

constexpr size_t MAX_ICON_LEN = 32;

// Simple key action (modifier + key code + optional icon name)
struct KeyAction {
    uint8_t modifier;
    uint8_t key_code;
    char icon[MAX_ICON_LEN];
};

// Default switch actions
constexpr KeyAction SWITCH_ACTIONS[NUM_SWITCHES] = {
    {0, KEY_RETURN, ""},
    {0, 'B', ""},
    {0, 'C', ""},
    {0, 'D', ""},
    {0, 'E', ""},
    {0, 'F', ""},
};
