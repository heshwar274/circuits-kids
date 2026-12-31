import { add, buttons, buzzer, eq, gt, hush, leds, lt, off, on, pressed, print, pwm, repeat, sensor, set, temp, tone, wait, when } from '../book/kit'
import { tones } from './kit'
import type { CourseMonth } from './kit'

// ======================================================================
// 🤖 Class 7, "Type": months 1 to 4. Short typed programs, variables, if and else.
// ======================================================================

const blink = (pin: string, yes: number, no = yes) => [on(pin), wait(yes), off(pin), wait(no)]
const note = (hz: number, s = 0.2) => [tone('D8', hz), wait(s)]

export const MONTHS_A: CourseMonth[] = [
  {
    title: 'First typed code',
    emoji: '⌨️',
    weeks: [
      [
        'Your first typed lines',
        {
          title: 'Type your first blink',
          pieces: [leds([['D13', 'red']])],
          code: 'make the LED blink',
          how: 'In setup: pinMode(13, OUTPUT);  In loop: digitalWrite(13, HIGH);  delay(500);  digitalWrite(13, LOW);  delay(500);',
          loop: blink('D13', 0.5),
          tests: [['It blinks', 'Press Start. On, off, on, off.', ['lit:red', '!lit+@lit']]],
          explore: ['Change both delays to 100.', 'Write a comment after a line: // like this.', 'Leave out one ; on purpose and read what the checker says.'],
          learn: [
            ['Words the board knows', 'Arduino understands a small set of words. digitalWrite switches a pin, delay waits. Each instruction ends with a ; like a sentence ends with a full stop.', 'codeIntro'],
            ['Thousandths', 'delay counts in milliseconds. 1000 milliseconds are 1 second, so delay(500) waits half a second.', 'codeMs'],
          ],
          ask: ['How long does delay(2000) wait?', ['2 seconds', '2000 seconds', '20 seconds'], 0, '1000 milliseconds are one second.'],
        },
        {
          title: 'Heartbeat',
          pieces: [leds([['D13', 'red', 'the heart']])],
          code: 'two quick beats, then a rest',
          how: 'ON, delay(100), OFF, delay(150), ON, delay(100), OFF, delay(650).',
          loop: [...blink('D13', 0.1, 0.15), ...blink('D13', 0.1, 0.65)],
          tests: [['Lub-dub … lub-dub', 'Press Start. Put your hand on your own heart and compare.', ['lit:red', '!lit+@lit']]],
          explore: ['One round takes 1 second now. Make it 0.5 seconds: you have been running!', 'Measure your pulse and set the delays to match it.', 'Add a buzzer that makes a soft sound with each beat.'],
          learn: [
            ['Two sounds of the heart', 'The heart makes two sounds when its valves close, first “lub” and then “dub”. Then it rests for a moment and fills with blood.', 'codeDelay'],
            ['Copy a pattern from life', 'First listen, then write the times down, then type them. This is how animators and musicians work too.', 'codeStepBlink'],
          ],
          ask: ['One round takes 1 second. How many heartbeats is that in a minute?', ['60', '10', '1000'], 0, 'A minute has 60 seconds. 60 to 100 beats are normal for a resting grown-up.'],
        },
        {
          hook: 'Put two fingers on your wrist. Count your pulse for 15 seconds and multiply by 4. Can we teach an LED to beat like your heart?',
          ideas: [['setup and loop', 'setup runs once, like getting dressed in the morning. loop runs for ever, like breathing.'], ['The checker is your friend', 'It reads your code before the board does. A red message is not a bad mark. It tells you where to look.']],
          high: ['❤️', 'A tiny clock for the heart', 'A pacemaker is a small computer under the skin. When the heart beats too slowly, it sends a tiny electric pulse. Its battery lasts for many years.'],
          asks: [['What does pinMode(13, OUTPUT) say?', 'Pin 13 will send power out.'], ['Why does each line need a ;?', 'So that the board knows where one instruction ends.']],
          mistakes: ['digitalwrite with a small w. Capital letters matter.', 'The lines are typed below the last } of loop.'],
          home: 'Measure the pulse of three people sitting and after 20 jumps. Make a table.',
        },
      ],
      [
        'Two pins, many patterns',
        {
          title: 'Turn signals of a car',
          pieces: [leds([['D13', 'yellow', 'left'], ['D12', 'green', 'right']])],
          code: 'left blinks 3 times, then right 3 times',
          how: 'Use a for loop: for (int i = 0; i < 3; i++) { … }. First for pin 13, then a second one for pin 12.',
          needs: ['repeat'],
          loop: [repeat(3, ...blink('D13', 0.35)), repeat(3, ...blink('D12', 0.35))],
          tests: [['Only one side blinks at a time', 'Press Start: three times left, three times right.', ['litOnly:yellow', 'litOnly:green+@litOnly:yellow']]],
          explore: ['Both sides together: the hazard lights.', 'Real turn signals blink 60 to 120 times a minute. Is yours allowed on the road?', 'Let the light run outward with three LEDs, like on modern cars.'],
          learn: [
            ['for: say it once, do it three times', 'i starts at 0. As long as i is less than 3, the lines in { } run. Then i grows by one.', 'codeFor'],
            ['Counting from 0', 'i is 0, 1, 2. That makes three rounds. Computers love to start at 0.', 'codeFor'],
          ],
          ask: ['How often does for (int i = 0; i < 5; i++) run?', ['5 times', '4 times', '6 times'], 0, '0, 1, 2, 3, 4: that is five.'],
        },
        {
          title: 'Third umpire',
          pieces: [leds([['D13', 'white', 'thinking'], ['D12', 'red', 'out'], ['D11', 'green', 'not out']])],
          code: 'suspense, then red, then suspense, then green',
          how: 'Blink pin 13 five times quickly with a for loop. Then pin 12 HIGH for 2 seconds. Again five quick blinks, then pin 11 HIGH for 2 seconds.',
          needs: ['repeat'],
          loop: [repeat(5, ...blink('D13', 0.15)), on('D12'), wait(2), off('D12'), repeat(5, ...blink('D13', 0.15)), on('D11'), wait(2), off('D11')],
          play: [{ secs: 8 }],
          tests: [['Suspense, then OUT', 'Press Start. Hold your breath.', ['litOnly:white', 'litOnly:red']], ['Then NOT OUT', 'Keep watching.', ['litOnly:green']]],
          explore: ['Let the suspense get slower and slower.', 'Add a drum roll with the buzzer.', 'Let chance decide: random(0, 2) gives 0 or 1.'],
          learn: [
            ['Several loops in a row', 'One for loop ends before the next line runs. So you can tell a story: suspense, answer, suspense, answer.', 'codeFor'],
            ['Pictures decide', 'The third umpire looks at slow film from many cameras. A computer even works out where the ball would have gone.', 'codeHighLow'],
          ],
          ask: ['What runs after a for loop has finished?', ['The next line below it', 'The same loop again', 'setup'], 0, 'Then, at the end of loop(), everything starts from the top.'],
        },
        {
          hook: 'The ball, the bat, the appeal! Everybody looks at the big screen. What makes these seconds so exciting?',
          ideas: [['One pin, one job', 'Make a small table before you type: pin, colour, meaning.'], ['Less typing, fewer mistakes', 'With a for loop you change one number and the whole pattern changes.']],
          high: ['🏏', 'Where would the ball have gone?', 'Ball-tracking systems use several fast cameras around the field. From their pictures a computer works out the path of the ball to within a few millimetres.'],
          asks: [['Which three parts stand in the brackets of for?', 'Start, how long to go on, and the step.'], ['How would you blink 10 times?', 'Change i < 3 to i < 10.']],
          mistakes: ['A , in place of ; inside for ( ).', 'pinMode is missing for the second LED: it glows only weakly.'],
          home: 'Write the code for a light pattern on paper. Let a friend act it out with a torch.',
        },
      ],
      [
        'Talk to the computer',
        {
          title: 'The board writes to you',
          pieces: [leds([['D13', 'green']])],
          code: 'print a message with every blink',
          how: 'In setup: Serial.begin(9600);  In loop: Serial.println("Hello from the board");  and then blink once with delays of 500.',
          loop: [print('Hello from the board'), ...blink('D13', 0.5)],
          tests: [['A line with every blink', 'Press Start and open the Serial Monitor.', ['serialHello', 'lit:green']]],
          explore: ['Print two lines: a question and an answer.', 'Use Serial.print without ln. What is different?', 'Write a poem of four lines with pauses.'],
          learn: [
            ['Serial', 'The letters travel through the USB cable one after the other. That is why it is called serial.', 'codeSerial'],
            ['A window into the board', 'With messages you can see what your program is doing. It is the best tool for finding bugs.', 'serial'],
          ],
          ask: ['What does println do more than print?', ['It starts a new line', 'It prints in colour', 'It prints louder'], 0, 'ln stands for line.'],
        },
        {
          title: 'Sports day starter',
          pieces: [leds([['D12', 'yellow', 'set'], ['D13', 'green', 'go']]), buzzer('D8')],
          code: 'on your marks, set, go!',
          how: 'Print “On your marks”, wait 1.5 s. Print “Set”, pin 12 HIGH, wait 1 s. Then pin 12 LOW, pin 13 HIGH, tone(8, 1000), print “Go”, wait 1 s. noTone(8), pin 13 LOW, wait 2 s.',
          loop: [print('On your marks'), wait(1.5), print('Set'), on('D12'), wait(1), off('D12'), on('D13'), tone('D8', 1000), print('Go'), wait(1), hush('D8'), off('D13'), wait(2)],
          play: [{ secs: 7 }],
          tests: [['Set: yellow and quiet', 'Press Start.', ['litOnly:yellow+!sound']], ['Go: green and a beep', 'Ready, steady …', ['litOnly:green+tone:1000']]],
          explore: ['Make the time before “Go” a surprise: random(1000, 3000).', 'Use it for a real race in the break.', 'Add a button, so the starter decides when it begins.'],
          learn: [
            ['Why not a shout?', 'Sound needs about 3 milliseconds for each metre. The runner far away hears the shout later. So at big races a loudspeaker stands behind every runner.', 'buzzer'],
            ['Text, light, sound', 'Your program speaks in three ways, all in the right order. The order of the lines is the order of the race.', 'codeStepBlink'],
          ],
          ask: ['Why does every runner get their own loudspeaker?', ['So that all hear the start at the same moment', 'Because it is louder', 'To show the time'], 0, 'Sound is fast, but a race is decided by hundredths of a second.'],
        },
        {
          hook: 'On your marks … set … who runs too early? How can a start be fair for all eight runners?',
          ideas: [['Messages for people, messages for programmers', 'The screen of a ticket machine is for travellers. The Serial Monitor is for the person who builds it.'], ['9600', 'It is the speed of talking: 9600 tiny signals per second. Both sides must use the same speed.']],
          high: ['🏃', 'Starting blocks with sensors', 'In big races the starting blocks feel when a runner pushes off. Less than a tenth of a second after the signal counts as a false start, because nobody can really react so fast.'],
          asks: [['Where does Serial.begin belong?', 'In setup: it is needed only once.'], ['How can printing help you to find a bug?', 'You see which line the program has reached.']],
          mistakes: ['Text without quotes: the board looks for a variable with that name.', 'Serial.begin is missing, so nothing appears.'],
          home: 'Write a small talk between you and the board: at least six lines, with delays.',
        },
      ],
      [
        'Bug hunt and a stadium',
        {
          title: '🐞 The weak bicycle light',
          pieces: [leds([['D13', 'red', 'rear light']])],
          code: 'the light must really shine',
          how: 'pinMode is missing, so pin 13 gives only a tiny trickle. Add pinMode(13, OUTPUT); in setup.',
          sketch: `void setup() {
  pinMode(13, OUTPUT); // this line was missing
}

void loop() {
  digitalWrite(13, HIGH);
  delay(200);
  digitalWrite(13, LOW);
  delay(200);
}
`,
          start: `// 🐞 This bicycle light is nearly invisible. Why?
void setup() {

}

void loop() {
  digitalWrite(13, HIGH);
  delay(200);
  digitalWrite(13, LOW);
  delay(200);
}
`,
          typed: ['pinMode'],
          tests: [['Bright and blinking', 'Press Start after the repair.', ['lit:red+!weakPin', '!lit+@lit']]],
          explore: ['Which other two jobs can a pin have? Look in the 📖 words.', 'Make a safer pattern: two quick flashes, then a pause.', 'Remove a } on purpose and read the message.'],
          learn: [
            ['Pins need a job', 'A pin can listen or send. If you forget to say OUTPUT, it stays in listening mode and can give only a tiny trickle.', 'codePinMode'],
            ['Be seen', 'A blinking rear light makes a cyclist easy to notice in the dark. A working light is a piece of safety.', 'codeHighLow'],
          ],
          ask: ['Where does pinMode belong?', ['In setup, once', 'After every digitalWrite', 'Outside all { }'], 0, 'The job of a pin is given once, at the start.'],
        },
        {
          title: 'Wave in the stadium',
          pieces: [leds([['D13', 'red'], ['D12', 'yellow'], ['D11', 'green'], ['D10', 'blue'], ['D9', 'white']])],
          code: 'a wave runs there and back',
          how: 'For each pin 13, 12, 11, 10, 9: HIGH, delay(120), LOW. Then back: 10, 11, 12.',
          loop: ['D13', 'D12', 'D11', 'D10', 'D9', 'D10', 'D11', 'D12'].flatMap((p) => [on(p), wait(0.12), off(p)]),
          tests: [['All five colours, one at a time', 'Press Start.', ['litOnly:red', 'litOnly:yellow', 'litOnly:green', 'litOnly:blue', 'litOnly:white']]],
          explore: ['Let two neighbours shine together.', 'A for loop can count the pins too: for (int p = 9; p <= 13; p++). Try it!', 'Let the wave get faster with every round.'],
          learn: [
            ['A wave moves, people stay', 'In the stadium nobody walks. Everybody only stands up and sits down at the right moment. Water waves and sound waves work like that too.', 'parallel'],
            ['A for loop for pins', 'i can be more than a counter. If it counts from 9 to 13 you can use it as the pin number.', 'codeFor'],
          ],
          ask: ['What really travels in a stadium wave?', ['The movement', 'The people', 'The seats'], 0, 'Each person stays in their place.'],
        },
        {
          hook: 'We make a wave through the class. Stand up, sit down! Who walked? Nobody. So what moved?',
          ideas: [['Reading messages', 'The checker tells you the line number. The mistake is there, or just above.'], ['Patterns in code', 'If you type nearly the same lines eight times, there is probably a shorter way. Keep your eyes open for it.']],
          high: ['🌊', 'A tsunami is a wave too', 'In the deep ocean such a wave is less than a metre high but as fast as a plane. Buoys on the sea measure it and warn the coast in time.'],
          asks: [['What did the missing pinMode do?', 'The light was so weak that nobody saw it.'], ['Why does the way back leave out the first and the last light?', 'They would shine twice in a row.']],
          mistakes: ['Wires mixed up: the wave jumps. Check the pin table.', 'Repairing the bicycle light with a stronger battery.'],
          home: 'Film a wave: five friends or five torches. Describe it with numbers: how long does each one shine?',
        },
      ],
    ],
  },
  {
    title: 'Variables',
    emoji: '📦',
    weeks: [
      [
        'A box with a name',
        {
          title: 'One number, every delay',
          pieces: [leds([['D13', 'blue']])],
          code: 'use a variable for the time',
          how: 'At the top: int pause = 200;  In loop use delay(pause); both times.',
          needs: ['var'],
          sketch: `int pause = 200;

void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(pause);
  digitalWrite(13, LOW);
  delay(pause);
}
`,
          typed: ['int', 'delay'],
          tests: [['It blinks with your variable', 'Press Start. Then change the number at the top only.', ['lit:blue+varInDelay', '!lit+@lit']]],
          explore: ['Try 50, 500 and 2000: one change, and everything follows.', 'Add a second variable for the dark time.', 'Use a variable for the pin as well: int lamp = 13;'],
          learn: [
            ['A label on a box', 'int pause = 200; makes a box, writes “pause” on it, and puts 200 inside. int means: whole numbers go in here.', 'codeVariable'],
            ['Change it once', 'Without the variable you must change every delay. With it you change one line and cannot forget any.', 'codeTypes'],
          ],
          ask: ['Why use a variable for the time?', ['One change changes it everywhere', 'It makes the LED brighter', 'The board needs it to start'], 0, 'In long programs this saves time and mistakes.'],
        },
        {
          title: 'Dance lights at your speed',
          pieces: [leds([['D13', 'red'], ['D12', 'green'], ['D11', 'blue']])],
          code: 'three lights that follow one beat',
          how: 'Make a variable beat with 300 (or 0.3 seconds). For each LED: HIGH, delay(beat), LOW.',
          sketch: `int beat = 300; // milliseconds for each step

void setup() {
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
  pinMode(11, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(beat);
  digitalWrite(13, LOW);
  digitalWrite(12, HIGH);
  delay(beat);
  digitalWrite(12, LOW);
  digitalWrite(11, HIGH);
  delay(beat / 2);
  digitalWrite(11, LOW);
  delay(beat / 2);
}
`,
          typed: ['int', 'delay'],
          tests: [['Red, green, blue in your beat', 'Press Start.', ['litOnly:red+varInDelay', 'litOnly:green', 'litOnly:blue']]],
          explore: ['Set beat for your favourite song.', 'Use beat / 2 for quick steps and beat * 2 for slow ones.', 'Work it out: a song has 120 beats a minute. How many milliseconds is one beat?'],
          learn: [
            ['Sums with boxes', 'beat / 2 takes the number in the box and halves it. The box itself does not change.', 'codeVariable'],
            ['Beats per minute', 'A minute has 60,000 milliseconds. With 120 beats a minute, one beat takes 60,000 ÷ 120 = 500 milliseconds.', 'codeMs'],
          ],
          ask: ['beat is 400. How long is delay(beat / 2)?', ['200 milliseconds', '400 milliseconds', '800 milliseconds'], 0, 'Half of 400.'],
        },
        {
          hook: 'A song has 120 beats in a minute. Clap it! Now 60 beats. How could one single number change the whole light show?',
          ideas: [['Good names', 'pause, beat, lampPin: a good name explains itself. x and a do not.'], ['One place for each fact', 'Programmers have a rule: write a number only once and give it a name.']],
          high: ['💓', 'Music that fits your steps', 'Runners like music with a beat that fits their steps. Some apps measure your steps and then choose the song.'],
          asks: [['What does int mean?', 'A whole number, for example 5 or −3, but not 2.5.'], ['Where do we write the variable so that all parts can use it?', 'At the top, outside setup and loop.']],
          mistakes: ['Pause at the top and pause in loop: capital letters make two different names.', 'A space in the name: my beat is not allowed, myBeat is.'],
          home: 'Find the beat of three songs: count the beats in 15 seconds and multiply by 4.',
        },
      ],
      [
        'Numbers that grow',
        {
          title: 'Counting aloud',
          pieces: [leds([['D13', 'green']])],
          code: 'print 1, 2, 3 … with a blink each time',
          how: 'Make int count = 0; at the top. In loop: count = count + 1;  Serial.println(count);  then blink once, 300 each.',
          needs: ['var'],
          loop: [add('count', 1), print('', 'count'), ...blink('D13', 0.3)],
          tests: [['The numbers go up', 'Press Start and look at the Serial Monitor.', ['serialCounting', 'lit:green']]],
          explore: ['Count in steps of 10.', 'Count backwards from 100.', 'Print count * count. Do you know these numbers?'],
          learn: [
            ['count = count + 1', 'In maths this looks wrong. In code = means “put into”: take what is in count, add 1, and put it back.', 'codeVariable'],
            ['A shorter way', 'count++; does exactly the same. You have already seen it in the for loop.', 'codeFor'],
          ],
          ask: ['n is 4. What is in n after n = n + 3; ?', ['7', '3', '43'], 0, 'First the right side is worked out: 4 + 3.'],
        },
        {
          title: 'Race car start: faster and faster',
          pieces: [leds([['D13', 'red']]), buzzer('D8')],
          code: 'the beeps come quicker each time',
          how: 'Set gap to 0.6 (600 ms). Repeat 5 times: LED on + tone(8, 700), wait 0.1 s, both off, wait gap, then make gap smaller by 0.1. At the end: a long tone of 1400.',
          needs: ['var', 'repeat'],
          loop: [set('gap', 0.6), repeat(5, on('D13'), tone('D8', 700), wait(0.1), off('D13'), hush('D8'), wait('gap'), add('gap', -0.1)), on('D13'), tone('D8', 1400), wait(1), hush('D8'), off('D13'), wait(1)],
          play: [{ secs: 6 }],
          tests: [['Beeps with light', 'Press Start. Do you feel the hurry?', ['lit:red+tone:700', '!sound+@tone:700']], ['The big start', 'Wait for the long high tone.', ['tone:1400+lit:red']]],
          explore: ['Start with 1 second and take away 0.15 each time.', 'What happens if the gap gets below 0?', 'Make the tone higher each time as well.'],
          learn: [
            ['Change inside the loop', 'In each round the gap is used first and then made smaller. So every round is different, with the same lines.', 'codeFor'],
            ['Numbers with a point', 'For 0.6 you need float, not int. An int would cut off everything behind the point: 0.6 would become 0.', 'codeTypes'],
          ],
          ask: ['What does an int do with 2.9?', ['It keeps 2', 'It keeps 3', 'It keeps 2.9'], 0, 'It does not round, it cuts. With milliseconds (600) an int is fine.'],
        },
        {
          hook: 'Clap with me: slow … faster … faster … stop! What exactly did I change each time?',
          ideas: [['= is an arrow', 'Read it from right to left: the value goes into the box.'], ['int and float', 'int for things you count, float for things you measure.']],
          high: ['🚗', 'Beeps that help you park', 'The parking sensor of a car makes the gaps between its beeps smaller as the wall comes nearer. You hear the distance without looking.'],
          asks: [['Say in words: gap = gap − 100;', 'Take the number in gap, subtract 100, and put the result back in gap.'], ['What must happen before the next race?', 'gap must be set to its first value again.']],
          mistakes: ['The line that sets gap stands inside the for loop, so it never gets smaller.', 'int for a number with a point.'],
          home: 'Save a little every day: 1 rupee on the first day, 2 on the second, 3 on the third … How much after 30 days? Plan a program for it.',
        },
      ],
      [
        'Soft light',
        {
          title: 'Four steps of brightness',
          pieces: [leds([['D9', 'red']])],
          code: 'get brighter in four steps',
          how: 'analogWrite(9, 20); delay(500); then 80, 160 and 255. At the end analogWrite(9, 0); and delay(500);',
          loop: [pwm('D9', 20), wait(0.5), pwm('D9', 80), wait(0.5), pwm('D9', 160), wait(0.5), pwm('D9', 255), wait(0.5), pwm('D9', 0), wait(0.5)],
          tests: [['From very dim to bright', 'Press Start.', ['veryDim', 'glowing', '!lit+@glowing']]],
          explore: ['Try 1, 2, 4, 8, 16, 32, 64, 128, 255. Does it look more even?', 'Use pin 13. What is different, and why?', 'Which number looks half as bright to your eye? It is not 128!'],
          learn: [
            ['Very fast blinking', 'A ~ pin switches on and off about 500 times a second. The longer it is on each time, the brighter it looks.', 'pwmSlider'],
            ['0 to 255', '255 is the biggest number that fits in 8 bits. You will meet it often: in colours, in pictures, in games.', 'pwm'],
          ],
          ask: ['What does analogWrite(9, 0) do?', ['The light is off', 'The light is full on', 'It waits'], 0, '0 means: no time on at all.'],
        },
        {
          title: 'Breathing lamp to calm down',
          pieces: [leds([['D9', 'yellow']])],
          code: 'fade up slowly, fade down slowly',
          how: 'Set level to 0. Repeat 25 times: analogWrite(9, level); delay(40); level = level + 10. Then repeat 25 times and subtract 10.',
          needs: ['var', 'repeat'],
          loop: [set('level', 0), repeat(25, pwm('D9', 'level'), wait(0.04), add('level', 10)), repeat(25, pwm('D9', 'level'), wait(0.04), add('level', -10)), pwm('D9', 0), wait(0.4)],
          tests: [['It breathes', 'Press Start and breathe with it.', ['veryDim', 'glowing', '!lit+@glowing']]],
          explore: ['Make it slower: 4 seconds in, 6 seconds out.', 'Use a for loop that counts the level: for (int level = 0; level <= 250; level += 10).', 'Two lamps: one breathes in while the other breathes out.'],
          learn: [
            ['Many tiny steps', '25 small steps look like one smooth movement. Films work the same way.', 'pwm'],
            ['Breathing out slowly calms you', 'A long breath out makes the heart beat a little slower. That is why breathing lamps have a slow rhythm.', 'codeFor'],
          ],
          ask: ['level grows from 0 by 10, 25 times. Where does it end?', ['250', '25', '2500'], 0, '25 × 10 = 250, just below the limit of 255.'],
        },
        {
          hook: 'Breathe in for four seconds, out for six. Once more. How do you feel? Let us build a lamp that breathes with us.',
          ideas: [['The eye is not a ruler', 'From 10 to 20 looks like a big jump, from 200 to 210 like nothing. Our eyes feel steps in proportion.'], ['PWM', 'Pulse width modulation: a long name for “on for a shorter or longer part of the time”.']],
          high: ['📱', 'Your phone breathes too', 'Many screens dim with very fast on and off. Most people never notice it. If you film a dim screen with another phone, you can sometimes see dark bars.'],
          asks: [['Which pins can fade?', 'The ones with a ~: 3, 5, 6, 9, 10 and 11.'], ['What would happen with steps of 50?', 'You would see five jumps and no smooth fade.']],
          mistakes: ['No delay inside the loop: the fade is over before you can see it.', 'level is never set back, so the numbers run away.'],
          home: 'Find things at home that dim or fade: phone, laptop, charger. What does the fade tell you?',
        },
      ],
      [
        'Bug hunt and a charging bar',
        {
          title: '🐞 The counter that always says 1',
          pieces: [leds([['D13', 'green']])],
          code: 'count 1, 2, 3 …',
          how: 'The variable is made new in every round of loop, so it always starts at 0. Move “int count = 0;” to the top, above setup.',
          sketch: `int count = 0;

void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  count = count + 1;
  Serial.println(count);
  digitalWrite(13, HIGH);
  delay(200);
  digitalWrite(13, LOW);
  delay(200);
}
`,
          start: `// 🐞 It should count 1, 2, 3 … but it says 1, 1, 1. Why?
void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int count = 0;
  count = count + 1;
  Serial.println(count);
  digitalWrite(13, HIGH);
  delay(200);
  digitalWrite(13, LOW);
  delay(200);
}
`,
          tests: [['1, 2, 3 …', 'Press Start and read the Serial Monitor.', ['serialCounting']]],
          explore: ['Use 👣 Step mode and watch the box in the buggy program.', 'When is a variable inside loop the right choice?', 'Print a message at every tenth blink (count % 10 == 0).'],
          learn: [
            ['Where a box lives', 'A variable made inside { } lives only until the }. In the next round a new one is made. One at the top lives as long as the program runs.', 'codeVariable'],
            ['A very common bug', 'Nearly every programmer has made it. If a number does not remember, look where it was made.', 'variable'],
          ],
          ask: ['Where do you make a variable that must remember?', ['At the top, outside loop', 'Inside loop', 'Inside a delay'], 0, 'Then it is made only once.'],
        },
        {
          title: 'Charging bar',
          pieces: [leds([['D13', 'red'], ['D12', 'yellow'], ['D11', 'green'], ['D10', 'green']])],
          code: 'more lights as the battery fills',
          how: 'percent grows by 5 every 100 ms. If percent is more than 10: pin 13 HIGH. More than 35: pin 12. More than 60: pin 11. More than 90: pin 10. When it is 100: wait 1 s, all LOW, percent back to 0.',
          needs: ['var'],
          loop: [add('percent', 5), print('Battery', 'percent'), when(gt('percent', 10), [on('D13')]), when(gt('percent', 35), [on('D12')]), when(gt('percent', 60), [on('D11')]), when(gt('percent', 90), [on('D10')]), wait(0.1), when(gt('percent', 99), [wait(1), off('D13'), off('D12'), off('D11'), off('D10'), set('percent', 0)])],
          tests: [['One, two, three, four lights', 'Press Start and watch it fill.', ['litCount:1', 'litCount:2', 'litCount:3', 'litCount:4']], ['Full: it starts again', 'Wait.', ['!lit+@litCount:4']]],
          explore: ['The last part of a real battery fills slowly. Build that.', 'Let the red light blink below 20 %.', 'Show the bar on a phone game: what else could fill up like this?'],
          learn: [
            ['Several ifs, not if else', 'At 70 % the first three lights must all be on. So each light gets its own question.', 'codeIf'],
            ['Comparing', '>= means “greater than or equal to”. percent >= 100 is true at 100 and above.', 'codeCompare'],
          ],
          ask: ['percent is 70. How many lights are on?', ['3', '1', '4'], 0, 'More than 10, more than 35, more than 60: three answers are yes.'],
        },
        {
          hook: 'Your phone says 1 %. What does it know about its battery, and how does it show it with a small picture?',
          ideas: [['Scope', 'The part of the program where a name is known is called its scope.'], ['Show, do not tell', 'A bar is understood in one look, in every language.']],
          high: ['🔋', 'How a phone guesses its percent', 'Nobody can look inside a battery. The phone measures the voltage and counts the current that flows in and out, and then works out the percent. So sometimes it is a little wrong.'],
          asks: [['Why did the buggy counter show 1 for ever?', 'In every round a new box with 0 was made, and 1 was added.'], ['Why do we not use else here?', 'Because several answers can be yes at the same time.']],
          mistakes: ['int percent = 0; inside loop. The bug comes back!', 'The lights are never switched off at the end.'],
          home: 'Measure how long a phone needs from 50 % to 60 % and from 90 % to 100 %. Is it the same?',
        },
      ],
    ],
  },
  {
    title: 'Buttons and choices',
    emoji: '🤔',
    weeks: [
      [
        'if: the board decides',
        {
          title: 'A torch with a push button',
          pieces: [leds([['D13', 'white', 'torch']]), buttons([['D2', 'torch button']])],
          code: 'light only while you press',
          how: 'In setup: pinMode(2, INPUT_PULLUP);  In loop: if (digitalRead(2) == LOW) { digitalWrite(13, HIGH); } else { digitalWrite(13, LOW); }',
          loop: [when(pressed('D2'), [on('D13')], [off('D13')])],
          play: [{}, { press: 'D2' }, { press: null }],
          tests: [['Press: light', 'Press Start and hold the button.', ['press:D2+lit']], ['Let go: dark', 'Let go.', ['!pressed+!lit+@lit']]],
          explore: ['Let it blink quickly while you press.', 'Print “pressed” or “not pressed”.', 'Change INPUT_PULLUP to INPUT. What does the lamp do? Why?'],
          learn: [
            ['Pressed is LOW', 'INPUT_PULLUP holds the pin HIGH with a small resistor inside the board. The button joins it to GND, and it becomes LOW.', 'codeListen'],
            ['== asks', 'One = puts a value in a box. Two == ask: are they the same?', 'codeCompare'],
          ],
          ask: ['The button on pin 2 is pressed. What does digitalRead(2) give?', ['LOW', 'HIGH', '2'], 0, 'The button connects the pin to GND.'],
        },
        {
          title: 'Dead man’s button',
          pieces: [buttons([['D2', 'driver’s handle']]), leds([['D13', 'green', 'train drives'], ['D12', 'red', 'brake']]), buzzer('D8')],
          code: 'hold it: the train drives. Let go: alarm and brake',
          how: 'If the button is held: green HIGH, red LOW, noTone(8). Else: green LOW, red HIGH, tone(8, 600).',
          loop: [when(pressed('D2'), [on('D13'), off('D12'), hush('D8')], [off('D13'), on('D12'), tone('D8', 600)])],
          play: [{}, { press: 'D2' }, { press: null }],
          tests: [['Hold: it drives', 'Press Start and hold the handle.', ['press:D2+litOnly:green+!sound']], ['Let go: brake and alarm', 'Now let go.', ['!pressed+litOnly:red+tone:600']]],
          explore: ['Give the driver 2 seconds before the brake comes.', 'What if someone puts a stone on the handle? Trains use a trick: you must also press again every minute.', 'Where else should a machine stop when you let go?'],
          learn: [
            ['Safe when nobody acts', 'If the driver faints, the hand lets go and the train stops. The safe thing happens by itself.', 'codeIf'],
            ['The same idea at home', 'Lawn mowers and some power tools stop as soon as you let go of the handle.', 'buttonHold'],
          ],
          ask: ['Why must the driver hold the handle all the time?', ['So the train stops if something happens to them', 'To keep their hands warm', 'To save electricity'], 0, 'No hand, no driving.'],
        },
        {
          hook: 'The driver of a train with 1000 people falls asleep. Who stops the train?',
          ideas: [['Fail-safe', 'Engineers ask: what happens if this part breaks, or nobody is there? The answer must be: it becomes safe.'], ['Questions in code', 'An if asks a question with only two answers: true or false.']],
          high: ['🚄', 'Trains that brake by themselves', 'Many railways have systems that know the speed limit and the signals ahead. If the driver does not brake in time, the train does it alone.'],
          asks: [['What does else do?', 'It runs when the answer is “false”.'], ['What does INPUT_PULLUP save us?', 'An extra resistor: the board has it inside.']],
          mistakes: ['if (digitalRead(2) = LOW) with one =.', 'A ; directly after if ( … ).'],
          home: 'Find three machines at home that stop when you let go, and three that do not. Is that good?',
        },
      ],
      [
        'And, or: two conditions',
        {
          title: 'Two-hand machine',
          pieces: [buttons([['D2', 'left hand'], ['D3', 'right hand']]), leds([['D13', 'red', 'the press works']])],
          code: 'works only if both hands press',
          how: 'Use && (and): if (digitalRead(2) == LOW && digitalRead(3) == LOW) { … } else { … }',
          sketch: `void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(3, INPUT_PULLUP);
  pinMode(13, OUTPUT);
}

void loop() {
  if (digitalRead(2) == LOW && digitalRead(3) == LOW) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
}
`,
          typed: ['if', 'digitalRead', '&&'],
          play: [{}, { press: 'D2' }, { press: 'D3' }, { press: null }],
          tests: [['One hand is not enough', 'Press Start and press only one button. Then only the other.', ['press:D2+!lit', 'press:D3+!lit']]],
          explore: ['Both hands: click one button, then hold the other with the keyboard or a second finger (on a phone or tablet).', 'Change && to ||. What is the difference?', 'A lock for a school lab: three teachers must press together.'],
          learn: [
            ['&& means and', 'The whole question is true only if both parts are true.', 'andGate'],
            ['Why two hands?', 'A strong press in a factory could crush a hand. If both hands must press buttons, none can be in the machine.', 'codeIf'],
          ],
          ask: ['true && false. What is the answer?', ['false', 'true', 'both'], 0, 'And needs both to be true.'],
        },
        {
          title: 'Stop button of a bus',
          pieces: [buttons([['D2', 'front'], ['D3', 'back']]), leds([['D13', 'red', 'STOP sign']]), buzzer('D8')],
          code: 'either button rings the bell',
          how: 'Use || (or): if (digitalRead(2) == LOW || digitalRead(3) == LOW) → LED HIGH, tone(8, 1200), delay(300), noTone(8), delay(2000), LED LOW.',
          sketch: `void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(3, INPUT_PULLUP);
  pinMode(13, OUTPUT);
}

void loop() {
  if (digitalRead(2) == LOW || digitalRead(3) == LOW) {
    digitalWrite(13, HIGH);
    tone(8, 1200);
    delay(300);
    noTone(8);
    delay(2000);
    digitalWrite(13, LOW);
  }
}
`,
          typed: ['if', 'digitalRead', '||'],
          play: [{}, { press: 'D2', secs: 0.3 }, { press: null, secs: 3 }, { press: 'D3', secs: 0.3 }, { press: null, secs: 3 }],
          tests: [['The front button works', 'Press Start. Press the front button once.', ['press:D2+lit+tone:1200']], ['The back button too', 'Wait until it is dark, then press the back one.', ['press:D3+lit+tone:1200']], ['Ding only once', 'The sign stays on, but the bell is short.', ['lit+!sound+@tone:1200']]],
          explore: ['Let the sign stay on until the driver presses a third button.', 'Count how many people want to get off.', 'Say it in words: which machines use “or”?'],
          learn: [
            ['|| means or', 'The question is true if at least one part is true. Both is fine too.', 'orGate'],
            ['Where is the key?', 'The | sign is called a pipe. You type it twice. On many keyboards it shares a key with the backslash.', 'codeCompare'],
          ],
          ask: ['true || false. What is the answer?', ['true', 'false', 'nothing'], 0, 'One true part is enough.'],
        },
        {
          hook: '“You may go out if your homework is done AND your room is tidy.” “… if your homework is done OR your room is tidy.” Which one do you like better?',
          ideas: [['Logic', 'And, or, not: with these three words you can write every rule. The mathematician George Boole worked this out in the 1850s.'], ['Not', 'The sign ! turns true into false. != means “is not equal”.']],
          high: ['🔑', 'Two keys for the bank', 'A bank safe often needs two keys held by two people. Nobody can open it alone. This is an “and” made of metal.'],
          asks: [['Seat belt on OR door closed: is that a good rule for starting a car?', 'No. Both should be true, so we need “and”.'], ['When is a || b false?', 'Only when both are false.']],
          mistakes: ['Only one & or |. The sign must be typed twice.', 'if (digitalRead(2) && digitalRead(3) == LOW): each part needs its own == LOW.'],
          home: 'Write five rules of your family with and / or.',
        },
      ],
      [
        'Remember a press',
        {
          title: 'On – off with one button',
          pieces: [leds([['D13', 'yellow']]), buttons([['D2', 'on / off']])],
          code: 'one press on, next press off',
          how: 'int lamp = 0; at the top. When pressed: lamp = 1 − lamp; digitalWrite(13, lamp); delay(300);',
          needs: ['var'],
          loop: [when(pressed('D2'), [set('lamp', 1, '−', 'lamp'), when(eq('lamp', 1), [on('D13')], [off('D13')]), wait(0.3)])],
          play: [{}, { press: 'D2', secs: 0.2 }, { press: null }, { press: 'D2', secs: 0.2 }, { press: null }],
          tests: [['It stays on', 'Press Start, press once and let go.', ['!pressed+lit']], ['It goes off', 'Press once more.', ['!pressed+!lit+@lit']]],
          explore: ['Use a bool: bool lamp = false; and lamp = !lamp;', 'Hold the button: it flickers. Can you wait until it is let go? (while)', 'Two buttons for one lamp, at both ends of a corridor.'],
          learn: [
            ['A clever sum', '1 − 1 = 0 and 1 − 0 = 1. So lamp = 1 − lamp jumps between 0 and 1.', 'codeVariable'],
            ['Bouncing', 'Inside a button a metal spring bounces for a few milliseconds. The short delay skips this.', 'buttonSpring'],
          ],
          ask: ['lamp is 1. What is it after lamp = 1 − lamp; ?', ['0', '1', '2'], 0, '1 − 1 = 0.'],
        },
        {
          title: 'Gears of a bicycle',
          pieces: [buttons([['D2', 'next gear']]), leds([['D13', 'green', '1'], ['D12', 'yellow', '2'], ['D11', 'red', '3']])],
          code: 'each press: gear 1, 2, 3 and back to 1',
          how: 'int gear = 1; When pressed: gear = gear + 1; if (gear > 3) gear = 1; delay(300). Then light only the LED of this gear.',
          needs: ['var'],
          setup: [set('gear', 1)],
          loop: [when(pressed('D2'), [add('gear', 1), when(gt('gear', 3), [set('gear', 1)]), wait(0.3)]), when(eq('gear', 1), [on('D13')], [off('D13')]), when(eq('gear', 2), [on('D12')], [off('D12')]), when(eq('gear', 3), [on('D11')], [off('D11')])],
          play: [{}, ...[1, 2, 3].flatMap(() => [{ press: 'D2', secs: 0.2 }, { press: null, secs: 0.6 }])],
          tests: [['1, 2, 3', 'Press Start. Press the button to change gear.', ['litOnly:green', 'litOnly:yellow', 'litOnly:red']], ['Back to gear 1', 'Press once more.', ['litOnly:green+@litOnly:red']]],
          explore: ['Add a button for “gear down”. It must stop at 1.', 'Print the gear each time it changes.', 'Four modes for a torch: low, high, blink, off.'],
          learn: [
            ['Round and round', 'After 3 comes 1 again. You need one extra if for this.', 'codeIf'],
            ['What gears do', 'In a low gear pedalling is easy but slow. In a high gear each turn takes you further but needs more force.', 'variable'],
          ],
          ask: ['gear is 3 and you press. What comes next?', ['1', '4', '0'], 0, 'It becomes 4, the if sees “more than 3”, and sets it to 1.'],
        },
        {
          hook: 'How does one single button on your earphones know: play, pause, next song?',
          ideas: [['State', 'The same press can do different things. It depends on what the machine remembers.'], ['Debouncing', 'One press can look like ten to a fast board. Waiting a little makes it one.']],
          high: ['🎧', 'One button, many meanings', 'Earphones measure the time: one short press means pause, two quick presses mean next, a long press calls the helper. One button, one variable and a clock.'],
          asks: [['What would happen without the if for gear > 3?', 'The gear would be 4, 5, 6 and no light would be on.'], ['What is a bool?', 'A box that holds only true or false.']],
          mistakes: ['The delay stands outside the if: everything gets slow.', 'Only the new light is switched on, the old one is never switched off.'],
          home: 'Take a torch or toy with one button. Draw its states and arrows: what does each press do?',
        },
      ],
      [
        'Bug hunt and a lift',
        {
          title: '🐞 The lamp that ignores you',
          pieces: [leds([['D13', 'blue']]), buttons([['D2', 'light']])],
          code: 'the button must work',
          how: 'The program asks == HIGH. But a pressed button with INPUT_PULLUP is LOW. Change HIGH to LOW.',
          sketch: `void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
}

void loop() {
  if (digitalRead(2) == LOW) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
}
`,
          start: `// 🐞 The lamp shines when nobody presses, and goes dark when you do!
void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
}

void loop() {
  if (digitalRead(2) == HIGH) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
}
`,
          play: [{}, { press: 'D2' }, { press: null }],
          tests: [['Not pressed: dark', 'Press Start and do nothing.', ['!pressed+!lit']], ['Pressed: light', 'Hold the button.', ['press:D2+lit']]],
          explore: ['Repair it in a second way without touching the if line.', 'For which machine would the wrong version be right?', 'Print digitalRead(2) and see the numbers.'],
          learn: [
            ['Upside down', 'With INPUT_PULLUP everything is turned round: pressed is LOW. It feels strange, but it saves a resistor.', 'codeListen'],
            ['Print it', 'If an if does not do what you want, print the value it looks at. Guessing takes longer.', 'codeSerial'],
          ],
          ask: ['What is a good first step when an if goes wrong?', ['Print the value', 'Buy a new board', 'Write everything again'], 0, 'Then you see what the board sees.'],
        },
        {
          title: 'A lift with three floors',
          pieces: [buttons([['D2', 'up'], ['D3', 'down']]), leds([['D13', 'red', 'ground'], ['D12', 'yellow', 'floor 1'], ['D11', 'green', 'floor 2']]), buzzer('D8')],
          code: 'up and down, but never through the roof',
          how: 'int level = 0; Up: if level < 2 then level = level + 1. Down: if level > 0 then level = level − 1. After each press a short ding and delay(300). Light the LED of the level.',
          needs: ['var'],
          loop: [
            when(pressed('D2'), [when(lt('level', 2), [add('level', 1), tone('D8', 900)]), wait(0.3), hush('D8')]),
            when(pressed('D3'), [when(gt('level', 0), [add('level', -1), tone('D8', 600)]), wait(0.3), hush('D8')]),
            when(eq('level', 0), [on('D13')], [off('D13')]),
            when(eq('level', 1), [on('D12')], [off('D12')]),
            when(eq('level', 2), [on('D11')], [off('D11')]),
          ],
          play: [{}, { press: 'D2', secs: 0.2 }, { press: null, secs: 0.6 }, { press: 'D2', secs: 0.2 }, { press: null, secs: 0.6 }, { press: 'D2', secs: 0.2 }, { press: null, secs: 0.6 }, { press: 'D3', secs: 0.2 }, { press: null, secs: 0.6 }],
          tests: [['Up to floor 2', 'Press Start. Start at the ground and go up.', ['litOnly:red', 'litOnly:yellow', 'litOnly:green']], ['It stays on top', 'Press up again: no ding, still green.', ['press:D2+litOnly:green+!sound']], ['Down again', 'Now the other button.', ['tone:600', 'litOnly:yellow+@litOnly:green']]],
          explore: ['Add a basement: level −1.', 'Let the lift need 1 second between floors.', 'Call the lift from a floor: it must find its way alone.'],
          learn: [
            ['Limits', 'Before you add, ask: am I allowed to? Such limits stop machines from breaking themselves.', 'codeCompare'],
            ['An if inside an if', 'First question: is it pressed? Only then the second: is there still a floor above?', 'codeIf'],
          ],
          ask: ['level is 2 and you press up. What happens?', ['Nothing, it is the top floor', 'It goes to floor 3', 'It falls to 0'], 0, '2 < 2 is false, so nothing is added.'],
        },
        {
          hook: 'You are in a lift on the top floor and a small child presses “up” twenty times. What must the program do?',
          ideas: [['Edge cases', 'Good testers try the extremes: the top floor, the number 0, a press at the wrong moment.'], ['Nested questions', 'You ask the second question only if the first answer was yes.']],
          high: ['🛗', 'Lifts that think', 'In tall buildings you type your floor before you enter. A program puts people with the same goal into one lift, and everyone waits less.'],
          asks: [['Which extremes would you test for a music player?', 'Volume at 0 and at the maximum, the first and the last song.'], ['What does the ding tell a blind passenger?', 'That the lift has moved. Two tones even tell up from down.']],
          mistakes: ['level <= 2 in place of level < 2: there is a floor 3 without a light.', 'Testing only the normal way up and down.'],
          home: 'Ride a lift or watch a film of one. Write down its rules: which calls does it answer first?',
        },
      ],
    ],
  },
  {
    title: 'Music and alarms',
    emoji: '🔔',
    weeks: [
      [
        'A ringtone',
        {
          title: 'Your own ringtone',
          pieces: [buzzer('D8')],
          code: 'at least 4 different notes',
          how: 'tone(8, 659); delay(150); and so on: 659, 784, 988, 1319. Then noTone(8); delay(1500);',
          loop: [...[659, 784, 988, 1319].flatMap((n) => note(n, 0.15)), hush('D8'), wait(1.5)],
          tests: [['Four different notes', 'Press Start.', tones(4)], ['A pause at the end', 'A ringtone is not endless.', ['!sound+@sound']]],
          explore: ['Make it friendly: the notes go up. Make it sad: they go down.', 'Ring twice with a for loop.', 'Record ringtones of the class and guess whose is whose.'],
          learn: [
            ['Hertz again', 'tone(8, 659) shakes the air 659 times a second. Between two neighbouring piano keys the number grows by about 6 %.', 'buzzer'],
            ['Short and clear', 'A ringtone must be heard in a noisy street: high, short notes work best.', 'codeMs'],
          ],
          ask: ['Which line stops the sound?', ['noTone(8);', 'delay(0);', 'tone(8);'], 0, 'Without noTone the last note goes on for ever.'],
        },
        {
          title: 'A song with variables',
          pieces: [buzzer('D8'), leds([['D13', 'yellow']])],
          code: 'play the start of “Frère Jacques” twice',
          how: 'Make variables: int c = 262; int d = 294; int e = 330; int beat = 300; Then a for loop, 2 times: c, d, e, c, each with delay(beat), then noTone and delay(50).',
          sketch: `int c = 262;
int d = 294;
int e = 330;
int beat = 300;

void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  for (int i = 0; i < 2; i++) {
    tone(8, c);
    delay(beat);
    tone(8, d);
    delay(beat);
    tone(8, e);
    delay(beat);
    tone(8, c);
    delay(beat);
    noTone(8);
    delay(50);
  }
  digitalWrite(13, LOW);
  delay(1500);
}
`,
          typed: ['int', 'tone', 'for'],
          tests: [['c, d, e, c', 'Press Start. Do you know the song?', ['tone:262', 'tone:294', 'tone:330']], ['Quiet after two rounds', 'Wait for the end.', ['!sound+!lit+@tone:330']]],
          explore: ['Change only beat. Faster? Slower?', 'Add the next part: 330, 349, 392, twice.', 'Play every note an octave higher: c * 2.'],
          learn: [
            ['Code you can read', 'tone(8, c) is easier to read than tone(8, 262). Names turn numbers into music.', 'codeVariable'],
            ['A round', 'This old French song is a round: a second group starts when the first reaches the second part, and it still sounds good.', 'codeFor'],
          ],
          ask: ['You want the whole song faster. What do you change?', ['beat', 'c, d and e', 'the pin'], 0, 'One number, and every note is shorter.'],
        },
        {
          hook: 'I play four notes and half the class reaches for their pocket. Why do four notes have such power?',
          ideas: [['Note names', 'C, D, E in English are Sa, Re, Ga or do, re, mi elsewhere. The numbers in hertz are the same everywhere.'], ['Sound logos', 'Companies pay musicians for two seconds of sound, because we remember it for years.']],
          high: ['🎼', 'Computers that write music', 'Programs can now compose new pieces after “listening” to thousands of songs. People still decide whether it touches them.'],
          asks: [['Why do we need noTone between two equal notes?', 'Without it we hear one long note.'], ['What is the advantage of names like c and d?', 'You read music and not numbers, and you can change a note in one place.']],
          mistakes: ['The note is started but there is no delay: you hear nothing.', 'A variable named tone: this is already an Arduino word.'],
          home: 'Ask your family which sounds wake them, warn them or make them happy. Make a top five.',
        },
      ],
      [
        'Sound that answers',
        {
          title: 'Game show buttons',
          pieces: [buttons([['D2', 'right'], ['D3', 'wrong']]), buzzer('D8'), leds([['D13', 'green'], ['D12', 'red']])],
          code: 'right: happy sound and green. Wrong: low sound and red',
          how: 'Button 2: green HIGH, 784 then 1047 (150 ms each), noTone, green LOW. Button 3: red HIGH, 150 for 600 ms, noTone, red LOW.',
          loop: [when(pressed('D2'), [on('D13'), ...note(784, 0.15), ...note(1047, 0.15), hush('D8'), off('D13')]), when(pressed('D3'), [on('D12'), ...note(150, 0.6), hush('D8'), off('D12')])],
          play: [{}, { press: 'D2', secs: 0.3 }, { press: null, secs: 0.6 }, { press: 'D3', secs: 0.3 }, { press: null, secs: 0.8 }],
          tests: [['Right!', 'Press Start and the first button.', ['tone:1047+lit:green']], ['Wrong!', 'Now the other one.', ['tone:150+lit:red']]],
          explore: ['Count the right answers and print the score.', 'Hold a quiz with it.', 'Add a drum roll before the answer.'],
          learn: [
            ['Sounds have feelings', 'Rising notes sound like a question or joy. A long low note sounds like “no”. People in very different countries feel it in a similar way.', 'buzzer'],
            ['Feedback', 'A machine should always tell you: I heard you. A sound and a light are enough.', 'codeIf'],
          ],
          ask: ['What makes the “wrong” sound feel wrong?', ['It is low and long', 'It is very fast', 'It is green'], 0, 'High and rising feels like success.'],
        },
        {
          title: 'Kitchen timer',
          pieces: [buttons([['D2', 'start']]), buzzer('D8'), leds([['D13', 'red', 'cooking'], ['D12', 'green', 'ready']])],
          code: 'press: 5 seconds, a tick each second, then ring',
          how: 'When pressed: pin 12 LOW, pin 13 HIGH. A for loop, 5 times: a short tick (tone 2000, 50 ms), then delay(950). Then pin 13 LOW, pin 12 HIGH and three beeps of 1000.',
          needs: ['repeat'],
          loop: [when(pressed('D2'), [off('D12'), on('D13'), repeat(5, tone('D8', 2000), wait(0.05), hush('D8'), wait(0.95)), off('D13'), on('D12'), repeat(3, tone('D8', 1000), wait(0.2), hush('D8'), wait(0.2))])],
          play: [{}, { press: 'D2', secs: 0.3 }, { press: null, secs: 7 }],
          tests: [['Tick, tick, tick', 'Press Start, then the button.', ['litOnly:red+tone:2000']], ['Ready!', 'Wait 5 seconds.', ['litOnly:green+tone:1000']]],
          explore: ['Use a variable for the number of seconds.', 'Tea needs 3 minutes. How many ticks is that?', 'The last three ticks are higher.'],
          learn: [
            ['A clock made of delays', 'Five times 1000 milliseconds are 5 seconds. The tick takes 50 of them, so the rest must wait 950.', 'codeMs'],
            ['Nobody burns the rice', 'A timer remembers for you. Your head is free for something else.', 'smartHome'],
          ],
          ask: ['The tick takes 50 ms. Why is the delay after it 950?', ['Together they make exactly one second', '950 is a lucky number', 'The buzzer needs rest'], 0, '50 + 950 = 1000 milliseconds.'],
        },
        {
          hook: 'Listen: ta-daa! And now: wah-wah. Nobody told you which one means “right”. How did you know?',
          ideas: [['Feedback', 'Every good machine answers: a click, a beep, a light. Without an answer we press again and again.'], ['Accurate time', 'A real quartz clock counts 32,768 tiny swings of a crystal every second.']],
          high: ['🏥', 'Too many beeps', 'In hospitals there are so many alarms that nurses can get tired of hearing them. Researchers now design softer and clearer sounds, so that the important ones are noticed.'],
          asks: [['What happens if you press start again while it runs?', 'Nothing. The board is inside the for loop and does not look at the button.'], ['When is a beep useless?', 'When everybody hears it all the time.']],
          mistakes: ['The green light is not switched off when a new round starts.', 'The ring stands inside the for loop of the ticks.'],
          home: 'Collect the beeps of your home: microwave, phone, door. Which ones are clear, and which annoy you?',
        },
      ],
      [
        'A guard for heat',
        {
          title: 'Read the temperature',
          pieces: [sensor('temp', 'A0')],
          code: 'print the temperature every second',
          how: 'float t = (analogRead(A0) * 5 / 1023.0 - 0.5) * 100;  Serial.println(t);  delay(1000);',
          needs: ['var'],
          loop: [set('t', temp()), print('Temperature', 't'), wait(1)],
          play: [{ room: { temp: 20 }, secs: 2.2 }, { room: { temp: 35 }, secs: 2.2 }],
          tests: [['Cool and hot', 'Press Start and read the Serial Monitor. Then move the temperature slider.', ['cool+serialPrinted', 'hot+serialPrinted']]],
          explore: ['Print a * for each degree above 20.', 'Find the highest temperature since the start.', 'Change it to Fahrenheit: t * 1.8 + 32.'],
          learn: [
            ['From volts to degrees', 'The sensor gives 0.5 volts at 0 °C and 0.01 volts more for each degree. So we take away 0.5 and multiply by 100.', 'sensorNumber'],
            ['Why 1023.0 and not 1023?', 'With the point the board counts with fractions. Without it, whole numbers are cut off and the result is wrong.', 'codeTypes'],
          ],
          ask: ['The sensor gives 0.75 volts. How warm is it?', ['25 °C', '75 °C', '7.5 °C'], 0, '(0.75 − 0.5) × 100 = 25.'],
        },
        {
          title: 'Protect the medicine',
          pieces: [sensor('temp', 'A0'), leds([['D13', 'green', 'good'], ['D12', 'red', 'too warm']]), buzzer('D8')],
          code: 'above 30 degrees: red and alarm',
          how: 'Read t. If t > 30: red HIGH, green LOW, tone(8, 1500), delay(200), noTone(8), delay(200). Else: green HIGH, red LOW.',
          needs: ['var'],
          loop: [set('t', temp()), when(gt('t', 30), [on('D12'), off('D13'), tone('D8', 1500), wait(0.2), hush('D8'), wait(0.2)], [on('D13'), off('D12')])],
          play: [{ room: { temp: 22 } }, { room: { temp: 36 } }, { room: { temp: 24 } }],
          tests: [['Good: green and quiet', 'Press Start at room temperature.', ['cool+litOnly:green+!sound']], ['Too warm: red and beeps', 'Make it hot.', ['hot+litOnly:red', 'hot+tone:1500']], ['Safe again', 'Cool it down.', ['cool+litOnly:green+@hot']]],
          explore: ['A yellow light between 25 and 30 degrees.', 'Warn also when it is too cold.', 'Remember with a variable that it was once too warm, even if it is cool again now. Why is this important?'],
          learn: [
            ['Why cool?', 'Many medicines lose their strength in the heat, and you cannot see it. So the box must be watched all the way.', 'sensorNumber'],
            ['An alarm needs a limit', 'Somebody has to decide: from which number on is it dangerous? Here it is 30.', 'codeCompare'],
          ],
          ask: ['t is exactly 30. Is t > 30 true?', ['No', 'Yes', 'Sometimes'], 0, '30 is not greater than 30. For that you would write >=.'],
        },
        {
          hook: 'A box of medicine travels for two days in a hot truck. At the end the box looks fine. Is the medicine still good?',
          ideas: [['Cold chain', 'From the factory to the patient, vaccines must stay cold at every step. One warm hour can spoil them.'], ['A formula in code', 'You can check it by hand: choose a voltage, work it out on paper, then compare.']],
          high: ['🚁', 'Medicine by drone', 'In some hilly places drones bring blood and vaccines to small hospitals. Sensors in the box prove that it stayed cold during the flight.'],
          asks: [['What is an int bad for here?', '22.7 degrees would become 22.'], ['Why is “it was too warm once” important to know?', 'The medicine may be spoiled, although it is cool now.']],
          mistakes: ['Brackets missing in the formula: the result is far too big.', 'int t in place of float t.'],
          home: 'Read five packets of medicine or food at home: at which temperature must they be kept?',
        },
      ],
      [
        'Bug hunt and a school alarm',
        {
          title: '🐞 The alarm that comes too early',
          pieces: [sensor('temp', 'A0'), buzzer('D8')],
          code: 'alarm above 40 degrees only',
          how: 'The sign is wrong: t < 40 is true when it is cool. Change it to t > 40.',
          loop: [set('t', temp()), when(gt('t', 40), [tone('D8', 1800)], [hush('D8')]), wait(0.1)],
          bug: { loop: [set('t', temp()), when(lt('t', 40), [tone('D8', 1800)], [hush('D8')]), wait(0.1)] },
          play: [{ room: { temp: 22 } }, { room: { temp: 44 } }],
          tests: [['Quiet at 22 degrees', 'Press Start.', ['cool+!sound']], ['Alarm in real heat', 'Move the temperature above 40.', ['hot+tone:1800']]],
          explore: ['What do people do with an alarm that always rings for nothing?', 'Add a yellow warning at 30.', 'The alarm should stop only when somebody presses a button.'],
          learn: [
            ['False alarms', 'If an alarm rings for nothing three times, the fourth time nobody runs. A false alarm is a dangerous bug.', 'codeCompare'],
            ['Test with both', 'One cool and one hot test would have shown the bug in ten seconds.', 'codeIf'],
          ],
          ask: ['Why are false alarms dangerous?', ['People stop believing them', 'They use too much power', 'They break the buzzer'], 0, 'Like the boy who cried wolf.'],
        },
        {
          title: 'School alarm: drill or real?',
          pieces: [sensor('flame', 'D2', 'flame sensor'), buttons([['D3', 'drill']]), buzzer('D8'), leds([['D13', 'red', 'FIRE'], ['D12', 'yellow', 'drill']])],
          code: 'a real fire and a drill sound different',
          how: 'If digitalRead(2) == HIGH (fire): red HIGH, tone 2000 for 150 ms, then 1000 for 150 ms. Else if the button is pressed: yellow HIGH, tone 800 for 500 ms, quiet for 500 ms. Else: all off.',
          loop: [when({ k: 'high', pin: 'D2' }, [on('D13'), off('D12'), ...note(2000, 0.15), ...note(1000, 0.15)], [when(pressed('D3'), [on('D12'), off('D13'), ...note(800, 0.5), hush('D8'), wait(0.5)], [off('D13'), off('D12'), hush('D8')])])],
          play: [{}, { press: 'D3', secs: 2 }, { press: null }, { room: { flame: 1 } }, { room: { flame: 0 } }],
          tests: [['A quiet school day', 'Press Start.', ['!sound+!lit']], ['A drill', 'Hold the drill button.', ['press:D3+lit:yellow', 'tone:800']], ['A real fire', 'Light the flame.', ['fire+lit:red', 'fire+tone:2000']], ['All clear', 'Put the fire out.', ['!fire+!sound+!lit+@fire']]],
          explore: ['What if a fire starts during a drill? Which one wins in your code?', 'Add a message for the Serial Monitor.', 'Plan the best way out of your classroom and time it.'],
          learn: [
            ['The most important question first', 'In a chain of else if, the first yes wins. So fire must be asked before the drill.', 'codeIf'],
            ['Why practise?', 'In an emergency people do what they have practised. A drill twice a year makes the way out automatic.', 'game:flame'],
          ],
          ask: ['Why is “fire” asked before “drill”?', ['It is more important, and the first yes wins', 'It is shorter to type', 'The alphabet'], 0, 'Even during a drill a real fire must be noticed.'],
        },
        {
          hook: 'The alarm rings. Is it a drill or is it real? How would you know?',
          ideas: [['Priorities', 'When two things happen at once, a program must know which one counts more.'], ['Trust', 'People trust a machine that is right nearly every time. It takes one week of false alarms to lose that trust.']],
          high: ['🌲', 'Watching forests from space', 'Satellites with heat cameras find forest fires, even at night and through smoke, and send a warning within hours.'],
          asks: [['What do you do when the alarm rings?', 'Leave everything, walk out by the planned way, and meet at the agreed place.'], ['How do you test a fire alarm without a fire?', 'With a test button: that is why we have the drill.']],
          mistakes: ['The drill is asked first: a real fire during a drill sounds like a drill.', 'Testing with a real flame near paper. Here we use the simulator!'],
          home: 'Make a plan with your family: two ways out of your home and one meeting point.',
        },
      ],
    ],
  },
]
