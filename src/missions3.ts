import type { Mission, Status } from './missions'
import { EMPTY_SKETCH } from './arduino/empty'

// Chapter 3 practicals: type real Arduino code. Some start empty, some start with a 🐞 bug to fix.

const now = (s: Status, ...f: string[]) => f.every((x) => s.facts.includes(x))
const ever = (s: Status, ...f: string[]) => f.every((x) => s.flags.includes(x))
const blinks = (s: Status) => s.flags.filter((x) => x.startsWith('blink:')).length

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
        hint: 'Click in the dark code page and type:  void setup() {  then press Enter and type  }  . Spell it exactly, small letters!',
        check: (s) => now(s, 'typedSetup'),
      },
      {
        label: 'Type void loop() { }',
        hint: 'Under it, leave an empty line and type:  void loop() {  Enter, then  }',
        check: (s) => now(s, 'typedSetup', 'typedLoop'),
      },
      {
        label: 'Write a comment with //',
        hint: 'On the very first line, type a note for people, like:  // my first sketch',
        check: (s) => now(s, 'typedComment'),
      },
      {
        label: '✓ Check, then press Start',
        hint: 'Tap ✓ Check to look for mistakes. All good? Press ▶ Start to upload it to the board!',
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
    parts: ['arduino', 'led', 'resistor'],
    requireResistor: true,
    code: `// Light up an LED with code!

void setup() {
  // 1. give pin 13 its job: OUTPUT

  // 2. turn pin 13 ON: HIGH

}

void loop() {
  // nothing to repeat this time
}
`,
    explore: [
      'Press ⏹ Stop, change HIGH to LOW, then press ▶ Start again. What happens?',
      'Move the LED wire to pin 12. Which numbers in the code must change?',
      'Use LED_BUILTIN instead of 13. Look at the little L light on the board!',
    ],
    steps: [
      {
        label: 'Wire pin 13 → resistor → LED → GND',
        hint: 'Wire pin 13 → resistor → LED long leg (+). LED short leg → GND.',
        check: (s) => now(s, 'ledWired'),
      },
      {
        label: 'Type pinMode(13, OUTPUT); in setup',
        hint: 'Under comment 1, type:  pinMode(13, OUTPUT);  Don’t forget the ; at the end!',
        check: (s) => now(s, 'typedSetup:pinMode'),
      },
      {
        label: 'Type digitalWrite(13, HIGH);',
        hint: 'Under comment 2, type:  digitalWrite(13, HIGH);',
        check: (s) => now(s, 'typed:digitalWrite'),
      },
      {
        label: 'Press Start: light!',
        hint: 'Press ▶ Start. Your code goes into the board and the LED should light up!',
        check: (s) => ever(s, 'codeLit'),
      },
      {
        label: 'Run it again in 👣 Step mode',
        hint: 'In the code panel tap 👣 Step mode, press ⏹ Stop and ▶ Start again, then “Next line ➜” to run one line at a time.',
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
    steps: [
      {
        label: 'Wire the LED to pin 13',
        hint: 'Wire pin 13 → resistor → LED → GND.',
        check: (s) => now(s, 'ledWired'),
      },
      {
        label: 'Press Start and look closely',
        hint: 'Press ▶ Start. Is the LED bright? Hmm…',
        check: (s) => ever(s, 'sawDim'),
      },
      {
        label: 'Fix it and ⬆ Upload',
        hint: 'Something is missing in setup()! Every pin needs its job before digitalWrite. Fix it, then press ⬆ Upload.',
        check: (s) => ever(s, 'fixedDim'),
      },
    ],
    watch: {
      sawDim: (s) => now(s, 'codeRunning', 'weakPin'),
      fixedDim: (s) => ever(s, 'sawDim') && now(s, 'codeRunning', 'lit', 'kw:pinMode') && !now(s, 'weakPin'),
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
    parts: ['arduino', 'led', 'resistor'],
    requireResistor: true,
    code: EMPTY_SKETCH,
    explore: [
      'Make it blink twice as fast. Which numbers change?',
      'Make a heartbeat: two quick blinks, then a long wait.',
      'Try 👣 Step mode and watch the yellow line go round and round.',
    ],
    steps: [
      {
        label: 'Wire the LED to pin 13',
        hint: 'Wire pin 13 → resistor → LED → GND.',
        check: (s) => now(s, 'ledWired'),
      },
      {
        label: 'In setup: pinMode(13, OUTPUT);',
        hint: 'Inside the { } of setup(), type:  pinMode(13, OUTPUT);',
        check: (s) => now(s, 'typedSetup:pinMode'),
      },
      {
        label: 'In loop: ON, wait, OFF, wait',
        hint: 'Inside loop(), type 4 lines:  digitalWrite(13, HIGH);  delay(1000);  digitalWrite(13, LOW);  delay(1000);',
        check: (s) => now(s, 'typedLoop:digitalWrite', 'typedLoop:delay'),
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
    steps: [
      {
        label: 'Wire the LED to pin 13',
        hint: 'Wire pin 13 → resistor → LED → GND.',
        check: (s) => now(s, 'ledWired'),
      },
      {
        label: 'Press Start: is it blinking?',
        hint: 'Press ▶ Start and watch. It stays on! Tip: try 👣 Step mode to see why.',
        check: (s) => now(s, 'codeRunning', 'lit') || ever(s, 'codeRunning'),
      },
      {
        label: 'Fix it, ⬆ Upload, and blink 3 times',
        hint: 'After the LED turns OFF, the board needs to wait too. Add the missing line, then press ⬆ Upload.',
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
    parts: ['arduino', 'led', 'resistor'],
    requireResistor: true,
    code: `// Put the blink speed in a box called wait

void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
}
`,
    explore: [
      'Change wait to 100 and press ⬆ Upload. Zoom!',
      'Make a second box called ledPin and use it instead of 13 everywhere.',
      'Watch the 📦 box under the code while it runs.',
    ],
    steps: [
      {
        label: 'Wire the LED to pin 13',
        hint: 'Wire pin 13 → resistor → LED → GND.',
        check: (s) => now(s, 'ledWired'),
      },
      {
        label: 'Make a box: int wait = 300;',
        hint: 'At the very top, above setup(), type:  int wait = 300;',
        check: (s) => now(s, 'typedGlobal', 'typed:int'),
      },
      {
        label: 'Use it: delay(wait);',
        hint: 'Change both delay(1000); lines to  delay(wait);',
        check: (s) => now(s, 'typedVarInDelay'),
      },
      {
        label: 'Press Start: blink 3 times',
        hint: 'Press ▶ Start. Look for 📦 wait = 300 under the code!',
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
    steps: [
      {
        label: 'Wire the LED to pin 13',
        hint: 'Wire pin 13 → resistor → LED → GND.',
        check: (s) => now(s, 'ledWired'),
      },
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
