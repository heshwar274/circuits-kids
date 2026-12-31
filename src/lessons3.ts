import { MAGNET_MOMENTS } from './lessonsMagnets'
import type { LessonData } from './missions'

// ======================================================================
// Chapter 3: learning to type real Arduino code.
// ======================================================================

export const SKETCH: LessonData = {
  title: 'Your first sketch',
  slides: [
    {
      title: 'Code is a recipe',
      text: 'The Arduino cannot think for itself. It follows your instructions exactly, one line at a time, from top to bottom, millions of times faster than you can blink. A program for an Arduino is called a sketch.',
      scene: 'codeIntro',
    },
    {
      title: 'Check, then upload',
      text: 'You type the sketch on the computer. The ✓ Check button looks for mistakes. Then ▶ Start sends it down the USB cable into the board, and the board starts running it straight away.',
      scene: 'codeUpload',
    },
    {
      title: 'setup and loop',
      text: 'Every sketch has two parts. void setup() runs ONCE, when the board wakes up. void loop() runs again and again, forever. When loop reaches its last }, it jumps back to the top.',
      scene: 'loopFlow',
      deeper: '"void" means the part gives nothing back: it just does things. The empty brackets () mean it needs nothing to start.',
    },
    {
      title: 'Find the parts',
      text: 'Let us look closely at a real sketch.',
      scene: 'codeAnatomy',
      action: {
        prompt: 'Answer the questions by tapping the right lines of code.',
        hint: 'setup runs once, loop runs forever, and // starts a note for people.',
        done: 'Brilliant! You can read the shape of a sketch.',
      },
    },
    {
      title: 'The full stop of code',
      text: 'In code, every instruction ends with a semicolon ; just like a sentence ends with a full stop. Curly brackets { } hold groups of instructions together, and every { needs a matching }.',
      scene: 'codeSemicolon',
      action: {
        prompt: 'One instruction forgot its semicolon. Find it!',
        hint: 'Look at the very end of each instruction inside loop().',
        done: 'Great spotting! Forgetting a ; is the most common mistake, even for grown-up engineers.',
      },
    },
    {
      title: 'Notes for people: comments',
      text: 'Two slashes // start a comment. Everything after // on that line is a note for people, like // turn the light on. The board skips it completely. Comments help you (and your friends) remember what each part of the code does.',
      scene: 'codeAnatomy',
      deeper: 'For a longer note over many lines, start it with /* and end it with */. Good engineers write comments so their code is easy to understand months later.',
    },
  ],
  quiz: [
    {
      question: 'Which part of a sketch runs only ONCE?',
      options: ['void loop()', 'void setup()', 'The comment'],
      answer: 1,
      explain: 'setup() runs once when the board starts. loop() runs forever after that.',
    },
    {
      question: 'What goes at the end of every instruction?',
      options: ['A full stop .', 'A semicolon ;', 'Nothing'],
      answer: 1,
      explain: 'Like digitalWrite(13, HIGH); — the ; tells the board the instruction is finished.',
    },
    {
      question: 'Your code has the line // my note. What does the board do with it?',
      options: ['Runs it', 'Ignores it: it is a comment for people', 'Prints it'],
      answer: 1,
      explain: 'Comments help people understand the code. The board skips them.',
    },
  ],
}

