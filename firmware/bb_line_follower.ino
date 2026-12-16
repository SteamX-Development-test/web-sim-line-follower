// SteamX - Level 1 - Session 20 - Line follower (bang-bang)
// Two sensors ride on both sides of a black line.
//   both white  -> the line is between them -> forward
//   left black  -> the line went left       -> pivot left
//   right black -> the line went right      -> pivot right
//   both black  -> a crossing               -> forward
// The robot looks, moves for a moment (STEP ms), and looks again - many times per second.

// ---- pins (Basic Bot: same motor pins as all SteamX robots) ----
const int ENA = 11, IN1 = 10, IN2 = 9;    // left motor  (L298N OUT1/OUT2)
const int IN3 = 8,  IN4 = 7,  ENB = 6;    // right motor (L298N OUT3/OUT4)
const int LEFT_SENSOR = A0;               // left line sensor DO (A0 used as a digital pin)
const int RIGHT_SENSOR = A1;              // right line sensor DO

// ---- settings to tune ----
const int SPEED = 130;      // slower = more reliable, faster = more fun
const int STEP = 10;        // ms of moving between two looks at the sensors
const int BLACK = HIGH;     // TCRT5000 module: HIGH over black (check with line_sensor_test)

void setup() {
  pinMode(ENA, OUTPUT); pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(ENB, OUTPUT); pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
  pinMode(LEFT_SENSOR, INPUT);
  pinMode(RIGHT_SENSOR, INPUT);
  stopRobot(3000);          // 3 s to put the robot on the line
}

void loop() {
  bool leftBlack = (digitalRead(LEFT_SENSOR) == BLACK);
  bool rightBlack = (digitalRead(RIGHT_SENSOR) == BLACK);

  if (leftBlack && !rightBlack) {
    pivotLeft(STEP);        // line is under the left sensor: steer left
  } else if (rightBlack && !leftBlack) {
    pivotRight(STEP);       // line is under the right sensor: steer right
  } else {
    moveForward(STEP);      // both white (line in the middle) or both black (crossing)
  }
}

// ---- motor functions from S19 ----
void leftMotor(int dir) {   // dir: 1 forward, -1 backward, 0 stop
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

void moveForward(int ms) {
  leftMotor(1);  rightMotor(1);
  delay(ms);
}

void pivotLeft(int ms) {    // left wheel stops, right wheel pushes: turns left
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
