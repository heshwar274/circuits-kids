import { MAGNET_MOMENTS } from './lessonsMagnets'
import type { LessonData } from './missions'

// Learning-only lessons (no building). They sit between missions on the path.
// "text" is for everyone; "deeper" is extra detail for older or curious learners.

export const VOLTAGE_CURRENT: LessonData = {
  title: 'Voltage & current',
  slides: [
    {
      title: 'What is electricity?',
      text: 'Everything is made of tiny atoms, and inside atoms are even tinier electrons. In a metal wire, some electrons are free to wander. When they all drift the same way, that is electricity!',
      scene: 'wire',
      deeper:
        'Electrons carry a negative electric charge. Metals like copper are conductors: each atom shares an outer electron that can move freely. Rubber and plastic hold their electrons tightly, so they are insulators. That is why wires are wrapped in plastic!',
    },
    {
      title: 'Think of water in pipes',
      text: 'Imagine the wire is a pipe full of water, with a pump and a water wheel. In a circuit, the battery is the pump, the electrons are the water, and the bulb is the wheel!',
      scene: 'pumpTap',
      action: {
        prompt: 'Tap the pump to start pushing the water!',
        hint: 'The pump is the blue circle on the left. Give it a tap!',
        done: 'Look at it go! The pump pushes the water round and the wheel spins. A battery pushes electrons round a circuit in just the same way.',
      },
      deeper:
        'Real electrons drift surprisingly slowly, often less than a millimetre per second! But the push travels down the wire almost at the speed of light. It is like a tube already full of marbles: push one in at one end and one pops out of the other end straight away. That is why a light turns on instantly.',
    },
    {
      title: 'Current is the flow',
      text: 'Current is how much electricity flows past a point every second, like counting water drops going by. We measure it in amps (A). LEDs only need a tiny current, so we often use milliamps (mA).',
      scene: 'loop',
      formula: '1 A = 1000 mA',
      deeper:
        'One amp means about 6,240,000,000,000,000,000 electrons (6.24 × 10¹⁸) pass by every second! Scientists call that bundle of charge one coulomb (C), so 1 A = 1 coulomb per second. The letter for current in formulas is I.',
    },
    {
      title: 'Voltage is the push',
      text: 'Voltage is how hard the battery pushes the electrons. We measure it in volts (V). This battery is 3 V, which is a gentle push, so only a little current flows and the bulb glows softly.',
      scene: 'pushLow',
      deeper:
        'Voltage is really the energy each bit of charge carries. 1 volt = 1 joule of energy for every coulomb. Voltage is always measured between two points, like the + and − ends of a battery. The letter for voltage in formulas is V.',
    },
    {
      title: 'More push, more flow',
      text: "What happens if the battery pushes harder? Let's find out!",
      scene: 'voltSlider',
      action: {
        prompt: 'Drag the slider all the way up to 9 V and watch the bulb.',
        hint: 'The slider is just under the picture. Drag the dot to the right!',
        done: 'Wow! A 9 V battery pushes three times harder than 3 V. More electrons flow, so the bulb glows brighter. More voltage, more current!',
      },
      formula: 'more V → more I',
      deeper:
        'A 9 V battery gives every coulomb of charge 9 joules of energy to spend on its trip round the loop. The parts in the loop (bulb, resistor…) use up all of that energy before the charge gets back to the battery.',
    },
    {
      title: 'It needs a full loop',
      text: 'Electricity only flows when there is a complete loop from the + side of the battery back to the − side. Uh oh, this loop is broken!',
      scene: 'fixGap',
      action: {
        prompt: 'Tap the gap to join the wire back together.',
        hint: 'Look for the red cross on the bottom wire, and tap it.',
        done: 'Fixed! The loop is complete, so electrons flow and the bulb lights up. Break the loop anywhere and the flow stops everywhere.',
      },
      deeper:
        'Long ago, scientists guessed that current flows from + to −. Much later they found electrons actually move from − to +! We still draw "conventional current" going from + to −. Both describe the same circuit, so do not worry: the maths works the same way.',
    },
    MAGNET_MOMENTS.wire,
  ],
  quiz: [
    {
      question: 'What is current?',
      options: ['How hard the battery pushes', 'How much electricity flows each second', 'How long the wire is'],
      answer: 1,
      explain: 'Current is the flow of electricity. We measure it in amps (A).',
    },
    {
      question: 'In the water picture, what is the battery like?',
      options: ['The pipe', 'The water', 'The pump'],
      answer: 2,
      explain: 'The battery pushes the electrons round, just like a pump pushes water.',
    },
    {
      question: 'You take out the 3 V battery and put in a 9 V battery. What happens to the current?',
      options: ['It goes up', 'It goes down', 'It stays the same'],
      answer: 0,
      explain: 'More push (voltage) means more flow (current).',
    },
  ],
}

