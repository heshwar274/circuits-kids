import { buttons, buzzer, high, hush, knob, leds, lightSensor, motor, now, off, on, pwm, read, screen, sensor, servo, set, temp, tone, turn, wait, when, add, eq } from '../book/kit'
import { doorSensor, notify, phoneHeld, phoneOn, rainSensor, show, slider, tones } from './kit'
import type { Status } from '../missions'
import type { CourseMonth } from './kit'

// ======================================================================
// 🤖 Class 10, "Invent": months 1 to 4. Lists of data, smart displays, the ESP32 with Wi-Fi, phone control.
// The phone missions use blocks (phone blocks have no typed version yet); all the others are typed.
// ======================================================================

const SCREEN = 'For the screen: #include <LiquidCrystal_I2C.h> and LiquidCrystal_I2C lcd(0x27, 16, 2); at the top, lcd.init(); and lcd.backlight(); in setup. '
const LCD = `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);
`
const LCD_ON = `  lcd.init();
  lcd.backlight();`
const CELSIUS = `float celsius() {
  return (analogRead(A0) * 5 / 1023.0 - 0.5) * 100;
}
`
// the numbers of all facts that start like this, e.g. servo: or phoneNow:heat:
const nums = (s: Status, prefix: string) => s.facts.filter((f) => f.startsWith(prefix)).map((f) => Number(f.slice(prefix.length)))
const some = (s: Status, prefix: string, ok: (n: number) => boolean) => nums(s, prefix).some(ok)

