import { angle, buttons, buzzer, gt, high, hush, knob, lcd, leds, lightSensor, lt, motor, now, nowIs, off, on, pressed, print, read, repeat, runs, screen, sensor, servo, set, shown, temp, tone, turn, wait, when, word } from '../book/kit'
import type { Piece } from '../book/kit'
import { safeLoop } from '../plans'
import type { M, Teach } from './kit'
import type { Status } from '../missions'

// ======================================================================
// 🚀 Quick start: short weeks before week 1, for students who did not do the class before.
// Class 7: weeks a, b. Classes 8 to 10 share c, d, e (8) + f (9) + g (10).
// Every week has 3 missions, a skip test (a quiz from 12 questions, then one build), and a teacher session.
// ======================================================================

// the right answer comes first here; the page mixes them. m = the mission (1 to 3) that teaches it
export type Question = { m: number; q: string; code?: string; options: [right: string, wrong: string, wrong: string]; why: string }
export type QuickSpec = { title: string; emoji: string; typed: boolean; missions: [M, M, M]; test: M; quiz: Question[]; teach: Teach }

const blink = (pin: string, yes: number, no = yes) => [on(pin), wait(yes), off(pin), wait(no)]
const press = (pin: string, secs = 1) => [{ secs: 0.8 }, { press: pin, secs }, { press: null, secs: 1 }]
// a test has no lesson of its own to teach: one page that says what was shown
const SHOWN: Pick<M, 'explore' | 'learn' | 'ask'> = {
  explore: ['Change one number and see what happens.', 'Add one more part of your own.', 'Show a friend how it works.'],
  learn: [['You showed what you know', 'You built it and wrote the program without help. That is how real engineers work, too.', 'arduino']],
  ask: ['What helps most when something does not work?', ['Check one thing at a time', 'Change everything at once', 'Give up'], 0, 'Then you know which change did it.'],
}

// the knob is turned all the way to one side (its outer legs may be wired either way round)
const atEnd = (s: Status) => [0, 10].includes(nowIs(s, 'knob'))

const loop: Piece = {
  parts: ['battery', 'led', 'resistor'],
  plan: safeLoop,
  label: 'Build a safe loop: battery, resistor and LED',
  hint: 'Battery + → long leg of the LED, short leg → resistor, resistor → battery −.',
  ok: (s) => now(s, 'has:battery', 'has:led', 'has:resistor'),
}

// ---------- the basics: wires, plus and minus, the breadboard ----------
export const BASICS_TEST: M = {
  title: '🎯 Show it: one safe light',
  board: null,
  pieces: [loop],
  tests: [['The LED shines and does not burn', 'Press Start.', ['lit']]],
  play: [{ secs: 1 }],
  ...SHOWN,
}
export const BASICS_QUIZ: Question[] = [
  { m: 1, q: 'When can electricity flow?', options: ['When the path is a full loop', 'When one wire touches the battery', 'When the wires are red'], why: 'It must be able to go out of + and all the way back to −.' },
  { m: 1, q: 'One wire of a working light is taken away. What happens?', options: ['The light goes off', 'It shines half as bright', 'Nothing changes'], why: 'The loop is open, so nothing flows anywhere in it.' },
  { m: 1, q: 'What is a wire made of inside?', options: ['Metal', 'Plastic', 'Rubber'], why: 'Metal lets electricity through. The plastic around it keeps it in.' },
  { m: 2, q: 'What does GND mean on a board?', options: ['The minus side, where the electricity comes back', 'A pin that gives 5 volts', 'A place to switch the board off'], why: 'GND is short for ground. Every loop ends there.' },
  { m: 2, q: 'Which leg of an LED goes to the plus side?', options: ['The long leg', 'The short leg', 'It does not matter'], why: 'An LED lets electricity through in one direction only.' },
  { m: 2, q: 'An LED is the wrong way round. What do you see?', options: ['It stays dark', 'It shines in another colour', 'It shines brighter'], why: 'Backwards, it does not let the electricity through.' },
  { m: 2, q: 'A wire goes straight from + to −. What is this called?', options: ['A short circuit: dangerous!', 'A safe loop', 'An open circuit'], why: 'A lot of electricity rushes through and the battery gets hot.' },
  { m: 2, q: 'Why does an LED need a resistor?', options: ['So that not too much electricity flows', 'To make it blink', 'To choose its colour'], why: 'Without it, the LED gets too much and burns out.' },
  { m: 3, q: 'Five holes in one short row of a breadboard are …', options: ['joined inside', 'not joined', 'only for batteries'], why: 'Under them lies one metal clip.' },
  { m: 3, q: 'Both legs of an LED are in the same row of 5 holes. What happens?', options: ['It stays dark: its legs are joined', 'It shines', 'It blinks'], why: 'The electricity takes the metal clip and goes around the LED.' },
  { m: 3, q: 'What are the long red and blue lines of a breadboard for?', options: ['To bring + and − to many parts', 'To measure length', 'To hold the LEDs only'], why: 'Their holes are joined all the way along.' },
  { m: 3, q: 'What is an Arduino?', options: ['A small computer that switches pins on and off', 'A battery', 'A kind of LED'], why: 'Your program tells each pin what to do.' },
]

