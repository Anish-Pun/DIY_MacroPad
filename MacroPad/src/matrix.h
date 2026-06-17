#pragma once

#include <Arduino.h>
#include <stdint.h>

typedef void (*matrix_callback_t)(uint8_t row, uint8_t col, bool pressed);

void matrix_init();
void matrix_scan();
void matrix_set_callback(matrix_callback_t cb);
