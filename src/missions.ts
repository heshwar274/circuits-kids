import type { PartType } from './store'

// What the app knows about the board right now.
export type Status = {
  hasBattery: boolean
  hasLed: boolean
  hasResistor: boolean
  wired: boolean // a complete, correct loop
  lit: boolean // an LED is glowing
  softGlow: boolean // an LED glows softly (half brightness or less)
  nonRedLed: boolean // an LED has been changed to another colour
  litNonRed: boolean // a non-red LED is glowing
  resistorCount: number // resistors on the board
  totalOhms: number // total resistance the LED's current goes through
  series: boolean // 2+ resistors carrying current, one after another
  parallel: boolean // 2+ resistors carrying current, side by side
}

// The little animated pictures at the top of each lesson slide.
export type SceneName =
  | 'loop' // electrons running round a simple loop
  | 'resistor' // same loop, slowed down by a resistor
  | 'burnt' // way too much current: the LED pops
  | 'ohm' // a big resistor: slow flow, soft glow
  | 'open' // a broken loop: nothing flows
  | 'wire' // zoom into a wire: electrons drifting
  | 'water' // water pipes: pump = battery, wheel = bulb
  | 'pushLow' // 3 V battery: gentle push
  | 'pushHigh' // 9 V battery: strong push
  | 'narrow' // a narrow pipe, like a resistor
  | 'heat' // a resistor getting warm
  | 'colorcode' // reading the colour bands
  | 'knob' // a resistor with a knob (potentiometer)
  | 'series' // two resistors one after another
  | 'seriesBroken' // series with a break: everything stops
  | 'parallel' // two resistors side by side
  | 'parallelBroken' // parallel with one branch broken
  // interactive scenes: the video pauses until the kid does something
  | 'pumpTap' // tap the pump to start the water
  | 'voltSlider' // drag the battery from 3 V to 9 V
  | 'fixGap' // tap the gap to mend the loop
  | 'pickResistor' // choose the resistor that makes the bulb dimmest
  | 'colorPick' // tap the colour that means 4
  | 'knobTurn' // turn a knob to dim the bulb
  | 'addSeries' // add a second resistor in series
  | 'addParallel' // add a second resistor in parallel
  | 'breakSeries' // break a resistor in series
  | 'breakParallel' // break a resistor in parallel

export type Slide = {
  title: string
  text: string
  scene: SceneName
  formula?: string
  deeper?: string // extra detail for older or curious learners
  action?: SlideAction // for interactive scenes: what the kid must do
}

// The video pauses on a slide with an action until the kid does it.
export type SlideAction = {
  prompt: string // what Volt asks them to do
  hint: string // said if they seem stuck
  done: string // said once they have done it
}

export type QuizQuestion = {
  question: string
  options: string[]
  answer: number // index of the right option
  explain: string // shown once they get it right
}

export type LessonData = { title: string; slides: Slide[]; quiz?: QuizQuestion[] }

export type Mission = {
  id: string
  title: string
  parts: PartType[] // parts on the shelf for this mission
  requireResistor: boolean // does the LED need protecting?
  resistorValues?: number[] // limit the resistor values on offer (first = default)
  explore: string[] // "try this!" ideas once the mission is done
  steps: { label: string; hint: string; check: (s: Status) => boolean }[]
  lesson: LessonData
}

