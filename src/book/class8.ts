import { add, angle, book, buttons, buzzer, choose, dark, eq, ever, gt, heater, held, high, hush, knob, lcd, leds, lightSensor, litNow, lt, motor, near, now, nowIs, off, on, pressed, pwm, quiet, quiz, read, relayMagnet, repeat, runs, screen, sensor, servo, set, shown, shows, speed, temp, tone, turn, wait, when, word } from './kit'
import type { BookMission, Piece } from './kit'

// ======================================================================
// 📖 Class 8, NCERT Curiosity: the missions of its chapters (our own words and ideas).
// ======================================================================

// two lamps side by side on one battery, each with its own resistor
const twoLamps: Piece = {
  parts: ['battery', 'led', 'resistor'],
  plan: {
    roles: { bat: { type: 'battery' }, l1: { type: 'led', color: 'red' }, l2: { type: 'led', color: 'red' }, r1: { type: 'resistor', ohms: 330 }, r2: { type: 'resistor', ohms: 330 } },
    nets: [['bat.pos', 'r1.a', 'r2.a'], ['r1.b', 'l1.anode'], ['r2.b', 'l2.anode'], ['l1.cathode', 'l2.cathode', 'bat.neg']],
  },
  label: 'Wire two equal lamps side by side on one battery',
  hint: 'Make two loops on the same battery: battery + → resistor → LED long leg, short leg → battery −. Two red LEDs, two 330Ω resistors.',
  ok: (s) => s.ledCount === 2 && s.resistorCount === 2 && now(s, 'litCount:2'),
}
const crane: Piece = {
  parts: ['battery', 'button', 'emagnet'],
  plan: { roles: { bat: { type: 'battery' }, btn: { type: 'button' }, mag: { type: 'emagnet' } }, nets: [['bat.pos', 'btn.a'], ['btn.b', 'mag.a'], ['mag.b', 'bat.neg']] },
  label: 'Wire battery → button → electromagnet → battery',
  hint: 'Battery + → button, the button’s other side → electromagnet, and its other leg → battery −.',
  ok: (s) => now(s, 'has:button', 'magnetWired'),
}
const HOT = ['D13', 'D12', 'D11']

