import { add, book, buttons, buzzer, choose, dark, eq, ever, gt, held, knob, lcd, leds, lightSensor, litNow, lt, motor, near, now, nowIs, off, on, pressed, print, pwm, quiet, quiz, read, repeat, rgb, runs, screen, seconds, sensor, set, shown, shows, temp, wait, when, word } from './kit'
import type { BookMission, Piece } from './kit'

// ======================================================================
// 📖 Class 7, NCERT Curiosity: the missions of its chapters (our own words and ideas).
// ======================================================================

// two bits of metal that touch (the button), a bell and a light on one battery
const contactBell: Piece = {
  parts: ['battery', 'button', 'buzzer', 'led', 'resistor'],
  plan: {
    roles: { bat: { type: 'battery' }, btn: { type: 'button' }, bz: { type: 'buzzer' }, led: { type: 'led' }, r: { type: 'resistor' } },
    nets: [['bat.pos', 'btn.a'], ['btn.b', 'bz.pos', 'r.a'], ['r.b', 'led.anode'], ['bz.neg', 'led.cathode', 'bat.neg']],
  },
  label: 'Wire battery → button → buzzer and light → battery',
  hint: 'Battery + → button. From the other side of the button: one wire to the buzzer +, one wire to a resistor and the LED’s long leg. Buzzer − and the LED’s short leg → battery −.',
  ok: (s) => s.bellReady,
}

const MOON = ['New moon', 'Crescent', 'Half moon', 'Gibbous', 'Full moon'] // lit: 0, 1, 2, 3, 4 lamps
const MOON_PINS = ['D13', 'D12', 'D11', 'D8']
const FOOD = ['Mouth', 'Food pipe', 'Stomach', 'Small gut', 'Large gut']
const FOOD_PINS = ['D13', 'D12', 'D11', 'D8', 'D7']
const FOOD_COLORS = ['red', 'yellow', 'green', 'blue', 'white'] as const

