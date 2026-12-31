import type { LessonData, Mission } from '../missions'

// 🌱 The two extra missions of the easier first steps, and the shorter lessons after the first two missions (see lessons.ts here)
export const EASY_MISSIONS: Mission[] = [
  {
    id: 'first-alarm',
    title: 'Catch the burglar!',
    parts: ['battery', 'button', 'buzzer'],
    requireResistor: false,
    partBuilt: true,
    circuit: {
      parts: [
        { key: 'bat', type: 'battery', x: 120, y: 280, volts: 9 },
        { key: 'btn', type: 'button', x: 380, y: 300, pressed: false },
        { key: 'bz', type: 'buzzer', x: 560, y: 100 },
      ],
      wires: [{ from: 'btn.b', to: 'bz.pos' }],
    },
    explore: [
      'Tap the battery and pick 3 V. Is the alarm quieter?',
      'Take one wire away. Can the burglar walk in now?',
      'Turn the buzzer around (swap its wires). Why does it go quiet?',
    ],
    steps: [
      {
        label: 'Add the two missing wires',
        hint: 'A burglar comes tonight! 🦹 The button is hidden under the door mat. Two wires are missing: battery + to the button, and the buzzer − leg to battery −.',
        check: (s) => s.bellReady,
      },
      {
        label: 'Press Start',
        hint: 'The trap is ready! Press the big green Start button.',
        check: (s) => s.bellReady && s.running,
      },
      {
        label: 'Catch the burglar!',
        hint: 'Shhh, here he comes. Tap the burglar, so he steps on the door mat!',
        check: (s) => s.flags.includes('rang'),
      },
    ],
    lesson: {
      title: 'How did you catch him?',
      slides: [
        {
          title: 'The burglar closed the loop!',
          text: 'Your button was a gap in the loop, so it was quiet. He stepped on the mat, the gap closed, and the alarm rang. Real shops and banks have alarms like this!',
          scene: 'doorbell',
        },
      ],
    },
  },
  {
    id: 'fast-fan',
    title: 'Too hot! Make the fan fast',
    parts: ['battery', 'motor'],
    requireResistor: false,
    partBuilt: true,
    circuit: {
      parts: [
        { key: 'bat', type: 'battery', x: 160, y: 300, volts: 3 },
        { key: 'm', type: 'motor', x: 460, y: 100 },
      ],
      wires: [{ from: 'm.b', to: 'bat.neg' }],
    },
    explore: [
      'Swap the two wires on the motor. Which way does the fan spin now?',
      'Add a second motor. Do both spin fast?',
      'Try every battery. Which is the weakest one that still turns the fan?',
    ],
    steps: [
      {
        label: 'Join the missing wire and press Start',
        hint: 'Phew, so hot! 🥵 One wire is missing: battery + to the motor. Join it, then press Start.',
        check: (s) => s.flags.includes('fanSlow') || s.flags.includes('fanFast'),
      },
      {
        label: 'Make the fan fast',
        hint: 'So slow! It needs a bigger push. Tap the battery and pick 9 V.',
        check: (s) => s.flags.includes('fanFast'),
      },
    ],
    watch: {
      fanSlow: (s) => s.running && s.facts.includes('spin'),
      fanFast: (s) => s.running && s.facts.includes('speed:10'),
    },
    lesson: {
      title: 'Why is it faster?',
      slides: [
        {
          title: 'More volts, more push',
          text: 'The 9 volt battery pushes three times harder than the 3 volt battery. More electricity runs through the motor, so the fan spins faster.',
          scene: 'motor',
          formula: 'more V → more speed',
        },
      ],
    },
  },
]

export const EASY_AFTER: Record<string, LessonData> = {
  glow: {
      title: 'How did the bulb glow?',
      slides: [
        {
          title: 'You closed the loop!',
          text: 'The battery pushes tiny electrons around a loop: out from plus, through the LED, and back home. A gap stops everything. Next: a burglar is coming. Can your loop catch him?',
          scene: 'loop',
        },
      ],
    },
  protect: {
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
      ],
    },
}
