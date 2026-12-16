// SteamX - Level 1 - Session 18 - Motor test
// Each motor turns forward, stops, turns backward, stops. Then both motors together.
// Put the robot on a box so the wheels turn in the air! Switch the battery ON after uploading.

// ---- pins (same as the approved SteamX robots) ----
const int ENA = 11, IN1 = 10, IN2 = 9;    // left motor  (L298N OUT1/OUT2)
const int IN3 = 8,  IN4 = 7,  ENB = 6;    // right motor (L298N OUT3/OUT4)

const int SPEED = 150;      // 0 = stop, 255 = full speed (PWM, from S5)
const int RUN_TIME = 2000;  // ms each move
const int PAUSE = 1000;     // ms stop between moves

void setup() {
  pinMode(ENA, OUTPUT); pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(ENB, OUTPUT); pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
  delay(3000);              // 3 s to put the robot on its box
}

void loop() {
  // 1) LEFT motor forward: IN1 HIGH, IN2 LOW = one pair of "valves" open
  digitalWrite(IN1, HIGH); digitalWrite(IN2, LOW);
  analogWrite(ENA, SPEED);
  delay(RUN_TIME);
  analogWrite(ENA, 0);      // stop (no power)
  delay(PAUSE);

  // 2) LEFT motor backward: the other pair of valves
  digitalWrite(IN1, LOW); digitalWrite(IN2, HIGH);
  analogWrite(ENA, SPEED);
  delay(RUN_TIME);
  analogWrite(ENA, 0);
  delay(PAUSE);

  // 3) RIGHT motor forward
  digitalWrite(IN3, HIGH); digitalWrite(IN4, LOW);
  analogWrite(ENB, SPEED);
  delay(RUN_TIME);
  analogWrite(ENB, 0);
  delay(PAUSE);

  // 4) RIGHT motor backward
  digitalWrite(IN3, LOW); digitalWrite(IN4, HIGH);
  analogWrite(ENB, SPEED);
  delay(RUN_TIME);
  analogWrite(ENB, 0);
  delay(PAUSE);

  // 5) BOTH forward: the robot drives straight (if both wheels turn the same way!)
  digitalWrite(IN1, HIGH); digitalWrite(IN2, LOW);
  digitalWrite(IN3, HIGH); digitalWrite(IN4, LOW);
  analogWrite(ENA, SPEED); analogWrite(ENB, SPEED);
  delay(RUN_TIME);
  analogWrite(ENA, 0); analogWrite(ENB, 0);
  delay(PAUSE);

  // 6) BOTH backward
  digitalWrite(IN1, LOW); digitalWrite(IN2, HIGH);
  digitalWrite(IN3, LOW); digitalWrite(IN4, HIGH);
  analogWrite(ENA, SPEED); analogWrite(ENB, SPEED);
  delay(RUN_TIME);
  analogWrite(ENA, 0); analogWrite(ENB, 0);
  delay(5000);              // long pause, then everything again
}