export const PINS_CODE: LessonData = {
  title: 'pinMode and digitalWrite',
  slides: [
    {
      title: 'Every pin needs a job',
      text: 'Before you use a pin, tell it its job with pinMode. OUTPUT means the pin talks: it sends power out to an LED or buzzer. INPUT means it listens. We usually do this in setup(), because the job only needs giving once.',
      scene: 'codePinMode',
      formula: 'pinMode(13, OUTPUT);',
    },
    {
      title: 'ON and OFF',
      text: 'digitalWrite turns an OUTPUT pin ON or OFF. HIGH means ON: the pin gives 5 volts. LOW means OFF: 0 volts.',
      scene: 'codeHighLow',
      formula: 'digitalWrite(13, HIGH);',
      action: {
        prompt: 'Switch the pin to HIGH, then back to LOW.',
        hint: 'Tap the HIGH button, then the LOW button.',
        done: 'HIGH lights the LED, LOW turns it off. That is all digitalWrite does!',
      },
    },
    {
      title: 'Spell it exactly',
      text: 'The board is very fussy about spelling. Capital letters matter: digitalWrite has a small d and a big W. OUTPUT and HIGH are all capitals.',
      scene: 'codeCase',
      action: {
        prompt: 'Pick the line the Arduino will understand.',
        hint: 'Compare the big and small letters very carefully.',
        done: 'Perfect spelling! In your code, the Check button will tell you if a capital is wrong.',
      },
    },
    {
      title: 'Watch it run, line by line',
      text: 'In 👣 Step mode the board runs one line each time you tap. You can see exactly what every line does.',
      scene: 'codeStepLight',
      action: {
        prompt: 'Run this sketch one line at a time.',
        hint: 'Tap the Next line button until you reach loop().',
        done: 'You stepped through a real sketch! You will find the same 👣 Step button in the code panel.',
      },
    },
  ],
  quiz: [
    {
      question: 'Which line makes pin 13 able to light an LED?',
      options: ['pinMode(13, INPUT);', 'pinMode(13, OUTPUT);', 'pinmode(13, output);'],
      answer: 1,
      explain: 'OUTPUT lets the pin send power out. And the spelling must be exact: pinMode and OUTPUT.',
    },
    {
      question: 'The code says digitalWrite(13, LOW); How many volts does pin 13 give?',
      options: ['5 volts', '0 volts', '13 volts'],
      answer: 1,
      explain: 'LOW means OFF: 0 volts. HIGH means ON: 5 volts on an Uno.',
    },
    {
      question: 'Where do we usually put pinMode?',
      options: ['In setup(), because it only needs doing once', 'In loop(), again and again', 'Outside the { }'],
      answer: 0,
      explain: 'A pin only needs its job given once, so setup() is the place.',
    },
  ],
}

export const DELAY: LessonData = {
  title: 'delay: making time',
  slides: [
    {
      title: 'The board is super fast',
      text: 'An Arduino runs about 16 million tiny steps every second! Without waiting, an LED switched on and off would flicker too fast for your eyes to see. delay makes the board wait.',
      scene: 'codeDelay',
      action: {
        prompt: 'Drag the slider to make the LED blink really fast.',
        hint: 'Move the slider all the way to the left.',
        done: 'A smaller number means a shorter wait, so a faster blink.',
      },
    },
    {
      title: 'Milliseconds',
      text: 'The number in delay is in milliseconds: thousandths of a second. 1000 milliseconds is 1 second, so delay(1000) waits one second and delay(250) waits a quarter of a second.',
      scene: 'codeMs',
      formula: 'delay(1000); // 1 second',
    },
    {
      title: 'The blink recipe',
      text: 'To blink: turn the LED ON, wait, turn it OFF, wait. Then loop() starts again from the top, so it blinks forever.',
      scene: 'codeStepBlink',
      action: {
        prompt: 'Step through the blink sketch until loop() starts again.',
        hint: 'Keep tapping Next line.',
        done: 'On, wait, off, wait, again and again. That is a blink!',
      },
      deeper: 'Why do we need the second delay? Without it, the LED turns OFF and then ON again a few millionths of a second later, at the top of loop(). It would look like it is always on!',
    },
  ],
  quiz: [
    {
      question: 'How long does delay(2000); wait?',
      options: ['2 milliseconds', '2 seconds', '2 minutes'],
      answer: 1,
      explain: '2000 milliseconds = 2 seconds.',
    },
    {
      question: 'What happens if a blink sketch forgets the delay after digitalWrite(13, LOW); ?',
      options: ['It blinks faster', 'The LED looks like it is always on', 'The board breaks'],
      answer: 1,
      explain: 'The LED is off for only a tiny moment before loop() turns it on again, far too short to see.',
    },
    {
      question: 'Which waits half a second?',
      options: ['delay(5);', 'delay(50);', 'delay(500);'],
      answer: 2,
      explain: '500 milliseconds is half of 1000, so half a second.',
    },
  ],
}

