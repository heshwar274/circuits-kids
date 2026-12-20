import { buttons, buzzer, cardReader, distance, knob, leds, lightSensor, now, screen, sensor, servo } from '../book/kit'
import { doorSensor, keypad, rainSensor, soundSensor, tones } from './kit'
import type { CourseMonth } from './kit'

// ======================================================================
// 🤖 Class 9, "Design": months 1 to 4. Own functions, millis(), two sensors together, security.
// ======================================================================

// how to get the screen ready: in Class 9 the students type these lines too
const SCREEN = 'For the screen: #include <LiquidCrystal_I2C.h> and LiquidCrystal_I2C lcd(0x27, 16, 2); at the top, lcd.init(); and lcd.backlight(); in setup. '
const LCD = `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);
`
const LCD_ON = `  lcd.init();
  lcd.backlight();`

export const MONTHS_A: CourseMonth[] = [
  {
    title: 'Own functions',
    emoji: '🧩',
    weeks: [
      [
        'Teach the board a new word',
        {
          title: 'My own command',
          pieces: [leds([['D13', 'green']])],
          code: 'write the function blink(times) and use it',
          how: 'Under loop: void blink(int times) { for (int i = 0; i < times; i++) { on, delay(150), off, delay(150) } } In loop: blink(3); delay(1000);',
          sketch: `void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  blink(3);
  delay(1000);
}

void blink(int times) {
  for (int i = 0; i < times; i++) {
    digitalWrite(13, HIGH);
    delay(150);
    digitalWrite(13, LOW);
    delay(150);
  }
}
`,
          typed: ['function', 'for', 'digitalWrite'],
          tests: [['It blinks, and then it rests', 'Press Start.', ['lit:green', '!lit+@lit']]],
          explore: ['Call blink(1), blink(2), blink(5) one after the other.', 'What happens with blink(0)? Think first.', 'Give the function a second number for the speed.'],
          learn: [
            ['A function is a recipe', 'You write it once and give it a name. After that the name is enough: blink(3) does everything in the recipe.', 'loopFlow'],
            ['The thing in brackets', 'times is a parameter: a variable that gets its value when you call the function. blink(3) puts a 3 into it.', 'codeVariable'],
          ],
          ask: ['What does void in front of a function mean?', ['It gives no answer back', 'It is empty', 'It is broken'], 0, 'It does something, but returns no value.'],
        },
        {
          title: 'One function, three signals',
          pieces: [leds([['D13', 'red', 'stop'], ['D12', 'yellow', 'careful'], ['D11', 'green', 'go']])],
          code: 'flash(pin, ms) works for every lamp',
          how: 'void flash(int pin, int ms) { digitalWrite(pin, HIGH); delay(ms); digitalWrite(pin, LOW); } In loop: flash(13, 1000); flash(12, 300); flash(11, 1000);',
          sketch: `void setup() {
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
  pinMode(11, OUTPUT);
}

void loop() {
  flash(13, 1000);
  flash(12, 300);
  flash(11, 1000);
}

void flash(int pin, int ms) {
  digitalWrite(pin, HIGH);
  delay(ms);
  digitalWrite(pin, LOW);
}
`,
          typed: ['function', 'digitalWrite', 'delay'],
          tests: [['Red, yellow, green, always alone', 'Press Start.', ['litOnly:red', 'litOnly:yellow', 'litOnly:green']]],
          explore: ['Write the same without a function. Count the lines of both.', 'flash(1000, 13): what goes wrong?', 'Make a function ready() that flashes all three quickly.'],
          learn: [
            ['Order matters', 'The first value goes into pin, the second into ms. The board does not guess what you mean.', 'codeVariable'],
            ['Change it in one place', 'If all lamps shall fade in future, you change only the function. Every call gets better at once.', 'loopFlow'],
          ],
          ask: ['flash(12, 300): what is ms inside the function?', ['300', '12', '312'], 0, 'It is the second value.'],
        },
        {
          hook: 'Give me instructions to make tea, but you may only use the words: lift, turn, pour, wait, put. How long does it take? Now you may say “boil water”. Better?',
          ideas: [['Abstraction', 'A good name hides many steps. So your head is free for the big plan.'], ['Parameters make it general', 'A recipe for one lamp is nice. A recipe for any lamp is a tool.']],
          high: ['🛠️', 'Programs made of millions of functions', 'The software of a modern car has about 100 million lines. Nobody can read that. People manage it only because it is split into small, named parts.'],
          asks: [['Which functions have you been using all the time?', 'setup, loop, digitalWrite, delay, tone …: somebody wrote them for you.'], ['How long should a function be?', 'So short that you can say in one sentence what it does.']],
          mistakes: ['The function is written inside loop, before its closing bracket.', 'It is written but never called: nothing happens.'],
          home: 'Describe brushing your teeth as a main program with three functions.',
        },
      ],
      [
        'Functions that answer',
        {
          title: 'What is it in per cent?',
          pieces: [knob('A0', 'any value')],
          code: 'int percent(int pin) gives back 0 to 100',
          how: 'int percent(int pin) { int raw = analogRead(pin); return raw * 100L / 1023; } In loop: Serial.println(percent(A0)); delay(200);',
          sketch: `void setup() {
  Serial.begin(9600);
}

void loop() {
  Serial.println(percent(A0));
  delay(200);
}

int percent(int pin) {
  int raw = analogRead(pin);
  return raw * 100L / 1023;
}
`,
          typed: ['function', 'return', 'analogRead'],
          play: [{ knob: 0 }, { knob: 0.5 }, { knob: 1 }],
          tests: [['0 at one end, 100 at the other', 'Press Start and turn the knob from end to end.', ['said:0', 'said:100']]],
          explore: ['Write int bigger(int a, int b) that returns the bigger number.', 'Use percent for two knobs.', 'What happens with lines that stand after return?'],
          learn: [
            ['return gives the answer', 'The function ends at return, and its value jumps back to the place where it was called.', 'loopFlow'],
            ['int in front', 'It says which kind of answer comes back: int a whole number, float one with a point, bool yes or no.', 'codeTypes'],
          ],
          ask: ['int twice(int x) { return x * 2; } What is twice(twice(5))?', ['20', '10', '25'], 0, 'The inner one gives 10, the outer one 20.'],
        },
        {
          title: 'A calm twilight switch',
          pieces: [lightSensor('A0'), leds([['D13', 'yellow', 'street lamp']])],
          code: 'average(pin, n) measures n times',
          how: 'int average(int pin, int n) { long sum = 0; for … sum += analogRead(pin); return sum / n; } In loop: if (average(A0, 20) < 300) lamp on, else off.',
          sketch: `void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  if (average(A0, 20) < 300) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
}

int average(int pin, int n) {
  long sum = 0;
  for (int i = 0; i < n; i++) {
    sum += analogRead(pin);
    delay(5);
  }
  return sum / n;
}
`,
          typed: ['function', 'return', 'for', 'if'],
          world: { kind: 'street' },
          play: [{ light: 0.9, secs: 4 }, { light: 0.05, secs: 4 }],
          tests: [['Day: off', 'Press Start in bright light.', ['bright+!lit']], ['Night: on', 'Make it dark.', ['dark+lit']]],
          explore: ['average(A0, 200): what do you notice in the dark?', 'Use the same function for a temperature sensor.', 'Return the middle value of three instead of the average.'],
          learn: [
            ['Use it like a number', 'average(A0, 20) < 300: the call stands where a number could stand. First it is worked out, then compared.', 'codeCompare'],
            ['Sum stays inside', 'sum lives only in the function. Outside nobody can see or change it. So functions do not disturb each other.', 'codeVariable'],
          ],
          ask: ['Where can you use the variable sum?', ['Only inside average', 'Everywhere', 'Only in setup'], 0, 'It is a local variable.'],
        },
        {
          hook: 'I ask two people for the time. One looks at the clock and tells me. The other looks, nods and walks on. Which of them has no return?',
          ideas: [['Doing and answering', 'A void function is an order, a function with return is a question.'], ['Local and global', 'Make variables as local as possible. Then fewer things can go wrong.']],
          high: ['📡', 'A picture of a black hole', 'In 2019 scientists joined the data of telescopes all over the Earth to one picture. The programs averaged and compared huge amounts of noisy data for two years.'],
          asks: [['Write a function that tells if a number is even.', 'bool even(int x) { return x % 2 == 0; }'], ['Why long for sum?', '20 × 1023 = 20,460 still fits into an int, but with 40 values it would not.']],
          mistakes: ['The result is worked out but not returned.', 'percent; without brackets: the function is not called.'],
          home: 'Find five “machines” around you that take something in and give something back (toaster, ticket machine …). Write them as functions.',
        },
      ],
      [
        'Programs like music',
        {
          title: 'Verse and chorus',
          pieces: [buzzer('D8')],
          code: 'note(), verse(), chorus(): build a song',
          how: 'void note(int hz, int ms) { tone(8, hz); delay(ms); noTone(8); delay(30); } verse() and chorus() call note several times. In loop: verse(); verse(); chorus(); delay(1000);',
          sketch: `void setup() {
}

void loop() {
  verse();
  verse();
  chorus();
  delay(1000);
}

void note(int hz, int ms) {
  tone(8, hz);
  delay(ms);
  noTone(8);
  delay(30);
}

void verse() {
  note(262, 200);
  note(294, 200);
  note(330, 200);
  note(262, 200);
}

void chorus() {
  note(392, 300);
  note(440, 300);
  note(392, 300);
  note(330, 600);
}
`,
          typed: ['function', 'tone'],
          tests: [['At least five different notes', 'Press Start and listen.', tones(5)], ['Verse and chorus', 'Wait for the high notes after the verse.', ['tone:262', 'tone:440']]],
          explore: ['Write a third part and change the order.', 'note with a third number: how often to repeat.', 'Change only the function note so that the whole song is twice as fast.'],
          learn: [
            ['Functions call functions', 'loop calls verse, verse calls note, note calls tone. Each level knows only the next one.', 'loopFlow'],
            ['Read loop like a plan', 'verse, verse, chorus: anybody understands it, even without knowing any notes.', 'codeAnatomy'],
          ],
          ask: ['verse has 4 notes, chorus has 4. How often is note() called in one round of loop?', ['12 times', '8 times', '3 times'], 0, 'verse twice (8) and chorus once (4).'],
        },
        {
          title: 'Thermometer for a pen friend',
          pieces: [sensor('temp', 'A0'), screen],
          code: 'celsius() measures, fahrenheit() translates',
          how: `${SCREEN}float celsius() { return (analogRead(A0) * 5 / 1023.0 - 0.5) * 100; } float fahrenheit(float c) { return c * 1.8 + 32; } Show “C” on line 1 and “F” on line 2.`,
          sketch: `${LCD}
void setup() {
${LCD_ON}
}

void loop() {
  float c = celsius();
  lcd.setCursor(0, 0);
  lcd.print("C ");
  lcd.print(c, 1);
  lcd.setCursor(0, 1);
  lcd.print("F ");
  lcd.print(fahrenheit(c), 1);
  delay(300);
}

float celsius() {
  return (analogRead(A0) * 5 / 1023.0 - 0.5) * 100;
}

float fahrenheit(float c) {
  return c * 1.8 + 32;
}
`,
          typed: ['function', 'return', 'float', 'LCD.print'],
          play: [{ room: { temp: 10 } }, { room: { temp: 35 } }],
          watch: {
            ten: (s) => now(s, 'tempNow:10', 'lcdWord:f') && s.facts.some((f) => f.startsWith('lcdNum:') && Math.abs(Number(f.slice(7)) - 50) <= 1.5),
            warm: (s) => now(s, 'tempNow:35', 'lcdWord:f') && s.facts.some((f) => f.startsWith('lcdNum:') && Math.abs(Number(f.slice(7)) - 95) <= 1.5),
          },
          tests: [['10 °C is 50 °F', 'Press Start and set the room to 10 degrees.', ['ten']], ['35 °C is 95 °F', 'Now 35 degrees.', ['warm']]],
          explore: ['Write the way back: celsiusFrom(float f).', 'At which number do both scales say the same? (It is below zero.)', 'Add Kelvin: c + 273.15.'],
          learn: [
            ['One job each', 'One function measures, the other one translates. If you change the sensor, the translation stays as it is.', 'sensorNumber'],
            ['Units cost a spaceship', 'In 1999 a Mars probe was lost because one team used metric units and the other did not. Always write the unit.', 'codeTypes'],
          ],
          ask: ['What is 0 °C in Fahrenheit?', ['32', '0', '100'], 0, '0 × 1.8 + 32.'],
        },
        {
          hook: 'A song of four minutes, written on one small sheet of paper. How do musicians do that?',
          ideas: [['Top down', 'First write loop with names that do not exist yet. Then write the functions one by one.'], ['Test alone', 'Each function can be tested alone with a value where you know the answer.']],
          high: ['🚢', 'Built from blocks', 'Big ships are built in blocks of several hundred tonnes in different halls, and then put together. Programs are built by teams in the same way.'],
          asks: [['What happens if verse() calls verse()?', 'It never ends, until the memory is full. The name for calling yourself is recursion, and it needs an exit.'], ['Which values test fahrenheit well?', '0 → 32, 100 → 212, −40 → −40.']],
          mistakes: ['9 / 5 with whole numbers gives 1. Write 1.8 or 9.0 / 5.', 'A function prints the value when it should return it.'],
          home: 'Write a song you know as a program on paper: which parts repeat?',
        },
      ],
      [
        'Bug hunt and a Morse machine',
        {
          title: '🐞 The answer that gets lost',
          pieces: [knob('A0', 'brightness'), leds([['D9', 'red']])],
          code: 'level() must give its answer back',
          how: 'The function works out b, but never returns it. Add return b; as its last line.',
          sketch: `void setup() {
  pinMode(9, OUTPUT);
}

void loop() {
  analogWrite(9, level());
  delay(30);
}

int level() {
  int b = analogRead(A0) / 4;
  return b;
}
`,
          start: `// 🐞 The knob is fine, the LED is fine, but it never shines!
void setup() {
  pinMode(9, OUTPUT);
}

void loop() {
  analogWrite(9, level());
  delay(30);
}

int level() {
  int b = analogRead(A0) / 4;
}
`,
          typed: ['function', 'return'],
          play: [{ knob: 0 }, { knob: 1 }],
          tests: [['Dark at one end', 'Press Start and turn the knob to the left.', ['!lit']], ['Bright at the other end', 'Turn it to the right.', ['glowing']]],
          explore: ['Write it in one single line without b.', 'On a real Uno a missing return gives a random number. Why is that worse than 0?', 'Hide a bug in a function and let a friend find it.'],
          learn: [
            ['Worked out is not returned', 'b lives only inside the function. When the function ends, b is gone, unless return carries it out.', 'codeVariable'],
            ['Where does it get lost?', 'Print the value inside the function and after the call. If they differ, you know where to look.', 'codeSerial'],
          ],
          ask: ['A function starts with int. What must it contain?', ['return with a value', 'a delay', 'a pin'], 0, 'It has promised an answer.'],
        },
        {
          title: 'Project: Morse machine',
          pieces: [buttons([['D2', 'answer']]), leds([['D13', 'white', 'lamp']]), buzzer('D8')],
          code: 'dot(), dash(), gap(): send SOS, and OK with the button',
          how: 'void signal(int ms) { light and tone(8, 700) on, delay(ms), both off, delay(100) } dot() = signal(100), dash() = signal(300). Not pressed: SOS (… --- …). Pressed: OK (--- -.-).',
          sketch: `void setup() {
  pinMode(13, OUTPUT);
  pinMode(2, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(2) == LOW) {
    letterO();
    letterK();
  } else {
    letterS();
    letterO();
    letterS();
  }
  delay(800);
}

void signal(int ms) {
  digitalWrite(13, HIGH);
  tone(8, 700);
  delay(ms);
  digitalWrite(13, LOW);
  noTone(8);
  delay(100);
}

void dot() {
  signal(100);
}

void dash() {
  signal(300);
}

void letterS() {
  dot();
  dot();
  dot();
  delay(200);
}

void letterO() {
  dash();
  dash();
  dash();
  delay(200);
}

void letterK() {
  dash();
  dot();
  dash();
  delay(200);
}
`,
          typed: ['function', 'tone', 'if'],
          play: [{ secs: 5 }, { press: 'D2', secs: 4 }, { press: null, secs: 1 }],
          tests: [['Light and sound together', 'Press Start.', ['!pressed+lit:white+tone:700', '!lit+!sound+@sound']], ['The answer with the button', 'Hold the button until the next message starts.', ['pressed+lit:white+tone:700']]],
          explore: ['Write the letters of your own name as functions.', 'One variable for the speed of everything.', 'A friend at the other end of the classroom writes down what you send.'],
          learn: [
            ['Levels', 'signal → dot and dash → letters → words. Four levels, and each is easy to understand.', 'loopFlow'],
            ['The first digital net', 'In 1844 the first long telegraph line sent Morse code 60 kilometres far. Messages were suddenly faster than any horse.', 'wifi'],
          ],
          ask: ['What must you change to make everything faster?', ['The times in signal, dot and dash', 'Every letter', 'loop only'], 0, 'All letters are built from these.'],
        },
        {
          hook: 'Two lamps, two windows, 300 metres between them, no phone. How do you tell your friend that you are coming at five?',
          ideas: [['Protocol', 'Both sides must agree: how long is a dash, how long is a pause. Without rules there is no message.'], ['Layers', 'The internet works with layers too: electricity, bits, packets, pages.']],
          high: ['🛰️', 'Voyager still talks to us', 'The probe Voyager 1 was started in 1977 and is more than 20 billion kilometres away. Its signals need almost a day to reach us.'],
          asks: [['Why are E and T the shortest letters in Morse code?', 'They are the most common ones in English. This saves time.'], ['Which functions would you need for a whole alphabet?', '26 letters, or better: a list. This comes in Class 10.']],
          mistakes: ['The pause between letters is missing: S and O melt together.', 'dot() is written without brackets.'],
          home: 'Learn your name in Morse code and knock it on the table.',
        },
      ],
    ],
  },
  {
    title: 'Timing with millis',
    emoji: '⏱️',
    weeks: [
      [
        'Look at the clock, do not sleep',
        {
          title: 'Blink without delay',
          pieces: [leds([['D13', 'green']])],
          code: 'blink with millis(), without any delay',
          how: 'unsigned long last = 0; int lamp = 0; at the top. In loop: if (millis() - last >= 500) { last = millis(); lamp = 1 - lamp; digitalWrite(13, lamp); }',
          sketch: `unsigned long last = 0;
int lamp = 0;

void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  if (millis() - last >= 500) {
    last = millis();
    lamp = 1 - lamp;
    digitalWrite(13, lamp);
  }
}
`,
          typed: ['millis', 'if', 'digitalWrite'],
          tests: [['On and off', 'Press Start.', ['lit:green', '!lit+@lit']]],
          explore: ['Count in a variable how often loop runs in one second. Print it.', 'A short flash every two seconds: you need two different times.', 'What would happen after 50 days, when millis starts again at 0?'],
          learn: [
            ['delay is sleep', 'With delay the board sees and hears nothing. With millis it looks at the clock and goes on working.', 'codeDelay'],
            ['Three parts', 'Remember when it happened last. Ask if enough time has passed. If yes: do it and remember the new time.', 'codeMs'],
          ],
          ask: ['last is 2000, millis() is 2400, the gap is 500. What happens?', ['Nothing yet', 'It switches', 'An error'], 0, 'Only 400 ms have passed.'],
        },
        {
          title: 'Two rhythms at once',
          pieces: [leds([['D13', 'red', 'slow'], ['D12', 'green', 'fast']])],
          code: 'red changes every 700 ms, green every 300 ms',
          how: 'Two variables lastRed and lastGreen, two lamps, two ifs one after the other. No delay!',
          sketch: `unsigned long lastRed = 0;
unsigned long lastGreen = 0;
int red = 0;
int green = 0;

void setup() {
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
}

void loop() {
  if (millis() - lastRed >= 700) {
    lastRed = millis();
    red = 1 - red;
    digitalWrite(13, red);
  }
  if (millis() - lastGreen >= 300) {
    lastGreen = millis();
    green = 1 - green;
    digitalWrite(12, green);
  }
}
`,
          typed: ['millis', 'if'],
          tests: [['All four pictures appear', 'Press Start and watch for a while: none, red, green, both.', ['!lit', 'litOnly:red', 'litOnly:green', 'litCount:2']]],
          explore: ['Try the same with delay. Why is it so hard?', 'A third lamp with 1100 ms.', 'When do red and green change at the same moment again?'],
          learn: [
            ['Each has its own clock', 'Every job remembers its own last time. The jobs do not know each other.', 'codeMs'],
            ['Many things at once?', 'The board does only one thing at a time, but so quickly that it looks like many. Your phone does this too.', 'loopFlow'],
          ],
          ask: ['Why can we not write this with two delays?', ['While one waits, the other one is stopped too', 'delay is too slow', 'It needs two boards'], 0, 'delay stops the whole program.'],
        },
        {
          hook: 'Boil an egg for five minutes. Do you stand in front of the pot with closed eyes for five minutes? Why not?',
          ideas: [['Blocking', 'delay blocks. Good programs for machines hardly use it.'], ['The pattern', 'if (millis() - last >= gap) { last = millis(); … } Learn this line like a poem. You will need it all your life.']],
          high: ['✈️', 'A hundred jobs, one chip', 'The computer in a plane reads hundreds of sensors, moves the rudders and shows numbers, all in turns and always in time. It may never “just wait”.'],
          asks: [['Why unsigned long?', 'millis gets big very quickly. An int is full after 32 seconds.'], ['Why >= and not ==?', 'The loop may miss the exact millisecond.']],
          mistakes: ['last = millis(); is forgotten.', 'One last for two jobs: they disturb each other.'],
          home: 'Which jobs did you do at the same time today? How did you switch between them?',
        },
      ],
      [
        'Always awake',
        {
          title: 'The bell that always hears you',
          pieces: [leds([['D13', 'yellow', 'heartbeat']]), buttons([['D2', 'bell']]), buzzer('D8')],
          code: 'the lamp blinks, the bell answers at once',
          how: 'Blink with millis (1000 ms). Below it, without delay: if (digitalRead(2) == LOW) tone(8, 900); else noTone(8);',
          sketch: `unsigned long last = 0;
int lamp = 0;

void setup() {
  pinMode(13, OUTPUT);
  pinMode(2, INPUT_PULLUP);
}

void loop() {
  if (millis() - last >= 1000) {
    last = millis();
    lamp = 1 - lamp;
    digitalWrite(13, lamp);
  }
  if (digitalRead(2) == LOW) {
    tone(8, 900);
  } else {
    noTone(8);
  }
}
`,
          typed: ['millis', 'if', 'tone'],
          play: [{ secs: 2.5 }, { press: 'D2', secs: 2.5 }, { press: null }],
          tests: [['It blinks in silence', 'Press Start.', ['!pressed+lit:yellow+!sound']], ['The bell rings with the lamp on and with it off', 'Hold the button for two seconds.', ['pressed+sound+lit', 'pressed+sound+!lit']], ['Silence again', 'Let go.', ['!pressed+!sound+@sound']]],
          explore: ['Replace millis by delay(1000) and press again. What do you feel?', 'Count the presses, too.', 'Where could such a late reaction be dangerous?'],
          learn: [
            ['Heartbeat', 'A lamp that blinks calmly tells you: the program is alive. Many machines have one.', 'codeMs'],
            ['Quick reactions', 'loop now runs thousands of times a second. No press is too short for it.', 'codeListen'],
          ],
          ask: ['What does a blinking “heartbeat” lamp tell you?', ['The program is still running', 'The battery is full', 'Somebody pressed'], 0, 'If it stops, the program hangs.'],
        },
        {
          title: 'Crossing on demand',
          pieces: [buttons([['D2', 'I want to cross']]), leds([['D13', 'red', 'cars stop'], ['D12', 'yellow', 'careful'], ['D11', 'green', 'cars go']])],
          code: 'a state machine: 0 green, 1 yellow, 2 red',
          how: 'int state = 0; unsigned long since = 0; void go(int next) { state = next; since = millis(); all off; light 11 - … } State 0: if pressed → go(1). State 1: after 1000 ms → go(2). State 2: after 2500 ms → go(0).',
          sketch: `int state = 0;
unsigned long since = 0;

void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(11, OUTPUT);
  pinMode(12, OUTPUT);
  pinMode(13, OUTPUT);
  go(0);
}

void loop() {
  unsigned long time = millis() - since;
  if (state == 0 && digitalRead(2) == LOW) {
    go(1);
  } else if (state == 1 && time > 1000) {
    go(2);
  } else if (state == 2 && time > 2500) {
    go(0);
  }
}

// change to the next state and show its lamp: 11 green, 12 yellow, 13 red
void go(int next) {
  state = next;
  since = millis();
  digitalWrite(11, LOW);
  digitalWrite(12, LOW);
  digitalWrite(13, LOW);
  digitalWrite(11 + state, HIGH);
}
`,
          typed: ['millis', 'function', 'if', '&&'],
          world: { kind: 'street' },
          play: [{ secs: 2 }, { press: 'D2', secs: 0.3 }, { press: null, secs: 5 }],
          tests: [['Nobody asks: green', 'Press Start and wait.', ['!pressed+litOnly:green']], ['Asked: yellow, then red', 'Press the button once.', ['litOnly:yellow', 'litOnly:red']], ['Then green again', 'Wait.', ['litOnly:green+@lit:red']]],
          explore: ['Cars need at least 5 seconds of green before the next red.', 'Add a walking signal with a beep for blind people.', 'Draw the states as circles and the changes as arrows.'],
          learn: [
            ['State machine', 'The machine is always in exactly one state. Each state knows what it waits for and what comes next.', 'codeIf'],
            ['Draw first', 'Circles for states, arrows for changes, the reason on the arrow. With this picture the code writes itself.', 'loopFlow'],
          ],
          ask: ['In which state does the button count?', ['Only in state 0 (green)', 'In all', 'Only in red'], 0, 'In the others the crossing is already on its way.'],
        },
        {
          hook: 'You press the button at a crossing. Nothing happens. You press ten times more. Does it help? What might the machine be thinking?',
          ideas: [['States', 'Washing machine, lift, ticket machine: all are state machines. Find the states!'], ['Events and time', 'A change needs a reason: something happened, or enough time has passed.']],
          high: ['🛗', 'What lifts think', 'A lift in a high building decides every second whom to fetch first. Clever programs group people by floor and save up to half of the waiting time.'],
          asks: [['Which states does a washing machine have?', 'Fill, heat, wash, pump out, spin, done.'], ['What happens if you press during red?', 'Nothing in our program. Should it remember the wish? Discuss.']],
          mistakes: ['since is not set when the state changes.', 'The lamps are switched in five places and not in one.'],
          home: 'Draw the states of your phone: locked, ringing, calling … and the arrows between them.',
        },
      ],
      [
        'Timers for life',
        {
          title: 'Egg timer',
          pieces: [buttons([['D2', 'start']]), buzzer('D8'), screen],
          code: 'press, count down from 5, beep',
          how: `${SCREEN}When pressed: ends = millis() + 5000; running = 1. While running: left = (ends - millis()) / 1000 + 1, show “Left” and left. When millis() >= ends: running = 0, show “Done  ”, tone(8, 1500, 500).`,
          sketch: `${LCD}
unsigned long ends = 0;
int running = 0;

void setup() {
  pinMode(2, INPUT_PULLUP);
${LCD_ON}
  lcd.print("Press");
}

void loop() {
  if (digitalRead(2) == LOW) {
    ends = millis() + 5000;
    running = 1;
  }
  if (running == 1) {
    lcd.setCursor(0, 0);
    if (millis() >= ends) {
      running = 0;
      lcd.print("Done  ");
      tone(8, 1500, 500);
    } else {
      int left = (ends - millis()) / 1000 + 1;
      lcd.print("Left ");
      lcd.print(left);
    }
  }
}
`,
          typed: ['millis', 'if', 'tone', 'LCD.print'],
          play: [{}, { press: 'D2', secs: 0.3 }, { press: null, secs: 7 }],
          tests: [['It waits for you', 'Press Start.', ['lcdWord:press+!sound']], ['It counts down', 'Press the button once.', ['lcdWord:left+lcdNum:5', 'lcdWord:left+lcdNum:1']], ['Done, with a beep', 'Wait five seconds.', ['lcdWord:done+tone:1500']]],
          explore: ['Let a knob set the time.', 'Stop and go on with a second button.', 'Beep faster during the last three seconds.'],
          learn: [
            ['Save the end, not the start', 'ends = now + 5 seconds. What is left is simply ends − now.', 'codeMs'],
            ['tone with three numbers', 'tone(8, 1500, 500) plays for 500 ms and stops by itself, while your program goes on.', 'buzzer'],
          ],
          ask: ['ends is 12000, millis() is 9500. How much time is left?', ['2.5 seconds', '9.5 seconds', '12 seconds'], 0, '12000 − 9500 = 2500 ms.'],
        },
        {
          title: 'Stopwatch for the sports day',
          pieces: [buttons([['D2', 'start / stop']]), leds([['D13', 'green', 'running']]), screen],
          code: 'one button: start, stop, start again',
          how: `${SCREEN}Find the moment of pressing: now LOW, before HIGH. Then running = 1 - running; if it runs: start = millis(). While running: time = millis() - start. Show “Time” and time / 1000.0. delay(20) against bouncing.`,
          sketch: `${LCD}
unsigned long start = 0;
unsigned long time = 0;
int running = 0;
int before = HIGH;

void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
${LCD_ON}
}

void loop() {
  int button = digitalRead(2);
  if (button == LOW && before == HIGH) {
    running = 1 - running;
    if (running == 1) {
      start = millis();
    }
  }
  before = button;
  if (running == 1) {
    time = millis() - start;
  }
  digitalWrite(13, running);
  lcd.setCursor(0, 0);
  lcd.print("Time ");
  lcd.print(time / 1000.0, 1);
  lcd.print("  ");
  delay(20);
}
`,
          typed: ['millis', 'if', '&&', 'LCD.print'],
          play: [{ secs: 1 }, { press: 'D2', secs: 0.3 }, { press: null, secs: 3 }, { press: 'D2', secs: 0.3 }, { press: null, secs: 2 }],
          watch: {
            counting: (s) => now(s, 'lit:green', 'lcdWord:time') && s.facts.some((f) => /^lcdNum:[2-9]/.test(f)),
            stopped: (s) => s.flags.includes('counting') && now(s, 'lcdWord:time') && !now(s, 'lit') && !now(s, 'lcdNum:0'),
          },
          tests: [['Ready at 0', 'Press Start.', ['!lit+lcdWord:time+lcdNum:0']], ['It runs', 'Press once and wait for at least two seconds.', ['counting']], ['It stands still and shows your time', 'Press again.', ['stopped']]],
          explore: ['A light sensor and a torch as a finish line.', 'Keep the best time of the day.', 'Hundredths of a second: does it make sense if a finger presses?'],
          learn: [
            ['Press, not pressed', 'Only the change from HIGH to LOW counts. So it does not matter how long your finger stays there.', 'codeListen'],
            ['Bouncing', 'A real button jumps on and off for a few milliseconds when it closes. delay(20) waits until it is calm.', 'buttonSpring'],
          ],
          ask: ['Why do we compare button with before?', ['To find the moment of pressing', 'To save power', 'To count to two'], 0, 'This is the edge, as with the visitor counter.'],
        },
        {
          hook: 'The 100 metres: first place 11.2, second place 11.3. Can you stop that by hand? Let us find out how exact our fingers are.',
          ideas: [['Start, end, difference', 'All clocks in programs are made from these three.'], ['Accuracy', 'More digits are not more truth. Your finger is wrong by about 0.2 seconds.']],
          high: ['🏁', 'A thousandth decides', 'At the Olympic Games light beams stop the time, and a camera takes thousands of pictures a second at the finish line.'],
          asks: [['How can you find out how exact your stopping is?', 'Stop the same event ten times and compare.'], ['Why may the egg timer not use delay(5000)?', 'It could not show the seconds or react to a button.']],
          mistakes: ['time is an int: after 32 seconds it becomes negative on a real Uno.', 'Both the start and the end are measured in the same if.'],
          home: 'Time a swing of a pendulum (a nut on a thread). Measure ten swings and divide. Why is this better?',
        },
      ],
      [
        'Bug hunt and the kitchen timer',
        {
          title: '🐞 The lamp that never blinks',
          pieces: [leds([['D13', 'red']])],
          code: 'blink every half second',
          how: 'last is made anew in every round, with the time of now. So the difference is always 0. Make it once, above setup: unsigned long last = 0;',
          sketch: `unsigned long last = 0;
int lamp = 0;

void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  if (millis() - last >= 500) {
    last = millis();
    lamp = 1 - lamp;
    digitalWrite(13, lamp);
  }
}
`,
          start: `// 🐞 It should blink every half second, but it stays dark.
int lamp = 0;

void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  unsigned long last = millis();
  if (millis() - last >= 500) {
    last = millis();
    lamp = 1 - lamp;
    digitalWrite(13, lamp);
  }
}
`,
          typed: ['millis', 'if'],
          tests: [['It blinks', 'Press Start and wait two seconds.', ['lit:red', '!lit+@lit']]],
          explore: ['What happens if you forget last = millis(); in the if?', 'Put int lamp = 0; into loop too. What do you see now?', 'Look for such a bug in an old program of yours.'],
          learn: [
            ['Born and forgotten', 'A variable made inside loop is born new in every round. It cannot remember anything.', 'codeVariable'],
            ['Memory lives at the top', 'Whatever must be remembered from round to round is made above setup.', 'loopFlow'],
          ],
          ask: ['Where do you make a variable that must remember?', ['At the top, outside setup and loop', 'Inside loop', 'Inside the if'], 0, 'There it is made only once.'],
        },
        {
          title: 'Project: timer for two pots',
          pieces: [buttons([['D2', 'rice'], ['D3', 'eggs']]), leds([['D13', 'red', 'rice cooks'], ['D12', 'yellow', 'eggs cook']]), buzzer('D8')],
          code: 'two timers that do not disturb each other',
          how: 'rice: 3 seconds, eggs: 5 seconds. For each pot a variable with its end time (0 = not cooking). Pressed → end = millis() + time, LED on. End reached → LED off, tone(8, 900 or 1400, 400), end = 0.',
          sketch: `unsigned long riceEnds = 0;
unsigned long eggsEnd = 0;

void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(3, INPUT_PULLUP);
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
}

void loop() {
  if (digitalRead(2) == LOW) {
    riceEnds = millis() + 3000;
  }
  if (digitalRead(3) == LOW) {
    eggsEnd = millis() + 5000;
  }
  if (riceEnds > 0 && millis() > riceEnds) {
    riceEnds = 0;
    tone(8, 900, 400);
  }
  if (eggsEnd > 0 && millis() > eggsEnd) {
    eggsEnd = 0;
    tone(8, 1400, 400);
  }
  digitalWrite(13, riceEnds > 0);
  digitalWrite(12, eggsEnd > 0);
}
`,
          typed: ['millis', 'if', '&&', 'tone'],
          world: { kind: 'kitchen' },
          play: [{}, { press: 'D2', secs: 0.3 }, { press: null, secs: 0.5 }, { press: 'D3', secs: 0.3 }, { press: null, secs: 6.5 }],
          tests: [['Both cook at the same time', 'Press Start, then both buttons one after the other.', ['litCount:2']], ['The rice is ready first', 'Wait for the low beep.', ['litOnly:yellow+tone:900']], ['Then the eggs', 'Wait for the high beep.', ['!lit+tone:1400']]],
          explore: ['Show both times on a screen.', 'A third pot: what do you have to copy? A list could help (Class 10).', 'What if both are ready in the same second?'],
          learn: [
            ['0 means “off”', 'One variable tells two things: whether the timer runs, and until when.', 'codeVariable'],
            ['Try it with delay', 'It would be nearly impossible: the second button would not be heard while the first pot cooks.', 'codeDelay'],
          ],
          ask: ['riceEnds is 0. What does this mean?', ['The rice timer is not running', 'The rice is burning', 'The time is wrong'], 0, 'We agreed on this meaning.'],
        },
        {
          hook: 'Rice on the left, eggs on the right, the phone rings, the bell rings. A cook does this every day. What is the cook’s secret?',
          ideas: [['Independent jobs', 'Each job has its own memory and its own if. Then you can add or remove one without touching the others.'], ['Life of a variable', 'Global: as long as the program runs. Local: only until the closing bracket.']],
          high: ['🍱', 'Two hundred thousand lunch boxes', 'The dabbawalas of Mumbai deliver about 200,000 lunch boxes each day, on time and almost without mistakes, with a simple code painted on each lid.'],
          asks: [['How would you test the project quickly?', 'With short times first. Then change the numbers.'], ['What happens if I press rice again while it cooks?', 'The time starts anew. Good or bad?']],
          mistakes: ['Both timers use the same variable.', 'The end is checked with ==.'],
          home: 'Plan a meal with three dishes that shall be ready at the same time. When do you start each one?',
        },
      ],
    ],
  },
  {
    title: 'Two sensors together',
    emoji: '🔗',
    weeks: [
      [
        'Two witnesses are better',
        {
          title: 'Fire, candle or sunshine?',
          pieces: [sensor('flame', 'D2', 'flame sensor'), sensor('temp', 'A0'), leds([['D13', 'yellow', 'look!'], ['D12', 'red', 'FIRE']]), buzzer('D8')],
          code: 'one sign: yellow. Both signs: fire alarm',
          how: 'int flame = digitalRead(2); int hot = celsius() > 45; if (flame && hot) red and tone(8, 1000). else if (flame || hot) yellow. else all off.',
          sketch: `void setup() {
  pinMode(2, INPUT);
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
}

void loop() {
  int flame = digitalRead(2);
  int hot = celsius() > 45;
  digitalWrite(12, flame && hot);
  digitalWrite(13, (flame || hot) && !(flame && hot));
  if (flame && hot) {
    tone(8, 1000);
  } else {
    noTone(8);
  }
  delay(50);
}

float celsius() {
  return (analogRead(A0) * 5 / 1023.0 - 0.5) * 100;
}
`,
          typed: ['&&', '||', 'digitalRead', 'analogRead'],
          world: { kind: 'kitchen' },
          play: [{}, { room: { flame: 0.8 } }, { room: { flame: 0, temp: 50 } }, { room: { flame: 0.8, temp: 50 } }],
          tests: [['Nothing: dark', 'Press Start.', ['!fire+cool+!lit']], ['Only a flame: yellow', 'Light a candle.', ['fire+cool+litOnly:yellow+!sound']], ['Only heat: yellow', 'No flame, but 50 degrees.', ['!fire+hot+litOnly:yellow+!sound']], ['Both: fire alarm', 'Flame and heat together.', ['fire+hot+litOnly:red+tone:1000']]],
          explore: ['Add smoke as a third witness.', 'Who should be called when only one sign is there?', 'A cooker makes heat and flames every day. How could the alarm know?'],
          learn: [
            ['False alarms are dangerous', 'After the third false alarm nobody runs any more. Two different sensors that agree are much more believable.', 'game:flame'],
            ['One of them, but not both', '(a || b) && !(a && b) is called exclusive or. It is true if exactly one is true.', 'orGate'],
          ],
          ask: ['Why use two different sensors?', ['They do not make the same mistake', 'It looks better', 'One is for the night'], 0, 'The sun can fool one of them, but hardly both.'],
        },
        {
          title: 'Sunshade with two reasons',
          pieces: [lightSensor('A0'), sensor('temp', 'A1'), servo('D9', 'the sunshade')],
          code: 'open the shade only when it is bright AND hot',
          how: 'Servo: #include <Servo.h>, Servo shade; attach(9) in setup. bool sunny() { return analogRead(A0) > 700; } bool hot() { … > 28 } if (sunny() && hot()) shade.write(120); else shade.write(0);',
          sketch: `#include <Servo.h>
Servo shade;

void setup() {
  shade.attach(9);
}

void loop() {
  if (sunny() && hot()) {
    shade.write(120);
  } else {
    shade.write(0);
  }
  delay(100);
}

bool sunny() {
  return analogRead(A0) > 700;
}

bool hot() {
  return (analogRead(A1) * 5 / 1023.0 - 0.5) * 100 > 28;
}
`,
          typed: ['function', 'return', '&&', 'Servo.write'],
          play: [{ light: 0.95, room: { temp: 15 } }, { light: 0.1, room: { temp: 35 } }, { light: 0.95 }],
          tests: [['Cold winter sun: closed', 'Press Start. Bright, but only 15 degrees.', ['bright+cool+servo:0']], ['Warm night: closed', 'Dark, but 35 degrees.', ['dark+hot+servo:0']], ['Summer noon: open', 'Bright and hot.', ['bright+hot+servo:120']]],
          explore: ['Strong wind must close it. Which sensor could you use?', 'Wait two minutes before it changes, so that small clouds do not matter.', 'Why does a shade outside work better than a curtain inside?'],
          learn: [
            ['Code that reads like a sentence', 'if (sunny() && hot()): functions with good names make comments unnecessary.', 'codeIf'],
            ['Winter sun is welcome', 'In winter the sun heats the room for free. So brightness alone is the wrong reason.', 'ldrSun'],
          ],
          ask: ['What kind of answer does bool give?', ['true or false', 'A number with a point', 'A text'], 0, 'Yes or no, nothing else.'],
        },
        {
          hook: 'A smoke detector screams at two in the morning. It was only dust. The next night it screams again. What will you do on the third night?',
          ideas: [['False positive, false negative', 'Alarm without fire, fire without alarm. Both are mistakes. Which one is worse?'], ['Truth table', 'Two yes/no sensors have four cases. Write all four before you code.']],
          high: ['🚗', 'Airbags need two witnesses', 'An airbag opens only if several sensors agree that there is a crash. It must be sure within about 15 thousandths of a second.'],
          asks: [['How many cases do three yes/no sensors have?', 'Eight.'], ['When would you use || for an alarm?', 'If missing a danger is much worse than a false alarm.']],
          mistakes: ['& in place of &&.', 'Sensors that need time to warm up are believed at once.'],
          home: 'Find a situation where two of your senses together tell you more than one alone.',
        },
      ],
      [
        'Voting and patience',
        {
          title: 'Two out of three',
          pieces: [sensor('pir', 'D2'), sensor('irsensor', 'D3'), soundSensor('A0'), leds([['D13', 'red', 'alarm']])],
          code: 'alarm if at least two of three sensors agree',
          how: 'int votes = digitalRead(2) + digitalRead(3) + (analogRead(A0) > 500); digitalWrite(13, votes >= 2);',
          sketch: `void setup() {
  pinMode(2, INPUT);
  pinMode(3, INPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  int votes = digitalRead(2) + digitalRead(3) + (analogRead(A0) > 500);
  digitalWrite(13, votes >= 2);
  delay(50);
}
`,
          typed: ['digitalRead', 'analogRead', '>='],
          world: { kind: 'night' },
          play: [{ room: { sound: 0.9 } }, { room: { motion: true } }, { room: { sound: 0, obstacle: true } }, { room: { obstacle: false } }],
          tests: [['One vote is not enough', 'Press Start. Make only a noise.', ['clap+!motion+!lit']], ['Noise and motion: alarm', 'Now somebody moves too.', ['clap+motion+lit:red']], ['Motion and obstacle: alarm', 'No noise, but something stands there.', ['motion+obstacle+!clap+lit:red']]],
          explore: ['Give the motion sensor two votes.', 'One sensor is broken and always says 1. Does the machine still work?', 'Print the votes with a time stamp.'],
          learn: [
            ['Add up the yeses', 'True is 1, false is 0. So you can count votes with a plus sign.', 'codeVariable'],
            ['Stronger than the weakest', 'With two out of three, one broken sensor can neither start an alarm nor stop one.', 'codeCompare'],
          ],
          ask: ['One of three sensors is broken and always says 0. How many of the others must agree?', ['Both', 'One', 'None'], 0, 'Two votes are still needed.'],
        },
        {
          title: 'The patient alarm',
          pieces: [sensor('irsensor', 'D2', 'sensor at the gate'), leds([['D13', 'yellow', 'somebody?'], ['D12', 'red', 'blocked!']])],
          code: 'red only if something stands there for 2 seconds',
          how: 'unsigned long since = 0; In loop: if (digitalRead(2) == LOW) since = millis(); long time = millis() - since; yellow if time > 0 and the sensor sees something, red if time > 2000.',
          sketch: `unsigned long since = 0;

void setup() {
  pinMode(2, INPUT);
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
}

void loop() {
  int seen = digitalRead(2);
  if (seen == LOW) {
    since = millis();
  }
  unsigned long time = millis() - since;
  digitalWrite(13, seen == HIGH && time <= 2000);
  digitalWrite(12, seen == HIGH && time > 2000);
}
`,
          typed: ['millis', 'if', 'digitalRead'],
          play: [{}, { room: { obstacle: true }, secs: 1 }, { room: { obstacle: false } }, { room: { obstacle: true }, secs: 3 }, { room: { obstacle: false } }],
          tests: [['Somebody walks past: only yellow', 'Press Start. Something in front of the sensor for one second.', ['obstacle+litOnly:yellow', '!obstacle+!lit+@lit:yellow']], ['Something stays: red', 'Leave it there for three seconds.', ['obstacle+litOnly:red']], ['Free again: dark', 'Take it away.', ['!obstacle+!lit+@lit:red']]],
          explore: ['Use it for a fridge door that stays open.', 'Print how long each obstacle stayed.', 'How long should it be for a school gate, for a lift, for a garage?'],
          learn: [
            ['Reset while all is well', 'As long as nobody is there, since is always “now”. The moment somebody comes, it stands still, and time grows.', 'codeMs'],
            ['Time is a sensor too', 'How long something lasts is often more important than that it happens.', 'codeCompare'],
          ],
          ask: ['Why is since set again and again while nobody is there?', ['So that the time starts with the last free moment', 'To save energy', 'It is a mistake'], 0, 'Then time is 0 until somebody comes.'],
        },
        {
          hook: 'Three friends say what film was on yesterday. Two say the same, one something else. Whom do you believe, and why?',
          ideas: [['Redundancy', 'Having more than you need, so that a failure does no harm.'], ['Filter in time', 'Ignore what is too short to matter.']],
          high: ['🚀', 'Computers that vote', 'The Space Shuttle flew with five computers. Four worked out the same steering and compared. If one disagreed, the others voted it out.'],
          asks: [['Why three and not two sensors?', 'If two disagree, you do not know which one is right.'], ['Does voting help if all sensors are of the same bad type?', 'No: they make the same mistake together.']],
          mistakes: ['votes > 2 in place of >= 2.', 'since is set only once in setup.'],
          home: 'Estimate the weight of an object with five people. Is the average better than most single guesses?',
        },
      ],
      [
        'Machines that understand',
        {
          title: 'Car in the rain',
          pieces: [rainSensor('D2'), lightSensor('A0'), servo('D9', 'the wiper'), leds([['D13', 'white', 'headlight']])],
          code: 'rain: wiper and light. Dark: light only',
          how: 'bool raining = digitalRead(2); bool dark = analogRead(A0) < 300; digitalWrite(13, raining || dark); The wiper swings with millis: every 500 ms between 20 and 160 while it rains, else 0.',
          sketch: `#include <Servo.h>
Servo wiper;

unsigned long last = 0;
int angle = 20;

void setup() {
  pinMode(2, INPUT);
  pinMode(13, OUTPUT);
  wiper.attach(9);
}

void loop() {
  bool raining = digitalRead(2);
  bool dark = analogRead(A0) < 300;
  digitalWrite(13, raining || dark);
  if (!raining) {
    wiper.write(0);
  } else if (millis() - last >= 500) {
    last = millis();
    angle = 180 - angle;
    wiper.write(angle);
  }
}
`,
          typed: ['millis', '||', 'Servo.write'],
          play: [{ light: 0.9 }, { light: 0.05 }, { light: 0.9, room: { rain: 0.8 }, secs: 2.5 }, { room: { rain: 0 } }],
          tests: [['Dry day: nothing', 'Press Start.', ['bright+!raining+servo:0+!lit']], ['Night: only the light', 'Make it dark.', ['dark+!raining+servo:0+lit']], ['Rain: wiper and light', 'Bright again, but rain.', ['raining+lit+servo:160', 'raining+lit+servo:20']]],
          explore: ['More rain, faster wiper: what would the sensor have to measure?', 'Let the light stay on for ten seconds after a tunnel.', 'What else could a car decide from rain and light?'],
          learn: [
            ['180 − angle', '20 becomes 160, and 160 becomes 20. The same trick as 1 − lamp.', 'servo'],
            ['Two drivers for one lamp', 'Rain or darkness: each of them is reason enough. This is exactly what || says.', 'orGate'],
          ],
          ask: ['It is bright and it rains. Is the light on?', ['Yes', 'No', 'It blinks'], 0, 'One of the two reasons is enough.'],
        },
        {
          title: 'Plant doctor',
          pieces: [sensor('soil', 'A0'), lightSensor('A1'), sensor('temp', 'A2'), screen],
          code: 'look at three values, name one problem',
          how: `${SCREEN}if (soil < 300) “Too dry”, else if (light < 300) “Too dark”, else if (temperature > 35) “Too hot”, else “I am happy”. lcd.clear() before each new text, delay(500).`,
          sketch: `${LCD}
void setup() {
${LCD_ON}
}

void loop() {
  lcd.clear();
  if (analogRead(A0) < 300) {
    lcd.print("Too dry");
  } else if (analogRead(A1) < 300) {
    lcd.print("Too dark");
  } else if (celsius(A2) > 35) {
    lcd.print("Too hot");
  } else {
    lcd.print("I am happy");
  }
  delay(500);
}

float celsius(int pin) {
  return (analogRead(pin) * 5 / 1023.0 - 0.5) * 100;
}
`,
          typed: ['if', 'else', 'function', 'LCD.print'],
          world: { kind: 'greenhouse' },
          play: [{ light: 0.8, room: { moisture: 0.6, temp: 24 } }, { room: { moisture: 0.1 } }, { light: 0.05, room: { moisture: 0.6 } }, { light: 0.8, room: { moisture: 0.6, temp: 42 } }],
          tests: [['A healthy plant', 'Press Start: moist, bright, 24 degrees.', ['lcdWord:happy']], ['Thirst', 'Dry soil.', ['dry+lcdWord:dry']], ['Darkness', 'Water it and take the light away.', ['dark+lcdWord:dark']], ['Heat', 'Light on, 42 degrees.', ['hot+lcdWord:hot']]],
          explore: ['It is dry AND hot: what does the screen say? Is this good?', 'Count the problems and show the number.', 'Ask a gardener for the real limits of one plant.'],
          learn: [
            ['Diagnosis', 'A doctor asks in a fixed order, the most dangerous thing first. So does our program.', 'codeIf'],
            ['Rules from experts', 'Programs that store the rules of experts are called expert systems. They helped doctors long before today’s AI.', 'smartHome'],
          ],
          ask: ['Which problem is shown if the soil is dry and it is dark?', ['Too dry', 'Too dark', 'Both'], 0, 'The first true question wins.'],
        },
        {
          hook: 'Your plant hangs its leaves. Too much water? Too little? Too hot? What would you check first, and why?',
          ideas: [['Order of questions', 'In an else-if chain the order is the importance.'], ['Sensor fusion', 'Joining several sensors to one picture of the world. Phones, drones and cars do this all the time.']],
          high: ['🤖', 'A car that sees without eyes', 'Self-driving cars join cameras, radar, sound and lasers. Fog blinds one of them, but not all.'],
          asks: [['How would you show several problems?', 'One after the other, or with one lamp for each.'], ['Why is the order dry, dark, hot here?', 'Discuss: what kills a plant fastest?']],
          mistakes: ['Several ifs without else: the last text wins.', 'lcd.clear() in every quick round: it flickers.'],
          home: 'Write a decision tree: “My phone does not charge”. Which questions, in which order?',
        },
      ],
      [
        'Bug hunt and a dashboard',
        {
          title: '🐞 Brackets save the night',
          pieces: [buttons([['D3', 'alarm armed']]), doorSensor('D2'), sensor('pir', 'D4'), leds([['D13', 'red', 'alarm']])],
          code: 'alarm only if armed AND (door open OR motion)',
          how: '&& is worked out before ||. Without brackets motion alone is enough. Write: armed && (door || motion).',
          sketch: `void setup() {
  pinMode(3, INPUT_PULLUP);
  pinMode(2, INPUT);
  pinMode(4, INPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  bool armed = digitalRead(3) == LOW;
  bool door = digitalRead(2);
  bool motion = digitalRead(4);
  digitalWrite(13, armed && (door || motion));
}
`,
          start: `// 🐞 The alarm is not armed, but the cat walks by and it goes off!
void setup() {
  pinMode(3, INPUT_PULLUP);
  pinMode(2, INPUT);
  pinMode(4, INPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  bool armed = digitalRead(3) == LOW;
  bool door = digitalRead(2);
  bool motion = digitalRead(4);
  digitalWrite(13, armed && door || motion);
}
`,
          typed: ['&&', '||', 'digitalRead'],
          world: { kind: 'night' },
          play: [{}, { room: { motion: true } }, { press: 'D3' }, { room: { motion: false, doorOpen: true } }],
          tests: [['Not armed: the cat may walk', 'Press Start. Motion, but the button is not pressed.', ['motion+!pressed+!lit']], ['Armed and motion: alarm', 'Hold the button.', ['motion+pressed+lit']], ['Armed and door: alarm', 'No motion, but the door opens.', ['doorOpen+!motion+pressed+lit']]],
          explore: ['Write the table with all eight cases.', 'Which cases were wrong before the repair?', '2 + 3 × 4: where do you need brackets to get 20? It is the same idea.'],
          learn: [
            ['Order of operations', 'In maths × comes before +. In logic && comes before ||. Brackets are always allowed and often help.', 'codeCompare'],
            ['Write what you mean', 'Even if you know the rule: brackets show the next reader what you wanted.', 'codeIf'],
          ],
          ask: ['What does a || b && c mean?', ['a || (b && c)', '(a || b) && c', 'It is not allowed'], 0, '&& is worked out first.'],
        },
        {
          title: 'Project: dashboard of a car',
          pieces: [distance('D6', 'D7'), lightSensor('A0'), sensor('temp', 'A1'), leds([['D13', 'white', 'headlight'], ['D12', 'red', 'brake!']]), buzzer('D8'), screen],
          code: 'distance, light and engine heat in one program',
          how: `${SCREEN}One function for each job: void lights(), void brake(), void engine(). Dark → headlight. Nearer than 20 cm → red and tone(8, 1200). Line 1: “Dist” and the cm. Line 2: “Hot ” above 40 degrees, else “OK  ”.`,
          sketch: `${LCD}
void setup() {
  pinMode(6, OUTPUT);
  pinMode(7, INPUT);
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
${LCD_ON}
}

void loop() {
  lights();
  brake();
  engine();
  delay(100);
}

void lights() {
  digitalWrite(13, analogRead(A0) < 300);
}

void brake() {
  long cm = readDistanceCm(6, 7);
  lcd.setCursor(0, 0);
  lcd.print("Dist ");
  lcd.print(cm);
  lcd.print("   ");
  if (cm < 20) {
    digitalWrite(12, HIGH);
    tone(8, 1200);
  } else {
    digitalWrite(12, LOW);
    noTone(8);
  }
}

void engine() {
  float t = (analogRead(A1) * 5 / 1023.0 - 0.5) * 100;
  lcd.setCursor(0, 1);
  if (t > 40) {
    lcd.print("Hot ");
  } else {
    lcd.print("OK  ");
  }
}

long readDistanceCm(int trig, int echo) {
  digitalWrite(trig, LOW);
  delayMicroseconds(2);
  digitalWrite(trig, HIGH);
  delayMicroseconds(10);
  digitalWrite(trig, LOW);
  return pulseIn(echo, HIGH, 30000) / 58;
}
`,
          start: `void setup() {

}

void loop() {

}

// HC-SR04: send a 10 µs ping, then time the echo (sound takes 58 µs per cm, there and back)
long readDistanceCm(int trig, int echo) {
  digitalWrite(trig, LOW);
  delayMicroseconds(2);
  digitalWrite(trig, HIGH);
  delayMicroseconds(10);
  digitalWrite(trig, LOW);
  return pulseIn(echo, HIGH, 30000) / 58;
}
`,
          typed: ['function', 'if', 'LCD.print', 'pulseIn'],
          world: { kind: 'garage' },
          play: [{ light: 0.9, room: { distance: 80 } }, { light: 0.05 }, { light: 0.9, room: { distance: 12 } }, { room: { distance: 80, temp: 50 } }],
          tests: [['A free road by day', 'Press Start.', ['bright+!lit+lcdWord:dist+lcdWord:ok']], ['Night: headlight', 'Make it dark.', ['dark+lit:white']], ['Brake!', 'Something at 12 cm.', ['close+lit:red+tone:1200']], ['Engine too hot', 'Free road, 50 degrees.', ['hot+lcdWord:hot+!sound']]],
          explore: ['A fourth function of your own: belt, door, speed.', 'Sort the three jobs: which must run most often?', 'Draw the dashboard of a car in 2050.'],
          learn: [
            ['loop is the table of contents', 'lights, brake, engine: three lines tell the whole story. The details are below.', 'codeAnatomy'],
            ['A driver has little time', 'A good dashboard is silent while all is well, and very clear when something is wrong.', 'lcd'],
          ],
          ask: ['Why is loop so short here?', ['Each job has its own function', 'The program does little', 'The memory is full'], 0, 'loop only says what is done, not how.'],
        },
        {
          hook: 'Sit in a car and count the sensors you can find. Ten? Twenty? A new car has more than a hundred. Who reads them all?',
          ideas: [['Logic on paper', 'Write the sentence in words, mark AND and OR, set brackets, then code.'], ['Divide a project', 'Three functions, three groups, one program. Agree on pins and names first.']],
          high: ['🛣️', 'Cars that brake for you', 'Emergency braking with radar and cameras avoids a large part of rear-end crashes. In many countries every new car must have it.'],
          asks: [['!(a || b) is the same as …?', '!a && !b. Check it with a table.'], ['How can three groups write one program?', 'Each writes one function and tests it alone.']],
          mistakes: ['Two functions write to the same line of the screen.', 'One function has a long delay and slows down the brake.'],
          home: 'Ask a driver: which warning lights do you know, and what do you do then?',
        },
      ],
    ],
  },
  {
    title: 'Security systems',
    emoji: '🔐',
    weeks: [
      [
        'Armed and ready',
        {
          title: 'An alarm that remembers',
          pieces: [sensor('pir', 'D4'), buttons([['D2', 'reset']]), leds([['D13', 'red', 'alarm']]), buzzer('D8')],
          code: 'one movement starts it, only the button stops it',
          how: 'int alarm = 0; if (digitalRead(4) == HIGH) alarm = 1; if (digitalRead(2) == LOW) alarm = 0; Then show it: digitalWrite(13, alarm) and tone or noTone.',
          sketch: `int alarm = 0;

void setup() {
  pinMode(4, INPUT);
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
}

void loop() {
  if (digitalRead(4) == HIGH) {
    alarm = 1;
  }
  if (digitalRead(2) == LOW) {
    alarm = 0;
  }
  digitalWrite(13, alarm);
  if (alarm == 1) {
    tone(8, 1000);
  } else {
    noTone(8);
  }
  delay(20);
}
`,
          typed: ['if', 'digitalRead', 'tone'],
          world: { kind: 'night' },
          play: [{}, { room: { motion: true }, secs: 0.6 }, { room: { motion: false } }, { press: 'D2', secs: 0.3 }, { press: null }],
          tests: [['Quiet at night', 'Press Start.', ['!motion+!lit+!sound']], ['The thief is gone, but the alarm stays', 'Motion for a moment, then nothing.', ['!motion+lit+sound']], ['Only the button ends it', 'Press reset.', ['!lit+!sound+@sound']]],
          explore: ['Stop the siren after a minute, but leave the light on. Why?', 'Count the alarms of a night.', 'What if the thief presses reset? Improve it.'],
          learn: [
            ['A latch', 'A variable that is switched on by one event and off by another one. Electronics people call it a flip-flop.', 'codeVariable'],
            ['Show the state', 'First decide (alarm = 0 or 1), then show it. Keep the two apart and your program stays clear.', 'codeIf'],
          ],
          ask: ['Why not simply use digitalWrite(13, digitalRead(4))?', ['The alarm would stop as soon as the thief stands still', 'It is too long', 'Pin 4 is too weak'], 0, 'It would remember nothing.'],
        },
        {
          title: 'Time to leave the house',
          pieces: [buttons([['D2', 'arm']]), doorSensor('D3'), leds([['D13', 'yellow', 'hurry'], ['D12', 'red', 'armed']]), buzzer('D8')],
          code: '4 seconds to go out, then the door is guarded',
          how: 'States: 0 off, 1 leaving, 2 armed, 3 alarm. Button in 0 → 1, since = millis(). State 1 after 4000 ms → 2. State 2 and door open → 3 (siren). Button in 2 or 3 → 0 (delay(300)).',
          sketch: `int state = 0;
unsigned long since = 0;

void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(3, INPUT);
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
}

void loop() {
  if (digitalRead(2) == LOW) {
    if (state == 0) {
      state = 1;
      since = millis();
    } else {
      state = 0;
    }
    delay(300);
  }
  if (state == 1 && millis() - since > 4000) {
    state = 2;
  }
  if (state == 2 && digitalRead(3) == HIGH) {
    state = 3;
  }
  digitalWrite(13, state == 1);
  digitalWrite(12, state >= 2);
  if (state == 3) {
    tone(8, 1500);
  } else {
    noTone(8);
  }
}
`,
          typed: ['millis', 'if', '&&', 'digitalRead'],
          world: { kind: 'door' },
          play: [{}, { press: 'D2', secs: 0.2 }, { press: null, secs: 0.5 }, { room: { doorOpen: true }, secs: 1 }, { room: { doorOpen: false }, secs: 3.5 }, { room: { doorOpen: true } }, { press: 'D2', secs: 0.2 }, { press: null }],
          tests: [['You may go out', 'Press Start, press the button and open the door at once.', ['doorOpen+litOnly:yellow+!sound']], ['Armed', 'Close the door and wait for red.', ['!doorOpen+litOnly:red+!sound']], ['Burglar!', 'Open the door now.', ['doorOpen+lit:red+tone:1500']], ['Off', 'Press the button.', ['!lit+!sound+@sound']]],
          explore: ['You also need time when you come home: a state “entering”.', 'Beep once a second while you leave.', 'Draw all states with arrows. Is there a way to get stuck?'],
          learn: [
            ['Four states, one number', 'Everything the alarm knows is in state and since. With the drawing you can check each arrow.', 'codeIf'],
            ['People are slow', 'A machine must fit to people: we need time to close the door. Good design begins with a watch and a real person.', 'codeMs'],
          ],
          ask: ['The door opens in state 1. What happens?', ['Nothing, you are just leaving', 'Alarm', 'It switches off'], 0, 'The door is only guarded in state 2.'],
        },
        {
          hook: 'An alarm system is perfect: it finds everybody. Even you, every morning, when you want to go to school. Who still uses it after a week?',
          ideas: [['States again', 'Off, leaving, armed, alarm. Draw first, then code.'], ['Security and comfort', 'If something is annoying, people switch it off. Then it protects nobody.']],
          high: ['🏰', 'Two thousand years of alarms', 'Geese warned ancient Rome at night, and in Japan some castle floors were built to sing like birds when somebody walked on them.'],
          asks: [['Why does the alarm in state 3 not end when the door is closed?', 'A thief would just close it.'], ['Where in the program is the state changed, and where is it shown?', 'First part: changes. Last part: outputs. Never mixed.']],
          mistakes: ['One press jumps through several states: the pause is missing.', 'The outputs are set in several places and fight each other.'],
          home: 'Draw the states of a door that closes by itself in a shop.',
        },
      ],
      [
        'Codes and cards',
        {
          title: 'Three tries, then wait',
          pieces: [keypad, leds([['D13', 'green', 'open'], ['D12', 'red', 'wrong'], ['D11', 'yellow', 'locked out']])],
          code: 'three wrong codes lock it for 5 seconds',
          how: '#include "KidsKeypad.h", KidsKeypad keypad; keypad.begin(); in setup. A new code: code != 0 and before == 0. 7531 → green 2 s, wrong = 0. Else red 500 ms, wrong + 1. If wrong == 3: yellow on, delay(5000), off, wrong = 0.',
          sketch: `#include "KidsKeypad.h"
KidsKeypad keypad;

int wrong = 0;
int before = 0;

void setup() {
  keypad.begin();
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
  pinMode(11, OUTPUT);
}

void loop() {
  int code = keypad.code();
  if (code != 0 && before == 0) {
    if (code == 7531) {
      wrong = 0;
      show(13, 2000);
    } else {
      wrong = wrong + 1;
      show(12, 500);
    }
  }
  before = code;
  if (wrong == 3) {
    show(11, 5000);
    wrong = 0;
  }
  delay(20);
}

void show(int pin, int ms) {
  digitalWrite(pin, HIGH);
  delay(ms);
  digitalWrite(pin, LOW);
}
`,
          typed: ['Keypad.code', 'if', '&&', 'function'],
          world: { kind: 'door' },
          play: [{}, ...[1111, 2222, 3333].flatMap((c) => [{ room: { keypadCode: c }, secs: 0.4 }, { room: { keypadCode: 0 }, secs: 1 }]), { secs: 5 }, { room: { keypadCode: 7531 }, secs: 0.4 }, { room: { keypadCode: 0 }, secs: 2.5 }],
          tests: [['Wrong: red', 'Press Start and type a wrong code.', ['litOnly:red']], ['Third time: locked out', 'Type three wrong codes.', ['litOnly:yellow']], ['7531 opens', 'Wait until yellow is off, then type 7531.', ['litOnly:green']]],
          explore: ['Double the waiting time after each lock-out.', 'How long does it take to try all 10,000 codes now?', 'Let the owner change the code with a button.'],
          learn: [
            ['Waiting stops guessing', 'Three tries per five seconds: all 10,000 codes need more than four and a half hours. With a minute it would be more than two days.', 'codeMs'],
            ['!= means “not equal”', 'code != 0: something was typed.', 'codeCompare'],
          ],
          ask: ['Why does a phone wait longer and longer after wrong codes?', ['To make guessing hopeless', 'It is tired', 'To save the battery'], 0, 'Every try costs a thief more time.'],
        },
        {
          title: 'Card and code',
          pieces: [cardReader, buttons([['D2', 'secret button']]), leds([['D13', 'green', 'open'], ['D12', 'yellow', 'card is fine']]), buzzer('D8')],
          code: 'card 1 first, then within 4 seconds the secret button',
          how: '#include "KidsCardReader.h", KidsCardReader reader; reader.begin(); in setup. Card 1 → cardTime = millis(), ok = 1. If ok and more than 4000 ms passed: ok = 0, low beep. If ok and pressed: green for 2 s, ok = 0.',
          sketch: `#include "KidsCardReader.h"
KidsCardReader reader;

int ok = 0;
unsigned long cardTime = 0;

void setup() {
  reader.begin();
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
}

void loop() {
  if (reader.cardNumber() == 1) {
    ok = 1;
    cardTime = millis();
  }
  if (ok == 1 && digitalRead(2) == LOW) {
    ok = 0;
    digitalWrite(12, LOW);
    digitalWrite(13, HIGH);
    delay(2000);
    digitalWrite(13, LOW);
  }
  if (ok == 1 && millis() - cardTime > 4000) {
    ok = 0;
    tone(8, 200, 500);
  }
  digitalWrite(12, ok);
}
`,
          typed: ['Card.cardNumber', 'millis', 'if', '&&'],
          world: { kind: 'gate' },
          play: [{ press: 'D2' }, { press: null }, { room: { card: 1 }, secs: 0.5 }, { room: { card: 0 }, secs: 5 }, { room: { card: 1 }, secs: 0.5 }, { room: { card: 0 }, secs: 0.5 }, { press: 'D2', secs: 0.5 }, { press: null, secs: 2.5 }],
          tests: [['The button alone does nothing', 'Press Start and press the button.', ['pressed+!lit']], ['Card, but too slow', 'Hold card 1 to the reader, then wait.', ['litOnly:yellow', 'tone:200+!lit']], ['Card and button: open', 'Card 1, then the button quickly.', ['litOnly:green']]],
          explore: ['Use the keypad in place of the button.', 'Log every attempt with the time.', 'Which two things would you choose for the school safe?'],
          learn: [
            ['Two factors', 'Something you have (card) and something you know (button or code). A thief needs both.', 'magWave'],
            ['Permission with an end', 'The card opens a small window of time. After four seconds it is closed again.', 'codeMs'],
          ],
          ask: ['What is “two-factor” security?', ['Two different kinds of proof', 'Typing the code twice', 'Two cards'], 0, 'Something you know AND something you have.'],
        },
        {
          hook: 'Your friend knows your phone code. Your sister has your card. Who can get into a room that needs both?',
          ideas: [['Attack your own system', 'Let the class play thief. What would you try first? Professionals are paid for this.'], ['Cost for the attacker', 'No lock is perfect. It must only cost the thief more than the treasure is worth.']],
          high: ['🔑', 'The most used password', 'Year after year the lists of stolen passwords show the same winner: 123456. Programs try such lists first, in less than a second.'],
          asks: [['How many tries in a minute with our lock?', 'At most about 30: three tries cost about six seconds.'], ['Why does the program ask before == 0?', 'So that one typed code counts only once.']],
          mistakes: ['wrong is not set back after the right code.', 'The word code is compared as text. It is a number.'],
          home: 'Switch on two-step login for one account together with an adult.',
        },
      ],
      [
        'Who did it?',
        {
          title: 'The logbook of events',
          pieces: [doorSensor('D2'), sensor('pir', 'D4')],
          code: 'report(event) writes time and event number',
          how: 'void report(int event) { print millis() / 1000, then " s: event ", then println(event); } Event 1: the door opens, event 2: motion begins. Report only the change (now 1, before 0).',
          sketch: `int doorBefore = 0;
int motionBefore = 0;

void setup() {
  pinMode(2, INPUT);
  pinMode(4, INPUT);
  Serial.begin(9600);
}

void loop() {
  int door = digitalRead(2);
  int motion = digitalRead(4);
  if (door == 1 && doorBefore == 0) {
    report(1);
  }
  if (motion == 1 && motionBefore == 0) {
    report(2);
  }
  doorBefore = door;
  motionBefore = motion;
  delay(50);
}

void report(int event) {
  Serial.print(millis() / 1000);
  Serial.print(" s: event ");
  Serial.println(event);
}
`,
          typed: ['function', 'millis', 'Serial.println', '&&'],
          play: [{ secs: 2 }, { room: { doorOpen: true } }, { room: { motion: true } }, { room: { motion: false } }],
          tests: [['Nothing happens, nothing is written', 'Press Start and wait.', ['!doorOpen+!serialPrinted']], ['The door opens: event 1', 'Open the door.', ['doorOpen+saidWord:event+said:1']], ['Somebody moves: event 2', 'Now motion.', ['motion+saidWord:event+said:2']]],
          explore: ['Event 3: the door closes.', 'From the log: how long was the thief inside?', 'Print hours, minutes and seconds.'],
          learn: [
            ['Numbers for events', 'A short number is quick to write and easy to count. A list on paper says what each number means.', 'codeSerial'],
            ['The order tells the story', 'Motion before the door opened? Then somebody was already inside!', 'serial'],
          ],
          ask: ['The log says: 12 s: event 2, 15 s: event 1. What happened?', ['Somebody was inside and then opened the door', 'Somebody came in', 'Nothing'], 0, 'Motion came first.'],
        },
        {
          title: 'The clever safe',
          pieces: [lightSensor('A0'), sensor('tilt', 'D2', 'sensor on the safe'), leds([['D13', 'red', 'opened'], ['D12', 'yellow', 'moved']]), buzzer('D8')],
          code: 'inside it is dark. Light means: somebody opened it!',
          how: 'opened = analogRead(A0) > 200; moved = digitalRead(2); Both stay 1 once they have happened (if … opened = 1). LEDs show them. Siren tone(8, 1800) if opened, tone(8, 600) if only moved.',
          sketch: `int opened = 0;
int moved = 0;

void setup() {
  pinMode(2, INPUT);
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
}

void loop() {
  if (analogRead(A0) > 200) {
    opened = 1;
  }
  if (digitalRead(2) == HIGH) {
    moved = 1;
  }
  digitalWrite(13, opened);
  digitalWrite(12, moved);
  if (opened == 1) {
    tone(8, 1800);
  } else if (moved == 1) {
    tone(8, 600);
  } else {
    noTone(8);
  }
  delay(20);
}
`,
          typed: ['analogRead', 'digitalRead', 'if', 'tone'],
          play: [{ light: 0.02 }, { room: { tilted: true }, secs: 0.6 }, { room: { tilted: false } }, { light: 0.9, secs: 0.6 }, { light: 0.02 }],
          tests: [['Closed and dark: quiet', 'Make it dark first (the safe is closed), then press Start.', ['dark+!lit+!sound']], ['Moved: yellow, and it stays', 'Tilt the safe and put it back.', ['!tilted+litOnly:yellow+tone:600']], ['Opened: red, and it stays', 'Light falls in. Close it again.', ['dark+lit:red+tone:1800']]],
          explore: ['A thief with a red lamp in a dark room? Think of a third sensor.', 'Reset only with a code.', 'Use the idea for your lunch box!'],
          learn: [
            ['Darkness as a lock', 'Nobody expects that light is the traitor. Good security uses simple physics.', 'ldrSun'],
            ['Proof that stays', 'Even if the thief closes the safe again, the red light tells you in the morning.', 'codeVariable'],
          ],
          ask: ['Why is a light sensor inside a closed safe useful?', ['It gets light only when somebody opens it', 'It lights the money', 'It measures heat'], 0, 'Inside it is always dark.'],
        },
        {
          hook: 'A cake is missing. The door was opened at 14:02, the light went on at 14:01. Who was it: somebody from outside or somebody from inside?',
          ideas: [['Evidence', 'Data that is written down at once is more reliable than memory.'], ['Privacy', 'A log also records honest people. How long may it be kept, and who may read it?']],
          high: ['🕵️', 'Dust on a hard disk', 'Investigators can often read logs and even deleted files on computers. Many crimes are solved today with time stamps.'],
          asks: [['Why are changes better than states in a log?', 'Otherwise you get thousands of equal lines.'], ['How could you fool the clever safe?', 'Let them plan, then improve it together.']],
          mistakes: ['The log is printed in every round.', 'The safe is started in bright light: alarm at once.'],
          home: 'Keep a log of your fridge door for one evening: time, who, why. What do you notice?',
        },
      ],
      [
        'Bug hunt and my alarm system',
        {
          title: '🐞 The alarm that forgives too fast',
          pieces: [sensor('pir', 'D4'), buttons([['D2', 'reset']]), leds([['D13', 'red', 'alarm']])],
          code: 'the alarm must stay on until reset',
          how: 'The else branch switches the alarm off as soon as nothing moves. Remove the else: only the button may set alarm = 0.',
          sketch: `int alarm = 0;

void setup() {
  pinMode(4, INPUT);
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
}

void loop() {
  if (digitalRead(4) == HIGH) {
    alarm = 1;
  }
  if (digitalRead(2) == LOW) {
    alarm = 0;
  }
  digitalWrite(13, alarm);
  delay(20);
}
`,
          start: `// 🐞 The thief stands still, and the alarm stops. Very practical for the thief!
int alarm = 0;

void setup() {
  pinMode(4, INPUT);
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
}

void loop() {
  if (digitalRead(4) == HIGH) {
    alarm = 1;
  } else {
    alarm = 0;
  }
  if (digitalRead(2) == LOW) {
    alarm = 0;
  }
  digitalWrite(13, alarm);
  delay(20);
}
`,
          typed: ['if', 'digitalRead'],
          world: { kind: 'night' },
          play: [{}, { room: { motion: true }, secs: 0.6 }, { room: { motion: false } }, { press: 'D2', secs: 0.4 }, { press: null }],
          tests: [['It stays on when nothing moves', 'Press Start. Motion, then stillness.', ['!motion+!pressed+lit:red']], ['Reset ends it', 'Press the button.', ['!lit+@lit']]],
          explore: ['Not every if needs an else. Find one in an old program that is too much.', 'What should happen if somebody moves while reset is pressed?', 'Turn the alarm off automatically after ten minutes.'],
          learn: [
            ['A missing else can be right', 'Two ifs without else: one sets, one clears. In between the value stays.', 'codeIf'],
            ['Test the moment after', 'While somebody moves, both programs look the same. The bug shows only afterwards.', 'codeStepBlink'],
          ],
          ask: ['When do you need to test this alarm?', ['During the motion and after it', 'Only during the motion', 'Only at night'], 0, 'The bug hides in the time after.'],
        },
        {
          title: 'Project: my alarm system',
          pieces: [keypad, doorSensor('D3'), leds([['D13', 'green', 'off'], ['D12', 'red', 'armed']]), buzzer('D8'), screen],
          code: 'the code 1234 arms it and switches it off',
          how: `${SCREEN}Keypad: #include "KidsKeypad.h", KidsKeypad keypad; keypad.begin(); A new code 1234 → if state == 0 then 1, else 0. State 1 and door open → 2 (alarm). Show “Off”, “Armed”, “ALARM” when the state changes. Green in 0, red in 1 and 2, siren in 2.`,
          sketch: `${LCD}#include "KidsKeypad.h"
KidsKeypad keypad;

int state = 0;
int before = 0;

void setup() {
  keypad.begin();
  pinMode(3, INPUT);
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
${LCD_ON}
  go(0);
}

void loop() {
  int code = keypad.code();
  if (code == 1234 && before == 0) {
    if (state == 0) {
      go(1);
    } else {
      go(0);
    }
  }
  before = code;
  if (state == 1 && digitalRead(3) == HIGH) {
    go(2);
  }
  delay(20);
}

// change the state and show it
void go(int next) {
  state = next;
  digitalWrite(13, state == 0);
  digitalWrite(12, state > 0);
  lcd.clear();
  if (state == 0) {
    lcd.print("Off");
    noTone(8);
  } else if (state == 1) {
    lcd.print("Armed");
  } else {
    lcd.print("ALARM");
    tone(8, 1500);
  }
}
`,
          typed: ['Keypad.code', 'function', 'if', 'LCD.print'],
          world: { kind: 'door' },
          play: [{ room: { doorOpen: true } }, { room: { doorOpen: false } }, { room: { keypadCode: 1234 }, secs: 0.5 }, { room: { keypadCode: 0 } }, { room: { doorOpen: true } }, { room: { doorOpen: false } }, { room: { keypadCode: 1234 }, secs: 0.5 }, { room: { keypadCode: 0 } }],
          tests: [['Off: the door may open', 'Press Start and open the door.', ['doorOpen+lcdWord:off+litOnly:green']], ['1234 arms it', 'Close the door and type 1234.', ['lcdWord:armed+litOnly:red+!sound']], ['Alarm, even if the door closes again', 'Open the door and close it.', ['!doorOpen+lcdWord:alarm+tone:1500']], ['1234 switches it off', 'Type the code again.', ['lcdWord:off+!sound+@sound']]],
          explore: ['Add time to leave, three tries, a motion sensor: which helps most?', 'Present your system to a “customer”. What do they ask?', 'Let another group try to break it.'],
          learn: [
            ['go() does everything that belongs together', 'State, lamps, text and siren change in one place. So they can never disagree.', 'loopFlow'],
            ['Your first product', 'Sensors, states, a display, a code: real alarm systems have exactly these parts.', 'smartHome'],
          ],
          ask: ['What is the advantage of one function go(next)?', ['All outputs always fit to the state', 'It is faster', 'It needs no pins'], 0, 'There is only one place where a mistake could be.'],
        },
        {
          hook: 'Today half of you are engineers and half are thieves. In 20 minutes we change sides. Who wins?',
          ideas: [['Requirements first', 'Write five sentences: “The system must …”. Test exactly these sentences at the end.'], ['Red team', 'People who attack a system in order to make it better. They are the good ones.']],
          high: ['🏦', 'Hackers with a contract', 'Many companies pay rewards to people who find a security hole and report it honestly. Some young people earn their living with it.'],
          asks: [['What does your system do after a power cut?', 'It starts in state 0: off! Is this good? How do real ones solve it? (With a battery.)'], ['Which sensor is easiest to fool?', 'Try it out.']],
          mistakes: ['The state changes, but one lamp is forgotten.', 'The code stays on the keypad and counts twice.'],
          home: 'Write the manual of your alarm system: one page, with a drawing, for your grandparents.',
        },
      ],
    ],
  },
]
