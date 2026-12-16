// SteamX - Level 1 - Session 20 - Line sensor test
// Slide white paper and black tape under the sensor bar and watch the Serial Monitor.
// Turn the small screw on each sensor until it says BLACK over the tape and white over the paper.

const int LEFT_SENSOR = A0;     // left line sensor DO (A0 used as a digital pin)
const int RIGHT_SENSOR = A1;    // right line sensor DO
const int BLACK = HIGH;         // TCRT5000 module: DO is HIGH over black (no light comes back)

void setup() {
  pinMode(LEFT_SENSOR, INPUT);
  pinMode(RIGHT_SENSOR, INPUT);
  Serial.begin(9600);
}

void loop() {
  Serial.print("Left: ");
  if (digitalRead(LEFT_SENSOR) == BLACK) {
    Serial.print("BLACK");
  } else {
    Serial.print("white");
  }
  Serial.print("   Right: ");
  if (digitalRead(RIGHT_SENSOR) == BLACK) {
    Serial.println("BLACK");
  } else {
    Serial.println("white");
  }
  delay(200);
}