export const RESISTORS: LessonData = {
  title: 'What is a resistor?',
  slides: [
    {
      title: 'A squeeze in the pipe',
      text: 'A resistor makes it harder for electricity to flow. It is like a narrow bit of pipe: the water has to squeeze through, so less water flows round the whole loop.',
      scene: 'narrow',
      deeper:
        'Inside, many resistors are a thin layer of carbon or metal film. Electrons keep bumping into its atoms, which makes it hard for them to get through. A longer or thinner resistor material gives more resistance.',
    },
    {
      title: 'Resistance is measured in ohms',
      text: 'How much a resistor resists is called its resistance. We measure it in ohms, written with the Greek letter Ω (omega). 100 Ω is a small squeeze. 10,000 Ω is a really tight one!',
      scene: 'resistor',
      formula: '1 kΩ = 1000 Ω',
      deeper:
        'k means kilo, which is 1000, so 4.7 kΩ = 4700 Ω. Some circuits even use MΩ (mega-ohms), which is a million ohms! The letter for resistance in formulas is R.',
    },
    {
      title: 'Bigger resistance, less current',
      text: 'Here is an empty spot in the loop, and three resistors to choose from. The bigger the resistance, the fewer electrons get through.',
      scene: 'pickResistor',
      action: {
        prompt: 'Tap the resistor that will make the bulb the dimmest.',
        hint: 'Remember: the biggest number of ohms is the tightest squeeze.',
        done: 'Yes! 10 kΩ is the tightest squeeze, so the current is smallest and the bulb is dim. The resistor does not eat electrons: it slows down the whole loop at once.',
      },
      formula: 'more R → less I',
      deeper:
        'In a single loop, the current is the same at every point. It is not "used up" by the resistor! What the resistor uses up is some of the voltage (the push). You will work this out exactly with Ohm\'s law soon.',
    },
    {
      title: 'Where does the energy go?',
      text: 'When electrons squeeze through a resistor, they bump into atoms and make them jiggle. Jiggling atoms means heat! Toasters, kettles and hair dryers are giant resistors that get hot on purpose.',
      scene: 'heat',
      deeper:
        'The power turned into heat is P = I² × R, measured in watts (W). Every resistor has a power rating, like ¼ W. Push more power than that through it and it gets hot enough to smoke! Old-style light bulbs had a thin wire that got so hot it glowed white.',
    },
    {
      title: 'Why LEDs need one',
      text: 'An LED on its own lets almost unlimited current through, so it burns out. Remember the 💥? A resistor keeps the current safe, around 20 mA, so the LED glows happily for years.',
      scene: 'resistor',
      deeper:
        'An LED is not like a resistor. Once it has enough voltage to turn on, a tiny bit more voltage makes the current shoot up enormously. That is why we always pair it with a resistor, which sets the current in a steady, predictable way.',
    },
    {
      title: 'Reading the colour bands',
      text: 'Resistors are tiny, so instead of printing numbers on them, we use coloured stripes! Band 1 and band 2 are digits. Band 3 says how many zeros to add. Orange, orange, brown means 3, 3 and one zero: 330 Ω.',
      scene: 'colorPick',
      action: {
        prompt: 'Your turn! Tap the colour that means 4.',
        hint: 'Count along the chips, starting from black, which means 0.',
        done: 'Yellow means 4! So yellow, violet, brown would be 4, 7 and one zero: 470 Ω.',
      },
      deeper:
        'A memory trick for the colours 0 to 9: "Black Bears Run Over Your Garden But Violets Grow Wild" (black, brown, red, orange, yellow, green, blue, violet, grey, white). The 4th band, often gold, is the tolerance: gold means the real value may be up to 5% off. Look closely at the resistors on your board: their bands match their value!',
    },
    {
      title: 'Resistors with a knob',
      text: 'Some resistors have a knob you can turn! Turning it changes the resistance, so the current changes too. Volume knobs and light dimmers work like this. They are called potentiometers, or "pots".',
      scene: 'knobTurn',
      action: {
        prompt: 'Drag the knob round to make the bulb really dim.',
        hint: 'Press on the grey knob and drag it round to the left.',
        done: 'Nice! Turning the knob added resistance, so less current flowed and the bulb dimmed. That is how a dimmer switch works!',
      },
      deeper:
        'Inside a pot there is a curved strip of resistive material and a sliding contact called the wiper. Turning the knob moves the wiper, changing how much of the strip the current has to travel through. Light sensors (LDRs) and temperature sensors (thermistors) are resistors that change on their own!',
    },
  ],
  quiz: [
    {
      question: 'What does a resistor do?',
      options: ['Makes electricity', 'Makes it harder for current to flow', 'Stores electricity for later'],
      answer: 1,
      explain: 'A resistor is like a narrow pipe: it reduces the current.',
    },
    {
      question: 'Which resistor lets the LEAST current through?',
      options: ['100 Ω', '1 kΩ', '10 kΩ'],
      answer: 2,
      explain: '10 kΩ = 10,000 Ω. That is the tightest squeeze, so the least current.',
    },
    {
      question: 'Where does the energy go in a resistor?',
      options: ['It turns into heat', 'It disappears', 'It goes back into the battery'],
      answer: 0,
      explain: 'Electrons bump into atoms and make them jiggle, which is heat.',
    },
    {
      question: 'A resistor has bands red, red, brown. What is its value?',
      options: ['22 Ω', '220 Ω', '2200 Ω'],
      answer: 1,
      explain: 'Red = 2, red = 2, brown = add one zero. So 2, 2, 0 = 220 Ω.',
    },
  ],
}