export const MONTHS_A: CourseMonth[] = [
  {
    title: 'Arrays and data',
    emoji: '🗂️',
    weeks: [
      [
        'One name, many boxes',
        {
          title: 'Running light from a list',
          pieces: [leds([['D13', 'red'], ['D12', 'yellow'], ['D11', 'green'], ['D10', 'blue']])],
          code: 'put the four pins into a list and walk through it',
          how: 'At the top: const int lamps[] = {13, 12, 11, 10}; In setup: for (int i = 0; i < 4; i++) pinMode(lamps[i], OUTPUT); In loop the same for: lamps[i] on, delay(200), off.',
          sketch: `const int lamps[] = {13, 12, 11, 10};

void setup() {
  for (int i = 0; i < 4; i++) {
    pinMode(lamps[i], OUTPUT);
  }
}

void loop() {
  for (int i = 0; i < 4; i++) {
    digitalWrite(lamps[i], HIGH);
    delay(200);
    digitalWrite(lamps[i], LOW);
  }
}
`,
          typed: ['array', '[ ]', 'for', 'digitalWrite'],
          tests: [['One after the other', 'Press Start.', ['litOnly:red', 'litOnly:yellow', 'litOnly:green', 'litOnly:blue']]],
          explore: ['Change only the list: 13, 11, 12, 10. What happens?', 'Let the light run back again.', 'Ten lamps: how many lines of the loop must you change?'],
          learn: [
            ['A street of boxes', 'A list (array) is one name for many boxes in a row. lamps[0] is the first box, lamps[3] the fourth.', 'variable'],
            ['Counting starts at 0', 'The number in [ ] says how many steps you walk from the start. For the first box you walk 0 steps.', 'loopFlow'],
          ],
          ask: ['int a[] = {5, 8, 2}; What is a[1]?', ['8', '5', '2'], 0, 'a[0] is 5, so a[1] is the second one: 8.'],
        },
        {
          title: 'SOS from a list',
          pieces: [leds([['D13', 'red', 'lamp']]), buzzer('D8')],
          code: 'the list holds the lengths: 1 = short, 3 = long',
          how: 'const int sos[] = {1, 1, 1, 3, 3, 3, 1, 1, 1}; for i from 0 to 8: LED on, tone(8, 700), delay(sos[i] * 120), LED off, noTone(8), delay(120). After the list delay(1000).',
          sketch: `const int sos[] = {1, 1, 1, 3, 3, 3, 1, 1, 1};

void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  for (int i = 0; i < 9; i++) {
    digitalWrite(13, HIGH);
    tone(8, 700);
    delay(sos[i] * 120);
    digitalWrite(13, LOW);
    noTone(8);
    delay(120);
  }
  delay(1000);
}
`,
          typed: ['array', '[ ]', 'for', 'tone'],
          world: { kind: 'sea' },
          tests: [['Light and tone together', 'Press Start.', ['lit:red+tone:700']], ['With pauses between them', 'Listen.', ['!lit+!sound+@lit']]],
          explore: ['Write your own name in Morse code into the list.', 'Use a second list for the tones: every sign sounds different.', 'A friend shall read your message without knowing it. Does it work?'],
          learn: [
            ['Data and machine', 'The loop is the machine, the list is the message. With another list the same machine says something else.', 'loopFlow'],
            ['Letters as numbers', 'Computers know no letters, only numbers. Morse code did this already about 190 years ago with short and long.', 'codeVariable'],
          ],
          ask: ['What must you change for another message?', ['Only the list (and how many signs it has)', 'The whole program', 'The wiring'], 0, 'The program only plays what is in the list.'],
        },
        {
          hook: 'I have the marks of 40 students. Shall I make 40 variables: mark1, mark2, mark3 …? Who has a better idea?',
          ideas: [['One name and a number', 'marks[i] works with a loop. mark1, mark2 … does not.'], ['Separate data from code', 'Who wants another song changes the list, not the program. All good software is built like that.']],
          high: ['🖼️', 'A photo is a list', 'A phone photo is a list of millions of numbers: how red, how green, how blue each little point is. A filter is a loop that changes each number.'],
          asks: [['A list has 10 places. Which number has the last one?', '9.'], ['Where in daily life do you use numbered lists?', 'House numbers, seats, pages, queues …']],
          mistakes: ['The loop starts at 1: the first lamp is never used.', '{ } and [ ] are mixed up.'],
          home: 'Write five things of your school bag as a list. Which number has each one?',
        },
      ],
      [
        'Music and measurements',
        {
          title: 'A song in two lists',
          pieces: [buzzer('D8')],
          code: 'one list for the tones, one for the lengths',
          how: 'const int notes[] = {262, 262, 294, 262, 349, 330}; const int times[] = {1, 1, 2, 2, 2, 4}; In the for loop: tone(8, notes[i]); delay(times[i] * 150); noTone(8); delay(30).',
          sketch: `const int notes[] = {262, 262, 294, 262, 349, 330};
const int times[] = {1, 1, 2, 2, 2, 4};

void setup() {
}

void loop() {
  for (int i = 0; i < 6; i++) {
    tone(8, notes[i]);
    delay(times[i] * 150);
    noTone(8);
    delay(30);
  }
  delay(1000);
}
`,
          typed: ['array', '[ ]', 'for', 'tone'],
          tests: [['Four different tones', 'Press Start and listen.', tones(4)], ['A pause, then again', 'Wait for the end of the song.', ['!sound+@tone:330']]],
          explore: ['Add the second line of the birthday song.', 'Play the list backwards: i from 5 down to 0.', 'Play it one octave higher: which small change is enough?'],
          learn: [
            ['Two lists, one step', 'notes[2] and times[2] belong together, because both use the same i. Such lists are called parallel lists.', 'buzzer'],
            ['An octave is × 2', '262 times a second and 524 times a second sound like the same note, only higher.', 'codeVariable'],
          ],
          ask: ['notes has 6 values, times only 5. What happens at the last note?', ['There is no length for it: a mistake', 'It is played twice', 'It is louder'], 0, 'Both lists must have the same length.'],
        },
        {
          title: 'The calm thermometer',
          pieces: [sensor('temp', 'A0')],
          code: 'the average of the last 5 measurements',
          how: 'float last[5]; int place = 0; Every 200 ms: last[place] = celsius(); place = (place + 1) % 5; then add up all five, divide by 5, Serial.println. celsius() is ready on the page.',
          sketch: `float last[5];
int place = 0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  last[place] = celsius();
  place = (place + 1) % 5;
  float sum = 0;
  for (int i = 0; i < 5; i++) {
    sum = sum + last[i];
  }
  Serial.println(sum / 5);
  delay(200);
}

${CELSIUS}`,
          start: `void setup() {

}

void loop() {

}

// TMP36: volts → degrees
${CELSIUS}`,
          typed: ['array', '[ ]', 'for', '%', 'Serial.println'],
          play: [{ room: { temp: 20 }, secs: 2.5 }, { room: { temp: 40 }, secs: 2.5 }],
          watch: { onTheWay: (s) => now(s, 'codeRunning', 'hot') && some(s, 'said:', (n) => n > 22 && n < 38) },
          tests: [['Steady: the right value', 'Press Start at 20 degrees and wait.', ['tempNow:20+said:20']], ['A jump becomes a slope', 'Move the temperature quickly to 40 and watch the numbers.', ['onTheWay']], ['Then it arrives', 'Wait at 40 degrees.', ['tempNow:40+said:40']]],
          explore: ['Use 20 places. What gets better, what worse?', 'The first values after the start are too low. Why? Repair it.', 'Take the middle value and not the average. Which one ignores a single wrong measurement?'],
          learn: [
            ['A ring of boxes', 'After place 4 comes place 0 again: the newest value overwrites the oldest. So five boxes are enough for ever.', 'loopFlow'],
            ['% makes the ring', '(4 + 1) % 5 is 0. The rest of a division is perfect for going round in circles.', 'codeCompare'],
          ],
          ask: ['place is 4. What is (place + 1) % 5?', ['0', '5', '1'], 0, '5 divided by 5 leaves no rest.'],
        },
        {
          hook: 'One student says the room has 31 degrees, others say 24, 25, 24, 25. Whom do you believe? And what does a board do that has only one thermometer?',
          ideas: [['Smoothing', 'Average over time: calm, but a bit late. More values: calmer and later.'], ['The ring buffer', 'A fixed number of boxes, the oldest is overwritten. It runs in every phone and recorder.']],
          high: ['✈️', 'The black box', 'A flight recorder keeps the last hours of sound and data in a ring: the oldest is overwritten all the time. After an accident the last part is still there.'],
          asks: [['Why does the average start too low?', 'The empty boxes hold 0 and are counted too.'], ['Where is smoothing dangerous?', 'Where quick changes matter: a fire alarm, for example.']],
          mistakes: ['sum is not set to 0 in each round.', 'Divided by place and not by 5.'],
          home: 'Take your pulse five times today and work out the average. Which value is far off, and why?',
        },
      ],
      [
        'Search and remember',
        {
          title: 'The best mark',
          pieces: [screen],
          code: 'find the biggest number and the average of a list',
          how: `${SCREEN}int marks[] = {56, 78, 91, 64, 83}; int best = marks[0]; int sum = 0; in the for loop: sum += marks[i]; if (marks[i] > best) best = marks[i]; Show “Best” and best, below “Average” and sum / 5.`,
          sketch: `${LCD}
int marks[] = {56, 78, 91, 64, 83};

void setup() {
${LCD_ON}
  int best = marks[0];
  int sum = 0;
  for (int i = 0; i < 5; i++) {
    sum += marks[i];
    if (marks[i] > best) {
      best = marks[i];
    }
  }
  lcd.print("Best ");
  lcd.print(best);
  lcd.setCursor(0, 1);
  lcd.print("Average ");
  lcd.print(sum / 5);
}

void loop() {
}
`,
          typed: ['array', '[ ]', 'for', 'if', 'LCD.print'],
          tests: [['Best 91', 'Press Start.', ['lcdWord:best+lcdNum:91']], ['Average 74', 'Look at line 2.', ['lcdWord:average+lcdNum:74']]],
          explore: ['Find the smallest one, too.', 'In which place was the best one? You need a second variable.', 'How many students are above the average?'],
          learn: [
            ['King of the hill', 'The first number is king. Every other number may challenge it. Whoever is bigger becomes the new king. At the end the biggest one is left.', 'codeCompare'],
            ['Why not start with best = 0?', 'If all numbers are below zero (winter in the mountains!), 0 would win although it is not in the list.', 'codeVariable'],
          ],
          ask: ['How many comparisons do you need to find the biggest of 5 numbers?', ['4', '25', '1'], 0, 'The first one is king for free; four challengers are left.'],
        },
        {
          title: 'Show it once, it repeats for ever',
          pieces: [knob('A0', 'the arm'), buttons([['D2', 'record']]), servo('D9', 'the robot arm'), leds([['D13', 'red', 'recording']])],
          code: 'record 30 positions in 3 seconds, then play them again and again',
          how: '#include <Servo.h>. int moves[30]; int known = 0; Button: red on, for i < 30: moves[i] = map(analogRead(A0), 0, 1023, 0, 180); arm.write(moves[i]); delay(100); red off, known = 1. If known: play the list with the same loop.',
          sketch: `#include <Servo.h>
Servo arm;

int moves[30];
int known = 0;

void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
  arm.attach(9);
}

void loop() {
  if (digitalRead(2) == LOW) {
    digitalWrite(13, HIGH);
    for (int i = 0; i < 30; i++) {
      moves[i] = map(analogRead(A0), 0, 1023, 0, 180);
      arm.write(moves[i]);
      delay(100);
    }
    digitalWrite(13, LOW);
    known = 1;
  }
  if (known == 1) {
    for (int i = 0; i < 30; i++) {
      arm.write(moves[i]);
      delay(100);
    }
  }
}
`,
          typed: ['array', '[ ]', 'for', 'map', 'Servo.write'],
          world: { kind: 'factory' },
          play: [{ knob: 0.1 }, { press: 'D2', secs: 0.3 }, { press: null, secs: 1.2 }, { knob: 0.9, secs: 1.8 }, { knob: 0.5, secs: 3.5 }],
          watch: {
            replayLow: (s) => !now(s, 'lit') && s.flags.includes('lit:red') && some(s, 'servo:', (n) => n <= 40),
            replayHigh: (s) => !now(s, 'lit') && s.flags.includes('lit:red') && some(s, 'servo:', (n) => n >= 140),
          },
          tests: [['Recording: red light', 'Press Start and tap the button. Then you have 3 seconds: turn the knob from one end to the other!', ['lit:red']], ['It repeats your movement', 'Take your hand off and watch.', ['replayLow', 'replayHigh']]],
          explore: ['Play it twice as fast. And backwards.', 'Record a second arm in a second list.', 'Only store a position if it has changed. How much room do you save?'],
          learn: [
            ['Film for a machine', 'Ten pictures a second, 30 in all. A film works the same way: many still moments, played quickly.', 'servo'],
            ['Memory is small', 'An Arduino Uno has room for only about 900 such numbers. A phone has millions of times more.', 'variable'],
          ],
          ask: ['10 values a second, 30 places. How long is the recording?', ['3 seconds', '30 seconds', '300 seconds'], 0, '30 ÷ 10.'],
        },
        {
          hook: 'Here are ten closed envelopes with numbers. You may open one at a time and remember only one number. How do you find the biggest?',
          ideas: [['Algorithms', 'A clear recipe that works for 5 numbers also works for 5 million. It only takes longer.'], ['Sampling', 'How often do we measure? Too seldom: quick moves are lost. Too often: the memory is full.']],
          high: ['🎵', '44,100 numbers a second', 'Music on a CD is a list: 44,100 numbers for each second and each ear. A song of three minutes has about 16 million of them.'],
          asks: [['How do you find the two best ones?', 'Two kings. A challenger who beats only the second one takes that place.'], ['What is lost if we record only twice a second?', 'All quick movements in between.']],
          mistakes: ['best is set anew in every round of the loop.', 'The list is played before anything was recorded.'],
          home: 'Sort ten playing cards. Write down exactly how you do it, as a recipe.',
        },
      ],
      [
        'Bug hunt and a voting machine',
        {
          title: '🐞 One step too far',
          pieces: [leds([['D13', 'red'], ['D12', 'yellow'], ['D11', 'green']])],
          code: 'three lamps in a ring, for ever',
          how: 'The list has three places: 0, 1 and 2. i <= 3 also asks for place 3, which does not exist. Write i < 3.',
          sketch: `const int lamps[] = {13, 12, 11};

void setup() {
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
  pinMode(11, OUTPUT);
}

void loop() {
  for (int i = 0; i < 3; i++) {
    digitalWrite(lamps[i], HIGH);
    delay(300);
    digitalWrite(lamps[i], LOW);
  }
}
`,
          start: `// 🐞 It runs once, and then everything goes wrong!
const int lamps[] = {13, 12, 11};

void setup() {
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
  pinMode(11, OUTPUT);
}

void loop() {
  for (int i = 0; i <= 3; i++) {
    digitalWrite(lamps[i], HIGH);
    delay(300);
    digitalWrite(lamps[i], LOW);
  }
}
`,
          typed: ['array', '[ ]', 'for'],
          watch: { secondRound: (s) => s.flags.includes('litOnly:green') && now(s, 'codeRunning', 'litOnly:red') },
          tests: [['All three lamps', 'Press Start.', ['litOnly:red', 'litOnly:yellow', 'litOnly:green']], ['And the second round', 'Wait.', ['secondRound']]],
          explore: ['Write const int N = 3; and use N everywhere. Why is this safer?', 'What would i = 1 do at the start?', 'Make the same mistake when writing: lamps[3] = 10; What does Circuit Kids say?'],
          learn: [
            ['Off by one', 'The fence has 10 posts. How many gaps? Nine! Counting mistakes by one are the most famous bugs in the world.', 'codeCompare'],
            ['A real board does not warn you', 'It just reads whatever lies behind the list in its memory, and does strange things. Circuit Kids stops and tells you.', 'variable'],
          ],
          ask: ['A list has 8 places. Which loop is right?', ['for (int i = 0; i < 8; i++)', 'for (int i = 1; i <= 8; i++)', 'for (int i = 0; i <= 8; i++)'], 0, 'Places 0 to 7.'],
        },
        {
          title: 'Project: voting machine',
          pieces: [buttons([['D2', 'tea'], ['D3', 'milk'], ['D4', 'juice']]), screen],
          code: 'count the votes in a list and name the winner',
          how: `${SCREEN}const int pins[] = {2, 3, 4}; int votes[3]; For each i: if digitalRead(pins[i]) == LOW → votes[i]++, and while it is held delay(10). Then find the best place. Line 1: the three numbers. Line 2: “Tea”, “Milk” or “Juice”.`,
          sketch: `${LCD}
const int pins[] = {2, 3, 4};
int votes[3];

void setup() {
  for (int i = 0; i < 3; i++) {
    pinMode(pins[i], INPUT_PULLUP);
  }
${LCD_ON}
  result();
}

void loop() {
  for (int i = 0; i < 3; i++) {
    if (digitalRead(pins[i]) == LOW) {
      votes[i]++;
      result();
      while (digitalRead(pins[i]) == LOW) {
        delay(10);
      }
    }
  }
  delay(20);
}

void result() {
  int best = 0;
  lcd.clear();
  for (int i = 0; i < 3; i++) {
    lcd.print(votes[i]);
    lcd.print(" ");
    if (votes[i] > votes[best]) {
      best = i;
    }
  }
  lcd.setCursor(0, 1);
  if (best == 0) {
    lcd.print("Tea");
  } else if (best == 1) {
    lcd.print("Milk");
  } else {
    lcd.print("Juice");
  }
}
`,
          typed: ['array', '[ ]', 'function', 'while', 'LCD.print'],
          play: [{}, { press: 'D3', secs: 0.3 }, { press: null, secs: 0.5 }, { press: 'D4', secs: 0.3 }, { press: null, secs: 0.5 }, { press: 'D4', secs: 0.3 }, { press: null }],
          tests: [['One vote for milk', 'Press Start. Then press the second button once.', ['lcdNum:1+lcdWord:milk']], ['Juice takes the lead', 'Press the third button twice.', ['lcdNum:2+lcdWord:juice+@lcdWord:milk']]],
          explore: ['What does it show when two are equal? Make it write “Draw”.', 'Each person only one vote: how could you make sure of that?', 'Hide the numbers until a secret button ends the vote.'],
          learn: [
            ['Remember the place, not the value', 'best is the number of the box. So you know both: how many votes (votes[best]) and who it is.', 'variable'],
            ['Trust', 'A voting machine must count right, keep the vote secret and be checkable. That is why many countries also keep paper.', 'codeIf'],
          ],
          ask: ['votes is {2, 7, 4}. What is best at the end?', ['1', '7', '2'], 0, 'The place of the biggest number: votes[1].'],
        },
        {
          hook: 'We vote today: trip to the zoo or to the museum? How can everybody be sure that the result is honest?',
          ideas: [['Edges of a list', 'Test every loop with the first and the last place. Mistakes love the edges.'], ['Secret and checkable', 'Both at the same time is difficult. Let the class find ideas.']],
          high: ['🗳️', 'Hundreds of millions of votes', 'India votes with machines that are built simply on purpose: no network, no radio. A paper slip shows each voter that the vote was taken rightly.'],
          asks: [['What happens if a button gets stuck?', 'Our while loop waits for ever: one vote is counted, and then nothing works. Is that good?'], ['How do you test the machine before the vote?', 'A test vote with a known result.']],
          mistakes: ['One press counts many votes because the while is missing.', 'best holds the value and is then used as a place.'],
          home: 'Make a vote in your family with paper. Count with lines. Was everybody sure about the result?',
        },
      ],
    ],
  },
  {
    title: 'Smart displays',
    emoji: '📺',
    weeks: [
      [
        'Text that moves',
        {
          title: 'The wandering word',
          pieces: [screen],
          code: 'your word walks from the left to the right and back',
          how: `${SCREEN}void place(int x) { lcd.clear(); lcd.setCursor(x, 0); lcd.print("VOLT"); delay(200); } In loop: for x from 0 to 12, then from 11 down to 1.`,
          sketch: `${LCD}
void setup() {
${LCD_ON}
}

void loop() {
  for (int x = 0; x <= 12; x++) {
    place(x);
  }
  for (int x = 11; x >= 1; x--) {
    place(x);
  }
}

void place(int x) {
  lcd.clear();
  lcd.setCursor(x, 0);
  lcd.print("VOLT");
  delay(200);
}
`,
          typed: ['function', 'for', 'LCD.setCursor', 'LCD.print'],
          play: [{ secs: 6 }],
          watch: { back: (s) => s.flags.includes('lcdAt1:12') && now(s, 'codeRunning', 'lcdAt1:5') },
          tests: [['From left to right', 'Press Start.', ['lcdAt1:0', 'lcdAt1:6', 'lcdAt1:12']], ['And back', 'Wait.', ['back']]],
          explore: ['Two words that walk towards each other.', 'Let it jump between line 1 and line 2.', 'A fish ><> that swims, and turns round at the edge.'],
          learn: [
            ['Films are lies', 'Nothing moves on the screen. It is wiped and drawn again one box further. Our eyes do the rest.', 'lcd'],
            ['Where does it stop?', 'The screen has 16 boxes, VOLT needs 4. The last start place is 16 − 4 = 12.', 'codeVariable'],
          ],
          ask: ['A word with 7 letters. What is the last start place where it fits?', ['9', '7', '16'], 0, '16 − 7.'],
        },
        {
          title: 'A bar that grows',
          pieces: [knob('A0', 'loudness'), screen],
          code: 'show the knob as a number and as a bar of #',
          how: `${SCREEN}int raw = analogRead(A0); line 1: raw * 100L / 1023 and "%   ". Line 2: int n = map(raw, 0, 1023, 0, 16); for i < 16: if (i < n) print "#", else print " ". delay(100).`,
          sketch: `${LCD}
void setup() {
${LCD_ON}
}

void loop() {
  int raw = analogRead(A0);
  lcd.setCursor(0, 0);
  lcd.print(raw * 100L / 1023);
  lcd.print("%   ");
  int n = map(raw, 0, 1023, 0, 16);
  lcd.setCursor(0, 1);
  for (int i = 0; i < 16; i++) {
    if (i < n) {
      lcd.print("#");
    } else {
      lcd.print(" ");
    }
  }
  delay(100);
}
`,
          typed: ['map', 'for', 'if', 'LCD.print'],
          play: [{ knob: 0.2 }, { knob: 0.95 }, { knob: 0.3 }],
          watch: {
            shortBar: (s) => now(s, 'codeRunning') && some(s, 'lcdLen2:', (n) => n <= 6) && some(s, 'lcdNum:', (n) => n > 0 && n <= 40),
            longBar: (s) => now(s, 'codeRunning') && some(s, 'lcdLen2:', (n) => n >= 13) && some(s, 'lcdNum:', (n) => n >= 80),
            shortAgain: (s) => s.flags.includes('longBar') && now(s, 'codeRunning') && some(s, 'lcdLen2:', (n) => n <= 6),
          },
          tests: [['A small value, a short bar', 'Press Start and turn the knob down to about 20 %.', ['shortBar']], ['A big value, a long bar', 'Turn it far up.', ['longBar']], ['It shrinks again, with nothing left over', 'Turn it back.', ['shortAgain']]],
          explore: ['Why do we also print the spaces? Try without them.', 'Mark the highest value that was ever reached with a |.', 'Show two bars: line 1 and line 2 for two knobs.'],
          learn: [
            ['Pictures are quicker than numbers', 'Battery, loudness, loading: we see a bar in a moment. A number must be read and thought about.', 'lcd'],
            ['Always draw all 16 boxes', 'So old signs are overwritten and the screen does not flicker as it would with clear().', 'loopFlow'],
          ],
          ask: ['The knob is at 50 %. How many # are shown?', ['8', '50', '16'], 0, 'Half of 16.'],
        },
        {
          hook: 'Flip through a thumb cinema. How many pictures a second does it need until your eye believes it?',
          ideas: [['Redraw', 'Wipe and draw (simple, flickers) or overwrite everything (calm).'], ['Number or picture?', 'Who looks for how long? A driver needs a bar, a doctor needs the number.']],
          high: ['🎮', '60 times a second', 'A game draws the whole picture 60 times every second: for each point of the screen, with light and shadow. The idea is the same as with your word.'],
          asks: [['Why does the program flicker with clear()?', 'For a moment the screen is empty.'], ['Where do you see bars every day?', 'Battery, signal, loading, volume, fuel.']],
          mistakes: ['setCursor(0, 1) and setCursor(1, 0) are mixed up: first the box, then the line.', 'map goes to 15 and the bar never gets full.'],
          home: 'Draw a thumb cinema with 12 pages on the corner of an old notebook.',
        },
      ],
      [
        'Pages and menus',
        {
          title: 'Turn the page',
          pieces: [sensor('temp', 'A0'), buttons([['D2', 'next page']]), screen],
          code: 'one button, three pages: warmth, seconds, name',
          how: `${SCREEN}Button: page = (page + 1) % 3; lcd.clear(); while held delay(10). Page 0: “Temp” and celsius(). Page 1: “Seconds” and millis() / 1000. Page 2: “Made by” and your name. celsius() is ready on the page.`,
          sketch: `${LCD}
int page = 0;

void setup() {
  pinMode(2, INPUT_PULLUP);
${LCD_ON}
}

void loop() {
  if (digitalRead(2) == LOW) {
    page = (page + 1) % 3;
    lcd.clear();
    while (digitalRead(2) == LOW) {
      delay(10);
    }
  }
  lcd.setCursor(0, 0);
  if (page == 0) {
    lcd.print("Temp ");
    lcd.print(celsius(), 1);
  } else if (page == 1) {
    lcd.print("Seconds ");
    lcd.print(millis() / 1000);
  } else {
    lcd.print("Made by Volt");
  }
  delay(100);
}

${CELSIUS}`,
          start: `void setup() {

}

void loop() {

}

// TMP36: volts → degrees
${CELSIUS}`,
          typed: ['%', 'if', 'while', 'LCD.print'],
          play: [{}, { press: 'D2', secs: 0.3 }, { press: null }, { press: 'D2', secs: 0.3 }, { press: null }, { press: 'D2', secs: 0.3 }, { press: null }],
          watch: { firstAgain: (s) => s.flags.includes('lcdWord:made') && now(s, 'codeRunning', 'lcdWord:temp') },
          tests: [['Page 1', 'Press Start.', ['lcdWord:temp']], ['Page 2 and page 3', 'Press the button twice.', ['lcdWord:seconds', 'lcdWord:made']], ['Round and round', 'Once more: you are back on page 1.', ['firstAgain']]],
          explore: ['A fourth page. Which number must change too?', 'A second button for “back”. What is (page + 2) % 3?', 'Show the page number in the corner: 1/3.'],
          learn: [
            ['One variable decides', 'page is the state of your machine. The button only changes the state; the rest of the program draws what belongs to it.', 'codeIf'],
            ['Wait for the finger', 'The while loop waits until you let go. So one press is one page, however long you hold it.', 'buttonHold'],
          ],
          ask: ['There are 3 pages, 0 to 2, and page is 2. What is (page + 1) % 3?', ['0', '3', '1'], 0, 'Back to the first one.'],
        },
        {
          title: 'A real menu',
          pieces: [buttons([['D2', 'next'], ['D3', 'OK']]), leds([['D13', 'red'], ['D12', 'yellow'], ['D11', 'green']]), screen],
          code: '“next” chooses a lamp, “OK” switches it',
          how: `${SCREEN}const int lamps[] = {13, 12, 11}; int state[3]; int item = 0; next → item = (item + 1) % 3; OK → state[item] = !state[item]; digitalWrite(lamps[item], state[item]). Show “Lamp” and item + 1, below “on” or “off”.`,
          sketch: `${LCD}
const int lamps[] = {13, 12, 11};
int state[3];
int item = 0;

void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(3, INPUT_PULLUP);
  for (int i = 0; i < 3; i++) {
    pinMode(lamps[i], OUTPUT);
  }
${LCD_ON}
  draw();
}

void loop() {
  if (digitalRead(2) == LOW) {
    item = (item + 1) % 3;
    draw();
    release(2);
  }
  if (digitalRead(3) == LOW) {
    state[item] = !state[item];
    digitalWrite(lamps[item], state[item]);
    draw();
    release(3);
  }
  delay(20);
}

void draw() {
  lcd.clear();
  lcd.print("Lamp ");
  lcd.print(item + 1);
  lcd.setCursor(0, 1);
  if (state[item]) {
    lcd.print("on");
  } else {
    lcd.print("off");
  }
}

// wait until the button is let go
void release(int pin) {
  while (digitalRead(pin) == LOW) {
    delay(10);
  }
}
`,
          typed: ['array', '[ ]', 'function', 'while', '%'],
          play: [{}, { press: 'D3', secs: 0.3 }, { press: null, secs: 0.5 }, { press: 'D2', secs: 0.3 }, { press: null, secs: 0.5 }, { press: 'D3', secs: 0.3 }, { press: null, secs: 0.5 }, { press: 'D3', secs: 0.3 }, { press: null }],
          tests: [['OK switches lamp 1', 'Press Start, then “OK”.', ['litOnly:red+lcdNum:1+lcdWord:on']], ['Next, OK: two lamps', 'Press “next”, then “OK”.', ['lit:red+lit:yellow+lcdNum:2+lcdWord:on']], ['OK again: lamp 2 goes off', 'Press “OK” once more.', ['litOnly:red+lcdNum:2+lcdWord:off+@lit:yellow']]],
          explore: ['An item “All off”.', 'The item “Blink”: what does OK do there?', 'Give the menu to somebody who does not know it. Where do they get stuck?'],
          learn: [
            ['Choose, then act', 'Two buttons are enough for a hundred functions. Old phones, printers and ovens work like this.', 'lcd'],
            ['! turns 0 and 1 round', 'state[item] = !state[item]; makes off from on and on from off.', 'codeCompare'],
          ],
          ask: ['With “next” and “OK” only: how do you get back from lamp 2 to lamp 1?', ['Press next twice', 'Press OK', 'It is not possible'], 0, 'The menu is a ring: 2 → 3 → 1.'],
        },
        {
          hook: 'A washing machine: one knob, one button, 14 programs. A phone: no buttons, a million functions. What makes a machine easy to use?',
          ideas: [['States', 'Draw circles for the pages and arrows for the buttons. The drawing is the program.'], ['Use it, do not explain it', 'A good test: give it to somebody and say nothing. Watch and write down.']],
          high: ['🏧', 'Millions of hands', 'A cash machine must be understood by everybody: young and old, with and without glasses, in many languages. Every word on it was tested with real people.'],
          asks: [['What should happen after a minute without a press?', 'Back to the start page, or light off.'], ['How many presses to switch lamp 3 from the start?', 'next, next, OK: three.']],
          mistakes: ['The page is drawn new only in setup.', 'release() is missing: the menu runs like mad.'],
          home: 'Draw the menu of a device at home with circles and arrows.',
        },
      ],
      [
        'Time on the screen',
        {
          title: 'My own digital clock',
          pieces: [screen],
          code: 'hours : minutes : seconds, always with two digits',
          how: `${SCREEN}long total = 8 * 3600L + 59 * 60 + 50 + millis() / 1000; hours = total / 3600, minutes = total / 60 % 60, seconds = total % 60. void two(int n) { if (n < 10) lcd.print(0); lcd.print(n); }`,
          sketch: `${LCD}
// the clock starts at 08:59:50
const long START = 8 * 3600L + 59 * 60 + 50;

void setup() {
${LCD_ON}
}

void loop() {
  long total = START + millis() / 1000;
  lcd.setCursor(0, 0);
  two(total / 3600);
  lcd.print(":");
  two(total / 60 % 60);
  lcd.print(":");
  two(total % 60);
  delay(100);
}

void two(int n) {
  if (n < 10) {
    lcd.print(0);
  }
  lcd.print(n);
}
`,
          typed: ['millis', 'function', '%', 'LCD.print'],
          play: [{ secs: 14 }],
          tests: [['Shortly before nine', 'Press Start.', ['lcdNum:8+lcdNum:59+lcdLen1:8']], ['Nine o’clock!', 'Wait ten seconds.', ['lcdNum:9+lcdNum:0+lcdLen1:8']]],
          explore: ['Let it ring at 09:00:00.', 'What happens after 24 hours? Where do you need % 24?', 'Let it run beside a real clock for an hour. How many seconds is it off?'],
          learn: [
            ['Base 60', 'We count time in sixties because of the Babylonians, 4,000 years ago: 60 can be divided by 2, 3, 4, 5, 6 …', 'codeVariable'],
            ['/ and % are a team', '/ says how many whole minutes there are, % says how many seconds are left over.', 'codeMs'],
          ],
          ask: ['total is 125 seconds. What are total / 60 and total % 60?', ['2 and 5', '2 and 25', '1 and 65'], 0, '125 = 2 × 60 + 5.'],
        },
        {
          title: 'Kitchen timer',
          pieces: [buttons([['D2', '+10 seconds'], ['D3', 'start']]), buzzer('D8'), screen],
          code: 'set the time, start, count down, ring',
          how: `${SCREEN}+10 → left = left + 10, then wait until the button is let go. Start → while (left > 0) { delay(1000); left--; show(); } then three beeps. show() prints “Left”, the number and two spaces.`,
          sketch: `${LCD}
int left = 0;

void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(3, INPUT_PULLUP);
${LCD_ON}
  show();
}

void loop() {
  if (digitalRead(2) == LOW) {
    left = left + 10;
    show();
    while (digitalRead(2) == LOW) {
      delay(10);
    }
  }
  if (digitalRead(3) == LOW && left > 0) {
    while (left > 0) {
      delay(1000);
      left--;
      show();
    }
    ring();
  }
  delay(20);
}

void show() {
  lcd.setCursor(0, 0);
  lcd.print("Left ");
  lcd.print(left);
  lcd.print("  ");
}

void ring() {
  for (int i = 0; i < 3; i++) {
    tone(8, 1000);
    delay(300);
    noTone(8);
    delay(200);
  }
}
`,
          typed: ['function', 'while', 'tone', 'LCD.print'],
          world: { kind: 'kitchen' },
          play: [{}, { press: 'D2', secs: 0.3 }, { press: null, secs: 0.5 }, { press: 'D3', secs: 0.3 }, { press: null, secs: 11.5 }],
          tests: [['Set ten seconds', 'Press Start, then “+10”.', ['lcdNum:10+!sound']], ['It counts down', 'Press “start” and watch.', ['lcdNum:5+@lcdNum:10']], ['Ring!', 'Wait until it is 0.', ['lcdNum:0+sound']]],
          explore: ['While it counts, no button works. Repair this with millis().', 'Show minutes and seconds.', 'A bar that gets shorter while the time runs.'],
          learn: [
            ['while: as long as', 'for is best if you know how often. while is best if you only know until when.', 'loopFlow'],
            ['99 has two digits, 100 has three', 'The two spaces at the end wipe away old digits.', 'lcd'],
          ],
          ask: ['What does while (left > 0) do when left is 0 at the start?', ['Nothing, it is skipped', 'It runs once', 'It runs for ever'], 0, 'The question comes first.'],
        },
        {
          hook: 'Close your eyes. Raise your hand when you think one minute is over. Who was the nearest? How does a clock do it?',
          ideas: [['Quartz', 'A tiny crystal swings many thousand times a second. Counting the swings is all a clock does.'], ['Whole numbers', '/ and % on whole numbers split time, money and lengths into units.']],
          high: ['🛰️', 'Time makes the map', 'Satellites for navigation carry atomic clocks. An error of one millionth of a second would put you 300 metres away from your real place.'],
          asks: [['Why does our clock not know the real time?', 'It only knows how long it has been on. A clock chip with its own battery, or the internet, helps.'], ['How much is 3,725 seconds?', '1 hour, 2 minutes, 5 seconds.']],
          mistakes: ['59 * 60 * 60 without L is too big for int on a real Uno.', 'The leading zero is missing: 9:5:3.'],
          home: 'Work out your age in seconds, at least roughly. Will it still fit into an int?',
        },
      ],
      [
        'Bug hunt and an info board',
        {
          title: '🐞 Where does 992 come from?',
          pieces: [screen],
          code: 'count from 102 down to 95, without ghosts',
          how: 'The new number is shorter and the last old digit stays. Print a space after the number: lcd.print("  ");',
          sketch: `${LCD}
void setup() {
${LCD_ON}
}

void loop() {
  for (int n = 102; n >= 95; n--) {
    lcd.setCursor(0, 0);
    lcd.print(n);
    lcd.print("  ");
    delay(400);
  }
}
`,
          start: `// 🐞 102, 101, 100, 990, 980 … ?!
${LCD}
void setup() {
${LCD_ON}
}

void loop() {
  for (int n = 102; n >= 95; n--) {
    lcd.setCursor(0, 0);
    lcd.print(n);
    delay(400);
  }
}
`,
          typed: ['for', 'LCD.setCursor', 'LCD.print'],
          tests: [['102, 101, 100', 'Press Start.', ['lcdNum:102', 'lcdNum:100']], ['99, 98, without ghosts', 'Look closely.', ['lcdNum:99+lcdLen1:2', 'lcdNum:98+lcdLen1:2']]],
          explore: ['Repair it with lcd.clear() as well. Which way is nicer to look at?', 'Write the numbers so that they stand at the right: " 99" below "102".', 'Where did this mistake hide in your older programs?'],
          learn: [
            ['The screen forgets nothing', 'Every box keeps its sign until something new is written there or the screen is wiped.', 'lcd'],
            ['Test the change of length', '9 → 10, 99 → 100, 0 → −1: at these places displays go wrong. Test them on purpose.', 'codeCompare'],
          ],
          ask: ['The screen shows 100. You print 7 at the same place. What can you read?', ['700', '7', '107'], 0, 'The two zeros are still there.'],
        },
        {
          title: 'Project: the info board',
          pieces: [sensor('temp', 'A0'), leds([['D13', 'red', 'warning']]), screen],
          code: 'three messages in turn; a heat warning breaks in at once',
          how: `${SCREEN}page = millis() / 2000 % 3. If page or warning has changed → lcd.clear(). celsius() > 35: red on and “Too hot! Drink”. Else page 0 “Good morning”, 1 “Temp” and the value, 2 “Sports day: Fri”. celsius() is ready.`,
          sketch: `${LCD}
int before = -1;

void setup() {
  pinMode(13, OUTPUT);
${LCD_ON}
}

void loop() {
  int page = millis() / 2000 % 3;
  bool hot = celsius() > 35;
  if (hot) {
    page = 3;
  }
  digitalWrite(13, hot);
  if (page != before) {
    lcd.clear();
    before = page;
    draw(page);
  }
  delay(50);
}

void draw(int page) {
  if (page == 0) {
    lcd.print("Good morning");
  } else if (page == 1) {
    lcd.print("Temp ");
    lcd.print(celsius(), 1);
  } else if (page == 2) {
    lcd.print("Sports day: Fri");
  } else {
    lcd.print("Too hot! Drink");
  }
}

${CELSIUS}`,
          start: `void setup() {

}

void loop() {

}

// TMP36: volts → degrees
${CELSIUS}`,
          typed: ['millis', 'function', 'if', 'LCD.print'],
          play: [{ room: { temp: 24 }, secs: 7 }, { room: { temp: 39 } }, { room: { temp: 24 }, secs: 2 }],
          watch: { calmAgain: (s) => s.flags.includes('lit:red') && now(s, 'codeRunning', 'cool', 'powered:display') && !now(s, 'lit') && nums(s, 'lcdLen1:').length > 0 },
          tests: [['Three messages in turn', 'Press Start and watch for seven seconds.', ['lcdWord:morning+!lit', 'lcdWord:temp+!lit', 'lcdWord:sports+!lit']], ['Heat: the warning comes at once', 'Move the temperature above 35.', ['hot+lit:red+lcdWord:hot']], ['Cooler: back to normal', 'Cool it down again.', ['calmAgain']]],
          explore: ['Real messages of your school, on two lines.', 'A button that stops a message so that you can read it longer.', 'The warning should stay until it is below 33. Why is this better?'],
          learn: [
            ['Draw only if something changes', 'before remembers what is on the screen. So it does not flicker, and the board has time for other things.', 'codeIf'],
            ['Important things jump the queue', 'A warning must not wait for its turn. First ask about danger, then about the rest.', 'codeMs'],
          ],
          ask: ['What does millis() / 2000 % 3 do?', ['It changes every 2 seconds between 0, 1 and 2', 'It counts to 2000', 'It waits 3 seconds'], 0, 'The first part counts steps of 2 seconds, the rest goes round in a ring of three.'],
        },
        {
          hook: 'Stand in front of our notice board for ten seconds. Turn round. What do you still know? What does a good display do differently?',
          ideas: [['Priorities', 'Danger, then today, then nice to know.'], ['Readable', 'Short words, enough time, no flicker. Read it aloud twice: that is how long it must stay.']],
          high: ['🚉', 'The flapping boards', 'Old railway stations had boards with little flaps that turned with a rattle. Many people miss the sound: it told them that something had changed.'],
          asks: [['How long must a text of 16 letters stay?', 'At least two seconds, for small children longer.'], ['Who may change the messages?', 'Talk about responsibility: one wrong alarm and nobody believes the next one.']],
          mistakes: ['clear() in each round: it flickers.', 'before is not set, so it is drawn all the time.'],
          home: 'Write three messages for your school with at most 16 letters on each line.',
        },
      ],
    ],
  },
  {
    title: 'ESP32 and Wi-Fi',
    emoji: '📡',
    weeks: [
      [
        'A new board',
        {
          title: 'Hello, ESP32!',
          board: 'esp32',
          pieces: [leds([['D18', 'red'], ['D19', 'green']])],
          code: 'two lamps blink in turn on pins 18 and 19',
          how: 'The same language as before, only other pins: pinMode(18, OUTPUT); pinMode(19, OUTPUT); then red on, green off, delay(500), and the other way round.',
          sketch: `void setup() {
  pinMode(18, OUTPUT);
  pinMode(19, OUTPUT);
}

void loop() {
  digitalWrite(18, HIGH);
  digitalWrite(19, LOW);
  delay(500);
  digitalWrite(18, LOW);
  digitalWrite(19, HIGH);
  delay(500);
}
`,
          typed: ['digitalWrite', 'delay'],
          tests: [['In turn', 'Press Start.', ['litOnly:red', 'litOnly:green']]],
          explore: ['The lamps are darker than on the Arduino. Why?', 'What do you have to change so that your oldest Arduino program runs here?', 'Look up: how much does each board cost, and what can each do?'],
          learn: [
            ['Small, fast, with radio', 'The ESP32 works more than ten times as fast as the Uno, remembers far more, and has Wi-Fi and Bluetooth inside.', 'wifi'],
            ['3.3 volts!', 'Its pins give and take 3.3 volts. 5 volts on a pin can destroy it. That is why its power pin is called 3V3.', 'resistor'],
          ],
          ask: ['What can the ESP32 do that an Arduino Uno cannot?', ['Talk by Wi-Fi and Bluetooth', 'Switch on an LED', 'Use the word delay'], 0, 'The radio is built in.'],
        },
        {
          title: 'Four times finer',
          board: 'esp32',
          pieces: [knob('D34', 'brightness'), leds([['D18', 'yellow']])],
          code: 'the knob gives 0 to 4095: show per cent and dim the lamp',
          how: 'Serial.begin(9600); int raw = analogRead(34); Serial.println(raw * 100L / 4095); analogWrite(18, raw / 16); delay(100).',
          sketch: `void setup() {
  Serial.begin(9600);
  pinMode(18, OUTPUT);
}

void loop() {
  int raw = analogRead(34);
  Serial.println(raw * 100L / 4095);
  analogWrite(18, raw / 16);
  delay(100);
}
`,
          typed: ['analogRead', 'analogWrite', 'Serial.println'],
          play: [{ knob: 0.05 }, { knob: 0.95 }],
          watch: {
            low: (s) => now(s, 'codeRunning') && !now(s, 'lit') && some(s, 'said:', (n) => n <= 15),
            full: (s) => now(s, 'codeRunning', 'lit:yellow') && some(s, 'said:', (n) => n >= 85 && n <= 100),
          },
          tests: [['Almost nothing', 'Press Start and turn the knob down to about 5 %.', ['low']], ['Almost everything', 'Turn it far up: a number near 100, and light.', ['full']]],
          explore: ['Why / 16? What is 4095 / 16?', 'Print the raw number. How much does it jump when you do not touch the knob?', 'Which programs of yours have 1023 inside? They would be wrong here.'],
          learn: [
            ['10 bits or 12 bits', 'The Uno splits the voltage into 1,024 steps, the ESP32 into 4,096. Finer steps see smaller changes.', 'sensorNumber'],
            ['Not every pin can do everything', 'Pin 34 can only listen. Pins 21 and 22 belong to the screen. A look at the pin plan saves an hour.', 'knobTurn'],
          ],
          ask: ['The knob is in the middle. What does analogRead give on the ESP32?', ['About 2048', 'About 512', 'About 128'], 0, 'Half of 4096.'],
        },
        {
          hook: 'Here are two boards. One costs as much as two ice creams and can talk to the whole world. Which one is it, and why do we still use the other one?',
          ideas: [['Same language, other body', 'Programs move easily. Pins, volts and numbers must be checked.'], ['Choose the right tool', 'The Uno is robust and simple, the ESP32 is strong and connected.']],
          high: ['💡', 'A computer in the lamp', 'Many lamps you can control by phone have a chip of this family inside. A whole computer with radio, smaller than a stamp.'],
          asks: [['What happens with 5 volts on an ESP32 pin?', 'It can die. Use a voltage divider in between.'], ['Why are the lamps darker?', '3.3 volts push less current through the same resistor.']],
          mistakes: ['Pin 34 is used as an output.', '1023 is still in the formula.'],
          home: 'Find three devices at home with Wi-Fi. What do they send, what do they receive?',
        },
      ],
      [
        'Online!',
        {
          title: 'My room on the phone',
          board: 'esp32',
          phone: 'wifi',
          pieces: [sensor('temp', 'D34')],
          code: 'send the temperature to the phone every second',
          how: 'Use “show on phone” with the name Heat and the “temperature” block on pin 34. Then wait 1 second.',
          loop: [show('Heat', temp('D34')), wait(1)],
          play: [{ room: { temp: 22 }, secs: 6 }, { room: { temp: 35 }, secs: 2.5 }],
          watch: { warmOnPhone: (s) => now(s, 'codeRunning', 'hot') && some(s, 'phoneNow:heat:', (n) => n >= 29) },
          tests: [['The phone gets numbers', 'Press Start and look at the phone. Wait for five points.', ['phoneData5']], ['A warm room', 'Heat the room to more than 30 degrees. The phone follows.', ['warmOnPhone']]],
          explore: ['Send every 5 seconds. What is better, what is worse?', 'How long is the way? From the sensor to the phone: name each station.', 'Who else could read your temperature? Should they?'],
          learn: [
            ['From the sensor to your hand', 'The ESP32 turns the number into radio waves, the router catches them, and your phone asks the router.', 'wifi'],
            ['Little letters', 'Data travels in small packets, each with an address, like letters in the post. Lost ones are sent again.', 'serial'],
          ],
          ask: ['Why do we wait one second between two numbers?', ['More is not needed, and it saves power and radio traffic', 'The phone is too old', 'The sensor needs a break of one second'], 0, 'A room does not change its warmth in a tenth of a second.'],
        },
        {
          title: 'Lamp from the sofa',
          board: 'esp32',
          phone: 'wifi',
          pieces: [leds([['D18', 'yellow', 'lamp']])],
          code: 'a switch on the phone switches the lamp',
          how: 'if “phone switch Lamp is on” → pin 18 ON, else → pin 18 OFF.',
          loop: [when(phoneOn('Lamp'), [on('D18')], [off('D18')])],
          world: { kind: 'room' },
          play: [{}, { phone: { switches: { Lamp: true } } }, { phone: { switches: { Lamp: false } } }],
          tests: [['At first it is dark', 'Press Start.', ['!phoneSwitchOn+!lit']], ['Switch it on', 'Tap the switch on the phone.', ['phoneSwitchOn+lit:yellow']], ['And off again', 'Tap it once more.', ['!phoneSwitchOn+!lit+@lit']]],
          explore: ['Put a button on the wall too. What should happen if both are used?', 'What does the lamp do when the Wi-Fi is down?', 'Draw the way of your tap from the finger to the lamp.'],
          learn: [
            ['Now it goes the other way', 'Before, the board talked and the phone listened. Now the phone commands. The radio works in both directions.', 'wifi'],
            ['Ask again and again', 'The loop asks many times a second: is the switch on? So the lamp reacts in a moment.', 'loopFlow'],
          ],
          ask: ['What would happen without “else → OFF”?', ['The lamp would never go off again', 'It would never go on', 'It would blink'], 0, 'Nobody tells the pin to switch off.'],
        },
        {
          hook: 'You send a message to the person next to you. How far does it travel? (Often thousands of kilometres!) Let us draw the way.',
          ideas: [['Sender, network, receiver', 'Board, router, phone. If something does not work: at which station does it stop?'], ['The internet of things', 'Not only people talk on the internet. Lamps, pumps and buses do too.']],
          high: ['🌊', 'The internet lies in the sea', 'Nearly all data between the continents runs through cables on the sea floor, as thick as a garden hose. Light flashes inside them, around the world in less than a second.'],
          asks: [['What is a router?', 'The post office of your home.'], ['Does the lamp need the internet?', 'No, Wi-Fi at home is enough. Only from far away it needs the internet.']],
          mistakes: ['The wait is missing: too many messages.', 'The names on the phone and in the program are different.'],
          home: 'Count the devices at home that use the Wi-Fi. Ask before you look at the router!',
        },
      ],
      [
        'Numbers on the way',
        {
          title: 'Steer with a finger',
          board: 'esp32',
          phone: 'wifi',
          pieces: [servo('D18', 'a camera')],
          code: 'the slider on the phone (0 to 100) turns the servo (0 to 180)',
          how: 'Set angle to “phone slider Camera” × 1.8. Then turn the servo on pin 18 to angle.',
          needs: ['var'],
          loop: [set('angle', slider('Camera'), '×', 1.8), turn('D18', 'angle')],
          play: [{}, { phone: { sliders: { Camera: 5 } } }, { phone: { sliders: { Camera: 95 } } }],
          watch: {
            lookLeft: (s) => now(s, 'codeRunning') && some(s, 'servo:', (n) => n <= 20),
            lookRight: (s) => now(s, 'codeRunning') && some(s, 'servo:', (n) => n >= 160),
          },
          tests: [['Look to one side', 'Press Start and pull the slider far to the left.', ['lookLeft']], ['Look to the other side', 'Now far to the right.', ['lookRight']]],
          explore: ['Turn the direction round: left on the phone = right at the servo.', 'Allow only 45 to 135 degrees.', 'The network is slow today. How would you notice it here?'],
          learn: [
            ['Two scales, one factor', '100 steps should become 180 degrees: 180 ÷ 100 = 1.8. Multiply, and the scales fit together.', 'servo'],
            ['The delay', 'Between your finger and the motor lies a short time. For a lamp it does not matter. For a car it matters very much.', 'wifi'],
          ],
          ask: ['The slider stands at 50. Where is the servo?', ['90 degrees', '50 degrees', '180 degrees'], 0, '50 × 1.8.'],
        },
        {
          title: 'Two sensors, two curves',
          board: 'esp32',
          phone: 'wifi',
          pieces: [sensor('temp', 'D34'), lightSensor('D35')],
          code: 'warmth and light (in per cent) go to the phone',
          how: 'Set light to “read pin 35” ÷ 41 (4095 ÷ 41 is about 100). Show Heat with the temperature, show Light with light. Wait 1 second.',
          needs: ['var'],
          loop: [set('light', read('D35'), '÷', 41), show('Heat', temp('D34')), show('Light', 'light'), wait(1)],
          play: [{ light: 1, secs: 2.5 }, { light: 0.05, secs: 2.5 }, { light: 1, secs: 2.5 }],
          watch: {
            sunny: (s) => now(s, 'codeRunning', 'bright') && some(s, 'phoneNow:light:', (n) => n >= 60) && nums(s, 'phoneNow:heat:').length > 0,
            night: (s) => now(s, 'codeRunning', 'dark') && some(s, 'phoneNow:light:', (n) => n <= 45),
          },
          tests: [['A bright day', 'Press Start with much light. The phone shows Heat and Light.', ['sunny']], ['Night', 'Make it dark. The light curve falls.', ['night']]],
          explore: ['Does it get warmer when it gets brighter? Try outside.', 'A third curve: which sensor?', 'How many numbers do you send on one day?'],
          learn: [
            ['Put everything into per cent', '0 to 4095 says nothing to a person. 0 to 100 everybody understands.', 'sensorNumber'],
            ['Two curves tell a story', 'One curve shows what is happening. Two together show what belongs together, and raise the question why.', 'wifi'],
          ],
          ask: ['The sensor gives 2050. How many per cent is that?', ['50', '20', '205'], 0, '2050 ÷ 41 = 50.'],
        },
        {
          hook: 'One of you describes a drawing by phone, the other draws it. What goes wrong? Sending data means: both must use the same scale.',
          ideas: [['Units and scales', '0 to 4095, 0 to 100, 0 to 180: always write down which one you mean.'], ['Connection is not cause', 'Two curves that go up together need not have anything to do with each other.']],
          high: ['🚀', 'The lost spacecraft', 'In 1999 a Mars probe was lost because one team used metric units and the other did not. Two programs had not agreed on their numbers.'],
          asks: [['How many messages are sent in a day, one per second?', '86,400 for each sensor.'], ['What would you do if the connection breaks for an hour?', 'Store the values in a list and send them later.']],
          mistakes: ['÷ 41 and × 41 are mixed up.', 'Two values are sent under the same name.'],
          home: 'Find two curves in a newspaper or on the internet. Do they really belong together?',
        },
      ],
      [
        'Bug hunt and a weather station',
        {
          title: '🐞 The lamp that will not sleep',
          board: 'esp32',
          phone: 'wifi',
          pieces: [leds([['D18', 'yellow', 'lamp']])],
          code: 'the phone switches the lamp on and off',
          how: 'The program only says when the lamp goes on. Use if … else: else → pin 18 OFF.',
          loop: [when(phoneOn('Lamp'), [on('D18')], [off('D18')])],
          bug: { loop: [when(phoneOn('Lamp'), [on('D18')])] },
          play: [{}, { phone: { switches: { Lamp: true } } }, { phone: { switches: { Lamp: false } } }],
          tests: [['On', 'Press Start and tap the switch.', ['phoneSwitchOn+lit:yellow']], ['And off', 'Tap it again.', ['!phoneSwitchOn+!lit+@lit']]],
          explore: ['How would you find out whether it is the Wi-Fi or the program?', 'Change the name of the switch in one place only. What happens?', 'Build in your own bug and let a friend find it.'],
          learn: [
            ['Pins are stubborn', 'A pin keeps its state until somebody changes it. Even if the question is no longer true.', 'codeHighLow'],
            ['First the simple suspects', 'Network, name of the switch, wiring, program. Check one after the other, not all at once.', 'wifi'],
          ],
          ask: ['The switch is off, but the lamp is on. What is missing?', ['An else that switches it off', 'A stronger battery', 'A faster network'], 0, 'On needs an off.'],
        },
        {
          title: 'Project: Wi-Fi weather station',
          board: 'esp32',
          phone: 'wifi',
          pieces: [sensor('temp', 'D34'), rainSensor('D4'), leds([['D18', 'red', 'rain']])],
          code: 'warmth to the phone, and an alert when it rains',
          how: 'Show Heat with the temperature. If pin 4 is HIGH (rain) → pin 18 ON and “send alert Rain! Washing in!”, else → pin 18 OFF. Wait 0.5 seconds.',
          loop: [show('Heat', temp('D34')), when(high('D4'), [on('D18'), notify('Rain! Washing in!')], [off('D18')]), wait(0.5)],
          world: { kind: 'house' },
          play: [{ secs: 3 }, { room: { rain: 0.8 } }, { room: { rain: 0 } }],
          watch: { warned: (s) => now(s, 'codeRunning', 'raining', 'lit:red', 'note:rain') },
          tests: [['Dry: only the temperature', 'Press Start.', ['phoneData+!raining+!lit']], ['Rain: light and alert', 'Let it rain.', ['warned']], ['Dry again', 'Stop the rain.', ['!raining+!lit+@raining']]],
          explore: ['Send the alert only once for each shower.', 'Add light: a full weather station.', 'Compare your station with the weather report for a week.'],
          learn: [
            ['Pull or push', 'A curve you must look at yourself. An alert comes to you. Use alerts only for things that really matter.', 'wifi'],
            ['Many small stations', 'One station knows only its own roof. Thousands of them together see a storm coming.', 'smartHome'],
          ],
          ask: ['For what is an alert better than a curve?', ['For things you must know at once', 'For everything', 'For the warmth of every second'], 0, 'Too many alerts, and nobody reads them.'],
        },
        {
          hook: 'It rains and the washing is outside, but you are in school. Who can help? Today we build someone who can.',
          ideas: [['Finding faults in networks', 'Is the light on the router on? Does another device work? Does the board run without the network?'], ['Alerts with sense', 'Who gets it, when, and what can they do about it?']],
          high: ['⛈️', 'Weather from many eyes', 'Tens of thousands of stations, satellites, ships and planes send data all the time. Huge computers turn it into tomorrow’s weather.'],
          asks: [['Where would you put the temperature sensor?', 'In the shade, with air around it. Otherwise it measures the sun and not the air.'], ['What does the station need for a whole year outside?', 'A box, power (sun and battery), and good joints.']],
          mistakes: ['The alert stands outside the if.', 'The sensor lies in the sun.'],
          home: 'Write down the weather at 8 a.m. and 8 p.m. for a week. What would your station have told you?',
        },
      ],
    ],
  },
  {
    title: 'Phone control',
    emoji: '📱',
    weeks: [
      [
        'Switches for the house',
        {
          title: 'Two rooms, two switches',
          board: 'esp32',
          phone: 'wifi',
          pieces: [leds([['D18', 'yellow', 'kitchen'], ['D19', 'green', 'garden']])],
          code: 'each switch has its own lamp',
          how: 'Two separate ifs: “phone switch Kitchen” → pin 18 ON, else OFF. “phone switch Garden” → pin 19 ON, else OFF.',
          loop: [when(phoneOn('Kitchen'), [on('D18')], [off('D18')]), when(phoneOn('Garden'), [on('D19')], [off('D19')])],
          play: [{}, { phone: { switches: { Kitchen: true } } }, { phone: { switches: { Garden: true } } }, { phone: { switches: { Kitchen: false } } }],
          tests: [['Only the kitchen', 'Press Start and tap Kitchen.', ['litOnly:yellow']], ['Both', 'Tap Garden as well.', ['litCount:2']], ['Only the garden', 'Switch the kitchen off.', ['litOnly:green+@litCount:2']]],
          explore: ['A third room.', 'What goes wrong if you write else if in place of a second if?', 'Good names: what would you call the switches in a house with 20 lamps?'],
          learn: [
            ['Independent things need separate ifs', 'The kitchen does not care about the garden. So each gets its own question.', 'codeIf'],
            ['A remote for everything', 'One phone takes the place of many switches. But the switch on the wall still works when the phone is empty.', 'smartHome'],
          ],
          ask: ['Two switches, each on or off. How many different pictures are there?', ['4', '2', '3'], 0, 'none, only one, only the other, both: 2 × 2.'],
        },
        {
          title: 'Good night switch',
          board: 'esp32',
          phone: 'wifi',
          pieces: [leds([['D18', 'yellow', 'desk'], ['D19', 'green', 'shelf']])],
          code: 'Sleep switches everything off, whatever the others say',
          how: 'If “phone switch Sleep” → both pins OFF. Else → inside it the two ifs for Desk and Shelf.',
          loop: [when(phoneOn('Sleep'), [off('D18'), off('D19')], [when(phoneOn('Desk'), [on('D18')], [off('D18')]), when(phoneOn('Shelf'), [on('D19')], [off('D19')])])],
          world: { kind: 'room' },
          play: [{}, { phone: { switches: { Desk: true, Shelf: true } } }, { phone: { switches: { Sleep: true } } }, { phone: { switches: { Sleep: false } } }],
          watch: {
            sleeping: (s) => s.flags.includes('litCount:2') && now(s, 'codeRunning', 'phoneSwitchOn') && !now(s, 'lit'),
            awake: (s) => s.flags.includes('sleeping') && now(s, 'codeRunning', 'litCount:2'),
          },
          tests: [['Both lamps on', 'Press Start, switch on Desk and Shelf.', ['litCount:2']], ['Sleep beats both', 'Tap Sleep. The other switches stay on!', ['sleeping']], ['Good morning', 'Switch Sleep off: the light is as before.', ['awake']]],
          explore: ['A small night light that is on only with Sleep.', 'A switch “Party”: both lamps blink in turn.', 'What should have the last word in a house: phone, wall switch or smoke alarm?'],
          learn: [
            ['An if inside an else', 'The important question stands outside. Only if the answer is no does the board ask the smaller ones.', 'codeIf'],
            ['Scenes', 'Good night, film, holiday: one tap, many devices. In smart homes this is called a scene.', 'smartHome'],
          ],
          ask: ['Sleep is on, Desk is on. What does the desk lamp do?', ['It is off', 'It is on', 'It blinks'], 0, 'The outer question wins.'],
        },
        {
          hook: 'You are in bed and the light in the kitchen is still on. How many steps are it there and back? And how much power is a lamp that burns all night?',
          ideas: [['Order of questions', 'From important to unimportant. The outer if rules the inner ones.'], ['Comfort and energy', 'A switched-off lamp saves power. A thousand devices on standby eat it.']],
          high: ['🏢', 'Houses that think along', 'In modern office buildings light and air follow the people: empty rooms go to sleep. This can save a good part of the energy.'],
          asks: [['What happens after a power cut?', 'The board starts again and asks the phone. What should be on?'], ['Who may switch in your home?', 'Guests, small children, somebody outside? Talk about passwords.']],
          mistakes: ['Both lamps in one if.', 'In the Sleep branch one lamp is forgotten.'],
          home: 'Find all the lamps that are on at home in the evening without anybody in the room.',
        },
      ],
      [
        'Hold and slide',
        {
          title: 'Ring the dinner bell',
          board: 'esp32',
          phone: 'wifi',
          pieces: [buzzer('D19'), leds([['D18', 'red', 'dinner!']])],
          code: 'it rings as long as you hold the button on the phone',
          how: 'If “phone button Ring is held” → tone 880 on pin 19 and pin 18 ON. Else → stop the tone and pin 18 OFF.',
          loop: [when(phoneHeld('Ring'), [tone('D19', 880), on('D18')], [hush('D19'), off('D18')])],
          play: [{}, { phone: { holds: { Ring: true } } }, { phone: { holds: { Ring: false } } }],
          tests: [['Quiet', 'Press Start.', ['!phoneHold:Ring+!sound']], ['Hold: it rings', 'Hold the button on the phone.', ['phoneHold:Ring+tone:880+lit:red']], ['Let go: quiet', 'Let go.', ['!phoneHold:Ring+!sound+!lit+@sound']]],
          explore: ['Two tones in turn, as long as you hold it.', 'Another button “Come quickly!” with another tone.', 'Your brother is wearing headphones. How does he notice dinner?'],
          learn: [
            ['Switch or button?', 'A switch stays as it is. A button lives only as long as your finger. For a bell, a horn or a robot take the button.', 'buttonHold'],
            ['If the connection breaks', 'A button that is “held” while the network dies would ring for ever. Good programs stop after a while without news.', 'wifi'],
          ],
          ask: ['For which thing is a button better than a switch?', ['A car horn', 'A street lamp', 'A fridge'], 0, 'It shall work only while you press.'],
        },
        {
          title: 'Fan with a slider',
          board: 'esp32',
          phone: 'wifi',
          pieces: [motor('D18', 'fan')],
          code: 'a switch for on/off, a slider for the speed',
          how: 'Set power to “phone slider Speed” × 2.5. If “phone switch Fan is on” → set pin 18 to power, else → set pin 18 to 0.',
          needs: ['var'],
          loop: [set('power', slider('Speed'), '×', 2.5), when(phoneOn('Fan'), [pwm('D18', 'power')], [pwm('D18', 0)])],
          world: { kind: 'room' },
          play: [{ phone: { sliders: { Speed: 100 } } }, { phone: { switches: { Fan: true } } }, { phone: { sliders: { Speed: 45 } } }, { phone: { switches: { Fan: false } } }],
          watch: {
            fast: (s) => now(s, 'codeRunning', 'spin', 'phoneSwitchOn') && some(s, 'speed:', (n) => n >= 8),
            slow: (s) => now(s, 'codeRunning', 'spin', 'phoneSwitchOn') && some(s, 'speed:', (n) => n <= 6),
          },
          tests: [['Switched off: nothing turns', 'Press Start with Fan off.', ['!phoneSwitchOn+!spin']], ['Fast and slow', 'Switch on Fan. Pull the slider far up, then below the middle.', ['fast', 'slow']], ['Off', 'Switch Fan off.', ['!phoneSwitchOn+!spin+@spin']]],
          explore: ['Below 30 the motor only hums. Let the slider begin at 30.', 'Add a temperature sensor and a switch “Auto”.', 'How do you show on the phone how fast it really turns?'],
          learn: [
            ['Two controls, one motor', 'The switch says whether, the slider says how much. So the fan remembers its speed when you switch it on again.', 'motor'],
            ['From 100 to 250', 'PWM goes up to 255. The slider gives 0 to 100. × 2.5 brings them together and stays under the top.', 'pwmSlider'],
          ],
          ask: ['The slider is at 40. What is power?', ['100', '40', '250'], 0, '40 × 2.5.'],
        },
        {
          hook: 'Switch, button, slider, knob: four ways to tell a machine something. Which one for a horn, a lamp, the volume, a lift?',
          ideas: [['The right control', 'on/off → switch. Only now → button. How much → slider.'], ['Safe when lost', 'What does the machine do if no message comes any more? Decide it before you build.']],
          high: ['🏗️', 'The crane driver stands on the ground', 'Many cranes are steered today by radio from below, close to the load. If the signal is lost for a moment, the crane stops by itself.'],
          asks: [['Why not only a slider for the fan?', 'You lose your favourite speed each time you switch off.'], ['What is a good limit for “no news”?', 'For a robot half a second, for a lamp it does not matter.']],
          mistakes: ['The tone is never stopped.', 'The slider number is used without × 2.5: the fan is always slow.'],
          home: 'Look at the controls of an oven, a car and a radio. Why are they different?',
        },
      ],
      [
        'The house writes to you',
        {
          title: 'Who opened the door?',
          board: 'esp32',
          phone: 'wifi',
          pieces: [doorSensor('D4'), leds([['D18', 'red', 'open']])],
          code: 'one alert for each opening, not a hundred',
          how: 'If pin 4 is HIGH (open) → pin 18 ON; inside it: if told = 0 → alert “Door open!” and set told to 1. Else → pin 18 OFF and set told to 0.',
          needs: ['var'],
          loop: [when(high('D4'), [on('D18'), when(eq('told', 0), [notify('Door open!'), set('told', 1)])], [off('D18'), set('told', 0)])],
          world: { kind: 'door' },
          play: [{}, { room: { doorOpen: true }, secs: 2 }, { room: { doorOpen: false } }],
          watch: { message: (s) => now(s, 'codeRunning', 'doorOpen', 'lit:red', 'note:door') },
          tests: [['Closed: no alert', 'Press Start.', ['!doorOpen+!lit+!notified']], ['Open: light and alert', 'Open the door.', ['message']], ['Closed again', 'Close it.', ['!doorOpen+!lit+@doorOpen']]],
          explore: ['Also write “Door closed”.', 'Alert only if the door stays open for more than 10 seconds.', 'Count how often it was opened and show it on the phone.'],
          learn: [
            ['told remembers', 'The board looks at the door thousands of times while it is open. told makes sure that only the first look sends a message.', 'variable'],
            ['An event is a change', 'Open is a state. Opening is an event. People want to hear about events.', 'codeIf'],
          ],
          ask: ['What would happen without told?', ['Many alerts for one opening', 'No alert', 'The door would close'], 0, 'Each round of the loop would send one again.'],
        },
        {
          title: 'You have got mail',
          board: 'esp32',
          phone: 'wifi',
          pieces: [sensor('irsensor', 'D4', 'post box sensor')],
          code: 'count the letters and show the number on the phone',
          how: 'If pin 4 is HIGH → inside: if seen = 0 → change letters by 1, alert “Letter for you!”, set seen to 1. Else → set seen to 0. Then show Letters, wait 0.2 seconds.',
          needs: ['var'],
          loop: [when(high('D4'), [when(eq('seen', 0), [add('letters', 1), notify('Letter for you!'), set('seen', 1)])], [set('seen', 0)]), show('Letters', 'letters'), wait(0.2)],
          words: { irsensor: { title: '✉️ The slot of the post box', on: '✉️ Push a letter in', off: '✋ The letter has fallen in' } },
          play: [{}, { room: { obstacle: true }, secs: 1 }, { room: { obstacle: false }, secs: 1 }, { room: { obstacle: true }, secs: 1 }, { room: { obstacle: false }, secs: 1 }],
          tests: [['An empty box: 0', 'Press Start.', ['phoneNow:letters:0']], ['The first letter', 'Push a letter in.', ['phoneNow:letters:1+note:letter']], ['The second one', 'Take it away and push in another one.', ['phoneNow:letters:2+!obstacle']]],
          explore: ['A switch “Emptied” on the phone that sets the number to 0.', 'Newspapers are thick: how could you tell them from letters?', 'The box stands 50 metres away. How do you give it power?'],
          learn: [
            ['Counting events', 'The same trick as on the conveyor belt: only the change from “nothing” to “something” counts.', 'sensorNumber'],
            ['Save the walk', 'Sensors in waste bins and parking places work like this: people drive there only when it is worth it.', 'wifi'],
          ],
          ask: ['A letter gets stuck in the slot for an hour. How many letters are counted?', ['1', '0', 'Very many'], 0, 'seen stays 1 until the slot is free again.'],
        },
        {
          hook: 'How many messages did your phone show you today? How many of them were important? Today you are the one who decides what is worth a message.',
          ideas: [['State and event', 'Remember the old state, compare, report only the change.'], ['Respect', 'Every alert takes attention away from somebody. Send as few as possible.']],
          high: ['🗑️', 'Bins that call for help', 'In some cities waste bins report when they are full. The lorry drives only to the full ones, which saves fuel, time and noise.'],
          asks: [['Who could misuse a door sensor?', 'Who knows when the door opens knows when nobody is at home.'], ['What do you write in a good alert?', 'What, where, and what to do: in a few words.']],
          mistakes: ['told is never set back: only one alert in a lifetime.', 'The number is shown only inside the if.'],
          home: 'Switch off the alerts of three apps that you do not need. Do you miss them after a day?',
        },
      ],
      [
        'Bug hunt and a phone home',
        {
          title: '🐞 The alarm that hates its owner',
          board: 'esp32',
          phone: 'wifi',
          pieces: [sensor('pir', 'D4'), leds([['D18', 'red', 'alarm']])],
          code: 'alarm only if Armed is on AND somebody moves',
          how: 'The two branches are the wrong way round. Armed is on → look at the motion sensor. Else → pin 18 OFF.',
          loop: [when(phoneOn('Armed'), [when(high('D4'), [on('D18'), notify('Somebody is here!')], [off('D18')])], [off('D18')])],
          bug: { loop: [when(phoneOn('Armed'), [off('D18')], [when(high('D4'), [on('D18'), notify('Somebody is here!')], [off('D18')])])] },
          world: { kind: 'night' },
          play: [{}, { room: { motion: true } }, { room: { motion: false }, phone: { switches: { Armed: true } } }, { room: { motion: true } }],
          watch: {
            homeCalm: (s) => now(s, 'codeRunning', 'motion') && !now(s, 'phoneSwitchOn') && !now(s, 'lit') && !s.flags.includes('homeAlarm'),
            homeAlarm: (s) => now(s, 'codeRunning', 'motion', 'lit') && !now(s, 'phoneSwitchOn'),
            thief: (s) => now(s, 'codeRunning', 'motion', 'phoneSwitchOn', 'lit:red', 'note:somebody'),
          },
          tests: [['You are at home: no alarm', 'Press Start with Armed off. Walk around.', ['homeCalm']], ['Nobody at home: alarm!', 'Stop moving, switch Armed on, then let somebody walk in.', ['thief']]],
          explore: ['After arming you need 10 seconds to leave the house.', 'Write a table: Armed yes/no, motion yes/no, what should happen?', 'A loud tone as well? What do the neighbours say?'],
          learn: [
            ['Four cases, one table', 'Two questions with yes or no give four cases. Who writes the table first does not mix up the branches.', 'andGate'],
            ['Test the boring cases too', 'An alarm that works when a thief comes is only half tested. What does it do with you?', 'codeIf'],
          ],
          ask: ['How many cases must you test with two yes/no questions?', ['4', '1', '2'], 0, '2 × 2.'],
        },
        {
          title: 'Project: my phone home',
          board: 'esp32',
          phone: 'wifi',
          pieces: [leds([['D18', 'yellow', 'lamp']]), motor('D19', 'fan'), sensor('temp', 'D34'), doorSensor('D4')],
          code: 'lamp, fan, warmth and door, all in one app',
          how: 'Switch Lamp → pin 18. Set power to slider Fan × 2.5 and set pin 19 to power. Show Heat with the temperature. If pin 4 is HIGH → alert “Door open!”. Wait 0.3 seconds.',
          needs: ['var', 'if'],
          loop: [
            when(phoneOn('Lamp'), [on('D18')], [off('D18')]),
            set('power', slider('Fan'), '×', 2.5),
            pwm('D19', 'power'),
            show('Heat', temp('D34')),
            when(high('D4'), [notify('Door open!')]),
            wait(0.3),
          ],
          world: { kind: 'room' },
          play: [{ phone: { sliders: { Fan: 0 } } }, { phone: { switches: { Lamp: true } } }, { phone: { sliders: { Fan: 100 } } }, { room: { doorOpen: true } }],
          watch: { doorNews: (s) => now(s, 'codeRunning', 'doorOpen', 'note:door') },
          tests: [['The lamp', 'Press Start and switch on the lamp.', ['phoneSwitchOn+lit:yellow']], ['The fan', 'Pull the slider to 0: it stands still. Then up: it turns.', ['!spin', 'spin']], ['The warmth', 'Look at the curve.', ['phoneData5']], ['The door', 'Open the door.', ['doorNews']]],
          explore: ['A switch “Away”: lamp off, fan off, door alarm on.', 'Build the house from cardboard and put everything in.', 'Let your family use it for a week. What do they really use?'],
          learn: [
            ['Four little programs in one loop', 'Each part is simple. Together they make a smart home. That is how all big things are built.', 'smartHome'],
            ['Plan B', 'What works without Wi-Fi? In a good house you can still switch on the light and open the door.', 'wifi'],
          ],
          ask: ['Which part must work even without the network?', ['Lamp and door', 'The curve on the phone', 'The alerts'], 0, 'A house must not lock you out because the router is broken.'],
        },
        {
          hook: 'Invent your dream house: three things it does by itself, three things it must never do.',
          ideas: [['Grow step by step', 'One device, test, next device. Always keep a version that works.'], ['Safety and privacy', 'Good passwords, updates, and only the data that is really needed.']],
          high: ['👵', 'Living at home for longer', 'Sensors can notice if an old person has not opened the fridge all day and tell the family. Help without a camera. Where is the limit between care and control?'],
          asks: [['What is your weakest point?', 'One password for all, power cut, router …'], ['How do you explain your house to a guest in one minute?', 'If it takes longer, it is too complicated.']],
          mistakes: ['One wait of 5 seconds makes the whole house slow.', 'All pins in one if.'],
          home: 'Draw a plan of your home. Where would you put which sensor, and why?',
        },
      ],
    ],
  },
]
