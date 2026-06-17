#include <Arduino.h>

#define KEY_PIN 33

const int KEY_PIN = 33;

void setup() {
  Serial.begin(115200);
  pinMode(KEY_PIN, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(KEY_PIN) == LOW) {
    Serial.println("Key pressed");
  } else {
    Serial.println("Key released");
  }
  delay(50);
}