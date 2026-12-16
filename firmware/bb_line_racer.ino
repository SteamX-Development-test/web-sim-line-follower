// SteamX - Level 1 - Session 21 - Line racer (competition version of the S20 line follower)
// Two line sensors sit on both sides of the black tape.
//   both see white  -> the line is between them -> drive straight
//   left sees black -> the line went left        -> turn left
//   right sees black-> the line went right       -> turn right
//   both see black  -> a crossing or a wide mark -> drive straight
// All the numbers you may tune are at the top. Change ONE of them per test!

// ---------- tuning knobs (write every change in your tuning log) ----------
const int BASE_SPEED = 150;    // both wheels on a straight (0-255)
const int OUTER_SPEED = 170;   // outer wheel in a turn
const int INNER_SPEED = 0;     // inner wheel in a turn: 0 = pivot, negative = spin backward
const int BLACK = HIGH;        // sensor value over black tape (TCRT5000: HIGH; flip if yours differ)
const int START_DELAY = 3;     // seconds of countdown after reset

// ---------- pins (Basic Bot pin map, same as S18-S20) ----------
const int ENA = 11, IN1 = 10, IN2 = 9;    // left motor  (L298N OUT1/OUT2)
const int IN3 = 8, IN4 = 7, ENB = 6;      // right motor (L298N OUT3/OUT4)
const int LEFT_SENSOR = A0;                // left line sensor DO (A0 used as a digital pin)
const int RIGHT_SENSOR = A1;               // right line sensor DO

void setup() {
  pinMode(ENA, OUTPUT); pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(ENB, OUTPUT); pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
  pinMode(LEFT_SENSOR, INPUT);
  pinMode(RIGHT_SENSOR, INPUT);
  pinMode(LED_BUILTIN, OUTPUT);
  stopRobot();

  // countdown: the board LED blinks once per second, then the race starts
  for (int i = 0; i < START_DELAY; i++) {
    digitalWrite(LED_BUILTIN, HIGH);
    delay(500);
    digitalWrite(LED_BUILTIN, LOW);
    delay(500);
  }
}

void loop() {
  bool leftBlack = (digitalRead(LEFT_SENSOR) == BLACK);
  bool rightBlack = (digitalRead(RIGHT_SENSOR) == BLACK);

  if (leftBlack && !rightBlack) {
    drive(INNER_SPEED, OUTER_SPEED);        // turn left: left wheel is the inner wheel
  } else if (rightBlack && !leftBlack) {
    drive(OUTER_SPEED, INNER_SPEED);        // turn right
  } else {
    drive(BASE_SPEED, BASE_SPEED);          // both white or both black: straight on
  }
}

// ---------- motor functions ----------
// drive(left, right): speeds from -255 (full backward) to 255 (full forward)
void drive(int leftSpeed, int rightSpeed) {
  setMotor(ENA, IN1, IN2, leftSpeed);
  setMotor(ENB, IN3, IN4, rightSpeed);
}

void stopRobot() {
  drive(0, 0);
}

// one motor through one half of the L298N (H-bridge)
void setMotor(int enPin, int inA, int inB, int speed) {
  if (speed > 0) {              // forward
    digitalWrite(inA, HIGH);
    digitalWrite(inB, LOW);
  } else if (speed < 0) {       // backward
    digitalWrite(inA, LOW);
    digitalWrite(inB, HIGH);
    speed = -speed;             // the PWM value must be positive
  } else {                      // stop
    digitalWrite(inA, LOW);
    digitalWrite(inB, LOW);
  }
  if (speed > 255) {
    speed = 255;
  }
  analogWrite(enPin, speed);
}
