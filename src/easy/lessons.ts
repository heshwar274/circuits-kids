import type { LessonData } from '../missions'
import { MAGNET_MOMENTS } from '../lessonsMagnets'

// ======================================================================
// 🌱 The easier first steps: shorter lessons, a mission after every lesson, extra slides for later (🔬 I want to know more).
// Only for people where the owner ticked it (extras.ts). The lessons of everybody else are in lessons.ts and lessonsWires.ts.
// ======================================================================

export const PLUS_MINUS: LessonData = {
  title: 'Plus and minus',
  slides: [
    {
      title: 'The two sides of a battery',
      text: 'You made a bulb glow! Now look at the signs. Plus is the way out. Minus is the way back home. We use red wires for plus and black wires for minus.',
      scene: 'plusMinus',
      action: {
        prompt: 'Tap the plus side. Then tap the minus side.',
        hint: 'Plus looks like a small cross. Minus is a small line.',
        done: 'Right! Out from plus, home to minus.',
      },
    },
    {
      title: 'An LED has two sides too',
      text: 'Look at its legs. One is longer. The long leg goes to plus. The short leg goes to minus. The wrong way round, an LED stays dark.',
      scene: 'ledLegs',
      action: {
        prompt: 'Tap the long leg first. Then the short leg.',
        hint: 'The long leg reaches further down.',
        done: 'Great! Long leg to plus, short leg to minus.',
      },
    },
    {
      title: 'Never plus straight to minus!',
      text: 'A wire from plus straight to minus skips the bulb. Far too much electricity rushes through, and the wire and the battery get very hot. This is called a short circuit.',
      scene: 'shortWire',
      action: {
        prompt: 'Find the dangerous wire and tap it.',
        hint: 'Which wire does not go through the bulb?',
        done: 'You saved the battery! The electricity must always go through a part, like a bulb or an LED with its resistor.',
      },
    },
  ],
  // 🔬 for later: opens from the end of the lesson
  more: [
    {
      title: 'Some parts don’t care',
      text: 'Some parts have a plus and a minus side. Others work both ways round.',
      scene: 'whichSides',
      action: {
        prompt: 'Find the three parts that have a plus and a minus side.',
        hint: 'Think of the battery, the part with a long leg, and the one that beeps.',
        done: 'Battery, LED and buzzer: look at their signs. Resistor, switch and button: any way is fine.',
      },
    },
  ],
  quiz: [
    {
      question: 'Where does the long leg of an LED go?',
      options: ['To the plus side', 'To the minus side', 'Nowhere'],
      answer: 0,
      explain: 'Long leg to plus. The short leg goes to minus.',
    },
    {
      question: 'A wire goes from plus straight to minus. Is that OK?',
      options: ['Yes, it is faster', 'No, it gets very hot', 'Yes, but only at night'],
      answer: 1,
      explain: 'That is a short circuit. The electricity must always go through a part.',
    },
  ],
}

// The names on an Arduino: only when the Arduino is really there (Chapter 3)
export const GND: LessonData = {
  title: 'What is GND?',
  slides: [
    {
      title: 'What is GND?',
      text: 'An Arduino has no plus and minus signs. It uses other names. 5V is its plus side. GND is its minus side: the way back home. GND is short for ground.',
      scene: 'findGnd',
      action: {
        prompt: 'Tap 5V, the plus side. Then tap a GND, the minus side.',
        hint: 'Read the names above the dots.',
        done: 'Yes! There is more than one GND. They are joined inside the board, so you can use any of them.',
      },
      formula: '5V and VCC are plus · GND is minus',
    },
    {
      title: 'A sensor has three legs',
      text: 'VCC is plus, so it goes to 5V. GND is minus, so it goes to GND. OUT sends the message, so it goes to a pin.',
      scene: 'wireSensor',
      action: {
        prompt: 'Make the three wires. Follow the hand.',
        hint: 'VCC to 5V, GND to GND, OUT to pin 2.',
        done: 'Perfect! Plus to plus, minus to minus, and the message to a pin.',
      },
    },
  ],
  quiz: [
    {
      question: 'What is GND on an Arduino?',
      options: ['The plus side', 'The minus side, the way back home', 'A button'],
      answer: 1,
      explain: 'GND is the minus side. 5V is the plus side.',
    },
    {
      question: 'A sensor says VCC. Where does it go?',
      options: ['To GND', 'To 5V', 'To pin 2'],
      answer: 1,
      explain: 'VCC is the plus side of the sensor, so it goes to 5V.',
    },
  ],
}