export const QUICK: Record<string, QuickSpec> = {
  // ==================== Class 7 ====================
  a: {
    title: 'Light, patterns and repeat',
    emoji: '💡',
    typed: false,
    missions: [
      {
        title: 'A light for the bike',
        pieces: [leds([['D13', 'red', 'rear light']])],
        code: 'make the rear light blink',
        how: 'Turn pin 13 ON, wait 0.3 seconds, turn it OFF, wait 0.3 seconds. The board repeats it for ever.',
        loop: blink('D13', 0.3),
        tests: [['It blinks', 'Press Start. On, off, on, off.', ['lit:red', '!lit+@lit']]],
        explore: ['Make it blink faster: wait 0.1 seconds.', 'On for a short time, off for a long time. Does the battery last longer?', 'Invent a blink that only your bike has.'],
        learn: [
          ['A pin is a switch', 'Your program can switch each pin ON and OFF. ON means the pin gives power to the LED.', 'blocks'],
          ['Waiting makes it visible', 'The board is very fast. Without the waits it would blink thousands of times a second, and you would only see a steady light.', 'codeDelay'],
        ],
        ask: ['You take away both waits. What do you see?', ['A light that does not seem to blink', 'A very slow blink', 'A red and a green light'], 0, 'It still blinks, but far too fast for your eyes.'],
      },
      {
        title: 'The lights of a music player',
        pieces: [leds([['D13', 'red'], ['D12', 'yellow'], ['D11', 'green']])],
        code: 'one light after the other',
        how: 'Pin 13 ON, wait 0.3, OFF. Then the same for pin 12, and then for pin 11.',
        loop: ['D13', 'D12', 'D11'].flatMap((p) => [on(p), wait(0.3), off(p)]),
        tests: [['Red, yellow, green, one at a time', 'Press Start and watch the order.', ['litOnly:red', 'litOnly:yellow', 'litOnly:green']]],
        explore: ['Let the light run back again.', 'Switch all three on together at the end, like a loud drum.', 'Play your favourite song and match the waits to the beat.'],
        learn: [
          ['From top to bottom', 'The board reads your blocks one after the other. The order of the blocks is the order of the lights.', 'loopFlow'],
          ['Each light has its own pin', 'So the program can talk to one light and leave the others alone.', 'parallel'],
        ],
        ask: ['You want green to come first. What do you change?', ['The order of the blocks', 'The colour of the wires', 'The battery'], 0, 'The program decides the order, not the wires.'],
      },
      {
        title: 'Selfie countdown',
        pieces: [leds([['D12', 'yellow', 'get ready'], ['D13', 'white', 'flash']])],
        code: 'yellow blinks 3 times, then the flash',
        how: 'Use 🔁 repeat 3 times: pin 12 ON, wait 0.3, OFF, wait 0.3. Below the repeat block: pin 13 ON, wait 1, OFF, wait 1.',
        needs: ['repeat'],
        loop: [repeat(3, ...blink('D12', 0.3)), on('D13'), wait(1), off('D13'), wait(1)],
        tests: [['Yellow first, then white', 'Press Start and smile!', ['litOnly:yellow', 'litOnly:white+@litOnly:yellow']]],
        explore: ['Count down from 5 in place of 3.', 'Let the last blink be longer.', 'Two flashes, so that nobody has closed eyes.'],
        learn: [
          ['Repeat saves work', 'Three blinks would need twelve blocks. With repeat you need four, and the number 3 stands in one place.', 'blocks'],
          ['Inside and below', 'What stands inside the repeat block runs three times. What stands below it runs once.', 'loopFlow'],
        ],
        ask: ['Repeat 4 times: ON, OFF. How many blocks are inside?', ['2', '4', '8'], 0, 'Two blocks, and they run four times.'],
      },
    ],
    test: {
      title: '🎯 Show it: two lights take turns',
      pieces: [leds([['D13', 'red'], ['D12', 'green']])],
      code: 'red and green take turns, half a second each',
      how: 'Pin 13 ON, wait, OFF. Pin 12 ON, wait, OFF.',
      loop: [on('D13'), wait(0.5), off('D13'), on('D12'), wait(0.5), off('D12')],
      tests: [['Only red, then only green', 'Press Start.', ['litOnly:red', 'litOnly:green']]],
      ...SHOWN,
    },
    quiz: [
      { m: 1, q: 'What will this light do?', code: 'pin 13 ON\nwait 1 second\npin 13 OFF\nwait 1 second', options: ['Blink slowly', 'Stay on', 'Stay off'], why: 'One second on, one second off, again and again.' },
      { m: 1, q: 'The last wait is missing. What do you see?', code: 'pin 13 ON\nwait 1 second\npin 13 OFF', options: ['The light seems to stay on', 'It blinks as before', 'It never lights up'], why: 'OFF is so short that your eyes miss it: at once it starts again with ON.' },
      { m: 1, q: 'How do you make a light blink faster?', options: ['Shorter waits', 'Longer waits', 'A bigger battery'], why: 'The waits decide how long ON and OFF last.' },
      { m: 1, q: 'What must stand between pin 13 and the LED?', options: ['A resistor', 'A battery', 'A button'], why: 'It keeps the LED safe.' },
      { m: 1, q: 'The program is right, but the LED stays dark. What do you check first?', options: ['Is the LED the right way round?', 'Is the room dark?', 'Is the computer loud?'], why: 'The long leg must look towards the pin.' },
      { m: 2, q: 'Which light comes second?', code: 'pin 11 ON, wait, OFF\npin 13 ON, wait, OFF\npin 12 ON, wait, OFF', options: ['The one on pin 13', 'The one on pin 12', 'The one on pin 11'], why: 'The board reads from top to bottom.' },
      { m: 2, q: 'How many lights are on at the same time?', code: 'pin 13 ON\npin 12 ON\nwait 1 second\npin 13 OFF\npin 12 OFF', options: ['2', '1', '0'], why: 'Both are switched on before the wait.' },
      { m: 2, q: 'After the last block, the board …', options: ['starts again from the top', 'switches off', 'waits for a button'], why: 'The main part runs for ever.' },
      { m: 2, q: 'Three lights shall be controlled one by one. How many pins do you need?', options: ['3', '1', '6'], why: 'Each light gets its own pin.' },
      { m: 3, q: 'How often does the light blink before the sound?', code: 'repeat 5 times:\n    light ON, wait, OFF, wait\nplay a sound', options: ['5 times', '1 time', '4 times'], why: 'Everything inside the repeat block runs 5 times.' },
      { m: 3, q: 'Where is the mistake? The flash shall come once, at the end.', code: 'repeat 3 times:\n    yellow ON, wait, OFF, wait\n    flash', options: ['The flash is inside the repeat block', 'The yellow light is missing', 'The number 3 is too small'], why: 'Inside, it runs three times. It belongs below.' },
      { m: 3, q: 'Why is “repeat 10 times” better than copying the blocks 10 times?', options: ['You can change it in one place', 'The light shines brighter', 'It uses less electricity'], why: 'Less to build, less to get wrong.' },
    ],
    teach: {
      hook: 'Look around the room. Which machines show you something with a small light? What does each light want to say?',
      ideas: [['A program is a list', 'The board does one thing after the other, exactly as written. It never guesses what you mean.'], ['Time is part of the message', 'Slow blinking says “I am sleeping”. Fast blinking says “Look at me!”. Only the waits are different.']],
      high: ['🚲', 'Why bike lights blink', 'A blinking light is easier to notice between all the other lights of a street. Many riders use a steady light to see and a blinking one to be seen.'],
      asks: [['What happens after the last block?', 'The board starts again from the top.'], ['What is the repeat block good for?', 'It runs the blocks inside it several times.']],
      mistakes: ['The second wait is missing, so the light seems to stay on.', 'The LED is the wrong way round.'],
      home: 'Find five blinking lights at home or on the street. Write down how each one blinks and what it means.',
    },
  },
  b: {
    title: 'Press, see, hear and move',
    emoji: '🔘',
    typed: false,
    missions: [
      {
        title: 'A doorbell for your room',
        pieces: [buttons([['D2', 'the bell']]), buzzer('D8')],
        code: 'it rings only while the button is pressed',
        how: 'Use ❓ if button 2 is pressed → tone 880 on pin 8. Else → sound off on pin 8.',
        loop: [when(pressed('D2'), [tone('D8', 880)], [hush('D8')])],
        play: press('D2'),
        tests: [['Pressed: it rings', 'Press Start and hold the button.', ['press:D2+tone:880']], ['Let go: quiet', 'Let go of the button.', ['!press:D2+!sound+@sound']]],
        explore: ['Ding-dong: two notes, one after the other.', 'Add a light for friends who wear headphones.', 'A secret knock: it rings only when two buttons are held.'],
        learn: [
          ['The board asks a question', 'Is the button pressed? If yes, do this. If no, do that. The board asks again many times every second.', 'codeIf'],
          ['High and low notes', '880 means that the buzzer moves 880 times in one second. A bigger number gives a higher note.', 'buzzer'],
        ],
        ask: ['You forget the “else” part. What happens after you let go?', ['It goes on ringing', 'It gets louder', 'The light goes on'], 0, 'Nobody told the board to stop the sound.'],
      },
      {
        title: 'The lamp that sees the dark',
        pieces: [lightSensor('A0'), leds([['D13', 'white', 'lamp']])],
        code: 'dark room: lamp on, bright room: lamp off',
        how: 'If A0 < 300 → pin 13 ON. Else → pin 13 OFF.',
        loop: [when(lt(read('A0'), 300), [on('D13')], [off('D13')])],
        play: [{ light: 0.9 }, { light: 0.05 }, { light: 0.9 }],
        tests: [['Bright: the lamp is off', 'Press Start with a bright room.', ['bright+!lit']], ['Dark: the lamp is on', 'Move the sun slider to dark.', ['dark+lit']]],
        explore: ['Change 300 to 600. When does the lamp go on now?', 'Make a lamp that is on in the sun and off in the dark.', 'Let it play a soft note when it gets dark.'],
        learn: [
          ['A sensor gives a number', 'Pin A0 measures the light: near 0 is dark, near 1023 is very bright.', 'ldrSun'],
          ['You choose the limit', '300 is the border between dark and bright. Try it out in your own room: the best number is the one that works there.', 'sensorNumber'],
        ],
        ask: ['The sensor says 800. What does “if A0 < 300” answer?', ['No', 'Yes', '800'], 0, '800 is not smaller than 300, so the lamp stays off.'],
      },
      {
        title: 'The gate of the car park',
        pieces: [buttons([['D2', 'ticket']]), servo('D9', 'the gate')],
        code: 'press: the gate opens, let go: it closes',
        how: 'If button 2 is pressed → servo on pin 9 to 90°. Else → servo to 0°.',
        loop: [when(pressed('D2'), [turn('D9', 90)], [turn('D9', 0)])],
        play: press('D2', 2),
        tests: [['The gate opens', 'Press Start and hold the button.', ['press:D2+servo:90']], ['The gate closes', 'Let go.', ['!press:D2+servo:0+@servo:90']]],
        explore: ['Keep the gate open for 3 seconds after one press.', 'Add a red and a green light for the driver.', 'Warn with a short beep before it closes.'],
        learn: [
          ['A motor that knows its place', 'A servo turns to the angle you name, and stays there. 0° is down, 90° is straight up.', 'servo'],
          ['Sense, think, act', 'The button senses, the program thinks, the servo acts. Every robot works like this.', 'robot'],
        ],
        ask: ['Which number opens the gate only half?', ['45', '90', '180'], 0, '45 is half of 90.'],
      },
    ],
    test: {
      title: '🎯 Show it: press for light',
      pieces: [buttons([['D2', 'switch']]), leds([['D13', 'green']])],
      code: 'the light is on only while the button is pressed',
      how: 'If button 2 is pressed → pin 13 ON. Else → pin 13 OFF.',
      loop: [when(pressed('D2'), [on('D13')], [off('D13')])],
      play: press('D2'),
      tests: [['Pressed: light on', 'Press Start and hold the button.', ['press:D2+lit:green']], ['Let go: light off', 'Let go.', ['!press:D2+!lit+@lit']]],
      ...SHOWN,
    },
    quiz: [
      { m: 1, q: 'The button is pressed. What happens?', code: 'if button 2 is pressed\n    red ON, green OFF\nelse\n    red OFF, green ON', options: ['Only red is on', 'Only green is on', 'Both are on'], why: 'The answer is yes, so the first part runs.' },
      { m: 1, q: 'Nobody touches the button. Which part runs?', code: 'if button 2 is pressed\n    play a sound\nelse\n    sound off', options: ['The part under “else”', 'The part under “if”', 'Both'], why: '“Else” means: if the answer is no.' },
      { m: 1, q: 'The bell never stops ringing. What is missing?', code: 'if button 2 is pressed\n    play a sound', options: ['An “else” with sound off', 'A second button', 'A resistor'], why: 'Somebody must tell the board to stop the sound.' },
      { m: 1, q: 'Which note is higher?', options: ['1000', '500', 'They are the same'], why: 'More movements in a second give a higher note.' },
      { m: 2, q: 'It is dark. What number does the light sensor give?', options: ['A small one', 'A big one', 'Always 1023'], why: 'Little light, little number.' },
      { m: 2, q: 'The sensor says 250. What does the lamp do?', code: 'if A0 < 300\n    lamp ON\nelse\n    lamp OFF', options: ['It is on', 'It is off', 'It blinks'], why: '250 is smaller than 300.' },
      { m: 2, q: 'The lamp is on in the sun and off in the dark. How do you repair it?', code: 'if A0 > 300\n    lamp ON\nelse\n    lamp OFF', options: ['Turn > into <', 'Use a brighter LED', 'Take the sensor away'], why: 'It must be on when the number is small.' },
      { m: 2, q: 'What can pin A0 do that pin 13 cannot?', options: ['Measure how much', 'Give more light', 'Make louder sounds'], why: 'The A pins turn a voltage into a number from 0 to 1023.' },
      { m: 3, q: 'What does a servo do when the program says 90?', options: ['It turns to 90° and stays there', 'It turns 90 times', 'It turns for 90 seconds'], why: 'The number is an angle.' },
      { m: 3, q: 'Which part senses in an automatic gate?', options: ['The button or sensor', 'The servo', 'The wires'], why: 'The servo is the part that acts.' },
      { m: 3, q: 'The gate shall stay open for 2 seconds. What do you add?', code: 'if button 2 is pressed\n    servo to 90\n    ???\n    servo to 0', options: ['wait 2 seconds', 'repeat 2 times', 'servo to 2'], why: 'The gate waits in the open place.' },
      { m: 3, q: 'A servo has three wires. What are they for?', options: ['Power, GND and the signal', 'Red, yellow and green light', 'Left, right and stop'], why: 'The signal wire tells it the angle.' },
    ],
    teach: {
      hook: 'You walk up to a shop door and it opens. How did the door know? What did it ask itself?',
      ideas: [['If and else', 'One question, two ways. Every clever machine is built from many small questions.'], ['Sense, think, act', 'Find the three parts in a lift, a street light and a washing machine.']],
      high: ['🚦', 'Street lights that decide', 'Many street lights have a small light sensor on top. Each one decides for itself when it is dark enough, so nobody has to walk around and switch them on.'],
      asks: [['Which part of the gate senses, and which part acts?', 'The button senses, the servo acts.'], ['Why do we need a limit like 300?', 'The sensor gives a number, but the lamp knows only on and off.']],
      mistakes: ['The “else” part is missing.', 'The button is wired to 5V in place of GND.'],
      home: 'Draw a machine for your room with one sensor and one thing that moves. Write its question in one sentence: if …, else …',
    },
  },

  // ==================== Classes 8, 9 and 10 ====================
  c: {
    title: 'Light, button and sound',
    emoji: '🎛️',
    typed: false,
    missions: [
      {
        title: 'Hazard lights',
        pieces: [leds([['D13', 'yellow', 'left'], ['D12', 'yellow', 'right']])],
        code: 'both blink 3 times together, then a pause',
        how: 'Repeat 3 times: pins 13 and 12 ON, wait 0.4, both OFF, wait 0.4. Below the repeat block: wait 1 second.',
        needs: ['repeat'],
        loop: [repeat(3, on('D13'), on('D12'), wait(0.4), off('D13'), off('D12'), wait(0.4)), wait(1)],
        tests: [['Both on, both off', 'Press Start.', ['litCount:2', '!lit+@litCount:2']]],
        explore: ['Let left and right take turns.', 'Make a turn signal: only one side blinks.', 'Find the blink speed that gets the most attention without being annoying.'],
        learn: [
          ['A program in blocks', 'Each block is one instruction. The board runs them from top to bottom and then starts again.', 'blocks'],
          ['Two lines, one moment', 'The board switches pin 13 first and pin 12 a tiny moment later. It is so fast that you see both at once.', 'loopFlow'],
        ],
        ask: ['How many times do the lights blink before the pause?', ['3', '1', '6'], 0, 'The repeat block says 3.'],
      },
      {
        title: 'The alarm of a locker',
        pieces: [buttons([['D2', 'door opens']]), leds([['D13', 'red', 'warning']]), buzzer('D8')],
        code: 'door open: red light and a loud note',
        how: 'If button 2 is pressed → pin 13 ON, tone 1200 on pin 8. Else → pin 13 OFF, sound off.',
        loop: [when(pressed('D2'), [on('D13'), tone('D8', 1200)], [off('D13'), hush('D8')])],
        play: press('D2'),
        tests: [['Open: light and sound', 'Press Start and hold the button.', ['press:D2+lit:red+tone:1200']], ['Closed: calm', 'Let go.', ['!press:D2+!lit+!sound+@sound']]],
        explore: ['A silent alarm: only the light.', 'Two notes that take turns sound more urgent.', 'Let the alarm go on for 3 seconds after the door is closed.'],
        learn: [
          ['If, else', 'The board asks one question again and again: is the button pressed? Yes and no each have their own blocks.', 'codeIf'],
          ['Pressed means joined to GND', 'The pin is held up by the board. The button pulls it down to GND. The program notices the change.', 'buttonHold'],
        ],
        ask: ['Why must the “else” part switch things off?', ['Or they stay on after the door is closed', 'To save the button', 'To make it louder'], 0, 'A pin keeps its last state until the program changes it.'],
      },
      {
        title: 'Who was first?',
        pieces: [buttons([['D2', 'team red'], ['D3', 'team green']]), leds([['D13', 'red'], ['D12', 'green']]), buzzer('D8')],
        code: 'each team has its own light and its own note',
        how: 'If button 2 is pressed → pin 13 ON, tone 500, wait 1, pin 13 OFF, sound off. Then the same question for button 3 with pin 12 and tone 900.',
        loop: [
          when(pressed('D2'), [on('D13'), tone('D8', 500), wait(1), off('D13'), hush('D8')]),
          when(pressed('D3'), [on('D12'), tone('D8', 900), wait(1), off('D12'), hush('D8')]),
        ],
        play: [{ press: 'D2', secs: 0.4 }, { press: null, secs: 1.5 }, { press: 'D3', secs: 0.4 }, { press: null, secs: 1.5 }],
        tests: [['Team red', 'Press Start, then press button 2.', ['litOnly:red+tone:500']], ['Team green', 'When it is quiet again, press button 3.', ['litOnly:green+tone:900']]],
        explore: ['Make the light stay on for 3 seconds.', 'Add a third team.', 'What happens if both press at exactly the same moment? Who wins, and why?'],
        learn: [
          ['The wait locks out the second team', 'While the board waits, it does not look at the other button. So the first press wins for one second.', 'codeDelay'],
          ['Two questions, one after the other', 'Each “if” looks at its own button. The board asks both, thousands of times a second.', 'buttonHold'],
        ],
        ask: ['Button 3 is pressed while the red light is on. What happens?', ['Nothing: the board is still waiting', 'Green goes on at once', 'Both lights go on'], 0, 'During the wait the board looks at nothing else.'],
      },
    ],
    test: {
      title: '🎯 Show it: light and sound on a press',
      pieces: [buttons([['D2', 'bell']]), leds([['D13', 'blue']]), buzzer('D8')],
      code: 'pressed: light and sound, let go: both off',
      how: 'If button 2 is pressed → pin 13 ON and a tone on pin 8. Else → both off.',
      loop: [when(pressed('D2'), [on('D13'), tone('D8', 700)], [off('D13'), hush('D8')])],
      play: press('D2'),
      tests: [['Pressed: both', 'Press Start and hold the button.', ['press:D2+lit:blue+sound']], ['Let go: dark and quiet', 'Let go.', ['!press:D2+!lit+!sound+@sound']]],
      ...SHOWN,
    },
    quiz: [
      { m: 1, q: 'What will the light do?', code: 'pin 13 ON\nwait 0.2 seconds\npin 13 OFF\nwait 2 seconds', options: ['A short flash every 2 seconds', 'Stay on most of the time', 'Blink evenly'], why: 'On for 0.2 seconds, off for 2.' },
      { m: 1, q: 'How long does one round take?', code: 'repeat 4 times:\n    ON, wait 0.5, OFF, wait 0.5', options: ['4 seconds', '2 seconds', '0.5 seconds'], why: 'Each blink takes 1 second, and there are 4.' },
      { m: 1, q: 'An LED is joined to pin 13 without a resistor. What can happen?', options: ['It gets too much current and burns out', 'It blinks', 'It stays cold and dark'], why: 'The resistor limits the current.' },
      { m: 1, q: 'Where does the short leg of the LED go?', options: ['To GND', 'To pin 13', 'To 5V'], why: 'The loop goes from the pin, through the resistor and the LED, to GND.' },
      { m: 2, q: 'The button is not pressed. What do you see and hear?', code: 'if button 2 is pressed\n    light ON, sound ON\nelse\n    light ON, sound OFF', options: ['Light, no sound', 'Light and sound', 'Nothing'], why: 'The else part runs: light on, sound off.' },
      { m: 2, q: 'A button goes from pin 2 to …', options: ['GND', 'pin 13', 'the LED'], why: 'Pressing it joins the pin to GND, and the board notices.' },
      { m: 2, q: 'Once switched on, the light never goes off. Why?', code: 'if button 2 is pressed\n    light ON', options: ['Nothing in the program switches it off', 'The button is broken', 'The LED is too strong'], why: 'A pin keeps its state until the program changes it.' },
      { m: 2, q: 'What does the number in “tone 440” mean?', options: ['Vibrations in one second', 'How loud it is', 'How many seconds it plays'], why: '440 vibrations a second is the note A.' },
      { m: 3, q: 'During “wait 5 seconds” somebody taps the button for a moment. What does the board do?', options: ['It misses the tap', 'It stops waiting', 'It plays a sound'], why: 'While it waits, it looks at nothing else.' },
      { m: 3, q: 'Both buttons are pressed. Which lights are on?', code: 'if button 2 is pressed → red ON\nif button 3 is pressed → green ON', options: ['Both', 'Only red', 'Only green'], why: 'These are two separate questions, and both answers are yes.' },
      { m: 3, q: 'How many pins do 2 buttons, 2 LEDs and 1 buzzer need?', options: ['5', '3', '10'], why: 'One numbered pin for each part. They can share GND.' },
      { m: 3, q: 'Which parts are inputs?', options: ['Buttons and sensors', 'LEDs and buzzers', 'Resistors and wires'], why: 'Inputs tell the board something. Outputs do something.' },
    ],
    teach: {
      hook: 'In a quiz show two teams press at almost the same moment. How can a machine be a fair referee?',
      ideas: [['Input and output', 'Buttons and sensors tell the board something. Lights, sounds and motors show what it decided.'], ['The board looks very often', 'A short program runs thousands of rounds a second. That is why a press seems to work at once.']],
      high: ['🏎️', 'Decided by a thousandth', 'In car races the cars carry small radio senders, and a wire in the road notices them. Computers measure the time to a thousandth of a second or better.'],
      asks: [['Which parts of our alarm are inputs?', 'Only the button. The light and the buzzer are outputs.'], ['Why does the first press win?', 'The board waits for one second and does not look at the other button.']],
      mistakes: ['Forgetting to switch off the light or the sound.', 'Two LEDs share one resistor and one pin, so they cannot be controlled separately.'],
      home: 'Choose one machine at home. Make a table with its inputs and its outputs.',
    },
  },
  d: {
    title: 'Your first typed code',
    emoji: '⌨️',
    typed: true,
    missions: [
      {
        title: 'The sleeping laptop',
        pieces: [leds([['D13', 'white', 'sleep light']])],
        code: 'a short flash, then a long pause',
        how: 'In setup: pinMode(13, OUTPUT);  In loop: digitalWrite(13, HIGH);  delay(300);  digitalWrite(13, LOW);  delay(1500);',
        loop: blink('D13', 0.3, 1.5),
        tests: [['A short flash, a long pause', 'Press Start.', ['lit', '!lit+@lit']]],
        explore: ['Change 1500 to 500. Does the laptop still look asleep?', 'Write a note after a line: // like this.', 'Leave out one ; on purpose and read what the checker says.'],
        learn: [
          ['setup and loop', 'setup runs once, at the start. loop runs again and again. What must happen once goes into setup.', 'codeIntro'],
          ['Words the board knows', 'pinMode says what a pin is for. digitalWrite switches it. delay waits in milliseconds: 1000 are one second.', 'codeMs'],
        ],
        ask: ['How long does delay(1500) wait?', ['1.5 seconds', '15 seconds', '1500 seconds'], 0, '1000 milliseconds are one second.'],
      },
      {
        title: 'The board writes messages',
        pieces: [leds([['D13', 'green']])],
        code: 'write a line with every blink',
        how: 'In setup: Serial.begin(9600); and pinMode(13, OUTPUT);  In loop: Serial.println("Hello, I am awake");  then blink once with delays of 500.',
        loop: [print('Hello, I am awake'), ...blink('D13', 0.5)],
        tests: [['A line with every blink', 'Press Start and open the Serial Monitor.', ['serialHello', 'lit:green']]],
        explore: ['Write your own three messages.', 'Use Serial.print without ln. What is different?', 'Print how long the board has been awake: Serial.println(millis());'],
        learn: [
          ['A window into the board', 'Serial sends text through the cable to the computer. You can see what your program is doing.', 'codeSerial'],
          ['Text needs quotes', 'Words between " " are printed exactly as you write them. Without quotes the board looks for a box with that name.', 'serial'],
        ],
        ask: ['Where does Serial.begin(9600) belong?', ['In setup', 'In loop', 'At the very end'], 0, 'It opens the line, and that is needed only once.'],
      },
      {
        title: 'The battery that gets tired',
        pieces: [leds([['D13', 'red', 'toy robot']])],
        code: 'a variable makes every pause longer',
        how: 'At the very top: int pause = 100;  In loop: pin 13 HIGH, delay(100), LOW, delay(pause);  then pause = pause + 100;',
        sketch: `int pause = 100;

void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(100);
  digitalWrite(13, LOW);
  delay(pause);
  pause = pause + 100;
}
`,
        typed: ['int', 'delay'],
        needs: ['var'],
        tests: [['It blinks, slower and slower', 'Press Start and listen to your patience.', ['lit:red', '!lit+@lit']]],
        explore: ['Start with int pause = 1000; and take 50 away each time. What goes wrong in the end?', 'Print pause in the Serial Monitor.', 'A second variable for the time the light is on.'],
        learn: [
          ['A box with a name', 'int pause = 100; makes a box called pause and puts 100 into it. Wherever you write pause, the board looks into the box.', 'codeVariable'],
          ['pause = pause + 100', 'First the board works out the right side: the old value plus 100. Then it puts the result into the box.', 'variable'],
        ],
        ask: ['pause is 300. What is it after pause = pause + 100;?', ['400', '300', '100'], 0, 'The old value plus 100.'],
      },
    ],
    test: {
      title: '🎯 Show it: blink and report',
      pieces: [leds([['D12', 'yellow']])],
      code: 'type it: blink pin 12 and print a line each time',
      how: 'Use pinMode, Serial.begin, digitalWrite, delay and Serial.println.',
      loop: [print('Blink'), ...blink('D12', 0.5)],
      tests: [['It blinks', 'Press Start.', ['lit:yellow', '!lit+@lit']], ['It writes', 'Look at the Serial Monitor.', ['serialPrinted']]],
      ...SHOWN,
    },
    quiz: [
      { m: 1, q: 'How often does setup() run?', options: ['Once, at the start', 'Again and again', 'Only when you press a button'], why: 'loop() is the part that repeats.' },
      { m: 1, q: 'What is wrong in this line?', code: 'digitalWrite(13, HIGH)', options: ['The ; at the end is missing', 'HIGH must be small', '13 needs quotes'], why: 'Every instruction ends with a semicolon.' },
      { m: 1, q: 'How long is the light on?', code: 'digitalWrite(13, HIGH);\ndelay(250);\ndigitalWrite(13, LOW);\ndelay(1000);', options: ['A quarter of a second', '1 second', '250 seconds'], why: '250 milliseconds are 0.25 seconds.' },
      { m: 1, q: 'What does pinMode(13, OUTPUT); do?', options: ['It makes pin 13 ready to give power', 'It switches the light on', 'It reads pin 13'], why: 'Without it, the LED glows only weakly.' },
      { m: 1, q: 'The checker does not know this word. Why?', code: 'DigitalWrite(13, HIGH);', options: ['The first letter must be small', 'The number is too big', 'HIGH is wrong'], why: 'Capital and small letters matter: digitalWrite.' },
      { m: 2, q: 'What appears in the Serial Monitor?', code: 'Serial.println("count");', options: ['The word count', 'The number in the box count', 'Nothing'], why: 'Between quotes it is text.' },
      { m: 2, q: 'What is the difference between print and println?', options: ['println starts a new line afterwards', 'println prints in colour', 'There is none'], why: 'ln stands for line.' },
      { m: 2, q: 'Nothing appears in the Serial Monitor. What is probably missing?', options: ['Serial.begin(9600); in setup', 'A second LED', 'A delay'], why: 'The line to the computer must be opened first.' },
      { m: 3, q: 'Which number is printed?', code: 'int x = 5;\nx = x + 2;\nSerial.println(x);', options: ['7', '5', '2'], why: 'The box held 5, and 2 was added.' },
      { m: 3, q: 'What does int speed = 10; do?', options: ['It makes a box called speed with 10 in it', 'It waits 10 seconds', 'It switches pin 10 on'], why: 'int stands for a whole number.' },
      { m: 3, q: 'Why does this number never grow?', code: 'void loop() {\n  int n = 0;\n  n = n + 1;\n  Serial.println(n);\n}', options: ['Every round starts again with a new box and 0', 'The + is wrong', 'println cannot show numbers'], why: 'The line int n = 0; belongs above setup.' },
      { m: 3, q: 'What is in the box after three rounds?', code: 'int n = 0;      // at the top\n\nn = n + 10;     // in loop', options: ['30', '10', '3'], why: '0, then 10, 20, 30.' },
    ],
    teach: {
      hook: 'Write down, word for word, how to switch on this room’s light. Would a robot understand you? Which words would it need to know?',
      ideas: [['Blocks and text say the same', 'Each block has a typed line. Typing is faster once you know the words, and it can do more.'], ['The checker is your friend', 'A red message is not a bad mark. It tells you where to look.']],
      high: ['🚀', 'The smallest mistake', 'In 1962 the space probe Mariner 1 had to be destroyed soon after its start. One of the reasons was a tiny sign missing in its instructions.'],
      asks: [['What goes into setup, and what into loop?', 'Setup: what is needed once. Loop: what repeats.'], ['What is a variable?', 'A box with a name that holds a value. The value can change.']],
      mistakes: ['A missing ; or a capital letter in the wrong place.', 'int n = 0; stands inside loop, so it starts at 0 in every round.'],
      home: 'Write a program on paper that blinks SOS. Swap with a friend and play the board: do exactly what is written.',
    },
  },
  e: {
    title: 'Decide, measure and move',
    emoji: '🤔',
    typed: true,
    missions: [
      {
        title: 'Phone screen, day and night',
        pieces: [lightSensor('A0'), leds([['D13', 'white', 'bright screen'], ['D12', 'blue', 'night mode']])],
        code: 'dark room: blue, bright room: white',
        how: 'int light = analogRead(A0);  if (light < 300) { pin 12 HIGH, pin 13 LOW } else { pin 12 LOW, pin 13 HIGH }',
        needs: ['var'],
        loop: [set('light', read('A0')), when(lt('light', 300), [on('D12'), off('D13')], [off('D12'), on('D13')])],
        play: [{ light: 0.9 }, { light: 0.05 }, { light: 0.9 }],
        tests: [['Bright: white', 'Press Start with a bright room.', ['bright+litOnly:white']], ['Dark: blue', 'Move the sun slider to dark.', ['dark+litOnly:blue']]],
        explore: ['Print light in the Serial Monitor and choose a better limit.', 'A third level in between, with else if.', 'Why does the screen flicker when the light is close to 300?'],
        learn: [
          ['if in typed code', 'if (light < 300) { … } else { … }. The question stands in round brackets, the answers in curly ones.', 'codeIf'],
          ['From light to a number', 'analogRead turns the voltage on A0 into a number from 0 to 1023.', 'sensorNumber'],
        ],
        ask: ['light is 300. Which part runs in if (light < 300)?', ['The else part', 'The if part', 'Both'], 0, '300 is not smaller than 300.'],
      },
      {
        title: 'Too hot for the laptop',
        pieces: [sensor('temp', 'A0'), leds([['D13', 'red', 'fan on']])],
        code: 'above 30 degrees the fan light goes on',
        how: 'float t = (analogRead(A0) * 5 / 1023.0 - 0.5) * 100;  if (t > 30) pin 13 HIGH, else LOW.',
        needs: ['var'],
        loop: [set('t', temp()), when(gt('t', 30), [on('D13')], [off('D13')])],
        play: [{ room: { temp: 22 } }, { room: { temp: 38 } }, { room: { temp: 22 } }],
        tests: [['Cool: off', 'Press Start at room temperature.', ['cool+!lit']], ['Hot: on', 'Make it hot.', ['hot+lit:red']]],
        explore: ['Print t every second.', 'Switch on at 30 and off again only below 27. Why is that calmer?', 'Add a beep above 40 degrees.'],
        learn: [
          ['A formula in the program', 'The sensor gives 0.5 volts at 0 °C and 0.01 volts more for each degree. The line turns the voltage into degrees.', 'sensorNumber'],
          ['float keeps the decimals', 'An int holds whole numbers only. A float can hold 22.7.', 'codeTypes'],
        ],
        ask: ['t is 30.4. Is t > 30 true?', ['Yes', 'No', 'Only with int'], 0, '30.4 is a little more than 30.'],
      },
      {
        title: 'The door opens for you',
        pieces: [sensor('pir', 'D7'), servo('D9', 'the door')],
        code: 'somebody moves: door open, nobody: closed',
        how: 'if (digitalRead(7) == HIGH) door.write(90), else door.write(0). The lines for the servo are already there: look at its name.',
        loop: [when(high('D7'), [turn('D9', 90)], [turn('D9', 0)])],
        play: [{ room: { motion: false }, secs: 1 }, { room: { motion: true }, secs: 2.5 }, { room: { motion: false }, secs: 2.5 }],
        tests: [['The door opens', 'Press Start and let somebody walk by.', ['motion+servo:90']], ['The door closes', 'Nobody moves any more.', ['!motion+servo:0+@servo:90']]],
        explore: ['Keep the door open for 3 seconds.', 'A green light while the door is open.', 'Count the visitors with a variable.'],
        learn: [
          ['digitalRead has two answers', 'HIGH or LOW. This motion sensor says HIGH when it notices somebody.', 'codeListen'],
          ['= and ==', 'One = puts a value into a box. Two == ask: are they equal?', 'codeCompare'],
        ],
        ask: ['Which line asks a question?', ['if (digitalRead(7) == HIGH)', 'int x = 7;', 'digitalWrite(7, HIGH);'], 0, 'Two equal signs compare.'],
      },
    ],
    test: {
      title: '🎯 Show it: light in the hall',
      pieces: [sensor('pir', 'D7'), leds([['D13', 'white', 'hall light']])],
      code: 'type it: motion → light on, no motion → light off',
      how: 'Use digitalRead, if and else.',
      loop: [when(high('D7'), [on('D13')], [off('D13')])],
      play: [{ room: { motion: false } }, { room: { motion: true } }, { room: { motion: false } }],
      tests: [['Motion: on', 'Press Start and let somebody walk by.', ['motion+lit']], ['Nobody: off', 'Nobody moves any more.', ['!motion+!lit+@lit']]],
      ...SHOWN,
    },
    quiz: [
      { m: 1, q: 'light is 800. Which pin is HIGH?', code: 'if (light < 300) {\n  digitalWrite(12, HIGH);\n} else {\n  digitalWrite(13, HIGH);\n}', options: ['Pin 13', 'Pin 12', 'Both'], why: '800 < 300 is false, so the else part runs.' },
      { m: 1, q: 'Which numbers can analogRead give?', options: ['0 to 1023', '0 to 5', 'Only HIGH and LOW'], why: 'It splits 0 to 5 volts into 1024 steps.' },
      { m: 1, q: 'Where is the mistake?', code: 'if (light < 300) ; {\n  digitalWrite(13, HIGH);\n}', options: ['The ; after the brackets', 'The { is wrong', 'HIGH must be ON'], why: 'The ; ends the if at once, so the light always goes on.' },
      { m: 1, q: 'Which pin can measure brightness with a light sensor?', options: ['A0', '13', 'GND'], why: 'Only the A pins can measure how much.' },
      { m: 2, q: 'When does the alarm ring?', code: 'if (t > 30) {\n  tone(8, 1000);\n} else {\n  noTone(8);\n}', options: ['Above 30 degrees', 'Below 30 degrees', 'Exactly at 30 degrees'], why: '> means greater than.' },
      { m: 2, q: 'Which type keeps 22.7?', options: ['float', 'int', 'bool'], why: 'An int would cut it down to 22.' },
      { m: 2, q: 't is 25. What does the program do?', code: 'if (t > 35) {\n  Serial.println("hot");\n} else if (t > 20) {\n  Serial.println("nice");\n} else {\n  Serial.println("cold");\n}', options: ['It prints nice', 'It prints hot', 'It prints cold'], why: '25 is not above 35, but it is above 20.' },
      { m: 2, q: 'The fan goes on and off all the time near 30 degrees. What helps?', options: ['Switch on at 30, off only at 27', 'A brighter LED', 'A shorter wire'], why: 'Two limits leave some room in between.' },
      { m: 3, q: 'What is the difference between = and ==?', options: ['= stores a value, == compares', '= compares, == stores', 'There is none'], why: 'One sign puts, two signs ask.' },
      { m: 3, q: 'Where is the mistake?', code: 'if (digitalRead(7) = HIGH) {\n  door.write(90);\n}', options: ['It needs ==', 'The 90 is too big', 'digitalRead needs a capital D'], why: 'A question needs two equal signs.' },
      { m: 3, q: 'What does door.write(90); do?', options: ['It turns the servo to 90 degrees', 'It writes 90 on the screen', 'It waits 90 milliseconds'], why: 'For a servo the number is an angle.' },
      { m: 3, q: 'Which answers can digitalRead give?', options: ['HIGH or LOW', '0 to 1023', '0 to 180'], why: 'Digital means two states.' },
    ],
    teach: {
      hook: 'Your phone turns its screen darker at night without asking you. Which question does it ask, and where does it get the answer?',
      ideas: [['Two kinds of questions', 'digitalRead answers yes or no. analogRead answers how much.'], ['A limit is a decision', 'Somebody chose 30 degrees. For a laptop it means something else than for a fridge.']],
      high: ['🌡️', 'Computers that cool themselves', 'A big computer centre has thousands of temperature sensors. Programs like yours decide where to send the cold air, and that saves a lot of electricity.'],
      asks: [['When do you use analogRead, and when digitalRead?', 'analogRead for how much, digitalRead for yes or no.'], ['What does if (x = 5) do wrong?', 'It puts 5 into x in place of asking.']],
      mistakes: ['= in place of ==.', 'A ; right after the round brackets of if.'],
      home: 'Write three if-else sentences about your day. Then write them with the signs <, > and ==.',
    },
  },
  f: {
    title: 'Loops, knobs and the screen',
    emoji: '🔁',
    typed: true,
    missions: [
      {
        title: 'The loading bar',
        pieces: [leds([['D10', 'green'], ['D11', 'green'], ['D12', 'yellow'], ['D13', 'red']])],
        code: 'one for loop fills the bar',
        how: 'In setup: a for loop with pinMode. In loop: for (int p = 10; p <= 13; p++) { digitalWrite(p, HIGH); delay(250); }  Then a second for loop that switches all off, and delay(500).',
        sketch: `void setup() {
  for (int p = 10; p <= 13; p++) {
    pinMode(p, OUTPUT);
  }
}

void loop() {
  for (int p = 10; p <= 13; p++) {
    digitalWrite(p, HIGH);
    delay(250);
  }
  for (int p = 10; p <= 13; p++) {
    digitalWrite(p, LOW);
  }
  delay(500);
}
`,
        typed: ['for', 'digitalWrite'],
        tests: [['The bar fills up', 'Press Start.', ['litCount:1', 'litCount:2', 'litCount:4']], ['Empty again', 'Wait for the second loop.', ['!lit+@litCount:4']]],
        explore: ['Let it empty one light at a time.', 'Only one light at a time that runs along.', 'Let the last step take much longer, like real loading bars do.'],
        learn: [
          ['Start, as long as, step', 'for (int p = 10; p <= 13; p++): start with 10, go on as long as p is at most 13, and add 1 after each round.', 'codeFor'],
          ['The counter is useful inside', 'p is 10, 11, 12, 13. digitalWrite(p, HIGH) means another pin in every round.', 'codeFor'],
        ],
        ask: ['How many rounds does for (int i = 0; i < 4; i++) make?', ['4', '3', '5'], 0, 'i is 0, 1, 2, 3.'],
      },
      {
        title: 'A dimmer for the desk lamp',
        pieces: [knob('A0', 'brightness'), leds([['D9', 'yellow', 'lamp']])],
        code: 'the knob sets the brightness, with map',
        how: 'int k = analogRead(A0);  int b = map(k, 0, 1023, 0, 255);  analogWrite(9, b);',
        sketch: `void setup() {
  pinMode(9, OUTPUT);
}

void loop() {
  int k = analogRead(A0);
  int b = map(k, 0, 1023, 0, 255);
  analogWrite(9, b);
}
`,
        typed: ['analogRead', 'map', 'analogWrite'],
        play: [{ knob: 0.2 }, { knob: 1 }, { knob: 0 }],
        watch: { soft: (s) => runs(s, 'veryDim') && !atEnd(s), full: (s) => runs(s, 'glowing') && atEnd(s) },
        tests: [['A little: soft light', 'Press Start and turn the knob low, but not to zero.', ['soft']], ['Far: full light', 'Turn it all the way up.', ['full']]],
        explore: ['Turn it round: map(k, 0, 1023, 255, 0).', 'Never fully dark: map(k, 0, 1023, 20, 255).', 'Print k and b beside each other.'],
        learn: [
          ['map changes the scale', 'The knob speaks in 0 to 1023, the lamp understands 0 to 255. map translates from one scale to the other.', 'knobTurn'],
          ['Bright and dark very fast', 'analogWrite switches the pin on and off hundreds of times a second. The longer the ON part, the brighter it looks.', 'pwmSlider'],
        ],
        ask: ['The knob is in the middle. What does map give, about?', ['127', '512', '255'], 0, 'The middle of 0 to 255.'],
      },
      {
        title: 'Show me the number',
        pieces: [knob('A0', 'volume'), screen],
        code: 'the screen shows the value of the knob',
        how: 'int level = analogRead(A0);  lcd.setCursor(0, 0);  lcd.print("Volume");  lcd.setCursor(0, 1);  lcd.print(level);  lcd.print("    ");  delay(200);',
        needs: ['lcd'],
        loop: [set('level', read('A0')), lcd(1, 'Volume'), lcd(2, 'Level', 'level'), wait(0.2)],
        play: [{ knob: 0 }, { knob: 1 }],
        watch: { low: (s) => word(s, 'volume') && atEnd(s) && shown(s).some((x) => x <= 5), full: (s) => word(s, 'volume') && atEnd(s) && shown(s).some((x) => x >= 1018 && x <= 1023) },
        tests: [['Turned down: 0', 'Press Start and turn the knob to one end.', ['low']], ['Turned up: about 1023', 'Turn it to the other end.', ['full']]],
        explore: ['Show 0 to 100 in place of 0 to 1023.', 'Write “LOUD!” above 800.', 'Draw a bar with # signs and a for loop.'],
        learn: [
          ['Two lines, sixteen boxes', 'setCursor(0, 1) means: first box, second line. Counting starts at 0.', 'lcd'],
          ['Wipe the old number', 'After 1023 comes 7? Then “7023” stays on the screen. The spaces behind the number wipe the old signs away.', 'lcd'],
        ],
        ask: ['Where does lcd.setCursor(0, 1) put the next sign?', ['At the start of the second line', 'At the start of the first line', 'In the middle'], 0, 'First the box, then the line, and both count from 0.'],
      },
    ],
    test: {
      title: '🎯 Show it: the knob turns the servo',
      pieces: [knob('A0', 'steering wheel'), servo('D9', 'the wheels')],
      code: 'type it: use map to turn the servo from 0 to 180',
      how: 'Use analogRead, map and arm.write.',
      start: `#include <Servo.h>
Servo arm;

void setup() {
  arm.attach(9);
}

void loop() {

}
`,
      sketch: `#include <Servo.h>
Servo arm;

void setup() {
  arm.attach(9);
}

void loop() {
  int k = analogRead(A0);
  arm.write(map(k, 0, 1023, 0, 180));
  delay(20);
}
`,
      typed: ['analogRead', 'map', 'Servo.write'],
      play: [{ knob: 0, secs: 2.5 }, { knob: 1, secs: 2.5 }],
      watch: { left: (s) => runs(s) && atEnd(s) && angle(s) >= 0 && angle(s) <= 20, right: (s) => runs(s) && atEnd(s) && angle(s) >= 160 },
      tests: [['Knob at one end: 0°', 'Press Start and turn the knob down.', ['left']], ['Knob at the other end: 180°', 'Turn it all the way up.', ['right']]],
      ...SHOWN,
    },
    quiz: [
      { m: 1, q: 'Which numbers are printed?', code: 'for (int i = 0; i < 3; i++) {\n  Serial.println(i);\n}', options: ['0, 1, 2', '1, 2, 3', '0, 1, 2, 3'], why: 'It starts at 0 and stops before 3.' },
      { m: 1, q: 'Which pins go HIGH?', code: 'for (int p = 5; p <= 8; p++) {\n  digitalWrite(p, HIGH);\n}', options: ['5, 6, 7 and 8', '5 and 8', '5, 6 and 7'], why: '<= 8 includes the 8.' },
      { m: 1, q: 'This loop never ends. Why?', code: 'for (int i = 5; i > 0; i++) {\n  …\n}', options: ['i grows, so it stays above 0', 'The 5 is too small', 'The { is missing'], why: 'To count down it needs i--.' },
      { m: 1, q: 'You want 10 blinks. What do you change?', code: 'for (int i = 0; i < 3; i++)', options: ['i < 3 becomes i < 10', 'int becomes 10', 'i++ becomes i + 10'], why: 'The middle part says how long to go on.' },
      { m: 2, q: 'What does map(512, 0, 1023, 0, 100) give, about?', options: ['50', '512', '100'], why: 'The middle of one scale becomes the middle of the other.' },
      { m: 2, q: 'Which line gives half brightness?', options: ['analogWrite(9, 127);', 'analogWrite(9, 1);', 'digitalWrite(9, 127);'], why: 'The scale of analogWrite goes from 0 to 255.' },
      { m: 2, q: 'The lamp gets darker when you turn the knob up. Where is the reason?', code: 'b = map(k, 0, 1023, 255, 0);', options: ['255 and 0 are the wrong way round', '1023 is wrong', 'k is wrong'], why: 'A big k gives a small b.' },
      { m: 2, q: 'The middle leg of the knob goes to …', options: ['A0', 'GND', '5V'], why: 'The outer legs get 5V and GND. The middle one gives the voltage in between.' },
      { m: 3, q: 'Where does the text appear?', code: 'lcd.setCursor(0, 1);\nlcd.print("Hi");', options: ['At the start of the second line', 'At the start of the first line', 'At the end of the first line'], why: 'Lines are counted from 0, so 1 is the second.' },
      { m: 3, q: 'The screen showed 100 and now shows 990, but the value is 99. Why?', options: ['An old 0 was not wiped away', 'The sensor is broken', '99 is too small to show'], why: 'Print some spaces after the number.' },
      { m: 3, q: 'How many signs fit on one line of our screen?', options: ['16', '10', '100'], why: 'Two lines with 16 boxes each.' },
      { m: 3, q: 'What does the screen show? x is 7.', code: 'lcd.print("x = ");\nlcd.print(x);', options: ['x = 7', 'x = x', '7 = x'], why: 'Text in quotes stays as it is. Without quotes the value is shown.' },
    ],
    teach: {
      hook: 'A volume knob has no numbers, but the TV shows 0 to 100. Who translates?',
      ideas: [['Change one number, not forty lines', 'With a for loop, four lights or a hundred need the same amount of code.'], ['Scales everywhere', 'Marks and percent, Celsius and Fahrenheit, knob and brightness: map moves a value from one scale to another.']],
      high: ['🏟️', 'A screen is a loop in a loop', 'The big screen of a stadium has millions of LEDs. Nobody writes a line for each of them: loops go through every row and every column, many times a second.'],
      asks: [['What are the three parts of a for loop?', 'Start, as long as, step.'], ['Why do we need map for the lamp?', 'The knob gives up to 1023, but analogWrite goes only up to 255.']],
      mistakes: ['<= in place of <: one round too many.', 'Old signs stay on the screen because nobody wipes them.'],
      home: 'Find three scales at home (cooker, fan, radio …). Write a map line for each that turns it into 0 to 100.',
    },
  },
  g: {
    title: 'Functions, time and motors',
    emoji: '🧩',
    typed: true,
    missions: [
      {
        title: 'Your own command',
        pieces: [leds([['D13', 'blue', 'message']])],
        code: 'write void flash(int times) and use it twice',
        how: 'Under loop: void flash(int times) { for (int i = 0; i < times; i++) { HIGH, delay(150), LOW, delay(150) } }  In loop: flash(2); delay(800); flash(4); delay(1500);',
        sketch: `void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  flash(2);
  delay(800);
  flash(4);
  delay(1500);
}

void flash(int times) {
  for (int i = 0; i < times; i++) {
    digitalWrite(13, HIGH);
    delay(150);
    digitalWrite(13, LOW);
    delay(150);
  }
}
`,
        typed: ['function', 'for', 'digitalWrite'],
        tests: [['It flashes and rests', 'Press Start: two, a pause, four.', ['lit:blue', '!lit+@lit']]],
        explore: ['Tell your age with flashes: first the tens, then the ones.', 'A second value for the speed: flash(int times, int ms).', 'A function that plays a short jingle.'],
        learn: [
          ['Write once, use often', 'A function is a recipe with a name. flash(2) and flash(4) use the same recipe.', 'codeAnatomy'],
          ['The value in the brackets', 'times is a box that gets its value when you call the function.', 'codeVariable'],
        ],
        ask: ['What happens if you write the function but never call it?', ['Nothing', 'It runs once', 'An error'], 0, 'A recipe in a book does not cook by itself.'],
      },
      {
        title: 'Two jobs at the same time',
        pieces: [leds([['D13', 'red', 'heartbeat'], ['D12', 'green', 'answer']]), buttons([['D2', 'call']])],
        code: 'red blinks with millis, green answers the button at once',
        how: 'At the top: unsigned long last = 0; int red = 0;  In loop: if (millis() - last >= 500) { last = millis(); red = 1 - red; digitalWrite(13, red); }  Below it: if (digitalRead(2) == LOW) pin 12 HIGH, else LOW. No delay!',
        sketch: `unsigned long last = 0;
int red = 0;

void setup() {
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
  pinMode(2, INPUT_PULLUP);
}

void loop() {
  if (millis() - last >= 500) {
    last = millis();
    red = 1 - red;
    digitalWrite(13, red);
  }
  if (digitalRead(2) == LOW) {
    digitalWrite(12, HIGH);
  } else {
    digitalWrite(12, LOW);
  }
}
`,
        typed: ['millis', 'if', 'digitalRead'],
        play: [{ secs: 1.5 }, { press: 'D2', secs: 2 }, { press: null, secs: 1 }],
        tests: [['Red keeps blinking while green is on', 'Press Start and hold the button for 2 seconds.', ['press:D2+lit:green+lit:red', 'press:D2+lit:green+!lit:red']], ['Let go: green is off', 'Let go.', ['!press:D2+!lit:green+@lit:green']]],
        explore: ['Put a delay(2000) into loop. What happens to the button?', 'A third light with its own time.', 'Show the seconds since the start in the Serial Monitor.'],
        learn: [
          ['delay is sleep', 'During delay the board sees nothing. With millis it only looks at the clock and goes on working.', 'codeDelay'],
          ['Is it time yet?', 'millis() - last is the time since the last change. When it reaches 500, it is time again.', 'loopFlow'],
        ],
        ask: ['last is 3000 and millis() is 3200. What does millis() - last >= 500 say?', ['No', 'Yes', '500'], 0, 'Only 200 milliseconds have passed.'],
      },
      {
        title: 'A fan at the push of a button',
        pieces: [motor('D5', 'fan'), buttons([['D2', 'on']])],
        code: 'a function sets the speed of the motor',
        how: 'void fan(int speed) { analogWrite(5, speed); }  In loop: if (digitalRead(2) == LOW) fan(200); else fan(0);',
        sketch: `void setup() {
  pinMode(5, OUTPUT);
  pinMode(2, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(2) == LOW) {
    fan(200);
  } else {
    fan(0);
  }
}

void fan(int speed) {
  analogWrite(5, speed);
}
`,
        typed: ['function', 'analogWrite', 'digitalRead'],
        play: press('D2', 1.5),
        tests: [['Pressed: the fan turns', 'Press Start and hold the button.', ['press:D2+spin']], ['Let go: it stops', 'Let go.', ['!press:D2+!spin+@spin']]],
        explore: ['Three speeds: 100, 170, 255.', 'Start softly: a for loop from 0 to 255.', 'Let the fan run on for 3 seconds, with millis.'],
        learn: [
          ['The pin is too weak', 'A pin gives about 20 milliamps. A motor needs much more. So the pin only tells the transistor what to do, and the battery drives the motor.', 'transistor'],
          ['Speed with analogWrite', 'On and off very quickly: the longer the ON part, the faster the motor turns.', 'motor'],
        ],
        ask: ['Why does the motor have its own battery?', ['The pin cannot give enough current', 'It looks better', 'The Arduino needs no power'], 0, 'The pin controls, the battery does the work.'],
      },
    ],
    test: {
      title: '🎯 Show it: your own function',
      pieces: [buttons([['D2', 'signal']]), leds([['D13', 'green']])],
      code: 'type it: a press calls your own function, which blinks 3 times',
      how: 'Write a function with void, and call it when the button is pressed.',
      sketch: `void setup() {
  pinMode(13, OUTPUT);
  pinMode(2, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(2) == LOW) {
    signal(3);
  }
}

void signal(int times) {
  for (int i = 0; i < times; i++) {
    digitalWrite(13, HIGH);
    delay(150);
    digitalWrite(13, LOW);
    delay(150);
  }
}
`,
      typed: ['function', 'if', 'digitalRead'],
      play: [{ secs: 1 }, { press: 'D2', secs: 1 }, { press: null, secs: 2 }],
      tests: [['A press makes it blink', 'Press Start, then press the button.', ['press:D2+lit:green']], ['Then it is dark again', 'Let go and wait.', ['!press:D2+!lit+@lit']]],
      ...SHOWN,
    },
    quiz: [
      { m: 1, q: 'How often does the light blink in one round of loop?', code: 'void loop() {\n  blink(2);\n  blink(3);\n  delay(5000);\n}', options: ['5 times', '2 times', '3 times'], why: 'Two blinks, then three.' },
      { m: 1, q: 'Where do you write your own function?', options: ['Outside of setup and loop', 'Inside loop', 'Inside setup'], why: 'It stands beside them, not inside them.' },
      { m: 1, q: 'What does void in front of a function mean?', options: ['It gives no answer back', 'It is switched off', 'It runs only once'], why: 'A function with int in front gives a whole number back.' },
      { m: 1, q: 'What does this print?', code: 'int twice(int x) {\n  return x * 2;\n}\n\nSerial.println(twice(4));', options: ['8', '4', '42'], why: '4 goes into x, and 4 × 2 comes back.' },
      { m: 2, q: 'What does millis() give?', options: ['The milliseconds since the start', 'The time of day', 'The length of a delay'], why: 'It is a stopwatch that never stops.' },
      { m: 2, q: 'Why is the button slow to react here?', code: 'void loop() {\n  if (digitalRead(2) == LOW) tone(8, 900);\n  delay(3000);\n}', options: ['During delay the board does not look', 'The note is too high', 'Pin 2 is too slow'], why: 'It looks at the button only once every 3 seconds.' },
      { m: 2, q: 'Which line belongs in the place of ???', code: 'if (millis() - last >= 1000) {\n  ???\n  Serial.println("tick");\n}', options: ['last = millis();', 'last = 0;', 'delay(1000);'], why: 'Remember the new time, or it ticks without a break.' },
      { m: 2, q: 'last is 4000, millis() is 5200. How much time has passed?', options: ['1200 ms', '5200 ms', '9200 ms'], why: '5200 − 4000.' },
      { m: 3, q: 'Why must a motor not hang directly on a pin?', options: ['It needs more current than the pin can give', 'It turns in the wrong direction', 'It is too loud'], why: 'The pin could be damaged. A transistor helps.' },
      { m: 3, q: 'What does the transistor do?', options: ['A small current switches a big one', 'It stores electricity', 'It makes light'], why: 'It is a switch without moving parts.' },
      { m: 3, q: 'Which line turns the motor at about half speed?', options: ['analogWrite(5, 127);', 'digitalWrite(5, 50);', 'analogWrite(5, 1023);'], why: 'The scale goes from 0 to 255.' },
      { m: 3, q: 'The motor has its own battery. What must be joined, so that the pin can control it?', options: ['The − of the battery and GND', 'The + of the battery and pin 5', 'Nothing'], why: 'Both loops need the same minus side.' },
    ],
    teach: {
      hook: 'A cook stirs the soup, watches the rice and answers the phone. How does a cook do three jobs with two hands? And how can a board do it with one processor?',
      ideas: [['Names for actions', 'flash(3) says what you want. How it is done stands somewhere else. So big programs stay readable.'], ['Look at the clock, do not sleep', 'A board that never waits can do many small jobs in turn, so fast that it seems to be at the same time.']],
      high: ['🚗', 'A hundred motors in one car', 'A modern car has dozens of electric motors: for windows, mirrors, seats and pumps. Small computers control them through transistors, just like your fan.'],
      asks: [['What is the difference between writing and calling a function?', 'Writing is the recipe, calling is the cooking.'], ['What is wrong with delay in a machine with a stop button?', 'It may not notice the stop button in time.']],
      mistakes: ['The function stands inside loop.', 'last = millis(); is forgotten.', 'The battery − and GND are not joined.'],
      home: 'Describe your morning as a main program with four functions. Which of them could run at the same time?',
    },
  },
}

// which weeks each class gets (Class 6 begins from zero)
export const QUICK_OF: Record<number, string[]> = { 6: [], 7: ['a', 'b'], 8: ['c', 'd', 'e'], 9: ['c', 'd', 'e', 'f'], 10: ['c', 'd', 'e', 'f', 'g'] }
