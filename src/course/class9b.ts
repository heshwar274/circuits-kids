import { buttons, buzzer, distance, knob, leds, motor, now, screen, sensor, servo } from '../book/kit'
import { angles, dht, doorSensor, joystick, lineSensor, remote, stepSensor } from './kit'
import type { CourseMonth } from './kit'

// ======================================================================
// 🤖 Class 9, "Design": months 5 to 8. Motors and robots, health and sport, factory machines, the robot challenge.
// ======================================================================

const SCREEN = 'For the screen: #include <LiquidCrystal_I2C.h> and LiquidCrystal_I2C lcd(0x27, 16, 2); at the top, lcd.init(); and lcd.backlight(); in setup. '
const LCD = `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);
`
const LCD_ON = `  lcd.init();
  lcd.backlight();`
// the long function for the distance sensor is already on the page
const SONAR = `// HC-SR04: send a 10 µs ping, then time the echo (sound takes 58 µs per cm, there and back)
long readDistanceCm(int trig, int echo) {
  digitalWrite(trig, LOW);
  delayMicroseconds(2);
  digitalWrite(trig, HIGH);
  delayMicroseconds(10);
  digitalWrite(trig, LOW);
  return pulseIn(echo, HIGH, 30000) / 58;
}
`
const SONAR_START = `void setup() {

}

void loop() {

}

${SONAR}`
// the two wheels of a robot: left on pin 5, right on pin 6
const wheels = [motor('D5', 'left wheel'), motor('D6', 'right wheel', 1)]
const DRIVE = `void drive(int left, int right) {
  analogWrite(5, left);
  analogWrite(6, right);
}
`
const WHEELS_OUT = `  pinMode(5, OUTPUT);
  pinMode(6, OUTPUT);`

