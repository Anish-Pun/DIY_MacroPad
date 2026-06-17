#include <Arduino.h>
#include "matrix.h"

void on_key_event(uint8_t row, uint8_t col, bool pressed) {
    Serial.print(pressed ? "DOWN" : "UP  ");
    Serial.print("  row=");
    Serial.print(row);
    Serial.print("  col=");
    Serial.println(col);
}

void setup() {
    Serial.begin(115200);
    matrix_init();
    matrix_set_callback(on_key_event);
    Serial.println("MacroPad ready");
}

void loop() {
    matrix_scan();
}
