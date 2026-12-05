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
      question: 'You swap a 3 V battery for a 9 V battery. What happens to the current?',
      options: ['It goes up', 'It goes down', 'It stays the same'],
      answer: 0,
      explain: 'More push (voltage) means more flow (current).',
    },
    {
      question: 'Which is the same as 0.02 A?',
      options: ['2 mA', '20 mA', '200 mA'],
      answer: 1,
      explain: 'Multiply by 1000: 0.02 × 1000 = 20 mA. That is the perfect current for an LED!',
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
      text: 'Here is one 1 kΩ resistor. What if we give the electrons a second lane, side by side?',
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
      question: 'An LED has one resistor. You add a second resistor side by side with it (in parallel). The LED gets…',
      options: ['Brighter', 'Dimmer', 'No change'],
      answer: 0,
      explain: 'Parallel lowers the total resistance, so more current flows and the LED gets brighter.',
    },
  ],
}
