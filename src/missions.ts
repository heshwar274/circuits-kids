import type { PartType } from './store'

// What the app knows about the board right now.
export type Status = {
  hasBattery: boolean
  hasLed: boolean
  hasResistor: boolean
  wired: boolean // the circuit is complete and correct
  lit: boolean // the LED is glowing
}

export type Slide = {
  title: string
  text: string
  scene: 'loop' | 'resistor' | 'burnt'
}

export type LessonData = { title: string; slides: Slide[] }

export type Mission = {
  title: string
  parts: PartType[] // parts on the shelf for this mission
  requireResistor: boolean // does the LED need a resistor to be safe?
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
          title: 'You are an inventor!',
          text: 'You know how to build a safe circuit. Now it is time for Free Build: make anything you like!',
          scene: 'loop',
        },
      ],
    },
  },
]