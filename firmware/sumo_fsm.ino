// SteamX - Level 2 - Session 16 - Sumo challenge: one state machine (switch-case) for Option A (S13 line follower + plough) or Option B (Sumo v14)
// The robot is always in exactly ONE state. Each state has one job and its own exits:
//   START        : wait 5 s (contest rule)                 -> SEARCH after 5 s, only if both edge sensors see black
//   SEARCH       : spin on the spot and look                -> ESCAPE_EDGE if edge, ATTACK if opponent < ATTACK_CM,
//                                                              TURN_TO_REAR if a rear sensor sees something (Option B)
//   ATTACK       : full speed forward (push!)               -> ESCAPE_EDGE if edge, BACK_OFF after ATTACK_MAX_MS,
//                                                              SEARCH if opponent lost
//   BACK_OFF     : straight back a little (no endless stall) -> SEARCH after BACKOFF_MS
//   ESCAPE_EDGE  : back away from the white edge in a curve -> SEARCH after ESCAPE_MS (SAFE_STOP if still white)
//   TURN_TO_REAR : Option B only - spin toward a rear sensor -> ESCAPE_EDGE, ATTACK, or SEARCH after REAR_MAX_MS
//   SAFE_STOP    : motors off for good - an edge sensor is unplugged or broken (reset to try again)
// TWO ROBOTS, ONE SKETCH (the teacher chooses): set ROBOT_OPTION below.
//   'A' = the S13 Line Follower + plough: edge sensors = the OUTER line sensors S1 (A0) and S4 (A3), read DIGITAL (DO)
//   'B' = the Sumo v14: edge sensors under the wedge on A0 / A1, read ANALOG (AO, white = a low number),
//         2 rear HW-201 sensors on D2 / D3 (LOW = something behind), left wheel geared the other way round
// Everything else is the same on both robots: motors 11/10/9 + 8/7/6, HC-SR04 TRIG D4 / ECHO D5.
// SAFE DEFAULT: a 100 kΩ resistor from each edge pin to GND. An unplugged edge sensor then reads LOW / 0 = "white",
// so the robot backs off and stops instead of driving blind out of the ring.
// Desk test (no robot): LEDs on D10, D9, D8, D7 show the wheels; buttons on the two edge pins (to GND) are the edge,
// each pin also gets 10 kΩ to 5V (= a sensor on black) next to its 100 kΩ to GND.

// ---------- plan knobs: the best PLAN wins (all robots are the same) ----------
const int ATTACK_CM = 40;         // opponent closer than this -> attack
const int SEARCH_SPEED = 140;     // spin speed while searching
const int ATTACK_SPEED = 255;     // push speed
const int BACK_SPEED = 200;       // reverse speed when escaping the edge
const unsigned long START_MS = 5000;    // wait after switching on (rule)
const unsigned long ESCAPE_MS = 600;    // how long to back away
const unsigned long ATTACK_MAX_MS = 3000;  // pushing longer than this = a stall: back off and try again
const unsigned long BACKOFF_MS = 400;      // how long to back off after a stall
const int WHITE = LOW;            // Option A: TCRT5000 DO is LOW over the white edge (BLACK = HIGH, S13)
const int EDGE_WHITE = 400;       // Option B: AO below this = white edge (read your own numbers in the Serial Monitor)
const int REAR_SPEED = 200;       // Option B: spin speed toward a rear sensor
const unsigned long REAR_MAX_MS = 900;     // Option B: give up turning to the rear after this

// ---------- pins (class pin map + HC-SR04 TRIG D4 / ECHO D5, as in S14; the same on both robots) ----------
const int ENA = 11, IN1 = 10, IN2 = 9;      // left motor  (L298N OUT1/OUT2)
const int IN3 = 8,  IN4 = 7,  ENB = 6;      // right motor (L298N OUT3/OUT4)
const int TRIG = 4, ECHO = 5;               // HC-SR04 looking forward
#define ROBOT_OPTION 'A'                    // 'A' = Line Follower + plough, 'B' = Sumo v14
#if ROBOT_OPTION == 'B'
const int EDGE_LEFT = A0, EDGE_RIGHT = A1;  // Sumo v14: TCRT5000 AO under the wedge, looking down
const int REAR_LEFT = 2, REAR_RIGHT = 3;    // Sumo v14: HW-201 OUT at the back (LOW = something there)
const int LEFT_DIR = -1;                    // Sumo v14: the gears turn the left wheel the other way round
#else
const int EDGE_LEFT = A0, EDGE_RIGHT = A3;  // Line Follower: outer line sensors S1 / S4 (TCRT5000 DO), looking down
const int LEFT_DIR = 1;                     // Line Follower: motor = wheel
#endif