export const MISSIONS: Mission[] = [
  {
    id: 'glow',
    title: 'Make the bulb glow!',
    parts: ['battery', 'led'],
    requireResistor: false,
    explore: [
      "Tap the LED and pick a new colour!",
      "Swap the wires on the LED around. What happens when it is backwards?",
      "Add a second LED. Can you make both of them glow?",
    ],
    steps: [
      {
        label: 'Add a battery',
        hint: "Hi! I'm Volt! Tap the battery 🔋 below to begin.",
        check: (s) => s.hasBattery,
      },
      {
        label: 'Add an LED',
        hint: 'Great! Now tap the LED 💡 below.',
        check: (s) => s.hasLed,
      },
      {
        label: 'Connect the wires',
        hint: 'Drag from a circle on the battery to a circle on the LED. Connect + to the long leg and − to the short leg!',
        check: (s) => s.wired,
      },
      {
        label: 'Press Start',
        hint: 'Perfect wiring! Now press the big green Start button!',
        check: (s) => s.lit,
      },
    ],
    lesson: {
      title: 'How did the bulb glow?',
      slides: [
        {
          title: 'Electricity needs a road',
          text: 'The battery pushes tiny electrons around a loop. They run through the wires and the LED.',
          scene: 'loop',
        },
        {
          title: 'The loop must be complete',
          text: 'If the road has a gap, nothing moves. Your wires closed the loop, so the LED could glow!',
          scene: 'loop',
        },
        {
          title: 'LEDs have a direction',
          text: 'Electricity goes through an LED one way only: in the long leg (+), out of the short leg (−).',
          scene: 'loop',
        },
        {
          title: 'But wait...',
          text: 'Real LEDs can get too much electricity and pop! In the next mission you will learn how to protect them.',
          scene: 'burnt',
        },
      ],
    },
  },
  {
    id: 'protect',
    title: 'Protect the LED!',
    parts: ['battery', 'led', 'resistor'],
    requireResistor: true,
    explore: [
      "Tap the resistor and try 100 Ω. What happens to the LED?",
      "Now try 10 kΩ. Can you still see the LED glow?",
      "Take the resistor out of the loop. Why does the LED pop?",
    ],
    steps: [
      {
        label: 'Add battery, LED and resistor',
        hint: 'Add a battery, an LED and a resistor from the shelf below. Careful: LEDs need protection now!',
        check: (s) => s.hasBattery && s.hasLed && s.hasResistor,
      },
      {
        label: 'Wire the loop',
        hint: 'Make a loop: battery + → LED long leg, LED short leg → resistor, resistor → battery −.',
        check: (s) => s.wired,
      },
      {
        label: 'Press Start',
        hint: 'Safe circuit! Press the big green Start button!',
        check: (s) => s.lit,
      },
    ],
    lesson: {
      title: 'Why did we need a resistor?',
      slides: [
        {
          title: 'Too much electricity!',
          text: 'Without help, the battery pushes too many electrons through the LED. It gets too hot and burns out.',
          scene: 'burnt',
        },
        {
          title: 'Meet the resistor',
          text: 'A resistor works like a narrow tunnel. It slows the electrons down.',
          scene: 'resistor',
        },
        {
          title: 'Slower is safer',
          text: 'With the resistor in the loop, the LED gets just the right amount and glows happily. Every real LED circuit uses one!',
          scene: 'resistor',
        },
        {
          title: 'What is that part?',
          text: "A resistor did the trick! Next, let's find out exactly what a resistor is and how it works.",
          scene: 'ohm',
        },
      ],
    },
  },
  {
    id: 'ohm',
    title: "Ohm's law: soft glow!",
    parts: ['battery', 'led', 'resistor'],
    requireResistor: true,
    explore: [
      "Try every resistor from 100 Ω to 10 kΩ. Which is the brightest that does not pop?",
      "Switch to a 6 V battery. What does the Ohm's law card say now?",
      "Which resistor makes the LED only just glow?",
    ],
    steps: [
      {
        label: 'Add battery, LED and resistor',
        hint: 'Add a battery, an LED and a resistor from the shelf.',
        check: (s) => s.hasBattery && s.hasLed && s.hasResistor,
      },
      {
        label: 'Wire the loop',
        hint: 'Make a loop: battery + → LED long leg, LED short leg → resistor, resistor → battery −.',
        check: (s) => s.wired,
      },
      {
        label: 'Press Start',
        hint: "Press the big green Start button and watch the Ohm's law card!",
        check: (s) => s.lit,
      },
      {
        label: 'Make a soft glow',
        hint: 'Tap the resistor and pick a bigger value, like 1kΩ. Bigger resistance means less current, so a softer glow!',
        check: (s) => s.softGlow,
      },
    ],
    lesson: {
      title: "What is Ohm's law?",
      slides: [
        {
          title: "Meet Ohm's law",
          text: 'A scientist named Georg Ohm found a rule that connects voltage, current and resistance.',
          scene: 'ohm',
          formula: 'V = I × R',
        },
        {
          title: 'Voltage is the push',
          text: "The battery's voltage is the push on the electrons. A bigger push means more electrons flow.",
          scene: 'loop',
        },
        {
          title: 'Resistance slows the flow',
          text: 'A bigger resistor means less current, so a softer glow. A smaller resistor means more current, but too much burns the LED!',
          scene: 'resistor',
          formula: 'I = V ÷ R',
        },
        {
          title: 'A real example',
          text: 'A 9 V battery, and a red LED uses 2 V. That leaves 7 V for the resistor. With 330 Ω, the current is 21 mA. Just right!',
          scene: 'resistor',
          formula: '7 V ÷ 330 Ω = 21 mA',
        },
      ],
    },
  },
  {
    id: 'colour',
    title: 'Colour party!',
    parts: ['battery', 'led', 'resistor'],
    requireResistor: true,
    explore: [
      "Try a blue LED with a 3 V battery. Why does it stay dark?",
      "Put two LEDs of different colours in the same loop!",
      "Which colour needs the most push? Tap an LED to check.",
    ],
    steps: [
      {
        label: 'Build a safe circuit',
        hint: 'Add a battery, an LED and a resistor, then wire them into a loop.',
        check: (s) => s.wired,
      },
      {
        label: 'Change the LED colour',
        hint: 'Tap the LED, then pick a new colour for it!',
        check: (s) => s.nonRedLed,
      },
      {
        label: 'Press Start',
        hint: 'Press Start and watch your colourful LED glow!',
        check: (s) => s.litNonRed,
      },
    ],
    lesson: {
      title: 'Why do colours differ?',
      slides: [
        {
          title: 'Colours need different pushes',
          text: 'Red, yellow and green LEDs use about 2 volts. Blue and white LEDs need about 3 volts.',
          scene: 'loop',
        },
        {
          title: 'The LED takes its share',
          text: "The LED uses up some voltage. Only what is left pushes through the resistor. That is why Ohm's law subtracts it!",
          scene: 'resistor',
          formula: 'V left = battery − LED',
        },
        {
          title: 'Try a weak battery!',
          text: 'In Free Build, pick a 3 V battery and a blue LED. The LED takes all the push, so it stays dark!',
          scene: 'burnt',
        },
        {
          title: 'You are an inventor!',
          text: 'You know how to build and tune a safe circuit. Time for Free Build: make anything you like!',
          scene: 'loop',
        },
      ],
    },
  },
  {
    id: 'series',
    title: 'Series challenge',
    parts: ['battery', 'led', 'resistor'],
    requireResistor: true,
    explore: [
      "Add a third resistor in the row. Does the LED get even dimmer?",
      "Can you make exactly 800 Ω with resistors in a row?",
      "Swap the order of the resistors. Does anything change?",
    ],
    steps: [
      {
        label: 'Add a battery, an LED and 2 resistors',
        hint: 'Add a battery, an LED and TWO resistors from the shelf below.',
        check: (s) => s.hasBattery && s.hasLed && s.resistorCount >= 2,
      },
      {
        label: 'Wire them in a row (series)',
        hint: 'Make ONE loop: battery + → LED long leg, LED short leg → first resistor → second resistor → battery −.',
        check: (s) => s.series,
      },
      {
        label: 'Press Start',
        hint: 'Press Start! Look at the card in the corner: the two resistances add up.',
        check: (s) => s.lit && s.series,
      },
      {
        label: 'Puzzle: make exactly 550 Ω',
        hint: 'Puzzle time! Tap each resistor and change its value so the total is exactly 550 Ω. Which two values add up to 550?',
        check: (s) => s.lit && s.series && Math.abs(s.totalOhms - 550) < 3,
      },
    ],
    lesson: {
      title: 'Why did that work?',
      slides: [
        {
          title: 'You added them up!',
          text: 'Two resistors in a row add together: 220 Ω + 330 Ω = 550 Ω. Engineers do this all the time to make values they do not have in their box.',
          scene: 'series',
          formula: 'R total = R₁ + R₂',
        },
        {
          title: 'Same current everywhere',
          text: 'In series there is only one road, so the same current flows through every part. Each resistor takes its share of the push.',
          scene: 'series',
          deeper:
            'With 550 Ω: I = 7 V ÷ 550 Ω ≈ 12.7 mA. The 220 Ω resistor uses 220 × 0.0127 ≈ 2.8 V and the 330 Ω uses about 4.2 V. Together that is 7 V: all the push left after the LED!',
        },
        {
          title: 'Next: side by side!',
          text: 'What if we put resistors side by side instead? Let us find out in the next mission!',
          scene: 'parallel',
        },
      ],
    },
  },
  {
    id: 'parallel',
    title: 'Parallel challenge',
    parts: ['battery', 'led', 'resistor'],
    requireResistor: true,
    explore: [
      "Add a third lane! What does the card say the total is now?",
      "Disconnect one lane. Does the LED go out, or keep glowing?",
      "Careful! How many lanes can you add before the LED gets too much current?",
    ],
    resistorValues: [1000],
    steps: [
      {
        label: 'Build a loop with a 1 kΩ resistor',
        hint: 'This time you only have 1 kΩ resistors! Build a loop with a battery, an LED and ONE resistor.',
        check: (s) => s.wired,
      },
      {
        label: 'Press Start',
        hint: 'Press Start. The LED glows, but only softly: 1 kΩ is a big squeeze.',
        check: (s) => s.lit,
      },
      {
        label: 'Make it brighter with a 2nd resistor',
        hint: 'No smaller resistors here! Add another 1 kΩ and wire its two ends to the SAME two spots as the first one. That makes a second lane, side by side.',
        check: (s) => s.lit && s.parallel,
      },
    ],
    lesson: {
      title: 'Why did it get brighter?',
      slides: [
        {
          title: 'Two lanes, more flow',
          text: 'Two 1 kΩ resistors side by side make just 500 Ω, which is half! More current flowed, so the LED got brighter, even though both resistors are big.',
          scene: 'parallel',
          formula: '1 kΩ ∥ 1 kΩ = 500 Ω',
        },
        {
          title: 'Each lane gets the full push',
          text: 'Every lane in parallel gets the whole push. Each 1 kΩ lane carries 7 mA, and together they make 14 mA.',
          scene: 'parallel',
          formula: '7 mA + 7 mA = 14 mA',
          deeper:
            "Where lanes join, the currents add up. What flows into a junction must flow out of it. This rule is called Kirchhoff's current law, after the scientist Gustav Kirchhoff.",
        },
        {
          title: 'You are a circuit designer!',
          text: "Series makes the total bigger, parallel makes it smaller. With a few resistors you can make almost any value! Next up: Ohm's law.",
          scene: 'loop',
        },
      ],
    },
  },
]