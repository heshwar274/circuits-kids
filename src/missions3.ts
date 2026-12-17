import type { Circuit, Mission, Status } from './missions'

// Chapter 3 practicals: type real Arduino code. Some start empty, some start with a 🐞 bug to fix.

const now = (s: Status, ...f: string[]) => f.every((x) => s.facts.includes(x))
const ever = (s: Status, ...f: string[]) => f.every((x) => s.flags.includes(x))
const blinks = (s: Status) => s.flags.filter((x) => x.startsWith('blink:')).length

// ---------- ready-made circuits for the 🐞 fix-the-bug missions (only the code needs fixing) ----------
export const boardOnly: Circuit = { parts: [{ key: 'B', type: 'arduino', x: 120, y: 240 }], wires: [] }
// pin 13 → resistor → LED → GND
export const ledCircuit: Circuit = {
  parts: [
    { key: 'B', type: 'arduino', x: 120, y: 240 },
    { key: 'r', type: 'resistor', x: 150, y: 20, ohms: 330 },
    { key: 'led', type: 'led', x: 60, y: 60, color: 'red' },
  ],
  wires: [
    { from: 'B.D13', to: 'r.b' },
    { from: 'r.a', to: 'led.anode' },
    { from: 'led.cathode', to: 'B.GND2' },
  ],
}
// the LED, plus a button from pin 2 to GND
export const buttonCircuit: Circuit = {
  parts: [...ledCircuit.parts, { key: 'btn', type: 'button', x: 470, y: 300, pressed: false }],
  wires: [
    ...ledCircuit.wires,
    { from: 'B.D2', to: 'btn.a' },
    { from: 'btn.b', to: 'B.GND', bends: [{ x: 564, y: 440 }, { x: 225, y: 440 }] },
  ],
}