export const MONTHS_B: CourseMonth[] = [
  {
    title: 'Motors and robots',
    emoji: '🤖',
    weeks: [
      [
        'Power for the wheels',
        {
          title: 'Start gently',
          pieces: [motor('D5', 'conveyor belt')],
          code: 'ramp up, run, ramp down, rest',
          how: 'void ramp(int from, int to, int step): while or for, analogWrite(5, speed), delay(20). In loop: ramp up from 0 to 250, delay(1000), ramp down, delay(1000).',
          sketch: `void setup() {
  pinMode(5, OUTPUT);
}

void loop() {
  for (int speed = 0; speed <= 250; speed += 10) {
    run(speed);
  }
  delay(1000);
  for (int speed = 250; speed >= 0; speed -= 10) {
    run(speed);
  }
  delay(1000);
}

void run(int speed) {
  analogWrite(5, speed);
  delay(40);
}
`,
          typed: ['function', 'for', 'analogWrite'],
          tests: [['It runs', 'Press Start.', ['spin']], ['It rests', 'Wait for the ramp down.', ['!spin+@spin']]],
          explore: ['Stop it with digitalWrite at full speed. What happens to a glass on the belt?', 'Ramps of different length for starting and braking.', 'Print the speed: draw the curve in the plotter.'],
          learn: [
            ['A jump costs power', 'A motor that starts at full power takes a big current for a moment, and the gears get a blow. A ramp is kind to everything.', 'motor'],
            ['The pin is only the boss', 'The battery gives the current, the transistor is the tap, and the pin only says how far to open it.', 'transistor'],
          ],
          ask: ['Why do we not connect the motor directly to the pin?', ['It needs far more current than a pin can give', 'It would turn backwards', 'The colour is wrong'], 0, 'A pin gives 20 mA safely, a motor wants hundreds.'],
        },
        {
          title: 'Two wheels, one robot',
          pieces: wheels,
          code: 'drive(left, right): straight on, curve, stop',
          how: 'void drive(int left, int right) { analogWrite(5, left); analogWrite(6, right); } In loop: drive(200, 200) 1.5 s, drive(200, 0) 0.7 s (a curve to the right), drive(0, 0) 1 s.',
          sketch: `void setup() {
${WHEELS_OUT}
}

void loop() {
  drive(200, 200);
  delay(1500);
  drive(200, 0);
  delay(700);
  drive(0, 0);
  delay(1000);
}

${DRIVE}`,
          typed: ['function', 'analogWrite'],
          tests: [['Straight on: both wheels', 'Press Start.', ['spinCount:2']], ['Curve: one wheel', 'Watch the wheels.', ['spinCount:1+@spinCount:2']], ['Stop', 'And rest.', ['!spin+@spin']]],
          explore: ['Drive a square: four sides, four curves. Use a for loop.', 'A wide curve: drive(200, 120).', 'Real motors are never equally strong. How do you make the robot go straight?'],
          learn: [
            ['Steering without a steering wheel', 'If the left wheel turns faster, the robot goes to the right. Tanks and wheelchairs steer like this.', 'robot'],
            ['One command for two wheels', 'After this function nobody thinks about pins any more, only about driving.', 'loopFlow'],
          ],
          ask: ['drive(0, 200): where does the robot turn?', ['To the left', 'To the right', 'Straight on'], 0, 'The right wheel pushes it round to the left.'],
        },
        {
          hook: 'Two students are wheels. They hold a stick between them. How must they walk so that the “robot” turns right? And on the spot?',
          ideas: [['PWM and torque', 'Below a certain value a motor only hums. Find this value for each real motor.'], ['Differential drive', 'Two driven wheels and a small ball: the simplest robot that can go everywhere.']],
          high: ['🪐', 'Six wheels on Mars', 'The rover Perseverance has six wheels, each with its own motor. It drives at most about 150 metres an hour, so that it never gets stuck.'],
          asks: [['How would you drive backwards?', 'The current must flow the other way. A motor driver chip (H-bridge) does this.'], ['What happens if one battery is for motors and board together?', 'When the motor starts, the voltage drops and the board may restart.']],
          mistakes: ['GND of the battery and GND of the Arduino are not joined.', 'The ramp counts down with speed > 0 and stops at 10.'],
          home: 'Push a shopping trolley straight on, then in a curve. Which side works more?',
        },
      ],
      [
        'A robot that sees',
        {
          title: 'Stop before the wall',
          pieces: [distance('D9', 'D10'), ...wheels, leds([['D13', 'red', 'brake light']])],
          code: 'drive while the way is free, stop at 20 cm',
          how: 'readDistanceCm is ready on the page. long cm = readDistanceCm(9, 10); if (cm < 20) { drive(0, 0); brake light on } else { drive(200, 200); off } delay(50);',
          sketch: `void setup() {
  pinMode(9, OUTPUT);
  pinMode(10, INPUT);
${WHEELS_OUT}
  pinMode(13, OUTPUT);
}

void loop() {
  long cm = readDistanceCm(9, 10);
  if (cm < 20) {
    drive(0, 0);
    digitalWrite(13, HIGH);
  } else {
    drive(200, 200);
    digitalWrite(13, LOW);
  }
  delay(50);
}

${DRIVE}
${SONAR}`,
          start: SONAR_START,
          typed: ['function', 'if', 'analogWrite', 'pulseIn'],
          play: [{ room: { distance: 100 } }, { room: { distance: 10 } }, { room: { distance: 100 } }],
          tests: [['Free way: it drives', 'Press Start with nothing in front.', ['far+spinCount:2+!lit']], ['A wall: it stops', 'Move the wall to 10 cm.', ['close+!spin+lit:red']]],
          explore: ['Slow down between 60 and 20 cm: map the distance to the speed.', 'The braking way grows with the speed. Try it with a ball.', 'A glass wall, a curtain: does the sensor see them?'],
          learn: [
            ['Sense, think, act', 'Every robot runs this circle again and again: measure, decide, move.', 'robot'],
            ['Bats do it', 'They shout so high that we cannot hear it, and listen for the echo. So they fly in complete darkness.', 'game:distance'],
          ],
          ask: ['Which three steps does a robot repeat for ever?', ['Sense, think, act', 'Start, stop, rest', 'Left, right, left'], 0, 'This is the main loop of every robot.'],
        },
        {
          title: 'Find your own way',
          pieces: [distance('D9', 'D10'), ...wheels, buzzer('D8')],
          code: 'wall ahead: beep, turn, go on',
          how: 'if (readDistanceCm(9, 10) < 25) avoid(); else drive(200, 200); void avoid() { drive(0, 0); tone(8, 500, 200); delay(400); drive(200, 0); delay(600); }',
          sketch: `void setup() {
  pinMode(9, OUTPUT);
  pinMode(10, INPUT);
${WHEELS_OUT}
}

void loop() {
  if (readDistanceCm(9, 10) < 25) {
    avoid();
  } else {
    drive(200, 200);
  }
  delay(50);
}

void avoid() {
  drive(0, 0);
  tone(8, 500, 200);
  delay(400);
  drive(200, 0);
  delay(600);
}

${DRIVE}
${SONAR}`,
          start: SONAR_START,
          typed: ['function', 'if', 'tone', 'pulseIn'],
          play: [{ room: { distance: 100 } }, { room: { distance: 10 }, secs: 1.5 }, { room: { distance: 100 } }],
          tests: [['Free: straight on', 'Press Start.', ['far+spinCount:2']], ['Wall: stop and beep', 'Put a wall at 10 cm.', ['close+!spin+tone:500']], ['Then it turns', 'Wait a moment.', ['spinCount:1+!sound']]],
          explore: ['Turn left or right by chance.', 'What happens in a corner? Count the turns and do something else after three.', 'Put the sensor on a servo and look left and right first.'],
          learn: [
            ['Simple rules, clever behaviour', 'The robot has no map and no plan. Still it finds its way out of most rooms.', 'robot'],
            ['Chance helps', 'A robot that always turns the same way can drive in circles for ever. A bit of luck frees it.', 'codeIf'],
          ],
          ask: ['Why can chance be useful for a robot?', ['It gets out of endless repetitions', 'It saves power', 'It drives faster'], 0, 'Another choice can break the circle.'],
        },
        {
          hook: 'Close your eyes and cross the room. You may only ask: “Is there something in front of me?” What is your strategy?',
          ideas: [['Reactive robots', 'No map, only rules: free → go, wall → turn. Insects live like this, and well.'], ['Limits of a sensor', 'Soft curtains swallow the sound, slanted walls send it elsewhere.']],
          high: ['🧹', 'A vacuum cleaner with a map', 'The first cleaning robots only bumped and turned. Today they draw a map with a laser and clean in lanes, like a farmer.'],
          asks: [['How can a robot notice that it is stuck?', 'The distance does not change although the wheels turn.'], ['Why does it stop before it turns?', 'To be more exact and not to tip over.']],
          mistakes: ['avoid() without a stop: it turns into the wall.', 'The sensor points at the floor.'],
          home: 'Watch an ant for five minutes. Write its behaviour as three if-rules.',
        },
      ],
      [
        'On the track',
        {
          title: 'Follow the line',
          pieces: [lineSensor('D2'), ...wheels],
          code: 'on the line: curve right. Off the line: curve left',
          how: 'The sensor follows the edge of the line: if (digitalRead(2) == HIGH) drive(200, 0); else drive(0, 200); delay(20).',
          sketch: `void setup() {
  pinMode(2, INPUT);
${WHEELS_OUT}
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(2) == HIGH) {
    drive(200, 0);
    Serial.println("right");
  } else {
    drive(0, 200);
    Serial.println("left");
  }
  delay(100);
}

${DRIVE}`,
          typed: ['function', 'if', 'digitalRead', 'Serial.println'],
          play: [{ room: { onLine: true } }, { room: { onLine: false } }, { room: { onLine: true } }],
          tests: [['On the line: right', 'Press Start with the sensor on the line. Print “right” too.', ['onLine+spinCount:1+saidWord:right']], ['Off the line: left', 'Take it off the line. Print “left”.', ['!onLine+spinCount:1+saidWord:left']]],
          explore: ['drive(200, 100) makes it less nervous. Why?', 'With two sensors it can go straight, too. Write the four cases.', 'Draw a track with black tape: what is the smallest curve it can take?'],
          learn: [
            ['It follows the edge', 'One sensor cannot see the middle. So the robot swings along the edge: a bit in, a bit out.', 'robot'],
            ['Black swallows light', 'The sensor sends infrared light down. White paper sends it back, black tape does not.', 'sensorNumber'],
          ],
          ask: ['Why does the robot wiggle?', ['It always corrects to one side, then to the other', 'It is afraid', 'The battery is empty'], 0, 'With one sensor there is no “straight on”.'],
        },
        {
          title: 'Joystick driver',
          pieces: [joystick('A0'), ...wheels],
          code: 'left, middle, right: one, two, one wheel',
          how: 'int x = analogRead(A0); if (x < 350) drive(0, 220); else if (x > 650) drive(220, 0); else drive(220, 220); delay(30).',
          sketch: `void setup() {
${WHEELS_OUT}
  Serial.begin(9600);
}

void loop() {
  int x = analogRead(A0);
  if (x < 350) {
    drive(0, 220);
    Serial.println("left");
  } else if (x > 650) {
    drive(220, 0);
    Serial.println("right");
  } else {
    drive(220, 220);
    Serial.println("straight");
  }
  delay(100);
}

${DRIVE}`,
          typed: ['analogRead', 'function', 'if', 'Serial.println'],
          play: [{}, { room: { joyX: -1 } }, { room: { joyX: 1 } }, { room: { joyX: 0 } }],
          tests: [['Middle: straight on', 'Press Start. Print “straight”.', ['joyMiddle+spinCount:2+saidWord:straight']], ['Left', 'Push the joystick to the left. Print “left”.', ['joyLeft+spinCount:1+saidWord:left']], ['Right', 'Push it to the right. Print “right”.', ['joyRight+spinCount:1+saidWord:right']]],
          explore: ['Smooth steering: left = map(x, 0, 512, 0, 220).', 'Use the second direction (VRY) for the speed.', 'Who drives a figure of eight without touching anything?'],
          learn: [
            ['A joystick is two knobs', 'One for left–right, one for up–down. Springs bring it back to the middle.', 'knobTurn'],
            ['The dead zone', 'Between 350 and 650 we call it “middle”. A hand is never quite still.', 'codeCompare'],
          ],
          ask: ['The joystick is let go. What does VRX give?', ['About 512', '0', '1023'], 0, 'The middle of 0 … 1023.'],
        },
        {
          hook: 'A friend with closed eyes follows a rope on the floor with one foot. How do they notice the edge? How fast can they go?',
          ideas: [['Feedback', 'The robot sees its own mistake and corrects it. The bigger the mistake, the bigger the correction should be.'], ['Remote or autonomous', 'With a joystick you are the brain. With the line sensor the robot has its own.']],
          high: ['📦', 'Warehouses full of robots', 'In big warehouses robots follow marks on the floor and bring whole shelves to people. They drive many kilometres a day and charge themselves.'],
          asks: [['What are the four cases with two sensors?', 'Both white: straight. Left black: left. Right black: right. Both black: crossing or stop.'], ['Why does a slow robot follow better?', 'It measures more often for each centimetre.']],
          mistakes: ['The directions are mixed up: it runs away from the line.', 'delay is too long: the line is lost.'],
          home: 'Ride a bicycle very slowly. Watch how you correct all the time without noticing.',
        },
      ],
      [
        'Bug hunt and a guard robot',
        {
          title: '🐞 The robot that drives in circles',
          pieces: wheels,
          code: 'drive(200, 200) must go straight on',
          how: 'In the function both lines use pin 5. The second one must be analogWrite(6, right).',
          sketch: `void setup() {
${WHEELS_OUT}
}

void loop() {
  drive(200, 200);
  delay(1500);
  drive(0, 0);
  delay(500);
}

${DRIVE}`,
          start: `// 🐞 It should drive straight on and stop. But it only turns in a circle!
void setup() {
  pinMode(5, OUTPUT);
  pinMode(6, OUTPUT);
}

void loop() {
  drive(200, 200);
  delay(1500);
  drive(0, 0);
  delay(500);
}

void drive(int left, int right) {
  analogWrite(5, left);
  analogWrite(5, right);
}
`,
          typed: ['function', 'analogWrite'],
          tests: [['Both wheels turn', 'Press Start.', ['spinCount:2']], ['Both stop', 'Wait.', ['!spin+@spinCount:2']]],
          explore: ['Which pictures would you see if only the pinMode of pin 6 were missing?', 'Test each wheel alone: drive(200, 0), drive(0, 200).', 'Write a test program for a new robot: five moves.'],
          learn: [
            ['Copy and forget', 'A copied line with one number not changed is among the most common bugs of all.', 'codeCase'],
            ['Cut the problem in half', 'Program or wiring? Swap the two motors: if the same wheel stands still, it is not the program.', 'motor'],
          ],
          ask: ['One wheel does not turn. What do you do first?', ['Test each wheel alone', 'Buy a new robot', 'Rewrite everything'], 0, 'So you learn where the mistake is.'],
        },
        {
          title: 'Project: night guard robot',
          pieces: [sensor('pir', 'D2'), ...wheels, leds([['D13', 'red', 'siren light']]), buzzer('D8')],
          code: 'patrol; when somebody moves: stop, light, siren',
          how: 'patrol() with millis: 2 s straight on, 0.6 s curve. If digitalRead(2) is HIGH: drive(0, 0), LED on, tone(8, 1200). Else LED off, noTone, patrol().',
          sketch: `unsigned long since = 0;

void setup() {
  pinMode(2, INPUT);
${WHEELS_OUT}
  pinMode(13, OUTPUT);
}

void loop() {
  if (digitalRead(2) == HIGH) {
    drive(0, 0);
    digitalWrite(13, HIGH);
    tone(8, 1200);
  } else {
    digitalWrite(13, LOW);
    noTone(8);
    patrol();
  }
  delay(20);
}

// 2 seconds straight on, then a short curve
void patrol() {
  unsigned long time = millis() - since;
  if (time < 2000) {
    drive(200, 200);
  } else if (time < 2600) {
    drive(200, 0);
  } else {
    since = millis();
  }
}

${DRIVE}`,
          typed: ['function', 'millis', 'if', 'tone'],
          world: { kind: 'night' },
          play: [{ secs: 4 }, { room: { motion: true } }, { room: { motion: false } }],
          tests: [['Patrol: straight on and curves', 'Press Start and watch for four seconds.', ['!motion+spinCount:2+!lit', '!motion+spinCount:1+!lit']], ['Stop, thief!', 'Somebody moves.', ['motion+!spin+lit:red+tone:1200']], ['All clear: it goes on', 'Nobody moves any more.', ['!motion+spin+!sound+@sound']]],
          explore: ['Add the distance sensor so that it does not hit walls.', 'It should keep the alarm for ten seconds.', 'Give it a name, a face and a job in your school.'],
          learn: [
            ['A patrol that can be interrupted', 'With delay the robot would finish its curve first. With millis it stops at once.', 'codeMs'],
            ['Behaviours with a rank', 'Alarm before patrol. Robots often have such a list: the most important behaviour wins.', 'codeIf'],
          ],
          ask: ['Why does patrol() use millis and not delay?', ['So that the sensor is asked all the time', 'It saves power', 'It is shorter'], 0, 'delay would make the guard blind.'],
        },
        {
          hook: 'Your robot drives in circles. Broken motor, wrong wire or wrong code? You have three minutes and no spare parts.',
          ideas: [['Divide and test', 'Motor with battery only, then with the test program, then with the real program.'], ['Priorities', 'Safety first, then the task, then beauty.']],
          high: ['🐕', 'Robots with four legs', 'Walking robots inspect power plants, mines and building sites: places with stairs and rubble where wheels are useless.'],
          asks: [['What does the guard do if a cat walks by?', 'It stops. How could it know cats?'], ['What should a robot never be allowed to do?', 'A good discussion. There are no finished answers.']],
          mistakes: ['The sensor sees the robot’s own movement: a real motion sensor must stand still to measure!', 'since is never set anew.'],
          home: 'Invent a robot for a job that nobody likes. Sensors? Motors? Rules?',
        },
      ],
    ],
  },
  {
    title: 'Health and sport',
    emoji: '🏃',
    weeks: [
      [
        'Count your steps',
        {
          title: 'Step counter with a goal',
          pieces: [stepSensor, screen, leds([['D13', 'green', 'goal!']])],
          code: 'show the steps; green light from 10 steps on',
          how: `${SCREEN}Step counter: #include "KidsSteps.h", KidsSteps steps; steps.begin(); in setup. int n = steps.count(); Show “Steps” and n. digitalWrite(13, n >= 10).`,
          sketch: `${LCD}#include "KidsSteps.h"
KidsSteps steps;

void setup() {
  steps.begin();
  pinMode(13, OUTPUT);
${LCD_ON}
}

void loop() {
  int n = steps.count();
  lcd.setCursor(0, 0);
  lcd.print("Steps ");
  lcd.print(n);
  digitalWrite(13, n >= 10);
  delay(200);
}
`,
          typed: ['Steps.count', 'LCD.print', '>='],
          world: { kind: 'track' },
          play: [{}, { room: { steps: 6 } }, { room: { steps: 14 } }],
          tests: [['The first steps', 'Press Start and walk a little.', ['lcdWord:steps+!lit']], ['Goal reached', 'Walk at least 10 steps.', ['steps10+lcdWord:steps+lit:green']]],
          explore: ['Show the metres: steps × your step length.', 'A new goal of 10 more after each success.', 'How many steps is it from your classroom to the gate? Guess, count, compare.'],
          learn: [
            ['How does it feel a step?', 'A tiny weight on springs inside the chip moves with each step. The chip feels the shake.', 'sensorNumber'],
            ['10,000 steps?', 'This number came from an advertisement in Japan, not from science. Any extra walking does you good.', 'lcd'],
          ],
          ask: ['What does the step sensor really measure?', ['Shaking (acceleration)', 'Distance', 'Your weight'], 0, 'Shake it in your hand and it counts too.'],
        },
        {
          title: 'How fast do you walk?',
          pieces: [stepSensor, screen],
          code: 'steps per minute, worked out every 3 seconds',
          how: `${SCREEN}Every 3000 ms (millis!): now = steps.count(); perMinute = (now - before) * 20; before = now; show “Pace” and perMinute.`,
          sketch: `${LCD}#include "KidsSteps.h"
KidsSteps steps;

unsigned long last = 0;
int before = 0;

void setup() {
  steps.begin();
${LCD_ON}
  lcd.print("Walk");
}

void loop() {
  if (millis() - last >= 3000) {
    last = millis();
    int total = steps.count();
    int pace = (total - before) * 20;
    before = total;
    lcd.clear();
    lcd.print("Pace ");
    lcd.print(pace);
  }
}
`,
          typed: ['Steps.count', 'millis', 'if', 'LCD.print'],
          world: { kind: 'track' },
          play: [{ secs: 1 }, { room: { steps: 5 }, secs: 5.5 }, { secs: 3.5 }],
          watch: { walking1: (s) => now(s, 'lcdWord:pace') && s.facts.some((f) => f.startsWith('lcdNum:') && Number(f.slice(7)) > 0) },
          tests: [['Walk: the pace appears', 'Press Start, walk, and wait for three seconds.', ['walking1']], ['Stand still: pace 0', 'Stop walking and wait.', ['lcdWord:pace+lcdNum:0']]],
          explore: ['Under 60 “slow”, 60 to 120 “walk”, above “run”.', 'Compare your pace before and after lunch.', 'Why × 20? Change the 3 seconds to 5. What must the 20 become?'],
          learn: [
            ['Change per time', 'How much more than before, divided by the time in between. Speed, flow and growth are all worked out like this.', 'codeVariable'],
            ['Short or long window?', 'Three seconds react quickly but jump. Thirty seconds are calm but late.', 'codeMs'],
          ],
          ask: ['6 steps in 3 seconds. How many per minute?', ['120', '18', '60'], 0, '6 × 20, because a minute has 20 times 3 seconds.'],
        },
        {
          hook: 'Walk from the board to the door. How many steps? Everybody writes a number first. Then we count.',
          ideas: [['Raw data and meaning', 'The sensor gives shakes. The program makes steps, metres and pace from it.'], ['Rates', 'Every “per minute” needs two measurements and a clock.']],
          high: ['🐦', 'Birds with a sensor', 'Tiny loggers on the backs of seabirds show that some fly from pole to pole and back every year: more than 70,000 kilometres.'],
          asks: [['When does a step counter cheat?', 'On a bumpy bus, or if you shake your arm.'], ['Why does health data need protection?', 'It tells a lot about you. Who should not know it?']],
          mistakes: ['before is not updated.', '(total - before) / 3 * 60 with whole numbers cuts off too early.'],
          home: 'Count the steps of one day with a phone or estimate them. How many kilometres are they?',
        },
      ],
      [
        'The body in numbers',
        {
          title: 'Pulse in ten seconds',
          pieces: [buttons([['D2', 'tap with your pulse']]), screen],
          code: 'count taps for 10 seconds, show beats per minute',
          how: `${SCREEN}Count presses (edge: now LOW, before HIGH, delay(20)). The first tap starts the time. After 10000 ms: show “BPM” and taps * 6, then taps = 0.`,
          sketch: `${LCD}
int taps = 0;
int before = HIGH;
unsigned long start = 0;

void setup() {
  pinMode(2, INPUT_PULLUP);
${LCD_ON}
  lcd.print("Tap");
}

void loop() {
  int button = digitalRead(2);
  if (button == LOW && before == HIGH) {
    if (taps == 0) {
      start = millis();
    }
    taps = taps + 1;
  }
  before = button;
  if (taps > 0 && millis() - start >= 10000) {
    lcd.clear();
    lcd.print("BPM ");
    lcd.print(taps * 6);
    taps = 0;
  }
  delay(20);
}
`,
          typed: ['millis', 'if', '&&', 'LCD.print'],
          play: [{ secs: 0.5 }, ...Array.from({ length: 10 }, () => [{ press: 'D2', secs: 0.3 }, { press: null, secs: 0.7 }]).flat(), { secs: 2 }],
          watch: { pulse: (s) => now(s, 'lcdWord:bpm') && s.facts.some((f) => /^lcdNum:\d+$/.test(f) && Number(f.slice(7)) >= 30) },
          tests: [['Waiting for your first tap', 'Press Start.', ['lcdWord:tap']], ['Beats per minute', 'Feel your pulse at your neck and tap with it for 10 seconds.', ['pulse']]],
          explore: ['Measure sitting, then after 20 knee bends.', 'Use 15 seconds. By what do you multiply now?', 'How long until your pulse is calm again? Fit people recover faster.'],
          learn: [
            ['Your heart’s clock', 'At rest young people have about 60 to 100 beats a minute. Athletes often have fewer, because their heart pumps more each time.', 'codeMs'],
            ['10 seconds × 6', 'Counting for a whole minute is more exact, but boring. Ten seconds are a fair compromise.', 'codeVariable'],
          ],
          ask: ['You count 13 beats in 10 seconds. How many per minute?', ['78', '130', '13'], 0, '13 × 6.'],
        },
        {
          title: 'Breathing coach',
          pieces: [leds([['D9', 'yellow', 'breathe']]), buzzer('D8')],
          code: 'breathe in 4 seconds, hold 2, breathe out 6',
          how: 'void fade(int from, int to, long ms): 50 small steps, analogWrite(9, from + (to - from) * i / 50), delay(ms / 50). In loop: fade(0, 250, 4000); short tone; delay(2000); fade(250, 0, 6000).',
          sketch: `void setup() {
  pinMode(9, OUTPUT);
}

void loop() {
  fade(0, 250, 4000);
  tone(8, 600, 100);
  delay(2000);
  fade(250, 0, 6000);
  delay(500);
}

void fade(int from, int to, long ms) {
  for (int i = 0; i <= 50; i++) {
    analogWrite(9, from + (to - from) * i / 50);
    delay(ms / 50);
  }
}
`,
          typed: ['function', 'for', 'analogWrite', 'tone'],
          play: [{ secs: 15 }],
          tests: [['In: slowly brighter', 'Press Start and breathe with the light.', ['lit:yellow+veryDim', 'lit:yellow+glowing']], ['Hold: a soft tone', 'Wait for the tone.', ['lit:yellow+tone:600']], ['Out: slowly dark', 'Breathe out with it.', ['!lit+@tone:600']]],
          explore: ['Measure your pulse before and after three minutes.', 'A knob for the length of a breath.', 'Make a version for babies: which colours, which tones?'],
          learn: [
            ['Slow breathing calms', 'A long breath out tells the body: no danger. The heart beats more slowly.', 'pwmSlider'],
            ['One function for up and down', 'from and to may be in any order: (to − from) is then negative, and the light falls.', 'codeVariable'],
          ],
          ask: ['fade(250, 0, 6000): what happens in the middle?', ['The value is about 125', 'It is 0', 'It is 250'], 0, 'Half of the way is done.'],
        },
        {
          hook: 'Find your pulse at your neck. Everybody has it? Now 20 knee bends. And again. What has your body done, and why?',
          ideas: [['Sampling and scaling up', 'Measure a short time and calculate the rest. The price is accuracy: one beat more or less makes six per minute.'], ['Machines for people', 'A medical device must be right, simple and never frightening.']],
          high: ['❤️', 'A light that sees your heart', 'A smartwatch shines green light into your skin. Blood swallows green light. With each beat a little less light comes back.'],
          asks: [['How big is the error if you miss one beat in ten seconds?', 'Six beats a minute.'], ['Why may our pulse meter not be used by a doctor?', 'It is not tested. Medical machines need proof.']],
          mistakes: ['The time starts with Start and not with the first tap.', 'ms / 50 with a small ms becomes 0.'],
          home: 'Measure the pulse of three people of different age, sitting still. Make a table.',
        },
      ],
      [
        'Training partner',
        {
          title: 'Interval trainer',
          pieces: [leds([['D13', 'green', 'run'], ['D12', 'yellow', 'rest']]), buzzer('D8'), screen],
          code: '4 rounds: run 3 s, rest 2 s, then “Well done”',
          how: `${SCREEN}void phase(int pin, int hz, int ms) { tone(8, hz, 200); LED on, delay(ms), LED off }. for round 1 to 4: show “Round” and round; phase(13, 1200, 3000); phase(12, 600, 2000). Then “Well done”, delay(3000).`,
          sketch: `${LCD}
void setup() {
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
${LCD_ON}
}

void loop() {
  for (int round = 1; round <= 4; round++) {
    lcd.clear();
    lcd.print("Round ");
    lcd.print(round);
    phase(13, 1200, 3000);
    phase(12, 600, 2000);
  }
  lcd.clear();
  lcd.print("Well done");
  delay(3000);
}

void phase(int pin, int hz, int ms) {
  tone(8, hz, 200);
  digitalWrite(pin, HIGH);
  delay(ms);
  digitalWrite(pin, LOW);
}
`,
          typed: ['function', 'for', 'tone', 'LCD.print'],
          play: [{ secs: 21.5 }],
          tests: [['Run with a high tone', 'Press Start.', ['litOnly:green+tone:1200+lcdNum:1']], ['Rest with a low tone', 'Wait.', ['litOnly:yellow+tone:600']], ['After round 4: praise', 'Hold out!', ['lcdNum:4', 'lcdWord:done+!lit']]],
          explore: ['Warm up first, cool down at the end: which functions do you need?', 'Use a knob for the number of rounds.', 'Let the whole class train with your machine.'],
          learn: [
            ['Why intervals?', 'Short hard phases with rests train heart and muscles better than always the same pace.', 'codeMs'],
            ['Sound for busy people', 'While you run you cannot read. High and low tones tell you enough.', 'buzzer'],
          ],
          ask: ['4 rounds of 3 s running and 2 s resting. How long is it all?', ['20 seconds', '9 seconds', '14 seconds'], 0, '4 × (3 + 2).'],
        },
        {
          title: 'Feels like …?',
          pieces: [dht('D7'), leds([['D13', 'green', 'go and play'], ['D12', 'red', 'too hot for sport']]), screen],
          code: 'warmth and humidity decide about the training',
          how: `${SCREEN}#include <DHT.h>, DHT dht(7, DHT11); dht.begin(); float score(float t, float h) { return t + h / 10.0; } Above 40 → red and “Stay inside”, else green and “Go outside”. delay(1000).`,
          sketch: `${LCD}#include <DHT.h>
DHT dht(7, DHT11);

void setup() {
  dht.begin();
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
${LCD_ON}
}

void loop() {
  float now = score(dht.readTemperature(), dht.readHumidity());
  lcd.clear();
  if (now > 40) {
    lcd.print("Stay inside");
  } else {
    lcd.print("Go outside");
  }
  digitalWrite(12, now > 40);
  digitalWrite(13, now <= 40);
  delay(1000);
}

float score(float t, float h) {
  return t + h / 10.0;
}
`,
          typed: ['DHT.readHumidity', 'DHT.readTemperature', 'function', 'return'],
          play: [{ room: { temp: 25, humidity: 50 }, secs: 2.5 }, { room: { temp: 36, humidity: 80 }, secs: 2.5 }],
          tests: [['A fine day', 'Press Start: 25 degrees, 50 %.', ['cool+litOnly:green+lcdWord:go']], ['Hot and damp', '36 degrees and 80 %.', ['hot+humid+litOnly:red+lcdWord:stay']]],
          explore: ['Three steps: green, yellow, red.', 'Tell when to drink: every 15 minutes, more often when it is hot.', 'Compare our score with the official heat index.'],
          learn: [
            ['Sweat is your air conditioner', 'Drying sweat takes heat away. In damp air it cannot dry well, and the body heats up.', 'game:dht'],
            ['A function for a formula', 'If doctors find a better formula, only score() has to change.', 'codeVariable'],
          ],
          ask: ['t is 34, h is 70. What is the score?', ['41', '104', '34.7'], 0, '34 + 70 / 10.'],
        },
        {
          hook: 'A coach can look after 5 athletes, perhaps 10. How could one coach look after 1000?',
          ideas: [['A plan as data', 'Rounds, seconds and tones are only numbers. With other numbers it is another training.'], ['Responsibility', 'If the machine says “go outside” and somebody faints: who is responsible?']],
          high: ['🥇', 'Sensors in a shirt', 'Top teams wear vests with sensors in training. They show speed, distance and heart rate, and the coach sees who needs a rest before somebody gets hurt.'],
          asks: [['Which sensors does a smartwatch have?', 'Movement, pulse light, satellites, sometimes temperature and pressure.'], ['Why does the DHT need a pause?', 'It needs about a second for a new measurement.']],
          mistakes: ['lcd.clear() is missing, and parts of the old word remain.', 'h / 10 as int loses the decimals.'],
          home: 'Make a 5-minute training for your family with your own intervals.',
        },
      ],
      [
        'Bug hunt and a fitness tracker',
        {
          title: '🐞 The pace that only grows',
          pieces: [knob('A0', 'distance so far'), leds([['D13', 'green', 'moving']])],
          code: 'light only while the value is changing',
          how: 'before is never updated, so the difference is always compared with the very first value. Add before = value; at the end of the if.',
          sketch: `int before = 0;
unsigned long last = 0;

void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  if (millis() - last >= 500) {
    last = millis();
    int value = analogRead(A0);
    digitalWrite(13, abs(value - before) > 20);
    before = value;
  }
}
`,
          start: `// 🐞 The knob stands still, but the machine still says “moving”.
int before = 0;
unsigned long last = 0;

void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  if (millis() - last >= 500) {
    last = millis();
    int value = analogRead(A0);
    digitalWrite(13, abs(value - before) > 20);
  }
}
`,
          typed: ['millis', 'abs', 'if'],
          play: [{ knob: 0.5, secs: 2 }, { knob: 0.9, secs: 2.5 }],
          tests: [['Moving: light', 'Press Start and turn the knob.', ['lit:green']], ['Standing still: dark again', 'Let go of the knob.', ['!lit+@lit']]],
          explore: ['What does abs do? What if you leave it out?', 'Which other programs of this year use before = …?', 'A bigger limit than 20: what gets better, what worse?'],
          learn: [
            ['The old value must grow up', 'After every comparison “now” becomes “before”. Without this line you compare with the past for ever.', 'codeVariable'],
            ['abs takes away the minus', 'Up or down does not matter here, only how much. abs(−30) is 30.', 'codeCompare'],
          ],
          ask: ['What is abs(-8)?', ['8', '-8', '0'], 0, 'The distance from zero.'],
        },
        {
          title: 'Project: my fitness tracker',
          pieces: [stepSensor, buttons([['D2', 'next page']]), leds([['D13', 'green', 'goal']]), screen],
          code: 'two pages: steps and calories. A light at the goal',
          how: `${SCREEN}KidsSteps as before. int page = 0; button edge: page = 1 - page, lcd.clear(). Page 0: “Steps” and n. Page 1: “Kcal” and n * 0.04. Green from 20 steps on.`,
          sketch: `${LCD}#include "KidsSteps.h"
KidsSteps steps;

int page = 0;
int before = HIGH;

void setup() {
  steps.begin();
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
${LCD_ON}
}

void loop() {
  int button = digitalRead(2);
  if (button == LOW && before == HIGH) {
    page = 1 - page;
    lcd.clear();
  }
  before = button;
  int n = steps.count();
  lcd.setCursor(0, 0);
  if (page == 0) {
    lcd.print("Steps ");
    lcd.print(n);
  } else {
    lcd.print("Kcal ");
    lcd.print(n * 0.04, 1);
  }
  digitalWrite(13, n >= 20);
  delay(50);
}
`,
          typed: ['Steps.count', 'if', '&&', 'LCD.print'],
          world: { kind: 'track' },
          play: [{ room: { steps: 8 } }, { press: 'D2', secs: 0.4 }, { press: null }, { room: { steps: 25 } }, { press: 'D2', secs: 0.4 }, { press: null }],
          tests: [['Page 1: steps', 'Press Start and walk.', ['lcdWord:steps+!lit']], ['Page 2: calories', 'Press the button.', ['!pressed+lcdWord:kcal']], ['The goal', 'Walk until you have 20 steps.', ['lit:green']]],
          explore: ['A third page: the metres or the time.', 'After an hour without steps: beep and “Stand up!”.', 'Your user is 75 years old. What do you change?'],
          learn: [
            ['Pages on a small screen', 'One variable decides what is shown. Watches, phones and cars do the same.', 'lcd'],
            ['Estimates are estimates', '0.04 kcal for a step is an average. Your body is not an average: take such numbers lightly.', 'codeTypes'],
          ],
          ask: ['What does page = 1 - page do?', ['It changes between 0 and 1', 'It counts up', 'It stays 1'], 0, 'The same trick as with the lamp.'],
        },
        {
          hook: 'Your watch says: “You slept badly.” But you feel great! Whom do you believe, the watch or yourself?',
          ideas: [['Old and new', 'Every difference needs the old value. Update it at the right moment.'], ['Numbers about me', 'Useful, as long as I rule the numbers and not the numbers me.']],
          high: ['🧑‍🚀', 'Sport in space', 'Without weight muscles and bones become weak. Astronauts train about two hours every day, tied to the machine with straps.'],
          asks: [['How many steps are 100 kcal with our formula?', '2500.'], ['Who could be interested in the data of your tracker?', 'You, a doctor, an insurance company, an advertiser. Who may have it?']],
          mistakes: ['The button changes the page many times while it is held.', 'lcd.clear() in every round.'],
          home: 'Plan a day with 1,000 more steps than usual. Where could they hide?',
        },
      ],
    ],
  },
  {
    title: 'Factory machines',
    emoji: '🏭',
    weeks: [
      [
        'The belt that counts',
        {
          title: 'Count the boxes',
          pieces: [sensor('irsensor', 'D2', 'box sensor'), motor('D5', 'belt'), screen],
          code: 'the belt runs; after 3 boxes it pauses for 2 seconds',
          how: `${SCREEN}Edge: seen == 1 && before == 0 → boxes + 1. Show “Boxes” and boxes. If boxes == 3: belt off, delay(2000), boxes = 0. Else belt on.`,
          sketch: `${LCD}
int boxes = 0;
int before = 0;

void setup() {
  pinMode(2, INPUT);
  pinMode(5, OUTPUT);
${LCD_ON}
}

void loop() {
  int seen = digitalRead(2);
  if (seen == 1 && before == 0) {
    boxes = boxes + 1;
  }
  before = seen;
  lcd.setCursor(0, 0);
  lcd.print("Boxes ");
  lcd.print(boxes);
  if (boxes == 3) {
    digitalWrite(5, LOW);
    delay(2000);
    boxes = 0;
  } else {
    digitalWrite(5, HIGH);
  }
  delay(20);
}
`,
          typed: ['if', '&&', 'digitalRead', 'LCD.print'],
          world: { kind: 'factory' },
          play: [{}, ...[1, 2, 3].flatMap(() => [{ room: { obstacle: true }, secs: 0.5 }, { room: { obstacle: false }, secs: 0.5 }]), { secs: 2.5 }],
          tests: [['The belt runs', 'Press Start.', ['spin+lcdNum:0']], ['Three boxes: pause', 'Let three boxes pass the sensor.', ['!spin+lcdNum:3']], ['A new carton', 'Wait two seconds.', ['spin+lcdNum:0+@lcdNum:3']]],
          explore: ['Count all cartons of the day on line 2.', 'What if two boxes touch each other?', 'An emergency button that always stops the belt.'],
          learn: [
            ['Counting is the first job', 'How many? How fast? How many bad ones? Without these three numbers nobody can run a factory.', 'codeVariable'],
            ['The moving belt', 'When Ford brought the car to the worker on a belt in 1913, building one took 1.5 hours and no longer 12.', 'motor'],
          ],
          ask: ['Why is boxes set to 0 after the pause?', ['A new carton begins', 'The screen is full', 'The motor needs it'], 0, 'The counting starts again for the next carton.'],
        },
        {
          title: 'Boxes per minute',
          pieces: [sensor('irsensor', 'D2', 'box sensor'), leds([['D13', 'green', 'good speed'], ['D12', 'red', 'too slow']])],
          code: 'time between two boxes: under 2 seconds is good',
          how: 'At each new box: gap = millis() - last; last = millis(); If gap < 2000 → green, else red. Print gap with Serial.',
          sketch: `unsigned long last = 0;
int before = 0;

void setup() {
  pinMode(2, INPUT);
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int seen = digitalRead(2);
  if (seen == 1 && before == 0) {
    unsigned long gap = millis() - last;
    last = millis();
    Serial.println(gap);
    digitalWrite(13, gap < 2000);
    digitalWrite(12, gap >= 2000);
  }
  before = seen;
  delay(20);
}
`,
          typed: ['millis', 'if', '&&', 'Serial.println'],
          world: { kind: 'factory' },
          play: [{ secs: 3 }, { room: { obstacle: true }, secs: 0.4 }, { room: { obstacle: false }, secs: 0.6 }, { room: { obstacle: true }, secs: 0.4 }, { room: { obstacle: false }, secs: 0.6 }],
          tests: [['A long wait: red', 'Press Start, wait three seconds, then one box.', ['litOnly:red']], ['Quick boxes: green', 'Now two boxes quickly one after the other.', ['litOnly:green+serialPrinted']]],
          explore: ['Work out boxes per minute: 60000 / gap.', 'If no box comes for 10 seconds: alarm. Where must this if stand?', 'The average of the last five gaps. (Easy with a list: Class 10!)'],
          learn: [
            ['Gap and rate', 'A gap of 2 seconds means 30 boxes a minute. Short gap, high rate.', 'codeMs'],
            ['Takt', 'In a factory each place gets the same time. This beat is called takt, like in music.', 'codeVariable'],
          ],
          ask: ['A box comes every 4 seconds. How many per minute?', ['15', '4', '240'], 0, '60 ÷ 4.'],
        },
        {
          hook: 'Ten of you fold paper boats alone. Ten others do one fold each and pass it on. Who has more boats after five minutes?',
          ideas: [['Throughput', 'The slowest station decides how fast the whole line is.'], ['Edge and gap', 'The edge counts, the time between two edges measures speed.']],
          high: ['🍫', 'Thousands a minute', 'Machines for drinks fill more than a thousand bottles a minute. Cameras check every single one, and an air jet blows the bad ones off the belt.'],
          asks: [['What does the red light tell the worker?', 'Something before this place is too slow or stuck.'], ['What is lost if people only do one fold all day?', 'Interest, skill, health. How do modern factories solve this?']],
          mistakes: ['last is set, but gap is worked out after it: always 0.', 'The box counts twice because before is missing.'],
          home: 'Look at a kitchen at dinner time: where is the slowest station?',
        },
      ],
      [
        'Sort and reject',
        {
          title: 'Big box, small box',
          pieces: [distance('D9', 'D10'), servo('D3', 'the gate')],
          code: 'measure from above: big boxes go to the left',
          how: '#include <Servo.h>, Servo gate; attach(3). The belt is 50 cm below the sensor. int height = 50 - cm; height > 20 → gate 30 (big), height > 5 → gate 150 (small), else 90 (nothing there).',
          sketch: `#include <Servo.h>
Servo gate;

void setup() {
  pinMode(9, OUTPUT);
  pinMode(10, INPUT);
  gate.attach(3);
}

void loop() {
  int height = 50 - readDistanceCm(9, 10);
  if (height > 20) {
    gate.write(30);
  } else if (height > 5) {
    gate.write(150);
  } else {
    gate.write(90);
  }
  delay(100);
}

${SONAR}`,
          start: SONAR_START,
          typed: ['if', 'else', 'Servo.write', 'pulseIn'],
          world: { kind: 'factory' },
          play: [{ room: { distance: 50 } }, { room: { distance: 20 } }, { room: { distance: 38 } }],
          tests: [['Empty belt: middle', 'Press Start and set the distance to about 50 cm.', ['distNow:50+servo:90']], ['Big box: left', 'A box 30 cm high: the sensor sees 20 cm.', ['close+servo:30']], ['Small box: right', 'A box 12 cm high: the sensor sees 38 cm.', ['distNow:38+servo:150']]],
          explore: ['Count big and small ones.', 'Three sizes. How many limits do you need?', 'The gate must stay until the box has passed. How long is this?'],
          learn: [
            ['Measure indirectly', 'We cannot measure the box itself, but the air above it. The known height of the belt gives the rest.', 'game:distance'],
            ['n groups need n − 1 limits', 'Three results (big, small, nothing) need two limits.', 'codeCompare'],
          ],
          ask: ['The belt is 50 cm away. The sensor says 35. How high is the box?', ['15 cm', '35 cm', '85 cm'], 0, '50 − 35.'],
        },
        {
          title: 'Throw out the bad ones',
          pieces: [sensor('irsensor', 'D2', 'box sensor'), lineSensor('D4'), servo('D9', 'the pusher'), leds([['D13', 'red', 'rejected']])],
          code: 'a box with a black mark is pushed off the belt',
          how: '#include <Servo.h>. A box (pin 2 HIGH) AND a mark (pin 4 HIGH) → reject(): LED on, pusher 120, delay(500), back to 0, LED off. Pusher 0 in setup.',
          sketch: `#include <Servo.h>
Servo pusher;

void setup() {
  pinMode(2, INPUT);
  pinMode(4, INPUT);
  pinMode(13, OUTPUT);
  pusher.attach(9);
  pusher.write(0);
}

void loop() {
  if (digitalRead(2) == HIGH && digitalRead(4) == HIGH) {
    reject();
  }
  delay(20);
}

void reject() {
  digitalWrite(13, HIGH);
  pusher.write(120);
  delay(500);
  pusher.write(0);
  digitalWrite(13, LOW);
  delay(500);
}
`,
          typed: ['function', '&&', 'Servo.write', 'digitalRead'],
          world: { kind: 'factory' },
          play: [{}, { room: { obstacle: true } }, { room: { obstacle: false, onLine: true } }, { room: { obstacle: true }, secs: 0.8 }, { room: { obstacle: false, onLine: false } }],
          tests: [['A good box passes', 'Press Start. A box without a mark.', ['obstacle+!onLine+servo:0+!lit']], ['A mark without a box: nothing', 'Only the mark.', ['onLine+!obstacle+servo:0+!lit']], ['A bad box is pushed out', 'Box and mark together.', ['servo:120+lit:red']], ['Ready again', 'Wait.', ['servo:0+!lit+@servo:120']]],
          explore: ['Count good and bad boxes and show the per cent.', 'Stop the line if three bad ones come in a row.', 'What happens to the rejected boxes? Invent something better than throwing away.'],
          learn: [
            ['Quality', 'If one per cent is wrong and you make a million pieces, that is 10,000 unhappy people.', 'codeIf'],
            ['Two questions at the same moment', 'Is there a box? Has it a mark? Only both together tell you something.', 'andGate'],
          ],
          ask: ['1 % of 5,000 boxes are bad. How many is that?', ['50', '5', '500'], 0, '5,000 ÷ 100.'],
        },
        {
          hook: 'Here are 20 pens. One of them does not write. How do you find it as quickly as possible? And if there were 20,000?',
          ideas: [['Features', 'Size, colour, weight, shape: which feature separates good from bad most safely?'], ['Cost of errors', 'A good one thrown out costs money. A bad one sent out costs trust.']],
          high: ['🍅', 'A machine that tastes with light', 'Sorting machines for tomatoes, rice and tea look at every single piece with fast cameras and shoot out the bad ones with air, many thousand each second.'],
          asks: [['How can you sort plastic from metal?', 'Magnet, weight, electric conduction …'], ['Why does reject() end with a pause?', 'The same box should not be pushed twice.']],
          mistakes: ['The pusher has no start position.', 'The limits are in the wrong order: every big box is also > 5.'],
          home: 'Sort your household waste for a day. Which feature would a machine use for each group?',
        },
      ],
      [
        'Safe machines',
        {
          title: 'No press with an open door',
          pieces: [buttons([['D2', 'press down']]), doorSensor('D3'), servo('D9', 'the press'), leds([['D13', 'red', 'danger']])],
          code: 'it closes only if the door is shut AND you hold the button',
          how: '#include <Servo.h>. The door sensor gives LOW when the door is shut. bool go = digitalRead(2) == LOW && digitalRead(3) == LOW; go → press 160 and red, else press 20 and dark.',
          sketch: `#include <Servo.h>
Servo press;

void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(3, INPUT);
  pinMode(13, OUTPUT);
  press.attach(9);
}

void loop() {
  bool go = digitalRead(2) == LOW && digitalRead(3) == LOW;
  digitalWrite(13, go);
  if (go) {
    press.write(160);
  } else {
    press.write(20);
  }
}
`,
          typed: ['&&', 'if', 'Servo.write', 'digitalRead'],
          play: [{}, { room: { doorOpen: true } }, { press: 'D2' }, { press: null }, { room: { doorOpen: false } }, { press: 'D2' }, { press: null }],
          tests: [['Door open: the button does nothing', 'Press Start, open the door and hold the button.', ['doorOpen+pressed+servo:20+!lit']], ['Door shut: it closes', 'Close the door and hold the button.', ['!doorOpen+pressed+servo:160+lit:red']], ['Let go: it opens at once', 'Let go of the button.', ['!pressed+servo:20+@servo:160']]],
          explore: ['Real presses often have two buttons, far apart, one for each hand. Why?', 'Somebody sticks a magnet on the door sensor to cheat. What could you do?', 'Which machines at home stop when you open their door?'],
          learn: [
            ['Interlock', 'The door and the press are locked to each other: never both at once. Microwaves and washing machines have the same.', 'andGate'],
            ['Let go = stop', 'The machine works only while you hold the button. If you faint or run away, it opens.', 'codeListen'],
          ],
          ask: ['Why must the button be held the whole time?', ['If you let go, the machine stops at once', 'The spring is too strong', 'It saves code'], 0, 'This is called a hold-to-run control.'],
        },
        {
          title: 'Light curtain',
          pieces: [sensor('irsensor', 'D2', 'light curtain'), buttons([['D3', 'start again']]), motor('D5', 'saw'), leds([['D13', 'red', 'stopped'], ['D12', 'green', 'running']])],
          code: 'a hand stops the saw; only the button starts it again',
          how: 'int stopped = 0; hand (pin 2 HIGH) → stopped = 1. Button pressed AND no hand → stopped = 0. Motor and green = not stopped, red = stopped.',
          sketch: `int stopped = 0;

void setup() {
  pinMode(2, INPUT);
  pinMode(3, INPUT_PULLUP);
  pinMode(5, OUTPUT);
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
}

void loop() {
  bool hand = digitalRead(2);
  if (hand) {
    stopped = 1;
  } else if (digitalRead(3) == LOW) {
    stopped = 0;
  }
  digitalWrite(5, !stopped);
  digitalWrite(12, !stopped);
  digitalWrite(13, stopped);
}
`,
          typed: ['if', 'else', 'digitalRead', '!'],
          world: { kind: 'factory' },
          play: [{}, { room: { obstacle: true } }, { press: 'D3' }, { press: null, room: { obstacle: false } }, { press: 'D3', secs: 0.5 }, { press: null }],
          tests: [['It runs', 'Press Start.', ['spin+litOnly:green']], ['A hand: stop', 'Put something into the light curtain.', ['obstacle+!spin+litOnly:red']], ['The button does not help while the hand is there', 'Press it.', ['obstacle+pressed+!spin+litOnly:red']], ['The hand is gone: still stopped', 'Take it away.', ['!obstacle+!pressed+!spin+litOnly:red']], ['The button starts it', 'Press now.', ['spin+litOnly:green+@lit:red']]],
          explore: ['Count the stops of a day. What does a high number tell the boss?', 'Why must a person start it, and not a timer?', 'Is there such a curtain in a lift near you?'],
          learn: [
            ['Never start by itself', 'A machine that starts again alone is dangerous: perhaps somebody is just cleaning it.', 'codeIf'],
            ['! turns it round', 'stopped is 1, so !stopped is 0. One variable drives three outputs, and they always fit together.', 'codeCompare'],
          ],
          ask: ['Why does the saw not start again when the hand is gone?', ['A person must decide that it is safe', 'The motor is too hot', 'The sensor is slow'], 0, 'A rule in all real factories.'],
        },
        {
          hook: 'Show me your ten fingers. A hundred years ago many factory workers could not do that. What has changed?',
          ideas: [['Fail-safe', 'Think about every cable and sensor: what happens if it breaks? The answer must be “the safe thing”.'], ['Safety before speed', 'A safety rule must not be easy to cheat. Otherwise it will be cheated on a busy day.']],
          high: ['🚆', 'The dead man’s switch', 'A train driver must press a pedal again and again. If not, the train brakes by itself. So it stops even if the driver faints.'],
          asks: [['Is one sensor enough for a saw?', 'Real machines have two that check each other.'], ['Who is guilty if somebody tapes the button?', 'Discuss: worker, boss, engineer?']],
          mistakes: ['|| in place of &&: the press closes with an open door.', 'The button can restart while the hand is still inside.'],
          home: 'Find three safety ideas in your kitchen (cooker, pressure cooker, plug …). How do they work?',
        },
      ],
      [
        'Bug hunt and a small factory',
        {
          title: '🐞 The counter that stops at one',
          pieces: [sensor('irsensor', 'D2', 'box sensor'), screen],
          code: 'one box = one count, however long it stays',
          how: 'before = seen; stands inside the if, so it becomes 1 and never goes back to 0. Move it behind the if, so that it runs in every round.',
          sketch: `${LCD}
int boxes = 0;
int before = 0;

void setup() {
  pinMode(2, INPUT);
${LCD_ON}
}

void loop() {
  int seen = digitalRead(2);
  if (seen == 1 && before == 0) {
    boxes = boxes + 1;
  }
  before = seen;
  lcd.setCursor(0, 0);
  lcd.print("Boxes ");
  lcd.print(boxes);
  delay(50);
}
`,
          start: `// 🐞 The first box is counted. After that: nothing more!
${LCD}
int boxes = 0;
int before = 0;

void setup() {
  pinMode(2, INPUT);
${LCD_ON}
}

void loop() {
  int seen = digitalRead(2);
  if (seen == 1 && before == 0) {
    boxes = boxes + 1;
    before = seen;
  }
  lcd.setCursor(0, 0);
  lcd.print("Boxes ");
  lcd.print(boxes);
  delay(50);
}
`,
          typed: ['if', '&&', 'digitalRead', 'LCD.print'],
          world: { kind: 'factory' },
          play: [{}, ...[1, 2, 3].flatMap(() => [{ room: { obstacle: true }, secs: 0.8 }, { room: { obstacle: false }, secs: 0.6 }])],
          tests: [['1, 2, 3', 'Press Start and let three boxes pass.', ['lcdNum:1', 'lcdNum:2', 'lcdNum:3']]],
          explore: ['Play the buggy program by hand with a table: seen, before, boxes.', 'What happens if you delete the line completely?', 'Find one more place where a line could stand wrongly.'],
          learn: [
            ['Inside or outside the if?', 'Ask for every line: should it happen only sometimes or in every round?', 'codeIf'],
            ['Be the computer', 'Take paper and go through the program line by line. It feels slow, but it finds nearly every bug.', 'codeStepBlink'],
          ],
          ask: ['Where must before = seen; stand?', ['After the if, so that it runs every time', 'Inside the if', 'In setup'], 0, 'The memory must be updated in each round.'],
        },
        {
          title: 'Project: a small factory',
          pieces: [sensor('irsensor', 'D2', 'box sensor'), buttons([['D3', 'emergency stop']]), motor('D5', 'belt'), servo('D9', 'the stamp'), leds([['D13', 'red', 'stopped']])],
          code: 'belt brings a box, it stops, the stamp comes down, on it goes',
          how: '#include <Servo.h>. New box → belt off, stamp 120, delay(600), stamp 0, belt on. Emergency button: belt off, stamp 0, red light, and it stays like this (a while(true) loop or a variable).',
          sketch: `#include <Servo.h>
Servo stamp;

int before = 0;
int stopped = 0;

void setup() {
  pinMode(2, INPUT);
  pinMode(3, INPUT_PULLUP);
  pinMode(5, OUTPUT);
  pinMode(13, OUTPUT);
  stamp.attach(9);
  stamp.write(0);
}

void loop() {
  if (digitalRead(3) == LOW) {
    stopped = 1;
  }
  digitalWrite(13, stopped);
  digitalWrite(5, !stopped);
  int seen = digitalRead(2);
  if (seen == 1 && before == 0 && !stopped) {
    stampIt();
  }
  before = seen;
  delay(20);
}

void stampIt() {
  digitalWrite(5, LOW);
  stamp.write(120);
  delay(600);
  stamp.write(0);
  delay(300);
}
`,
          typed: ['function', 'if', '&&', 'Servo.write'],
          world: { kind: 'factory' },
          play: [{}, { room: { obstacle: true }, secs: 2 }, { room: { obstacle: false } }, { press: 'D3', secs: 0.4 }, { press: null }],
          tests: [['The belt runs', 'Press Start.', ['spin+servo:0+!lit']], ['A box: stop and stamp', 'Let a box come.', ['obstacle+!spin+servo:120']], ['On it goes', 'Wait.', ['spin+servo:0+@servo:120']], ['Emergency stop stays', 'Press the button shortly.', ['!pressed+!spin+lit:red']]],
          explore: ['While the stamp works, the emergency button is not heard. Repair this with millis!', 'A key switch to start again.', 'Build the stations of three groups into one long line.'],
          learn: [
            ['A sequence', 'Stop, stamp, lift, go on. Most machines repeat such a chain of steps all day.', 'loopFlow'],
            ['Find the weak point', 'Our stamp uses delay: for 0.9 seconds the button is ignored. Name the weak points of your machine honestly.', 'codeDelay'],
          ],
          ask: ['What is dangerous about delay in a machine?', ['The emergency stop is not heard in that time', 'It is too loud', 'It uses too much power'], 0, 'Real safety stops do not depend on the program at all.'],
        },
        {
          hook: 'Our class becomes a factory today. Each group builds one station. Who speaks with whom, so that it fits together in the end?',
          ideas: [['Interfaces', 'Where does the box stand? How fast? Which signal says “ready”? Agree before you build.'], ['Hardware stop', 'A real emergency stop cuts the power by itself, without any program.']],
          high: ['🤝', 'Robots next to people', 'New “cobots” feel a touch and stop at once. So people and robots can work at one table without a fence.'],
          asks: [['How do you test the emergency stop?', 'At every moment of the sequence, also during the stamp.'], ['Which jobs should people keep?', 'Let the class collect reasons.']],
          mistakes: ['The belt goes on while the stamp is down.', 'stopped is set back by accident in loop.'],
          home: 'Draw the path of a loaf of bread from the field to your table. How many machines are there?',
        },
      ],
    ],
  },
  {
    title: 'Robot challenge',
    emoji: '🏆',
    weeks: [
      [
        'Obeying commands',
        {
          title: 'Remote control robot',
          pieces: [remote('D2'), ...wheels],
          code: 'button 1 = go, 2 = left, 3 = right, 4 = stop',
          how: '#include "KidsRemote.h", KidsRemote remote(2); remote.begin(); int b = remote.button(); 0 = nothing new: keep going. 1 → drive(200, 200), 2 → drive(0, 200), 3 → drive(200, 0), 4 → drive(0, 0).',
          sketch: `#include "KidsRemote.h"
KidsRemote remote(2);

void setup() {
  remote.begin();
${WHEELS_OUT}
}

void loop() {
  int b = remote.button();
  if (b == 1) {
    drive(200, 200);
  } else if (b == 2) {
    drive(0, 200);
  } else if (b == 3) {
    drive(200, 0);
  } else if (b == 4) {
    drive(0, 0);
  }
  delay(50);
}

${DRIVE}`,
          typed: ['Remote.button', 'function', 'if', 'else'],
          play: [{}, { room: { irButton: 1 }, secs: 0.5 }, { room: { irButton: 0 } }, { room: { irButton: 2 }, secs: 0.5 }, { room: { irButton: 3 }, secs: 0.5 }, { room: { irButton: 4 }, secs: 0.5 }, { room: { irButton: 0 } }],
          tests: [['It waits', 'Press Start and do nothing.', ['!spin']], ['1: go, and it keeps going', 'Press 1 shortly.', ['!irButton:1+spinCount:2']], ['2 and 3: curves', 'Try both.', ['irButton:2+spinCount:1', 'irButton:3+spinCount:1']], ['4: stop', 'Press 4.', ['!irButton:4+!spin+@spinCount:2']]],
          explore: ['5 = dance! Write the function dance().', 'What if the robot drives out of reach? Stop after three seconds without a signal.', 'Steer your robot round a chair without looking at it directly.'],
          learn: [
            ['Invisible light', 'The remote blinks with infrared light, a different pattern for each button. A phone camera can often see it.', 'ldrSun'],
            ['Commands stay', 'The robot goes on until a new command comes. Nothing new (0) changes nothing.', 'codeVariable'],
          ],
          ask: ['What does remote.button() give if nobody presses?', ['0', '1', 'An error'], 0, 'And 0 changes nothing in our program.'],
        },
        {
          title: 'A route from memory',
          pieces: [buttons([['D2', 'go!']]), ...wheels, buzzer('D8')],
          code: 'drive a square: 4 × (straight on + corner)',
          how: 'When pressed: for (int i = 0; i < 4; i++) { forward(800); corner(400); } then stop and tone(8, 1000, 500). forward = both wheels, corner = only the left one.',
          sketch: `void setup() {
  pinMode(2, INPUT_PULLUP);
${WHEELS_OUT}
}

void loop() {
  if (digitalRead(2) == LOW) {
    for (int i = 0; i < 4; i++) {
      forward(800);
      corner(400);
    }
    drive(0, 0);
    tone(8, 1000, 500);
  }
}

void forward(int ms) {
  drive(200, 200);
  delay(ms);
}

void corner(int ms) {
  drive(200, 0);
  delay(ms);
}

${DRIVE}`,
          typed: ['function', 'for', 'if', 'tone'],
          play: [{}, { press: 'D2', secs: 0.4 }, { press: null, secs: 6 }],
          tests: [['It waits for the start', 'Press Start.', ['!pressed+!spin']], ['Sides and corners', 'Press the button.', ['spinCount:2', 'spinCount:1']], ['Finish with a tone', 'Wait for the end of the square.', ['!spin+tone:1000']]],
          explore: ['A triangle: how many corners, and how long is each one?', 'Drive your first letter.', 'After ten squares, is it still at the start? Why not?'],
          learn: [
            ['Blind driving', 'The robot does not measure, it trusts the time. Small errors add up with each corner.', 'robot'],
            ['Count your turns', 'Sailors steered for centuries with speed, time and direction. It is called dead reckoning.', 'codeMs'],
          ],
          ask: ['Why does a robot that drives by time get lost after a while?', ['Small errors add up', 'It forgets the program', 'The time runs backwards'], 0, 'Every corner is a bit wrong.'],
        },
        {
          hook: 'One of you is blindfolded. The class steers with three words only: go, left, right. Which word is missing?',
          ideas: [['Open and closed loop', 'Driving by time is open: nobody checks. With a sensor it becomes closed: errors are corrected.'], ['Commands as numbers', '1, 2, 3, 4: sender and receiver must use the same list.']],
          high: ['🌊', 'Robots in the deep sea', 'Radio hardly goes through water. Diving robots therefore work alone for hours and send their reports when they come up.'],
          asks: [['What should a robot do when the signal is lost?', 'Stop, or drive back. Never just go on.'], ['How long is a corner of 90 degrees for your robot?', 'You must try. It depends on the motor, the wheels and the floor.']],
          mistakes: ['An else that stops the motors when b is 0.', 'The last drive(0, 0) after the square is missing.'],
          home: 'Describe the way from your bed to the kitchen with go, left, right and numbers. Let somebody try it.',
        },
      ],
      [
        'Skill tests',
        {
          title: 'Parking to the centimetre',
          pieces: [distance('D9', 'D10'), motor('D5', 'the car'), leds([['D13', 'green', 'parked']])],
          code: 'fast far away, slow nearby, stop at 10 cm',
          how: 'long cm = readDistanceCm(9, 10); if (cm <= 10) speed 0 and green; else speed = constrain(map(cm, 10, 60, 90, 255), 90, 255), green off. delay(50).',
          sketch: `void setup() {
  pinMode(9, OUTPUT);
  pinMode(10, INPUT);
  pinMode(5, OUTPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  long cm = readDistanceCm(9, 10);
  if (cm <= 10) {
    analogWrite(5, 0);
    digitalWrite(13, HIGH);
  } else {
    int speed = constrain(map(cm, 10, 60, 90, 255), 90, 255);
    analogWrite(5, speed);
    digitalWrite(13, LOW);
  }
  delay(50);
}

${SONAR}`,
          start: SONAR_START,
          typed: ['map', 'constrain', 'if', 'pulseIn'],
          world: { kind: 'garage' },
          play: [{ room: { distance: 90 } }, { room: { distance: 25 } }, { room: { distance: 8 } }],
          watch: {
            fastFar: (s) => now(s, 'far', 'spin') && s.facts.some((f) => f.startsWith('speed:') && Number(f.slice(6)) >= 9),
            slowNear: (s) => s.flags.includes('fastFar') && now(s, 'distNow:25', 'spin') && s.facts.some((f) => f.startsWith('speed:') && Number(f.slice(6)) <= 8),
          },
          tests: [['Far away: fast', 'Press Start at 90 cm.', ['fastFar']], ['At 25 cm: slow', 'Come closer, to 25 cm.', ['slowNear']], ['Parked', 'To less than 10 cm.', ['close+!spin+lit:green']]],
          explore: ['Compare with a car that only knows full speed and stop.', 'Let it drive back if it is nearer than 5 cm. What hardware do you need?', 'Competition: who stops nearest to the wall without touching it?'],
          learn: [
            ['Proportional control', 'The bigger the distance to the goal, the stronger the push. It reaches the goal quickly and gently.', 'pwmSlider'],
            ['constrain is a fence', 'It keeps a number between two limits, whatever happens before.', 'codeCompare'],
          ],
          ask: ['What does constrain(300, 90, 255) give?', ['255', '300', '90'], 0, '300 is over the fence, so the highest allowed value is used.'],
        },
        {
          title: 'Robot arm with memory',
          pieces: [knob('A0', 'arm'), buttons([['D2', 'save'], ['D3', 'play']]), servo('D9', 'the arm')],
          code: 'save two positions with your hand, then let it repeat them',
          how: '#include <Servo.h>. angle = map(analogRead(A0), 0, 1023, 0, 180). Save: p1 = p2; p2 = angle; delay(300). Play held: arm.write(p1); delay(600); arm.write(p2); delay(600). Else arm.write(angle).',
          sketch: `#include <Servo.h>
Servo arm;

int p1 = 90;
int p2 = 90;

void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(3, INPUT_PULLUP);
  arm.attach(9);
}

void loop() {
  int angle = map(analogRead(A0), 0, 1023, 0, 180);
  if (digitalRead(2) == LOW) {
    p1 = p2;
    p2 = angle;
    delay(300);
  }
  if (digitalRead(3) == LOW) {
    arm.write(p1);
    delay(600);
    arm.write(p2);
    delay(600);
  } else {
    arm.write(angle);
  }
  delay(20);
}
`,
          typed: ['map', 'if', 'Servo.write', 'analogRead'],
          world: { kind: 'factory' },
          play: [{ knob: 0.1 }, { press: 'D2', secs: 0.2 }, { press: null, knob: 0.9 }, { press: 'D2', secs: 0.2 }, { press: null, knob: 0.5 }, { press: 'D3', secs: 3 }, { press: null }],
          watch: {
            replayLow: (s) => now(s, 'press:D3') && s.facts.some((f) => /^servo:(0|10|20|30)$/.test(f)),
            replayHigh: (s) => now(s, 'press:D3') && s.facts.some((f) => /^servo:(150|160|170|180)$/.test(f)),
          },
          tests: [['You move the arm', 'Press Start and turn the knob.', angles(3)], ['It repeats both positions', 'Save one far left and one far right. Then hold “play”.', ['replayLow', 'replayHigh']]],
          explore: ['Three positions: which lines do you need? (Ten would need a list.)', 'Move slowly between the positions, with a loop.', 'Teach it to put a sweet into a cup.'],
          learn: [
            ['Teach by showing', 'Nobody types numbers. You show the positions, and the robot remembers them. Many factory robots learn like this.', 'servo'],
            ['Shift the memory', 'p1 = p2 first, then p2 = new. In the other order one value is lost!', 'codeVariable'],
          ],
          ask: ['p1 is 20, p2 is 50, angle is 90. What is in them after saving?', ['p1 = 50, p2 = 90', 'p1 = 90, p2 = 90', 'p1 = 20, p2 = 90'], 0, 'The old p2 moves to p1.'],
        },
        {
          hook: 'Throw a paper ball into the bin from three metres. Ten tries. What did you change after each miss? Your brain is a control program!',
          ideas: [['P control', 'push = error × factor. Too small a factor: slow. Too big: it swings.'], ['Teaching robots', 'By code, by showing, or by trying for themselves: three ways, each with strong points.']],
          high: ['🛬', 'Rockets that land', 'A landing rocket measures height and speed many times a second and changes its push again and again until it stands. It is our parking program, only faster.'],
          asks: [['Why does the speed never go below 90 before the goal?', 'Below that a motor only hums and never arrives.'], ['Where in your body is a control loop?', 'Balance, temperature, pupils, hunger.']],
          mistakes: ['p2 = angle before p1 = p2.', 'The limits of map are turned round: slow far away, fast nearby.'],
          home: 'Fill a glass to exactly one centimetre under the rim. Watch how you turn the tap.',
        },
      ],
      [
        'Plan your robot',
        {
          title: 'One button, three tricks',
          pieces: [buttons([['D2', 'next trick']]), ...wheels, leds([['D13', 'yellow', 'ready']])],
          code: 'each press starts the next trick: drive, spin, wiggle',
          how: 'int trick = 0; When pressed: LED off, trick + 1 (after 3 comes 1), call straight(), spin() or wiggle(), then drive(0, 0). While waiting the LED is on.',
          sketch: `int trick = 0;

void setup() {
  pinMode(2, INPUT_PULLUP);
${WHEELS_OUT}
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  if (digitalRead(2) == LOW) {
    digitalWrite(13, LOW);
    trick = trick % 3 + 1;
    if (trick == 1) {
      straight();
    } else if (trick == 2) {
      spin();
    } else {
      wiggle();
    }
    drive(0, 0);
  }
  delay(20);
}

void straight() {
  drive(220, 220);
  delay(1000);
}

void spin() {
  drive(220, 0);
  delay(1000);
}

void wiggle() {
  for (int i = 0; i < 3; i++) {
    drive(220, 0);
    delay(200);
    drive(0, 220);
    delay(200);
  }
}

${DRIVE}`,
          typed: ['function', 'if', '%', 'for'],
          play: [{}, { press: 'D2', secs: 0.3 }, { press: null, secs: 2 }, { press: 'D2', secs: 0.3 }, { press: null, secs: 2 }, { press: 'D2', secs: 0.3 }, { press: null, secs: 2 }],
          tests: [['Ready', 'Press Start.', ['lit:yellow+!spin']], ['Trick 1 and trick 2', 'Press once, wait, press again.', ['spinCount:2+!lit', 'spinCount:1+!lit+@spinCount:2']], ['Ready again', 'Wait until the trick is over.', ['lit:yellow+!spin+@spin']]],
          explore: ['A fourth trick of your own. Which numbers change?', 'Hold the button for long: go back to trick 1.', 'Show the number of the trick by blinking.'],
          learn: [
            ['% goes round in circles', 'trick % 3 + 1 gives 1, 2, 3, 1, 2, 3 … The rest of a division never gets too big.', 'codeVariable'],
            ['One file, many talents', 'Each trick is a function that can be tested alone. The menu only chooses.', 'loopFlow'],
          ],
          ask: ['trick is 3. What is trick % 3 + 1?', ['1', '4', '3'], 0, '3 % 3 is 0, plus 1.'],
        },
        {
          title: 'The rescue robot',
          pieces: [distance('D9', 'D10'), sensor('temp', 'A0'), motor('D5', 'the drive'), leds([['D13', 'red', 'found somebody!']]), buzzer('D8')],
          code: 'search; a warm thing nearby means: somebody is here!',
          how: 'near = distance < 30; warm = temperature > 30. near && warm: stop, red light, beep. near alone: stop (only a wall). Else drive.',
          sketch: `void setup() {
  pinMode(9, OUTPUT);
  pinMode(10, INPUT);
  pinMode(5, OUTPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  bool near = readDistanceCm(9, 10) < 30;
  bool warm = celsius() > 30;
  if (near) {
    analogWrite(5, 0);
  } else {
    analogWrite(5, 200);
  }
  if (near && warm) {
    digitalWrite(13, HIGH);
    tone(8, 1500);
  } else {
    digitalWrite(13, LOW);
    noTone(8);
  }
  delay(50);
}

float celsius() {
  return (analogRead(A0) * 5 / 1023.0 - 0.5) * 100;
}

${SONAR}`,
          start: SONAR_START,
          typed: ['function', '&&', 'if', 'pulseIn'],
          play: [{ room: { distance: 100, temp: 20 } }, { room: { distance: 15, temp: 20 } }, { room: { distance: 15, temp: 36 } }],
          tests: [['Searching', 'Press Start with a free way.', ['far+spin+!lit']], ['Only a wall: stop, no alarm', 'A cold thing at 15 cm.', ['close+cool+!spin+!lit']], ['Found!', 'Something warm at 15 cm.', ['close+hot+!spin+lit:red+tone:1500']]],
          explore: ['Which third sensor would help: sound, CO₂, motion?', 'It is a hot day with 36 degrees. What goes wrong? How do you solve it?', 'Plan the robot for an earthquake: wheels, legs or snake?'],
          learn: [
            ['Two weak signs, one strong one', 'Near can be a wall. Warm can be the sun. Near and warm is probably a person or an animal.', 'codeIf'],
            ['Robots go first', 'After earthquakes small robots crawl into holes that are too dangerous for people and listen for knocking.', 'robot'],
          ],
          ask: ['Near but cold. What does the robot think?', ['It is only a wall', 'A person', 'A fire'], 0, 'A living person is warm.'],
        },
        {
          hook: 'An earthquake. A house has fallen down. You have ten minutes to tell a robot what to look for. What do you write?',
          ideas: [['Specification', 'What must it be able to do, what would be nice, what must it never do?'], ['Test places', 'Build a small course: door, wall, warm bottle. Run every robot three times, not only once.']],
          high: ['🐍', 'Snakes, dogs and drones', 'Rescue teams use snake robots with cameras, trained dogs and drones with heat cameras. Each one is best at something else.'],
          asks: [['Why three runs and not one?', 'One success can be luck.'], ['Machines that decide about people: where are the limits?', 'Give this question enough time.']],
          mistakes: ['The two ifs change the same motor in different ways.', 'The limit for “warm” is not tested.'],
          home: 'Write the specification of your challenge robot: three musts, three wishes, one never.',
        },
      ],
      [
        'Bug hunt and the great challenge',
        {
          title: '🐞 The race car that never starts',
          pieces: [buttons([['D2', 'start']]), motor('D5', 'the car'), leds([['D13', 'red', 'wait'], ['D12', 'green', 'go']])],
          code: 'press → 3 red flashes → green and go',
          how: 'The line digitalWrite(5, LOW); at the end of loop runs in every round and switches the motor off again at once. Let one single line control the motor: digitalWrite(5, racing);',
          sketch: `int racing = 0;

void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(5, OUTPUT);
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
}

void loop() {
  if (digitalRead(2) == LOW && racing == 0) {
    countdown();
    racing = 1;
  }
  digitalWrite(12, racing);
  digitalWrite(5, racing);
}

void countdown() {
  for (int i = 0; i < 3; i++) {
    digitalWrite(13, HIGH);
    delay(300);
    digitalWrite(13, LOW);
    delay(300);
  }
}
`,
          start: `// 🐞 Countdown: fine. Green light: fine. But the car does not move!
int racing = 0;

void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(5, OUTPUT);
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
}

void loop() {
  if (digitalRead(2) == LOW && racing == 0) {
    countdown();
    racing = 1;
    digitalWrite(5, HIGH);
  }
  digitalWrite(12, racing);
  digitalWrite(5, LOW);
}

void countdown() {
  for (int i = 0; i < 3; i++) {
    digitalWrite(13, HIGH);
    delay(300);
    digitalWrite(13, LOW);
    delay(300);
  }
}
`,
          typed: ['function', 'if', 'for', 'digitalWrite'],
          play: [{}, { press: 'D2', secs: 0.4 }, { press: null, secs: 3 }],
          tests: [['Red flashes', 'Press Start, then the button.', ['litOnly:red+!spin']], ['Green and go', 'Wait for green.', ['litOnly:green+spin']]],
          explore: ['For how long was pin 5 HIGH in the buggy program?', 'Stop the car after five seconds.', 'A false start: the button of the other player. Who is punished?'],
          learn: [
            ['The last one wins', 'If two lines write to the same pin, the later one decides. Look for all lines with this pin.', 'codeHighLow'],
            ['One owner for each output', 'Let only one line in the whole program write to a motor. Then such bugs cannot happen.', 'codeIf'],
          ],
          ask: ['Pin 5 gets HIGH and right after it LOW. What does the motor do?', ['Nothing that you can see', 'It runs', 'It turns backwards'], 0, 'It was on for only a few millionths of a second.'],
        },
        {
          title: 'Project: the great robot challenge',
          pieces: [buttons([['D2', 'start']]), distance('D9', 'D10'), ...wheels, leds([['D13', 'green', 'finished']]), buzzer('D8')],
          code: 'start by button, drive, avoid one wall, finish with a show',
          how: 'States: 0 wait, 1 drive, 2 finished. Button → 1. While driving: wall nearer than 20 cm → turn for 600 ms and walls + 1. After the second wall → 2: stop, green, melody.',
          sketch: `int state = 0;
int walls = 0;

void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(9, OUTPUT);
  pinMode(10, INPUT);
${WHEELS_OUT}
  pinMode(13, OUTPUT);
}

void loop() {
  if (state == 0 && digitalRead(2) == LOW) {
    state = 1;
  }
  if (state == 1) {
    race();
  }
  delay(50);
}

void race() {
  if (readDistanceCm(9, 10) > 20) {
    drive(220, 220);
    return;
  }
  walls = walls + 1;
  if (walls == 2) {
    finish();
  } else {
    drive(220, 0);
    delay(600);
  }
}

void finish() {
  state = 2;
  drive(0, 0);
  digitalWrite(13, HIGH);
  tone(8, 523);
  delay(200);
  tone(8, 659);
  delay(200);
  tone(8, 784, 400);
}

${DRIVE}
${SONAR}`,
          start: SONAR_START,
          typed: ['function', 'if', '&&', 'tone', 'pulseIn'],
          play: [{ room: { distance: 100 } }, { press: 'D2', secs: 0.4 }, { press: null }, { room: { distance: 12 }, secs: 0.4 }, { room: { distance: 100 }, secs: 2 }, { room: { distance: 12 }, secs: 2 }],
          tests: [['It waits for the start', 'Press Start.', ['!pressed+!spin+!lit']], ['It drives', 'Press the button.', ['!pressed+far+spinCount:2']], ['First wall: it turns', 'Put a wall in its way for a moment, then take it away.', ['spinCount:1', 'far+spinCount:2+@spinCount:1']], ['Second wall: finish!', 'Another wall.', ['!spin+lit:green+tone:784']]],
          explore: ['Change the rules for your own challenge: line, sweets to push, a maze.', 'Measure the time from start to finish.', 'Write down what you would do differently with one more week.'],
          learn: [
            ['Everything in one robot', 'Functions, states, sensors, motors, sound: you have learned each of them this year. Now they work together.', 'robot'],
            ['return leaves early', 'In a void function return; simply ends it. The rest is skipped. This keeps the code flat.', 'loopFlow'],
          ],
          ask: ['What does return; do in a void function?', ['It ends the function at once', 'It starts the function again', 'It stops the board'], 0, 'The program goes on after the call.'],
        },
        {
          hook: 'Challenge day! Three runs for each robot, the best one counts. Before we start: what does a good loser say, and what a good winner?',
          ideas: [['Plan B', 'What do you do if a sensor fails five minutes before the start? Good teams have an answer.'], ['Look back', 'What worked, what did not, what will we do next time? Five minutes that are worth an hour.']],
          high: ['🏁', 'A race through the desert', 'In 2004 no driverless car finished a desert race of 240 kilometres: the best one got 12 kilometres far. One year later five cars finished it.'],
          asks: [['Why did it go so much better after one year?', 'They had seen every mistake, and shared them.'], ['Which skill of this year will you still use in ten years?', 'Dividing big problems, testing, working in a team …']],
          mistakes: ['Last-minute changes without a test.', 'Nobody saved the version that worked.'],
          home: 'Write one page: my robot, its best moment and its worst bug.',
        },
      ],
    ],
  },
]
