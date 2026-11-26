#pragma once

#include "config.h"
#include "ble.h"

void web_config_init(BleHid& ble);
void web_config_handle_client();

const KeyAction& web_config_get_action(size_t index);
void web_config_set_action(size_t index, uint8_t action_type, uint8_t modifier, uint8_t key_code, const char* icon, const char* text);