export const SERIES_PARALLEL: LessonData = {
  title: 'Series & parallel',
  slides: [
    {
      title: 'Series: one after another',
      text: 'When parts are joined end to end on a single road, they are in series. Every electron has to go through every part, one after the other.',
      scene: 'series',
      deeper:
        'In series, the same current flows through every part, because there is nowhere else for it to go. The battery\'s voltage gets shared out between the parts.',
    },
    {
      title: 'In series, resistances add up',
      text: 'Here is one 330 Ω resistor. What happens if we add another one in a row?',
      scene: 'addSeries',
      action: {
        prompt: 'Tap the empty spot to add a second resistor in series.',
        hint: 'The empty spot is on the bottom wire, with a plus sign in it.',
        done: 'Two squeezes in a row! 330 Ω + 330 Ω = 660 Ω. More total resistance means less current, so the bulb is dimmer.',
      },
      formula: 'R total = R₁ + R₂',
      deeper:
        'This works for any number of resistors: R = R₁ + R₂ + R₃ + … Engineers use this trick to make values they do not have. Need 550 Ω? Put 220 Ω and 330 Ω in series!',
    },
    {
      title: 'One break stops everything',
      text: "Series has a weakness. Let's see what happens when one part breaks.",
      scene: 'breakSeries',
      action: {
        prompt: 'Tap one of the resistors to break it.',
        hint: 'Tap either of the yellow resistors on the bottom wire.',
        done: 'Everything stopped! In series there is only one road, so one break cuts the whole loop. Old fairy lights were like this: one dead bulb and the whole string went dark!',
      },
    },
    {
      title: 'Parallel: side by side',
      text: 'In parallel, parts sit side by side, like extra lanes on a road. The current splits up: some electrons go through one lane and some through the other. Then they join back together.',
      scene: 'parallel',
      deeper:
        'Every branch in parallel gets the full battery voltage. The currents in the branches add up to the total current from the battery. Lower-resistance branches get a bigger share of the current.',
    },
    {
      title: 'In parallel, resistance goes DOWN',
      text: 'The electrons have only one lane with a 1 kΩ resistor. What happens when we give them a second lane?',
      scene: 'addParallel',
      action: {
        prompt: 'Tap the empty lane to add a second resistor in parallel.',
        hint: 'The empty lane is the dashed wire at the bottom.',
        done: 'More lanes, more flow! Two 1 kΩ resistors side by side make just 500 Ω. That is even smaller than one of them, so the bulb gets brighter.',
      },
      formula: 'two equal resistors → half',
      deeper:
        'The full rule is 1/R = 1/R₁ + 1/R₂. For two resistors there is a shortcut: R = (R₁ × R₂) ÷ (R₁ + R₂). Try it: (1000 × 1000) ÷ (1000 + 1000) = 500 Ω. Two equal resistors always give half.',
    },
    {
      title: 'One break? The rest keeps going',
      text: 'Now, what happens if one lane breaks?',
      scene: 'breakParallel',
      action: {
        prompt: 'Tap one of the resistors to break it.',
        hint: 'Tap either of the yellow resistors.',
        done: 'The other lane keeps going! The bulb is a bit dimmer, but it still glows. That is why homes are wired in parallel: switch off the TV and the fridge stays on.',
      },
      deeper:
        'With one branch gone, only one lane is left, so total resistance goes back up and the current drops. The bulb here gets a bit dimmer, but it keeps glowing.',
    },
    {
      title: 'Quick summary',
      text: 'Series: one road, resistances add up, the total gets BIGGER. Parallel: side-by-side lanes, the total gets SMALLER. Now it is your turn to build both!',
      scene: 'parallel',
      formula: 'series ➕ bigger · parallel ➗ smaller',
    },
  ],
  quiz: [
    {
      question: 'Two 220 Ω resistors in series. What is the total?',
      options: ['110 Ω', '220 Ω', '440 Ω'],
      answer: 2,
      explain: 'In series, resistances add up: 220 + 220 = 440 Ω.',
    },
    {
      question: 'Two 1 kΩ resistors in parallel. What is the total?',
      options: ['500 Ω', '1 kΩ', '2 kΩ'],
      answer: 0,
      explain: 'Two equal resistors in parallel give half: 1000 ÷ 2 = 500 Ω.',
    },
    {
      question: 'Lights in a house are wired in parallel. One bulb breaks. What happens?',
      options: ['All the lights go out', 'The other lights stay on', 'The other lights explode'],
      answer: 1,
      explain: 'Each light has its own lane, so the others keep working.',
    },
    {
      question: 'An LED has one resistor. You add a second resistor side by side with it. How does the LED change?',
      options: ['Brighter', 'Dimmer', 'No change'],
      answer: 0,
      explain: 'Parallel lowers the total resistance, so more current flows and the LED gets brighter.',
    },
  ],
}

