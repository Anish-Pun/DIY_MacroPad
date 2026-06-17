#include <Arduino.h>

const int KEY_PIN = 33;

void setup() {
  Serial.begin(115200);
  pinMode(KEY_PIN, INPUT_PULLUP);
}

int lastState = HIGH;

void loop() {
  int currentState = digitalRead(KEY_PIN);
  if (currentState == LOW && lastState == HIGH) {
    Serial.println("Key pressed");
  } else if (currentState == HIGH && lastState == LOW) {
    Serial.println("Key released");
  }
  lastState = currentState;
  delay(50);
}