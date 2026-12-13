// SteamX - Level 2 - Session 15 - PID line follower (4 line sensors)
// Closed loop, 100 times per second:
//   1. SENSE   : the 4 sensors tell where the line is -> error from -3 (far left) to +3 (far right)
//   2. COMPARE : target = 0 (line in the middle). error = how far we are off
//   3. CORRECT : correction = KP x error + KD x (change of error) + KI x (sum of errors)
//   4. ACT     : left wheel = BASE + correction, right wheel = BASE - correction
// Tuning order: P only (KD = 0, KI = 0) -> add D -> (I last, small).

// ---------- tuning knobs: change ONE per test and write it in the tuning log ----------
const float KP = 25;          // P: steer in proportion to the error (PWM per error step)
const float KD = 0;           // D: calms the wobble. Start with 0 (P only), then try 60, 100, 150
const float KI = 0;           // I: slowly removes a drift. Keep 0; at the end try 0.5
const int BASE_SPEED = 140;   // both wheels on a straight (0-255)
const int DT = 10;            // ms between two corrections (S04 software timer)
// D-DEMO (trainer, hook): KP 80, KD 150, BASE_SPEED 220, DT 80 (P wobble shows)
const int BLACK = HIGH;       // TCRT5000 module: DO is HIGH over black tape

// ---------- pins (Basic Bot pin map) ----------
const int ENA = 11, IN1 = 10, IN2 = 9;      // left motor  (L298N OUT1/OUT2)
const int IN3 = 8,  IN4 = 7,  ENB = 6;      // right motor (L298N OUT3/OUT4)
const int SENSOR[4] = {A0, A1, A2, A3};     // sensor DO pins, robot's LEFT -> RIGHT
const int WEIGHT[4] = {-3, -1, 1, 3};       // where each sensor sits (steps of 8 mm)

// ---------- the controller's memory ----------
int lastError = 0;            // error of the last correction (for D)
float sumError = 0;           // all errors added up (for I)
unsigned long lastTime = 0;   // when we corrected last (software timer)

void setup() {
  pinMode(ENA, OUTPUT); pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(ENB, OUTPUT); pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
  for (int i = 0; i < 4; i++) {
    pinMode(SENSOR[i], INPUT);
  }
  drive(0, 0);
  delay(3000);                // 3 s to put the robot on the line
  lastTime = millis();
}

void loop() {
  unsigned long now = millis();
  if (now - lastTime >= DT) {         // time for the next correction?
    lastTime = now;

    int error = readError();          // 1 + 2: where is the line? (target = 0)

    int change = error - lastError;   // D: how fast is the error changing?
    lastError = error;
    sumError = sumError + error;      // I: how long have we been off?
    sumError = constrain(sumError, -200, 200);

    int correction = KP * error + KD * change + KI * sumError;   // 3: correct
    drive(BASE_SPEED + correction, BASE_SPEED - correction);     // 4: act
  }
}

// error = average WEIGHT of the sensors that see black
//   -3 = line under the far-left sensor ... 0 = centred ... +3 = far right
int readError() {
  int sum = 0;
  int count = 0;
  for (int i = 0; i < 4; i++) {
    if (digitalRead(SENSOR[i]) == BLACK) {
      sum = sum + WEIGHT[i];
      count = count + 1;
    }
  }
  if (count == 0) {           // no sensor sees the line: it is outside the bar,
    if (lastError < 0) {      // on the side where we saw it last
      return -3;
    }
    if (lastError > 0) {
      return 3;
    }
    return 0;
  }
  return sum / count;
}

// ---------- motor functions (from L1 S21) ----------
// drive(left, right): speeds from -255 (full backward) to 255 (full forward)
void drive(int leftSpeed, int rightSpeed) {
  setMotor(ENA, IN1, IN2, leftSpeed);
  setMotor(ENB, IN3, IN4, rightSpeed);
}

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
  speed = constrain(speed, 0, 255);
  analogWrite(enPin, speed);
}