export const SWITCHES: LessonData = {
  title: 'Switches: open & closed',
  slides: [
    {
      title: 'A gap you control',
      text: 'Remember: electricity only flows round a complete loop. A switch is a part that makes a gap in the loop, and lets you close it whenever you want.',
      scene: 'switchOpen',
    },
    {
      title: 'Closed means ON',
      text: 'When the switch is closed, its metal lever touches both sides. The loop is complete and the bulb lights. Engineers say closed for ON and open for OFF.',
      scene: 'switchClosed',
      deeper:
        'It sounds backwards, but think of a drawbridge: when the bridge is closed, cars can cross. When it is open, they cannot. A closed switch is a bridge for electrons.',
    },
    {
      title: 'Your turn: flip it!',
      text: 'Here is a loop with an open switch. The electrons are waiting.',
      scene: 'switchTap',
      action: {
        prompt: 'Tap the switch to close the loop.',
        hint: 'The switch is on the bottom wire. Tap it!',
        done: 'Click! The lever closed the gap, the loop is complete, and the bulb lights up.',
      },
    },
    {
      title: 'Two switches in a row',
      text: 'What if there are TWO switches one after another, in series? Electrons must cross both bridges.',
      scene: 'andGate',
      action: {
        prompt: 'Find a way to light the bulb.',
        hint: 'One switch is not enough. Try turning on both!',
        done: 'You needed switch A AND switch B. This is called an AND.',
      },
      deeper:
        'A safety machine might use an AND: it only starts if the lid is closed AND the start button is pressed.',
    },
    {
      title: 'Two switches side by side',
      text: 'Now the switches are side by side, in parallel. There are two roads to the bulb.',
      scene: 'orGate',
      action: {
        prompt: 'Light the bulb using only ONE switch.',
        hint: 'Tap just one switch, either one.',
        done: 'Either road works! Switch A OR switch B. This is called an OR.',
      },
      deeper:
        'A doorbell with a button at the front door and another at the back door uses an OR: either button rings the bell.',
    },
    {
      title: 'Switches everywhere',
      text: 'Light switches, keyboard keys, game controller buttons and the power button on a computer are all switches. Next, you will build your own!',
      scene: 'switchClosed',
    },
  ],
  quiz: [
    {
      question: 'A switch is "closed". Is the light on or off now?',
      options: ['On', 'Off'],
      answer: 0,
      explain: 'Closed means the gap is closed, so the loop is complete and the light is ON.',
    },
    {
      question: 'Two switches are in one row. A is ON, and B is OFF. Does the bulb light up?',
      options: ['On', 'Off'],
      answer: 1,
      explain: 'In series both must be on (AND). B makes a gap, so nothing flows.',
    },
    {
      question: 'Two switches are side by side, each in its own lane. Only B is ON. Does the bulb light up?',
      options: ['On', 'Off'],
      answer: 0,
      explain: 'In parallel either switch is enough (OR). B gives the electrons a road.',
    },
  ],
}

