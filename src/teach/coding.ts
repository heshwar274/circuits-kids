import { EASY_START } from '../extras'
import type { SessionText } from './types'

// ======================================================================
// Chapter 3, Arduino coding: the full teaching sessions.
// Every program here is run by `npm run test:teach`.
// ======================================================================

export const CODING_SESSIONS: SessionText[] = [
  // ---------- 0: the breadboard (no code yet) ----------
  {
    title: 'The breadboard',
    steps: ['learn-breadboard', 'first-breadboard'],
    hook: 'You want to join six small parts. You have only two hands, and every wire slips off. How do inventors hold everything together without glue?',
    ideas: [
      { title: 'Metal strips inside', text: 'Under the holes lie thin metal clips. The 5 holes of one group touch the same clip, so they are one spot. The gap in the middle cuts the board into two halves.' },
      { title: 'The long lines', text: 'The red and the blue line are joined all the way along. Makers use them to carry + and − to many parts. On some long boards the lines are cut in the middle, so test them first.' },
      { title: 'Why there is a gap', text: 'A chip has two rows of legs. It sits across the gap, so a leg on one side never touches the leg on the other side.' },
      { title: 'A prototype', text: 'A prototype is a first version that you build to test an idea. On a breadboard you can change it in seconds. When it works, engineers solder the parts onto a real circuit board.' },
    ],
    high: {
      emoji: '🍞',
      title: 'Why is it called a breadboard?',
      text: 'About a hundred years ago, people who built their own radios nailed the parts onto a wooden board from the kitchen: the board for cutting bread. The board changed, the name stayed. Today engineers still use breadboards to try out a small circuit before they order the real one.',
    },
    asks: [
      { q: 'An LED has both legs in the same group of 5. Why does it stay dark?', a: 'The metal strip joins both legs. The current takes the strip and skips the LED.' },
      { q: 'How do you join two parts without a wire?', a: 'Put one leg of each into the same group of 5 holes.' },
      { q: 'Are the holes a5 and f5 joined?', a: 'No. The gap in the middle is between them.' },
    ],
    experiment: {
      title: 'Find the hidden strips',
      need: ['A breadboard', 'A 3 volt battery holder (two 1.5 V cells)', 'An LED and a 330 ohm resistor', '4 jumper wires'],
      steps: [
        'Join battery +, the resistor and the long leg of the LED. The short leg gets a loose wire. Battery − gets a loose wire too.',
        'Push the two loose wires into two holes of the same group of 5. Look at the LED.',
        'Move one wire to another number. Look again.',
        'Try two holes of the red line, and two holes on both sides of the gap. Write down which pairs light the LED.',
      ],
      see: 'The LED lights only when the two holes are joined inside the board. Now you have drawn a map of the hidden strips!',
      safe: 'Use only small batteries, never a wall socket. Never join battery + straight to −: the wire and the battery can get very hot.',
    },
    mistakes: ['Putting both legs of a part into the same group of 5.', 'Thinking that the holes above and below the gap are joined.', 'Not pushing the legs in deep enough, so they do not touch the metal.'],
    homework: 'Draw a breadboard with 10 numbers. Draw a resistor and an LED on it so that they are joined without a wire.',
  },

  // ---------- 1 ----------
  {
    title: 'What is a program?',
    steps: EASY_START ? ['learn-arduino', 'learn-gnd', 'learn-sketch', 'first-sketch'] : ['learn-arduino', 'learn-sketch', 'first-sketch'],
    hook: 'A robot is standing at your classroom door. It does exactly what you say, and nothing else. What instructions would bring it to your desk? Say them one at a time. What happens if you forget one?',
    ideas: [
      { title: 'Algorithm', text: 'An algorithm is a list of steps in the right order. A recipe is an algorithm. So is the way to your school. A program is an algorithm written in a language a computer can follow.' },
      { title: 'From words to 0 and 1', text: 'The chip does not understand words like setup. A compiler translates your sketch into machine code: long rows of 0s and 1s. The Check button tries this translation and tells you when it cannot.' },
      { title: 'Microcontroller or computer?', text: 'A laptop runs many programs at once. The Arduino Uno has a microcontroller: a tiny computer on one chip that runs one program. It has only 32 kilobytes for your program, far less than one photo, and that is plenty.' },
      { title: 'The language: C++', text: 'Arduino code is C++. The same family of languages is used for games, web browsers, cars and spacecraft. What you type today is real engineering code.' },
    ],
    demos: [
      {
        title: 'The smallest sketch, and one that speaks',
        lines: [
          ['// My first program', 'Two slashes make a comment. It is a note for people. The board skips it.'],
          ['void setup() {', 'setup is the wake-up list. The curly bracket opens it.'],
          ['  Serial.begin(9600);', 'Open a line to the computer, so the board can send us words. We learn this properly in a later session.'],
          ['  Serial.println("I am awake!");', 'Send one message. It is inside setup, so it happens once.'],
          ['}', 'Close setup. Every opening bracket needs a closing one.'],
          ['void loop() {', 'loop is the list the board repeats for as long as it has power.'],
          ['  Serial.println("Still working");', 'This message is inside loop. How many times will we see it?'],
          ['  delay(1000);', 'Wait one second, so we have time to read.'],
          ['}', 'At this bracket the board jumps back to the start of loop. Press Run and count the messages.'],
        ],
        change: ['Move "I am awake!" from setup into loop. What changes?', 'Remove one semicolon and press Run. Read the error together.', 'Change the order of two lines. Does order matter?'],
      },
    ],
    bug: {
      code: 'void setup() {\n  Serial.begin(9600);\n  Serial.println("Ready")\n}\n\nvoid loop() {\n}',
      ask: 'The compiler cannot translate this program. One tiny thing is missing. Where?',
      why: 'The line with "Ready" has no semicolon at the end. Without it the compiler does not know where the instruction stops.',
      fixed: 'void setup() {\n  Serial.begin(9600);\n  Serial.println("Ready");\n}\n\nvoid loop() {\n}',
    },
    high: {
      emoji: '🚗',
      title: 'Code that drives on Mars',
      text: 'The Mars rovers run programs too. NASA’s Curiosity rover uses about 2.5 million lines of code, mostly in C, the parent of the language you are typing. A radio message needs between 3 and 22 minutes to reach Mars, so nobody can steer the rover with a joystick. Engineers send a list of instructions, and the rover follows them alone. If a step is missing, no one is there to help. That is why order and checking matter so much.',
    },
    asks: [
      { q: 'Which part of a sketch runs once, and which part repeats?', a: 'setup() runs once when the board wakes up. loop() repeats for as long as there is power.' },
      { q: 'Why can a rover on Mars not be driven live from Earth?', a: 'The radio signal needs 3 to 22 minutes each way. The rover would hit the rock before we saw it.' },
      { q: 'What does the compiler do?', a: 'It translates our code into the 0s and 1s the chip understands, and reports what it cannot translate.' },
    ],
    mistakes: ['Writing Void or Setup with a capital letter.', 'Forgetting a closing } at the end of setup or loop.', 'Thinking comments do something: the board ignores them.'],
    homework: 'Write an algorithm for brushing your teeth in exactly 8 steps. Ask someone at home to follow it word for word.',
  },

  // ---------- 2 ----------
  {
    title: 'Pins that give power',
    steps: ['learn-pins-code', 'code-light', 'bug-pinmode'],
    hook: 'When you switch on a lamp, your finger moves a switch. Inside a robot there is no finger. So who presses the switch, and how does a line of code turn into light?',
    ideas: [
      { title: 'Digital: only two values', text: 'A digital pin knows two states: HIGH is 5 volts and LOW is 0 volts. Nothing in between. All computers are built from billions of tiny switches with just these two states.' },
      { title: 'A pin is a weak helper', text: 'An Uno pin should give about 20 milliamps. That lights an LED, but it cannot turn a big motor. For bigger things the pin controls a transistor or a relay, and that switches the strong current.' },
      { title: 'Why the resistor stays', text: 'Code turns the pin on, but it does not limit the current. The resistor does that. Ohm’s law still works when a computer is in charge!' },
      { title: 'Why capitals matter', text: 'To the compiler, digitalWrite and digitalwrite are two different words, like two people with different names. Engineers call this case-sensitive.' },
    ],
    demos: [
      {
        title: 'Two lights on two pins',
        lines: [
          ['void setup() {', 'We start with the jobs. Jobs are given once, so they go in setup.'],
          ['  pinMode(13, OUTPUT);', 'Pin 13, your job is OUTPUT: you give power.'],
          ['  pinMode(12, OUTPUT);', 'Pin 12 gets the same job. Every pin we use needs its own line.'],
          ['  digitalWrite(13, HIGH);', 'Pin 13 goes HIGH: 5 volts. The first light is on.'],
          ['  digitalWrite(12, LOW);', 'Pin 12 is LOW: 0 volts. The second light stays off.'],
          ['}', 'Setup is finished.'],
          ['void loop() {\n}', 'loop is empty today, because nothing has to repeat. It must still be there! Press Run.'],
        ],
        change: ['Swap HIGH and LOW. Ask the class first: what will happen?', 'Add a third light on pin 11. Which two lines do we need?', 'Remove the pinMode line for pin 13 and run it again. Look how weak the light is.'],
      },
    ],
    bug: {
      code: 'void setup() {\n  digitalWrite(13, HIGH);\n  pinMode(12, OUTPUT);\n}\n\nvoid loop() {\n}',
      ask: 'We want the light on pin 13 to shine brightly. It is very dim. Which line is wrong?',
      why: 'pinMode gives the job to pin 12, but the light is on pin 13. Pin 13 never became an OUTPUT, so it can only give a tiny trickle.',
      fixed: 'void setup() {\n  pinMode(13, OUTPUT);\n  digitalWrite(13, HIGH);\n}\n\nvoid loop() {\n}',
    },
    high: {
      emoji: '🛰️',
      title: 'Switching things on, hundreds of kilometres up',
      text: 'A satellite has no one on board to press a button. Its computer sets outputs HIGH or LOW to switch heaters, cameras and radios. The pins are weak, just like ours, so each one controls a stronger electronic switch. Heaters are very important: a satellite near Earth can go from hot sunlight into freezing shadow about 15 times a day, and its batteries must not freeze.',
    },
    asks: [
      { q: 'What voltage is HIGH on an Arduino Uno, and what is LOW?', a: 'HIGH is 5 volts. LOW is 0 volts.' },
      { q: 'Why can a pin not drive a big motor directly?', a: 'A pin gives only about 20 milliamps. The motor needs much more, so we use a transistor or relay.' },
      { q: 'We wrote digitalwrite(13, HIGH); and got an error. Why?', a: 'The W must be a capital letter: digitalWrite.' },
    ],
    mistakes: ['Giving pinMode to a different pin from the one that is wired.', 'Writing digitalwrite or output in small letters.', 'Connecting the LED the wrong way round and looking for the fault in the code.'],
    homework: 'Find five things at home that are switched on by a computer and not by a person.',
  },

  // ---------- 3 ----------
  {
    title: 'Time: delay and blinking',
    steps: ['learn-delay', 'code-blink', 'bug-blink'],
    hook: 'Clap once every second, all together. Now clap twice as fast. How did you know when to clap? A computer is millions of times faster than you. How do we make it wait?',
    ideas: [
      { title: 'Milliseconds and microseconds', text: 'A millisecond is one thousandth of a second. A microsecond is one millionth. The Uno’s clock ticks 16 times in every microsecond!' },
      { title: 'Frequency', text: 'How many times something repeats in one second is its frequency, measured in hertz. ON for 500 and OFF for 500 milliseconds is one blink a second: 1 hertz.' },
      { title: 'Your eyes are slow', text: 'Above about 50 blinks a second, most people see a steady light. Films and phone screens use this trick: they show still pictures very fast.' },
      { title: 'delay makes the board deaf', text: 'During delay the board does nothing else. It cannot notice a button. Engineers often use millis(), a stopwatch that never stops, so the board can keep working while time passes.' },
    ],
    demos: [
      {
        title: 'A heartbeat light',
        lines: [
          ['void setup() {\n  pinMode(13, OUTPUT);\n}', 'You know this part already: pin 13 gives power.'],
          ['void loop() {', 'A heart beats again and again, so this belongs in loop.'],
          ['  digitalWrite(13, HIGH);\n  delay(100);', 'First beat: ON for a tenth of a second.'],
          ['  digitalWrite(13, LOW);\n  delay(150);', 'OFF for a short moment.'],
          ['  digitalWrite(13, HIGH);\n  delay(100);', 'The second beat comes quickly after the first: lub-dub.'],
          ['  digitalWrite(13, LOW);\n  delay(700);', 'Now a long rest, before loop starts again.'],
          ['}', 'Add the waits: 100, 150, 100, 700. That is 1050 milliseconds, so about 57 beats a minute. Press Run.'],
        ],
        change: ['Make it the heart of someone running. Which numbers get smaller?', 'Calculate the waits for exactly 60 beats a minute.', 'Delete the last delay and run it. What do you see, and why?'],
      },
      {
        title: 'For fast learners: a stopwatch instead of delay',
        lines: [
          ['long last = 0;', 'A box that remembers when we last changed the light.'],
          ['bool on = false;', 'Another box: is the light on now?'],
          ['void setup() {\n  pinMode(13, OUTPUT);\n}', 'Pin 13 gives power.'],
          ['void loop() {\n  if (millis() - last >= 500) {', 'millis is the time since the board woke up. Have 500 milliseconds passed since the last change?'],
          ['    last = millis();', 'Yes: remember this moment.'],
          ['    on = !on;', 'The exclamation mark means NOT. True becomes false, false becomes true.'],
          ['    digitalWrite(13, on);\n  }\n}', 'Show it on the light. The board never sleeps, so it could check a button too.'],
        ],
        change: ['Change 500 to 100.', 'Ask: why is this better for a robot than delay?'],
      },
    ],
    bug: {
      code: 'void setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n  digitalWrite(13, LOW);\n  delay(1000);\n}',
      ask: 'This light should blink, but it looks switched off all the time. Why?',
      why: 'There is no delay after HIGH. The light is on for only a few millionths of a second, far too short for our eyes.',
      fixed: 'void setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(1000);\n  digitalWrite(13, LOW);\n  delay(1000);\n}',
    },
    high: {
      emoji: '🛰️',
      title: 'GPS: finding you with time',
      text: 'Every GPS satellite carries atomic clocks and sends out the exact time. Your phone compares the signals of several satellites. The signal travels at the speed of light, so a mistake of one millionth of a second puts you 300 metres away! There is a bigger surprise. Because of Einstein’s relativity, the satellite clocks run about 38 microseconds a day faster than clocks on the ground. Engineers correct for it. Without that, your map would drift by about 10 kilometres every day.',
    },
    asks: [
      { q: 'delay(250) is how much of a second?', a: 'A quarter of a second.' },
      { q: 'A light is ON for 50 ms and OFF for 50 ms. How many blinks in one second?', a: 'One blink takes 100 ms, so there are 10 in a second: 10 hertz.' },
      { q: 'Why is delay a bad idea in a car’s brake system?', a: 'During delay the computer does nothing else, so it would not notice the brake pedal.' },
    ],
    mistakes: ['Thinking the number in delay is in seconds.', 'Forgetting the second delay, after LOW.', 'Putting the blink in setup, so it happens only once.'],
    homework: 'Measure your pulse for one minute. Work out the delay numbers for a light that beats like your heart.',
  },

  // ---------- 4 ----------
  {
    title: 'Variables: boxes that remember',
    steps: ['learn-vars-code', 'code-variable', 'bug-name'],
    hook: 'Your game shows a score, three lives and a name. Where does the computer keep them while you play? And what would happen if it forgot?',
    ideas: [
      { title: 'Memory', text: 'A variable is a named place in the chip’s memory. The Uno has only 2 kilobytes for variables. When the power goes off, they are forgotten. Your program stays, because it lives in a different memory.' },
      { title: 'The type is the size of the box', text: 'On an Uno an int holds whole numbers from −32768 to 32767. A byte holds 0 to 255. A float holds numbers with a decimal point. A long holds numbers up to about 2 billion.' },
      { title: 'Overflow', text: 'What if a number is too big for its box? It wraps around, like a car’s distance counter that jumps from 999999 to 000000. A byte that holds 255, plus 1, becomes 0.' },
      { title: 'const: a box with a lock', text: 'const int ledPin = 13; makes a box nobody can change. Engineers use it for pin numbers, so a typing mistake cannot change them.' },
    ],
    demos: [
      {
        title: 'A light that gets slower by itself',
        lines: [
          ['const int ledPin = 13;', 'A locked box for the pin number. If we move the wire, we change only this line.'],
          ['int wait = 100;', 'A normal box called wait. It starts with 100.'],
          ['void setup() {\n  pinMode(ledPin, OUTPUT);\n}', 'We use the name, not the number. The program reads like a sentence.'],
          ['void loop() {\n  digitalWrite(ledPin, HIGH);\n  delay(wait);', 'ON. How long? As long as the box says.'],
          ['  digitalWrite(ledPin, LOW);\n  delay(wait);', 'OFF for the same time.'],
          ['  wait = wait + 100;\n}', 'Read it from right to left: take what is in wait, add 100, and put the answer back. Watch the box while it runs.'],
        ],
        change: ['Start with 1000 and take 100 away each time. What happens at 0?', 'Multiply by 2 in place of adding. How fast does it grow?', 'Try to change ledPin inside loop. Read the error.'],
      },
      {
        title: 'Overflow: the box is too small',
        lines: [
          ['byte small = 250;', 'A byte can hold 0 to 255. We are already close to the top.'],
          ['void setup() {\n  Serial.begin(9600);\n}', 'Open the line to the computer, so we can see the number.'],
          ['void loop() {\n  Serial.println(small);', 'Show what is in the box.'],
          ['  small = small + 1;\n  delay(400);\n}', 'Add 1 each time. Before you press Run, ask the class: what comes after 255?'],
        ],
        change: ['Change byte to int. Does it still jump back to 0?'],
      },
    ],
    bug: {
      code: 'int blinkTime = 300;\n\nvoid setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(blinktime);\n  digitalWrite(13, LOW);\n  delay(blinkTime);\n}',
      ask: 'The compiler says it does not know one of the words. Which one?',
      why: 'blinktime has a small t. The box is called blinkTime. For the compiler those are two different names.',
      fixed: 'int blinkTime = 300;\n\nvoid setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(blinkTime);\n  digitalWrite(13, LOW);\n  delay(blinkTime);\n}',
    },
    high: {
      emoji: '🚀',
      title: 'A number too big for its box',
      text: 'In 1996 the first Ariane 5 rocket was lost less than 40 seconds after launch. Its program tried to put a very large speed number into a small box, a 16-bit integer, just like an int on your Uno. The number did not fit. The guidance computers stopped, and the rocket broke up. Three years later NASA lost the Mars Climate Orbiter because one team’s software used American units and the other expected metric units. The lesson: choose the right box, and write the unit in its name, like speedMetresPerSecond.',
    },
    asks: [
      { q: 'Which type do you choose for a temperature of 36.6?', a: 'float, because it has a decimal point.' },
      { q: 'A byte holds 255. We add 1. What is in it now?', a: '0. It wraps around: that is an overflow.' },
      { q: 'Why is delay(blinkTime) better than writing delay(300) ten times?', a: 'We change one line instead of ten, and the name tells people what the number means.' },
    ],
    mistakes: ['Using a different capital letter in the name.', 'Writing int again when changing the box: int wait = wait + 100; makes a new box.', 'Believing = means "is equal". It means "put into the box".'],
    homework: 'Design the variables for your favourite game: give a name, a type and a starting value for at least six.',
  },

  // ---------- 5 ----------
  {
    title: 'Pins that listen',
    steps: ['learn-read-code', 'code-upside', 'bug-ghost'],
    hook: 'Close your eyes. How do you know that someone touched your hand? A signal went to your brain. Today the Arduino gets its first sense. How does it feel a finger?',
    ideas: [
      { title: 'Input, process, output', text: 'Every smart machine does three things. It senses something, it decides, and it acts. Until now we only acted. From today our programs can sense.' },
      { title: 'Active LOW', text: 'With a pull-up, pressed is LOW and not pressed is HIGH. It feels upside down, but it is very common. Engineers call it active low.' },
      { title: 'Bouncing buttons', text: 'When a button closes, the metal bounces for a few milliseconds, like a ball. A fast computer may count one press as five! The fix is to wait about 20 to 50 milliseconds and look again. This is called debouncing.' },
      { title: 'Floating pins', text: 'A listening pin that is joined to nothing picks up electrical noise from the air, like an antenna. So every input needs something that holds it steady.' },
    ],
    demos: [
      {
        title: 'Count the presses',
        lines: [
          ['int count = 0;', 'A box for the number of presses.'],
          ['void setup() {\n  pinMode(2, INPUT_PULLUP);', 'Pin 2 listens. The pull-up holds it HIGH until someone presses.'],
          ['  Serial.begin(9600);\n}', 'We want to see the number on the screen.'],
          ['void loop() {\n  if (digitalRead(2) == LOW) {', 'Is pin 2 LOW? That means the button is pressed. Next time we look at if in detail.'],
          ['    count = count + 1;\n    Serial.println(count);', 'One more press: add 1 and show it.'],
          ['    delay(30);', 'A short wait, until the button has stopped bouncing.'],
          ['    while (digitalRead(2) == LOW) {\n    }', 'Stay here as long as the finger is down. Without this, one long press would count many times.'],
          ['  }\n}', 'Press Run, then hold and let go of the button on the right.'],
        ],
        change: ['Delete the while part, and hold the button. What happens to the count?', 'Print a message after 10 presses.'],
      },
    ],
    bug: {
      code: 'void setup() {\n  pinMode(2, INPUT);\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, digitalRead(2));\n}',
      ask: 'Run it and do not touch the button. The lamp flickers like a ghost. Which word is wrong?',
      why: 'INPUT only listens. While the button is open, nothing holds the pin, so it floats and reads noise. INPUT_PULLUP holds it HIGH.',
      fixed: 'void setup() {\n  pinMode(2, INPUT_PULLUP);\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, digitalRead(2));\n}',
      floating: true,
    },
    high: {
      emoji: '🪂',
      title: 'Did we touch the ground?',
      text: 'In 1999 NASA’s Mars Polar Lander was lost during its landing. Sensors in its legs told the computer when the legs touched the ground, so it could stop the engines. Investigators think the jolt of the legs folding out gave a short false signal, high above Mars. The software believed it and probably switched the engines off too early. It is the same problem as a bouncing button! Today important signals are checked more than once, and often with two or three sensors.',
    },
    asks: [
      { q: 'With INPUT_PULLUP, what does the pin read when the button is pressed?', a: 'LOW, because the button joins the pin to GND.' },
      { q: 'What is debouncing?', a: 'Waiting a few milliseconds and checking again, so one press is counted once.' },
      { q: 'How could a lander make sure that it has really landed?', a: 'Check the signal several times, use more than one sensor, and compare it with the measured height.' },
    ],
    mistakes: ['Expecting HIGH when the button is pressed.', 'Writing INPUT PULLUP without the underscore _.', 'Wiring both button wires to legs that are already joined inside.'],
    homework: 'List ten inputs of a smartphone. What does each one sense?',
  },

  // ---------- 6 ----------
  {
    title: 'Decisions: if and else',
    steps: ['learn-if-code', 'code-button', 'bug-equals'],
    hook: 'If it rains, you take an umbrella. Else you leave it at home. How many decisions did you make before school today? Let us give the Arduino the power to decide.',
    ideas: [
      { title: 'True or false', text: 'Every question in an if has only two answers: true or false. This is called Boolean logic, after the mathematician George Boole. He described it in the 1800s, long before computers.' },
      { title: 'AND, OR, NOT', text: '&& means AND: both must be true. || means OR: one is enough. ! means NOT: it turns the answer around. With these three you can describe any rule.' },
      { title: 'More than two choices', text: 'else if adds another question. The board checks from top to bottom and takes the first one that is true. So the order of the questions matters.' },
      { title: 'One = or two?', text: 'One = puts a number into a box. Two == ask a question. Mixing them up is one of the oldest mistakes in programming, even for experts.' },
    ],
    demos: [
      {
        title: 'A safe machine: two buttons, two hands',
        lines: [
          ['void setup() {\n  pinMode(2, INPUT_PULLUP);\n  pinMode(3, INPUT_PULLUP);', 'Two buttons, far apart. A factory press works like this, so both hands are away from danger.'],
          ['  pinMode(13, OUTPUT);\n  pinMode(12, OUTPUT);\n}', 'Pin 13 is the machine. Pin 12 is a warning light.'],
          ['void loop() {\n  bool left = digitalRead(2) == LOW;\n  bool right = digitalRead(3) == LOW;', 'Two boxes that hold true or false: is each button pressed?'],
          ['  if (left && right) {\n    digitalWrite(13, HIGH);\n    digitalWrite(12, LOW);', 'Both pressed? Only then does the machine run.'],
          ['  } else if (left || right) {\n    digitalWrite(13, LOW);\n    digitalWrite(12, HIGH);', 'Only one pressed? The machine stops and the warning light comes on.'],
          ['  } else {\n    digitalWrite(13, LOW);\n    digitalWrite(12, LOW);\n  }\n}', 'No button: everything is off. Press Run and test all four cases.'],
        ],
        change: ['Make a table on the board with the four cases. Fill it in before you test.', 'Change && to ||. Why is the machine dangerous now?', 'Swap the first two questions. Which case is never reached?'],
      },
    ],
    bug: {
      code: 'int button = 0;\n\nvoid setup() {\n  pinMode(2, INPUT_PULLUP);\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  button = digitalRead(2);\n  if (button = HIGH) {\n    digitalWrite(13, LOW);\n  } else {\n    digitalWrite(13, HIGH);\n  }\n}',
      ask: 'The light should come on when we press. It never does. Look very carefully at the if line.',
      why: 'button = HIGH puts 1 into the box. 1 counts as true, so the first part always runs. The question needs two equals signs: button == HIGH.',
      fixed: 'int button = 0;\n\nvoid setup() {\n  pinMode(2, INPUT_PULLUP);\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  button = digitalRead(2);\n  if (button == HIGH) {\n    digitalWrite(13, LOW);\n  } else {\n    digitalWrite(13, HIGH);\n  }\n}',
    },
    high: {
      emoji: '🚀',
      title: 'A rocket that decides to land',
      text: 'When a Falcon 9 booster comes back to Earth, it flies and lands by itself. Its computer asks thousands of questions, many times a second. Are we too far to the left? Are we falling too fast? Is the engine healthy? There is even a rule for trouble: on the way down the booster aims beside the landing place first, and moves onto it only if everything works. If something is wrong, it falls into the sea and nobody is hurt. Engineers call this fail-safe.',
    },
    asks: [
      { q: 'When is (left && right) true?', a: 'Only when both left and right are true.' },
      { q: 'What is the difference between = and ==?', a: '= puts a value into a box. == asks whether two things are equal.' },
      { q: 'What should a robot do if its sensor gives no answer? Why?', a: 'Choose the safe action, usually stop. That is fail-safe design.' },
    ],
    mistakes: ['Writing one = inside the if.', 'Putting a ; directly after if ( ), which ends the if too early.', 'Forgetting that pressed means LOW.'],
    homework: 'Write the if and else rules for a pedestrian traffic light, including the button.',
  },

  // ---------- 7 ----------
  {
    title: 'Measuring: how much, not just yes or no',
    steps: ['code-night'],
    hook: 'Is it dark outside? Yes or no? Now tell me how dark it is. The second question is harder. Real life is full of "how much". How can a chip that knows only 0 and 1 measure it?',
    ideas: [
      { title: 'Analog to digital', text: 'An analog-to-digital converter, or ADC, measures a voltage and gives a number. The Uno’s ADC has 10 bits. That makes 1024 steps, from 0 to 1023.' },
      { title: 'From number back to volts', text: 'One step is 5 volts divided by 1023: about 0.005 volts. So a reading of 512 is about 2.5 volts. This formula works for every analog sensor.' },
      { title: 'Threshold', text: 'The number where our decision changes is called the threshold. There is no perfect one. You measure in the real room, and choose a number between dark and bright.' },
      { title: 'Two thresholds stop the flicker', text: 'At sunset the reading jumps around the threshold, and the lamp flickers. Use two numbers: ON below 300, OFF above 400. In between, nothing changes. Engineers call it hysteresis, and your fridge does it too.' },
    ],
    demos: [
      {
        title: 'A street light that does not flicker',
        lines: [
          ['const int DARK = 300;\nconst int BRIGHT = 400;', 'Two thresholds with clear names.'],
          ['void setup() {\n  pinMode(13, OUTPUT);\n  Serial.begin(9600);\n}', 'A lamp on pin 13, and a line to the computer.'],
          ['void loop() {\n  int light = analogRead(A0);', 'Measure the light. We get a number from 0 to 1023.'],
          ['  Serial.println(light);', 'Show it. Always look at the real numbers before you choose a threshold.'],
          ['  if (light < DARK) {\n    digitalWrite(13, HIGH);\n  }', 'Darker than 300? Lamp on.'],
          ['  if (light > BRIGHT) {\n    digitalWrite(13, LOW);\n  }', 'Brighter than 400? Lamp off. Between 300 and 400, we leave it as it is.'],
          ['  delay(200);\n}', 'Five measurements a second are enough. Press Run and move the slider slowly.'],
        ],
        change: ['Set both numbers to 300 and move the slider around 300.', 'Show volts: use Serial.println(light * 5.0 / 1023);', 'Add a second lamp on pin 12 for when it is very dark: below 100.'],
      },
    ],
    bug: {
      code: 'void setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  int light = analogRead(A0);\n  if (light > 300) {\n    digitalWrite(13, HIGH);\n  } else {\n    digitalWrite(13, LOW);\n  }\n  delay(100);\n}',
      ask: 'This night light shines in the daytime and is off at night. One sign is wrong.',
      why: 'Dark gives a small number. light > 300 is true when it is bright. The sign must point the other way: light < 300.',
      fixed: 'void setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  int light = analogRead(A0);\n  if (light < 300) {\n    digitalWrite(13, HIGH);\n  } else {\n    digitalWrite(13, LOW);\n  }\n  delay(100);\n}',
    },
    high: {
      emoji: '☀️',
      title: 'Touching the Sun',
      text: 'NASA’s Parker Solar Probe flies closer to the Sun than any other spacecraft. A heat shield protects it. The front of the shield gets hotter than 900 degrees, while the instruments behind it stay close to room temperature. Small light sensors sit near the edge of the shadow. If one of them sees sunlight, the probe is tilting, and the computer turns it back at once. A message from Earth would take minutes: much too late. So the probe protects itself with the idea you learned today: measure the light, compare it, and act.',
    },
    asks: [
      { q: 'analogRead gives 1023. How many volts is that?', a: 'About 5 volts.' },
      { q: 'What is a threshold?', a: 'The number where the decision changes.' },
      { q: 'Why does a street light need two thresholds?', a: 'So it does not flicker at sunset when the reading jumps up and down.' },
    ],
    mistakes: ['Using digitalRead for a light sensor.', 'Turning < and > around.', 'Choosing a threshold without looking at the real numbers.'],
    homework: 'Find three machines at home that measure "how much". What could their threshold be?',
  },

  // ---------- 8 ----------
  {
    title: 'Repeating with for',
    steps: ['learn-for-code', 'code-countdown', 'bug-forever'],
    hook: 'Write "I love coding" 100 times on the board. No? A computer does not get bored, but you do not want to type it 100 times either. How do we say "do this 100 times"?',
    ideas: [
      { title: 'Why we start at 0', text: 'Programmers often count 0, 1, 2. The box i then shows how many rounds are already finished. Five rounds are 0, 1, 2, 3, 4.' },
      { title: 'Off by one', text: 'Is it i < 5 or i <= 5? The first gives 5 rounds, the second gives 6. This mistake is so common that it has its own name: the off-by-one error.' },
      { title: 'Counting down', text: 'for (int i = 10; i > 0; i--) starts at 10 and takes 1 away each round. That is a real countdown.' },
      { title: 'for or while?', text: 'Use for when you know how many times. Use while when you wait for something to happen, such as a button press.' },
      { title: 'A dog that watches the loop', text: 'A program can get stuck in an endless loop. Many machines have a watchdog timer: if the program does not report back in time, it restarts the computer.' },
    ],
    demos: [
      {
        title: 'A real countdown, from 10 to lift-off',
        lines: [
          ['void setup() {\n  pinMode(13, OUTPUT);\n  Serial.begin(9600);', 'A launch happens once, so we write it in setup.'],
          ['  for (int i = 10; i > 0; i--) {', 'Start at 10. Keep going while i is bigger than 0. After each round, take 1 away.'],
          ['    Serial.println(i);', 'Show the number.'],
          ['    digitalWrite(13, HIGH);\n    delay(100);\n    digitalWrite(13, LOW);', 'A short flash for every number.'],
          ['    delay(i * 50);\n  }', 'The wait depends on i. The numbers get smaller, so the flashes come faster and faster!'],
          ['  digitalWrite(13, HIGH);\n  Serial.println("Lift-off!");\n}', 'The loop has finished. The light stays on.'],
          ['void loop() {\n}', 'Nothing to repeat. Let the class count out loud, then press Run.'],
        ],
        change: ['Change i > 0 to i >= 0. What is the last number now?', 'Count down in steps of 2: use i = i - 2.', 'Count up from 1 to 5 in place of down.'],
      },
      {
        title: 'For fast learners: fade a light',
        lines: [
          ['void setup() {\n  pinMode(9, OUTPUT);\n}', 'Pin 9 has a wave sign ~. It can make a light half bright.'],
          ['void loop() {\n  for (int i = 0; i <= 255; i = i + 5) {', '256 brightness steps, from 0 to 255. We jump 5 at a time.'],
          ['    analogWrite(9, i);\n    delay(30);\n  }', 'Set the brightness to i, then wait a moment.'],
          ['  for (int i = 255; i >= 0; i = i - 5) {\n    analogWrite(9, i);\n    delay(30);\n  }\n}', 'And back down. The light breathes!'],
        ],
        change: ['Try doing this without for. How many lines would you need?'],
      },
    ],
    bug: {
      code: 'void setup() {\n  Serial.begin(9600);\n  for (int i = 1; i < 5; i++) {\n    Serial.println(i);\n  }\n}\n\nvoid loop() {\n}',
      ask: 'We want to count 1, 2, 3, 4, 5. One number is missing. Why?',
      why: 'i < 5 stops before 5. We need i <= 5. It is an off-by-one error.',
      fixed: 'void setup() {\n  Serial.begin(9600);\n  for (int i = 1; i <= 5; i++) {\n    Serial.println(i);\n  }\n}\n\nvoid loop() {\n}',
    },
    high: {
      emoji: '🚀',
      title: 'Ten, nine, eight…',
      text: 'A launch countdown is not just for show. In every step, computers check something: fuel, pressure, batteries, wind. For the Space Shuttle, the computers on the ground handed control to the Shuttle’s own computers 31 seconds before launch. If any check failed, the count stopped by itself, even in the last seconds. It is a loop with a question in every round: is everything still good? If not, stop.',
    },
    asks: [
      { q: 'How many rounds does for (int i = 0; i < 10; i++) make?', a: '10 rounds: 0 to 9.' },
      { q: 'What is wrong with for (int i = 0; i < 5; i--)?', a: 'i gets smaller and never reaches 5, so the loop does not stop as planned.' },
      { q: 'What does a watchdog timer do?', a: 'It restarts the computer when the program is stuck.' },
    ],
    mistakes: ['Using commas in place of the two semicolons inside the brackets.', 'Putting a ; after the closing ), so the loop repeats nothing.', 'Mixing up i++ and i--.'],
    homework: 'Write a for loop that prints the 7 times table from 7 to 70.',
  },

  // ---------- 9 ----------
  {
    title: 'Patterns, Morse code and your own functions',
    steps: ['code-sos'],
    hook: 'Your torch is the only thing that works, and the rescue ship is far away. How do you say "help" with light? People solved this more than 150 years ago, with short and long signals.',
    ideas: [
      { title: 'Morse code', text: 'Morse code turns letters into short and long signals. S is three short, O is three long. It was made for the telegraph, one of the first ways to send messages by electricity.' },
      { title: 'Binary', text: 'Computers do the same with 0 and 1. In the ASCII code the letter A is the number 65, in binary 01000001. Everything on your screen is a long pattern of two signs.' },
      { title: 'Your own function', text: 'If you write the same lines again and again, give them a name. void flash(int time) makes a new instruction called flash. setup and loop are functions too!' },
      { title: 'Break big problems into small ones', text: 'SOS is S, O, S. One S is three flashes. One flash is on, wait, off, wait. Engineers solve huge problems like this, one small piece at a time.' },
    ],
    demos: [
      {
        title: 'Teach the Arduino a new word: flash',
        lines: [
          ['void flash(int time) {', 'We make our own instruction. Its name is flash. The box time gets a number when we use it.'],
          ['  digitalWrite(13, HIGH);\n  delay(time);\n  digitalWrite(13, LOW);\n  delay(200);\n}', 'This is what flash means: on for that time, then off for a moment.'],
          ['void letterS() {\n  for (int i = 0; i < 3; i++) {\n    flash(200);\n  }\n}', 'The letter S is three short flashes. Look: our new word is used inside another new word.'],
          ['void letterO() {\n  for (int i = 0; i < 3; i++) {\n    flash(600);\n  }\n}', 'The letter O: three long flashes.'],
          ['void setup() {\n  pinMode(13, OUTPUT);\n}', 'Pin 13 gives power, as always.'],
          ['void loop() {\n  letterS();\n  letterO();\n  letterS();\n  delay(1500);\n}', 'Now read loop: S, O, S, wait. It is almost plain English! Press Run.'],
        ],
        change: ['Make the letter E (one short) or T (one long).', 'Send your own initials. Look up the Morse code together.', 'Change the speed of everything. Where is the best place to do that?'],
      },
    ],
    bug: {
      code: 'void flash(int time) {\n  digitalWrite(13, HIGH);\n  delay(200);\n  digitalWrite(13, LOW);\n  delay(200);\n}\n\nvoid setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  flash(200);\n  flash(1000);\n  delay(1000);\n}',
      ask: 'One flash should be short and one long. Both are short. What did the function forget?',
      why: 'The function gets a number in the box time, but never uses it. It always waits 200. It must say delay(time).',
      fixed: 'void flash(int time) {\n  digitalWrite(13, HIGH);\n  delay(time);\n  digitalWrite(13, LOW);\n  delay(200);\n}\n\nvoid setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  flash(200);\n  flash(1000);\n  delay(1000);\n}',
    },
    high: {
      emoji: '📡',
      title: 'A whisper from outside the solar system',
      text: 'Voyager 1 was launched in 1977. It is the most distant thing people have ever built. It still sends us patterns of 0s and 1s by radio, with a transmitter of about 23 watts, similar to a small light bulb. The signal travels at the speed of light and still needs more than 22 hours to reach us. It normally sends only 160 bits a second, while your home internet can send many millions. Long ago, engineers chose simple patterns with extra check bits, so mistakes on the way can be repaired.',
    },
    asks: [
      { q: 'Why do we write our own functions?', a: 'To give repeated lines a name. The program gets shorter, clearer and easier to change.' },
      { q: 'What is the number in flash(600) used for?', a: 'It goes into the box time, and tells the function how long the light stays on.' },
      { q: 'How are Morse code and binary alike?', a: 'Both build every message from just two signs.' },
    ],
    mistakes: ['Writing one function inside another function’s brackets.', 'Forgetting the ( ) when using a function: letterS; does nothing.', 'Using the same wait between flashes and between letters, so it cannot be read.'],
    homework: 'Write your name in Morse code, then plan the functions you need to send it.',
  },

  // ---------- 10 ----------
  {
    title: 'The board talks back: Serial',
    steps: ['learn-serial-code', 'code-hello', 'bug-serial'],
    hook: 'Your program does something strange. You cannot look inside the chip. A doctor has the same problem with a patient. What does the doctor do? Ask questions and measure!',
    ideas: [
      { title: 'One bit after another', text: 'Serial means one after another, like people walking through a narrow door. The bits travel on one wire, in a line. USB means Universal Serial Bus.' },
      { title: 'Baud', text: '9600 baud means 9600 signals a second. One letter needs 10 of them: a start, 8 bits, and a stop. So we can send about 960 letters a second. Both sides must use the same speed.' },
      { title: 'Debugging', text: 'Finding mistakes is called debugging. The best tool is simple: print what is in your boxes, and compare it with what you expected.' },
      { title: 'Good messages', text: 'A number alone, like 412, tells us little. "Light: 412" is better. Engineers add a name, a unit and a time to every message.' },
    ],
    demos: [
      {
        title: 'A health report from the board',
        lines: [
          ['int reports = 0;', 'A box that counts the reports.'],
          ['void setup() {\n  Serial.begin(9600);\n  Serial.println("System check");\n}', 'Open the line first, then send a title. It appears once.'],
          ['void loop() {\n  reports = reports + 1;', 'A new report: add 1.'],
          ['  Serial.print("Report ");\n  Serial.print(reports);', 'print stays on the same line. Words go in quotes. The box has no quotes.'],
          ['  Serial.print(": sensor = ");\n  Serial.print(analogRead(A0));', 'Add the measurement, with its name.'],
          ['  Serial.print(", time = ");\n  Serial.print(millis() / 1000);\n  Serial.println(" s");', 'And the time in seconds. println ends the line.'],
          ['  delay(1000);\n}', 'One report every second. Press Run and move the slider.'],
        ],
        change: ['Put quotes around reports in Serial.print(reports). What is printed now?', 'Change every print to println. Why is it hard to read?', 'Print WARNING when the sensor is above 800.'],
      },
      {
        title: '🧲 A bicycle computer with a magnet',
        lines: [
          ['long last = 0;\nint before = HIGH;', 'Two boxes: when the magnet passed the last time, and what the switch said before.'],
          ['void setup() {\n  pinMode(2, INPUT_PULLUP);\n  Serial.begin(9600);\n}', 'The magnet switch is on pin 2. It works like a button: magnet near means LOW.'],
          ['void loop() {\n  int now = digitalRead(2);', 'What does the switch say now?'],
          ['  if (before == HIGH && now == LOW) {', 'It was HIGH and now it is LOW: the magnet has just arrived. That is one turn of the wheel.'],
          ['    long gap = millis() - last;\n    last = millis();', 'How many milliseconds did this turn take? Then remember the time for the next turn.'],
          ['    Serial.print("Speed: ");\n    Serial.print(7200 / gap);\n    Serial.println(" km/h");\n  }', 'One turn is 2 metres. 2 metres in one millisecond would be 7200 kilometres an hour, so we divide 7200 by the time.'],
          ['  before = now;\n  delay(5);\n}', 'Remember the switch for the next round. Press Run, then tap the button on pin 2 like a magnet passing by.'],
        ],
        change: ['Tap the button faster. What happens to the speed?', 'A small bicycle wheel goes only 1 metre in one turn. Which number must change?', 'The very first speed is wrong. Why? (There was no turn before it.)'],
      },
    ],
    bug: {
      code: 'int score = 7;\n\nvoid setup() {\n  Serial.begin(9600);\n  Serial.print("Your score is ");\n  Serial.println("score");\n}\n\nvoid loop() {\n}',
      ask: 'We want to see "Your score is 7". What do we see, and why?',
      why: 'With quotes, score is just a word, so the word itself is printed. Without quotes the board opens the box and prints 7.',
      fixed: 'int score = 7;\n\nvoid setup() {\n  Serial.begin(9600);\n  Serial.print("Your score is ");\n  Serial.println(score);\n}\n\nvoid loop() {\n}',
    },
    high: {
      emoji: '🛠️',
      title: 'Repairing a computer 24 billion kilometres away',
      text: 'Spacecraft send home health reports called telemetry: temperatures, voltages, error messages. In November 2023 Voyager 1 suddenly sent data that made no sense. Engineers asked it for a copy of its memory. In that copy they found the cause: one broken memory chip. They cut the program into pieces, moved it to other parts of the old memory, and in April 2024 they could read its health reports again. They debugged a computer from the 1970s by radio, and waited almost two days for every answer!',
    },
    asks: [
      { q: 'What is the difference between Serial.print and Serial.println?', a: 'println starts a new line after the text. print stays on the same line.' },
      { q: 'Serial.println("x") or Serial.println(x): which shows the number in the box?', a: 'Serial.println(x), without quotes.' },
      { q: 'What is telemetry?', a: 'Measurements and health reports sent from far away.' },
    ],
    mistakes: ['Forgetting Serial.begin(9600); in setup.', 'Putting a variable inside quotes.', 'Printing without a delay, so the screen fills too fast to read.'],
    homework: 'Design a health report for your bicycle or your school bag: which five things would you measure?',
  },

  // ---------- 11 ----------
  {
    title: 'Reading a knob: from sensor to action',
    steps: ['code-knob'],
    hook: 'Turn the volume up slowly. The speaker does not know your finger. It only knows a number. How does the turn of a knob become a number, and how does the number become sound?',
    ideas: [
      { title: 'map: change the scale', text: 'A knob gives 0 to 1023, but brightness goes from 0 to 255. map(value, 0, 1023, 0, 255) stretches one scale onto the other, like changing centimetres into inches.' },
      { title: 'Sampling', text: 'A computer does not watch all the time. It takes a measurement again and again. Music on a CD is measured 44,100 times a second, and your ear hears a smooth song.' },
      { title: 'Noise and averages', text: 'Real sensors are never perfectly still: 511, 513, 512. Take several measurements and use the average. The result is much calmer.' },
      { title: 'PWM: half power by switching fast', text: 'analogWrite switches the pin on and off hundreds of times a second. On for half the time looks like half brightness. Electric cars control their motors with the same idea.' },
    ],
    demos: [
      {
        title: 'A dimmer with a steady hand',
        lines: [
          ['void setup() {\n  pinMode(9, OUTPUT);\n  Serial.begin(9600);\n}', 'Pin 9 can dim a light. Serial shows us the numbers.'],
          ['void loop() {\n  long sum = 0;', 'A box for adding up. It is a long, so a big sum fits.'],
          ['  for (int i = 0; i < 10; i++) {\n    sum = sum + analogRead(A0);\n    delay(2);\n  }', 'Measure ten times and add everything together.'],
          ['  int knob = sum / 10;', 'Divide by 10. That is the average: small jumps disappear.'],
          ['  int bright = map(knob, 0, 1023, 0, 255);', 'Change the scale: 0 to 1023 becomes 0 to 255.'],
          ['  analogWrite(9, bright);\n  Serial.println(bright);\n  delay(50);\n}', 'Sense, calculate, act. Press Run and turn the knob.'],
        ],
        change: ['Turn the scale around: map(knob, 0, 1023, 255, 0).', 'Use the knob for the speed of a blinking light.', 'Switch on a warning light on pin 13 when the knob is above 900.'],
      },
    ],
    bug: {
      code: 'void setup() {\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  int knob = digitalRead(A0);\n  Serial.println(knob);\n  delay(200);\n}',
      ask: 'We turn the knob all the way, but we only see 0 and 1. Which instruction is wrong?',
      why: 'digitalRead knows only HIGH or LOW, 1 or 0. To measure how much, we need analogRead.',
      fixed: 'void setup() {\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  int knob = analogRead(A0);\n  Serial.println(knob);\n  delay(200);\n}',
    },
    high: {
      emoji: '🦾',
      title: 'A surgeon’s robot hand',
      text: 'In robotic surgery the surgeon sits at a desk and moves two controls. Sensors turn each movement into numbers many times a second. The computer filters out the tiny shaking that every human hand has, and changes the scale, so a large movement of the hand becomes a very small movement of the instrument. Measure, average, map, act: the same steps as your dimmer. The big robot arm on the International Space Station is driven with hand controllers too.',
    },
    asks: [
      { q: 'map(512, 0, 1023, 0, 255) gives about what number?', a: 'About 127: half of the scale.' },
      { q: 'Why do we take the average of ten measurements?', a: 'To remove the small random jumps, called noise.' },
      { q: 'How does analogWrite make a light half bright?', a: 'It switches the pin on and off very fast. The light is on for half of the time.' },
    ],
    mistakes: ['Using digitalRead on the knob.', 'Sending a number up to 1023 to analogWrite, which goes only to 255.', 'Using analogWrite on a pin without the ~ sign.'],
    homework: 'Where does a car measure "how much"? Find five places and say what the computer does with each number.',
  },
]
