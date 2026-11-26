#pragma once

#include <BleKeyboard.h>
#include <cstdint>

constexpr const char* FIRMWARE_VERSION = "0.2.0";

constexpr size_t NUM_SWITCHES = 6;
constexpr uint8_t SWITCH_PINS[NUM_SWITCHES] = {33, 32, 25, 26, 27, 14};

constexpr unsigned long DEBOUNCE_MS = 10;
constexpr unsigned long SCAN_INTERVAL_MS = 5;

constexpr size_t MAX_ICON_LEN = 32;
constexpr size_t MAX_TEXT_LEN = 64;

// Action types
constexpr uint8_t ACTION_KEYBOARD = 0;
constexpr uint8_t ACTION_APP     = 1;
constexpr uint8_t ACTION_TEXT    = 2;
constexpr uint8_t ACTION_MEDIA   = 3;
constexpr uint8_t ACTION_DISCORD = 4;

// Key action: modifier + key_code reused across types
// For ACTION_KEYBOARD: press modifier+key_code
// For ACTION_APP: press modifier+key_code (Win+R), type text, press Enter
struct KeyAction {
    uint8_t action_type;
    uint8_t modifier;
    uint8_t key_code;
    char icon[MAX_ICON_LEN];
    char text[MAX_TEXT_LEN];
};

// Default switch actions
constexpr KeyAction SWITCH_ACTIONS[NUM_SWITCHES] = {
    {ACTION_KEYBOARD, 0, KEY_RETURN, "", ""},
    {ACTION_KEYBOARD, 0, 'b', "", ""},
    {ACTION_KEYBOARD, 0, 'c', "", ""},
    {ACTION_KEYBOARD, 0, 'd', "", ""},
    {ACTION_KEYBOARD, 0, 'e', "", ""},
    {ACTION_KEYBOARD, 0, 'f', "", ""},
};