export const MULTIMETER: LessonData = {
  title: 'The multimeter',
  slides: [
    {
      title: 'A tool to see voltage',
      text: 'We cannot see electricity, but we can measure it! A multimeter is the electronics detective\'s favourite tool.',
      scene: 'meter',
    },
    {
      title: 'Two probes',
      text: 'The meter has two probes: a red one and a black one. To measure voltage, touch the red probe on one side of a part and the black probe on the other side.',
      scene: 'meter',
      deeper:
        'Voltage is always measured between TWO points, because it is a difference in push, like the difference in height between the top and bottom of a slide.',
    },
    {
      title: 'Red on +, black on −',
      text: 'Touch the red probe to battery plus and the black probe to battery minus, and the meter shows 9 volts. Swap them and it shows minus 9!',
      scene: 'meter',
      formula: 'red on + → 9.00 V',
    },
    {
      title: 'Your turn: be a detective',
      text: 'Let us measure every part of this glowing circuit.',
      scene: 'meterProbe',
      action: {
        prompt: 'Tap the battery, the bulb and the resistor to measure each one.',
        hint: 'Tap each part. The meter shows the voltage across it.',
        done: 'Battery 9 volts, LED 2 volts, resistor 7 volts. Did you spot it? 2 + 7 = 9!',
      },
    },
    {
      title: 'The voltages add up',
      text: 'The battery\'s push gets shared out around the loop. The parts use up all of it, and not a single volt more.',
      scene: 'series',
      formula: '9 V = 2 V + 7 V',
      deeper:
        'Scientists call this Kirchhoff\'s voltage law, after Gustav Kirchhoff, who discovered it in 1845. It works for every loop in every circuit.',
    },
    {
      title: 'Measuring current',
      text: 'A multimeter can also measure current in milliamps, but then it must go IN the loop, so the current flows through it. For now, we will stick to volts.',
      scene: 'loop',
    },
  ],
  quiz: [
    {
      question: 'To measure the voltage across a resistor, where do the probes go?',
      options: ['Both on the same end', 'One on each end', 'Anywhere on the board'],
      answer: 1,
      explain: 'Voltage is the difference between two points, so you need one probe on each side.',
    },
    {
      question: 'A 9 V battery lights an LED that uses 2 V. How many volts does the resistor use?',
      options: ['2 V', '7 V', '9 V'],
      answer: 1,
      explain: 'The voltages add up to the battery: 9 − 2 = 7 V.',
    },
    {
      question: 'The red probe is on battery −, and the black probe is on battery +. What does the meter show?',
      options: ['9 V', '0 V', '−9 V'],
      answer: 2,
      explain: 'Swapping the probes flips the sign: the meter shows −9 V.',
    },
  ],
}

