import { add, buttons, buzzer, gt, high, hush, knob, lcd, leds, lightSensor, lt, motor, now, off, on, pressed, print, pwm, read, rgb, screen, sensor, set, temp, tone, wait, when } from '../book/kit'
import { dht, humidity, rainSensor, tones } from './kit'
import type { CourseMonth } from './kit'

// ======================================================================
// 🤖 Class 8, "Measure": months 1 to 4. Loops, the Serial Monitor, knobs, and the weather.
// ======================================================================

const bar5: [string, 'red' | 'yellow' | 'green' | 'blue' | 'white'][] = [['D9', 'red'], ['D10', 'yellow'], ['D11', 'green'], ['D12', 'blue'], ['D13', 'white']]
const FIVE_OUT = `  for (int p = 9; p <= 13; p++) {
    pinMode(p, OUTPUT);
  }`
const tap = (pin: string, times: number) => Array.from({ length: times }, () => [{ press: pin, secs: 0.2 }, { press: null, secs: 0.6 }]).flat()

export const MONTHS_A: CourseMonth[] = [
  {
    title: 'Loops and light shows',
    emoji: '🎆',
    weeks: [
      [
        'A loop that counts pins',
        {
          title: 'Fill the light bar',
          pieces: [leds(bar5)],
          code: 'five lights with one loop, not with five lines',
          how: 'for (int p = 9; p <= 13; p++) { digitalWrite(p, HIGH); delay(200); } Then a second loop that switches them all off. The pinMode lines can use a loop too.',
          sketch: `void setup() {
${FIVE_OUT}
}

void loop() {
  for (int p = 9; p <= 13; p++) {
    digitalWrite(p, HIGH);
    delay(200);
  }
  for (int p = 9; p <= 13; p++) {
    digitalWrite(p, LOW);
  }
  delay(500);
}
`,
          typed: ['for', 'digitalWrite'],
          tests: [['One, two, three, four, five', 'Press Start and watch the bar fill.', ['litCount:1', 'litCount:3', 'litCount:5']], ['All dark again', 'The second loop empties it.', ['!lit+@litCount:5']]],
          explore: ['Let the bar empty from the top, light by light.', 'Count in steps of 2: p += 2. Which lights are left out?', 'How many lines would you need for 100 lights without a loop?'],
          learn: [
            ['The counter is the pin', 'p runs through 9, 10, 11, 12, 13. In each round digitalWrite(p, HIGH) means a different pin.', 'codeFor'],
            ['Pins next to each other', 'This trick needs pins in a row. A good wiring plan makes the code shorter.', 'parallel'],
          ],
          ask: ['How often does for (int p = 9; p <= 13; p++) run?', ['5 times', '4 times', '13 times'], 0, '13 − 9 + 1 = 5.'],
        },
        {
          title: 'The running light of a robot',
          pieces: [leds(bar5)],
          code: 'one light runs there and back without a break',
          how: 'First loop: p from 9 to 13: HIGH, delay(90), LOW. Second loop: p from 12 down to 10 (p--).',
          sketch: `void setup() {
${FIVE_OUT}
}

void loop() {
  for (int p = 9; p <= 13; p++) {
    digitalWrite(p, HIGH);
    delay(90);
    digitalWrite(p, LOW);
  }
  for (int p = 12; p >= 10; p--) {
    digitalWrite(p, HIGH);
    delay(90);
    digitalWrite(p, LOW);
  }
}
`,
          typed: ['for', 'digitalWrite'],
          tests: [['Only one light at a time, in all five colours', 'Press Start.', ['litOnly:red', 'litOnly:yellow', 'litOnly:green', 'litOnly:blue', 'litOnly:white']]],
          explore: ['Leave a tail: switch off the light before the last one.', 'Change the second loop to 13 … 9. What looks wrong at the ends?', 'Let it speed up and slow down like a swing.'],
          learn: [
            ['p-- counts down', 'It starts at 12 and stops at 10, so that no light comes twice in a row at the ends.', 'codeFor'],
            ['Start, end, step', 'Draw the numbers on paper before you type: 9 10 11 12 13 12 11 10 | 9 10 …', 'codeStepBlink'],
          ],
          ask: ['Why does the way back leave out 13 and 9?', ['They would shine twice in a row', 'These pins cannot do it', 'To save power'], 0, '13 was the last light of the first loop, and 9 comes next.'],
        },
        {
          hook: 'A shop sign has 200 lamps. Who wants to type 200 lines? And 200 more to switch them off?',
          ideas: [['Variables as addresses', 'So far a variable was an amount. Now it is an address: which pin?'], ['DRY', 'Programmers say: do not repeat yourself. If you copy a line three times, look for a loop.']],
          high: ['🏟️', 'Screens as big as a field', 'A stadium screen has millions of small LEDs. A program runs through rows and columns with one loop inside another, many times a second.'],
          asks: [['What changes if the wires are on pins 2, 5, 7, 8, 12?', 'A simple counter does not work. You need a list, and you will meet lists later.'], ['What is p after the first loop?', '14: the first number for which the question is false.']],
          mistakes: ['p < 13: the last light stays dark.', 'A ; right after for ( … ): the loop does nothing.'],
          home: 'Find three places where somebody does the same thing for many items in a row. Describe each one as a for loop.',
        },
      ],
      [
        'A loop inside a loop',
        {
          title: 'SOS with loops',
          pieces: [leds([['D13', 'white', 'torch']]), buzzer('D8')],
          code: 'three short, three long, three short',
          how: 'Three for loops one after the other. Short = 150 ms, long = 450 ms, gap = 150 ms. Switch the LED and tone(8, 700) together.',
          sketch: `int dot = 150;

void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  for (int i = 0; i < 3; i++) {
    digitalWrite(13, HIGH);
    tone(8, 700);
    delay(dot);
    digitalWrite(13, LOW);
    noTone(8);
    delay(dot);
  }
  for (int i = 0; i < 3; i++) {
    digitalWrite(13, HIGH);
    tone(8, 700);
    delay(dot * 3);
    digitalWrite(13, LOW);
    noTone(8);
    delay(dot);
  }
  for (int i = 0; i < 3; i++) {
    digitalWrite(13, HIGH);
    tone(8, 700);
    delay(dot);
    digitalWrite(13, LOW);
    noTone(8);
    delay(dot);
  }
  delay(1000);
}
`,
          typed: ['for', 'tone'],
          tests: [['Light and sound together', 'Press Start. Can you hear … --- …?', ['lit:white+tone:700', '!lit+!sound+@sound']]],
          explore: ['Send your initials in Morse code.', 'Change only the variable dot: the whole message gets faster.', 'The same block appears three times. How could one loop with an if do it all?'],
          learn: [
            ['An old digital code', 'Morse code uses only short and long. With it, ships called for help long before there were phones.', 'codeMs'],
            ['One number rules the rhythm', 'A long sign is exactly three short ones. If dot changes, everything stays in proportion.', 'codeVariable'],
          ],
          ask: ['dot is 100. How long is a long sign?', ['300 ms', '100 ms', '3 ms'], 0, 'dot * 3.'],
        },
        {
          title: 'A show in two acts',
          pieces: [leds(bar5)],
          code: 'act 1: run 3 times. Act 2: all blink 4 times',
          how: 'Act 1: for (int r = 0; r < 3; r++) { for (int p = 9; p <= 13; p++) { … } }. Act 2: for (int b = 0; b < 4; b++) { all on, delay, all off, delay }.',
          sketch: `void setup() {
${FIVE_OUT}
}

void loop() {
  // act 1: run three times
  for (int r = 0; r < 3; r++) {
    for (int p = 9; p <= 13; p++) {
      digitalWrite(p, HIGH);
      delay(70);
      digitalWrite(p, LOW);
    }
  }
  // act 2: all together, four times
  for (int b = 0; b < 4; b++) {
    for (int p = 9; p <= 13; p++) {
      digitalWrite(p, HIGH);
    }
    delay(200);
    for (int p = 9; p <= 13; p++) {
      digitalWrite(p, LOW);
    }
    delay(200);
  }
}
`,
          typed: ['for'],
          tests: [['Act 1: a single running light', 'Press Start.', ['litCount:1', 'litOnly:green']], ['Act 2: all five together', 'Wait for the finale.', ['litCount:5', '!lit+@litCount:5']]],
          explore: ['Write a third act.', 'How often does digitalWrite run in act 1? Work it out first.', 'Set the show to music with a steady beat.'],
          learn: [
            ['Like the hands of a clock', 'The inner loop is the minute hand: it goes all the way round. Then the outer loop, the hour hand, takes one step.', 'codeFor'],
            ['Multiply', 'Outer 3 times, inner 5 times: the inside runs 3 × 5 = 15 times.', 'codeFor'],
          ],
          ask: ['Outer loop 4 times, inner loop 6 times. How often does the inside run?', ['24', '10', '6'], 0, '4 × 6.'],
        },
        {
          hook: 'How many times does the second hand of a clock tick while the hour hand goes round once? This is a loop in a loop in a loop.',
          ideas: [['Nested loops', 'Weeks have days, days have hours, hours have minutes. Nesting is everywhere.'], ['Comments as a plan', 'Write the acts as comments first. Then fill each one with code.']],
          high: ['🚢', 'SOS from the Titanic', 'In 1912 the radio operators of the Titanic sent SOS and the older signal CQD for hours. A ship that heard them saved about 700 people.'],
          asks: [['How many ticks are in 12 hours?', '12 × 60 × 60 = 43,200.'], ['Why do the two loops need different names for their counters?', 'So that the inner one does not change the counter of the outer one.']],
          mistakes: ['The same counter i inside and outside.', 'Brackets { } closed in the wrong place. Indent your code!'],
          home: 'Print the seats of a cinema on paper: rows A to E, seats 1 to 8. Describe it as two loops.',
        },
      ],
      [
        'Fades and sirens',
        {
          title: 'Siren that slides',
          pieces: [buzzer('D8')],
          code: 'the tone climbs and falls without jumps',
          how: 'for (int f = 500; f <= 1200; f += 20) { tone(8, f); delay(10); } Then the same downwards with f -= 20.',
          sketch: `void setup() {
}

void loop() {
  for (int f = 500; f <= 1200; f += 20) {
    tone(8, f);
    delay(10);
  }
  for (int f = 1200; f >= 500; f -= 20) {
    tone(8, f);
    delay(10);
  }
}
`,
          typed: ['for', 'tone'],
          tests: [['Many different notes', 'Press Start. It must slide, not jump.', tones(6)]],
          explore: ['Make a slow, sad siren and a nervous one.', 'A bird: from 2000 to 3000 in very quick steps.', 'Work out how long one round takes. Then measure it.'],
          learn: [
            ['Loops count anything', 'Here the counter is a frequency. It starts at 500, ends at 1200, and takes steps of 20.', 'codeFor'],
            ['Why do sirens slide?', 'Our ears notice a changing sound much better than a steady one. And sliding tones are easier to locate.', 'buzzer'],
          ],
          ask: ['From 500 to 1200 in steps of 100: how many notes?', ['8', '7', '12'], 0, '500, 600, … 1200: both ends count.'],
        },
        {
          title: 'Two lamps, one takes over',
          pieces: [leds([['D9', 'red', 'lamp A'], ['D10', 'yellow', 'lamp B']])],
          code: 'A gets darker while B gets brighter',
          how: 'for (int i = 0; i <= 255; i += 5) { analogWrite(9, 255 - i); analogWrite(10, i); delay(15); } Then back again.',
          sketch: `void setup() {
  pinMode(9, OUTPUT);
  pinMode(10, OUTPUT);
}

void loop() {
  for (int i = 0; i <= 255; i += 5) {
    analogWrite(9, 255 - i);
    analogWrite(10, i);
    delay(15);
  }
  for (int i = 255; i >= 0; i -= 5) {
    analogWrite(9, 255 - i);
    analogWrite(10, i);
    delay(15);
  }
}
`,
          typed: ['for', 'analogWrite'],
          tests: [['A alone, both, B alone', 'Press Start and look for all three moments.', ['litOnly:red', 'litCount:2', 'litOnly:yellow']]],
          explore: ['Wait for a second when one lamp is fully on.', 'Three lamps that hand the light on in a circle.', 'Film makers call this a cross-fade. Where have you seen it?'],
          learn: [
            ['255 − i', 'When i goes up, 255 − i goes down. One counter, two movements in opposite directions.', 'codeVariable'],
            ['The sum stays the same', 'i + (255 − i) is always 255. So the room stays about equally bright.', 'pwmSlider'],
          ],
          ask: ['i is 200. What does lamp A get?', ['55', '200', '255'], 0, '255 − 200.'],
        },
        {
          hook: 'Close your eyes: I hum one steady tone, then a tone that slides. Which one can you ignore?',
          ideas: [['Step and delay', 'Step size and delay together decide the speed. Small steps look smooth.'], ['Opposites in code', 'max − x turns any rising number into a falling one.']],
          high: ['🚑', 'The Doppler effect', 'When an ambulance passes you, its siren seems to drop. The sound waves are pushed together in front and stretched behind. Astronomers use the same effect with light to see how stars move.'],
          asks: [['How long does the fade take one way?', '52 steps × 15 ms: about 0.8 seconds.'], ['What would happen with i <= 260?', 'analogWrite would get a number that is too big, and the light would jump.']],
          mistakes: ['f += 20 in the loop that should count down.', 'The delay is outside the loop: you hear only the last note.'],
          home: 'Listen to sirens, phones and doorbells. Draw each sound as a line: up, down, steps.',
        },
      ],
      [
        'Bug hunt and a festival show',
        {
          title: '🐞 The fifth light stays dark',
          pieces: [leds(bar5)],
          code: 'all five lights must take part',
          how: 'p < 13 stops before 13. Use p <= 13 (in every loop).',
          sketch: `void setup() {
${FIVE_OUT}
}

void loop() {
  for (int p = 9; p <= 13; p++) {
    digitalWrite(p, HIGH);
    delay(120);
    digitalWrite(p, LOW);
  }
}
`,
          start: `// 🐞 Five lights are wired, but the white one never shines.
void setup() {
  for (int p = 9; p < 13; p++) {
    pinMode(p, OUTPUT);
  }
}

void loop() {
  for (int p = 9; p < 13; p++) {
    digitalWrite(p, HIGH);
    delay(120);
    digitalWrite(p, LOW);
  }
}
`,
          typed: ['for'],
          tests: [['All five shine, one after the other', 'Press Start. Watch the white one!', ['litOnly:red', 'litOnly:blue', 'litOnly:white+!weakPin']]],
          explore: ['Repair only the second loop. What does the white light do? Why?', 'Hide an off-by-one bug in another program.', 'A fence of 10 metres with a post every metre: how many posts?'],
          learn: [
            ['One too few', 'It is called an off-by-one error: a loop that runs once too often or once too little. It is one of the most common bugs in the world.', 'codeFor'],
            ['Check both ends', 'Ask for each loop: what is the first value? What is the last? Say them aloud.', 'codeCompare'],
          ],
          ask: ['A fence is 10 m long and has a post every metre. How many posts?', ['11', '10', '9'], 0, 'Both ends need a post. It is the same trap.'],
        },
        {
          title: 'Diwali lights with a button',
          pieces: [buttons([['D2', 'next show']]), leds(bar5)],
          code: 'the button switches between two shows',
          how: 'int show = 0. If pressed: show = 1 − show; delay(300). If show == 0: one run of the running light. Else: all five glow, each flickers by chance: digitalWrite(p, random(0, 4) > 0).',
          sketch: `int show = 0;

void setup() {
  pinMode(2, INPUT_PULLUP);
${FIVE_OUT}
}

void loop() {
  if (digitalRead(2) == LOW) {
    show = 1 - show;
    delay(300);
  }
  if (show == 0) {
    for (int p = 9; p <= 13; p++) {
      digitalWrite(p, HIGH);
      delay(60);
      digitalWrite(p, LOW);
    }
  } else {
    for (int p = 9; p <= 13; p++) {
      if (random(0, 4) > 0) {
        digitalWrite(p, HIGH);
      } else {
        digitalWrite(p, LOW);
      }
    }
    delay(80);
  }
}
`,
          typed: ['for', 'if', 'random'],
          play: [{ secs: 1 }, { press: 'D2', secs: 0.4 }, { press: null, secs: 4 }],
          tests: [['Show 1: the running light', 'Press Start.', ['!pressed+litOnly:green']], ['Show 2: many flames', 'Hold the button for a moment. At least three lights flicker together.', ['litCount:3+@press:D2']]],
          explore: ['Add a third show.', 'Change the 4 to 10: calmer flames. Why?', 'Why must you hold the button a moment? How could the board notice every press at once?'],
          learn: [
            ['Chance looks alive', 'A real flame never repeats itself. Random numbers give the same feeling.', 'variable'],
            ['The loop is busy', 'While the running light runs, the board does not look at the button. Class 9 has a cure for it: millis().', 'codeDelay'],
          ],
          ask: ['random(0, 4) > 0: how often is this true?', ['3 times out of 4', '1 time out of 4', 'Always'], 0, '0, 1, 2, 3: only the 0 says no.'],
        },
        {
          hook: 'A fence of 10 metres, a post every metre. How many posts? Write your answer down before you talk to anybody.',
          ideas: [['Off by one', 'Professionals make this mistake too. They know it and check the ends of every loop.'], ['Modes', 'A variable decides which part of the program runs. One button, many shows.']],
          high: ['🎇', 'Drones that dance', 'At festivals thousands of drones with lights fly pictures into the night sky. A computer works out every path, so that none of them touch.'],
          asks: [['How many days are there from the 3rd to the 10th, with both days?', 'Eight. Again the fence!'], ['Why is delay(300) needed after the button?', 'So that one press switches only once.']],
          mistakes: ['Only one of the two loops is repaired.', 'show is made inside loop() and forgets everything.'],
          home: 'Design a light show for your house on paper: five lamps, three acts, with times.',
        },
      ],
    ],
  },
  {
    title: 'Serial: the board talks',
    emoji: '💬',
    weeks: [
      [
        'Tables of numbers',
        {
          title: 'The table of seven',
          pieces: [leds([['D13', 'green']])],
          code: 'print 7 × 1 to 7 × 10 with a loop',
          how: 'for (int i = 1; i <= 10; i++) { Serial.print("7 x "); Serial.print(i); Serial.print(" = "); Serial.println(7 * i); delay(200); }',
          sketch: `int table = 7;

void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(13, HIGH);
  for (int i = 1; i <= 10; i++) {
    Serial.print(table);
    Serial.print(" x ");
    Serial.print(i);
    Serial.print(" = ");
    Serial.println(table * i);
    delay(200);
  }
  digitalWrite(13, LOW);
  delay(1000);
}
`,
          typed: ['for', 'Serial.print', 'Serial.println'],
          tests: [['The table appears', 'Press Start and open the Serial Monitor.', ['serialPrinted+lit']], ['The LED goes off after the last line', 'Wait for the end.', ['!lit+@lit']]],
          explore: ['Change one number and print the table of 13.', 'Print the squares 1, 4, 9 … 144.', 'Use two loops and print all tables from 2 to 5.'],
          learn: [
            ['print and println', 'print stays in the line, println goes to the next one. With several prints you build one line out of pieces.', 'codeSerial'],
            ['Text and numbers', 'In quotes: exactly these letters. Without quotes: the value of the sum.', 'serial'],
          ],
          ask: ['What does Serial.println("2 + 3"); write?', ['2 + 3', '5', '23'], 0, 'Quotes mean text. Without quotes it would write 5.'],
        },
        {
          title: 'Rocket countdown in print',
          pieces: [leds([['D13', 'red', 'engine']]), buzzer('D8')],
          code: '10, 9, 8 … 1, lift-off!',
          how: 'for (int n = 10; n > 0; n--) { Serial.println(n); short beep; delay(400); } After the loop: println("Lift-off!"), LED HIGH, tone(8, 120), delay(2000), both off.',
          sketch: `void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  for (int n = 10; n > 0; n--) {
    Serial.println(n);
    tone(8, 900);
    delay(100);
    noTone(8);
    delay(300);
  }
  Serial.println("Lift-off!");
  digitalWrite(13, HIGH);
  tone(8, 120);
  delay(2000);
  noTone(8);
  digitalWrite(13, LOW);
  delay(2000);
}
`,
          typed: ['for', 'Serial.println'],
          play: [{ secs: 8 }],
          tests: [['The count with beeps', 'Press Start.', ['tone:900+serialPrinted+!lit']], ['Lift-off', 'Wait for zero.', ['lit:red+tone:120']], ['Silence', 'The rocket has gone.', ['!lit+!sound+@tone:120']]],
          explore: ['If n == 3, print “Engines on”.', 'A button stops the count: use break.', 'Print how many metres the rocket has climbed each second.'],
          learn: [
            ['n-- and n > 0', 'The loop counts down and ends when n reaches 0. The 0 itself is not printed: there we write “Lift-off!”.', 'codeFor'],
            ['T minus', 'In a real countdown hundreds of checks are done. The clock is stopped if one of them fails.', 'codeMs'],
          ],
          ask: ['for (int n = 5; n > 0; n--): what is the last number printed?', ['1', '0', '5'], 0, 'At 0 the question n > 0 is false.'],
        },
        {
          hook: 'Who can write the table of 37 the fastest? The board against the class. Ready?',
          ideas: [['Debugging with print', 'A printed line shows which way the program went and which values it had.'], ['Formatted output', 'Good tables are easy to read: a unit, a name, one line for each measurement.']],
          high: ['🚀', 'The first countdown was in a film', 'A silent film from 1929 about a trip to the Moon counted backwards to make the start more exciting. Later real rocket engineers did it too.'],
          asks: [['Which loop prints 2, 4, 6, 8, 10?', 'for (int i = 2; i <= 10; i += 2).'], ['Why do we print units?', '30 could be degrees, metres or per cent. Without a unit a number says little.']],
          mistakes: ['Numbers in quotes are never worked out.', 'println after each piece: the table falls apart into many lines.'],
          home: 'Plan a price table for a shop: 1 to 10 pens at 12 rupees. Write the loop.',
        },
      ],
      [
        'A logbook',
        {
          title: 'Who pressed, and when?',
          pieces: [buttons([['D2', 'event']])],
          code: 'print a line with number and time for each press',
          how: 'When pressed: count = count + 1; print count, print " at second ", println(millis() / 1000); delay(300).',
          sketch: `int count = 0;

void setup() {
  pinMode(2, INPUT_PULLUP);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(2) == LOW) {
    count = count + 1;
    Serial.print(count);
    Serial.print(" at second ");
    Serial.println(millis() / 1000);
    delay(300);
  }
}
`,
          typed: ['millis', 'Serial.println', 'if'],
          play: [{}, ...tap('D2', 3)],
          tests: [['Silence without a press', 'Press Start and do nothing.', ['!pressed+!serialPrinted']], ['A line for every press', 'Now press the button a few times.', ['serialPrinted+@press:D2']]],
          explore: ['Print the seconds since the last press.', 'Use it to count birds or cars for five minutes.', 'Show minutes and seconds: time / 60 and time % 60.'],
          learn: [
            ['A logbook', 'What happened, and when? Ships, planes and servers keep such a list. After an accident it tells the truth.', 'codeSerial'],
            ['% gives the rest', '125 seconds: 125 / 60 = 2 minutes, 125 % 60 = 5 seconds. The % sign gives what is left over.', 'codeVariable'],
          ],
          ask: ['What is 17 % 5 ?', ['2', '3', '3.4'], 0, '5 fits three times into 17, and 2 is left.'],
        },
        {
          title: 'The darkest and the brightest moment',
          pieces: [lightSensor('A0')],
          code: 'remember the smallest and the biggest number',
          how: 'At the start: low = 1023, high = 0. In each round: if (n < low) low = n; if (n > high) high = n; print all three, delay(200).',
          sketch: `int low = 1023;
int high = 0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int n = analogRead(A0);
  if (n < low) {
    low = n;
  }
  if (n > high) {
    high = n;
  }
  Serial.print(n);
  Serial.print("  lowest ");
  Serial.print(low);
  Serial.print("  highest ");
  Serial.println(high);
  delay(200);
}
`,
          typed: ['if', 'analogRead', 'Serial.print'],
          play: [{ light: 0.5 }, { light: 0.05 }, { light: 0.95 }],
          tests: [['Measure dark and bright', 'Press Start, then move the sun through the whole day.', ['dark+serialPrinted', 'bright+serialPrinted']]],
          explore: ['Why does low start at 1023 and not at 0? Try it.', 'Also print the difference between the two.', 'A button that clears both records.'],
          learn: [
            ['King of the hill', 'Each new number is compared with the record. If it is better, it becomes the new record.', 'codeIf'],
            ['A clever start', 'low starts with the biggest number there is. So the very first measurement beats it.', 'codeCompare'],
          ],
          ask: ['Why must low not start at 0?', ['No measurement is smaller than 0, so it would never change', '0 is not a number', 'It would be too fast'], 0, 'The record could never be beaten.'],
        },
        {
          hook: 'A plane lands with a fault. Nobody remembers exactly what happened. But one orange box knows everything. What is in it?',
          ideas: [['Time stamps', 'A value without a time is only half a value.'], ['Records', 'Largest, smallest, sum, average: four simple tools that turn data into knowledge.']],
          high: ['✈️', 'The black box is orange', 'Flight recorders are painted orange so that they are found more easily. They write down hundreds of values and survive enormous heat and pressure.'],
          asks: [['How would you find the hottest day of the year in a list?', 'Keep a record and compare each day with it.'], ['What is 3725 seconds in hours, minutes, seconds?', '1 hour, 2 minutes, 5 seconds.']],
          mistakes: ['The records are made inside loop() and start again each time.', 'high and low are mixed up in the comparison.'],
          home: 'Keep a logbook of one evening: every 30 minutes, time and light (dark, medium, bright).',
        },
      ],
      [
        'Draw with numbers',
        {
          title: 'See the light as a curve',
          pieces: [lightSensor('A0')],
          code: 'print only numbers, 10 times a second',
          how: 'Serial.println(analogRead(A0)); delay(100); No text: then the plotter can draw a curve.',
          sketch: `void setup() {
  Serial.begin(9600);
}

void loop() {
  Serial.println(analogRead(A0));
  delay(100);
}
`,
          typed: ['Serial.println', 'analogRead'],
          play: [{ light: 0.1 }, { light: 0.9 }],
          tests: [['The curve goes up and down', 'Press Start and move the sun slowly, then fast.', ['serialRange']]],
          explore: ['Draw a hill, then a step, then a saw.', 'Wave your hand over a real sensor. Can your friend guess the movement from the curve?', 'Print two numbers with a comma between them: two curves.'],
          learn: [
            ['Pictures of numbers', '600 numbers say nothing. A curve shows in one second: slowly up, then a sudden drop.', 'sensorNumber'],
            ['How often?', 'Ten times a second is enough for light. A heartbeat needs 100, music 44,100 measurements a second.', 'codeMs'],
          ],
          ask: ['Why do we print only numbers here?', ['The plotter can draw only numbers', 'Text is too slow', 'Letters cost money'], 0, 'Every line becomes one point of the curve.'],
        },
        {
          title: 'Ten are better than one',
          pieces: [knob('A0', 'a shaky sensor')],
          code: 'print the average of 10 measurements',
          how: 'long sum = 0; for (int i = 0; i < 10; i++) { sum += analogRead(A0); delay(20); } Serial.println(sum / 10);',
          sketch: `void setup() {
  Serial.begin(9600);
}

void loop() {
  long sum = 0;
  for (int i = 0; i < 10; i++) {
    sum += analogRead(A0);
    delay(20);
  }
  Serial.println(sum / 10);
}
`,
          typed: ['for', 'analogRead', 'Serial.println'],
          play: [{ knob: 0.1 }, { knob: 0.9 }],
          tests: [['A calm number that follows the knob', 'Press Start and turn the knob from one end to the other.', ['serialRange']]],
          explore: ['Use 50 measurements. What gets better, what gets worse?', 'Why is sum made inside loop here, not at the top?', 'Leave out the biggest and the smallest number before you take the average.'],
          learn: [
            ['Real sensors tremble', 'On a real board the last digit jumps: 512, 515, 511. The average makes the jumps small.', 'sensorNumber'],
            ['+= collects', 'sum += x adds x to what is already there. After ten rounds you divide by ten.', 'codeFor'],
          ],
          ask: ['The readings are 500, 510 and 520. What is the average?', ['510', '1530', '520'], 0, '1530 ÷ 3.'],
        },
        {
          hook: 'Here are 50 numbers. What is happening? Nobody knows. Here is the same as a curve. Aha!',
          ideas: [['Sampling rate', 'How often do we measure? Too slowly and we miss things, too fast and we drown in numbers.'], ['Noise', 'Small random jumps in a measurement are called noise, even when nothing makes a sound.']],
          high: ['🌏', 'Listening to the Earth', 'Seismometers draw a curve of the ground day and night. From curves in many places scientists work out where an earthquake was.'],
          asks: [['Why do judges in some sports drop the highest and the lowest mark?', 'So that one strange mark does not decide.'], ['Why long and not int for a sum?', 'A sum of many numbers can grow above 32,767, and an int on the Uno cannot hold that.']],
          mistakes: ['sum is never set back to 0.', 'Dividing inside the loop.'],
          home: 'Measure your pulse five times and work out the average. How different are the single values?',
        },
      ],
      [
        'Bug hunt and a visitor counter',
        {
          title: '🐞 Always zero per cent',
          pieces: [knob('A0', 'volume')],
          code: 'print the knob as 0 to 100 per cent',
          how: 'raw / 1023 * 100 divides first. With whole numbers that gives 0. Multiply first: raw * 100L / 1023, or use 100.0.',
          sketch: `void setup() {
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(A0);
  int percent = raw * 100L / 1023;
  Serial.println(percent);
  delay(100);
}
`,
          start: `// 🐞 The knob turns, but the board always says 0 (and 100 only at the very end).
void setup() {
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(A0);
  int percent = raw / 1023 * 100;
  Serial.println(percent);
  delay(100);
}
`,
          typed: ['analogRead', 'Serial.println'],
          play: [{ knob: 0.1, secs: 1 }, { knob: 0.5, secs: 1 }, { knob: 0.95, secs: 1 }],
          tests: [['Small, half, nearly all', 'Press Start and turn the knob slowly to about 10 %, 50 % and 95 %.', (s) => [10, 50, 95].every((want) => s.flags.some((f) => f.startsWith('said:') && Math.abs(Number(f.slice(5)) - want) <= 4))]],
          explore: ['Repair it in three ways: other order, 100.0, map().', 'Work out by hand: 512 / 1023 * 100 with whole numbers.', 'raw * 100 without the L can be too big for a real Uno. From which raw on?'],
          learn: [
            ['Whole numbers cut off', '512 / 1023 is 0.5. But int keeps only the whole part: 0. And 0 * 100 stays 0.', 'codeTypes'],
            ['Big sums need a long', 'On the Uno an int ends at 32,767. 400 × 100 is already more. The L in 100L says: count with a long.', 'codeVariable'],
          ],
          ask: ['What is 3 / 4 * 100 with int?', ['0', '75', '100'], 0, '3 / 4 is 0 for whole numbers.'],
        },
        {
          title: 'How many visitors today?',
          pieces: [sensor('irsensor', 'D2', 'door sensor'), leds([['D13', 'green', 'counted']]), screen],
          code: 'count each visitor once, even if they stand still',
          how: 'Keep the last state: int before = 0. int here = digitalRead(2); if (here == 1 && before == 0) count + 1 and blink. before = here. Show “Visitors” on the screen.',
          sketch: `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

int count = 0;
int before = 0;

void setup() {
  pinMode(2, INPUT);
  pinMode(13, OUTPUT);
  Serial.begin(9600);
  lcd.init();
  lcd.backlight();
}

void loop() {
  int here = digitalRead(2);
  if (here == 1 && before == 0) {
    count = count + 1;
    Serial.println(count);
    digitalWrite(13, HIGH);
    delay(100);
    digitalWrite(13, LOW);
  }
  before = here;
  lcd.setCursor(0, 0);
  lcd.print("Visitors ");
  lcd.print(count);
  delay(20);
}
`,
          start: `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();

}

void loop() {

}
`,
          typed: ['if', '&&', 'digitalRead', 'LCD.print'],
          play: [{}, { room: { obstacle: true }, secs: 2 }, { room: { obstacle: false } }, { room: { obstacle: true } }, { room: { obstacle: false } }],
          tests: [['One visitor who stands in the door for long', 'Press Start. Put something in front of the sensor and leave it: the number stays 1.', ['obstacle+lcdNum:1']], ['The next one', 'Take it away and come again.', ['lcdNum:2']]],
          explore: ['Two sensors in a row: who comes in, who goes out?', 'Print a report every minute.', 'At 100 visitors play a fanfare.'],
          learn: [
            ['The edge', 'We do not count “somebody is there”. We count the change from nobody to somebody. This change is called an edge.', 'codeCompare'],
            ['before = here', 'At the end of each round “now” becomes “before”. So the next round can compare.', 'codeVariable'],
          ],
          ask: ['Somebody stands in the door for a minute. How many are counted?', ['1', '60', '0'], 0, 'There was only one change from 0 to 1.'],
        },
        {
          hook: 'One visitor stands in the shop door and talks for five minutes. The counter says 14,000 visitors. What went wrong?',
          ideas: [['Order of operations', 'With whole numbers, multiply first and divide last.'], ['States and events', 'A pressed button is a state. The moment of pressing is an event. They need different code.']],
          high: ['🚀', 'A number that was too big', 'In 1996 the first Ariane 5 rocket was lost after 37 seconds. A speed value did not fit into the small type of number it was stored in. Types matter!'],
          asks: [['What is 7 / 2 * 2 with int?', '6: 7 / 2 is 3.'], ['Where would counting edges be useful?', 'Turns of a wheel, presses of a button, drops, people.']],
          mistakes: ['before = here is forgotten or stands inside the if.', '= in place of == in the question.'],
          home: 'Count for ten minutes how many people pass a place, and how you avoid counting one twice.',
        },
      ],
    ],
  },
  {
    title: 'Knobs and analog',
    emoji: '🎛️',
    weeks: [
      [
        'From a number to what you mean',
        {
          title: 'Volume display',
          pieces: [knob('A0', 'volume'), screen],
          code: 'show 0 to 100 per cent',
          how: 'int p = map(analogRead(A0), 0, 1023, 0, 100); Show “Volume” and p. Write two blanks after the number, so old digits vanish.',
          needs: ['var'],
          loop: [set('p', read('A0'), '÷', 10.23), lcd(1, 'Volume', 'p'), wait(0.1)],
          play: [{ knob: 0 }, { knob: 0.5 }, { knob: 1 }],
          watch: {
            small: (s) => now(s, 'lcdWord:volume', 'lcdNum:0'),
            big: (s) => now(s, 'lcdWord:volume') && s.facts.some((f) => /^lcdNum:(99|100)/.test(f)),
          },
          tests: [['0 at one end, 100 at the other', 'Press Start and turn the knob all the way.', ['small', 'big']]],
          explore: ['Draw a bar with # signs: one for every 10 %.', 'Show “mute” at 0.', 'Let the display run from −50 to +50.'],
          learn: [
            ['People think in per cent', '737 means nothing to anybody. 72 % does. A good machine translates its numbers.', 'knobTurn'],
            ['Old letters stay', 'The screen keeps what was there. After 100 comes 99, and you see 990! Blanks after the number wipe it away.', 'lcd'],
          ],
          ask: ['The raw number is 1023. What is the per cent value?', ['100', '1023', '10'], 0, 'The top end of the scale.'],
        },
        {
          title: 'A dimmer for your desk',
          pieces: [knob('A0', 'brightness'), leds([['D9', 'yellow', 'desk lamp']])],
          code: 'the lamp follows the knob',
          how: 'analogWrite(9, map(analogRead(A0), 0, 1023, 0, 255)); or divide by 4.',
          needs: ['var'],
          loop: [set('b', read('A0'), '÷', 4), pwm('D9', 'b'), wait(0.03)],
          play: [{ knob: 0 }, { knob: 0.15 }, { knob: 1 }],
          tests: [['Dark, dim, bright', 'Press Start and turn slowly.', ['!lit', 'veryDim', 'glowing']]],
          explore: ['Below 5 % switch it off completely.', 'b * b / 255 looks more even to the eye. Try it!', 'A button that remembers your favourite brightness.'],
          learn: [
            ['1023 to 255', 'The inputs count in 1024 steps, the outputs in 256. Dividing by 4 fits nearly perfectly.', 'pwmSlider'],
            ['Dimming saves', 'An LED at half power uses about half the energy. The old dimmers turned the rest into heat.', 'pwm'],
          ],
          ask: ['Why do we divide by 4?', ['1024 steps must become 256', 'There are 4 wires', 'To make it slower'], 0, '1024 ÷ 4 = 256.'],
        },
        {
          hook: 'A thermometer without numbers, a map without a scale. What is a measurement worth if nobody can read it?',
          ideas: [['Resolution', '10 bits are 1024 steps, 8 bits are 256. More bits, finer steps.'], ['Scaling', 'map(x, from, to, newFrom, newTo): the most useful line for sensors.']],
          high: ['🎚️', 'Why ears like curves', 'The volume knob of a good amplifier does not grow evenly. Our ears feel loudness in proportion, so the knob follows a curve.'],
          asks: [['Which voltage belongs to 512?', 'About 2.5 volts: half of 5.'], ['How many steps have 12 bits?', '4096.']],
          mistakes: ['The old digits are not wiped from the screen.', 'analogWrite with numbers up to 1023: the light jumps.'],
          home: 'Find three scales at home (oven, iron, speaker). What do their numbers mean, and which have no unit?',
        },
      ],
      [
        'A knob that commands',
        {
          title: 'Blink speed by hand',
          pieces: [knob('A0', 'speed'), leds([['D13', 'red']])],
          code: 'the knob sets the delay',
          how: 'int pause = map(analogRead(A0), 0, 1023, 50, 1000); HIGH, delay(pause), LOW, delay(pause).',
          sketch: `void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int pause = map(analogRead(A0), 0, 1023, 50, 1000);
  Serial.println(pause);
  digitalWrite(13, HIGH);
  delay(pause);
  digitalWrite(13, LOW);
  delay(pause);
}
`,
          typed: ['map', 'analogRead', 'delay'],
          play: [{ knob: 0, secs: 2 }, { knob: 1, secs: 5 }],
          tests: [['It blinks with your variable', 'Press Start and turn the knob.', ['lit:red+varInDelay', '!lit+@lit']], ['Fast and slow', 'The printed pause must be small at one end and big at the other.', ['serialRange']]],
          explore: ['At which pause do you stop seeing the blinking?', 'Turn the knob round: right = fast.', 'Show the blinks per minute: 60000 / (2 * pause).'],
          learn: [
            ['Never 0', 'We map to 50 … 1000, not to 0 … 1000. With a pause of 0 you would see only a steady light.', 'codeDelay'],
            ['When your eye gives up', 'Above about 50 to 60 flashes a second we see a steady light. Films and lamps use this.', 'codeMs'],
          ],
          ask: ['map(x, 0, 1023, 50, 1000): what comes out for x = 0?', ['50', '0', '1000'], 0, 'The start of the new scale.'],
        },
        {
          title: 'Fan with a speed control',
          pieces: [knob('A0', 'fan speed'), motor('D9', 'the fan')],
          code: 'off below 10 %, then faster and faster',
          how: 'int k = analogRead(A0); if (k < 100) analogWrite(9, 0); else analogWrite(9, map(k, 100, 1023, 90, 255));',
          needs: ['var'],
          loop: [set('k', read('A0')), when(lt('k', 100), [pwm('D9', 0)], [set('p', 'k', '÷', 4), pwm('D9', 'p')]), wait(0.05)],
          play: [{ knob: 0 }, { knob: 0.5, secs: 2 }, { knob: 1, secs: 2 }],
          tests: [['Off at the left end', 'Press Start. The fan must stand still.', ['!spin']], ['It spins', 'Turn the knob to the right.', ['spin']]],
          explore: ['Find the smallest number at which a real motor starts. Why does it only hum below?', 'Show three speeds with three LEDs.', 'What happens to the battery at half speed?'],
          learn: [
            ['A motor needs a push', 'Friction holds it back. Too little power, and it only hums and gets warm. So we start at 90, not at 1.', 'motor'],
            ['The transistor is a fast switch', 'It switches the motor on and off hundreds of times a second. The motor is too heavy to follow and runs evenly at a lower speed.', 'transistor'],
          ],
          ask: ['Why is the fan quite off below 100?', ['Too little power makes the motor only hum', 'The knob is broken there', 'To annoy people'], 0, 'This part is called a dead zone.'],
        },
        {
          hook: 'Wave a pencil faster and faster. When do you stop seeing a pencil and start seeing a fan?',
          ideas: [['Limits make a good control', 'Choose the smallest and the biggest useful value. map keeps the knob inside.'], ['Dead zone', 'Joysticks and pedals have one too, so that nothing moves when you only touch them.']],
          high: ['🚇', 'Trains and electric cars', 'They use the same idea as our fan: fast switching controls huge motors without wasting energy. When they brake, the motor becomes a generator and gives energy back.'],
          asks: [['What does map do with numbers outside the range?', 'It goes on counting. Use constrain if this could happen.'], ['How many flashes a second are 50 ms on and 50 ms off?', '10.']],
          mistakes: ['Reading the knob only once in setup.', 'No zero point: the fan never stops.'],
          home: 'Look at a ceiling fan at each speed. Count turns for 10 seconds with a paper mark, if you can.',
        },
      ],
      [
        'Measure voltage',
        {
          title: 'A voltmeter',
          pieces: [knob('A0', 'unknown voltage'), screen],
          code: 'show the voltage from 0.00 to 5.00',
          how: 'float u = analogRead(A0) * 5.0 / 1023; Show “Volts” and u.',
          needs: ['var'],
          loop: [set('u', read('A0'), '×', 5 / 1023), lcd(1, 'Volts', 'u'), print('U', 'u'), wait(0.2)],
          play: [{ knob: 0 }, { knob: 1 }],
          watch: { zero: (s) => now(s, 'lcdWord:volts', 'lcdNum:0'), five: (s) => now(s, 'lcdWord:volts') && s.facts.some((f) => /^lcdNum:(5|4\.9)/.test(f)) },
          tests: [['From 0 to 5 volts', 'Press Start and turn the knob from end to end.', ['zero', 'five']]],
          explore: ['Measure a used AA battery: + to A0, − to GND. Is it empty?', 'Warn below 1.2 V.', 'Never put more than 5 V on a pin! How could two resistors make 9 V safe?'],
          learn: [
            ['The board can measure volts', 'analogRead compares the pin with 5 volts: 0 is 0 V, 1023 is 5 V, and everything between in proportion.', 'sensorNumber'],
            ['How exact?', '5 V ÷ 1024 steps is about 0.005 V for one step. Smaller changes are invisible to the Uno.', 'knobTurn'],
          ],
          ask: ['analogRead gives 341. How many volts?', ['About 1.67 V', '3.41 V', '341 V'], 0, '341 is a third of 1023, so a third of 5 V.'],
        },
        {
          title: 'Level meter with five lights',
          pieces: [knob('A0', 'level'), leds(bar5)],
          code: 'the higher the number, the more lights',
          how: 'int n = map(analogRead(A0), 0, 1023, 0, 5); for (int i = 0; i < 5; i++) { if (i < n) digitalWrite(9 + i, HIGH); else digitalWrite(9 + i, LOW); }',
          sketch: `void setup() {
${FIVE_OUT}
}

void loop() {
  int n = map(analogRead(A0), 0, 1023, 0, 5);
  for (int i = 0; i < 5; i++) {
    if (i < n) {
      digitalWrite(9 + i, HIGH);
    } else {
      digitalWrite(9 + i, LOW);
    }
  }
  delay(30);
}
`,
          typed: ['for', 'if', 'map', 'analogRead'],
          play: [{ knob: 0 }, { knob: 0.3 }, { knob: 0.5 }, { knob: 0.7 }, { knob: 1 }],
          tests: [['Empty', 'Press Start and turn to the left end.', ['!lit']], ['It grows with the knob', 'Turn slowly to the right.', ['litCount:1', 'litCount:2', 'litCount:3', 'litCount:5']]],
          explore: ['The fifth light comes only at the very end. Can you change that? (map to 0 … 6)', 'Show only the top light, as a dot.', 'Use the light sensor in place of the knob.'],
          learn: [
            ['9 + i', 'The pin is worked out: i counts 0 to 4, and 9 + i gives the pins 9 to 13.', 'codeFor'],
            ['One question for each lamp', 'Lamp i asks: is my number smaller than n? Five lamps, one line of code.', 'codeIf'],
          ],
          ask: ['n is 3. Which lamps are on?', ['i = 0, 1, 2', 'i = 1, 2, 3', 'only i = 3'], 0, 'i < 3 is true for 0, 1 and 2.'],
        },
        {
          hook: 'This battery looks exactly like a new one. How can you find out if it is empty?',
          ideas: [['Analog and digital', 'The world is smooth, the computer counts in steps. The part between them is called an ADC.'], ['Safety', '5 V is the limit on every Uno pin, 3.3 V on an ESP32. Mains electricity is deadly and never belongs on a pin.']],
          high: ['🎵', 'How music becomes numbers', 'A microphone makes a voltage. For a CD it is measured 44,100 times a second in 65,536 steps. Your phone does the same when you speak.'],
          asks: [['Which voltage does one step stand for?', 'About 4.9 millivolts.'], ['Why 5.0 and not 5 in the formula?', 'So that the board counts with fractions.']],
          mistakes: ['int for the voltage: you see only 0, 1, 2, 3, 4, 5.', 'Lights are switched on but never off.'],
          home: 'Collect old batteries and bring them to class. Guess which are empty, then measure. Where do they go afterwards?',
        },
      ],
      [
        'Bug hunt and an instrument',
        {
          title: '🐞 The dimmer that jumps',
          pieces: [knob('A0', 'brightness'), leds([['D11', 'red']])],
          code: 'one slow rise from dark to bright',
          how: 'analogWrite gets numbers up to 1023, but 255 is its limit. Divide by 4 or use map.',
          sketch: `void setup() {
  pinMode(11, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int level = analogRead(A0) / 4;
  analogWrite(11, level);
  Serial.println(level);
  delay(30);
}
`,
          start: `// 🐞 Turn the knob slowly: the light jumps from bright to dark again and again!
void setup() {
  pinMode(11, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int level = analogRead(A0);
  analogWrite(11, level);
  Serial.println(level);
  delay(30);
}
`,
          typed: ['analogRead', 'analogWrite'],
          play: [{ knob: 0 }, { knob: 0.15 }, { knob: 0.26 }, { knob: 0.5 }, { knob: 1 }],
          watch: { dimLow: (s) => now(s, 'veryDim') && s.facts.some((f) => f.startsWith('said:') && Number(f.slice(5)) >= 5 && Number(f.slice(5)) <= 60), fullTop: (s) => now(s, 'glowing') && s.facts.some((f) => /^said:2[45]\d$/.test(f)) && s.facts.some((f) => f === 'knobNow:10' || f === 'knobNow:0') },
          tests: [['Very dim near the start', 'Press Start and turn the knob to about 15 %.', ['dimLow']], ['Bright at the end', 'Turn it all the way.', ['fullTop']]],
          explore: ['How bright is analogWrite(11, 300)? (Think: 300 − 256)', 'Move the LED to pin 9 and run the broken program again: no jumps, it just stays bright! Pins 9 and 10 have a bigger counter inside. So a bug can hide.', 'Use constrain to keep a number inside 0 … 255.'],
          learn: [
            ['8 bits are full at 255', 'A byte has 8 bits. After 255 it starts again at 0, like the kilometre counter of an old car after 99,999.', 'codeTypes'],
            ['Know the range', 'Write it next to each number: knob 0 … 1023, PWM 0 … 255, servo 0 … 180. Most mistakes happen between the two.', 'pwmSlider'],
          ],
          ask: ['What does one more than 255 become in a byte?', ['0', '256', '−1'], 0, 'It overflows and starts again.'],
        },
        {
          title: 'Electronic instrument',
          pieces: [knob('A0', 'pitch'), buttons([['D2', 'play']]), buzzer('D8'), leds([['D13', 'blue', 'sound on']])],
          code: 'knob = pitch, button = sound',
          how: 'If pressed: tone(8, map(analogRead(A0), 0, 1023, 200, 1200)); pin 13 HIGH. Else noTone(8), pin 13 LOW.',
          needs: ['var'],
          loop: [set('hz', read('A0')), add('hz', 200), when(pressed('D2'), [tone('D8', 'hz'), on('D13')], [hush('D8'), off('D13')]), wait(0.02)],
          play: [{ knob: 0.1 }, { press: 'D2', secs: 1 }, { press: 'D2', knob: 0.5, secs: 1 }, { press: 'D2', knob: 0.9, secs: 1 }, { press: null }],
          tests: [['Silence without the button', 'Press Start.', ['!pressed+!sound+!lit']], ['Three different notes', 'Hold the button and turn the knob.', tones(3)], ['Let go: silence', 'Let go of the button.', ['!pressed+!sound+@sound']]],
          explore: ['A second knob for vibrato: the tone trembles a little.', 'Print the frequency and find the note A (440).', 'A concert: five groups, five instruments, one conductor.'],
          learn: [
            ['Controls of an instrument', 'One hand chooses the pitch, the other one makes the sound. A violin works in the same way.', 'buzzer'],
            ['Synthesizer', 'In the 1960s Robert Moog built instruments from knobs and voltages. They changed music for ever.', 'knobTurn'],
          ],
          ask: ['What does the knob choose here?', ['How high the note is', 'How loud it is', 'How long it lasts'], 0, 'Its number becomes the frequency.'],
        },
        {
          hook: 'An old car shows 99,999 kilometres. It drives one more. What does it show now?',
          ideas: [['Overflow', 'Every type of number has an end. After it comes a surprise.'], ['Ranges on paper', 'Draw an arrow from each input to each output and write the ranges on it.']],
          high: ['🕹️', 'The last level of Pac-Man', 'The old game Pac-Man kept its level in one byte. At level 256 the number jumped to 0, and half of the screen turned into chaos. Nobody could finish it.'],
          asks: [['Which range has an int on the Uno?', '−32,768 to 32,767.'], ['How would you add loudness to the instrument?', 'With a transistor and PWM, or with a resistor in the line.']],
          mistakes: ['Only looking at the two ends: 0 and 1023 look right even with the bug.', 'tone is called without a button check, so it plays for ever.'],
          home: 'Invent an instrument that is played without fingers. What does it measure?',
        },
      ],
    ],
  },
  {
    title: 'Weather and heat',
    emoji: '🌦️',
    weeks: [
      [
        'Warm, cold, just right',
        {
          title: 'Digital thermometer',
          pieces: [sensor('temp', 'A0'), screen],
          code: 'show the temperature, and a word for it',
          how: 'float t = (analogRead(A0) * 5 / 1023.0 - 0.5) * 100; Line 1: “Temp” and t. Line 2: “Hot” above 30, else “Nice” (add blanks so both are equally long).',
          needs: ['var'],
          loop: [set('t', temp()), lcd(1, 'Temp', 't'), when(gt('t', 30), [lcd(2, 'Hot')], [lcd(2, 'Nice')]), wait(0.3)],
          play: [{ room: { temp: 22 } }, { room: { temp: 38 } }],
          tests: [['Nice at 22 degrees', 'Press Start.', ['cool+lcdWord:nice']], ['Hot at 38', 'Move the temperature slider.', ['hot+lcdWord:hot']]],
          explore: ['Add “Cold” below 15.', 'Change between Celsius and Fahrenheit with a button.', 'Put a real sensor in the sun and in the shade for five minutes. Which one is the true air temperature?'],
          learn: [
            ['From voltage to degrees', 'At 0 °C the sensor gives 0.5 V, and 0.01 V more for each degree. The formula just turns this round.', 'sensorNumber'],
            ['Measure air, not sun', 'In the sun the sensor itself gets hot. Weather stations measure in a white box in the shade, two metres above the ground.', 'ldrSun'],
          ],
          ask: ['Why do weather stations measure in the shade?', ['The sun would heat the sensor itself', 'Rain is nicer there', 'The battery likes it'], 0, 'We want to know how warm the air is.'],
        },
        {
          title: 'Comfort lamp',
          pieces: [sensor('temp', 'A0'), rgb()],
          code: 'blue = cold, green = just right, red = hot',
          how: 't < 18 → only blue (pin 11). t > 30 → only red (pin 9). Else only green (pin 10).',
          needs: ['var'],
          loop: [set('t', temp()), off('D9'), off('D10'), off('D11'), when(lt('t', 18), [on('D11')], [when(gt('t', 30), [on('D9')], [on('D10')])]), wait(0.2)],
          world: { kind: 'room' },
          play: [{ room: { temp: 8 } }, { room: { temp: 23 } }, { room: { temp: 38 } }],
          tests: [['Cold: blue', 'Press Start and make it cold.', ['cool+rgb:001']], ['Just right: green', 'About 23 degrees.', ['rgb:010']], ['Hot: red', 'More than 30.', ['hot+rgb:100']]],
          explore: ['Blend the colours: the warmer, the more red and the less blue (map!).', 'Ask ten people which temperature is just right for them.', 'Yellow and turquoise for “a bit too warm” and “a bit too cold”.'],
          learn: [
            ['Colours everybody knows', 'Blue for cold and red for hot: the tap in your bathroom uses it too. Good design uses what people already know.', 'smartHome'],
            ['Comfort is personal', 'Clothes, wind and movement count too. But each degree less cooling saves several per cent of electricity.', 'sensorNumber'],
          ],
          ask: ['t is 18.0 exactly. Which colour comes?', ['Green', 'Blue', 'Red'], 0, '18 is not less than 18 and not more than 30.'],
        },
        {
          hook: 'Ten of you find it too warm, five too cold, the rest are happy. And all sit in the same room! Who is right?',
          ideas: [['Measure before you argue', 'A number ends the debate about what is, but not about what we like.'], ['Zones with borders', 'Write down clearly to which zone the border number itself belongs.']],
          high: ['🌡️', 'One and a half degrees', 'Since about 1880 the Earth has warmed by more than one degree on average. It sounds tiny, but it already brings more heat waves and heavier rain.'],
          asks: [['Which voltage gives the sensor at 25 degrees?', '0.75 V.'], ['Why is the average of the whole Earth hard to measure?', 'You need thousands of stations, also on the oceans, over many years.']],
          mistakes: ['Old letters of a longer word stay on the screen.', 'Two colours together because the old one is not switched off.'],
          home: 'Measure or look up the temperature at 7 am, 1 pm and 8 pm for three days. Draw the curve.',
        },
      ],
      [
        'Humid air',
        {
          title: 'How damp is the air?',
          pieces: [dht('D7'), screen],
          code: 'show the humidity in per cent',
          how: 'The lines for the DHT library are ready. int h = dht.readHumidity(); Show “Humidity” and h. delay(1000), because the sensor is slow.',
          needs: ['var'],
          loop: [set('h', humidity('D7')), lcd(1, 'Humidity', 'h'), when(gt('h', 70), [lcd(2, 'Damp')], [lcd(2, 'OK')]), wait(1)],
          play: [{ room: { humidity: 45 }, secs: 2.5 }, { room: { humidity: 90 }, secs: 2.5 }],
          tests: [['Normal air', 'Press Start at about 45 %.', ['lcdWord:humidity+lcdWord:ok']], ['Damp air', 'Raise the humidity above 70 %.', ['lcdWord:damp']]],
          explore: ['Warn below 30 % too: dry air is bad for the nose.', 'Breathe on a real sensor. How fast does the number change?', 'Watch a bathroom before, during and after a shower.'],
          learn: [
            ['Water you cannot see', 'Air always holds some water as a gas. 100 % means: it cannot hold any more, and drops form.', 'game:dht'],
            ['Warm air holds more', 'When it cools down at night, some water must leave it. That is the dew on the grass.', 'sensorNumber'],
          ],
          ask: ['What happens when damp air cools down?', ['Water drops form', 'It gets drier', 'Nothing'], 0, 'Cold air can hold less water.'],
        },
        {
          title: 'Fan against mould',
          pieces: [dht('D7'), motor('D9', 'bathroom fan'), leds([['D13', 'blue', 'damp']])],
          code: 'start above 70 %, stop only below 60 %',
          how: 'if (h > 70) { fan on, LED on } if (h < 60) { fan off, LED off } Between the two: change nothing!',
          needs: ['var'],
          loop: [set('h', humidity('D7')), when(gt('h', 70), [on('D9'), on('D13')]), when(lt('h', 60), [off('D9'), off('D13')]), wait(0.5)],
          play: [{ room: { humidity: 50 }, secs: 2 }, { room: { humidity: 85 }, secs: 2 }, { room: { humidity: 65 }, secs: 2 }, { room: { humidity: 45 }, secs: 2 }],
          watch: { stillOn: (s) => s.facts.some((f) => /^humidityNow:6[2-8]$/.test(f)) && now(s, 'spin', 'lit:blue') },
          tests: [['Dry: the fan rests', 'Press Start at 50 %.', ['!spin+!lit']], ['After the shower: it runs', 'Above 70 %.', ['spin+lit:blue']], ['At 65 %: it still runs', 'Lower it slowly to 65 %.', ['stillOn']], ['Dry again: off', 'Below 60 %.', ['!spin+!lit+@spin']]],
          explore: ['Use one limit (70) only and move the slider around it. What happens?', 'Draw the two limits and the state as a picture.', 'Where else are two limits used? (Fridge, iron, water tank)'],
          learn: [
            ['Two limits: hysteresis', 'With one limit the fan would switch on and off all the time near 70 %. The gap between the limits keeps it calm.', 'codeCompare'],
            ['Two ifs without else', 'In the middle neither question is true. So nothing changes: the machine remembers its state by itself.', 'codeIf'],
          ],
          ask: ['It is 65 % and the fan is running. What happens?', ['It goes on running', 'It stops', 'It blinks'], 0, '65 is neither above 70 nor below 60.'],
        },
        {
          hook: 'A cold bottle from the fridge gets wet on the outside. Nobody spilled anything. Where does the water come from?',
          ideas: [['Relative humidity', 'It compares the water in the air with the most it could hold at this temperature.'], ['Hysteresis', 'A long word for “wait until it is really worth changing”.']],
          high: ['🌫️', 'Harvesting fog', 'In dry mountains by the sea, people put up big nets. Fog leaves tiny drops on them, which run down into tanks: hundreds of litres a day without any pump.'],
          asks: [['How does a fridge use two limits?', 'It starts cooling at, say, 6 °C and stops at 3 °C.'], ['Why is mould dangerous?', 'Its spores can make people ill, and it damages walls.']],
          mistakes: ['Reading the DHT too often: a real one needs about a second.', 'An else that switches the fan off at 65 %.'],
          home: 'Breathe on a cold window or mirror. Draw with your finger and explain what you see.',
        },
      ],
      [
        'Records and warnings',
        {
          title: 'Hottest and coldest of the day',
          pieces: [sensor('temp', 'A0'), buttons([['D2', 'new day']]), screen],
          code: 'remember both records, a button starts a new day',
          how: 'hi = −100, lo = 100 at the start (setup). Compare t with both. Show “Max” on line 1 and “Min” on line 2. When the button is pressed: hi = t; lo = t.',
          needs: ['var'],
          setup: [set('hi', -100), set('lo', 100)],
          loop: [set('t', temp()), when(gt('t', 'hi'), [set('hi', 't')]), when(lt('t', 'lo'), [set('lo', 't')]), when(pressed('D2'), [set('hi', 't'), set('lo', 't')]), lcd(1, 'Max', 'hi'), lcd(2, 'Min', 'lo'), wait(0.2)],
          play: [{ room: { temp: 25 } }, { room: { temp: 38 } }, { room: { temp: 12 } }, { room: { temp: 25 } }, { press: 'D2' }, { press: null }],
          watch: {
            both: (s) => s.facts.some((f) => /^lcdNum:3[789]/.test(f)) && s.facts.some((f) => /^lcdNum:1[123]/.test(f)),
            fresh: (s) => s.flags.includes('both') && now(s, 'lcdWord:max', 'press:D2') && !s.facts.some((f) => /^lcdNum:(3|1)\d/.test(f)),
          },
          tests: [['Both records are kept', 'Press Start. Go to 38 degrees, then to 12, then back to 25.', ['both']], ['A new day', 'Press the button: both records become the temperature of now.', ['fresh']]],
          explore: ['Also show the difference between day and night.', 'How long ago was the record? (millis)', 'Which places on Earth have the biggest difference between day and night?'],
          learn: [
            ['Two numbers tell a day', 'A weather report says: “tomorrow 21 to 34 degrees”. That is exactly max and min.', 'codeCompare'],
            ['Start with the impossible', '−100 and 100 can never be real here. So the first real measurement beats both.', 'codeVariable'],
          ],
          ask: ['Why does hi start at −100?', ['Any real temperature is higher, so it is replaced at once', 'It is very cold', 'The screen needs it'], 0, 'With 0 it would fail on a frosty day.'],
        },
        {
          title: 'Heat warning for the sports lesson',
          pieces: [sensor('temp', 'A0'), dht('D7'), leds([['D13', 'green', 'play'], ['D12', 'yellow', 'careful'], ['D11', 'red', 'stay inside']]), buzzer('D8')],
          code: 'warmth and humidity together decide',
          how: 'score = dht.readHumidity() / 10.0 plus the temperature from A0 (you know the formula). Above 42 → red and a beep, above 35 → yellow, else green.',
          needs: ['var'],
          loop: [
            set('score', humidity('D7'), '÷', 10),
            add('score', temp()),
            off('D13'),
            off('D12'),
            off('D11'),
            when(gt('score', 42), [on('D11'), tone('D8', 1000), wait(0.2), hush('D8')], [when(gt('score', 35), [on('D12')], [on('D13')])]),
            wait(0.5),
          ],
          play: [{ room: { temp: 25, humidity: 40 }, secs: 2 }, { room: { temp: 33, humidity: 50 }, secs: 2 }, { room: { temp: 40, humidity: 80 }, secs: 2 }],
          tests: [['A nice day: green', 'Press Start at 25 degrees and 40 %.', ['cool+litOnly:green']], ['Careful: yellow', 'About 33 degrees, 50 %.', ['litOnly:yellow']], ['Hot and damp: red', '40 degrees and 80 %.', ['hot+litOnly:red', 'hot+tone:1000']]],
          explore: ['Our score is a simple made-up rule. Look up the real “heat index” and compare.', 'Show the score and an advice on a screen.', 'Which people need special protection in the heat?'],
          learn: [
            ['Why damp heat is worse', 'We cool ourselves with sweat that dries. In damp air it hardly dries, and the body gets too hot.', 'game:dht'],
            ['One number from two', 'A score joins several measurements. Somebody has to choose the weights, so ask how a score is made.', 'sensorNumber'],
          ],
          ask: ['Why does damp heat feel hotter than dry heat?', ['Sweat dries badly', 'Water is hot', 'The sun shines more'], 0, 'The cooling of the body works less well.'],
        },
        {
          hook: '35 degrees in the desert, 35 degrees at the coast in the monsoon. Where would you rather play football? Why?',
          ideas: [['Feels like', 'Weather apps show a second temperature. It is worked out from warmth, humidity and wind.'], ['Data for decisions', 'A clear rule is fair: not the mood of the teacher but the score decides.']],
          high: ['🏜️', 'From −50 to +50', 'The hottest air ever officially measured was 56.7 °C in Death Valley, the coldest −89.2 °C in Antarctica: a difference of nearly 146 degrees.'],
          asks: [['What should you do when the light is yellow?', 'Drink, shade, breaks, less running.'], ['What is the danger of a single score?', 'It hides things. Two different days can have the same number.']],
          mistakes: ['Max and min are compared with each other and not with t.', 'h / 10 with int cuts off the rest. Here it does not matter much. Why?'],
          home: 'Compare the temperature and the “feels like” value in a weather report for five cities.',
        },
      ],
      [
        'Bug hunt and a weather station',
        {
          title: '🐞 The frost warner that never warns',
          pieces: [sensor('temp', 'A0'), leds([['D13', 'blue', 'frost!']])],
          code: 'blue light below 4 degrees',
          how: 'The order is wrong: below 20 catches everything. Ask for < 4 first, or use only this question for the light.',
          needs: ['var'],
          loop: [set('t', temp()), when(lt('t', 4), [on('D13')], [off('D13')]), wait(0.1)],
          bug: { loop: [set('t', temp()), when(lt('t', 20), [off('D13')], [when(lt('t', 4), [on('D13')], [off('D13')])]), wait(0.1)] },
          play: [{ room: { temp: 22 } }, { room: { temp: 2 } }, { room: { temp: 12 } }],
          tests: [['22 degrees: no light', 'Press Start.', ['!lit']], ['2 degrees: frost!', 'Make it very cold.', ['cool+lit:blue']], ['12 degrees: off again', 'Warm it up a little.', ['!lit+@lit']]],
          explore: ['Why do we warn at 4 degrees and not at 0?', 'Read the buggy program with t = 2. Follow every line with your finger.', 'Let it warn the farmer in the night with a sound.'],
          learn: [
            ['Code that is never reached', 'If t is below 4, the first question t < 20 already said yes. The second question is never asked: dead code.', 'codeIf'],
            ['Frost and fields', 'One frosty night can destroy the blossoms of a whole orchard. Farmers then light small fires or spray water.', 'ldrSun'],
          ],
          ask: ['What is dead code?', ['Lines that can never run', 'Old code', 'Code without a battery'], 0, 'No value can ever reach it.'],
        },
        {
          title: 'Mini weather station',
          pieces: [sensor('temp', 'A0'), lightSensor('A1'), rainSensor('D2'), screen],
          code: 'temperature on line 1, the weather as a word on line 2',
          how: 'If digitalRead(2) == HIGH → “Rainy”. Else if analogRead(A1) > 600 → “Sunny”. Else → “Cloudy”. Use blanks so that the words are equally long.',
          needs: ['var'],
          loop: [set('t', temp()), lcd(1, 'Temp', 't'), when(high('D2'), [lcd(2, 'Rainy')], [when(gt(read('A1'), 600), [lcd(2, 'Sunny')], [lcd(2, 'Cloudy')])]), wait(0.3)],
          play: [{ light: 0.95 }, { light: 0.2 }, { room: { rain: 0.8 } }],
          tests: [['Sunny', 'Press Start in bright light.', ['bright+lcdWord:sunny']], ['Cloudy', 'Less light.', ['lcdWord:cloudy+!raining']], ['Rainy', 'Let it rain.', ['raining+lcdWord:rainy']]],
          explore: ['In the night it always says “Cloudy”. How could you solve this?', 'Compare your station with the official report for a week.', 'Build a box for it: shade, air, dry electronics.'],
          learn: [
            ['Three sensors, one picture', 'Alone each sensor knows little. Together they can name the weather.', 'smartHome'],
            ['Forecasts need many', 'One station knows the weather here and now. Thousands of them, plus satellites and fast computers, make a forecast.', 'sensorNumber'],
          ],
          ask: ['Why does our station say “Cloudy” at night?', ['It only sees that there is little light', 'Clouds come at night', 'The sensor sleeps'], 0, 'It cannot tell night from clouds. It needs a clock.'],
        },
        {
          hook: 'Where does your weather app know it from? Is somebody standing outside with a thermometer?',
          ideas: [['Test values', 'Choose one test value for every branch of your program. Then no line stays untested.'], ['What a sensor does not know', 'A light sensor knows “little light”. “Cloudy” is our interpretation.']],
          high: ['🌀', 'Cyclone warnings save lives', 'In 1999 a cyclone killed about 10,000 people in Odisha. Today storms are seen days before, and a million people can be brought to safety in time.'],
          asks: [['Which fourth sensor would you add?', 'Wind, air pressure or humidity. Let the class decide and explain.'], ['Why is a falling air pressure important?', 'It often means that bad weather is coming.']],
          mistakes: ['The question for the sun comes before the rain: then it is “Sunny” in a sun shower.', 'Only “nice” weather is tested.'],
          home: 'Be the station: for three days write the weather in one word and the temperature. Compare with the news.',
        },
      ],
    ],
  },
]