export const VARIABLES_CODE: LessonData = {
  title: 'Boxes called variables',
  slides: [
    {
      title: 'A box with a name',
      text: 'A variable is a box with a name that holds a number. int wait = 1000; makes a box called wait with 1000 inside. Then you can write wait anywhere you mean 1000.',
      scene: 'variable',
      formula: 'int wait = 1000;',
    },
    {
      title: 'Change one box, change everything',
      text: 'If the same number is used in lots of places, put it in a variable. Then you only change it once!',
      scene: 'codeVariable',
      action: {
        prompt: 'Change the number inside the box called wait, twice.',
        hint: 'Tap the + or − button under the box.',
        done: 'One change, and the whole sketch follows. That is why programmers love variables.',
      },
    },
    {
      title: 'Kinds of boxes',
      text: 'The first word says what kind of box it is. int holds whole numbers, float holds numbers with a dot, and bool holds true or false.',
      scene: 'codeTypes',
      deeper: 'Careful with int: 7 / 2 gives 3, not 3.5, because an int box can only hold whole numbers. The leftover is dropped.',
    },
    {
      title: 'Naming rules',
      text: 'Names have no spaces and start with a letter. Use a capital to join words, like ledPin or blinkSpeed. And capitals matter: ledPin and ledpin are two different names!',
      scene: 'variable',
    },
  ],
  quiz: [
    {
      question: 'What does int ledPin = 13; do?',
      options: ['Turns on pin 13', 'Makes a box called ledPin holding 13', 'Waits 13 seconds'],
      answer: 1,
      explain: 'It makes a variable. Now writing ledPin is the same as writing 13.',
    },
    {
      question: 'Which is a good variable name?',
      options: ['blink speed', 'blinkSpeed', '2blink'],
      answer: 1,
      explain: 'No spaces, and it must start with a letter.',
    },
    {
      question: 'Which kind of box holds 22.5?',
      options: ['int', 'float', 'bool'],
      answer: 1,
      explain: 'float boxes hold numbers with a dot. An int box would chop it to 22.',
    },
  ],
}

export const READ_CODE: LessonData = {
  title: 'digitalRead: pins that listen',
  slides: [
    {
      title: 'Talking and listening',
      text: 'So far your pins only talked: they sent power OUT to an LED. Now a pin will listen. digitalRead(2) asks pin 2 one question: are you HIGH or LOW? It answers 1 for HIGH or 0 for LOW.',
      scene: 'codePinMode',
      formula: 'digitalRead(2)',
    },
    {
      title: 'The pull-up spring',
      text: 'Give the pin the job INPUT_PULLUP. Inside the board, a tiny "spring" (a big resistor) pulls pin 2 up to 5 volts, so it reads HIGH. Wire a button from pin 2 to GND. Pressing it joins pin 2 to GND, so it reads LOW.',
      scene: 'codeListen',
      formula: 'pinMode(2, INPUT_PULLUP);',
      action: {
        prompt: 'Hold the button, then let go. Watch what digitalRead says.',
        hint: 'Press and hold the red button, then let go of it.',
        done: 'Not pressed = HIGH. Pressed = LOW. Remember: pressed = LOW!',
      },
    },
    {
      title: 'Type it word by word',
      text: 'pinMode(2, INPUT_PULLUP); means: pin 2, your job is to LISTEN, and keep yourself HIGH until someone presses. INPUT means listen. PULLUP means "hold me up high". Big letters, and a line _ between the two words!',
      scene: 'codeListen',
      formula: 'pinMode(2, INPUT_PULLUP);',
    },
    {
      title: 'Why do we write INPUT_PULLUP and not only INPUT?',
      text: 'With plain INPUT and nothing holding the pin, it "floats". Electrical noise in the air makes it read HIGH, then LOW, then HIGH, at random, like a ghost pressing the button! INPUT_PULLUP keeps it steady.',
      scene: 'codeFloat',
      deeper: 'Real engineers sometimes use a resistor outside the board (a pull-down to GND, or a pull-up to 5V) with plain INPUT. INPUT_PULLUP uses the one already inside the Arduino, so you need fewer parts.',
    },
    {
      title: 'Copy the answer to the LED',
      text: 'digitalRead gives back a number, so you can put it straight inside another instruction. digitalWrite(13, digitalRead(2)); copies pin 2 onto pin 13: when pin 2 is HIGH, the LED is ON.',
      scene: 'codeIntro',
      formula: 'digitalWrite(13, digitalRead(2));',
    },
  ],
  quiz: [
    {
      question: 'With INPUT_PULLUP, what does digitalRead(2) say while the button is pressed?',
      options: ['HIGH', 'LOW', 'Nothing'],
      answer: 1,
      explain: 'The button joins pin 2 to GND, so it reads LOW. Pressed = LOW.',
    },
    {
      question: 'A pin is set to INPUT, but no wire goes to it. What will the pin do?',
      options: ['Always read LOW', 'Read HIGH or LOW at random', 'Turn into an OUTPUT'],
      answer: 1,
      explain: 'Nothing holds it, so it "floats" and picks up noise. That is why we use INPUT_PULLUP.',
    },
    {
      question: 'Which line lets a button on pin 2 be read safely?',
      options: ['pinMode(2, OUTPUT);', 'pinMode(2, INPUT_PULLUP);', 'digitalWrite(2, HIGH);'],
      answer: 1,
      explain: 'INPUT_PULLUP: the pin listens, and the pull-up keeps it HIGH until the button is pressed.',
    },
  ],
}