export const MISSIONS3: Mission[] = [
  {
    id: 'first-sketch',
    title: 'Your first sketch',
    parts: ['arduino'],
    requireResistor: true,
    code: '',
    explore: [
      'Open 📖 Words in the code panel and read about void setup() and void loop().',
      'Add a second comment that says what your sketch will do one day.',
      'Delete one } and tap ✓ Check. What does the message say? Then put it back.',
    ],
    steps: [
      {
        label: 'Add the Arduino',
        hint: 'Time to type real code! First add the Arduino 🟦 from the shelf.',
        check: (s) => now(s, 'has:arduino'),
      },
      {
        label: 'Type void setup() { }',
        type: 'void setup() {',
        hint: 'Click on an empty line in the dark code page and type over the grey letters:  void setup() {  then press Enter. The } comes by itself! Small letters, exactly.',
        check: (s) => now(s, 'typedSetup'),
      },
      {
        label: 'Type void loop() { }',
        type: 'void loop() {',
        hint: 'Click just under the } , press Enter for an empty line, and type:  void loop() {  then Enter.',
        check: (s) => now(s, 'typedSetup', 'typedLoop'),
      },
      {
        label: 'Write a comment with //',
        hint: 'On the very first line, type a note for people, like:  // my first sketch',
        check: (s) => now(s, 'typedComment'),
      },
      {
        label: '✓ Check, then press Start',
        hint: 'Tap ✓ Check to look for mistakes. All good? Press ▶ Start to run it!',
        check: (s) => now(s, 'codeOk'),
      },
    ],
    lesson: {
      title: 'You wrote a sketch!',
      slides: [
        {
          title: 'It runs, even when empty',
          text: 'Your sketch has nothing to do yet, but the board is happily running it: setup once, then loop forever. Next, you will give it real jobs.',
          scene: 'loopFlow',
        },
      ],
    },
  },
  {
    id: 'code-light',
    title: 'Light it with code',
    parts: ['arduino', 'breadboard', 'led', 'resistor'],
    requireResistor: true,
    code: `// Light up an LED with code!
// You type the whole sketch yourself.
`,
    explore: [
      'Press ⏹ Stop, change HIGH to LOW, then press ▶ Start again. What happens?',
      'Move the LED wire to pin 12. Which numbers in the code must change?',
      'Use LED_BUILTIN instead of 13. Look at the little L light on the board!',
    ],
    steps: [
      {
        label: 'Wire pin 13 → resistor → LED → GND',
        hint: 'Push the resistor and the LED into the breadboard, so the long leg shares a number with the resistor. Then 2 wires: pin 13 to the resistor, and the LED’s short leg to GND.',
        check: (s) => now(s, 'ledWired', 'plugged:led', 'plugged:resistor'),
      },
      {
        label: 'Type void setup() { } and void loop() { }',
        type: ['void setup() {', 'void loop() {'],
        hint: 'Every sketch needs its two parts. Type  void setup() {  and press Enter (the } comes by itself). Then click under the } and type  void loop() {  and Enter. Small letters, exactly!',
        check: (s) => now(s, 'typedSetup', 'typedLoop'),
      },
      {
        label: 'Type pinMode(13, OUTPUT); in setup',
        type: 'pinMode(13, OUTPUT);',
        hint: 'Inside the { } of setup(), type:  pinMode(13, OUTPUT);  Don’t forget the ; at the end!',
        check: (s) => now(s, 'typedSetup:pinMode'),
      },
      {
        label: 'Type digitalWrite(13, HIGH);',
        type: 'digitalWrite(13, HIGH);',
        hint: 'On the next line inside setup(), type:  digitalWrite(13, HIGH);',
        check: (s) => now(s, 'typed:digitalWrite'),
      },
      {
        label: 'Press Start: light!',
        hint: 'Press ▶ Start. Your code goes into the board and the LED should light up!',
        check: (s) => ever(s, 'codeLit'),
      },
      {
        label: 'Run it again in 👣 Step mode',
        hint: 'In the code panel tap 👣 Step, press ⏹ Stop and ▶ Run on screen again, then “Next line ➜” to run one line at a time.',
        check: (s) => ever(s, 'stepped'),
      },
    ],
    watch: { codeLit: (s) => now(s, 'codeRunning', 'lit') && !now(s, 'weakPin') },
    lesson: {
      title: 'Code made it glow',
      slides: [
        {
          title: 'Two lines, one light',
          text: 'pinMode gave pin 13 the job of sending power out. digitalWrite switched it ON. Five volts flowed through the resistor and LED, all because of your typing.',
          scene: 'codeStepLight',
        },
      ],
    },
  },
  {
    id: 'bug-pinmode',
    title: '🐞 Fix the bug: the dim light',
    parts: ['arduino', 'led', 'resistor'],
    requireResistor: true,
    code: `// 🐞 This LED should be bright, but it is very dim. Why?

void setup() {
  digitalWrite(13, HIGH);
}

void loop() {
}
`,
    explore: [
      'Put the bug back and look at the 💡 note under the code: the code panel spots it too.',
      'Real Arduinos do exactly this! Without OUTPUT, a pin can only give a tiny trickle.',
    ],
    circuit: ledCircuit,
    steps: [
      {
        label: 'Press Start and look closely',
        hint: 'Press ▶ Start. Is the LED bright? Hmm…',
        check: (s) => ever(s, 'sawDim') || ever(s, 'fixedDim'),
      },
      {
        label: 'Fix it and ▶ Run on screen',
        hint: 'Something is missing in setup()! Every pin needs its job before digitalWrite. Fix it, then press ▶ Run on screen.',
        check: (s) => ever(s, 'fixedDim'),
      },
    ],
    watch: {
      sawDim: (s) => now(s, 'codeRunning', 'weakPin'),
      fixedDim: (s) => now(s, 'codeRunning', 'lit', 'kw:pinMode') && !now(s, 'weakPin'),
    },
    lesson: {
      title: 'Bug squashed!',
      slides: [
        {
          title: 'pinMode first',
          text: 'Without pinMode(13, OUTPUT), pin 13 was still a listening INPUT pin. digitalWrite HIGH on an INPUT only switches on a tiny helper current, so the LED was dim. Finding and fixing mistakes like this is called debugging.',
          scene: 'codePinMode',
        },
      ],
    },
  },
  {
    id: 'code-blink',
    title: 'Blink in code',
    parts: ['arduino', 'breadboard', 'led', 'resistor'],
    requireResistor: true,
    code: `// Blink! Type the whole sketch yourself.
`,
    explore: [
      'Make it blink twice as fast. Which numbers change?',
      'Make a heartbeat: two quick blinks, then a long wait.',
      'Try 👣 Step mode and watch the yellow line go round and round.',
    ],
    steps: [
      {
        label: 'Wire the LED to pin 13',
        hint: 'Push the resistor and the LED into the breadboard, so the long leg shares a number with the resistor. Then 2 wires: pin 13 to the resistor, and the LED’s short leg to GND.',
        check: (s) => now(s, 'ledWired', 'plugged:led', 'plugged:resistor'),
      },
      {
        label: 'Type void setup() { } and void loop() { }',
        type: ['void setup() {', 'void loop() {'],
        hint: 'Every sketch needs its two parts. Type  void setup() {  and press Enter (the } comes by itself). Then click under the } and type  void loop() {  and Enter. Small letters, exactly!',
        check: (s) => now(s, 'typedSetup', 'typedLoop'),
      },
      {
        label: 'In setup: pinMode(13, OUTPUT);',
        type: 'pinMode(13, OUTPUT);',
        hint: 'Inside the { } of setup(), type:  pinMode(13, OUTPUT);',
        check: (s) => now(s, 'typedSetup:pinMode'),
      },
      {
        label: 'In loop: digitalWrite(13, HIGH);',
        type: 'digitalWrite(13, HIGH);',
        hint: 'Inside the { } of loop(), type:  digitalWrite(13, HIGH);  (light ON)',
        check: (s) => now(s, 'typedLoop:digitalWrite', 'typedWrite:HIGH'),
      },
      {
        label: 'Next line: delay(1000);',
        type: 'delay(1000);',
        hint: 'Under it, type:  delay(1000);  (wait 1 second with the light ON)',
        check: (s) => now(s, 'typedLoop:delay', 'typedDelay1'),
      },
      {
        label: 'Next line: digitalWrite(13, LOW);',
        type: 'digitalWrite(13, LOW);',
        hint: 'Under it, type:  digitalWrite(13, LOW);  (light OFF)',
        check: (s) => now(s, 'typedWrite:HIGH', 'typedWrite:LOW'),
      },
      {
        label: 'Last line: delay(1000);',
        type: 'delay(1000);',
        hint: 'Under it, type:  delay(1000);  again (wait 1 second with the light OFF). Then loop() starts again from the top!',
        check: (s) => now(s, 'typedWrite:LOW', 'typedDelay2'),
      },
      {
        label: 'Press Start: blink 3 times',
        hint: 'Press ▶ Start and count the blinks!',
        check: (s) => now(s, 'kw:delay') && blinks(s) >= 3,
      },
    ],
    lesson: {
      title: 'The most famous sketch',
      slides: [
        {
          title: 'Hello, world!',
          text: 'Blink is the first sketch almost every Arduino engineer writes. And you typed it all yourself!',
          scene: 'codeStepBlink',
        },
      ],
    },
  },
  {
    id: 'bug-blink',
    title: '🐞 Fix the bug: it won’t blink',
    parts: ['arduino', 'led', 'resistor'],
    requireResistor: true,
    code: `// 🐞 This should blink, but the LED just stays on. Why?

void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
}
`,
    explore: [
      'Use 👣 Step mode on the buggy code: look at what happens straight after the LOW line.',
      'Make the ON time short and the OFF time long, like a lighthouse.',
    ],
    circuit: ledCircuit,
    steps: [
      {
        label: 'Press Start: is it blinking?',
        hint: 'Press ▶ Start and watch. It stays on! Tip: try 👣 Step mode to see why.',
        check: (s) => now(s, 'codeRunning', 'lit') || ever(s, 'codeRunning'),
      },
      {
        label: 'Fix it, ▶ Run on screen, and blink 3 times',
        hint: 'After the LED turns OFF, the board needs to wait too. Add the missing line, then press ▶ Run on screen.',
        check: (s) => now(s, 'codeRunning') && s.facts.some((f) => f === 'kwLoop:delay') && blinks(s) >= 4,
      },
    ],
    lesson: {
      title: 'Too fast to see',
      slides: [
        {
          title: 'Off for a millionth of a second',
          text: 'Without the second delay, the LED turned OFF and then straight back ON at the top of loop(), a few millionths of a second later. Too fast for any eye! The board did exactly what the code said.',
          scene: 'codeStepBlink',
        },
      ],
    },
  },
  {
    id: 'code-variable',
    title: 'Speed in a box',
    parts: ['arduino', 'breadboard', 'led', 'resistor'],
    requireResistor: true,
    code: `// Speed in a box: type the whole sketch yourself.
`,
    explore: [
      'Press ⏹ Stop, change wait to 100, then ▶ Start again. Zoom!',
      'Move the LED wire to pin 12. Now change just ONE number in your code: ledPin = 12.',
      'Tap 📦 in the bar under the code to watch the boxes while it runs.',
    ],
    steps: [
      {
        label: 'Wire the LED to pin 13',
        hint: 'Push the resistor and the LED into the breadboard, so the long leg shares a number with the resistor. Then 2 wires: pin 13 to the resistor, and the LED’s short leg to GND.',
        check: (s) => now(s, 'ledWired', 'plugged:led', 'plugged:resistor'),
      },
      {
        label: 'Type void setup() { } and void loop() { }',
        type: ['void setup() {', 'void loop() {'],
        hint: 'Every sketch needs its two parts. Type  void setup() {  and press Enter (the } comes by itself). Then click under the } and type  void loop() {  and Enter. Small letters, exactly!',
        check: (s) => now(s, 'typedSetup', 'typedLoop'),
      },
      {
        label: 'Box for the pin: int ledPin = 13;',
        type: 'int ledPin = 13;',
        hint: 'Boxes go at the very top, ABOVE void setup(). Click at the start of the page and type:  int ledPin = 13;',
        check: (s) => now(s, 'typed:int', 'typedGlobals1'),
      },
      {
        label: 'Box for the speed: int wait = 300;',
        type: 'int wait = 300;',
        hint: 'On the next line, type:  int wait = 300;',
        check: (s) => now(s, 'typedGlobals2'),
      },
      {
        label: 'In setup: pinMode(ledPin, OUTPUT);',
        type: 'pinMode(ledPin, OUTPUT);',
        hint: 'Inside the { } of setup(), type:  pinMode(ledPin, OUTPUT);  The box name means 13!',
        check: (s) => now(s, 'typedSetup:pinMode', 'typedPinVar'),
      },
      {
        label: 'In loop: ON and wait',
        type: ['digitalWrite(ledPin, HIGH);', 'delay(wait);'],
        hint: 'Inside loop(), type:  digitalWrite(ledPin, HIGH);  then on the next line  delay(wait);',
        check: (s) => now(s, 'typedWrite:HIGH', 'typedVarInDelay'),
      },
      {
        label: 'Then: OFF and wait',
        type: ['digitalWrite(ledPin, LOW);', 'delay(wait);'],
        hint: 'Under them, type:  digitalWrite(ledPin, LOW);  then  delay(wait);',
        check: (s) => now(s, 'typedWrite:LOW', 'typedDelay2', 'typedVarInDelay'),
      },
      {
        label: 'Press Start: blink 3 times',
        hint: 'Press ▶ Start. Then tap 📦 under the code to see wait = 300!',
        check: (s) => now(s, 'varInDelay', 'codeRunning') && blinks(s) >= 3,
      },
    ],
    lesson: {
      title: 'Boxes make code easy to change',
      slides: [
        {
          title: 'One place to change',
          text: 'Now the blink speed lives in one box. Change wait once, and both delays follow. Big sketches use lots of variables, so they are easy to change later.',
          scene: 'codeVariable',
        },
      ],
    },
  },
  {
    id: 'bug-name',
    title: '🐞 Fix the bug: mixed-up names',
    parts: ['arduino', 'led', 'resistor'],
    requireResistor: true,
    code: `// 🐞 ✓ Check finds mistakes. Can you fix them all?
int ledPin = 13;
int wait = 300;

void setup() {
  pinMode(ledPin, OUTPUT);
}

void loop() {
  digitalWrite(ledpin, HIGH);
  delay(wait);
  digitalWrite(ledPin, LOW);
  delay(Wait);
}
`,
    explore: [
      'Rename the box wait to blinkTime everywhere. Did you catch every one?',
      'Try a name with a space, like blink time. What does ✓ Check say?',
    ],
    circuit: ledCircuit,
    steps: [
      {
        label: 'Fix the names until ✓ Check is happy',
        hint: 'Tap ✓ Check and read the red 🐞 note. Capital letters matter: ledPin is not ledpin! There are 2 mistakes.',
        check: (s) => now(s, 'typedOk'),
      },
      {
        label: 'Press Start: blink 3 times',
        hint: 'Press ▶ Start and watch it blink.',
        check: (s) => now(s, 'codeOk', 'codeRunning') && blinks(s) >= 3,
      },
    ],
    lesson: {
      title: 'Names must match exactly',
      slides: [
        {
          title: 'Every letter counts',
          text: 'To the board, ledPin and ledpin are as different as cat and dog. The checker found the mistakes before the code even reached the board. Now you can code like a real engineer!',
          scene: 'codeCase',
        },
      ],
    },
  },
]