export const POTENTIOMETERS: LessonData = {
  title: 'Knobs & voltage dividers',
  slides: [
    {
      title: 'A resistor with a knob',
      text: 'A potentiometer, or pot for short, is a resistor you can change by turning a knob. It has three legs instead of two.',
      scene: 'knob',
    },
    {
      title: 'What is inside?',
      text: 'Inside there is a curved track made of resistive material, with a leg at each end. A little metal finger called the wiper slides along the track. The wiper is the middle leg.',
      scene: 'potInside',
      deeper:
        'The track is usually carbon, like a pencil line. A 10 kΩ pot has 10 kΩ between its two end legs, whatever the knob does.',
    },
    {
      title: 'Using it as a dimmer',
      text: 'Connect one end leg and the middle leg. Turning the knob changes how much track the electrons must travel through: more track, more resistance, dimmer LED.',
      scene: 'knobTurn',
      action: {
        prompt: 'Turn the knob to make the bulb dim.',
        hint: 'Drag the knob\'s slider.',
        done: 'More track in the way means more resistance, so less current.',
      },
    },
    {
      title: 'Splitting the voltage',
      text: 'Now connect 9 V across the two end legs. The wiper picks a voltage in between, depending on where it sits on the track. This is called a voltage divider.',
      scene: 'divider',
      action: {
        prompt: 'Slide the wiper until the meter shows about 4.5 volts: half the battery.',
        hint: 'Move it to the middle of the track.',
        done: 'Half way along the track gives half the voltage!',
      },
      formula: 'V wiper = 9 V × (position)',
      deeper:
        'With two resistors R₁ and R₂ in series, the voltage between them is V × R₂ ÷ (R₁ + R₂). A pot is just R₁ and R₂ that you can change by turning a knob.',
    },
    {
      title: 'Careful at the end!',
      text: 'Turned all the way to one end, the pot has almost zero ohms. An LED with nothing else to protect it would burn! Always keep a safety resistor in the loop too.',
      scene: 'burnt',
    },
  ],
  quiz: [
    {
      question: 'How many legs does a potentiometer have?',
      options: ['Two', 'Three', 'Four'],
      answer: 1,
      explain: 'Two end legs and the wiper in the middle.',
    },
    {
      question: 'The wiper is exactly in the middle, and the battery has 9 V. How many volts does the middle give?',
      options: ['9 V', '4.5 V', '0 V'],
      answer: 1,
      explain: 'Half way along the track gives half the voltage: 4.5 V.',
    },
    {
      question: 'Why do we also need a fixed resistor in the dimmer?',
      options: ['To make it look nice', 'So the LED cannot burn at the end of the knob', 'To make the battery last forever'],
      answer: 1,
      explain: 'At the end of the knob the pot is nearly 0 Ω, so the fixed resistor keeps the current safe.',
    },
  ],
}

