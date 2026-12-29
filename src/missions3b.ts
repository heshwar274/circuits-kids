import type { Mission, Status } from './missions'
import { boardOnly, buttonCircuit, ledCircuit } from './missions3'

// Chapter 3 practicals, keywords 5–8: digitalRead, if / else, for and Serial.
// 🐞 fix-the-bug missions start with the circuit already built: only the code needs fixing.

const now = (s: Status, ...f: string[]) => f.every((x) => s.facts.includes(x))
const ever = (s: Status, ...f: string[]) => f.every((x) => s.flags.includes(x))
const blinks = (s: Status) => s.flags.filter((x) => x.startsWith('blink:')).length

export const MISSIONS3B: Mission[] = [
  // ======================= keyword 5: digitalRead =======================
  {
    id: 'code-upside',
    title: 'The upside-down lamp',
    parts: ['arduino', 'breadboard', 'button', 'led', 'resistor'],
    requireResistor: true,
    code: `// The upside-down lamp: copy the button onto the LED.
`,
    explore: [
      'Use 👣 Step mode and read the yellow note. What does digitalRead(2) say while you press the button?',
      'Can you guess how to make it the right way round? (The next lesson shows you!)',
      'Move the button wire to pin 3. Which numbers in your code must change?',
    ],
    steps: [
      {
        label: 'Wire pin 13 → resistor → LED → GND',
        hint: 'Push the resistor and the LED into the breadboard, so the long leg shares a number with the resistor. Then 2 wires: pin 13 to the resistor, and the LED’s short leg to GND.',
        check: (s) => now(s, 'ledWired', 'plugged:led', 'plugged:resistor'),
      },
      {
        label: 'Wire a button from pin 2 to GND',
        hint: 'Add the button. Wire one side to pin 2 and the other side to GND.',
        check: (s) => now(s, 'buttonToPin'),
      },
      {
        label: 'Type void setup() { } and void loop() { }',
        type: ['void setup() {', 'void loop() {'],
        hint: 'Every sketch needs its two parts. Type  void setup() {  and press Enter (the } comes by itself). Then click under the } and type  void loop() {  and Enter.',
        check: (s) => now(s, 'typedSetup', 'typedLoop'),
      },
      {
        label: 'In setup: pinMode(2, INPUT_PULLUP);',
        type: 'pinMode(2, INPUT_PULLUP);',
        hint: 'Inside the { } of setup(), type:  pinMode(2, INPUT_PULLUP);  Pin 2 listens, and the pull-up keeps it HIGH.',
        check: (s) => now(s, 'typedPullup'),
      },
      {
        label: 'Next line: pinMode(13, OUTPUT);',
        type: 'pinMode(13, OUTPUT);',
        hint: 'Under it, still inside setup(), type:  pinMode(13, OUTPUT);',
        check: (s) => now(s, 'typedPullup', 'typedPinModes2'),
      },
      {
        label: 'In loop: digitalWrite(13, digitalRead(2));',
        type: 'digitalWrite(13, digitalRead(2));',
        hint: 'Inside loop(), type:  digitalWrite(13, digitalRead(2));  It copies what pin 2 reads onto pin 13. Count the brackets: two ( and two ).',
        check: (s) => now(s, 'typedLoop:digitalRead', 'typedLoop:digitalWrite'),
      },
      {
        label: 'Start: is the lamp on?',
        hint: 'Press ▶ Start and DON’T touch the button. Is the LED on or off?',
        check: (s) => ever(s, 'upOn'),
      },
      {
        label: 'Now hold the button',
        hint: 'Press and hold the button on the board. What happens to the LED?',
        check: (s) => ever(s, 'upOn', 'upOff'),
      },
    ],
    watch: {
      upOn: (s) => now(s, 'codeRunning', 'kw:digitalRead', 'lit') && !now(s, 'pressed'),
      upOff: (s) => ever(s, 'upOn') && now(s, 'codeRunning', 'kw:digitalRead', 'pressed') && !now(s, 'lit'),
    },
    lesson: {
      title: 'Pressed = LOW',
      slides: [
        {
          title: 'It’s upside down!',
          text: 'Not pressed, pin 2 is HIGH, so the LED is ON. Pressed, pin 2 is LOW, so the LED goes OFF. The board copied pin 2 exactly. To turn it the right way round, the board needs to make a choice. That is the next keyword: if!',
          scene: 'codeListen',
        },
      ],
    },
  },
  {
    id: 'bug-ghost',
    title: '🐞 Fix the bug: the ghost button',
    parts: ['arduino', 'button', 'led', 'resistor'],
    requireResistor: true,
    circuit: buttonCircuit,
    code: `// 🐞 Nobody touches the button, but the lamp flickers like a ghost is pressing it! Why?
// The circuit is already built. Only the code needs fixing.

void setup() {
  pinMode(2, INPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, digitalRead(2));
}
`,
    explore: [
      'Put the bug back and hold the button. Does the light still flicker while you press?',
      'Try 👣 Step mode with the bug: read the yellow note for digitalRead.',
    ],
    steps: [
      {
        label: 'Press Start and watch the lamp',
        hint: 'Press ▶ Start and don’t touch anything. Is the lamp steady?',
        check: (s) => ever(s, 'sawGhost') || ever(s, 'fixedGhost'),
      },
      {
        label: 'Fix it and ▶ Run on screen: steady ON',
        hint: 'Pin 2 is “floating”: nothing holds it HIGH. Which pin job has a built-in pull-up spring? Change one word, then press ▶ Run on screen.',
        check: (s) => ever(s, 'fixedGhost'),
      },
      {
        label: 'Hold the button: OFF',
        hint: 'Now hold the button. The lamp should go off, with no flicker.',
        check: (s) => ever(s, 'fixedGhost', 'ghostPressed'),
      },
    ],
    watch: {
      sawGhost: (s) => now(s, 'codeRunning', 'floatingPin'),
      fixedGhost: (s) => now(s, 'codeRunning', 'typedPullup', 'lit') && !now(s, 'floatingPin') && !now(s, 'pressed'),
      ghostPressed: (s) => ever(s, 'fixedGhost') && now(s, 'codeRunning', 'typedPullup', 'pressed') && !now(s, 'lit') && !now(s, 'floatingPin'),
    },
    lesson: {
      title: 'Ghost busted!',
      slides: [
        {
          title: 'A floating pin',
          text: 'With plain INPUT, pin 2 was joined to nothing until you pressed the button, so it picked up noise and read HIGH and LOW at random. INPUT_PULLUP switched on the pull-up spring inside the board, and now pin 2 is steady.',
          scene: 'codeFloat',
        },
      ],
    },
  },

  // ======================= keyword 6: if / else =======================
  {
    id: 'code-button',
    title: 'Button lamp in code',
    parts: ['arduino', 'breadboard', 'button', 'led', 'resistor'],
    requireResistor: true,
    code: `// Button lamp: press = light ON, let go = light OFF.
`,
    explore: [
      'Swap HIGH and LOW inside the { }. What happens now?',
      'Make the LED blink while the button is held: add delays inside the if part.',
      'Write != HIGH in place of == LOW. Does the code still work?',
    ],
    steps: [
      {
        label: 'Wire the LED (pin 13) and the button (pin 2 → GND)',
        hint: 'Push the resistor, the LED and the button into the breadboard. Then wires: pin 13 to the resistor, the LED’s short leg to GND, and the button from pin 2 to GND.',
        check: (s) => now(s, 'ledWired', 'plugged:led', 'plugged:resistor', 'buttonToPin', 'plugged:button'),
      },
      {
        label: 'Type setup() and loop()',
        type: ['void setup() {', 'void loop() {'],
        hint: 'Type  void setup() {  and Enter (the } comes by itself). Click under the } and type  void loop() {  and Enter.',
        check: (s) => now(s, 'typedSetup', 'typedLoop'),
      },
      {
        label: 'In setup: both pin jobs',
        type: ['pinMode(2, INPUT_PULLUP);', 'pinMode(13, OUTPUT);'],
        hint: 'Inside setup(), type  pinMode(2, INPUT_PULLUP);  and on the next line  pinMode(13, OUTPUT);',
        check: (s) => now(s, 'typedPullup', 'typedPinModes2'),
      },
      {
        label: 'In loop: if (digitalRead(2) == LOW) { }',
        type: 'if (digitalRead(2) == LOW) {',
        hint: 'Inside loop(), type:  if (digitalRead(2) == LOW) {  and press Enter: the } comes by itself. Two equals signs! Pressed = LOW.',
        check: (s) => now(s, 'typedLoop:if', 'typedIsLow', 'typed:digitalRead'),
      },
      {
        label: 'Inside the if: digitalWrite(13, HIGH);',
        type: 'digitalWrite(13, HIGH);',
        hint: 'Click inside the if’s { } and type  digitalWrite(13, HIGH);',
        check: (s) => now(s, 'typedLoop:if', 'typedIsLow', 'typedWrite:HIGH', 'typedOk'),
      },
      {
        label: 'Add else { light OFF }',
        type: ['} else {', 'digitalWrite(13, LOW);'],
        hint: 'Click at the end of the if’s } line and type:  else {  then Enter, and  digitalWrite(13, LOW);',
        check: (s) => now(s, 'typed:else', 'typedWrite:LOW', 'typedOk'),
      },
      {
        label: 'Start: press = ON, let go = OFF',
        hint: 'Press ▶ Start. Hold the button, then let go.',
        check: (s) => ever(s, 'btnOn', 'btnOff'),
      },
    ],
    watch: {
      btnOn: (s) => now(s, 'codeRunning', 'kw:if', 'pressed', 'lit'),
      btnOff: (s) => ever(s, 'btnOn') && now(s, 'codeRunning', 'kw:if') && !now(s, 'pressed') && !now(s, 'lit'),
    },
    lesson: {
      title: 'The board made a choice',
      slides: [
        {
          title: 'Ask, then act',
          text: 'Every time loop() comes round, the board asks: is pin 2 LOW? Yes: light ON. No: light OFF. It asks thousands of times a second, so it reacts instantly.',
          scene: 'codeIf',
        },
      ],
    },
  },
  {
    id: 'code-night',
    title: 'Night light in code',
    parts: ['arduino', 'ldr', 'resistor', 'led'],
    requireResistor: true,
    resistorValues: [330, 10000],
    code: `// Night light: ON in the dark, OFF in the sun.
`,
    explore: [
      'Change 300 to 600. Does the light come on earlier in the evening, or later?',
      'Make it blink in the dark instead of staying on.',
      'After the Serial lesson, print the light number. What is it in full sun?',
    ],
    steps: [
      {
        label: 'Wire the LED to pin 13',
        hint: 'Pin 13 → 330 Ω resistor → LED → GND.',
        check: (s) => now(s, 'ledWired'),
      },
      {
        label: 'Light sensor: 5V → sensor → A0 → 10 kΩ → GND',
        hint: 'The light divider: 5V → light sensor → A0. Then A0 → a 10 kΩ resistor → GND. Tap a resistor to change it to 10 kΩ.',
        check: (s) => now(s, 'ldrToAnalog'),
      },
      {
        label: 'setup() with pinMode(13, OUTPUT);',
        type: ['void setup() {', 'pinMode(13, OUTPUT);', 'void loop() {'],
        hint: 'Type  void setup() {  and Enter (the } comes by itself), then  pinMode(13, OUTPUT);  . Click under the } and type  void loop() {  and Enter.',
        check: (s) => now(s, 'typedSetup', 'typedLoop', 'typedSetup:pinMode'),
      },
      {
        label: 'In loop: int light = analogRead(A0);',
        type: 'int light = analogRead(A0);',
        hint: 'Inside loop(), type:  int light = analogRead(A0);  This puts the light number (0 to 1023) in a box called light.',
        check: (s) => now(s, 'typedLoop:analogRead'),
      },
      {
        label: 'if (light < 300) { ON } else { OFF }',
        type: ['if (light < 300) {', 'digitalWrite(13, HIGH);', '} else {', 'digitalWrite(13, LOW);'],
        hint: 'Type:  if (light < 300) {  and Enter, then  digitalWrite(13, HIGH);  . At the end of the } line type  else {  and Enter, then  digitalWrite(13, LOW);',
        check: (s) => now(s, 'typedLoop:if', 'typed:else', 'typedLessThan', 'typedWrite:HIGH', 'typedWrite:LOW', 'typedOk'),
      },
      {
        label: 'Start: dark = ON, sunny = OFF',
        hint: 'Press ▶ Start. Slide the sun 🌑 to dark: light ON. Then make it sunny ☀️: OFF!',
        check: (s) => ever(s, 'nightOn', 'dayOff'),
      },
    ],
    watch: {
      nightOn: (s) => now(s, 'codeRunning', 'kw:if', 'dark', 'lit'),
      dayOff: (s) => ever(s, 'nightOn') && now(s, 'codeRunning', 'kw:if', 'bright') && !now(s, 'lit'),
    },
    lesson: {
      title: 'Sense, decide, act',
      slides: [
        {
          title: 'A real smart gadget',
          text: 'The light sensor senses, the if decides, the LED acts. Street lights, phone screens and car headlights all use code just like yours!',
          scene: 'smartHome',
        },
      ],
    },
  },
  {
    id: 'bug-equals',
    title: '🐞 Fix the bug: the lamp that never lights',
    parts: ['arduino', 'button', 'led', 'resistor'],
    requireResistor: true,
    circuit: buttonCircuit,
    code: `// 🐞 Press the button: the lamp should light, but it never does! Why?
// The circuit is already built. Only the code needs fixing.
int button = 0;

void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
}

void loop() {
  button = digitalRead(2);
  if (button = LOW) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
}
`,
    explore: [
      'Put the bug back and use 👣 Step mode. Watch the 📦 box called button after the if line!',
      'Read the ⚠️ yellow note under the code: the checker warns about this bug too.',
    ],
    steps: [
      {
        label: 'Start and hold the button',
        hint: 'Press ▶ Start, then hold the button down. Does the lamp light?',
        check: (s) => ever(s, 'sawNever') || ever(s, 'eqOn'),
      },
      {
        label: 'Fix it, ▶ Run on screen: press = ON',
        hint: 'Look at the if line. One = PUTS a value into a box. To ASK “is it equal?” you need two: ==. Fix it, then press ▶ Run on screen and hold the button.',
        check: (s) => ever(s, 'eqOn'),
      },
      {
        label: 'Let go: OFF',
        hint: 'Let go of the button. The lamp should turn off.',
        check: (s) => ever(s, 'eqOn', 'eqOff'),
      },
    ],
    watch: {
      sawNever: (s) => now(s, 'codeRunning', 'kw:if', 'pressed') && !now(s, 'lit'),
      eqOn: (s) => now(s, 'codeRunning', 'typedIsLow', 'pressed', 'lit'),
      eqOff: (s) => ever(s, 'eqOn') && now(s, 'codeRunning', 'typedIsLow') && !now(s, 'pressed') && !now(s, 'lit'),
    },
    lesson: {
      title: '= puts, == asks',
      slides: [
        {
          title: 'A sneaky bug',
          text: 'if (button = LOW) did not ask anything. It PUT LOW (0) into the box, and 0 counts as FALSE, so the else part ran every time. With == the board asks a real question. Even grown-up engineers make this mistake!',
          scene: 'codeCompare',
        },
      ],
    },
  },

  // ======================= keyword 7: for =======================
  {
    id: 'code-countdown',
    title: 'Rocket countdown',
    parts: ['arduino', 'led', 'resistor'],
    requireResistor: true,
    code: `// Rocket countdown: 5 flashes, then the light stays ON for lift-off!
`,
    explore: [
      'Make it a 10-flash countdown. You only need to change ONE number!',
      'Make the flashes get faster: use delay(100 * (5 - i)); inside the loop.',
      'Press ⏹ Stop and ▶ Start again to launch another rocket.',
    ],
    steps: [
      {
        label: 'Wire the LED to pin 13',
        hint: 'Pin 13 → resistor → LED → GND.',
        check: (s) => now(s, 'ledWired'),
      },
      {
        label: 'setup() with pinMode(13, OUTPUT); and an empty loop()',
        type: ['void setup() {', 'pinMode(13, OUTPUT);', 'void loop() {'],
        hint: 'Type  void setup() {  and Enter (the } comes by itself), then  pinMode(13, OUTPUT);  . Click under the } and type  void loop() {  and Enter. This time loop() stays empty!',
        check: (s) => now(s, 'typedSetup', 'typedLoop', 'typedSetup:pinMode'),
      },
      {
        label: 'In setup: for (int i = 0; i < 5; i++) { }',
        type: 'for (int i = 0; i < 5; i++) {',
        hint: 'Under pinMode, still inside setup(), type:  for (int i = 0; i < 5; i++) {  and Enter (the } comes by itself). Two ; inside the ( )!',
        check: (s) => now(s, 'typedSetup:for', 'typedOk'),
      },
      {
        label: 'Inside the for: ON, wait, OFF, wait',
        type: ['digitalWrite(13, HIGH);', 'delay(300);', 'digitalWrite(13, LOW);', 'delay(300);'],
        hint: 'Inside the for’s { }, type four lines:  digitalWrite(13, HIGH);  delay(300);  digitalWrite(13, LOW);  delay(300);',
        check: (s) => now(s, 'typedSetup:for', 'typedWrite:HIGH', 'typedWrite:LOW', 'typedDelay2'),
      },
      {
        label: 'After the for: lift-off light!',
        type: 'digitalWrite(13, HIGH);',
        hint: 'After the for’s }, but before setup’s }, type:  digitalWrite(13, HIGH);  The light stays on: 🚀 lift-off!',
        check: (s) => now(s, 'typedSetup:for', 'typedHigh2', 'typedOk'),
      },
      {
        label: 'Start: 5 flashes, then lift-off!',
        hint: 'Press ▶ Start and count: 1, 2, 3, 4, 5… 🚀',
        check: (s) => ever(s, 'liftOff'),
      },
    ],
    watch: {
      liftOff: (s) => now(s, 'codeRunning', 'kwSetup:for', 'inLoop', 'lit'),
    },
    lesson: {
      title: '3, 2, 1… lift-off!',
      slides: [
        {
          title: 'Counted, then finished',
          text: 'The for loop flashed exactly 5 times, because i went 0, 1, 2, 3, 4. Then the code carried on to the next line: light ON for lift-off. Rocket launches really use countdown code!',
          scene: 'codeFor',
        },
      ],
    },
  },
  {
    id: 'code-sos',
    title: 'SOS in code',
    parts: ['arduino', 'led', 'resistor'],
    requireResistor: true,
    trace: 'start', // the kid knows these lines by now: only the first word is shown
    code: `// SOS: 3 short, 3 long, 3 short flashes, again and again.
`,
    explore: [
      'Blink the first letter of your name in Morse code.',
      'Put a longer pause between the S and the O.',
      'Make a box int shortTime = 200; and use it in both S loops.',
    ],
    steps: [
      {
        label: 'Wire the LED to pin 13',
        hint: 'Pin 13 → resistor → LED → GND.',
        check: (s) => now(s, 'ledWired'),
      },
      {
        label: 'setup() with pinMode, and loop()',
        type: ['void setup() {', 'pinMode(13, OUTPUT);', 'void loop() {'],
        hint: 'Type  void setup() {  and Enter (the } comes by itself), then  pinMode(13, OUTPUT);  . Click under the } and type  void loop() {  and Enter.',
        check: (s) => now(s, 'typedSetup', 'typedLoop', 'typedSetup:pinMode'),
      },
      {
        label: 'S: a for loop with 3 short flashes',
        type: ['for (int i = 0; i < 3; i++) {', 'digitalWrite(13, HIGH);', 'delay(200);', 'digitalWrite(13, LOW);', 'delay(200);'],
        hint: 'Inside loop(), type  for (int i = 0; i < 3; i++) {  and Enter, then ON, delay(200), OFF, delay(200).',
        check: (s) => now(s, 'typedLoop:for', 'typedFor1', 'typedDelay2', 'typedOk'),
      },
      {
        label: 'O: a second for loop with 3 long flashes',
        type: ['for (int i = 0; i < 3; i++) {', 'digitalWrite(13, HIGH);', 'delay(600);', 'digitalWrite(13, LOW);', 'delay(600);'],
        hint: 'Under its } , another  for (int i = 0; i < 3; i++) {  with ON, delay(600), OFF, delay(600).',
        check: (s) => now(s, 'typedFor2', 'typedDelay4', 'typedOk'),
      },
      {
        label: 'S again: a third for loop',
        type: ['for (int i = 0; i < 3; i++) {', 'digitalWrite(13, HIGH);', 'delay(200);', 'digitalWrite(13, LOW);', 'delay(200);', 'delay(1000);'],
        hint: 'Copy the first loop (3 short flashes) under the second. Then add  delay(1000);  for a pause before it all starts again.',
        check: (s) => now(s, 'typedFor3', 'typedOk'),
      },
      {
        label: 'Start: 9 flashes',
        hint: 'Press ▶ Start: short short short, long long long, short short short!',
        check: (s) => now(s, 'codeRunning', 'kwLoop:for') && blinks(s) >= 9,
      },
    ],
    lesson: {
      title: 'Loops save typing',
      slides: [
        {
          title: 'Short and tidy',
          text: 'Without for, SOS would need 36 lines of ON, wait, OFF, wait. With three small loops it’s tidy, and to change a speed you change just one number. That’s why programmers love loops!',
          scene: 'loopFlow',
        },
      ],
    },
  },
  {
    id: 'bug-forever',
    title: '🐞 Fix the bug: the endless countdown',
    parts: ['arduino', 'led', 'resistor'],
    requireResistor: true,
    circuit: ledCircuit,
    code: `// 🐞 This rocket should flash 5 times, then stay ON for lift-off.
// But it never stops counting! Why?
// The circuit is already built. Only the code needs fixing.

void setup() {
  pinMode(13, OUTPUT);
  for (int i = 0; i < 5; i--) {
    digitalWrite(13, HIGH);
    delay(300);
    digitalWrite(13, LOW);
    delay(300);
  }
  digitalWrite(13, HIGH); // lift-off!
}

void loop() {
}
`,
    explore: [
      'Put the bug back and use 👣 Step mode. Watch the 📦 box called i. Does its number go up or down?',
      'Can you make a countdown that really counts DOWN? Start at i = 5, keep going while i > 0, and use i--.',
    ],
    steps: [
      {
        label: 'Press Start and count the flashes',
        hint: 'Press ▶ Start and count. 5… 6… 7… it doesn’t stop! Tip: tap 📦 under the code and watch the box called i.',
        check: (s) => ever(s, 'sawForever') || ever(s, 'fixedForever'),
      },
      {
        label: 'Fix it, ▶ Run on screen: 5 flashes, then lift-off',
        hint: 'Look at the last part of the for line. i-- takes 1 away, so i goes 0, −1, −2… and is always smaller than 5! Which one adds 1? Fix it, then ▶ Run on screen.',
        check: (s) => ever(s, 'fixedForever'),
      },
    ],
    watch: {
      sawForever: (s) => now(s, 'codeRunning', 'kwSetup:for') && !now(s, 'inLoop') && blinks(s) >= 6,
      fixedForever: (s) => now(s, 'codeRunning', 'kwSetup:for', 'inLoop', 'lit'),
    },
    lesson: {
      title: 'Which way does it count?',
      slides: [
        {
          title: 'A loop that never ends',
          text: 'With i--, the box went 0, −1, −2, −3… and the question i < 5 was ALWAYS true, so the loop never finished and the rocket never launched. i++ counts up: 0, 1, 2, 3, 4, then stop.',
          scene: 'codeFor',
        },
      ],
    },
  },

  // ======================= keyword 8: Serial =======================
  {
    id: 'code-hello',
    title: 'Hello, world!',
    parts: ['arduino'],
    requireResistor: true,
    code: `// Make the board say hello on your computer screen!
`,
    explore: [
      'Print your own name instead of Hello.',
      'Use Serial.print("Count: "); before Serial.println(count); to make tidy lines.',
      'Change delay(1000) to delay(100). Whoosh!',
    ],
    steps: [
      {
        label: 'Add the Arduino',
        hint: 'Add the Arduino 🟦 from the shelf. No wires today: the USB cable carries the messages!',
        check: (s) => now(s, 'has:arduino'),
      },
      {
        label: 'In setup: Serial.begin(9600);',
        type: ['void setup() {', 'Serial.begin(9600);', 'void loop() {'],
        hint: 'Type  void setup() {  and Enter (the } comes by itself), then  Serial.begin(9600);  . Click under the } and type  void loop() {  and Enter.',
        check: (s) => now(s, 'typedSetup:Serial.begin', 'typedLoop'),
      },
      {
        label: 'Next line: Serial.println("Hello, world!");',
        type: 'Serial.println("Hello, world!");',
        hint: 'Under Serial.begin, inside setup(), type:  Serial.println("Hello, world!");  Words go inside "quotes".',
        check: (s) => now(s, 'typedSetup:Serial.println', 'typedOk'),
      },
      {
        label: 'Start and open 🖥️ Serial',
        hint: 'Press ▶ Start, then tap the 🖥️ Serial tab in the code panel. Your board is talking!',
        check: (s) => ever(s, 'serialHello'),
      },
      {
        label: 'Count: a box and a println in loop',
        type: ['int count = 0;', 'count = count + 1;', 'Serial.println(count);', 'delay(1000);'],
        hint: 'Press ⏹ Stop. At the very top type  int count = 0;  . Inside loop() type  count = count + 1;  then  Serial.println(count);  then  delay(1000);',
        check: (s) => now(s, 'typedLoop:Serial.println', 'typedGlobal', 'typedLoop:delay', 'typedOk'),
      },
      {
        label: 'Start: watch it count 1, 2, 3…',
        hint: 'Press ▶ Start and watch the 🖥️ Serial tab count up.',
        check: (s) => ever(s, 'counted'),
      },
    ],
    watch: { counted: (s) => now(s, 'codeRunning', 'serialCounting') },
    keepFlags: ['serialHello'], // the hello run counts while the kid adds the counting code
    lesson: {
      title: 'Your board can talk',
      slides: [
        {
          title: 'Hello, world!',
          text: '“Hello, world!” is the first message programmers make every new computer say. Now your board talks to you through the USB cable. When code doesn’t work, printing boxes to the Serial Monitor shows you what is going on inside.',
          scene: 'serial',
        },
      ],
    },
  },
  {
    id: 'code-knob',
    title: 'Knob reader in code',
    parts: ['arduino', 'pot'],
    requireResistor: true,
    code: `// Knob reader: show how far the knob is turned, as a number.
`,
    explore: [
      'Turn the knob all the way each side. Do you see 0 and 1023?',
      'Print "Knob: " before the number with Serial.print.',
      'Add an if that prints "BIG!" when the number is over 800.',
    ],
    steps: [
      {
        label: 'Knob: ends to 5V and GND, middle to A0',
        hint: 'Add the knob 🎛️. Wire its left leg to 5V, its right leg to GND, and its middle leg to A0.',
        check: (s) => now(s, 'potToAnalog'),
      },
      {
        label: 'setup() with Serial.begin(9600);',
        type: ['void setup() {', 'Serial.begin(9600);', 'void loop() {'],
        hint: 'Type  void setup() {  and Enter (the } comes by itself), then  Serial.begin(9600);  . Click under the } and type  void loop() {  and Enter.',
        check: (s) => now(s, 'typedSetup:Serial.begin', 'typedLoop'),
      },
      {
        label: 'In loop: int knob = analogRead(A0);',
        type: 'int knob = analogRead(A0);',
        hint: 'Inside loop(), type:  int knob = analogRead(A0);  It measures the middle leg: 0 to 1023.',
        check: (s) => now(s, 'typedLoop:analogRead'),
      },
      {
        label: 'Then: Serial.println(knob); and delay(200);',
        type: ['Serial.println(knob);', 'delay(200);'],
        hint: 'Under it, type  Serial.println(knob);  (no quotes: it’s a box!) then  delay(200);',
        check: (s) => now(s, 'typedLoop:Serial.println', 'typedLoop:delay', 'typedOk'),
      },
      {
        label: 'Start, open 🖥️ Serial, turn the knob',
        hint: 'Press ▶ Start, open the 🖥️ Serial tab, then tap the knob and slide it. Watch the numbers change!',
        check: (s) => now(s, 'kw:analogRead') && ever(s, 'serialRange'),
      },
    ],
    lesson: {
      title: 'Seeing inside your code',
      slides: [
        {
          title: '0 to 1023',
          text: 'The knob splits the 5 volts, and analogRead turns it into a number from 0 to 1023. Printing it lets you SEE the number. Engineers do this all the time to test sensors.',
          scene: 'serial',
        },
      ],
    },
  },
  {
    id: 'bug-serial',
    title: '🐞 Fix the bug: the silent board',
    parts: ['arduino'],
    requireResistor: true,
    circuit: boardOnly,
    code: `// 🐞 This board should say hello in the 🖥️ Serial tab, but nothing shows up! Why?
// The board is already here. Only the code needs fixing.

void setup() {
  Serial.println("Hello! I am your Arduino.");
}

void loop() {
  Serial.println("Still here!");
  delay(1000);
}
`,
    explore: [
      'Change 9600 to 115200. On a real Arduino, the Serial Monitor must use the same speed too!',
      'Add a box that counts how many times "Still here!" was printed.',
    ],
    steps: [
      {
        label: 'Start and open 🖥️ Serial',
        hint: 'Press ▶ Start and open the 🖥️ Serial tab. Is anything there?',
        check: (s) => ever(s, 'sawSilent') || ever(s, 'fixedSilent'),
      },
      {
        label: 'Fix it, ▶ Run on screen: hello!',
        hint: 'The line to the computer was never opened! Add the missing line at the start of setup(), then press ▶ Run on screen.',
        check: (s) => ever(s, 'fixedSilent'),
      },
    ],
    watch: {
      sawSilent: (s) => now(s, 'codeRunning', 'serialMissed'),
      fixedSilent: (s) => now(s, 'codeRunning', 'kw:Serial.begin', 'serialHello') && !now(s, 'serialMissed'),
    },
    lesson: {
      title: 'Open the line first',
      slides: [
        {
          title: 'Serial.begin',
          text: 'Without Serial.begin(9600), the board never opened its line to the computer, so every message was lost. Now you know the 4 big ideas of coding: listen, decide, repeat and print. Next: Arduino projects!',
          scene: 'serial',
        },
      ],
    },
  },
]