export const IF_CODE: LessonData = {
  title: 'if and else: making choices',
  slides: [
    {
      title: 'The board can decide',
      text: 'if asks a question. If the answer is TRUE, the instructions inside its { } run. If it is FALSE, they are skipped. else gives the board something to do when the answer is FALSE.',
      scene: 'codeIf',
      formula: 'if (question) { … } else { … }',
      action: {
        prompt: 'Answer the question both ways: Yes, then No.',
        hint: 'Tap Yes (LOW), then tap No (HIGH).',
        done: 'TRUE runs the if part. FALSE runs the else part. Only one of them ever runs!',
      },
    },
    {
      title: 'Asking questions',
      text: 'Inside the ( ) you compare two things. == means "is equal to?", != means "is NOT equal to?", < means "smaller than?" and > means "bigger than?".',
      scene: 'codeCompare',
      action: {
        prompt: 'Pick the right line, three times.',
        hint: 'Asking needs TWO equals signs ==. Small numbers are < .',
        done: 'Super! Mixing up = and == is a famous bug. You won’t fall for it.',
      },
    },
    {
      title: 'Sneak peek: analogRead',
      text: 'digitalRead only says HIGH or LOW. analogRead(A0) measures HOW MUCH voltage is on pin A0, as a number from 0 to 1023. With a light sensor, dark gives a small number and sunshine a big one. Then an if can decide: if (light < 300) it must be night!',
      scene: 'sensorNumber',
      formula: 'int light = analogRead(A0);',
      deeper: 'You will learn all about analogRead later. For now: it turns 0 to 5 volts into a number from 0 to 1023.',
    },
  ],
  quiz: [
    {
      question: 'What happens to the else part when the if question is TRUE?',
      options: ['It runs too', 'It is skipped', 'The board stops'],
      answer: 1,
      explain: 'Only one path runs: the if part when TRUE, the else part when FALSE.',
    },
    {
      question: 'Which one ASKS "is x equal to 5?"',
      options: ['x = 5', 'x == 5', 'x => 5'],
      answer: 1,
      explain: 'Two equals signs == ask. One = puts 5 into the box x.',
    },
    {
      question: 'The light sensor gives 120 in the dark and 900 in the sun. Which line switches the lamp on at night?',
      options: ['if (light > 300)', 'if (light < 300)', 'if (light == 300)'],
      answer: 1,
      explain: 'At night the number is small, smaller than 300.',
    },
  ],
}