export const SENSORS: LessonData = {
  title: 'Sensors: resistors that feel',
  slides: [
    {
      title: 'Parts that sense the world',
      text: 'A sensor is a part that changes when something in the world changes: light, heat, sound or touch. Many sensors are just resistors that change all by themselves!',
      scene: 'ldr',
    },
    {
      title: 'The light sensor (LDR)',
      text: 'LDR stands for Light Dependent Resistor. In the dark it has a huge resistance. In bright light its resistance drops a lot.',
      scene: 'ldr',
      formula: 'more light → less resistance',
      deeper:
        'The wiggly track is made of a special material called cadmium sulfide. Light gives its electrons energy so they can move, which makes it conduct better.',
    },
    {
      title: 'Your turn: bring the sun up',
      text: 'Here is an LDR in a loop with a bulb. It is night time.',
      scene: 'ldrSun',
      action: {
        prompt: 'Drag the slider to bring out the sun.',
        hint: 'The slider is under the picture. Drag it towards the sun.',
        done: 'More light, less resistance, more current. The bulb lights up!',
      },
    },
    {
      title: 'Other sensors',
      text: 'A thermistor changes resistance with heat. A pressure sensor changes when pressed. Engineers use them in thermostats, phones, cars and robots.',
      scene: 'heat',
      deeper:
        'Your phone has many sensors: light (to dim the screen), motion, a compass, and pressure. Each one is read by measuring a changing voltage, just like our meter does.',
    },
  ],
  quiz: [
    {
      question: 'What does LDR stand for?',
      options: ['Light Dependent Resistor', 'Long Dark Road', 'Low Danger Resistor'],
      answer: 0,
      explain: 'A Light Dependent Resistor: its resistance depends on light.',
    },
    {
      question: 'You shine a torch on an LDR. Its resistance…',
      options: ['Goes up', 'Goes down', 'Stays the same'],
      answer: 1,
      explain: 'More light makes the LDR conduct better, so its resistance goes down.',
    },
    {
      question: 'An LED and a light sensor are in one row. It gets dark. How does the LED change?',
      options: ['Brighter', 'Dimmer'],
      answer: 1,
      explain: 'In the dark the LDR resistance goes up, so less current flows and the LED gets dimmer.',
    },
  ],
}

export const BUTTONS: LessonData = {
  title: 'Buttons vs switches',
  slides: [
    {
      title: 'A switch stays put',
      text: 'You already know switches. Flip one ON and it stays ON, even when you walk away. Like the light switch in your room.',
      scene: 'switchClosed',
    },
    {
      title: 'A button springs back',
      text: 'A push button is different. It is only ON while your finger holds it down. Let go, and a tiny spring pushes it back OFF.',
      scene: 'buttonSpring',
      deeper:
        'Engineers call this a momentary switch: it only closes the gap for a moment. A switch that stays where you put it is called a latching switch.',
    },
    {
      title: 'Your turn: hold it!',
      text: 'Here is a loop with a push button on the bottom wire.',
      scene: 'buttonHold',
      action: {
        prompt: 'Press and hold the button, then let go.',
        hint: 'Press the red button and keep holding it. Then lift your finger.',
        done: 'While you held it, the loop was complete and the bulb glowed. When you let go, it sprang back and the bulb went off!',
      },
    },
    {
      title: 'Push button or switch: which one do you take?',
      text: 'Use a switch when something should stay on, like a lamp. Use a button when something should only happen while you press, like a doorbell.',
      scene: 'switchVsButton',
    },
    {
      title: 'Meet the buzzer',
      text: 'A buzzer is a tiny speaker that beeps when electricity flows through it. Like an LED, it has a + side and a − side: the long leg (+) goes towards the battery’s +. Wire it the wrong way round and it stays quiet.',
      scene: 'buzzer',
    },
    MAGNET_MOMENTS.speaker,
    {
      title: 'Buttons are everywhere',
      text: 'Doorbells, keyboards, game controllers, lift buttons and the keys on a calculator are all push buttons. Next, you will build a doorbell!',
      scene: 'doorbell',
      deeper:
        'Later, when you code an Arduino, a button tells your program something happened. The program decides what to do, so one press could even keep a light on!',
    },
  ],
  quiz: [
    {
      question: 'You press a push button, then let go. What happens?',
      options: ['It stays ON', 'It springs back OFF', 'It breaks'],
      answer: 1,
      explain: 'A push button is only ON while you hold it. A spring pushes it back OFF.',
    },
    {
      question: 'Which one should a doorbell use?',
      options: ['A push button', 'A switch'],
      answer: 0,
      explain: 'A doorbell should only ring while someone presses it, so it uses a push button.',
    },
    {
      question: 'Which one should a bedroom lamp use?',
      options: ['A push button', 'A switch'],
      answer: 1,
      explain: 'You want the lamp to stay on after you take your hand away, so a switch is better.',
    },
  ],
}