export const VOLTAGE_CURRENT: LessonData = {
  title: 'Voltage & current',
  slides: [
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
      text: "Voltage is how hard the battery pushes. We measure it in volts (V). What happens if it pushes harder? Let's find out!",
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
  ],
  // 🔬 for later: opens from the end of the lesson
  more: [
    {
      title: 'What is electricity?',
      text: 'Everything is made of tiny atoms, and inside atoms are even tinier electrons. In a metal wire, some electrons are free to wander. When they all drift the same way, that is electricity!',
      scene: 'wire',
      deeper:
        'Electrons carry a negative electric charge. Metals like copper are conductors: each atom shares an outer electron that can move freely. Rubber and plastic hold their electrons tightly, so they are insulators. That is why wires are wrapped in plastic!',
    },
    {
      title: 'A gentle push',
      text: 'Voltage is how hard the battery pushes the electrons. We measure it in volts (V). This battery is 3 V, which is a gentle push, so only a little current flows and the bulb glows softly.',
      scene: 'pushLow',
      deeper:
        'Voltage is really the energy each bit of charge carries. 1 volt = 1 joule of energy for every coulomb. Voltage is always measured between two points, like the + and − ends of a battery. The letter for voltage in formulas is V.',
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
  ],
  quiz: [
    {
      question: 'What is current?',
      options: ['How hard the battery pushes', 'How much electricity flows each second', 'How long the wire is'],
      answer: 1,
      explain: 'Current is the flow of electricity. We measure it in amps (A).',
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
      title: 'Bigger resistance, less current',
      text: 'Here is an empty spot in the loop, and three resistors to choose from. We measure resistance in ohms (Ω). More ohms, less electricity.',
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
      title: 'Why LEDs need one',
      text: 'An LED on its own lets almost unlimited current through, so it burns out. Remember the 💥? A resistor keeps the current safe, around 20 mA, so the LED glows happily for years.',
      scene: 'resistor',
      deeper:
        'An LED is not like a resistor. Once it has enough voltage to turn on, a tiny bit more voltage makes the current shoot up enormously. That is why we always pair it with a resistor, which sets the current in a steady, predictable way.',
    },
  ],
  // 🔬 for later: opens from the end of the lesson
  more: [
    {
      title: 'Resistance is measured in ohms',
      text: 'How much a resistor resists is called its resistance. We measure it in ohms, written with the Greek letter Ω (omega). 100 Ω is a small squeeze. 10,000 Ω is a really tight one!',
      scene: 'resistor',
      formula: '1 kΩ = 1000 Ω',
      deeper:
        'k means kilo, which is 1000, so 4.7 kΩ = 4700 Ω. Some circuits even use MΩ (mega-ohms), which is a million ohms! The letter for resistance in formulas is R.',
    },
    {
      title: 'Where does the energy go?',
      text: 'When electrons squeeze through a resistor, they bump into atoms and make them jiggle. Jiggling atoms means heat! Toasters, kettles and hair dryers are giant resistors that get hot on purpose.',
      scene: 'heat',
      deeper:
        'The power turned into heat is P = I² × R, measured in watts (W). Every resistor has a power rating, like ¼ W. Push more power than that through it and it gets hot enough to smoke! Old-style light bulbs had a thin wire that got so hot it glowed white.',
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
  ],
}

export const SERIES_PARALLEL: LessonData = {
  title: 'Series & parallel',
  slides: [
    {
      title: 'In series, resistances add up',
      text: 'One after another on one road is called series. Here is one 330 Ω resistor. What happens if we add another one in a row?',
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
      title: 'In parallel, resistance goes DOWN',
      text: 'Side by side, like two lanes of a road, is called parallel. Here is one 1 kΩ resistor. What if the electrons get a second lane?',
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
  ],
  // 🔬 for later: opens from the end of the lesson
  more: [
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
    MAGNET_MOMENTS.wire,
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
      question: 'You put the red probe on battery − and the black on battery +. The meter shows…',
      options: ['9 V', '0 V', '−9 V'],
      answer: 2,
      explain: 'Swapping the probes flips the sign: the meter shows −9 V.',
    },
  ],
}