export const CLASS_8: BookMission[] = [
  // ---------- 1. Exploring the Investigative World of Science ----------
  book(8, {
    id: 'b8-fairtest',
    title: 'Fair test',
    board: null,
    pieces: [twoLamps],
    resistorValues: [330, 1000, 2200, 4700],
    watch: {
      same: (s) => s.ledCount === 2 && s.resistorCount === 2 && now(s, 'litCount:2', 'litOnly:red', 'brightLit') && !now(s, 'softLit'),
      changed: (s) => ever(s, 'same') && s.resistorCount === 2 && now(s, 'litCount:2', 'litOnly:red', 'brightLit', 'softLit'),
    },
    tests: [
      ['First both lamps are equally bright', 'Press Start. Same battery, same colour, same resistor: both lamps must look the same.', ['same']],
      ['Change ONE resistor and compare', 'Tap one resistor and choose 2.2kΩ or 4.7kΩ. Leave the other lamp alone: it shows what would have happened without a change.', ['changed']],
    ],
    explore: ['Now make the resistors equal again and change only the colour of one LED.', 'Change both resistors. Why can you no longer tell what your change did?', 'Plan a fair test for a plant: does more water make it grow faster?'],
    learn: [
      ['What is a fair test?', 'Change one thing, watch one thing, and keep all the rest the same. The thing you change here is the resistor. The thing you watch is the brightness. Battery and colour stay the same.', 'parallel'],
      ['The control', 'The lamp you did not touch is the control. Without it, you might think the battery had become weak. Scientists always want something to compare with.', 'resistor'],
    ],
    ask: ['What is the control in this test?', ['The lamp you did not change', 'The lamp with the new resistor', 'The battery'], 0, 'The control shows what happens without your change.'],
    play: [{ secs: 0.1 }, { ohms: [330, 2200], secs: 0.1 }],
  }),

  // ---------- 2. The Invisible Living World ----------
  book(8, {
    id: 'b8-curd',
    title: 'Curd warmer',
    pieces: [sensor('temp', 'A0'), heater('D7', 'warmer'), screen],
    heater: true,
    words: { temp: { title: '🥛 Temperature of the milk' } },
    code: 'below 38 °C → warmer ON, above 42 °C → OFF',
    how: 'Show "Milk C" with the temperature. If it is less than 38 → turn pin 7 ON. If it is more than 42 → turn pin 7 OFF. In between, change nothing.',
    needs: ['if', 'lcd', 'v:temp'],
    loop: [lcd(1, 'Milk C', temp()), when(lt(temp(), 38), [on('D7')]), when(gt(temp(), 42), [off('D7')]), wait(0.2)],
    watch: {
      warms: (s) => runs(s, 'relayOn') && nowIs(s, 'temp') < 38,
      rests: (s) => ever(s, 'warms') && runs(s) && !now(s, 'relayOn') && nowIs(s, 'temp') >= 40,
      warmsAgain: (s) => ever(s, 'rests') && runs(s, 'relayOn') && nowIs(s, 'temp') <= 38 && nowIs(s, 'temp') >= 34,
    },
    tests: [
      ['It warms the milk, then stops above 42 °C', 'Press Start and wait. (Slide the temperature to 36 °C if you do not want to wait so long.) The red LED shows when it warms.', ['warms', 'rests']],
      ['It keeps the milk warm all by itself', 'Do nothing. The milk cools slowly, and below 38 °C the warmer must start again.', ['warmsAgain']],
    ],
    explore: ['Add a timer: curd needs about 6 to 8 hours.', 'Change the two numbers to 39 and 41. How does the warmer behave now?', 'Make curd at home: warm milk, a spoon of old curd, a warm place. What happens in the fridge?'],
    learn: [
      ['Tiny helpers', 'A spoon of curd is full of bacteria called Lactobacillus. In warm milk they multiply and turn it into curd. In cold milk they are slow. In very hot milk they die.', 'heat'],
      ['A thermostat', 'Your program keeps a temperature by switching a heater on and off. An iron, a fridge and an oven do the same. Here the red LED only shows when the (model) warmer is on.', 'relay'],
    ],
    ask: ['Why does curd set faster in a warm place?', ['The bacteria grow faster when it is warm', 'The milk dries out', 'Warm milk has more colour'], 0, 'About 40 °C suits these bacteria well.'],
    play: [{ room: { temp: 35 }, secs: 5 }, { secs: 8 }],
  }),
  book(8, {
    id: 'b8-handwash',
    title: 'Handwash timer',
    pieces: [sensor('irsensor', 'D2'), screen, leds([['D13', 'green', 'clean!']])],
    words: { irsensor: { title: '🖐️ Hands at the basin', on: '🖐️ Start washing', off: '✋ Take the hands away' } },
    code: 'hands there → count to 20, then green',
    how: 'If pin 2 is HIGH: set "sec" to 0, then repeat 20 times: change sec by 1, show "Keep washing" and "Seconds" with sec, wait 1. Then show "Clean hands!", turn pin 13 ON, wait 3, turn it OFF. Else show "Wash your hands".',
    needs: ['if', 'repeat', 'lcd', 'var', 'c:high'],
    loop: [
      when(
        high('D2'),
        [set('sec', 0), lcd(1, 'Keep washing'), repeat(20, add('sec', 1), lcd(2, 'Seconds', 'sec'), wait(1)), lcd(1, 'Clean hands!'), on('D13'), wait(3), off('D13')],
        [lcd(1, 'Wash your hands'), lcd(2, '20 seconds')],
      ),
      wait(0.1),
    ],
    watch: {
      begins: (s) => word(s, 'keep') && shows(s, 2) && dark(s),
      twenty: (s) => ever(s, 'begins') && shows(s, 20) && word(s, 'keep') && dark(s),
      clean: (s) => ever(s, 'twenty') && word(s, 'clean') && now(s, 'lit:green'),
    },
    tests: [['It counts 20 seconds, then shows green', 'Press Start, tap "Start washing" and count along. No green light before 20!', ['begins', 'twenty', 'clean']]],
    explore: ['Start again from 0 if the hands go away too early.', 'Play a little tune while you wash.', 'Say what to rub: palms, backs, between the fingers, nails.'],
    learn: [
      ['Too small to see', 'Bacteria and viruses are far too small for our eyes. Most bacteria are harmless or even useful, but some germs make us ill. They travel on our hands.', 'lcd'],
      ['Why must you wash your hands for 20 seconds?', 'Soap loosens the dirt and fat that germs sit in, and it breaks many of them apart. That needs a little time and rubbing. Then water carries everything away.', 'variable'],
    ],
    ask: ['Why is water alone not enough?', ['Soap loosens the fat that germs stick to', 'Water is too heavy', 'Germs like soap'], 0, 'Soap lifts off the oily dirt, and water washes it away.'],
    play: [{ secs: 0.5 }, { room: { obstacle: true }, secs: 22 }, { room: { obstacle: false } }],
  }),

  // ---------- 3. Health: The Ultimate Treasure ----------
  book(8, {
    id: 'b8-fever',
    title: 'Fever alarm',
    pieces: [sensor('temp', 'A0'), screen, leds([['D13', 'red', 'fever']])],
    words: { temp: { title: '🤒 Body temperature', range: [35, 42] } },
    code: 'more than 38 °C → "Fever" and red light',
    how: 'Show "Body C" with the temperature. If it is more than 38 → show "Fever: rest!" on line 2 and turn pin 13 ON. Else → show "No fever" and turn pin 13 OFF.',
    needs: ['if', 'lcd', 'v:temp'],
    loop: [lcd(1, 'Body C', temp()), when(gt(temp(), 38), [lcd(2, 'Fever: rest!'), on('D13')], [lcd(2, 'No fever'), off('D13')]), wait(0.3)],
    watch: {
      well: (s) => nowIs(s, 'temp') <= 38 && word(s, 'no', 'fever') && near(s, nowIs(s, 'temp')) && dark(s),
      ill: (s) => nowIs(s, 'temp') >= 38 && word(s, 'rest') && near(s, nowIs(s, 'temp')) && now(s, 'lit:red'),
    },
    tests: [['37 °C: no fever. 39 °C: fever', 'Press Start. Set the body temperature to 37 °C, then to 39 °C.', ['well', 'ill']]],
    explore: ['Add a yellow light for 37.5 to 38 °C.', 'Take five readings and show the average.', 'Beep only once when the fever starts, so a sick person can sleep.'],
    learn: [
      ['Why does the body make a fever?', 'A healthy body is close to 37 °C. When germs attack, the body often raises its temperature to fight them. So a fever is a sign, not the illness itself.', 'heat'],
      ['A model, not a doctor', 'This sensor is made for rooms and is not exact enough for people. For real, use a clinical thermometer, tell an adult, and see a doctor if a fever is high or stays.', 'sensorNumber'],
    ],
    ask: ['May you use this circuit to check if someone is ill?', ['No, use a real clinical thermometer', 'Yes, it is very exact', 'Yes, but only at night'], 0, 'Our sensor can be wrong by a degree or two. That is too much for medicine.'],
    play: [{ room: { temp: 37 } }, { room: { temp: 39.5 } }],
  }),
  book(8, {
    id: 'b8-sanitiser',
    title: 'No-touch sanitiser',
    pieces: [sensor('irsensor', 'D2'), servo('D9', 'the pump head')],
    words: { irsensor: { title: '🧴 Under the bottle', on: '🖐️ Hold your hand there', off: '✋ Take your hand away' } },
    code: 'a hand → one press, then wait until it is gone',
    how: 'Use a variable "given". If pin 2 is HIGH and given = 0: turn the servo on pin 9 to 90° (press), wait 0.7, back to 0°, set given to 1. If pin 2 is not HIGH → set given to 0.',
    needs: ['if', 'servo', 'var', 'c:high'],
    setup: [turn('D9', 0)],
    loop: [when(high('D2'), [when(eq('given', 0), [turn('D9', 90), wait(0.7), turn('D9', 0), set('given', 1)])], [set('given', 0)]), wait(0.1)],
    watch: {
      ready: (s) => runs(s, 'code:servo') && angle(s) >= 0 && angle(s) <= 10 && !now(s, 'obstacle'),
      press: (s) => ever(s, 'ready') && runs(s, 'obstacle') && angle(s) >= 80,
      once: (s) => ever(s, 'press') && runs(s, 'obstacle') && angle(s) >= 0 && angle(s) <= 10,
    },
    tests: [['One hand, one press', 'Press Start and hold your hand under the bottle. The servo presses once and goes back, also while your hand is still there.', ['ready', 'press', 'once']]],
    explore: ['Count the hands on a screen. When is the bottle empty?', 'Give two presses for big hands.', 'Where else would "no touch" help? Think of taps, doors and bins.'],
    learn: [
      ['Stop the germs', 'Many illnesses spread when people touch the same things. These are communicable diseases. Clean hands, vaccines and fresh air stop them. Others, like diabetes, do not spread from person to person.', 'analogDigital'],
      ['Once is enough', 'Without the variable "given", the bottle would press again and again while the hand is there. The variable remembers: this hand already had some.', 'variable'],
    ],
    ask: ['What does the variable "given" do?', ['It remembers that this hand already got some', 'It measures the hand', 'It fills the bottle'], 0, 'It is a memory, so each hand gets one press.'],
    play: [{ secs: 0.5 }, { room: { obstacle: true }, secs: 2 }, { room: { obstacle: false } }],
  }),

  // ---------- 4. Electricity: Magnetic and Heating Effects ----------
  book(8, {
    id: 'b8-crane',
    title: 'Electromagnet crane',
    board: null,
    pieces: [crane],
    watch: {
      lift: (s) => s.running && now(s, 'magnetOn', 'pressed'),
      drop: (s) => s.flags.includes('lift') && s.running && !now(s, 'magnetOn') && !now(s, 'pressed'),
    },
    tests: [
      ['Hold the button: the paper clips jump up', 'Press Start and hold the button. The nail becomes a magnet.', ['lift']],
      ['Let go: they fall', 'Let go of the button. No current, no magnet!', ['drop']],
    ],
    explore: ['Swap the two wires of the electromagnet. Does it still lift the clips? Why?', 'Use a 3 V battery. A real magnet would now be weaker.', 'Use a switch instead of the button, so the crane can hold a load while you rest.'],
    learn: [
      ['Current makes a magnet', 'Every wire with a current has a magnetic field around it. Wind the wire into a coil, and the fields add up. Put an iron nail inside, and it gets much stronger.', 'loop'],
      ['A magnet you can switch off', 'Scrapyard cranes lift whole cars this way and drop them with one switch. A stronger current or more turns of wire make a stronger magnet.', 'relay'],
    ],
    ask: ['How can you make an electromagnet stronger?', ['More turns of wire or more current', 'A longer nail made of wood', 'A plastic core'], 0, 'More turns, more current and an iron core all help.'],
    play: [{ press: 'btn1' }, { press: null }],
  }),
  book(8, {
    id: 'b8-cutoff',
    title: 'Heater auto cut-off',
    pieces: [sensor('temp', 'A0'), heater('D7'), buttons([['D2', 'start']])],
    heater: true,
    words: { temp: { title: '🔥 Temperature of the heater' } },
    code: 'the button starts it, 40 °C stops it for good',
    how: 'If pin 2 is pressed → turn pin 7 ON. If the temperature is more than 40 → turn pin 7 OFF. Do not switch it on again by itself!',
    needs: ['if', 'v:temp', 'c:pressed'],
    loop: [when(pressed('D2'), [on('D7')]), when(gt(temp(), 40), [off('D7')]), wait(0.1)],
    watch: {
      off0: (s) => runs(s) && !now(s, 'relayOn') && !held(s),
      heats: (s) => ever(s, 'off0') && runs(s, 'relayOn') && !held(s),
      cut: (s) => ever(s, 'heats') && runs(s) && !now(s, 'relayOn') && nowIs(s, 'temp') >= 39,
      stays: (s) => ever(s, 'cut') && runs(s) && !now(s, 'relayOn') && nowIs(s, 'temp') <= 36,
    },
    tests: [
      ['One press starts it, and it keeps heating', 'Press Start ▶. The heater is off. Tap your button once and let go: the red LED stays on.', ['off0', 'heats']],
      ['Too hot: it cuts off and stays off', 'Wait until it passes 40 °C (or help with the slider). Then let it cool below 36 °C: it must stay off.', ['cut', 'stays']],
    ],
    explore: ['Add a second button to stop it at any time.', 'Beep when it cuts off.', 'Look for the cut-off in real life: an electric kettle clicks off when the water boils.'],
    learn: [
      ['Current makes heat', 'A thin wire gets hot when a large current pushes through it. This heating effect works in irons, kettles and geysers. Their wire is often nichrome, which can glow red without melting.', 'heat'],
      ['Safety first', 'A heater without a cut-off can start a fire. A fuse is a cut-off too: a thin wire that melts when the current is too big. Our heater is only a red LED. Never build with real mains power!', 'relay'],
    ],
    ask: ['What does a fuse do?', ['It melts and opens the loop when the current is too big', 'It makes more heat', 'It stores electricity'], 0, 'A fuse breaks the circuit before the wires get dangerously hot.'],
    play: [{ secs: 0.5 }, { press: 'D2', secs: 0.3 }, { press: null, secs: 1 }, { room: { temp: 39 }, secs: 2 }, { room: { temp: 35 }, secs: 1 }],
  }),

  // ---------- 5. Exploring Forces ----------
  book(8, {
    id: 'b8-tilt',
    title: 'Tilt and balance',
    pieces: [sensor('tilt', 'D2'), leds([['D13', 'green', 'level'], ['D12', 'red', 'tipped']])],
    words: { tilt: { title: '⚖️ Balance board', on: '↗️ Tip it', off: '➖ Hold it level' } },
    code: 'tipped → red, level → green',
    how: 'If pin 2 is HIGH → red (pin 12) ON, green (pin 13) OFF. Else → green ON, red OFF.',
    needs: ['if', 'c:high'],
    loop: [choose(high('D2'), ['D12'], ['D13'])],
    watch: { tipped: (s) => runs(s, 'tilted', 'litOnly:red'), level: (s) => runs(s, 'litOnly:green') && !now(s, 'tilted') },
    tests: [['Level: green. Tipped: red', 'Press Start. Look at the light, then tap "Tip it", and level it again.', ['level', 'tipped']]],
    explore: ['How long can you balance? Show the seconds on a screen.', 'Let the buzzer beep while it is tipped.', 'Hang a key on a thread: it always shows you "down". Builders use this plumb line.'],
    learn: [
      ['Gravity pulls down', 'Gravity pulls everything towards the Earth. It is a non-contact force: it works without touching. Pushing a door or friction are contact forces: they need touch.', 'analogDigital'],
      ['A ball that rolls', 'Inside the tilt sensor sits a small metal ball. Tip it, and gravity rolls the ball to the other end. There it opens or closes a contact.', 'doorbell'],
    ],
    ask: ['Which of these forces works without touching?', ['Gravity', 'Friction', 'A push with the hand'], 0, 'Gravity, magnetic and electric forces act from a distance.'],
    play: [{ secs: 0.5 }, { room: { tilted: true } }, { room: { tilted: false } }],
  }),
  book(8, {
    id: 'b8-force',
    title: 'Magnetic force finder',
    pieces: [sensor('hall', 'A0'), screen, leds([['D9', 'yellow', 'strength']])],
    code: 'show how strong it is, and light the LED to match',
    how: 'Set a variable "force" to A0 ÷ 10. Show "Force" with it on the screen. Set "light" to A0 ÷ 4 and set pin 9 to light. Wait 0.1.',
    needs: ['set', 'lcd', 'pwm', 'v:analog'],
    loop: [set('force', read('A0'), '÷', 10), set('light', read('A0'), '÷', 4), lcd(1, 'Force', 'force'), pwm('D9', 'light'), wait(0.1)],
    watch: {
      weak: (s) => nowIs(s, 'magnet') >= 1 && nowIs(s, 'magnet') <= 4 && word(s, 'force') && shown(s).some((x) => x >= 5 && x <= 45) && now(s, 'veryDim'),
      strong: (s) => nowIs(s, 'magnet') >= 9 && word(s, 'force') && shown(s).some((x) => x >= 80) && now(s, 'glowing'),
    },
    tests: [['Far: a small number. Near: a big number and a bright light', 'Press Start and slide the magnet closer little by little. Watch the number and the light grow.', ['weak', 'strong']]],
    explore: ['Write down the number at five places and draw a graph.', 'Beep when the force is more than 50.', 'With two real magnets: at what distance do you first feel the pull?'],
    learn: [
      ['Near is strong', 'A magnetic force works without touching, but it gets weaker very fast with distance. At first you feel nothing, and then, close up, the magnets jump together.', 'sensorNumber'],
      ['Measuring a force', 'Forces are measured in newtons. Our number is not in newtons: it only compares "weaker" and "stronger". A spring balance shows newtons, because a bigger force stretches the spring more.', 'pwm'],
    ],
    ask: ['You move a magnet away from a nail. What happens to the force?', ['It gets weaker', 'It gets stronger', 'It stays the same'], 0, 'The further away, the weaker the pull.'],
    play: [{ room: { magnet: 0.2 } }, { room: { magnet: 0.95 } }],
  }),

  // ---------- 6. Pressure, Winds, Storms, and Cyclones ----------
  book(8, {
    id: 'b8-cyclone',
    title: 'Cyclone siren',
    pieces: [knob('A0', 'the air pressure'), screen, buzzer('D8')],
    code: 'pressure below 980 → siren',
    how: 'Set "hpa" to A0 ÷ 10, then set hpa to hpa + 930 (that makes 930 to 1032). Show "Pressure" with hpa. If hpa is less than 980: play 900 on pin 8, wait 0.3, play 500, wait 0.3. Else: stop the note and wait 0.3.',
    needs: ['set', 'if', 'lcd', 'tone', 'v:analog'],
    loop: [
      set('hpa', read('A0'), '÷', 10),
      set('hpa', 'hpa', '+', 930),
      lcd(1, 'Pressure', 'hpa'),
      when(lt('hpa', 980), [lcd(2, 'CYCLONE! Go in'), tone('D8', 900), wait(0.3), tone('D8', 500), wait(0.3)], [lcd(2, 'All is calm'), hush('D8'), wait(0.3)]),
    ],
    watch: {
      calm: (s) => word(s, 'pressure') && shown(s).some((x) => x >= 980 && x <= 1040) && quiet(s),
      high: (s) => word(s, 'pressure') && shown(s).some((x) => x >= 925 && x < 980) && now(s, 'sound', 'tone:900'),
      low: (s) => ever(s, 'high') && now(s, 'sound', 'tone:500'),
    },
    tests: [['Normal pressure: quiet. Low pressure: the siren', 'Press Start and turn the knob. Above 980 it is quiet. Below 980 the siren must go up and down.', ['calm', 'high', 'low']]],
    explore: ['Warn earlier with a yellow LED when the pressure drops below 1000.', 'What should people pack when they hear the siren? Make a list.', 'Look at a weather map: where is the low pressure today?'],
    learn: [
      ['Air pushes', 'The air above us has weight and presses on everything. We call it air pressure, about 1013 hPa at the sea. Wind blows from high to low pressure.', 'sensorNumber'],
      ['The knob is a model', 'In the middle of a cyclone the pressure is very low, so the winds around it rush in and spin. Weather stations measure this with a barometer. We have none here, so a knob stands in for it.', 'buzzer'],
    ],
    ask: ['Which way does the wind blow?', ['From high pressure to low pressure', 'From low pressure to high pressure', 'Always from the north'], 0, 'Air moves from where it is pressed more to where it is pressed less.'],
    play: [{ knob: 0.9 }, { knob: 0.1 }],
  }),

  // ---------- 7. Particulate Nature of Matter ----------
  book(8, {
    id: 'b8-particles',
    title: 'Hot particles move faster',
    pieces: [sensor('temp', 'A0'), leds(HOT.map((p) => [p, 'yellow'])), screen],
    words: { temp: { title: '🌡️ Temperature of the particles' } },
    code: 'the hotter it is, the shorter the wait',
    how: 'Set "gap" to temperature × 20, then set gap to 1000 − gap. Show "Wait ms" with gap. Set "pause" to gap ÷ 1000. Then light pins 13, 12 and 11 one after the other, with "wait pause" after each.',
    needs: ['set', 'wait', 'lcd', 'v:temp'],
    loop: [
      set('gap', temp(), '×', 20),
      set('gap', 1000, '−', 'gap'),
      lcd(1, 'Wait ms', 'gap'),
      set('pause', 'gap', '÷', 1000),
      ...HOT.flatMap((p) => [on(p), wait('pause'), off(p)]),
    ],
    watch: {
      slow: (s) => nowIs(s, 'temp') <= 10 && word(s, 'wait') && litNow(s) === 1 && shown(s).some((x) => x >= 780 && x <= 1010),
      fast: (s) => nowIs(s, 'temp') >= 40 && word(s, 'wait') && litNow(s) === 1 && shown(s).some((x) => x >= 80 && x <= 220),
    },
    tests: [['Cold: the light moves slowly. Hot: it races', 'Press Start. Slide to 10 °C or less and watch, then to 40 °C or more.', ['slow', 'fast']]],
    explore: ['Use five LEDs for a longer way.', 'At very low temperatures stop the light: a model of a solid.', 'Put a drop of ink into cold and into hot water. Where does it spread faster?'],
    learn: [
      ['Everything is made of particles', 'All matter is made of tiny particles that are always moving. In a solid they only shake in place. In a liquid they slide past each other. In a gas they fly about freely.', 'heat'],
      ['This is a model', 'When matter gets hotter, its particles move faster. Our lights only show "faster" and "slower". Real particles are far too small and too fast to see one by one.', 'variable'],
    ],
    ask: ['What happens to the particles of water when you heat it?', ['They move faster', 'They get bigger', 'They stop'], 0, 'The particles keep their size but move faster, so they need more room.'],
    play: [{ room: { temp: 5 }, secs: 7 }, { room: { temp: 44 }, secs: 4 }],
  }),

  // ---------- 8. Nature of Matter: Elements, Compounds, and Mixtures ----------
  book(8, {
    id: 'b8-mixture',
    title: 'Mixture sorter',
    pieces: [relayMagnet('D7'), servo('D9', 'the crane arm')],
    code: 'magnet ON, swing over, magnet OFF, swing back',
    how: 'Turn the servo on pin 9 to 0° (over the mixture) and turn pin 7 ON. Wait 1. Turn the servo to 120° (over the empty box). Wait 1. Turn pin 7 OFF: the iron drops. Wait 1.',
    needs: ['servo', 'write', 'wait'],
    loop: [turn('D9', 0), on('D7'), wait(1), turn('D9', 120), wait(1), off('D7'), wait(1)],
    watch: {
      pick: (s) => runs(s, 'magnetOn') && angle(s) >= 0 && angle(s) <= 20,
      carry: (s) => ever(s, 'pick') && runs(s, 'magnetOn') && angle(s) >= 100,
      drop: (s) => ever(s, 'carry') && runs(s) && !now(s, 'magnetOn') && angle(s) >= 100,
      back: (s) => ever(s, 'drop') && runs(s, 'magnetOn') && angle(s) >= 0 && angle(s) <= 20,
    },
    tests: [['It picks up the iron, carries it, drops it and comes back', 'Press Start and watch two rounds. The magnet must stay ON while the arm swings, and go OFF only over the box.', ['pick', 'carry', 'drop', 'back']]],
    explore: ['Start each round with a button.', 'Count the rounds on a screen.', 'How would you separate salt and sand? (Hint: water.)'],
    learn: [
      ['Mixtures can be pulled apart', 'Iron filings and sand are only mixed: each keeps what it can do. Iron is still magnetic, so a magnet can fetch it out.', 'relay'],
      ['Compounds cannot', 'Heat iron and sulphur together and you get something new: iron sulphide. A magnet no longer pulls the iron out. In a compound the elements are joined and have lost their old properties.', 'servo'],
    ],
    ask: ['Why can a magnet separate iron filings and sand?', ['They are a mixture and iron stays magnetic', 'Sand is magnetic', 'They are a compound'], 0, 'In a mixture every part keeps its own properties.'],
    play: [{ secs: 7 }],
  }),
  quiz(8, {
    id: 'b8-elementquiz',
    title: 'Element quiz',
    answers: ['element', 'compound', 'mixture'],
    why: 'Ele/Com/Mix?',
    items: [['Iron', 1], ['Pure water', 2], ['Air', 3], ['Oxygen', 1], ['Lemonade', 3], ['Carbon dioxide', 2]],
    explore: ['Add things from your kitchen: sugar, tea, copper wire.', 'Count right and wrong answers.', 'Show the symbol of each element: Fe, O, Cu, Au.'],
    learn: [
      ['Three kinds', 'An element has only one kind of atom: iron, oxygen, gold. A compound has different atoms joined in a fixed ratio: water, carbon dioxide. A mixture is just put together: air, lemonade.', 'lcd'],
      ['Are the parts joined, or only mixed?', 'In a mixture you can take more of one part or less of another. In a compound the ratio is always the same: water always has two hydrogen atoms for one oxygen atom.', 'parallel'],
    ],
    ask: ['What is air?', ['A mixture of gases', 'An element', 'A compound'], 0, 'Air is mostly nitrogen and oxygen, with a little of other gases, all mixed.'],
  }),

  // ---------- 9. Solutes, Solvents, and Solutions ----------
  book(8, {
    id: 'b8-saltwater',
    title: 'Salt water tester',
    pieces: [sensor('probes', 'A0'), screen, leds([['D9', 'yellow', 'how well it conducts']])],
    materials: [0, 8, 9, 10, 11],
    words: { probes: { title: '🥤 Dip the probes into' } },
    code: 'show the number, and light the LED to match',
    how: 'Show "Number" with A0. Set a variable "light" to A0 ÷ 3 and set pin 9 to light. Wait 0.2.',
    needs: ['set', 'lcd', 'pwm', 'v:analog'],
    loop: [lcd(1, 'Number', read('A0')), set('light', read('A0'), '÷', 3), pwm('D9', 'light'), wait(0.2)],
    watch: {
      salty: (s) => now(s, 'material:10', 'lit') && word(s, 'number') && shown(s).some((x) => x >= 400),
      pure: (s) => now(s, 'material:8') && word(s, 'number') && shown(s).some((x) => x <= 60) && !now(s, 'glowing'),
      sugar: (s) => now(s, 'material:11') && word(s, 'number') && shown(s).some((x) => x <= 60) && !now(s, 'glowing'),
    },
    tests: [['Compare pure water, salt water and sugar water', 'Press Start and dip the probes into each one. Which gives a big number and a bright light?', ['salty', 'pure', 'sugar']]],
    explore: ['Test tap water. Why is it not zero?', 'Change ÷ 3 to ÷ 2. What happens to the light?', 'How much salt can you dissolve in one cup of water? When does it stop?'],
    learn: [
      ['Solute, solvent, solution', 'Salt is the solute, water is the solvent, and together they make a solution. When no more salt dissolves, the solution is saturated. Warm water can usually hold more.', 'sensorNumber'],
      ['Why salt helps', 'Salt splits into tiny charged bits, called ions, when it dissolves. They carry the electricity. Sugar dissolves too, but its bits have no charge, so sugar water hardly conducts.', 'loop'],
    ],
    ask: ['Why does sugar water hardly conduct?', ['Dissolved sugar has no charged bits', 'Sugar does not dissolve', 'Sugar is sweet'], 0, 'Only charged bits (ions) can carry electricity through water.'],
    play: [{ room: { material: 10 } }, { room: { material: 8 } }, { room: { material: 11 } }],
  }),
  book(8, {
    id: 'b8-stirrer',
    title: 'Speed-control stirrer',
    pieces: [knob('A0', 'the speed'), motor('D9', 'the stirrer')],
    code: 'the knob sets the motor’s speed',
    how: 'Set a variable "power" to A0 ÷ 4 and set pin 9 to power. Wait 0.05.',
    needs: ['set', 'pwm', 'v:analog'],
    loop: [set('power', read('A0'), '÷', 4), pwm('D9', 'power'), wait(0.05)],
    watch: {
      slow: (s) => runs(s, 'spin') && speed(s) >= 1 && speed(s) <= 5,
      fast: (s) => runs(s, 'spin') && speed(s) >= 8,
    },
    tests: [['Stir slowly, then fast', 'Press Start and turn the knob from one end to the other.', ['slow', 'fast']]],
    explore: ['Show the speed on a screen.', 'Let it stir for 10 seconds and then stop.', 'Dissolve sugar in two cups: stir one, leave the other. Is the end result the same?'],
    learn: [
      ['Faster, not more', 'Stirring brings fresh water to the sugar, so it dissolves faster. Warm water and powder instead of lumps help too. But stirring does not make more sugar fit into the water in the end.', 'motor'],
      ['Speed by flickering', 'Pin 9 switches on and off very fast. Half of the time ON gives about half the power. This is called PWM, and the transistor passes it on to the motor.', 'pwm'],
    ],
    ask: ['What does stirring do?', ['The sugar dissolves faster', 'More sugar can dissolve in total', 'The water becomes colder'], 0, 'Stirring changes the speed, not the amount that fits.'],
    play: [{ knob: 0.35 }, { knob: 1 }],
  }),

  // ---------- 10. Light: Mirrors and Lenses ----------
  book(8, {
    id: 'b8-bounce',
    title: 'Bounce the beam',
    pieces: [lightSensor(), leds([['D13', 'green', 'hit'], ['D12', 'red', 'missed']])],
    words: { ldr: { title: '🔦 Turn the mirror', ends: ['missed', '🎯'] } },
    code: 'a lot of light → green (hit), else → red',
    how: 'If A0 is more than 800 → green (pin 13) ON, red (pin 12) OFF. Else → red ON, green OFF.',
    needs: ['if', 'v:analog'],
    loop: [choose(gt(read('A0'), 800), ['D13'], ['D12'])],
    watch: { hit: (s) => runs(s, 'litOnly:green') && nowIs(s, 'light') >= 7, miss: (s) => runs(s, 'litOnly:red') && nowIs(s, 'light') <= 6 },
    tests: [['Miss the sensor, then hit it', 'Press Start. Turn the mirror (the slider) until the beam hits the sensor 🎯.', ['miss', 'hit']]],
    explore: ['Count your hits on a screen.', 'Play it for real: a torch, a mirror and a coin as the target.', 'Use two mirrors to look over a wall: that is a periscope.'],
    learn: [
      ['In and out at the same angle', 'A flat mirror sends light back at the same angle as it came in. Move the mirror a little, and the beam moves twice as far.', 'ldr'],
      ['Curved mirrors', 'A concave mirror curves inwards and can collect light in one spot: dentists and solar cookers use it. A convex mirror curves outwards and shows a wide view: cars use it.', 'sensorNumber'],
    ],
    ask: ['Light hits a flat mirror at 30°. At what angle does it leave?', ['30°', '60°', '0°'], 0, 'The angle of reflection equals the angle of incidence.'],
    play: [{ light: 0.2 }, { light: 0.95 }],
  }),
  book(8, {
    id: 'b8-focus',
    title: 'Focus distance finder',
    pieces: [lightSensor(), screen],
    words: { ldr: { title: '🔍 Move the lens', ends: ['blurry', 'sharp'] } },
    code: 'remember the brightest spot so far',
    how: 'Set "now" to A0. If now is more than a variable "best" → set best to now. Show "Now" on line 1 and "Best" on line 2. Wait 0.1.',
    needs: ['set', 'if', 'lcd', 'v:analog'],
    loop: [set('now', read('A0')), when(gt('now', 'best'), [set('best', 'now')]), lcd(1, 'Now', 'now'), lcd(2, 'Best', 'best'), wait(0.1)],
    watch: {
      sharp: (s) => word(s, 'now', 'best') && nowIs(s, 'light') >= 9 && shown(s).some((x) => x >= 900),
      past: (s) => ever(s, 'sharp') && nowIs(s, 'light') <= 4 && shown(s).some((x) => x >= 900) && shown(s).some((x) => x <= 600),
    },
    tests: [['Find the sharp spot, go past it: "Best" remembers', 'Press Start. Move the lens until the spot is sharp, then move it away again. "Now" falls, but "Best" must stay.', ['sharp', 'past']]],
    explore: ['Light a green LED when Now is close to Best: you found the focus again!', 'Add a button that sets best back to 0.', 'With a magnifying glass, make a sharp picture of a window on paper. Measure the distance. (Never point it at the Sun or your skin!)'],
    learn: [
      ['Where light meets', 'A convex lens is thick in the middle. It bends light rays together into one point: the focus. The distance from the lens to that point is the focal length.', 'ldr'],
      ['The slider is a model', 'Here you slide between blurry and sharp. With a real lens you would move it nearer and further, and the light on the sensor would rise to a peak and fall again.', 'variable'],
    ],
    ask: ['What does a convex lens do with light from far away?', ['It brings it together in one point', 'It spreads it apart', 'It stops it'], 0, 'That point is the focus. A concave lens spreads the light.'],
    play: [{ light: 0.4 }, { light: 1 }, { light: 0.2 }],
  }),

  // ---------- 11. Keeping Time with the Skies ----------
  book(8, {
    id: 'b8-mooncal',
    title: 'Moon calendar',
    pieces: [buttons([['D2', 'next day']]), screen],
    code: 'the button adds a day, the screen names the Moon',
    how: 'If pin 2 is pressed → change "day" by 1 (after 29 go back to 0). Show "Day" with day. On line 2 show the shape: day 0 "New moon", 1 to 13 "Growing moon", 14 and 15 "Full moon", 16 to 29 "Shrinking moon". Wait 0.2.',
    needs: ['if', 'var', 'lcd', 'c:pressed'],
    loop: [
      when(pressed('D2'), [add('day', 1), when(gt('day', 29), [set('day', 0)])]),
      lcd(1, 'Day', 'day'),
      when(eq('day', 0), [lcd(2, 'New moon')], [when(lt('day', 14), [lcd(2, 'Growing moon')], [when(lt('day', 16), [lcd(2, 'Full moon')], [lcd(2, 'Shrinking moon')])])]),
      wait(0.2),
    ],
    watch: {
      fresh: (s) => word(s, 'new') && shows(s, 0),
      grows: (s) => word(s, 'growing') && shown(s).some((x) => x >= 1 && x <= 13),
      full: (s) => ever(s, 'grows') && word(s, 'full') && shown(s).some((x) => x === 14 || x === 15),
      shrinks: (s) => ever(s, 'full') && word(s, 'shrinking') && shown(s).some((x) => x >= 16 && x <= 29),
    },
    tests: [['Go from new moon past full moon', 'Press Start. Hold the button to let the days run. Is it full on day 14 or 15, and shrinking after that?', ['fresh', 'grows', 'full', 'shrinks']]],
    explore: ['Add LEDs that show how much of the Moon is bright.', 'Find today’s Moon and set the calendar to it.', 'Look at a family calendar: which festivals fall on a full or a new moon?'],
    learn: [
      ['A month from the Moon', 'From one new moon to the next takes about 29 and a half days. Many calendars use this month. Two weeks of growing are the bright half, two weeks of shrinking the dark half.', 'variable'],
      ['Moon and Sun together', 'Twelve moon months are about 354 days, 11 days short of a year. That is why some calendars add an extra month every few years, so that festivals stay in their season.', 'lcd'],
    ],
    ask: ['About how many days are there from new moon to new moon?', ['29 and a half', '7', '365'], 0, 'That is where our idea of a month comes from.'],
    play: [{ secs: 0.4 }, { press: 'D2', secs: 4 }, { press: null, secs: 0.5 }],
  }),
  book(8, {
    id: 'b8-sundial',
    title: 'Digital sundial',
    pieces: [knob('A0', 'where the shadow points'), screen],
    code: 'turn the shadow’s place into an hour',
    how: 'Set "hour" to A0 ÷ 85.3, then set hour to hour + 6 (that makes 6 to 18). Show "Hour" with hour. If hour is less than 12 show "Morning" on line 2, else show "Afternoon".',
    needs: ['set', 'if', 'lcd', 'v:analog'],
    loop: [set('hour', read('A0'), '÷', 85.3), set('hour', 'hour', '+', 6), lcd(1, 'Hour', 'hour'), when(lt('hour', 12), [lcd(2, 'Morning')], [lcd(2, 'Afternoon')]), wait(0.2)],
    watch: {
      early: (s) => word(s, 'hour', 'morning') && shown(s).some((x) => x >= 6 && x <= 8),
      late: (s) => word(s, 'hour', 'afternoon') && shown(s).some((x) => x >= 16 && x <= 18),
    },
    tests: [['Read the time in the morning and late afternoon', 'Press Start. Turn the shadow (the knob) from one end to the other: 6 in the morning to 18 (6 in the evening).', ['early', 'late']]],
    explore: ['Ring a bell at 12.', 'Turn a servo like the hand of a clock.', 'Put a stick in the ground and mark its shadow every hour. Is the shadow shortest at 12?'],
    learn: [
      ['Time from a shadow', 'The Sun seems to move across the sky because the Earth turns. So a stick’s shadow moves too. India’s old observatories, the Jantar Mantars, have giant sundials.', 'ldr'],
      ['The knob is a model', 'The knob stands in for the direction of the shadow. The program only does what a sundial’s marks do: each piece of the turn is one hour.', 'sensorNumber'],
    ],
    ask: ['Why does the shadow of a stick move during the day?', ['The Earth turns', 'The stick moves', 'The Sun flies around the Earth'], 0, 'The Earth turns once a day, so the Sun seems to travel across the sky.'],
    play: [{ knob: 0.05 }, { knob: 0.95 }],
  }),

  // ---------- 12. How Nature Works in Harmony ----------
  book(8, {
    id: 'b8-forest',
    title: 'Forest fire watch',
    pieces: [sensor('gas', 'A0', 'gas sensor (smoke)'), sensor('flame', 'D2'), leds([['D13', 'yellow', 'smoke'], ['D12', 'red', 'fire']]), buzzer('D8')],
    words: { gas: { title: '💨 Smoke in the forest', ends: ['🌳', '💨'] }, flame: { title: '🔥 Fire in the forest', on: '🔥 A fire starts', off: '💧 The fire is out' } },
    code: 'fire → red and buzzer, only smoke → yellow',
    how: 'If pin 2 is HIGH → pins 12 and 8 ON, pin 13 OFF. Else: pins 12 and 8 OFF, and if A0 is more than 500 → pin 13 ON, else → pin 13 OFF.',
    needs: ['if', 'c:high', 'v:analog'],
    loop: [when(high('D2'), [on('D12'), on('D8'), off('D13')], [off('D12'), off('D8'), choose(gt(read('A0'), 500), ['D13'])])],
    watch: {
      smoke: (s) => runs(s, 'gasHigh', 'litOnly:yellow') && quiet(s) && !now(s, 'fire'),
      burning: (s) => runs(s, 'fire', 'litOnly:red', 'sound'),
      calm: (s) => ever(s, 'burning') && dark(s) && quiet(s) && now(s, 'gasLow'),
    },
    tests: [
      ['Smoke alone: yellow. Fire: red and the buzzer', 'Press Start. First only add smoke, then start a fire.', ['smoke', 'burning']],
      ['All clear: everything goes off', 'Put the fire out and take the smoke away.', ['calm']],
    ],
    explore: ['Show "Fire in sector 4" on a screen.', 'Add a soil sensor: a dry forest burns more easily.', 'What do rangers do with a fire line, a strip without any plants?'],
    learn: [
      ['All are connected', 'In a forest, plants feed deer, deer feed tigers, and fungi turn dead leaves into food for plants. If a fire takes one part away, all the others feel it.', 'smartHome'],
      ['Two signs are better', 'Smoke often comes first, so it gives an early warning. A flame means: act now! Using two sensors helps to avoid false alarms.', 'analogDigital'],
    ],
    ask: ['What happens to deer if all the grass burns?', ['They lose their food and leave or starve', 'Nothing', 'They eat tigers'], 0, 'Every animal depends on others, or on plants.'],
    play: [{ room: { gas: 0.8 } }, { room: { flame: 1 } }, { room: { flame: 0, gas: 0 } }],
  }),
  book(8, {
    id: 'b8-counter',
    title: 'Wildlife counter',
    pieces: [sensor('pir', 'D2'), screen],
    words: { pir: { title: '', on: '🦌 An animal comes', off: '🦌 It is still there' } },
    code: 'count each visit once',
    how: 'Use "count" and "there". If pin 2 is HIGH: if there = 0 → change count by 1 and set there to 1. Else → set there to 0. Show "Animals" with count. Wait 0.1.',
    needs: ['if', 'var', 'lcd', 'c:high'],
    loop: [when(high('D2'), [when(eq('there', 0), [add('count', 1), set('there', 1)])], [set('there', 0)]), lcd(1, 'Animals', 'count'), wait(0.1)],
    watch: {
      one: (s) => word(s, 'animals') && shows(s, 1),
      waits: (s) => ever(s, 'one') && shows(s, 1) && !now(s, 'motion'),
      two: (s) => ever(s, 'waits') && shows(s, 2),
      three: (s) => ever(s, 'two') && shows(s, 3),
    },
    tests: [['Three visits: the screen shows 3', 'Press Start. Let an animal come and go three times. A long visit must still count as one.', ['one', 'waits', 'two', 'three']]],
    explore: ['Light an LED for a second at each visit.', 'Count only at night, with a light sensor.', 'Reset the count with a button each morning.'],
    learn: [
      ['Why do people count wild animals?', 'Numbers tell us how a forest is doing. Fewer frogs may mean dirty water. Fewer tigers mean more deer, and then less grass. Counting shows a problem early.', 'variable'],
      ['One visit, one count', 'The program runs many times each second. Without the memory "there", one resting deer would become a hundred. The count goes up only when an animal newly arrives.', 'loopFlow'],
    ],
    ask: ['Why does the program need the variable "there"?', ['So one long visit counts only once', 'To name the animal', 'To make the sensor stronger'], 0, 'It remembers that this animal has already been counted.'],
    play: [{ secs: 0.5 }, ...[1, 2, 3].flatMap(() => [{ room: { motion: true }, secs: 1 }, { room: { motion: false }, secs: 1 }])],
  }),

  // ---------- 13. Our Home: Earth, a Unique Life Sustaining Planet ----------
  book(8, {
    id: 'b8-savelight',
    title: 'Energy-saving light',
    pieces: [lightSensor(), sensor('pir', 'D2'), leds([['D13', 'white', 'the lamp']])],
    words: { pir: { title: '', on: '🚶 Come into the room', off: '🚶 Leave the room' }, ldr: { title: '💡 Light in the room' } },
    code: 'only if it is dark AND someone is there → lamp ON',
    how: 'If A0 is less than 400: if pin 2 is HIGH → pin 13 ON, else → pin 13 OFF. Else (it is bright) → pin 13 OFF.',
    needs: ['if', 'v:analog', 'c:high'],
    loop: [when(lt(read('A0'), 400), [choose(high('D2'), ['D13'])], [off('D13')])],
    watch: {
      darkEmpty: (s) => dark(s) && now(s, 'dark') && !now(s, 'motion'),
      darkSomeone: (s) => runs(s, 'dark', 'motion', 'lit'),
      brightSomeone: (s) => dark(s) && now(s, 'bright', 'motion'),
    },
    tests: [['Lamp only when it is dark and someone is there', 'Press Start and try: dark and empty, dark with someone, bright with someone. Only one of them may light the lamp.', ['darkEmpty', 'darkSomeone', 'brightSomeone']]],
    explore: ['Keep the lamp on for 5 seconds after the person leaves.', 'Count how many seconds the lamp was on. How much did you save?', 'Walk through your home: which lamps are on for nobody?'],
    learn: [
      ['A special planet', 'Earth has liquid water, air to breathe and the right temperature, because it is just far enough from the Sun. Its gases keep some warmth in, like a blanket.', 'smartHome'],
      ['Why should we save electricity?', 'Much of our electricity still comes from burning coal. That adds carbon dioxide to the air, the blanket gets thicker, and the Earth warms up. A lamp that is off saves all of that.', 'ldr'],
    ],
    ask: ['Why is too much carbon dioxide a problem?', ['It keeps more heat in and warms the Earth', 'It makes the sky dark', 'It cools the sea'], 0, 'Carbon dioxide is a greenhouse gas.'],
    play: [{ light: 0.1 }, { room: { motion: true } }, { light: 0.9 }],
  }),
]