export const FOR_CODE: LessonData = {
  title: 'for: repeat a number of times',
  slides: [
    {
      title: 'Don’t copy, repeat!',
      text: 'loop() repeats forever. But what if you want something exactly 3 times? You could copy the lines 3 times… or use a for loop. It repeats its { } as many times as you say.',
      scene: 'loopFlow',
    },
    {
      title: 'The three parts of for',
      text: 'for (int i = 0; i < 3; i++) has three parts, split by ; . int i = 0 makes a counting box that starts at 0. i < 3 is the question asked before every round: keep going while i is smaller than 3. i++ adds 1 to i after every round.',
      scene: 'codeFor',
      formula: 'for (int i = 0; i < 3; i++) { … }',
      action: {
        prompt: 'Step through the loop until it finishes.',
        hint: 'Keep tapping Next line and watch the box called i.',
        done: 'i went 0, 1, 2, and at 3 the question said NO. Three rounds!',
      },
    },
    {
      title: 'Change one number',
      text: 'Want 10 flashes instead of 3? Change i < 3 to i < 10. That’s it! A for loop inside setup() runs once at the start; inside loop() it runs again every time loop() comes round.',
      scene: 'codeVariable',
      deeper: 'i++ is a short way to write i = i + 1. Programmers call the counting box i, for "index", but any name works.',
    },
    {
      title: 'Careful: ++ or --',
      text: 'i++ adds 1 to the box each round: 0, 1, 2, 3… and then i < 3 says stop. i-- takes 1 away: 0, -1, -2… it gets smaller and smaller and never reaches 3, so the loop never stops! To count up to a number, use i++.',
      scene: 'codeFor',
      formula: 'i++ adds 1,  i-- takes 1 away',
    },
  ],
  quiz: [
    {
      question: 'How many times does for (int i = 0; i < 5; i++) repeat?',
      options: ['4', '5', '6'],
      answer: 1,
      explain: 'i is 0, 1, 2, 3, 4: five rounds. At 5 the question i < 5 is false.',
    },
    {
      question: 'What does i++ do?',
      options: ['Adds 1 to i', 'Makes i zero', 'Doubles i'],
      answer: 0,
      explain: 'i++ is short for i = i + 1.',
    },
    {
      question: 'A for loop blinks 3 times. It is inside setup(). How often does the LED blink in total?',
      options: ['3, once at the start', 'Forever', 'None'],
      answer: 0,
      explain: 'setup() runs only once, so the loop inside it runs once: 3 blinks.',
    },
  ],
}

export const SERIAL_CODE: LessonData = {
  title: 'Serial: the board talks back',
  slides: [
    {
      title: 'Messages to your computer',
      text: 'The USB cable carries messages both ways. Serial.println sends words or numbers from the board to the 🖥️ Serial Monitor on your computer. It is the best way to see what your code is thinking!',
      scene: 'serial',
    },
    {
      title: 'Open the line first',
      text: 'Before sending anything, open the line in setup() with Serial.begin(9600); . 9600 is the speed: 9600 signals each second. Forget it, and nothing shows up!',
      scene: 'codeUpload',
      formula: 'Serial.begin(9600);',
    },
    {
      title: 'print and println',
      text: 'Serial.print writes and stays on the same line. Serial.println writes and then starts a new line. Words go inside "quotes"; numbers and boxes don’t.',
      scene: 'codeSerial',
      formula: 'Serial.println("Hello!");',
      action: {
        prompt: 'Try Serial.print and Serial.println.',
        hint: 'Tap both buttons a few times.',
        done: 'print = same line, println = then a new line.',
      },
      deeper: 'Serial.print("Knob: "); then Serial.println(knob); makes one tidy line, like Knob: 512.',
    },
    {
      title: 'Counting with a box',
      text: 'count = count + 1; looks odd, but read it like this: take what is in the box count, add 1, and put the answer back in the box. If count was 4, now it is 5. Do it every loop and the board counts 1, 2, 3…',
      scene: 'codeVariable',
      formula: 'count = count + 1;',
    },
    MAGNET_MOMENTS.bike,
  ],
  quiz: [
    {
      question: 'What must come first, in setup()?',
      options: ['Serial.begin(9600);', 'Serial.println();', 'delay(9600);'],
      answer: 0,
      explain: 'Serial.begin opens the line to the computer. Without it, nothing appears.',
    },
    {
      question: 'Which one starts a new line after printing?',
      options: ['Serial.print', 'Serial.println', 'Serial.begin'],
      answer: 1,
      explain: 'println = print, then a new LiNe.',
    },
    {
      question: 'How do you print the word Hello?',
      options: ['Serial.println(Hello);', 'Serial.println("Hello");', 'Serial.println[Hello];'],
      answer: 1,
      explain: 'Words go in "quotes". Without quotes, the board thinks Hello is the name of a box.',
    },
  ],
}
