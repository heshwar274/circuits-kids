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
}

export type Slide = {
  title: string
  text: string
  scene: 'loop' | 'resistor' | 'burnt' | 'ohm'
  formula?: string
}

export type LessonData = { title: string; slides: Slide[] }

export type Mission = {
  title: string
  parts: PartType[] // parts on the shelf for this mission
  requireResistor: boolean // does the LED need protecting?
  steps: { label: string; hint: string; check: (s: Status) => boolean }[]
  lesson: LessonData
}

export const MISSIONS: Mission[] = [
  {
    title: 'Make the bulb glow!',
    parts: ['battery', 'led'],
    requireResistor: false,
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
    title: 'Protect the LED!',
    parts: ['battery', 'led', 'resistor'],
    requireResistor: true,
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
          title: 'How big should it be?',
          text: "Next you will learn the rule that tells us exactly: Ohm's law!",
          scene: 'ohm',
        },
      ],
    },
  },
  {
    title: "Ohm's law: soft glow!",
    parts: ['battery', 'led', 'resistor'],
    requireResistor: true,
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
    title: 'Colour party!',
    parts: ['battery', 'led', 'resistor'],
    requireResistor: true,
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
]