// SteamX - Level 1 - Session 19 - Drive functions
// The robot drives a square: forward, turn right 90 degrees, four times.
// Every move is a FUNCTION: we write it once and call it by its name.

// ---- pins (same as the approved SteamX robots) ----
const int ENA = 11, IN1 = 10, IN2 = 9;    // left motor  (L298N OUT1/OUT2)
const int IN3 = 8,  IN4 = 7,  ENB = 6;    // right motor (L298N OUT3/OUT4)

const int SPEED = 150;      // 0 = stop, 255 = full speed
const int SIDE = 1500;      // ms of driving for one side of the square
const int TURN_90 = 450;    // ms for a 90 degree spin turn - measure YOUR robot!

void setup() {
  pinMode(ENA, OUTPUT); pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(ENB, OUTPUT); pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
  delay(3000);              // 3 s to put the robot on the floor
}

void loop() {
  for (int i = 0; i < 4; i++) {   // a square has 4 sides
    moveForward(SIDE);
    stopRobot(300);
    turnRight(TURN_90);
    stopRobot(300);
  }
  stopRobot(5000);                // rest, then drive the square again
}

// ---- one motor: dir = 1 forward, -1 backward, 0 stop ----
void leftMotor(int dir) {
  if (dir == 1) {
    digitalWrite(IN1, HIGH); digitalWrite(IN2, LOW);
    analogWrite(ENA, SPEED);
  } else if (dir == -1) {
    digitalWrite(IN1, LOW); digitalWrite(IN2, HIGH);
    analogWrite(ENA, SPEED);
  } else {
    analogWrite(ENA, 0);
  }
}

void rightMotor(int dir) {
  if (dir == 1) {
    digitalWrite(IN3, HIGH); digitalWrite(IN4, LOW);
    analogWrite(ENB, SPEED);
  } else if (dir == -1) {
    digitalWrite(IN3, LOW); digitalWrite(IN4, HIGH);
    analogWrite(ENB, SPEED);
  } else {
    analogWrite(ENB, 0);
  }
}

// ---- robot moves: each one runs for ms milliseconds ----
void moveForward(int ms) {
  leftMotor(1);  rightMotor(1);
  delay(ms);
}

void moveBackward(int ms) {
  leftMotor(-1); rightMotor(-1);
  delay(ms);
}

void turnLeft(int ms) {          // spin turn: wheels turn opposite ways
  leftMotor(-1); rightMotor(1);
  delay(ms);
}

void turnRight(int ms) {
  leftMotor(1);  rightMotor(-1);
  delay(ms);
}

void pivotLeft(int ms) {         // pivot turn: one wheel stands still
  leftMotor(0);  rightMotor(1);
  delay(ms);
}

void pivotRight(int ms) {
  leftMotor(1);  rightMotor(0);
  delay(ms);
}

void stopRobot(int ms) {
  leftMotor(0);  rightMotor(0);
  delay(ms);
}
