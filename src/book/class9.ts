import { add, angle, book, buttons, buzzer, card, cardReader, choose, dark, dist, distance, eq, ever, gt, heater, held, high, knob, lcd, leds, lightSensor, litNow, lt, motor, near, now, nowIs, off, on, pressed, pump, pwm, quiet, quiz, read, repeat, runs, screen, sensor, servo, set, shown, shows, temp, turn, wait, when, word } from './kit'
import type { BookMission } from './kit'

// ======================================================================
// 📖 Class 9, NCERT Exploration: the missions of its chapters (our own words and ideas).
// ======================================================================

const NERVE = ['D13', 'D12', 'D11']
const ATOMS = ['Hydrogen', 'Helium', 'Lithium', 'Beryllium', 'Boron', 'Carbon']
const SHELLS = [['D13', 'blue'], ['D12', 'blue'], ['D11', 'green'], ['D8', 'green'], ['D7', 'green'], ['D4', 'green']] as const
const WATER = [
  ['D13', 'yellow', 'Evaporation'],
  ['D12', 'white', 'Condensation'],
  ['D11', 'blue', 'Rain'],
  ['D8', 'green', 'Flowing back'],
] as const
type Watch = NonNullable<BookMission['mission']['watch']>[string]

export const CLASS_9: BookMission[] = [
  // ---------- 1. Exploration: Entering the World of Secondary Science ----------
  book(9, {
    id: 'b9-average',
    title: 'Average of 3 readings',
    pieces: [distance(), buttons([['D2', 'measure']]), screen],
    words: { distance: { title: '📏 Distance (move it a little each time)' } },
    code: 'add up 3 readings, divide by 3',
    how: 'If pin 2 is pressed: set "sum" to 0. Repeat 3 times: set "one" to the distance, change sum by one, show "Reading" with one, wait 1 second. Then set "avg" to sum ÷ 3, show "Average" with avg, and wait 2 seconds.',
    needs: ['if', 'repeat', 'set', 'lcd', 'v:dist', 'c:pressed'],
    loop: [
      when(pressed('D2'), [
        set('sum', 0),
        repeat(3, set('one', dist()), add('sum', 'one'), lcd(1, 'Reading', 'one'), wait(1)),
        set('avg', 'sum', '÷', 3),
        lcd(1, 'Average', 'avg'),
        wait(2),
      ]),
      wait(0.1),
    ],
    watch: {
      // every reading shown is kept as a flag, so the average can be checked against them
      reading: (s) => word(s, 'reading') && near(s, nowIs(s, 'dist'), 60),
      average: (s) => ever(s, 'reading') && word(s, 'average') && shown(s).some((x) => x >= 2 && x <= 200),
      moved: (s) => runs(s) && new Set(s.flags.filter((f) => f.startsWith('distNow:'))).size >= 2,
    },
    tests: [['Three different readings, one average', 'Press Start, then your button. Move the distance a little after each reading. Is the average in the middle of your three numbers?', ['reading', 'moved', 'average']]],
    explore: ['Take 10 readings instead of 3. What must change?', 'Show the biggest and the smallest reading too.', 'Measure your table three times with a ruler. Do you get the same number each time?'],
    learn: [
      ['No measurement is perfect', 'Measure the same thing three times and you often get three slightly different numbers. A hand shakes, the air moves, a ruler has limits. This is uncertainty, and it is normal.', 'sensorNumber'],
      ['Why the average helps', 'Some readings are a bit too big, others a bit too small. When you add them and divide by how many, the errors partly cancel. But if the ruler itself is wrong, the average is wrong too.', 'variable'],
    ],
    ask: ['Your readings are 30, 36 and 33 cm. What is the average?', ['33 cm', '99 cm', '36 cm'], 0, '30 + 36 + 33 = 99, and 99 ÷ 3 = 33.'],
    play: [{ room: { distance: 30 }, secs: 0.3 }, { press: 'D2', secs: 0.3 }, { press: null, secs: 0.5 }, { room: { distance: 36 }, secs: 1 }, { room: { distance: 33 }, secs: 3 }],
  }),

  // ---------- 2. Cell: The Building Block of Life ----------
  book(9, {
    id: 'b9-cellgate',
    title: 'Cell gate',
    pieces: [buttons([['D2', 'small thing'], ['D3', 'big thing']]), servo('D9', 'the gate in the cell membrane'), leds([['D13', 'red', 'stop']])],
    code: 'small thing → gate opens, big thing → stays shut',
    how: 'If pin 2 is pressed → turn the servo on pin 9 to 90° (open) and pin 13 OFF. Else: turn the servo to 0° (shut), and if pin 3 is pressed → pin 13 ON, else → pin 13 OFF.',
    needs: ['if', 'servo', 'c:pressed'],
    loop: [when(pressed('D2'), [turn('D9', 90), off('D13')], [turn('D9', 0), choose(pressed('D3'), ['D13'])]), wait(0.05)],
    watch: {
      small: (s) => runs(s, 'press:D2') && angle(s) >= 80 && !now(s, 'lit'),
      big: (s) => runs(s, 'press:D3', 'lit:red') && angle(s) >= 0 && angle(s) <= 10,
      shut: (s) => ever(s, 'small') && runs(s) && !held(s) && angle(s) >= 0 && angle(s) <= 10,
    },
    tests: [['Small things get in, big things do not', 'Press Start. Hold the "small" button: open. Let go: shut. Hold the "big" button: it stays shut and the red light comes on.', ['small', 'shut', 'big']]],
    explore: ['Count on a screen how many small things are in the cell.', 'Close the gate when the cell is full.', 'Put raisins in water overnight. Why do they swell?'],
    learn: [
      ['A choosy skin', 'Every cell has a thin membrane around it. It lets some things through, like water and oxygen, and holds others back. It is called selectively permeable.', 'analogDigital'],
      ['This is a model', 'A real membrane has no motor and no buttons. Small molecules slip through by themselves, from where there are many to where there are few: diffusion. For water this is called osmosis.', 'servo'],
    ],
    ask: ['What does "selectively permeable" mean?', ['It lets some things through and stops others', 'It lets everything through', 'It lets nothing through'], 0, 'The membrane chooses what may pass.'],
    play: [{ secs: 0.3 }, { press: 'D2', secs: 0.5 }, { press: null, secs: 0.5 }, { press: 'D3', secs: 0.5 }, { press: null }],
  }),
  quiz(9, {
    id: 'b9-cellquiz',
    title: 'Cell parts quiz',
    answers: ['nucleus', 'mitochondria', 'membrane'],
    why: 'Nuc/Mit/Mem?',
    items: [['Holds the DNA', 1], ['Gives energy', 2], ['Thin outer layer', 3], ['Control centre', 1], ['Guards the door', 3], ['Uses oxygen', 2]],
    explore: ['Add the cell wall and the chloroplast with two more buttons.', 'Count the score.', 'Which parts does a plant cell have that an animal cell has not?'],
    learn: [
      ['Small rooms with jobs', 'The nucleus holds the DNA, the building plan. Mitochondria release energy from food with the help of oxygen. The cell membrane surrounds the cell and controls what goes in and out.', 'lcd'],
      ['Plant cells have more', 'Plant cells also have a stiff cell wall outside the membrane, chloroplasts that make food with sunlight, and usually one big vacuole full of water.', 'parallel'],
    ],
    ask: ['Which part releases energy for the cell?', ['Mitochondria', 'Nucleus', 'Cell membrane'], 0, 'That is why they are often called the powerhouse of the cell.'],
  }),

  // ---------- 3. Tissues in Action ----------
  book(9, {
    id: 'b9-nerve',
    title: 'Nerve signal lights',
    pieces: [sensor('touch', 'D2', 'touch sensor (the skin)'), leds([...NERVE.map((p): [string, 'yellow'] => [p, 'yellow']), ['D8', 'green', 'muscle']])],
    words: { touch: { title: '👉 The skin', on: 'Hold to touch the skin' } },
    code: 'a touch → the light runs to the muscle',
    how: 'If pin 2 is HIGH: light pin 13 for 0.15 seconds, then 12, then 11 the same way. Then light pin 8 (the muscle) for 0.5 seconds.',
    needs: ['if', 'wait', 'c:high'],
    loop: [when(high('D2'), [...NERVE.flatMap((p) => [on(p), wait(0.15), off(p)]), on('D8'), wait(0.5), off('D8')])],
    watch: {
      rest: (s) => dark(s) && !now(s, 'touched'),
      signal: (s) => ever(s, 'rest') && runs(s, 'litOnly:yellow') && litNow(s) === 1,
      muscle: (s) => ever(s, 'signal') && runs(s, 'litOnly:green') && litNow(s) === 1,
    },
    tests: [['Touch the skin: the signal runs, then the muscle answers', 'Press Start. Nothing glows. Touch the pad: yellow, yellow, yellow, then green.', ['rest', 'signal', 'muscle']]],
    explore: ['Make the signal faster.', 'Let the signal go to the brain first and then come back.', 'Let a servo move instead of the green light.'],
    learn: [
      ['Nerve tissue', 'A nerve cell is long and thin, some are almost a metre long. It passes a message along as an electric pulse, and hands it to the next cell with tiny drops of a chemical.', 'loop'],
      ['This is a model', 'Our lights jump in steps of 0.15 seconds so that you can see them. Real signals in fast nerves travel up to about 100 metres in one second.', 'loopFlow'],
    ],
    ask: ['What does nerve tissue do?', ['It carries messages quickly', 'It stores fat', 'It makes blood'], 0, 'Nerve cells carry signals between body, spinal cord and brain.'],
    play: [{ secs: 0.5 }, { room: { touch: true }, secs: 0.3 }, { room: { touch: false }, secs: 1.5 }],
  }),
  book(9, {
    id: 'b9-muscle',
    title: 'Muscle pull',
    pieces: [buttons([['D2', 'pull!']]), servo('D9', 'the lower arm')],
    code: 'hold → the arm bends in steps, let go → it goes down',
    how: 'Use a variable "bend". If pin 2 is pressed: if bend is less than 120 → change bend by 10. Else: if bend is more than 0 → change bend by −10. Turn the servo on pin 9 to bend. Wait 0.1.',
    needs: ['if', 'var', 'servo', 'c:pressed'],
    loop: [when(pressed('D2'), [when(lt('bend', 120), [add('bend', 10)])], [when(gt('bend', 0), [add('bend', -10)])]), turn('D9', 'bend'), wait(0.1)],
    watch: {
      straight: (s) => runs(s, 'code:servo') && angle(s) >= 0 && angle(s) <= 10 && !held(s),
      half: (s) => ever(s, 'straight') && runs(s, 'press:D2') && angle(s) >= 40 && angle(s) <= 80,
      bent: (s) => ever(s, 'half') && runs(s, 'press:D2') && angle(s) >= 110,
      down: (s) => ever(s, 'bent') && runs(s) && !held(s) && angle(s) <= 20 && angle(s) >= 0,
    },
    tests: [['The arm bends smoothly and goes down again', 'Press Start. Hold the button until the arm is bent, then let go.', ['straight', 'half', 'bent', 'down']]],
    explore: ['Make a strong muscle that moves in steps of 20.', 'After 5 bends let the arm get tired and slower.', 'Feel your own upper arm while you bend it: which side gets hard?'],
    learn: [
      ['Muscles only pull', 'A muscle can shorten and pull, but it cannot push. So they work in pairs: the biceps bends your arm, and the triceps on the other side stretches it again.', 'servo'],
      ['This is a model', 'The servo takes the place of both muscles. Real muscle tissue is made of long cells that slide into each other. Tendons join muscle to bone.', 'motor'],
    ],
    ask: ['Why do muscles work in pairs?', ['A muscle can only pull, not push', 'One is always asleep', 'To look bigger'], 0, 'One bends the arm, the other one straightens it.'],
    play: [{ secs: 0.4 }, { press: 'D2', secs: 1.8 }, { press: null, secs: 2 }],
  }),

  // ---------- 4. Describing Motion Around Us ----------
  book(9, {
    id: 'b9-speed',
    title: 'Speed meter',
    pieces: [distance(), screen],
    words: { distance: { title: '🚗 Distance to the car' } },
    code: 'speed = change of distance in one second',
    how: 'Set "first" to the distance. Wait 1 second. Set "second" to the distance. Set "speed" to second − first. If speed is less than 0 → set speed to 0 − speed. Show "Speed cm/s" with speed.',
    needs: ['set', 'wait', 'if', 'lcd', 'v:dist'],
    loop: [set('first', dist()), wait(1), set('second', dist()), set('speed', 'second', '−', 'first'), when(lt('speed', 0), [set('speed', 0, '−', 'speed')]), lcd(1, 'Speed cm/s', 'speed')],
    watch: {
      still: (s) => word(s, 'speed') && shows(s, 0),
      moving: (s) => ever(s, 'still') && word(s, 'speed') && shown(s).some((x) => x >= 5),
      stopped: (s) => ever(s, 'moving') && word(s, 'speed') && shows(s, 0),
    },
    tests: [['Standing still: 0. Moving: a number. Then 0 again', 'Press Start and wait. Then move the distance slider for a few seconds, and stop.', ['still', 'moving', 'stopped']]],
    explore: ['Without the "if", what does a minus sign tell you? (That is velocity!)', 'Show km/h too: cm/s × 0.036.', 'Warn with a red LED when the car is too fast.'],
    learn: [
      ['Speed and velocity', 'Speed says how fast something moves. Velocity says how fast and in which direction. If the distance shrinks, the car comes nearer, and the change has a minus sign.', 'sensorNumber'],
      ['Average or right now?', 'We compare two moments, one second apart. That gives the average speed of that second. With a shorter time you get closer to the speed "right now".', 'variable'],
    ],
    ask: ['A car was 80 cm away, and 1 second later 50 cm. What is its speed?', ['30 cm/s', '130 cm/s', '50 cm/s'], 0, 'It moved 80 − 50 = 30 cm in one second.'],
    play: [{ room: { distance: 80 }, secs: 2.5 }, { room: { distance: 60 }, secs: 1 }, { room: { distance: 40 }, secs: 1 }, { secs: 3 }],
  }),
  book(9, {
    id: 'b9-graph',
    title: 'Distance-time graph',
    board: 'esp32',
    phone: 'wifi',
    pieces: [distance('D5', 'D18')],
    words: { distance: { title: '🚶 You in front of the sensor' } },
    code: 'send the distance to the phone every half second',
    how: 'Use "show on phone" with the name "Distance" and the "distance cm" block (TRIG 5, ECHO 18). Then wait 0.5 seconds. The phone draws the graph.',
    needs: ['phoneShow', 'wait', 'v:dist'],
    loop: [{ t: 'phoneShow', label: 'Distance', value: dist('D5', 'D18') }, wait(0.5)],
    watch: {
      nearPoint: (s) => runs(s, 'phoneData5') && nowIs(s, 'dist') <= 40,
      farPoint: (s) => runs(s, 'phoneData5') && nowIs(s, 'dist') >= 100,
    },
    tests: [
      ['The phone draws the distance', 'Press Start and look at the phone. Wait for at least 5 points.', (s) => ever(s, 'phoneData5')],
      ['Walk near and far', 'Move the distance below 40 cm, wait, then above 100 cm. The line goes down and up.', ['nearPoint', 'farPoint']],
    ],
    explore: ['Stand still for 5 seconds. What does the line look like?', 'Move slowly, then fast. Which line is steeper?', 'Try to draw a hill with the graph, then a staircase.'],
    learn: [
      ['Reading the line', 'Time goes to the right, distance goes up. A flat line means: standing still. A straight sloping line means: steady speed. The steeper it is, the faster you move.', 'wifi'],
      ['Slope is speed', 'Take two points. Divide the change in distance by the change in time: that is the slope, and it is the speed. A curved line means the speed is changing.', 'sensorNumber'],
    ],
    ask: ['What does a flat line in a distance-time graph mean?', ['The thing stands still', 'It moves very fast', 'It moves at a steady speed'], 0, 'Time passes but the distance stays the same.'],
    play: [{ room: { distance: 30 }, secs: 3 }, { room: { distance: 120 }, secs: 2 }],
  }),

  book(9, {
    id: 'b9-brake',
    title: 'Brake in time',
    pieces: [distance(), leds([['D13', 'red', 'brake!']]), buzzer('D8')],
    words: { distance: { title: '🚗 Distance to the car in front' } },
    code: 'coming nearer too fast → red light and buzzer',
    how: 'Set "first" to the distance. Wait 0.5 seconds. Set "gap" to the distance. Set "need" to first − gap, then set need to need × 4 (the way you drive in 2 seconds). If need is more than gap → pins 13 and 8 ON. Else → OFF.',
    needs: ['set', 'wait', 'if', 'v:dist'],
    loop: [set('first', dist()), wait(0.5), set('gap', dist()), set('need', 'first', '−', 'gap'), set('need', 'need', '×', 4), choose(gt('need', 'gap'), ['D13', 'D8'])],
    watch: {
      closeButStill: (s) => dark(s) && quiet(s) && nowIs(s, 'dist') <= 40,
      openRoad: (s) => ever(s, 'closeButStill') && dark(s) && quiet(s) && nowIs(s, 'dist') >= 150,
      warned: (s) => ever(s, 'openRoad') && runs(s, 'lit', 'sound') && nowIs(s, 'dist') >= 50,
    },
    tests: [
      ['Near, but standing still: no alarm', 'Press Start, move the distance below 40 cm and wait. A car at a red light is near, but there is no danger.', ['closeButStill']],
      ['Far away, but rushing closer: alarm!', 'Move the distance above 150 cm and wait. Then pull it quickly down to about 60 cm.', ['openRoad', 'warned']],
    ],
    explore: ['Try × 2 instead of × 4. Now the driver has only one second. Is that enough?', 'Let the buzzer beep earlier and the red light come later: two steps of warning.', 'On a wet road a car needs about double the way to stop. What would you change in the code?'],
    learn: [
      ['Not the distance, but the time', 'A car 50 cm away can be harmless, and one 2 metres away can be dangerous. It depends on how fast the gap shrinks. So the computer asks: will the gap be gone within 2 seconds?', 'sensorNumber'],
      ['Today: cars that brake by themselves', 'A driver needs about one second until the foot is on the brake. In that second a car at 72 km/h drives 20 metres! Modern cars measure the gap with radar and brake on their own.', 'buzzer'],
    ],
    ask: ['The gap is 100 cm and shrinks by 60 cm every second. Is it gone within 2 seconds?', ['Yes, 2 × 60 = 120 is more than 100', 'No, 60 is less than 100', 'You cannot know'], 0, 'After 2 seconds the car has come 120 cm nearer, but there were only 100. Brake!'],
    play: [{ room: { distance: 30 }, secs: 2.5 }, { room: { distance: 200 }, secs: 2.5 }, { room: { distance: 70 }, secs: 1.5 }],
  }),

  // ---------- 5. Exploring Mixtures and their Separation ----------
  book(9, {
    id: 'b9-centrifuge',
    title: 'Centrifuge',
    pieces: [buttons([['D2', 'start']]), motor('D9', 'the centrifuge'), screen],
    code: 'speed up, spin for 5 seconds, slow down, "Done"',
    how: 'Show "Press to start". If pin 2 is pressed: show "Spinning", set pin 9 to 130, wait 1, set pin 9 to 255, wait 5, set pin 9 to 130, wait 1, set pin 9 to 0, show "Done: 2 layers", wait 3.',
    needs: ['if', 'pwm', 'wait', 'lcd', 'c:pressed'],
    loop: [
      lcd(1, 'Press to start'),
      when(pressed('D2'), [lcd(1, 'Spinning'), pwm('D9', 130), wait(1), pwm('D9', 255), wait(5), pwm('D9', 130), wait(1), pwm('D9', 0), lcd(1, 'Done: 2 layers'), wait(3)]),
      wait(0.1),
    ],
    watch: {
      slow: (s) => word(s, 'spinning') && now(s, 'spin') && s.facts.some((f) => /^speed:[1-7]$/.test(f)),
      fast: (s) => ever(s, 'slow') && word(s, 'spinning') && s.facts.some((f) => /^speed:(8|9|10)$/.test(f)),
      slowing: (s) => ever(s, 'fast') && now(s, 'spin') && s.facts.some((f) => /^speed:[1-7]$/.test(f)),
      done: (s) => ever(s, 'slowing') && word(s, 'done') && !now(s, 'spin'),
    },
    tests: [['Slow, fast, slow again, then "Done"', 'Press Start ▶ and tap your button once. Watch the motor and the screen.', ['slow', 'fast', 'slowing', 'done']]],
    explore: ['Why should a centrifuge never stop suddenly?', 'Show the seconds that are left.', 'Do not start when a lid switch is open.'],
    learn: [
      ['Faster than waiting', 'Mud in water sinks by itself, but it takes hours. Spinning very fast presses the heavy bits to the outside with a force many times stronger than gravity. Now it takes minutes.', 'motor'],
      ['In the hospital', 'A blood sample in a centrifuge splits into layers: heavy red cells at the bottom, clear yellow plasma on top. Then each part can be tested.', 'transistor'],
    ],
    ask: ['What can a centrifuge separate?', ['Bits of different density in a liquid', 'Salt that is dissolved in water', 'Two gases in a bottle'], 0, 'It needs bits that are heavier or lighter than the liquid. Dissolved salt stays in the water.'],
    play: [{ secs: 0.5 }, { press: 'D2', secs: 0.3 }, { press: null, secs: 8 }],
  }),
  book(9, {
    id: 'b9-cloudy',
    title: 'Cloudy water tester',
    pieces: [lightSensor(), leds([['D13', 'white', 'the lamp behind the glass']]), screen],
    words: { ldr: { title: '🔦 Light through the glass', ends: ['🥛', '💧'] } },
    code: 'lamp ON, show how clear the water is',
    how: 'Turn pin 13 ON. Set "clear" to A0 ÷ 10 and show "Clear" with it. If clear is more than 80 show "Solution" on line 2. Else, if clear is more than 30 show "Colloid". Else show "Suspension".',
    needs: ['write', 'set', 'if', 'lcd', 'v:analog'],
    loop: [
      on('D13'),
      set('clear', read('A0'), '÷', 10),
      lcd(1, 'Clear', 'clear'),
      when(gt('clear', 80), [lcd(2, 'Solution')], [when(gt('clear', 30), [lcd(2, 'Colloid')], [lcd(2, 'Suspension')])]),
      wait(0.2),
    ],
    watch: {
      clean: (s) => word(s, 'clear', 'solution') && now(s, 'lit') && nowIs(s, 'light') >= 7,
      milky: (s) => word(s, 'clear', 'colloid') && now(s, 'lit') && nowIs(s, 'light') >= 3 && nowIs(s, 'light') <= 7,
      muddy: (s) => word(s, 'clear', 'suspension') && now(s, 'lit') && nowIs(s, 'light') <= 3,
    },
    tests: [['Test clear, milky and muddy water', 'Press Start. Slide from 💧 (salt water) through the middle (milk in water) to 🥛 (very cloudy, muddy).', ['clean', 'milky', 'muddy']]],
    explore: ['Let muddy water stand: how does the number change after an hour?', 'Shine a torch through water with a drop of milk in a dark room. Can you see the beam?', 'Add a red LED: "Do not drink".'],
    learn: [
      ['Three kinds of mixtures', 'In a solution, like salt water, the bits are so small that light passes straight. In a colloid, like milk, bigger bits scatter the light. In a suspension, like muddy water, the bits are so big that they sink.', 'ldr'],
      ['The beam you can see', 'A colloid shows the path of a light beam: the Tyndall effect. You see it when the sun shines through mist. Our meter is a simple model. Clear water can still hold germs, so clear does not mean safe.', 'sensorNumber'],
    ],
    ask: ['Which of these scatters a beam of light?', ['Milk in water', 'Salt in water', 'Sugar in water'], 0, 'Milk is a colloid. Salt and sugar make true solutions.'],
    play: [{ light: 0.95 }, { light: 0.5 }, { light: 0.05 }],
  }),

  // ---------- 6. How Forces Affect Motion ----------
  book(9, {
    id: 'b9-crash',
    title: 'Crash alarm',
    pieces: [sensor('tilt', 'D2', 'tilt sensor (a loose ball)'), leds([['D13', 'red', 'crash']]), buzzer('D8'), buttons([['D3', 'I am OK']])],
    words: { tilt: { title: '🚗 Toy car', on: '💥 Stop suddenly', off: '🚗 Drive on gently' } },
    code: 'a crash starts the alarm, only the button stops it',
    how: 'Use a variable "crash". If pin 2 is HIGH → set crash to 1. If pin 3 is pressed → set crash to 0. If crash = 1 → pins 13 and 8 ON, else → both OFF.',
    needs: ['if', 'set', 'c:high', 'c:pressed'],
    loop: [when(high('D2'), [set('crash', 1)]), when(pressed('D3'), [set('crash', 0)]), choose(eq('crash', 1), ['D13', 'D8']), wait(0.05)],
    watch: {
      drive: (s) => dark(s) && quiet(s) && !now(s, 'tilted'),
      crash: (s) => ever(s, 'drive') && runs(s, 'tilted', 'lit', 'sound'),
      calls: (s) => ever(s, 'crash') && runs(s, 'lit', 'sound') && !now(s, 'tilted') && !held(s),
      fine: (s) => ever(s, 'calls') && dark(s) && quiet(s),
    },
    tests: [
      ['A sudden stop starts the alarm, and it goes on', 'Press Start, then "Stop suddenly", then "Drive on gently". The alarm must keep calling for help.', ['drive', 'crash', 'calls']],
      ['"I am OK" ends it', 'Press the button.', ['fine']],
    ],
    explore: ['Wait 10 seconds before the buzzer starts, so that the driver can say "I am OK".', 'Show "Send help!" on a screen.', 'Put a coin on a toy car and stop it suddenly. What does the coin do?'],
    learn: [
      ['Things like to go on', 'When a car stops suddenly, the things inside keep moving forward. This is inertia, and it is Newton’s first law. That is why we wear seat belts.', 'analogDigital'],
      ['A ball as a crash sensor', 'The small ball in our sensor rolls on when the car stops, and closes a contact. The first airbag sensors used a ball or a small mass in just this way. Today a tiny chip measures the sudden change of speed.', 'doorbell'],
    ],
    ask: ['Why do you fall forward when a bus brakes hard?', ['Your body keeps moving because of inertia', 'The bus pushes you forward', 'The air pulls you'], 0, 'The bus slows down, but your body keeps its speed until something stops it.'],
    play: [{ secs: 0.5 }, { room: { tilted: true } }, { room: { tilted: false } }, { press: 'D3', secs: 0.3 }, { press: null }],
  }),

  // ---------- 7. Work, Energy, and Simple Machines ----------
  book(9, {
    id: 'b9-gate',
    title: 'Lever gate',
    pieces: [buttons([['D2', 'a car comes']]), servo('D9', 'the long bar'), leds([['D13', 'green', 'go'], ['D12', 'red', 'stop']])],
    code: 'button → the bar goes up slowly, waits, comes down',
    how: 'Turn pin 12 ON. If pin 2 is pressed: repeat 9 times: change "bar" by 10, turn the servo on pin 9 to bar, wait 0.1. Then pin 12 OFF, pin 13 ON, wait 3, pin 13 OFF, pin 12 ON. Repeat 9 times with −10 to bring the bar down.',
    needs: ['if', 'repeat', 'servo', 'var', 'c:pressed'],
    setup: [turn('D9', 0)],
    loop: [
      on('D12'),
      when(pressed('D2'), [repeat(9, add('bar', 10), turn('D9', 'bar'), wait(0.1)), off('D12'), on('D13'), wait(3), off('D13'), on('D12'), repeat(9, add('bar', -10), turn('D9', 'bar'), wait(0.1))]),
      wait(0.05),
    ],
    watch: {
      shut: (s) => runs(s, 'litOnly:red', 'code:servo') && angle(s) >= 0 && angle(s) <= 10,
      rising: (s) => ever(s, 'shut') && runs(s, 'litOnly:red') && angle(s) >= 30 && angle(s) <= 60,
      open: (s) => ever(s, 'rising') && runs(s, 'litOnly:green') && angle(s) >= 80,
      shutAgain: (s) => ever(s, 'open') && runs(s, 'litOnly:red') && angle(s) >= 0 && angle(s) <= 10,
    },
    tests: [['Red and shut, up, green, down, red', 'Press Start and tap the button once. Green may only come when the bar is right up.', ['shut', 'rising', 'open', 'shutAgain']]],
    explore: ['Add a distance sensor, so the bar never comes down on a car.', 'Count the cars on a screen.', 'Put a ruler on a pencil: where must you push to lift a book most easily?'],
    learn: [
      ['Levers make it easy', 'A lever turns around a fixed point, the fulcrum. A small push far from the fulcrum can lift a heavy load close to it. You push less, but you must move further. The work stays the same.', 'servo'],
      ['The weight behind', 'A real barrier has a heavy block on its short end. It balances the long bar, so a small motor is enough.', 'motor'],
    ],
    ask: ['Where should you push a lever to lift a load easily?', ['Far from the fulcrum', 'Right at the fulcrum', 'It makes no difference'], 0, 'A longer arm needs less force.'],
    play: [{ secs: 0.4 }, { press: 'D2', secs: 0.3 }, { press: null, secs: 6 }],
  }),
  book(9, {
    id: 'b9-energy',
    title: 'Energy meter',
    pieces: [buttons([['D2', 'lamp']]), leds([['D13', 'red', 'the lamp']]), screen],
    code: 'lamp on → add 45 mJ each second',
    how: 'If pin 2 is pressed: turn pin 13 ON, wait 1, change "energy" by 45. Else: turn pin 13 OFF. Show "Energy mJ" with energy. Wait 0.05.',
    needs: ['if', 'var', 'lcd', 'wait', 'c:pressed'],
    loop: [when(pressed('D2'), [on('D13'), wait(1), add('energy', 45)], [off('D13')]), lcd(1, 'Energy mJ', 'energy'), wait(0.05)],
    watch: {
      none: (s) => word(s, 'energy') && shows(s, 0) && dark(s),
      uses: (s) => ever(s, 'none') && word(s, 'energy') && now(s, 'lit') && shown(s).some((x) => x >= 90),
      rests: (s) => ever(s, 'uses') && word(s, 'energy') && dark(s) && shown(s).some((x) => x >= 90),
    },
    tests: [['The number grows only while the lamp is on', 'Press Start. Hold the button for 3 seconds, then let go. The number must stop growing, but stay.', ['none', 'uses', 'rests']]],
    explore: ['Add a second lamp: the energy must now grow twice as fast.', 'Show the cost, if 1000 mJ cost 1 rupee. (Real electricity is far cheaper!)', 'Read the electricity meter at home today and tomorrow. How many units did you use?'],
    learn: [
      ['Power and energy', 'Power tells how fast energy is used: energy = power × time. Our red LED with its resistor takes about 9 mA at 5 V. That is 5 × 9 = 45 milliwatts, so 45 millijoules each second.', 'resistor'],
      ['Energy only changes its form', 'The energy is not lost. In the lamp it turns into light and a little heat. Energy cannot be made or destroyed: that is the law of conservation of energy.', 'heat'],
    ],
    ask: ['A 45 mW lamp is on for 10 seconds. How much energy does it use?', ['450 mJ', '4.5 mJ', '55 mJ'], 0, 'Energy = power × time = 45 × 10 = 450 mJ.'],
    play: [{ secs: 0.5 }, { press: 'D2', secs: 3.5 }, { press: null, secs: 1.5 }],
  }),

  // ---------- 8. Journey Inside the Atom ----------
  book(9, {
    id: 'b9-shells',
    title: 'Electron shell lights',
    pieces: [leds(SHELLS.map(([p, c], i) => [p, c, i === 0 ? 'K shell' : i === 2 ? 'L shell' : undefined])), screen],
    code: 'fill the K shell first (2), then the L shell',
    how: 'Change "count" by 1, show "Electrons" with count, turn pin 13 ON and wait 1. Do the same for 12 (the K shell is full), then 11, 8, 7 and 4 (the L shell). Wait 2, turn all OFF and set count to 0.',
    needs: ['lcd', 'var', 'write', 'wait'],
    loop: [...SHELLS.flatMap(([p]) => [add('count', 1), lcd(1, 'Electrons', 'count'), on(p), wait(1)]), wait(2), ...SHELLS.map(([p]) => off(p)), set('count', 0), wait(0.5)],
    watch: {
      kFull: (s) => word(s, 'electrons') && shows(s, 2) && litNow(s) === 2 && now(s, 'litOnly:blue'),
      lithium: (s) => ever(s, 'kFull') && shows(s, 3) && litNow(s) === 3 && now(s, 'lit:green'),
      carbon: (s) => ever(s, 'lithium') && shows(s, 6) && litNow(s) === 6,
    },
    tests: [['K shell first, then L: up to 6 electrons', 'Press Start and count along. The two blue lights (K) must fill before the first green one (L).', ['kFull', 'lithium', 'carbon']]],
    explore: ['Show the name of the atom: 1 hydrogen, 2 helium, 3 lithium…', 'How many LEDs would the full L shell need?', 'Place the LEDs on the board in two rings around a middle point.'],
    learn: [
      ['Shells around the nucleus', 'In the middle of an atom is the tiny nucleus with protons and neutrons. The electrons are in shells around it. The K shell holds up to 2 electrons, the L shell up to 8.', 'parallel'],
      ['This is a model', 'Six lights are the six electrons of a carbon atom. Real electrons are not little balls on rings: they are more like a cloud. And the atom is almost completely empty space.', 'loopFlow'],
    ],
    ask: ['How many electrons can the K shell hold?', ['2', '8', '6'], 0, 'The first shell is full with 2 electrons.'],
    play: [{ secs: 7.5 }],
  }),
  book(9, {
    id: 'b9-atom',
    title: 'Atom builder',
    pieces: [buttons([['D2', 'add a proton']]), screen],
    code: 'count the protons and show the atom’s name',
    how: 'If pin 2 is pressed → change "protons" by 1 (after 6 go back to 1). Show "Protons" with protons. If protons = 1 show "Hydrogen" on line 2, 2 "Helium", 3 "Lithium", 4 "Beryllium", 5 "Boron", 6 "Carbon". Wait 0.4.',
    needs: ['if', 'var', 'lcd', 'c:pressed'],
    loop: [
      when(pressed('D2'), [add('protons', 1), when(gt('protons', 6), [set('protons', 1)])]),
      lcd(1, 'Protons', 'protons'),
      when(eq('protons', 0), [lcd(2, 'Press the button')]),
      ...ATOMS.map((name, i) => when(eq('protons', i + 1), [lcd(2, name)])),
      wait(0.4),
    ],
    watch: Object.fromEntries(ATOMS.map((name, i): [string, Watch] => [`atom${i + 1}`, (s) => (i === 0 || ever(s, `atom${i}`)) && shows(s, i + 1) && word(s, name.toLowerCase())])),
    tests: [['Build all six atoms, from hydrogen to carbon', 'Press Start, then press the button once for each new proton.', ATOMS.map((_, i) => `atom${i + 1}`)]],
    explore: ['Go on to neon (10 protons).', 'Show the mass number: carbon usually has 6 neutrons too, so 12.', 'Carbon can also have 8 neutrons: that is an isotope, carbon-14.'],
    learn: [
      ['Protons give the name', 'The number of protons is the atomic number. It decides which element it is. Every atom with 6 protons is carbon, with 7 it would be nitrogen.', 'variable'],
      ['The other particles', 'An atom has as many electrons as protons, so it is neutral. Neutrons have no charge. They add mass and help to hold the nucleus together.', 'loop'],
    ],
    ask: ['An atom has 2 protons. What is it?', ['Helium', 'Hydrogen', 'Carbon'], 0, 'Atomic number 2 is helium.'],
    play: [{ secs: 0.5 }, ...ATOMS.flatMap(() => [{ press: 'D2', secs: 0.4 }, { press: null, secs: 0.6 }])],
  }),

  // ---------- 9. Atomic Foundations of Matter ----------
  book(9, {
    id: 'b9-molecule',
    title: 'Molecule recipe',
    pieces: [buttons([['D2', 'hydrogen'], ['D3', 'oxygen'], ['D4', 'empty']]), screen, leds([['D13', 'green', 'water!']])],
    code: 'count H and O, green when it is exactly water',
    how: 'If pin 2 is pressed → change "hydro" by 1. If pin 3 is pressed → change "oxy" by 1. If pin 4 is pressed → set both to 0. Show "H atoms" and "O atoms". Turn pin 13 OFF. If hydro = 2: if oxy = 1 → turn pin 13 ON. Wait 0.4.',
    needs: ['if', 'var', 'lcd', 'c:pressed'],
    loop: [
      when(pressed('D2'), [add('hydro', 1)]),
      when(pressed('D3'), [add('oxy', 1)]),
      when(pressed('D4'), [set('hydro', 0), set('oxy', 0)]),
      lcd(1, 'H atoms', 'hydro'),
      lcd(2, 'O atoms', 'oxy'),
      when(eq('hydro', 2), [choose(eq('oxy', 1), ['D13'])], [off('D13')]),
      wait(0.4),
    ],
    watch: {
      empty: (s) => word(s, 'atoms') && dark(s) && shown(s).every((x) => x === 0),
      notYet: (s) => ever(s, 'empty') && word(s, 'atoms') && dark(s) && shown(s).some((x) => x > 0),
      water: (s) => ever(s, 'notYet') && word(s, 'atoms') && now(s, 'lit:green') && shown(s).includes(2) && shown(s).includes(1),
      tooMuch: (s) => ever(s, 'water') && word(s, 'atoms') && dark(s) && shown(s).some((x) => x >= 2),
    },
    tests: [['Make water, then add one atom too many', 'Press Start. Add 2 hydrogen and 1 oxygen: green! Add one more oxygen: now it is no longer water.', ['empty', 'notYet', 'water', 'tooMuch']]],
    explore: ['Two hydrogen and two oxygen make hydrogen peroxide, H₂O₂. Show its name.', 'Add a carbon button and make CO₂.', 'Build water with balls of clay and sticks.'],
    learn: [
      ['Atoms join to molecules', 'Two or more atoms that hold together make a molecule. Water is H₂O: two hydrogen atoms and one oxygen atom. One atom more or less gives something quite different.', 'parallel'],
      ['Reading a formula', 'The small number stands behind the atom it counts. CO₂ has one carbon and two oxygen atoms. No number means one.', 'lcd'],
    ],
    ask: ['How many atoms are in one molecule of H₂O?', ['3', '2', '1'], 0, 'Two hydrogen atoms and one oxygen atom: 3 in all.'],
    play: [{ secs: 0.5 }, { press: 'D2', secs: 0.4 }, { press: null, secs: 0.6 }, { press: 'D2', secs: 0.4 }, { press: null, secs: 0.6 }, { press: 'D3', secs: 0.4 }, { press: null, secs: 0.6 }, { press: 'D3', secs: 0.4 }, { press: null, secs: 0.6 }],
  }),
  book(9, {
    id: 'b9-ratio',
    title: 'Ratio checker',
    pieces: [knob('A0', 'grams of oxygen'), screen, leds([['D13', 'green', 'right ratio'], ['D12', 'red', 'wrong']])],
    code: 'oxygen ÷ 10 g hydrogen: is the ratio 8?',
    how: 'There are always 10 g of hydrogen. Set "oxy" to A0 ÷ 10 (0 to 102 g). Set "ratio" to oxy ÷ 10. Show "Oxygen g" and "Ratio". If ratio is more than 7.5: if ratio is less than 8.5 → green ON, red OFF, else → red. Else → red ON, green OFF.',
    needs: ['set', 'if', 'lcd', 'v:analog'],
    loop: [
      set('oxy', read('A0'), '÷', 10),
      set('ratio', 'oxy', '÷', 10),
      lcd(1, 'Oxygen g', 'oxy'),
      lcd(2, 'Ratio', 'ratio'),
      when(gt('ratio', 7.5), [choose(lt('ratio', 8.5), ['D13'], ['D12'])], [on('D12'), off('D13')]),
      wait(0.2),
    ],
    watch: {
      right: (s) => word(s, 'oxygen', 'ratio') && now(s, 'litOnly:green') && shown(s).some((x) => x >= 75 && x <= 85),
      little: (s) => word(s, 'oxygen', 'ratio') && now(s, 'litOnly:red') && !shown(s).some((x) => x >= 75),
      much: (s) => word(s, 'oxygen', 'ratio') && now(s, 'litOnly:red') && shown(s).some((x) => x >= 85),
    },
    tests: [['Too little, just right, too much', 'Press Start and turn the knob slowly. Find the place where the green light comes on: about 80 g of oxygen for 10 g of hydrogen.', ['little', 'right', 'much']]],
    explore: ['What is left over when there are 100 g of oxygen?', 'Check carbon dioxide: 3 g of carbon need 8 g of oxygen.', 'Add a second knob for the hydrogen.'],
    learn: [
      ['Always the same ratio', 'Water from a river, from ice or from a lab: hydrogen and oxygen are always in the ratio 1 to 8 by mass. This is the law of constant proportions.', 'sensorNumber'],
      ['Why 1 to 8?', 'One oxygen atom is about 16 times as heavy as one hydrogen atom. Water has two hydrogen atoms (2) for one oxygen atom (16). And 2 to 16 is the same as 1 to 8.', 'variable'],
    ],
    ask: ['How much oxygen joins with 2 g of hydrogen to make water?', ['16 g', '8 g', '2 g'], 0, '2 × 8 = 16 g. Together they make 18 g of water.'],
    play: [{ knob: 0.3 }, { knob: 0.78 }, { knob: 1 }],
  }),

  // ---------- 11. Reproduction: How Life Continues ----------
  book(9, {
    id: 'b9-seedbox',
    title: 'Seed growing box',
    pieces: [sensor('soil', 'A0'), sensor2(), pump('D7'), leds([['D13', 'red', 'warm lamp']])],
    code: 'dry → pump, cold → warm lamp',
    how: 'If A0 is less than 300 → pin 7 ON. If A0 is more than 600 → pin 7 OFF. If the temperature on A1 is less than 20 → pin 13 ON, else → pin 13 OFF.',
    needs: ['if', 'v:analog', 'v:temp'],
    loop: [when(lt(read('A0'), 300), [on('D7')]), when(gt(read('A0'), 600), [off('D7')]), choose(lt(temp('A1'), 20), ['D13']), wait(0.1)],
    watch: {
      water: (s) => runs(s, 'pumping') && nowIs(s, 'soil') <= 5,
      enough: (s) => ever(s, 'water') && runs(s) && !now(s, 'pumping') && nowIs(s, 'soil') >= 5,
      warm: (s) => runs(s, 'lit:red') && nowIs(s, 'temp') <= 20,
      fine: (s) => dark(s) && !now(s, 'pumping') && nowIs(s, 'temp') >= 20 && nowIs(s, 'soil') >= 4,
    },
    tests: [
      ['Dry soil gets water, and then it stops', 'Press Start and make the soil dry (below 25%). The pump must start, and stop again by itself.', ['water', 'enough']],
      ['Cold: the lamp warms. Just right: all off', 'Cool the box below 20 °C, then warm it again.', ['warm', 'fine']],
    ],
    explore: ['Show both numbers on a screen.', 'Count the days with a variable.', 'Put seeds on wet cotton: one in the light, one in the dark. Which one sprouts?'],
    learn: [
      ['What a seed needs', 'A seed holds a tiny plant and food for its first days. To wake up (germinate) it needs water, air and warmth. Most seeds do not need light yet: they still live from their store.', 'smartHome'],
      ['From flower to seed', 'Pollen lands on a flower and joins with an egg cell inside: fertilisation. The egg becomes the seed, and the ovary around it becomes the fruit.', 'relay'],
    ],
    ask: ['What does a seed NOT need to sprout?', ['Light (for most seeds)', 'Water', 'Air'], 0, 'Most seeds sprout in dark soil. The young plant needs light afterwards.'],
    play: [{ room: { moisture: 0.2, temp: 25 }, secs: 4 }, { room: { temp: 12 } }, { room: { temp: 26 } }],
  }),
  book(9, {
    id: 'b9-incubator',
    title: 'Egg incubator',
    pieces: [sensor('temp', 'A0'), heater('D7'), screen],
    heater: true,
    words: { temp: { title: '🥚 Temperature of the eggs', range: [20, 42] } },
    code: 'keep it between 37 and 38 °C',
    how: 'Show "Eggs C" with the temperature. If it is less than 37 → pin 7 ON. If it is more than 38 → pin 7 OFF. On line 2 show "Too hot!" above 39, else "All is well".',
    needs: ['if', 'lcd', 'v:temp'],
    loop: [lcd(1, 'Eggs C', temp()), when(lt(temp(), 37), [on('D7')]), when(gt(temp(), 38), [off('D7')]), when(gt(temp(), 39), [lcd(2, 'Too hot!')], [lcd(2, 'All is well')]), wait(0.1)],
    watch: {
      heats: (s) => runs(s, 'relayOn') && nowIs(s, 'temp') <= 37,
      off1: (s) => ever(s, 'heats') && runs(s) && !now(s, 'relayOn') && nowIs(s, 'temp') >= 37 && nowIs(s, 'temp') <= 39,
      on2: (s) => ever(s, 'off1') && runs(s, 'relayOn') && nowIs(s, 'temp') >= 36 && nowIs(s, 'temp') <= 38,
      warns: (s) => word(s, 'hot') && nowIs(s, 'temp') >= 39 && !now(s, 'relayOn'),
    },
    tests: [
      ['It heats, stops, and heats again', 'Press Start and wait, or slide to 36 °C to save time. Then leave it alone: the heater must go off above 38 °C and on again below 37 °C.', ['heats', 'off1', 'on2']],
      ['Too hot: it warns and stays off', 'Slide the temperature above 39 °C.', ['warns']],
    ],
    explore: ['Turn the eggs with a servo every few seconds, as a hen does.', 'Count 21 days on the screen: then the chicks hatch.', 'Eggs also need moist air. Which sensor could watch that?'],
    learn: [
      ['Warm for 21 days', 'A hen sits on her eggs and keeps them near 37.5 °C. Inside, one cell divides again and again and becomes a chick. Too cold or too hot, and it stops.', 'heat'],
      ['This is a model', 'Our heater is only a red light, so do not use it for real eggs. But real incubators do work this way: measure, compare, switch, all day and night.', 'relay'],
    ],
    ask: ['Why does the incubator use two temperatures, 37 and 38?', ['So the heater does not switch all the time', 'One is for the hen', 'Because of the two pins'], 0, 'Between the two nothing changes, and the heater gets a rest.'],
    play: [{ room: { temp: 35 }, secs: 6 }, { room: { temp: 41 }, secs: 1 }],
  }),

  // ---------- 12. Patterns in Life: Diversity and Classification ----------
  book(9, {
    id: 'b9-key',
    title: 'Yes/no animal key',
    pieces: [screen, buttons([['D2', 'yes'], ['D3', 'no']])],
    code: 'each answer leads to the next question or a name',
    how: 'A variable "ask" says which question is shown: 0 "Has feathers?", 1 "Has fur?", 2 "Has moist skin?". Yes → show "It is a bird", "It is a mammal" or "It is a frog", wait 2, and set ask to 0. No → change ask by 1. After the last no show "It is a reptile", wait 2, set ask to 0.',
    needs: ['if', 'var', 'lcd', 'c:pressed'],
    loop: [
      ...(
        [
          ['Has feathers?', 'It is a bird'],
          ['Has fur?', 'It is a mammal'],
          ['Has moist skin?', 'It is a frog'],
        ] as const
      ).flatMap(([question, answer], i) => [
        when(eq('ask', i), [
          lcd(1, question),
          when(pressed('D2'), [lcd(1, answer), wait(2), set('ask', 0)], [when(pressed('D3'), [add('ask', 1), wait(0.5)])]),
        ]),
      ]),
      when(gt('ask', 2), [lcd(1, 'It is a reptile'), wait(2), set('ask', 0)]),
      lcd(2, 'Yes or no?'),
      wait(0.05),
    ],
    watch: {
      bird: (s) => word(s, 'it', 'bird'),
      askFur: (s) => word(s, 'has', 'fur') && !now(s, 'press:D2'),
      mammal: (s) => ever(s, 'askFur') && word(s, 'it', 'mammal'),
      askSkin: (s) => word(s, 'has', 'moist'),
      reptile: (s) => ever(s, 'askSkin') && word(s, 'it', 'reptile'),
    },
    tests: [
      ['Find a parrot and a dog', 'Press Start. For the parrot answer yes at feathers. For the dog: no, then yes at fur. (Tap the buttons shortly.)', ['bird', 'mammal']],
      ['Find a lizard', 'Answer no, no, no.', ['reptile']],
    ],
    explore: ['Add fish: "Has fins?"', 'Think of an animal and let a friend find it with your key.', 'Make a key for things in your school bag.'],
    learn: [
      ['Sorting by questions', 'Scientists use keys like this to name a living thing. Each question splits the group in two, until only one name is left. Good questions can be answered by looking.', 'blocks'],
      ['Groups of vertebrates', 'Animals with a backbone are fish, amphibians, reptiles, birds and mammals. Our key is short: it leaves out fish, so it only fits animals with legs or wings, and snakes.', 'loopFlow'],
    ],
    ask: ['A bat has wings and fur. What is it?', ['A mammal', 'A bird', 'A reptile'], 0, 'Bats have fur and feed milk to their young, so they are mammals. Wings alone do not make a bird.'],
    play: [
      { secs: 0.4 },
      { press: 'D2', secs: 0.3 },
      { press: null, secs: 2.5 },
      { press: 'D3', secs: 0.3 },
      { press: null, secs: 0.7 },
      { press: 'D2', secs: 0.3 },
      { press: null, secs: 2.5 },
      ...[1, 2, 3].flatMap(() => [{ press: 'D3', secs: 0.3 }, { press: null, secs: 0.7 }]),
      { secs: 1 },
    ],
  }),
  book(9, {
    id: 'b9-cards',
    title: 'Species ID cards',
    pieces: [cardReader, screen],
    cards: [{ emoji: '🐯', name: 'Tiger' }, { emoji: '🦅', name: 'Eagle' }, { emoji: '🐸', name: 'Frog' }],
    code: 'the card’s number → name and group',
    how: 'If card number = 101 show "Tiger" and "Mammal". If it is 102 show "Eagle" and "Bird". If it is 999 show "Frog" and "Amphibian". If it is 0 show "Hold a card" and "on the reader".',
    needs: ['if', 'lcd', 'v:card'],
    loop: [
      ...(
        [
          [101, 'Tiger', 'Mammal'],
          [102, 'Eagle', 'Bird'],
          [999, 'Frog', 'Amphibian'],
          [0, 'Hold a card', 'on the reader'],
        ] as const
      ).map(([id, name, group]) => when(eq(card, id), [lcd(1, name), lcd(2, group)])),
      wait(0.2),
    ],
    watch: {
      tiger: (s) => now(s, 'card:101') && word(s, 'tiger', 'mammal'),
      eagle: (s) => now(s, 'card:102') && word(s, 'eagle', 'bird'),
      frog: (s) => now(s, 'card:999') && word(s, 'frog', 'amphibian'),
    },
    tests: [['All three cards show the right name and group', 'Press Start and tap each card in the corner.', ['tiger', 'eagle', 'frog']]],
    explore: ['Show the scientific name of the tiger: Panthera tigris.', 'Open a "nature box" with a servo only for the frog card.', 'Make real cards for five plants near your school.'],
    learn: [
      ['One name for the whole world', 'A tiger has hundreds of names in different languages. Its scientific name, Panthera tigris, is the same everywhere. The first word is the genus, the second the species.', 'lcd'],
      ['From big groups to small', 'Kingdom, phylum, class, order, family, genus, species: each step is a smaller group with more in common. The tiger and the lion share the genus Panthera.', 'variable'],
    ],
    ask: ['Which two words make a scientific name?', ['Genus and species', 'Kingdom and class', 'Family and colour'], 0, 'For example Homo sapiens: that is us.'],
    play: [{ room: { card: 101 }, secs: 1 }, { room: { card: 102 }, secs: 1 }, { room: { card: 999 }, secs: 1 }, { room: { card: 0 } }],
  }),

  // ---------- 13. Earth as a System: Energy, Matter, and Life ----------
  book(9, {
    id: 'b9-air',
    title: 'Air quality light',
    pieces: [sensor('gas', 'A0'), leds([['D13', 'green', 'clean'], ['D12', 'yellow', 'so-so'], ['D11', 'red', 'bad']])],
    words: { gas: { title: '🏭 Smoke in the air', ends: ['🌳', '🏭'] } },
    code: 'small number: green, middle: yellow, big: red',
    how: 'If A0 is less than 300 → only green ON. Else, if A0 is less than 600 → only yellow ON. Else → only red ON.',
    needs: ['if', 'v:analog'],
    loop: [when(lt(read('A0'), 300), [on('D13'), off('D12'), off('D11')], [when(lt(read('A0'), 600), [off('D13'), on('D12'), off('D11')], [off('D13'), off('D12'), on('D11')])])],
    watch: {
      clean: (s) => runs(s, 'litOnly:green') && nowIs(s, 'gas') <= 3,
      soso: (s) => runs(s, 'litOnly:yellow') && nowIs(s, 'gas') >= 2 && nowIs(s, 'gas') <= 7,
      bad: (s) => runs(s, 'litOnly:red') && nowIs(s, 'gas') >= 6,
    },
    tests: [['Clean, so-so and bad air', 'Press Start and slide slowly from 🌳 to 🏭.', ['clean', 'soso', 'bad']]],
    explore: ['Show the number on a screen.', 'Switch on a fan when it is red.', 'Look up the air quality (AQI) of your town today. Which colour is it?'],
    learn: [
      ['One blanket of air', 'Smoke from traffic, factories and burning fields spreads with the wind. Air, water, rock and living things are parts of one system: what one part does, the others feel.', 'smartHome'],
      ['What our sensor can do', 'A cheap gas sensor gives a hint, not an exact value. Real stations measure the very fine dust (PM2.5) that goes deep into our lungs.', 'sensorNumber'],
    ],
    ask: ['Why does smoke from one town matter to the next one?', ['Wind carries it over', 'It does not matter', 'Smoke stays where it is made'], 0, 'Air has no borders.'],
    play: [{ room: { gas: 0.05 } }, { room: { gas: 0.4 } }, { room: { gas: 0.9 } }],
  }),
  book(9, {
    id: 'b9-watercycle',
    title: 'Water cycle model',
    pieces: [leds(WATER.map(([p, c, what]) => [p, c, what.toLowerCase()])), screen],
    code: 'one light and one name after the other, forever',
    how: 'Show "Evaporation", turn pin 13 ON, wait 1.5, turn it OFF. Do the same for "Condensation" (12), "Rain" (11) and "Flowing back" (8).',
    needs: ['lcd', 'write', 'wait'],
    loop: WATER.flatMap(([p, , what]) => [lcd(1, what), on(p), wait(1.5), off(p)]),
    watch: {
      ...Object.fromEntries(WATER.map(([, c, what], i): [string, Watch] => [`water${i}`, (s) => (i === 0 || ever(s, `water${i - 1}`)) && word(s, ...what.toLowerCase().split(' ')) && litNow(s) === 1 && now(s, `lit:${c}`)])),
      again: (s) => ever(s, 'water3') && word(s, 'evaporation') && now(s, 'litOnly:yellow'),
    },
    tests: [['Four steps in the right order, then again', 'Press Start and watch one whole round. A cycle has no end: after the last light the first one comes again.', [...WATER.map((_, i) => `water${i}`), 'again']]],
    explore: ['Start the cycle only when the sun shines (light sensor).', 'Make it run faster when it is hot.', 'Put a cold plate over a cup of warm water. Which steps do you see?'],
    learn: [
      ['Water travels', 'The Sun warms the sea and water evaporates. High up it cools and condenses into tiny drops: clouds. They grow and fall as rain. Rivers and the ground bring the water back.', 'loopFlow'],
      ['This is a model', 'The lights show the order. In nature all steps happen at the same time in different places, and some water stays in ice or deep in the ground for thousands of years.', 'heat'],
    ],
    ask: ['What gives the energy for the water cycle?', ['The Sun', 'The Moon', 'The clouds'], 0, 'Sunlight makes the water evaporate.'],
    play: [{ secs: 8 }],
  }),
]

// the second sensor of the seed box: a temperature sensor on A1
function sensor2() {
  const p = sensor('temp', 'A1')
  return { ...p, plan: { roles: { warmth: { type: 'temp' as const } }, nets: [['warmth.vcc', 'B.PWR'], ['warmth.gnd', 'B.GND'], ['warmth.out', 'B.A1']] } }
}