export const CLASS_7: BookMission[] = [
  // ---------- 1. The Ever-Evolving World of Science ----------
  book(7, {
    id: 'b7-mystery',
    title: 'Mystery circuit',
    pieces: [sensor('probes', 'A0'), screen],
    materials: [0, 13, 14, 15],
    words: { probes: { title: '📦 Touch the two dots of a closed box' } },
    code: 'a big number = wire, a middle one = resistor, zero = gap',
    how: 'If A0 is more than 900, show "Wire inside". Else, if A0 is more than 100, show "Resistor inside". Else show "Nothing inside".',
    needs: ['lcd', 'if', 'v:analog'],
    loop: [
      when(gt(read('A0'), 900), [lcd(1, 'Wire inside')], [when(gt(read('A0'), 100), [lcd(1, 'Resistor inside')], [lcd(1, 'Nothing inside')])]),
      lcd(2, 'Number', read('A0')),
      wait(0.2),
    ],
    watch: {
      boxGap: (s) => now(s, 'material:13') && word(s, 'nothing'),
      boxWire: (s) => now(s, 'material:14') && word(s, 'wire'),
      boxResistor: (s) => now(s, 'material:15') && word(s, 'resistor'),
    },
    tests: [['Find out what is inside boxes A, B and C', 'Press Start and touch each box with the probes. Does the screen name what is inside all three?', ['boxGap', 'boxWire', 'boxResistor']]],
    explore: ['Guess before you test, then write down guess and result like a scientist.', 'Change 900 to 400. Which box gets the wrong name now?', 'Add a green LED that lights only for a wire.'],
    learn: [
      ['Finding out without looking', 'Scientists often study things they cannot open: the inside of the Earth, or a tiny atom. They test from the outside, and the results tell them what must be inside.', 'sensorNumber'],
      ['A good test', 'You did the same test on every box. Electricity passed easily, a little, or not at all. That was enough to tell the boxes apart.', 'resistor'],
    ],
    ask: ['Box C let only some electricity through. What is the best idea?', ['It has a resistor inside', 'It is empty', 'It has a battery inside'], 0, 'A gap gives 0 and a wire gives the biggest number. Something in between slows the current: a resistor.'],
    play: [{ room: { material: 13 } }, { room: { material: 14 } }, { room: { material: 15 } }],
  }),
  book(7, {
    id: 'b7-notebook',
    title: 'Science data notebook',
    pieces: [sensor('temp', 'A0'), screen],
    code: 'every second: count, show and print the temperature',
    how: 'Change a variable "count" by 1. Show "Reading" with count on line 1 and "Temp C" with the temperature on line 2. Print the temperature too. Then wait 1 second.',
    needs: ['lcd', 'print', 'var', 'wait', 'v:temp'],
    loop: [add('count', 1), lcd(1, 'Reading', 'count'), lcd(2, 'Temp C', temp()), print('Temp', temp()), wait(1)],
    watch: {
      five: (s) => shows(s, 5) && now(s, 'serialPrinted'),
      noteHot: (s) => nowIs(s, 'temp') >= 30 && near(s, nowIs(s, 'temp')),
      noteCool: (s) => nowIs(s, 'temp') <= 25 && near(s, nowIs(s, 'temp')),
    },
    tests: [
      ['Let it write down 5 readings', 'Press Start and wait. The board counts each reading and prints it in the Serial Monitor.', ['five']],
      ['It writes a cool and a hot value', 'Move the temperature slider below 25 °C, wait, then above 30 °C and wait again.', ['noteCool', 'noteHot']],
    ],
    explore: ['Wait 5 seconds between readings. When is that better?', 'Remember the hottest reading in a variable and show it.', 'Write the readings on paper and draw a graph.'],
    learn: [
      ['Writing it down', 'A result you do not write down is soon forgotten. Scientists note every measurement with its number or time, so that others can check it.', 'serial'],
      ['Machines that never get tired', 'This is called data logging. Weather stations do it day and night, also when everybody is asleep.', 'sensorNumber'],
    ],
    ask: ['Why does the program count the readings?', ['So we know the order they were taken in', 'To make the sensor warmer', 'Because the screen needs two lines'], 0, 'A number (or the time) for each reading shows the order, so you can draw a graph later.'],
    play: [{ room: { temp: 20 }, secs: 3 }, { room: { temp: 35 }, secs: 4 }],
  }),

  // ---------- 2. Exploring Substances: Acidic, Basic, and Neutral ----------
  book(7, {
    id: 'b7-indicator',
    title: 'Indicator colour lamp',
    pieces: [knob('A0', 'acid or base'), rgb()],
    code: 'small number = red, big = blue, middle = purple',
    how: 'If A0 is less than 400 → red ON, blue OFF. Else, if A0 is more than 600 → blue ON, red OFF. Else → red and blue ON together (purple).',
    needs: ['if', 'v:analog'],
    loop: [off('D10'), when(lt(read('A0'), 400), [on('D9'), off('D11')], [when(gt(read('A0'), 600), [off('D9'), on('D11')], [on('D9'), on('D11')])])],
    watch: {
      acid: (s) => runs(s, 'rgb:100') && ever(s, 'knobMoved'),
      neutral: (s) => runs(s, 'rgb:101'),
      base: (s) => runs(s, 'rgb:001') && ever(s, 'knobMoved'),
      knobMoved: (s) => new Set(s.flags.filter((f) => f.startsWith('knobNow:'))).size >= 2,
    },
    tests: [['Acid: red. Neutral: purple. Base: blue', 'Press Start and turn the knob slowly from one end to the other.', ['acid', 'neutral', 'base']]],
    explore: ['Make the lamp green for neutral, like a universal indicator.', 'Show the words Acid, Neutral and Base on a screen.', 'Add a buzzer that beeps when it is neutral.'],
    learn: [
      ['Colours that tell', 'Litmus is an indicator: acids turn blue litmus red, and bases turn red litmus blue. A neutral thing, like pure water, changes neither of them.', 'pwm'],
      ['This lamp is a model', 'The knob stands in for the liquid: one end is an acid, the other end a base. Our lamp does not test a real liquid. It only shows how an indicator answers with a colour.', 'sensorNumber'],
    ],
    ask: ['Blue litmus turns red. What did you test?', ['An acid', 'A base', 'Pure water'], 0, 'Acids, like lemon juice, turn blue litmus red.'],
    play: [{ knob: 0.1 }, { knob: 0.5 }, { knob: 0.9 }, { knob: 0.1 }],
  }),
  quiz(7, {
    id: 'b7-acidquiz',
    title: 'Acid or base quiz',
    answers: ['acid', 'base', 'neutral'],
    why: 'Aci/Bas/Neu?',
    items: [['Lemon juice', 1], ['Soap water', 2], ['Pure water', 3], ['Vinegar', 1], ['Baking soda', 2]],
    explore: ['Add two more things from your kitchen.', 'Count the points: 1 for each right answer.', 'Let a friend play. Who gets more right?'],
    learn: [
      ['Sour or soapy', 'Many sour foods contain acids: lemon, tamarind, curd. Many bases feel slippery, like soap water. Never taste or touch things in a lab to find out: use an indicator!', 'lcd'],
      ['How the quiz knows', 'The program keeps the question’s number in one variable and the right answer in another. It compares your button with the right answer.', 'variable'],
    ],
    ask: ['Which of these is a base?', ['Soap water', 'Vinegar', 'Lemon juice'], 0, 'Soap water turns red litmus blue, so it is a base.'],
  }),

  // ---------- 4. The World of Metals and Non-metals ----------
  book(7, {
    id: 'b7-metal',
    title: 'Metal tester',
    pieces: [sensor('probes', 'A0'), leds([['D13', 'green', 'metal'], ['D12', 'red', 'not a metal']])],
    materials: [0, 1, 2, 3, 4, 5, 6, 7],
    code: 'a very big number → green, else → red',
    how: 'If A0 is more than 900 → green (pin 13) ON and red (pin 12) OFF. Else → green OFF and red ON.',
    needs: ['if', 'v:analog'],
    loop: [choose(gt(read('A0'), 900), ['D13'], ['D12'])],
    watch: {
      metal: (s) => runs(s, 'litOnly:green') && [1, 2, 3].some((m) => now(s, `material:${m}`)),
      plain: (s) => runs(s, 'litOnly:red') && [5, 6, 7].some((m) => now(s, `material:${m}`)),
      pencil: (s) => runs(s, 'litOnly:red') && now(s, 'material:4'),
    },
    tests: [
      ['A metal lights green, plastic or wood lights red', 'Press Start. Touch the key, the spoon or the coin, then wood, plastic or rubber.', ['metal', 'plain']],
      ['Test the pencil lead: a surprise!', 'Touch the pencil lead. It lets electricity through, but not as well as a metal. Does your tester still say "not a metal"?', ['pencil']],
    ],
    explore: ['Change 900 to 500. What does the tester say about pencil lead now?', 'Show the number on a screen for every thing.', 'Make a buzzer ring for metals.'],
    learn: [
      ['Metals pass it on', 'Iron, copper, aluminium and silver are metals: electricity runs through them easily. Wood, plastic and rubber are not metals and stop it.', 'loop'],
      ['The odd one out', 'Pencil lead is mostly graphite, a kind of carbon. It is a non-metal, but it still conducts. So one test is not always enough: also look if a thing is shiny and bends without breaking.', 'resistor'],
    ],
    ask: ['Graphite conducts electricity. Is it a metal?', ['No, it is a non-metal that conducts', 'Yes, everything that conducts is a metal', 'Yes, because it is grey'], 0, 'Graphite is a form of carbon: the well-known exception.'],
    play: [{ room: { material: 1 } }, { room: { material: 6 } }, { room: { material: 4 } }],
  }),
  book(7, {
    id: 'b7-bell',
    title: 'Metal contact bell',
    board: null,
    pieces: [contactBell],
    watch: { ring: (s) => s.running && s.buzzing && s.lit, still: (s) => s.flags.includes('ring') && s.running && !s.buzzing && !s.lit },
    tests: [
      ['Metal touches metal: the bell rings and the light glows', 'Press Start and hold the button: inside, two strips of metal touch.', ['ring']],
      ['Let go: quiet and dark', 'Let go of the button. The strips spring apart and leave a gap.', ['still']],
    ],
    explore: ['Take the buzzer out. Does the light still work? Why?', 'Try it for real: two paper clips, a battery and a bulb.', 'Add a second button next to the first: one for the front door, one for the back door.'],
    learn: [
      ['Two strips of metal', 'Inside every button are two small pieces of metal. Press it and they touch: the loop is complete. Let go, and air fills the gap. Air does not conduct, so everything stops.', 'doorbell'],
      ['Why metal?', 'The strips must let electricity pass and must spring back again and again. Metals can do both. The cover you touch is plastic, which keeps you safe.', 'loop'],
    ],
    ask: ['Why is the outside of a button made of plastic?', ['Plastic does not conduct, so it is safe to touch', 'Plastic conducts best', 'Plastic makes the bell louder'], 0, 'Plastic is an insulator: it keeps the electricity inside.'],
    play: [{ press: 'btn1' }, { press: null }],
  }),

  // ---------- 5. Changes Around Us: Physical and Chemical ----------
  book(7, {
    id: 'b7-melt',
    title: 'Melt and freeze lights',
    pieces: [sensor('temp', 'A0'), leds([['D13', 'blue', 'ice'], ['D12', 'yellow', 'water']]), screen],
    words: { temp: { title: '❄️ Temperature of the water', range: [-10, 30] } },
    code: 'above 0 °C → "Water", else → "Ice"',
    how: 'If the temperature is more than 0 → yellow ON, blue OFF, and show "Water" on the screen. Else → blue ON, yellow OFF, and show "Ice".',
    needs: ['if', 'lcd', 'v:temp'],
    loop: [when(gt(temp(), 0), [on('D12'), off('D13'), lcd(1, 'Water')], [on('D13'), off('D12'), lcd(1, 'Ice')]), lcd(2, 'Temp C', temp()), wait(0.2)],
    watch: {
      freeze: (s) => nowIs(s, 'temp') < 0 && word(s, 'ice') && now(s, 'litOnly:blue'),
      melt: (s) => ever(s, 'freeze') && nowIs(s, 'temp') > 0 && word(s, 'water') && now(s, 'litOnly:yellow'),
    },
    tests: [['Freeze it, then melt it again', 'Press Start. Move the temperature below 0 °C: ice. Then back above 0 °C: water again!', ['freeze', 'melt']]],
    explore: ['Beep once each time it changes.', 'Count how often it froze, with a variable.', 'Candle wax melts near 60 °C. What must you change to watch wax?'],
    learn: [
      ['A change you can undo', 'Ice melts to water, and water freezes to ice again. It is still the same stuff. A change like this, with nothing new made, is a physical change.', 'heat'],
      ['A change you cannot undo', 'When paper burns, it becomes ash and smoke: new things. That is a chemical change, and cooling it down does not bring the paper back.', 'smartHome'],
    ],
    ask: ['Which of these is a chemical change?', ['Burning paper', 'Melting ice', 'Freezing water'], 0, 'Burning makes new substances, like ash and smoke.'],
    play: [{ room: { temp: -5 } }, { room: { temp: 15 } }],
  }),

  // ---------- 6. Adolescence: A Stage of Growth and Change ----------
  book(7, {
    id: 'b7-screentime',
    title: 'Screen-time timer',
    pieces: [buttons([['D2', 'start']]), screen, buzzer('D8')],
    code: 'button → count down from 10, then beep',
    how: 'If pin 2 is pressed: set "left" to 10. Repeat 10 times: show left, wait 1 second, change left by −1. Then show "Take a break!", turn the buzzer ON for 1 second, and OFF. Else show "Press to start".',
    needs: ['if', 'repeat', 'lcd', 'wait', 'c:pressed'],
    loop: [
      when(
        pressed('D2'),
        [set('left', 10), lcd(1, 'Screen time'), repeat(10, lcd(2, 'Minutes left', 'left'), wait(1), add('left', -1)), lcd(1, 'Take a break!'), lcd(2, 'Look far away'), on('D8'), wait(1), off('D8'), wait(2)],
        [lcd(1, 'Press to start'), lcd(2, 'Timer: 10')],
      ),
    ],
    watch: {
      ten: (s) => word(s, 'minutes') && shows(s, 10) && quiet(s),
      three: (s) => ever(s, 'ten') && shows(s, 3) && quiet(s),
      rest: (s) => ever(s, 'three') && word(s, 'break') && now(s, 'sound'),
    },
    tests: [['It counts down, then says: take a break', 'Press Start, then press the button once. Wait for the count to reach the end. (One second here stands for one minute.)', ['ten', 'three', 'rest']]],
    explore: ['Make it 20 minutes. Which two numbers change?', 'Light a green LED while time is left and a red one for the break.', 'What will you do in your break? Show your idea on the screen.'],
    learn: [
      ['Eyes and body need breaks', 'Looking at a screen for a long time makes eyes dry and tired. Look at something far away, stand up, drink water. Sleep matters too, most of all while you are growing.', 'lcd'],
      ['Counting down', 'A variable holds the minutes that are left. Each round of the repeat block takes one away.', 'variable'],
    ],
    ask: ['What does "change left by −1" do?', ['It takes one away from the minutes left', 'It adds one minute', 'It restarts the timer'], 0, 'Adding −1 is the same as taking 1 away.'],
    play: [{ press: 'D2', secs: 0.4 }, { press: null, secs: 12 }],
  }),

  // ---------- 7. Heat Transfer in Nature ----------
  book(7, {
    id: 'b7-sunshade',
    title: 'Sun and shade logger',
    pieces: [sensor('temp', 'A0'), buttons([['D2', 'sun'], ['D3', 'shade']]), screen],
    words: { temp: { title: '🌡️ Temperature here' } },
    code: 'button 2 saves "sun", button 3 saves "shade"',
    how: 'If pin 2 is pressed, set a variable "sun" to the temperature. If pin 3 is pressed, set "shade" to the temperature. Show "Sun C" and "Shade C" on the two lines.',
    needs: ['if', 'set', 'lcd', 'v:temp', 'c:pressed'],
    loop: [when(pressed('D2'), [set('sun', temp())]), when(pressed('D3'), [set('shade', temp())]), lcd(1, 'Sun C', 'sun'), lcd(2, 'Shade C', 'shade'), wait(0.1)],
    watch: {
      sunSaved: (s) => nowIs(s, 'temp') >= 30 && now(s, 'press:D2') && word(s, 'sun') && near(s, nowIs(s, 'temp')),
      both: (s) => ever(s, 'sunSaved') && nowIs(s, 'temp') <= 25 && now(s, 'press:D3') && near(s, nowIs(s, 'temp')) && shown(s).some((x) => x >= 29),
    },
    tests: [
      ['Save the temperature in the sun', 'Press Start. Set the temperature to 30 °C or more and press the "sun" button.', ['sunSaved']],
      ['Save the shade too, and compare', 'Now set it to 25 °C or less and press the "shade" button. The sun’s number must stay on the screen.', ['both']],
    ],
    explore: ['Show the difference: sun minus shade.', 'Do it for real: feel a wall in the sun and one in the shade.', 'Add a third button for "under a tree".'],
    learn: [
      ['Heat from the Sun', 'There is no air between the Sun and the Earth, yet its heat arrives. It comes by radiation, like light. In the shade something blocks that light, so it stays cooler.', 'ldr'],
      ['Sea breeze', 'On a sunny day land warms up faster than the sea. The hot air above the land rises and cooler air from the sea blows in. That is why beaches are windy in the afternoon.', 'sensorNumber'],
    ],
    ask: ['How does the Sun’s heat reach us through empty space?', ['By radiation', 'By conduction', 'By convection'], 0, 'Conduction and convection need a material. Radiation does not.'],
    play: [{ room: { temp: 36 }, secs: 0.5 }, { press: 'D2', secs: 0.5 }, { press: null, secs: 0.5 }, { room: { temp: 24 }, secs: 0.5 }, { press: 'D3', secs: 0.5 }, { press: null }],
  }),
  book(7, {
    id: 'b7-fan',
    title: 'Automatic cooling fan',
    pieces: [sensor('temp', 'A0'), motor('D9', 'the fan')],
    world: { kind: 'room' },
    code: 'if it is hotter than 30 °C → fan ON',
    how: 'If the temperature on A0 is more than 30 → turn pin 9 ON, else → turn pin 9 OFF.',
    needs: ['if', 'v:temp'],
    loop: [choose(gt(temp(), 30), ['D9'])],
    watch: {
      fanOn: (s) => runs(s, 'spin') && nowIs(s, 'temp') >= 30,
      fanOff: (s) => ever(s, 'fanOn') && runs(s) && !now(s, 'spin') && nowIs(s, 'temp') <= 30,
    },
    tests: [['Hot: the fan spins. Cool: it stops by itself', 'Press Start and make the room hotter than 30 °C. Wait: the fan cools the room and then stops.', ['fanOn', 'fanOff']]],
    explore: ['Start at 30 °C but stop only below 26 °C. Does the fan switch less often?', 'Make it spin slowly when it is warm and fast when it is hot.', 'Add an LED that shows when the fan works.'],
    learn: [
      ['Moving air cools', 'A fan pushes warm air away from your skin and helps your sweat to dry. That takes heat away from you. Moving air that carries heat is called convection.', 'motor'],
      ['The board decides', 'The sensor measures, the code compares, and the transistor switches the motor. The fan’s own work makes the room cooler, and then the code switches it off.', 'transistor'],
    ],
    ask: ['Why does the motor need a transistor?', ['A pin is too weak to drive a motor', 'The transistor measures heat', 'The motor only likes three legs'], 0, 'A board pin gives only a small current. The transistor uses it to switch the big one from the battery.'],
    play: [{ room: { temp: 33 }, secs: 2 }, { room: { temp: 25 } }],
  }),

  // ---------- 8. Measurement of Time and Motion ----------
  book(7, {
    id: 'b7-stopwatch',
    title: 'Stopwatch',
    pieces: [buttons([['D2', 'start'], ['D3', 'stop']]), screen],
    code: 'remember the start time, show time − start',
    how: 'If pin 2 is pressed: set "start" to the seconds since start, and set "go" to 1. If pin 3 is pressed: set "go" to 0. If go = 1: set "t" to seconds − start. Show "Seconds" with t.',
    needs: ['if', 'set', 'lcd', 'v:time', 'c:pressed'],
    loop: [
      when(pressed('D2'), [set('start', seconds), set('go', 1)]),
      when(pressed('D3'), [set('go', 0)]),
      when(eq('go', 1), [set('t', seconds, '−', 'start')]),
      lcd(1, 'Stopwatch'),
      lcd(2, 'Seconds', 't'),
      wait(0.1),
    ],
    watch: {
      zero: (s) => now(s, 'press:D2') && shows(s, 0),
      three: (s) => ever(s, 'zero') && !held(s) && shows(s, 3),
      stopped: (s) => ever(s, 'three') && now(s, 'press:D3') && shown(s).some((x) => x >= 3),
    },
    tests: [
      ['Start it and let it run for 3 seconds', 'Press Start ▶, then press your start button. The count must begin at 0.', ['zero', 'three']],
      ['Stop it: the time stays', 'Press your stop button. The number must stop and stay.', ['stopped']],
    ],
    explore: ['Time a friend’s 10 breaths.', 'Beep every 10 seconds.', 'Swing a string with a weight: time 10 swings, then divide by 10.'],
    learn: [
      ['Start and end', 'To measure time you need two moments. The stopwatch takes the time now and takes away the time when you pressed start. What is left is how long it took.', 'variable'],
      ['Swings as a clock', 'A pendulum takes the same time for every small swing. That made the first good clocks. Today a tiny crystal shakes many thousands of times a second inside a watch, and one shakes inside your Arduino too.', 'servo'],
    ],
    ask: ['You pressed start at 7 seconds and it is now 12. What does the stopwatch show?', ['5', '12', '19'], 0, '12 − 7 = 5 seconds have passed.'],
    play: [{ secs: 1.2 }, { press: 'D2', secs: 0.3 }, { press: null, secs: 4 }, { press: 'D3', secs: 0.3 }, { press: null }],
  }),
  book(7, {
    id: 'b7-speed',
    title: 'Toy car speed meter',
    pieces: [buttons([['D2', 'start line'], ['D3', 'finish line']]), screen],
    code: 'speed = 120 cm ÷ time',
    how: 'If pin 2 is pressed: set "start" to the seconds since start. If pin 3 is pressed: set "t" to seconds − start, then set "speed" to 120 ÷ t. (If t is less than 1, make it 1: we cannot divide by 0.) Show "Time s" with t and "Speed cm/s" with speed.',
    needs: ['if', 'set', 'lcd', 'v:time', 'c:pressed'],
    loop: [
      when(pressed('D2'), [set('start', seconds)]),
      when(pressed('D3'), [set('t', seconds, '−', 'start'), when(lt('t', 1), [set('t', 1)]), set('speed', 120, '÷', 't'), lcd(1, 'Time s', 't'), lcd(2, 'Speed cm/s', 'speed'), wait(1)]),
      wait(0.1),
    ],
    watch: {
      go: (s) => runs(s, 'press:D2'),
      measured: (s) => ever(s, 'go') && word(s, 'time', 'speed') && shown(s).some((t) => t >= 2 && t <= 60 && shown(s).includes(Math.floor(120 / t))),
    },
    tests: [['Drive the car: start line, wait, finish line', 'Press Start ▶. Press the "start line" button, count to three in your head, then press the "finish line" button. The track is 120 cm long.', ['go', 'measured']]],
    explore: ['Build a real track: measure 120 cm and let a toy car roll. A friend presses the buttons.', 'Your track is 200 cm long. What must you change?', 'Light a red LED when the car is faster than 50 cm/s.'],
    learn: [
      ['What is speed?', 'Speed tells how far something goes in each second. Divide the distance by the time: 120 cm in 4 seconds is 30 cm per second.', 'sensorNumber'],
      ['Two gates', 'Here your finger stands in for the car: it presses a button at the start and at the finish. Real speed meters use two beams of light across the track.', 'doorbell'],
    ],
    ask: ['A car needs 3 seconds for 120 cm. How fast is it?', ['40 cm/s', '360 cm/s', '123 cm/s'], 0, '120 ÷ 3 = 40 centimetres every second.'],
    play: [{ secs: 1 }, { press: 'D2', secs: 0.3 }, { press: null, secs: 3 }, { press: 'D3', secs: 0.3 }, { press: null, secs: 2 }],
  }),

  // ---------- 9. Life Processes in Animals ----------
  book(7, {
    id: 'b7-breathe',
    title: 'Breathing guide light',
    pieces: [leds([['D9', 'green', 'the breath']]), screen],
    code: 'the light grows: breathe in, it fades: breathe out',
    how: 'Show "Breathe in". Repeat 10 times: change a variable "b" by 25, set pin 9 to b, wait 0.2. Then show "Breathe out" and repeat 10 times: set pin 9 to b, wait 0.2, change b by −25.',
    needs: ['repeat', 'pwm', 'lcd', 'var', 'wait'],
    loop: [lcd(1, 'Breathe in'), repeat(10, add('b', 25), pwm('D9', 'b'), wait(0.2)), lcd(1, 'Breathe out'), repeat(10, pwm('D9', 'b'), wait(0.2), add('b', -25))],
    watch: {
      inDim: (s) => word(s, 'breathe', 'in') && now(s, 'veryDim'),
      inBright: (s) => ever(s, 'inDim') && word(s, 'breathe', 'in') && now(s, 'glowing'),
      outBright: (s) => ever(s, 'inBright') && word(s, 'breathe', 'out') && now(s, 'glowing'),
      outDim: (s) => ever(s, 'outBright') && word(s, 'breathe', 'out') && now(s, 'veryDim'),
    },
    tests: [['The light breathes in and out', 'Press Start and breathe along. Brighter: in. Dimmer: out.', ['inDim', 'inBright', 'outBright', 'outDim']]],
    explore: ['Make breathing out longer than breathing in: many people find that calming.', 'Count the breaths on the screen.', 'How often do you breathe in one minute? Count, then set the light to your speed.'],
    learn: [
      ['Air in, air out', 'When you breathe in, your chest grows and your lungs fill with air. Your body takes oxygen from it. Breathing out takes the used carbon dioxide away.', 'pwm'],
      ['In steps', 'The light does not jump. Ten small steps of 25 look like one smooth breath.', 'loopFlow'],
    ],
    ask: ['What does your body take from the air?', ['Oxygen', 'Carbon dioxide', 'Dust'], 0, 'Oxygen goes into your blood. Carbon dioxide leaves with the air you breathe out.'],
    play: [{ secs: 10 }],
  }),
  book(7, {
    id: 'b7-food',
    title: 'Food’s journey lights',
    pieces: [leds(FOOD_PINS.map((p, i) => [p, FOOD_COLORS[i], FOOD[i].toLowerCase()])), screen],
    code: 'one light and one name after the other',
    how: 'Show "Mouth", turn pin 13 ON, wait 1 second, turn it OFF. Do the same for Food pipe (12), Stomach (11), Small gut (8) and Large gut (7). "Gut" is short for intestine.',
    needs: ['lcd', 'write', 'wait'],
    loop: FOOD.flatMap((name, i) => [lcd(1, name), on(FOOD_PINS[i]), wait(1), off(FOOD_PINS[i])]),
    watch: Object.fromEntries(
      FOOD.map((name, i): [string, NonNullable<BookMission['mission']['watch']>[string]] => [
        `part${i}`,
        (s) => (i === 0 || ever(s, `part${i - 1}`)) && word(s, ...name.toLowerCase().split(' ')) && litNow(s) === 1 && now(s, `lit:${FOOD_COLORS[i]}`),
      ]),
    ),
    tests: [['Follow the food through all five parts', 'Press Start and watch. Only one light at a time, in the right order, with its name on the screen.', FOOD.map((_, i) => `part${i}`)]],
    explore: ['Food stays in the stomach for hours. Make that light stay on longer.', 'Show what happens at each place on line 2.', 'Start the journey with a button: "eat!"'],
    learn: [
      ['A long tube', 'Food goes from the mouth down the food pipe to the stomach. The small intestine takes the good things into your blood. The large intestine takes back water.', 'blocks'],
      ['This is a model', 'The lights show the order, not the time. Real food needs a day or more for the whole journey.', 'loopFlow'],
    ],
    ask: ['Where does most of the food get into your blood?', ['Small intestine', 'Mouth', 'Food pipe'], 0, 'The small intestine is very long and takes in most of the digested food.'],
    play: [{ secs: 6 }],
  }),

  // ---------- 10. Life Processes in Plants ----------
  book(7, {
    id: 'b7-sunmeter',
    title: 'Sunlight meter',
    pieces: [lightSensor(), screen, leds([['D13', 'green', 'enough light']])],
    code: 'show the light as a number, green LED when there is enough',
    how: 'Set a variable "sun" to A0 ÷ 10. Show "Light" with sun. If sun is more than 60 → pin 13 ON, else → pin 13 OFF.',
    needs: ['set', 'lcd', 'if', 'v:analog'],
    loop: [set('sun', read('A0'), '÷', 10), lcd(1, 'Light', 'sun'), choose(gt('sun', 60), ['D13']), wait(0.2)],
    watch: {
      sunny: (s) => nowIs(s, 'light') >= 8 && word(s, 'light') && Math.max(0, ...shown(s)) > 60 && now(s, 'lit'),
      shady: (s) => nowIs(s, 'light') <= 2 && word(s, 'light') && !now(s, 'lit') && shown(s).length > 0,
    },
    tests: [['Sunny: a big number and green. Shady: a small number', 'Press Start and move the sun slider from one end to the other.', ['sunny', 'shady']]],
    explore: ['Add up the light every second: how much did the plant get all day?', 'Take the idea home: which window gets the most sun?', 'Turn on a white LED as a grow lamp when it is dark.'],
    learn: [
      ['Plants make their own food', 'Leaves use sunlight, water and carbon dioxide to make food. This is photosynthesis, and it also gives oxygen. Without enough light, a plant slowly starves.', 'ldr'],
      ['Light as a number', 'A light sensor lets more current pass when it is bright. The board turns that into a number, so you can compare two places fairly.', 'sensorNumber'],
    ],
    ask: ['What do leaves need light for?', ['To make food', 'To drink water', 'To keep warm'], 0, 'Light gives the energy for photosynthesis.'],
    play: [{ light: 0.95 }, { light: 0.1 }],
  }),

  // ---------- 11. Light: Shadows and Reflections ----------
  book(7, {
    id: 'b7-shadow',
    title: 'Shadow detector',
    pieces: [lightSensor(), leds([['D13', 'red', 'shadow!']]), buzzer('D8')],
    words: { ldr: { title: '🖐️ Your hand over the sensor', ends: ['🖐️', '☀️'] } },
    code: 'little light → red LED and buzzer ON',
    how: 'If A0 is less than 400 → turn pins 13 and 8 ON, else → turn both OFF.',
    needs: ['if', 'v:analog'],
    loop: [choose(lt(read('A0'), 400), ['D13', 'D8'])],
    watch: { shadow: (s) => runs(s, 'dark', 'lit', 'sound'), clear: (s) => ever(s, 'shadow') && runs(s, 'bright') && dark(s) && quiet(s) },
    tests: [['A shadow falls: light and sound. No shadow: quiet', 'Press Start. Slide to the hand 🖐️ to make a shadow, then back to the sun.', ['shadow', 'clear']]],
    explore: ['Count the shadows: how many hands passed?', 'Make the buzzer’s note deeper in a darker shadow.', 'Where is this useful? Think of a lift door.'],
    learn: [
      ['What makes a shadow?', 'Light travels in straight lines. A thing that does not let light through blocks it, and behind it stays a dark place: the shadow.', 'ldr'],
      ['Sensing what is missing', 'The sensor cannot see a hand. It only notices that light is missing. Often that is enough!', 'sensorNumber'],
    ],
    ask: ['Why does a hand make a shadow?', ['It blocks the light', 'It sends out darkness', 'It makes the light bend round it'], 0, 'Light goes straight, so it cannot get behind your hand.'],
    play: [{ light: 0.1 }, { light: 0.9 }],
  }),
  book(7, {
    id: 'b7-beam',
    title: 'Mirror beam alarm',
    pieces: [lightSensor(), buzzer('D8'), buttons([['D2', 'switch off']])],
    words: { ldr: { title: '🔦 Light beam from the mirror', ends: ['✋', '🔦'] } },
    code: 'beam broken → the alarm stays on until the button',
    how: 'Use a variable "alarm". If A0 is less than 400 → set alarm to 1. If pin 2 is pressed → set alarm to 0. If alarm = 1 → pin 8 ON, else → pin 8 OFF.',
    needs: ['if', 'set', 'v:analog', 'c:pressed'],
    loop: [when(lt(read('A0'), 400), [set('alarm', 1)]), when(pressed('D2'), [set('alarm', 0)]), choose(eq('alarm', 1), ['D8'])],
    watch: {
      safe: (s) => runs(s, 'bright') && quiet(s),
      broken: (s) => ever(s, 'safe') && runs(s, 'dark', 'sound'),
      rings: (s) => ever(s, 'broken') && runs(s, 'bright', 'sound') && !held(s),
      hushed: (s) => ever(s, 'rings') && runs(s, 'bright') && quiet(s),
    },
    tests: [
      ['Someone breaks the beam: alarm!', 'Press Start with the beam on (slider at 🔦). Then block it: slide to ✋.', ['safe', 'broken']],
      ['The beam is back, but the alarm keeps ringing', 'Slide back to 🔦. A thief who jumps away must not stop the alarm.', ['rings']],
      ['Only the button makes it quiet', 'Press the button while the beam is on.', ['hushed']],
    ],
    explore: ['Try it for real with a torch and a small mirror.', 'Where must you put two mirrors to guard a whole room?', 'Add a red LED that blinks with the alarm.'],
    learn: [
      ['Light bounces', 'A mirror sends light back at the same angle as it came in. With a few mirrors, one beam can go around corners and guard many doors.', 'ldr'],
      ['An alarm that remembers', 'A variable remembers that the beam was broken. The alarm does not go off again by itself: only the owner’s button clears the memory.', 'variable'],
    ],
    ask: ['Why does the alarm need a variable?', ['To remember that the beam was broken', 'To make the light brighter', 'To count the mirrors'], 0, 'Without a memory, the alarm would stop as soon as the beam is back.'],
    play: [{ light: 0.9 }, { light: 0.1 }, { light: 0.9 }, { press: 'D2', secs: 0.3 }, { press: null }],
  }),

  // ---------- 12. Earth, Moon, and the Sun ----------
  book(7, {
    id: 'b7-moon',
    title: 'Moon phase lights',
    pieces: [leds(MOON_PINS.map((p) => [p, 'white'])), buttons([['D2', 'next']]), screen],
    code: 'the button goes to the next shape',
    how: 'A variable "moon" counts 0 to 4. If pin 2 is pressed → change moon by 1 (after 4 go back to 0). Show the name and the lights: New moon (none), Crescent (1), Half moon (2), Gibbous (3), Full moon (4). Then wait 0.5.',
    needs: ['if', 'lcd', 'var', 'c:pressed'],
    loop: [
      when(pressed('D2'), [add('moon', 1), when(gt('moon', 4), [set('moon', 0)])]),
      ...MOON.map((name, i) => when(eq('moon', i), [lcd(1, name)])),
      ...MOON_PINS.map((p, i) => choose(gt('moon', i), [p])),
      wait(0.5),
    ],
    watch: {
      newMoon: (s) => word(s, 'new') && litNow(s) === 0,
      crescent: (s) => word(s, 'crescent') && litNow(s) === 1,
      half: (s) => word(s, 'half') && litNow(s) === 2,
      full: (s) => word(s, 'full') && litNow(s) === 4,
    },
    tests: [['Show new moon, crescent, half moon and full moon', 'Press Start, then press the button again and again. The number of lights must fit the name.', ['newMoon', 'crescent', 'half', 'full']]],
    explore: ['After the full moon, let the lights go out one by one again.', 'Look at the Moon tonight. Which step is it?', 'Show how many days each shape takes.'],
    learn: [
      ['Why does the Moon change?', 'The Moon makes no light of its own. Half of it is always lit by the Sun. As it goes around us, we see more or less of that lit half. One round of shapes takes about a month.', 'ldr'],
      ['This is a model', 'Four lights in a row can only show how much of the Moon looks bright. The real edge between light and dark is curved.', 'variable'],
    ],
    ask: ['Why can we see the Moon at all?', ['It reflects sunlight', 'It burns like the Sun', 'It is a star'], 0, 'The Moon is a ball of rock. We see the sunlight that bounces off it.'],
    play: [{ secs: 0.8 }, ...Array.from({ length: 4 }, () => [{ press: 'D2', secs: 0.5 }, { press: null, secs: 0.5 }]).flat()],
  }),
]
