#pragma once

#include <BleKeyboard.h>
#include <cstdint>

constexpr const char* FIRMWARE_VERSION = "0.3.1";

constexpr size_t NUM_SWITCHES = 6;
constexpr uint8_t SWITCH_PINS[NUM_SWITCHES] = {14, 32, 33, 25, 26, 27};

constexpr unsigned long DEBOUNCE_MS = 10;
constexpr unsigned long SCAN_INTERVAL_MS = 5;
constexpr unsigned long RUN_DIALOG_WAIT_MS = 600;  // Win+R until the Run box accepts typing

constexpr size_t MAX_ICON_LEN = 32;
constexpr size_t MAX_TEXT_LEN = 64;
constexpr size_t MAX_LABEL_LEN = 24;

// Modifier bitmask, same bit order as USB HID (bit i = KEY_LEFT_CTRL + i)
constexpr uint8_t MOD_CTRL  = 0x01;
constexpr uint8_t MOD_SHIFT = 0x02;
constexpr uint8_t MOD_ALT   = 0x04;
constexpr uint8_t MOD_WIN   = 0x08;

// Action types
constexpr uint8_t ACTION_KEYBOARD = 0;
constexpr uint8_t ACTION_APP     = 1;
constexpr uint8_t ACTION_TEXT    = 2;
constexpr uint8_t ACTION_MEDIA   = 3;
constexpr uint8_t ACTION_DISCORD = 4;

// Key action: modifiers + key_code reused across types
// For ACTION_KEYBOARD: press modifiers+key_code
// For ACTION_APP: press modifiers+key_code (Win+R), type text, press Enter
struct KeyAction {
    uint8_t action_type;
    uint8_t modifier;   // MOD_* bitmask
    uint8_t key_code;
    char icon[MAX_ICON_LEN];
    char text[MAX_TEXT_LEN];
    char label[MAX_LABEL_LEN];  // optional name shown on the dashboard
};

// Default switch actions
constexpr KeyAction SWITCH_ACTIONS[NUM_SWITCHES] = {
    {ACTION_KEYBOARD, 0, KEY_RETURN, "", "", ""},
    {ACTION_KEYBOARD, 0, 'b', "", "", ""},
    {ACTION_KEYBOARD, 0, 'c', "", "", ""},
    {ACTION_KEYBOARD, 0, 'd', "", "", ""},
    {ACTION_KEYBOARD, 0, 'e', "", "", ""},
    {ACTION_KEYBOARD, 0, 'f', "", "", ""},
};
