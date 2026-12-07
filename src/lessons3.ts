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
      question: 'What does the board do with // my note ?',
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
      question: 'digitalWrite(13, LOW); makes pin 13 give…',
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