// ---------- the state machine ----------
enum State { START, SEARCH, ATTACK, BACK_OFF, ESCAPE_EDGE, TURN_TO_REAR, SAFE_STOP };
String NAMES[7] = {"START", "SEARCH", "ATTACK", "BACK_OFF", "ESCAPE_EDGE", "TURN_TO_REAR", "SAFE_STOP"};
State state = START;
unsigned long stateStart = 0;     // when we entered this state (S04 software timer)
int rearDir = 0;                  // Option B: -1 = turn left, +1 = turn right

void setup() {
  Serial.begin(9600);
  pinMode(ENA, OUTPUT); pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(ENB, OUTPUT); pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  pinMode(EDGE_LEFT, INPUT);        // INPUT, not INPUT_PULLUP: the 100 kΩ to GND makes "unplugged" = white
  pinMode(EDGE_RIGHT, INPUT);
  changeState(START);
}

void loop() {
  bool edge = edgeSeen();           // read the inputs ONCE per pass
  int cm = distanceCm();
  int rear = rearSide();            // 0 on Option A (no rear sensors)
  unsigned long timeInState = millis() - stateStart;

  switch (state) {
    case START:
      drive(0, 0);
      if (timeInState >= START_MS && !edge) {   // a sensor on white at the start? check it first
        changeState(SEARCH);
      }
      break;

    case SEARCH:
      drive(SEARCH_SPEED, -SEARCH_SPEED);       // spin right on the spot
      if (edge) {
        changeState(ESCAPE_EDGE);               // the edge always comes first
      } else if (cm < ATTACK_CM) {
        changeState(ATTACK);
      } else if (rear != 0) {
        rearDir = rear;                         // Option B: something behind us
        changeState(TURN_TO_REAR);
      }
      break;

    case ATTACK:
      drive(ATTACK_SPEED, ATTACK_SPEED);
      if (edge) {
        changeState(ESCAPE_EDGE);
      } else if (timeInState >= ATTACK_MAX_MS) {
        changeState(BACK_OFF);                  // nose to nose for too long: a stall
      } else if (cm >= ATTACK_CM) {
        changeState(SEARCH);                    // lost it: look again
      }
      break;

    case BACK_OFF:
      drive(-BACK_SPEED, -BACK_SPEED);          // straight back, then look again
      if (timeInState >= BACKOFF_MS) {
        changeState(SEARCH);
      }
      break;

    case ESCAPE_EDGE:
      drive(-BACK_SPEED, -BACK_SPEED / 2);      // back away in a curve
      if (timeInState >= ESCAPE_MS) {
        if (edge) {
          changeState(SAFE_STOP);               // still "white" after backing away: the sensor cannot be trusted
        } else {
          changeState(SEARCH);
        }
      }
      break;

    case TURN_TO_REAR:                          // Option B only
      drive(rearDir * REAR_SPEED, -rearDir * REAR_SPEED);
      if (edge) {
        changeState(ESCAPE_EDGE);
      } else if (cm < ATTACK_CM) {
        changeState(ATTACK);                    // it is in front of us now
      } else if (timeInState >= REAR_MAX_MS) {
        changeState(SEARCH);
      }
      break;

    case SAFE_STOP:
      drive(0, 0);                              // stays here until the reset button
      break;
  }
}

// every state change goes through here: remember the time and tell the Serial Monitor
void changeState(State next) {
  state = next;
  stateStart = millis();
  Serial.println(NAMES[next]);
}

// ---------- inputs ----------
bool edgeSeen() {
  return isWhite(EDGE_LEFT) || isWhite(EDGE_RIGHT);
}

bool isWhite(int pin) {
#if ROBOT_OPTION == 'B'
  return analogRead(pin) < EDGE_WHITE;      // Sumo v14: AO, a number from 0 to 1023
#else
  return digitalRead(pin) == WHITE;         // Line Follower: DO, HIGH or LOW
#endif
}

// Option B: -1 = something behind on the left, +1 = on the right, 0 = nothing (always 0 on Option A)
int rearSide() {
#if ROBOT_OPTION == 'B'
  if (digitalRead(REAR_LEFT) == LOW) {
    return -1;
  }
  if (digitalRead(REAR_RIGHT) == LOW) {
    return 1;
  }
#endif
  return 0;
}

// distance in cm; 999 = nothing within about 1 m (pulseIn gives up after 6 ms, so loop() stays fast)
int distanceCm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 6000);
  if (us == 0) {
    return 999;
  }
  return us / 58;
}

// ---------- motor functions (from L1 S21) ----------
// drive(left, right): speeds from -255 (full backward) to 255 (full forward), for the WHEELS
void drive(int leftSpeed, int rightSpeed) {
  setMotor(ENA, IN1, IN2, leftSpeed * LEFT_DIR);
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
