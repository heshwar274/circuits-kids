import { add, book, buttons, buzzer, choose, dist, distance, eq, ever, gt, high, knob, lcd, leds, lightSensor, litNow, lt, motor, near, now, nowIs, off, on, pressed, pump, pwm, quiet, quiz, random, read, repeat, runs, screen, sensor, servo, set, shows, angle, dark, temp, turn, wait, when } from './kit'
import type { BookMission, Piece } from './kit'
import { safeLoop } from '../plans'

// ======================================================================
// 📖 Class 6, NCERT Curiosity: the missions of its chapters (our own words and ideas).
// ======================================================================

// one light on a battery: the resistor is the only thing we change
const oneLight: Piece = {
  parts: ['battery', 'led', 'resistor'],
  plan: safeLoop,
  label: 'Make one light glow: battery, resistor, LED',
  hint: 'Battery + → the LED’s long leg. Short leg → resistor → battery −. Then press Start.',
  ok: (s) => s.wired,
}
const STARS = ['D13', 'D12', 'D11', 'D8', 'D7']

export const CLASS_6: BookMission[] = [
  // ---------- 1. The Wonderful World of Science ----------
  book(6, {
    id: 'b6-brighter',
    title: 'What makes the light brighter?',
    board: null,
    pieces: [oneLight],
    resistorValues: [330, 1000, 2200, 4700],
    watch: {
      strong: (s) => s.running && s.lit && now(s, 'brightLit') && s.resistorCount === 1,
      weak: (s) => s.running && s.lit && s.softGlow && s.resistorCount === 1 && ever(s, 'strong'),
    },
    tests: [
      ['See how bright it is with 330Ω', 'Press Start and look closely. How bright is it?', ['strong']],
      ['Change only the resistor: 2.2kΩ or 4.7kΩ', 'Tap the resistor and pick a bigger value. Change nothing else! Is the light brighter or softer now?', ['weak']],
    ],
    explore: ['Now keep the resistor and change only the battery: 3 V, 6 V, 9 V.', 'Change only the colour of the LED. Does the brightness change?', 'Write a little table: what did you change, what happened?'],
    learn: [
      ['Ask, guess, test, look', 'Science starts with a question: what makes it brighter? You make a guess, test it, and look at what really happens. A wrong guess is fine: you learned something!', 'resistor'],
      ['One change at a time', 'If you change the battery and the resistor together, you cannot know which one did it. So change one thing and keep everything else the same.', 'ohm'],
    ],
    ask: ['You want to know if a bigger resistor makes the light softer. What do you change?', ['Only the resistor', 'The resistor and the battery', 'Everything'], 0, 'One change at a time gives a clear answer.'],
    play: [{ secs: 0.1 }, { ohms: [2200], secs: 0.1 }],
  }),

  // ---------- 2. Diversity in the Living World ----------
  book(6, {
    id: 'b6-spotter',
    title: 'Animal spotter',
    pieces: [sensor('pir', 'D2'), leds([['D13', 'yellow', 'animal!']])],
    words: { pir: { title: '', on: '🐾 An animal walks past', off: '🐾 An animal is here' } },
    code: 'if something moves → light ON',
    how: 'If pin 2 is HIGH → turn pin 13 ON, else → turn pin 13 OFF.',
    needs: ['if', 'c:high'],
    loop: [choose(high('D2'), ['D13'])],
    watch: { seen: (s) => runs(s, 'motion', 'lit'), gone: (s) => ever(s, 'seen') && dark(s) && !now(s, 'motion') },
    tests: [['An animal: light. Nobody: dark', 'Press Start. Tap the button to let an animal walk past. Tap again when it is gone.', ['seen', 'gone']]],
    explore: ['Show "Animal here" on a screen.', 'Why is a small light better than a loud buzzer in a forest?', 'Sit still outside for ten minutes. How many kinds of animals do you see?'],
    learn: [
      ['Many kinds of living things', 'Around you live birds, insects, lizards, squirrels and many more. Scientists group them by what is the same: wings, legs, how they move. Every place has its own animals.', 'smartHome'],
      ['Watching without scaring', 'The motion sensor feels the warmth of a moving animal. Wildlife cameras use the same sensor, so nobody needs to stand there.', 'analogDigital'],
    ],
    ask: ['What does the motion sensor notice?', ['Something warm that moves', 'The colour of an animal', 'The name of an animal'], 0, 'It feels infrared (heat) changes. It cannot tell which animal it is.'],
    play: [{ room: { motion: true } }, { room: { motion: false } }],
  }),
  book(6, {
    id: 'b6-height',
    title: 'Tall or short sorter',
    pieces: [distance(), leds([['D13', 'green', 'tall'], ['D12', 'yellow', 'short']]), screen],
    words: { distance: { title: '🌱 Gap from the sensor to the plant’s top' } },
    code: 'height = 100 − distance, then tall or short',
    how: 'The sensor hangs 100 cm above the ground and looks down. Set a variable "height" to 100 − distance. Show "Height cm" with height. If height is more than 50 → green ON, yellow OFF. Else → yellow ON, green OFF.',
    needs: ['set', 'if', 'lcd', 'v:dist'],
    loop: [set('height', 100, '−', dist()), lcd(1, 'Height cm', 'height'), choose(gt('height', 50), ['D13'], ['D12']), wait(0.2)],
    watch: {
      tall: (s) => nowIs(s, 'dist') < 50 && near(s, 100 - nowIs(s, 'dist')) && now(s, 'litOnly:green'),
      short: (s) => nowIs(s, 'dist') > 50 && nowIs(s, 'dist') <= 98 && near(s, 100 - nowIs(s, 'dist')) && now(s, 'litOnly:yellow'),
    },
    tests: [['A tall plant: green. A short plant: yellow', 'Press Start. Put the gap at 20 cm (a tall plant), then at 80 cm (a short one). Check the height on the screen!', ['tall', 'short']]],
    explore: ['Make three groups: herb, shrub and tree.', 'Count how many tall plants you measured.', 'Measure three real plants with a ruler and sort them.'],
    learn: [
      ['Sorting plants', 'Short plants with a soft green stem are called herbs. Shrubs are bushy with hard stems. Trees are tall with a thick trunk. Grouping things by what is the same makes it easier to study them.', 'sensorNumber'],
      ['Measuring from above', 'The sensor cannot see height. It measures the gap between itself and the top of the plant. Take the gap away from 100 cm, and the height is left.', 'variable'],
    ],
    ask: ['The gap is 30 cm and the sensor hangs at 100 cm. How tall is the plant?', ['70 cm', '30 cm', '130 cm'], 0, '100 − 30 = 70 cm.'],
    play: [{ room: { distance: 20 } }, { room: { distance: 80 } }],
  }),

  // ---------- 3. Mindful Eating: A Path to a Healthy Body ----------
  quiz(6, {
    id: 'b6-platequiz',
    title: 'Healthy plate quiz',
    answers: ['energy', 'growth', 'protection'],
    why: 'Ene/Gro/Pro?',
    items: [['Rice', 1], ['Dal', 2], ['Spinach', 3], ['Egg', 2], ['Orange', 3], ['Potato', 1]],
    explore: ['Add the food you ate today.', 'Count the right answers and show them.', 'Draw a plate with something from every group.'],
    learn: [
      ['Three jobs of food', 'Rice, roti, potato and oil mostly give energy. Dal, beans, milk and eggs help the body grow and repair. Fruits and vegetables protect you from illness. Most foods do a bit of each.', 'lcd'],
      ['A mixed plate', 'No single food has everything. That is why a good meal has many colours, and water. What grows near you and is in season is often fresh and good.', 'parallel'],
    ],
    ask: ['Which food helps most with growing?', ['Dal', 'Sugar', 'Oil'], 0, 'Dal has a lot of protein, which the body uses to build muscles.'],
  }),
  book(6, {
    id: 'b6-mealtime',
    title: 'Mealtime reminder',
    pieces: [screen, leds([['D13', 'green', 'time to eat']]), buzzer('D8')],
    code: 'count the hours, remind at 8, 13 and 20',
    how: 'Here one second is one hour. Change "hour" by 1 (after 23 go back to 0) and show "Hour" with it. If hour = 8, 13 or 20: turn pins 13 and 8 ON, wait 1 second, turn both OFF. Else just wait 1 second.',
    needs: ['lcd', 'if', 'var', 'wait'],
    setup: [set('hour', 5)],
    loop: [
      add('hour', 1),
      when(gt('hour', 23), [set('hour', 0)]),
      lcd(1, 'Hour', 'hour'),
      set('meal', 0),
      ...[8, 13, 20].map((h) => when(eq('hour', h), [set('meal', 1)])),
      choose(eq('meal', 1), ['D13', 'D8']),
      wait(1),
    ],
    watch: {
      breakfast: (s) => shows(s, 8) && now(s, 'lit', 'sound'),
      between: (s) => ever(s, 'breakfast') && shows(s, 10) && dark(s) && quiet(s),
      lunch: (s) => ever(s, 'between') && shows(s, 13) && now(s, 'lit', 'sound'),
    },
    tests: [['It reminds you at 8 and 13, and is quiet in between', 'Press Start and watch the hours go by. (One second here stands for one hour.)', ['breakfast', 'between', 'lunch']]],
    explore: ['Add a reminder to drink water at 10 and at 16.', 'Show "Breakfast", "Lunch" or "Dinner" on line 2.', 'Use your own family’s meal times.'],
    learn: [
      ['Your body has a clock', 'Eating at about the same times helps your body: it gets hungry on time and digests well. Eat slowly, chew well, and look at your food, not at a screen.', 'smartHome'],
      ['A clock in code', 'One variable counts the hours. After 23 comes 0, just like on a real digital clock.', 'variable'],
    ],
    ask: ['What comes after hour 23 in the program?', ['0', '24', '1'], 0, 'A new day starts at hour 0.'],
    play: [{ secs: 10 }],
  }),

  // ---------- 4. Exploring Magnets ----------
  book(6, {
    id: 'b6-magnet',
    title: 'Magnet finder',
    pieces: [sensor('hall', 'A0'), leds([['D13', 'red', 'magnet!']])],
    code: 'a big number → magnet found → light ON',
    how: 'If A0 is more than 300 → turn pin 13 ON, else → turn pin 13 OFF.',
    needs: ['if', 'v:analog'],
    loop: [choose(gt(read('A0'), 300), ['D13'])],
    watch: { found: (s) => runs(s, 'lit') && nowIs(s, 'magnet') >= 4, lost: (s) => ever(s, 'found') && dark(s) && nowIs(s, 'magnet') <= 2 },
    tests: [['Magnet near: light. Magnet away: dark', 'Press Start. Slide the magnet 🧲 close to the sensor, then far away again.', ['found', 'lost']]],
    explore: ['Show the number on a screen. How does it change on the way?', 'Make a buzzer beep faster when the magnet is nearer.', 'With a real magnet: which things in your room does it pull?'],
    learn: [
      ['What magnets pull', 'Magnets pull iron, nickel and cobalt, and steel, which is mostly iron. They do not pull wood, plastic, or even copper and aluminium.', 'sensorNumber'],
      ['Feeling without touching', 'Around every magnet there is an area where it can push and pull. This sensor feels it, even through paper or wood.', 'analogDigital'],
    ],
    ask: ['Which of these does a magnet pull?', ['An iron nail', 'A copper wire', 'A plastic ruler'], 0, 'Iron is magnetic. Copper is a metal too, but a magnet does not pull it.'],
    play: [{ room: { magnet: 0.8 } }, { room: { magnet: 0 } }],
  }),

  // ---------- 5. Measurement of Length and Motion ----------
  book(6, {
    id: 'b6-ruler',
    title: 'Digital ruler',
    pieces: [distance(), screen],
    words: { distance: { title: '📏 Wall' } },
    code: 'show the distance in cm',
    how: 'Show "Length cm" with the "distance cm" block (TRIG 9, ECHO 10). Then wait 0.2 seconds.',
    needs: ['lcd', 'v:dist'],
    loop: [lcd(1, 'Length cm', dist()), wait(0.2)],
    watch: { small: (s) => nowIs(s, 'dist') <= 40 && near(s, nowIs(s, 'dist')), big: (s) => nowIs(s, 'dist') >= 100 && near(s, nowIs(s, 'dist')) },
    tests: [['It is right for a short and a long distance', 'Press Start. Move the wall to less than 40 cm, then to more than 100 cm. Read the screen each time.', ['small', 'big']]],
    explore: ['Show metres too: divide by 100.', 'Keep the longest length in a variable.', 'Measure your table with your hand span and with a ruler. Which one can a friend check?'],
    learn: [
      ['Everybody needs the same unit', 'Hands and feet are different for each person. So people agreed on the metre and the centimetre. 100 cm make 1 metre, and 1000 metres make 1 kilometre.', 'lcd'],
      ['Measuring with sound', 'The sensor sends a squeak too high for our ears and waits for the echo. A long wait means a long way. The code turns the time into centimetres.', 'sensorNumber'],
    ],
    ask: ['Why do we measure in centimetres and not in hands?', ['A centimetre is the same for everyone', 'Hands are too clean', 'Centimetres are bigger'], 0, 'A unit that is the same everywhere lets us compare.'],
    play: [{ room: { distance: 30 } }, { room: { distance: 150 } }],
  }),

  // ---------- 6. Materials Around Us ----------
  book(6, {
    id: 'b6-conductor',
    title: 'Conductor tester',
    pieces: [sensor('probes', 'A0'), leds([['D13', 'green', 'electricity passes']])],
    materials: [0, 1, 2, 3, 5, 6, 7],
    code: 'if electricity passes → green light',
    how: 'If A0 is more than 500 → turn pin 13 ON, else → turn pin 13 OFF.',
    needs: ['if', 'v:analog'],
    loop: [choose(gt(read('A0'), 500), ['D13'])],
    watch: {
      passes: (s) => runs(s, 'lit') && [1, 2, 3].some((m) => now(s, `material:${m}`)),
      stops: (s) => dark(s) && [5, 6, 7].some((m) => now(s, `material:${m}`)),
    },
    tests: [['One thing that conducts, one that does not', 'Press Start. Touch the key, spoon or coin with the probes: light! Then wood, plastic or rubber: dark.', ['passes', 'stops']]],
    explore: ['Guess first, then test. How many did you get right?', 'Add a red LED for "does not conduct".', 'Why is the handle of a screwdriver made of plastic or wood?'],
    learn: [
      ['Conductors and insulators', 'A material that lets electricity pass is a conductor: most metals are. A material that stops it is an insulator: plastic, rubber, dry wood, glass.', 'loop'],
      ['Choosing the right material', 'A wire needs both: copper inside to carry the electricity, plastic outside to keep you safe. We choose a material for what it can do.', 'smartHome'],
    ],
    ask: ['Why is a wire covered with plastic?', ['Plastic stops electricity, so it is safe to touch', 'Plastic makes electricity faster', 'Plastic is heavy'], 0, 'Plastic is an insulator.'],
    play: [{ room: { material: 2 } }, { room: { material: 6 } }],
  }),
  book(6, {
    id: 'b6-seethrough',
    title: 'See-through tester',
    pieces: [lightSensor(), leds([['D13', 'green', 'clear'], ['D12', 'yellow', 'a little'], ['D11', 'red', 'nothing']])],
    words: { ldr: { title: '🔦 Light behind the material', ends: ['📕', '🔍'] } },
    code: 'a lot of light: green, some: yellow, hardly any: red',
    how: 'If A0 is more than 800 → only green ON. Else, if A0 is more than 300 → only yellow ON. Else → only red ON. (Turn the other two OFF each time.)',
    needs: ['if', 'v:analog'],
    loop: [when(gt(read('A0'), 800), [on('D13'), off('D12'), off('D11')], [when(gt(read('A0'), 300), [off('D13'), on('D12'), off('D11')], [off('D13'), off('D12'), on('D11')])])],
    watch: {
      clear: (s) => runs(s, 'litOnly:green') && nowIs(s, 'light') >= 8,
      some: (s) => runs(s, 'litOnly:yellow') && nowIs(s, 'light') >= 3 && nowIs(s, 'light') <= 6,
      none: (s) => runs(s, 'litOnly:red') && nowIs(s, 'light') <= 2,
    },
    tests: [['Test something clear, something milky, and a book', 'Press Start. The slider is the material in front of the lamp: 🔍 is clear glass, the middle is oily paper, 📕 is a book. Get all three lights.', ['clear', 'some', 'none']]],
    explore: ['Show "Transparent", "Translucent" or "Opaque" on a screen.', 'Hold real things in front of a torch: paper, a leaf, a glass, your hand.', 'Which of the three would you choose for a bathroom window?'],
    learn: [
      ['Three kinds of materials', 'Transparent things, like clear glass, let light through: you see clearly. Translucent things, like oily paper, let only some through. Opaque things, like a book, let none through.', 'ldr'],
      ['Numbers draw the line', 'The sensor gives a number from 0 to 1023. Your code decides where "clear" stops and "a little" begins.', 'sensorNumber'],
    ],
    ask: ['You can see light through oily paper, but not clearly. It is…', ['translucent', 'transparent', 'opaque'], 0, 'Translucent: some light comes through, but you cannot see clearly.'],
    play: [{ light: 0.95 }, { light: 0.5 }, { light: 0.05 }],
  }),

  // ---------- 7. Temperature and its Measurement ----------
  book(6, {
    id: 'b6-thermometer',
    title: 'Digital thermometer',
    pieces: [sensor('temp', 'A0'), screen],
    code: 'show the temperature in °C',
    how: 'Show "Temp C" with the "temperature °C" block (A0). Then wait 0.5 seconds.',
    needs: ['lcd', 'v:temp'],
    loop: [lcd(1, 'Temp C', temp()), wait(0.5)],
    watch: { mild: (s) => nowIs(s, 'temp') <= 20 && near(s, nowIs(s, 'temp')), warm: (s) => nowIs(s, 'temp') >= 30 && near(s, nowIs(s, 'temp')) },
    tests: [['It is right when it is cool and when it is hot', 'Press Start. Move the temperature below 20 °C, then above 30 °C. Does the screen follow?', ['mild', 'warm']]],
    explore: ['Show Fahrenheit on line 2: °C × 1.8 + 32.', 'Keep the hottest temperature in a variable.', 'Put one hand in warm and one in cold water, then both in normal water. Can you trust your hands?'],
    learn: [
      ['Hot and cold need a number', 'Our skin is easily fooled: the same water can feel warm to one hand and cold to the other. A thermometer gives everyone the same number.', 'lcd'],
      ['The Celsius scale', 'Ice melts at 0 °C and water boils at 100 °C (at sea level). A healthy body is close to 37 °C. Doctors use a special thermometer for that: ours is for the room.', 'sensorNumber'],
    ],
    ask: ['At what temperature does ice melt?', ['0 °C', '37 °C', '100 °C'], 0, 'Ice turns into water at 0 °C.'],
    play: [{ room: { temp: 15 } }, { room: { temp: 36 } }],
  }),

  // ---------- 8. A Journey through States of Water ----------
  book(6, {
    id: 'b6-states',
    title: 'Ice, water, steam lights',
    pieces: [sensor('temp', 'A0'), leds([['D13', 'blue', 'ice'], ['D12', 'green', 'water'], ['D11', 'red', 'steam']])],
    words: { temp: { title: '🌡️ Temperature of the water', range: [-20, 120] } },
    code: 'below 0 °C: blue, above 100 °C: red, else green',
    how: 'If the temperature is less than 0 → only blue ON. Else, if it is more than 100 → only red ON. Else → only green ON.',
    needs: ['if', 'v:temp'],
    loop: [when(lt(temp(), 0), [on('D13'), off('D12'), off('D11')], [when(gt(temp(), 100), [off('D13'), off('D12'), on('D11')], [off('D13'), on('D12'), off('D11')])])],
    watch: {
      ice: (s) => runs(s, 'litOnly:blue') && nowIs(s, 'temp') <= 0,
      water: (s) => runs(s, 'litOnly:green') && nowIs(s, 'temp') > 0 && nowIs(s, 'temp') <= 100,
      steam: (s) => runs(s, 'litOnly:red') && nowIs(s, 'temp') >= 100,
    },
    tests: [['Make ice, water and steam', 'Press Start and slide from −20 °C all the way up to 120 °C.', ['ice', 'water', 'steam']]],
    explore: ['Show the words on a screen.', 'Count how often the water froze.', 'Why does a wet cloth dry even when it is much colder than 100 °C?'],
    learn: [
      ['One thing, three states', 'Ice is solid and keeps its shape. Water is liquid and takes the shape of its cup. Water vapour is a gas and spreads everywhere. All three are water!', 'heat'],
      ['Boiling and drying', 'Water boils at 100 °C (at sea level). But it also slowly turns to vapour at lower temperatures: that is evaporation. It dries your clothes and puddles.', 'sensorNumber'],
    ],
    ask: ['What is water at −10 °C?', ['Solid (ice)', 'Liquid', 'Gas'], 0, 'Below 0 °C water is frozen.'],
    play: [{ room: { temp: -10 } }, { room: { temp: 50 } }, { room: { temp: 115 } }],
  }),

  // ---------- 9. Methods of Separation in Everyday Life ----------
  book(6, {
    id: 'b6-spinner',
    title: 'Spinning separator',
    pieces: [buttons([['D2', 'start']]), motor('D9', 'the spinner')],
    code: 'button → spin for 4 seconds, then stop',
    how: 'If pin 2 is pressed → turn pin 9 ON, wait 4 seconds, turn pin 9 OFF.',
    needs: ['if', 'wait', 'c:pressed'],
    loop: [when(pressed('D2'), [on('D9'), wait(4), off('D9')])],
    watch: {
      still: (s) => runs(s) && !now(s, 'spin') && !now(s, 'pressed'),
      spins: (s) => ever(s, 'still') && runs(s, 'spin') && !now(s, 'pressed'),
      stops: (s) => ever(s, 'spins') && runs(s) && !now(s, 'spin') && !now(s, 'pressed'),
    },
    tests: [['It spins after one press and stops by itself', 'Press Start, tap the button once and let go. The motor must spin on, and then stop alone.', ['still', 'spins', 'stops']]],
    explore: ['Let it spin for 8 seconds.', 'Add a green LED that says "ready" when it has stopped.', 'Separate something at home: wash rice, sieve flour, or let muddy water stand.'],
    learn: [
      ['Pulling a mixture apart', 'To separate things we use how they differ. A sieve uses size. Winnowing uses weight and wind. Settling lets heavy mud sink. Churning or spinning curd brings the light butter together.', 'motor'],
      ['Why spinning helps', 'When something spins fast, heavy bits move to the outside more than light ones. Dairies use fast spinning machines to take the cream out of milk.', 'transistor'],
    ],
    ask: ['What does a fast spinner do with a mixture?', ['Heavy bits move to the outside', 'It makes everything lighter', 'It melts the mixture'], 0, 'Spinning separates heavy from light.'],
    play: [{ secs: 0.5 }, { press: 'D2', secs: 0.3 }, { press: null, secs: 5 }],
  }),

  // ---------- 10. Living Creatures: Exploring their Characteristics ----------
  book(6, {
    id: 'b6-mimosa',
    title: 'Touch-me-not plant',
    pieces: [sensor('touch', 'D2'), servo('D9', 'the leaf')],
    words: { touch: { title: '🌿 The plant’s leaf', on: 'Hold to touch the leaf' } },
    code: 'touched → fold the leaf, then open it slowly',
    how: 'If pin 2 is HIGH → turn the servo on pin 9 to 0° (folded), wait 2 seconds, then repeat 9 times: change "leaf" by 10, turn the servo to leaf, wait 0.2. Else → set leaf to 90 and turn the servo to 90° (open).',
    needs: ['if', 'servo', 'c:high'],
    loop: [when(high('D2'), [turn('D9', 0), wait(2), set('leaf', 0), repeat(9, add('leaf', 10), turn('D9', 'leaf'), wait(0.2))], [turn('D9', 90), wait(0.05)])],
    watch: {
      open: (s) => runs(s, 'code:servo') && angle(s) >= 80 && !now(s, 'touched'),
      folded: (s) => ever(s, 'open') && runs(s) && angle(s) >= 0 && angle(s) <= 10,
      opening: (s) => ever(s, 'folded') && runs(s) && angle(s) >= 30 && angle(s) <= 70,
      again: (s) => ever(s, 'opening') && runs(s) && angle(s) >= 80,
    },
    tests: [['Touch it: it folds at once, then opens slowly', 'Press Start, touch the leaf for a moment, and let go. Watch it wake up again.', ['open', 'folded', 'opening', 'again']]],
    explore: ['Make it wait longer before it opens.', 'Let it also fold at night, with a light sensor.', 'Use two touches: the second one makes it stay closed longer.'],
    learn: [
      ['Living things answer', 'Living things grow, breathe, need food, move, and answer to what happens around them. The touch-me-not plant (Mimosa) folds its leaves when something touches it.', 'servo'],
      ['This plant is a model', 'Our servo only acts like a leaf. The machine does not grow, does not eat and does not make new plants. So it is not alive, even if it moves.', 'blocks'],
    ],
    ask: ['Our servo plant moves when touched. Is it alive?', ['No, it does not grow or need food', 'Yes, because it moves', 'Yes, because it has wires'], 0, 'Moving alone is not enough. A living thing also grows, breathes, feeds and has young ones.'],
    play: [{ secs: 0.5 }, { room: { touch: true }, secs: 0.3 }, { room: { touch: false }, secs: 5 }],
  }),

  // ---------- 11. Nature’s Treasures ----------
  book(6, {
    id: 'b6-tank',
    title: 'Water tank saver',
    pieces: [sensor('soil', 'A0', 'water sensor (the soil sensor)'), pump('D7')],
    words: { soil: { title: '🚰 Water in the tank' } },
    code: 'tank low → pump ON, tank full → pump OFF',
    how: 'If A0 is less than 300 → turn pin 7 ON. If A0 is more than 700 → turn pin 7 OFF. In between, change nothing.',
    needs: ['if', 'v:analog'],
    loop: [when(lt(read('A0'), 300), [on('D7')]), when(gt(read('A0'), 700), [off('D7')]), wait(0.1)],
    watch: {
      fills: (s) => runs(s, 'pumping') && nowIs(s, 'soil') <= 5,
      full: (s) => ever(s, 'fills') && runs(s) && !now(s, 'pumping') && nowIs(s, 'soil') >= 7,
    },
    tests: [['Empty tank: it fills. Full: the pump stops alone', 'Press Start and slide the water down below 25%. Then watch: the pump fills the tank and stops before it spills.', ['fills', 'full']]],
    explore: ['Add a red LED for "tank nearly empty".', 'Count how often the pump ran today.', 'Put a bucket under a dripping tap for one hour. How much water is lost in a day?'],
    learn: [
      ['Water is a treasure', 'Most of the Earth’s water is salty sea water. Only a small part is fresh, and much of that is frozen. So every overflowing tank wastes something precious.', 'relay'],
      ['Two numbers, not one', 'The pump starts at "low" and stops at "full". With only one number it would switch on and off all the time.', 'sensorNumber'],
    ],
    ask: ['Why are there two numbers, 300 and 700?', ['So the pump does not switch on and off all the time', 'Because there are two tanks', 'Because the pump has two legs'], 0, 'The gap between "low" and "full" keeps the pump calm.'],
    play: [{ room: { moisture: 0.2 }, secs: 4 }],
  }),
  book(6, {
    id: 'b6-sunpanel',
    title: 'Sun-following panel',
    pieces: [knob('A0', 'where the sun is'), servo('D9', 'the solar panel')],
    code: 'turn the panel to where the sun is',
    how: 'Set a variable "angle" to A0 ÷ 5.7 (that makes 0 to 179). Turn the servo on pin 9 to angle. Wait 0.05.',
    needs: ['set', 'servo', 'v:analog'],
    loop: [set('angle', read('A0'), '÷', 5.7), turn('D9', 'angle'), wait(0.05)],
    watch: {
      morning: (s) => runs(s, 'code:servo') && angle(s) >= 0 && angle(s) <= 30,
      noon: (s) => runs(s, 'code:servo') && angle(s) >= 80 && angle(s) <= 100,
      evening: (s) => runs(s, 'code:servo') && angle(s) >= 150,
    },
    tests: [['Morning, noon and evening: the panel follows', 'Press Start and turn the knob slowly from one end to the other, like the sun across the sky.', ['morning', 'noon', 'evening']]],
    explore: ['Show "Morning", "Noon" or "Evening" on a screen.', 'At night, let the panel turn back to the east, ready for the next day.', 'Look where the sun is at 8, 12 and 4. (Never look straight into it!)'],
    learn: [
      ['Energy from the sun', 'Sunlight, wind and flowing water come back again and again: they are renewable. Coal and petrol took millions of years to form and can run out.', 'servo'],
      ['The knob is a model', 'A solar panel gives the most when it faces the sun. Real ones find the sun with two light sensors: they turn until both see the same. Here a knob stands in for the sun’s place.', 'sensorNumber'],
    ],
    ask: ['Which of these is renewable?', ['Sunlight', 'Coal', 'Petrol'], 0, 'The sun shines again tomorrow. Coal and petrol are gone once we burn them.'],
    play: [{ knob: 0.05 }, { knob: 0.5 }, { knob: 0.95 }],
  }),

  // ---------- 12. Beyond Earth ----------
  book(6, {
    id: 'b6-stars',
    title: 'Star pattern lights',
    pieces: [leds(STARS.map((p) => [p, 'white']))],
    code: 'light the five stars one by one',
    how: 'Turn pin 13 ON, wait 0.5. Then 12, 11, 8 and 7 the same way, and leave them ON. At the end wait 3 seconds, turn all OFF and wait 1 second.',
    needs: ['write', 'wait'],
    loop: [...STARS.flatMap((p) => [on(p), wait(0.5)]), wait(3), ...STARS.map(off), wait(1)],
    watch: {
      first: (s) => runs(s) && litNow(s) === 1,
      third: (s) => ever(s, 'first') && runs(s) && litNow(s) === 3,
      all: (s) => ever(s, 'third') && runs(s) && litNow(s) === 5,
    },
    tests: [['The stars appear one by one until all five shine', 'Press Start and look. Then move the LEDs on the board so that they make a big W: that is Cassiopeia!', ['first', 'third', 'all']]],
    explore: ['Move the LEDs into another pattern you know.', 'Let the stars go out one by one at "sunrise".', 'On a clear night, find the Big Dipper (Saptarishi) and follow its two end stars to the Pole Star.'],
    learn: [
      ['Pictures in the sky', 'People everywhere have joined stars into pictures: constellations. They helped travellers and farmers to find directions and seasons. Cassiopeia looks like a W or an M.', 'parallel'],
      ['Far, far away', 'Stars are suns. They look tiny because they are so far away. Stars of one pattern only look like neighbours: some are much further away than others.', 'loop'],
    ],
    ask: ['Why do stars look so small?', ['They are very far away', 'They are smaller than the Moon', 'They are holes in the sky'], 0, 'Many stars are bigger than our Sun, but extremely far away.'],
    play: [{ secs: 4 }],
  }),
  book(6, {
    id: 'b6-twinkle',
    title: 'Twinkling stars',
    pieces: [leds([['D9', 'white'], ['D10', 'yellow'], ['D11', 'blue']])],
    code: 'give each star a random brightness, again and again',
    how: 'Set pin 9 to "random 5 to 255". Do the same for pins 10 and 11. Then wait 0.15 seconds.',
    needs: ['pwm', 'v:random', 'wait'],
    loop: [pwm('D9', random(5, 255)), pwm('D10', random(5, 255)), pwm('D11', random(5, 255)), wait(0.15)],
    watch: { dim: (s) => runs(s, 'code:v:random', 'veryDim'), strong: (s) => runs(s, 'code:v:random', 'glowing') },
    tests: [['The stars get dim and bright by themselves', 'Press Start and enjoy. No two moments are the same.', ['dim', 'strong']]],
    explore: ['Change 0.15 to 0.5. Does it still look like twinkling?', 'Keep one light steady: that is a planet!', 'Real stars have colours too. Which is hotter, a blue or a red star? (Blue!)'],
    learn: [
      ['Why stars twinkle', 'Starlight is steady on its long way. Only at the end it passes through our moving air, which bends it a little this way and that. So the star seems to flicker.', 'pwm'],
      ['Planets shine calmly', 'Planets do not make light: they reflect sunlight. They look like tiny discs, not points, so the air disturbs them less and they hardly twinkle. That is how you can spot one.', 'ldr'],
    ],
    ask: ['What makes stars twinkle?', ['Moving air around the Earth', 'Stars switching on and off', 'Clouds in space'], 0, 'From space, above the air, stars do not twinkle at all.'],
    play: [{ secs: 6 }],
  }),
]
