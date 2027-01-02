import type { Tries, WhatIf } from './mustTry'
import type { Lab, LabState } from './lab/types'
import type { Part, PartType } from './store'
import type { Program } from './program'
import { MISSIONS2 } from './missions2'
import { FIRST_BREADBOARD } from './lessonsBreadboard'
import { MISSIONS3 } from './missions3'
import { MISSIONS3B } from './missions3b'
import { MISSIONS_REAL } from './missionsReal'
import { BOOK_MISSIONS } from './book'
import { COURSE_MISSIONS } from './course'
import { EXTRA_MISSIONS } from './secret'

// What the app knows about the board right now.
export type Status = {
  hasBattery: boolean
  hasLed: boolean
  hasResistor: boolean
  wired: boolean // a complete, correct loop
  lit: boolean // an LED is glowing
  softGlow: boolean // an LED glows softly (half brightness or less)
  resistorCount: number // resistors on the board
  totalOhms: number // total resistance the LED's current goes through
  series: boolean // 2+ resistors carrying current, one after another
  parallel: boolean // 2+ resistors carrying current, side by side
  switchCount: number // switches on the board
  hasPot: boolean
  hasLdr: boolean
  switchControls: boolean // flipping a switch turns an LED on or off
  andLock: boolean // two switches in a row: the LED needs BOTH on
  orLock: boolean // two switches side by side: EITHER one lights the LED
  potControls: boolean // turning the knob changes the LED
  potSafe: boolean // no knob position can burn the LED
  ldrControls: boolean // the amount of light changes the LED
  light: number // how bright the room is (0 dark to 1 sun)
  ledCount: number
  litColors: number // how many different colours are glowing right now
  allLitBright: boolean // every LED on the board glows at least half brightness, none burnt
  flags: string[] // things done during this mission (e.g. 'switchOn', 'meas:led', 'rang')
  running: boolean // the Start button is on
  buttonCount: number // push buttons on the board
  hasBuzzer: boolean
  buzzing: boolean // a buzzer is sounding right now
  bellReady: boolean // holding the buttons would make a buzzer sound (a doorbell is wired)
  lab?: LabState // 🔬 the experiment's little world right now
  facts: string[] // what is true right now, e.g. 'lit:red', 'hot', 'ledWired' (see facts.ts)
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
  | 'switchOpen' // a loop with an open switch: no flow
  | 'switchClosed' // the same loop with the switch closed
  | 'meter' // a multimeter measuring a battery
  | 'potInside' // inside a potentiometer: track and wiper
  | 'ldr' // a light sensor in the sunshine
  // interactive (new)
  | 'switchTap' // tap the switch to close the loop
  | 'andGate' // two switches in series: turn both on
  | 'orGate' // two switches in parallel: light it with one
  | 'meterProbe' // measure the battery, LED and resistor
  | 'divider' // slide the wiper to get half the voltage
  | 'ldrSun' // drag the sun up to light the bulb
  | 'lightDivider' // a light sensor in a divider switches a transistor: lamp ON in the dark
  // push buttons and buzzers
  | 'switchVsButton' // a switch stays ON, a button needs a finger
  | 'buttonSpring' // a button pressed, then springing back (animated)
  | 'buttonHold' // hold the button to light the bulb, then let go
  | 'buzzer' // a loop with a buzzing buzzer
  | 'buzzerBackwards' // the same buzzer flipped round: silence
  | 'doorbell' // battery + button + buzzer: ring!
  // motors, transistors, microcontrollers, code, sensors and the internet
  | 'motor' // a loop with a spinning fan motor
  | 'transistor' // a tiny base current switches a big current
  | 'transistorTap' // tap the small button to switch the transistor on
  | 'arduino' // an Arduino board with its blinking light
  | 'blocks' // a blink program, block by block
  | 'loopFlow' // setup runs once, loop runs forever
  | 'analogDigital' // digital = 0 or 1, analog = any amount
  | 'pwm' // a pin flicking ON and OFF: dim vs bright
  | 'pwmSlider' // drag the slider to dim the bulb
  | 'serial' // numbers in the Serial Monitor
  | 'variable' // a named box holding a number
  | 'sensorNumber' // a sensor turns the world into a number
  | 'relay' // a small signal clicks a big switch
  | 'servo' // a servo sweeping 0° to 180°
  | 'rgbMix' // mix red, green and blue
  | 'lcd' // a 16×2 screen showing text
  | 'robot' // a robot car driving round an obstacle
  | 'smartHome' // a smart room full of sensors
  | 'esp32' // an ESP32 sending radio waves
  | 'wifi' // the ESP32 talking to a phone
  | 'cloud' // sensor → ESP32 → internet → phone
  // typing Arduino code
  | 'codeIntro' // a sketch running line by line, blinking the LED
  | 'codeUpload' // laptop → USB → board: check, then upload
  | 'codeAnatomy' // tap setup, loop, a comment and a }
  | 'codeSemicolon' // tap the line that forgot its ;
  | 'codePinMode' // OUTPUT talks, INPUT listens
  | 'codeHighLow' // switch digitalWrite between HIGH and LOW
  | 'codeCase' // pick the spelling the Arduino understands
  | 'codeStepLight' // step through pinMode + digitalWrite
  | 'codeStepBlink' // step through the blink sketch
  | 'codeDelay' // drag the delay to change the blink speed
  | 'codeMs' // 1000 milliseconds = 1 second
  | 'codeVariable' // change the box, both delays change
  | 'codeTypes' // int, float and bool boxes
  | 'codeListen' // hold a button: pin 2 reads HIGH, then LOW (INPUT_PULLUP)
  | 'codeFloat' // INPUT alone flickers at random; INPUT_PULLUP stays steady
  | 'codeIf' // pick yes/no: the if part or the else part runs
  | 'codeCompare' // pick == or =, < or >
  | 'codeFor' // step through a for loop that counts to 3
  | 'codeSerial' // print vs println in the Serial Monitor
  // 📚 libraries
  | 'libWhy' // the same job, without and with a library
  | 'libInclude' // where does the include line go?
  | 'libInstall' // built in, or install it
  | 'libUse' // one line turns the servo
  | 'libPhone' // WiFi connects, KidsPhone puts a switch on the phone
  | 'libMatch' // which board is the library for?
  // 🧲 magnets
  | 'magStick' // find the things that stick to a magnet
  | 'magField' // drag a magnet: field lines and compasses follow
  | 'magPoles' // two magnets: pull or push
  | 'magDistance' // bring the magnet closer until the clip jumps
  | 'magEarth' // the Earth's field and compasses
  | 'magWire' // a current turns a compass needle
  | 'magCoil' // a coil's field; swap the battery and it flips
  | 'magCrane' // turns and batteries: lift paper clips, then drop them
  | 'magSpeaker' // a coil and a magnet make sound
  | 'magMotor' // a coil spinning between two magnets
  | 'magGenerator' // push the handle, light the bulb
  | 'magWind' // wind lights five houses
  | 'magBike' // a magnet on a wheel counts the turns
  | 'magCodeCrane' // digitalWrite lifts and drops a car
  | 'magServo' // the motor and gears inside a servo
  | 'magReed' // the strips inside a magnet switch
  | 'magRegen' // an electric car charges while braking
  | 'magWave' // a radio wave: electric and magnetic field
  // 👆 connecting wires
  | 'wireWhy' // no road, half a road, a full road
  | 'wireOne' // copy the hand: the first wire
  | 'wireTwo' // the second wire: it glows
  | 'wireBreak' // take a wire away and put it back
  | 'plusMinus' // tap + and − of a battery
  | 'ledLegs' // tap the long and the short leg
  | 'findGnd' // tap 5V and GND on an Arduino
  | 'wireSensor' // VCC to 5V, GND to GND, OUT to a pin
  | 'whichSides' // which parts have a + and a − side?
  | 'shortWire' // find the wire from + straight to −
  // 🔳 the breadboard
  | 'bbLook' // a resistor and an LED on it
  | 'bbInside' // tap a hole: the joined holes light up
  | 'bbPush' // drag an LED into the holes
  | 'bbMistake' // both legs in one group of 5
  | 'bbShare' // join two parts by sharing a number
  | `game:${string}` // 🎮 a sensor's little game (components/SensorGames.tsx)

export type Slide = {
  title: string
  text: string
  scene: SceneName
  lab?: { lab: Lab; state: LabState } // 🔬 shows this experiment instead of the scene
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
  pic?: WhatIf // 🧠 a "What if?" question: its little circuit (mustTry.ts)
}

// more: extra slides for curious students, opened from the end of the lesson
export type LessonData = { title: string; slides: Slide[]; quiz?: QuizQuestion[]; more?: Slide[] }
// everything a lesson has, for the teacher's pages
export const allSlides = (l: LessonData): Slide[] => [...l.slides, ...(l.more ?? [])]

export type Mission = {
  id: string
  title: string
  parts: PartType[] // parts on the shelf for this mission
  requireResistor: boolean // does the LED need protecting?
  resistorValues?: number[] // limit the resistor values on offer (first = default)
  meter?: boolean // hand out the voltmeter tool
  explore: string[] // "try this!" ideas once the mission is done
  steps: { label: string; hint: string; check: (s: Status) => boolean; type?: string | string[] }[] // type: 👻 the line(s) to type (trace typing)
  lesson: LessonData
  starter?: Program // blocks already in the 🧩 Code panel when the mission starts
  code?: string // a typed-code mission: the code already in the editor when it starts ('' = empty page)
  watch?: Record<string, (s: Status) => boolean> // moments to remember: once true, the name is added to flags
  phone?: 'wifi' | 'bluetooth' // how the ESP32 talks to the phone in this mission
  trace?: 'full' | 'start' // 👻 ghost letters: the whole line (default) or only its first word
  keepFlags?: string[] // flags from an earlier run that still count after the code is changed (normally all are wiped)
  materials?: number[] // 🔬 what the test probes can touch in this mission (places in MATERIALS)
  words?: Partial<Record<PartType, SensorWords>> // what a sensor's control is called in this mission
  cards?: { emoji: string; name: string }[] // 💳 what the cards of the card reader are in this mission
  lamp?: boolean // a lamp shines at the light sensor: its light fades with the distance (inverse square)
  heater?: boolean // a relay switches a (model) heater: it warms the room, and the room cools down by itself
  lab?: Lab // 🔬 a school-book experiment: the little world of its experiment part
  circuit?: Circuit // 🐞 fix-the-bug missions: the circuit is already built when the mission starts
  partBuilt?: boolean // ... but wires are still missing: the kid adds them (the finished circuit is drawn from its plan)
  tries?: Tries // 🔬 must-try experiments: the mission only counts after these and the quiz (mustTry.ts)
  mustExplore?: true // 🔧 the explore ideas as tasks that must be done: the mission only counts after them (exploreTasks.ts)
}

// on: the button that makes it happen, off: the button that stops it. Sliders only use the title and the two ends.
export type SensorWords = { title: string; on?: string; off?: string; ends?: [string, string]; range?: [number, number] }

// A ready-made circuit: parts with a short name (key), and wires between "key.leg" ends.
export type Circuit = {
  parts: (Omit<Part, 'id'> & { key: string })[]
  wires: { from: string; to: string; bends?: { x: number; y: number }[] }[]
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
        hint: 'Puzzle time! Tap each resistor and change its value. The total must be exactly 550 Ω. Which two values do you need?',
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
  {
    id: 'switch',
    title: 'Light switch',
    parts: ['battery', 'led', 'resistor', 'switch'],
    requireResistor: true,
    explore: [
      'Move the switch to a different spot in the loop. Does it still work?',
      'Leave the switch ON and press Stop and Start. The switch remembers!',
      'Can you add a second LED that is ALWAYS on, even when the switch is OFF?',
    ],
    steps: [
      {
        label: 'Add a battery, LED, resistor and switch',
        hint: 'Add a battery, an LED, a resistor and a switch from the shelf below.',
        check: (s) => s.hasBattery && s.hasLed && s.hasResistor && s.switchCount >= 1,
      },
      {
        label: 'Put the switch in the loop and press Start',
        hint: 'Make ONE loop: battery + → LED long leg, LED short leg → resistor → switch → battery −. Then press Start.',
        check: (s) => s.switchControls,
      },
      {
        label: 'Tap the switch to turn the LED ON',
        hint: 'Now tap the switch on the board. Its lever closes the gap!',
        check: (s) => s.flags.includes('switchOn'),
      },
      {
        label: 'Tap it again to turn it OFF',
        hint: 'Great! Tap the switch again to open the gap and turn the LED off.',
        check: (s) => s.flags.includes('switchOff'),
      },
    ],
    lesson: {
      title: 'Why did that work?',
      slides: [
        {
          title: 'You made a gap you control',
          text: 'When the switch was ON, its lever closed the gap and the loop was complete. When it was OFF, there was a gap, and the electrons had to stop.',
          scene: 'switchTap',
          action: {
            prompt: 'Tap the switch one more time to close the loop.',
            hint: 'The switch is on the bottom wire. Tap it!',
            done: 'Click! Loop closed, bulb on. That is exactly what a light switch on your wall does.',
          },
        },
        {
          title: 'It works anywhere in the loop',
          text: 'It does not matter where the switch goes. One gap anywhere in a series loop stops the whole flow.',
          scene: 'switchOpen',
        },
        {
          title: 'Next: two switches!',
          text: 'What happens with TWO switches? You can build a secret code lock. Let us try!',
          scene: 'andGate',
          action: {
            prompt: 'Sneak peek: turn on BOTH switches to light the bulb.',
            hint: 'Tap switch A and switch B.',
            done: 'Both on, light on! That is called AND. You will build it next.',
          },
        },
      ],
    },
  },
  {
    id: 'lock',
    title: 'Secret code lock',
    parts: ['battery', 'led', 'resistor', 'switch'],
    requireResistor: true,
    explore: [
      'Try three switches in a row. How many must be ON now?',
      'Build a lock with three switches. It opens when A and B are both on. It also opens when only C is on. Can you do it?',
      'Turn off all the switches in your OR lock. Is the LED off now?',
    ],
    steps: [
      {
        label: 'Add a battery, LED, resistor and 2 switches',
        hint: 'Add a battery, an LED, a resistor and TWO switches.',
        check: (s) => s.hasBattery && s.hasLed && s.hasResistor && s.switchCount >= 2,
      },
      {
        label: 'AND lock: the LED needs BOTH switches ON',
        hint: 'Put both switches in the loop one after another (in series). Press Start and turn BOTH switches ON.',
        check: (s) => s.flags.includes('and'),
      },
      {
        label: 'OR lock: EITHER switch lights the LED',
        hint: 'Now re-wire them side by side (in parallel): both switches join the same two spots. Then just ONE switch should light the LED!',
        check: (s) => s.flags.includes('or'),
      },
    ],
    lesson: {
      title: 'Why did that work?',
      slides: [
        {
          title: 'AND: switches in a row',
          text: 'In series there is only one road. Both gaps must be closed, so the LED lights only when A AND B are on.',
          scene: 'andGate',
          action: {
            prompt: 'Turn on both switches to open the lock.',
            hint: 'Tap A, then tap B.',
            done: 'Unlocked! A AND B.',
          },
        },
        {
          title: 'OR: switches side by side',
          text: 'In parallel there are two roads. Closing either one makes a complete loop, so A OR B lights the LED.',
          scene: 'orGate',
          action: {
            prompt: 'Light the bulb using only ONE switch.',
            hint: 'Tap just one of the switches.',
            done: 'One road is enough! A OR B.',
          },
        },
        {
          title: 'This is how computers think!',
          text: 'Computers have billions of tiny switches called transistors, joined into AND and OR gates. Adding numbers, playing games: it is all ANDs and ORs!',
          scene: 'switchClosed',
          deeper:
            'This is called Boolean logic, after George Boole. ON = 1 and OFF = 0. An AND gate gives 1 only if both inputs are 1. An OR gate gives 1 if at least one input is 1.',
        },
      ],
    },
  },
  {
    id: 'detective',
    title: 'Circuit detective',
    parts: ['battery', 'led', 'resistor'],
    requireResistor: true,
    meter: true,
    explore: [
      'Change the resistor to 1 kΩ. Measure the LED and resistor again. Do they still add up to 9 V?',
      'Try a blue LED. How many volts does it use?',
      'Measure from battery + to the LED short leg. What do you get?',
    ],
    steps: [
      {
        label: 'Build a glowing LED circuit',
        hint: 'Build the safe LED circuit: battery, LED and resistor in one loop. Press Start.',
        check: (s) => s.lit,
      },
      {
        label: 'Measure the battery',
        hint: 'Tap 📟 Meter below. Then tap battery + (red probe) and battery − (black probe).',
        check: (s) => s.flags.includes('meas:battery'),
      },
      {
        label: 'Measure the LED',
        hint: 'Now measure across the LED: tap its long leg, then its short leg.',
        check: (s) => s.flags.includes('meas:led'),
      },
      {
        label: 'Measure the resistor',
        hint: 'Last clue: measure across the resistor. Tap one end, then the other.',
        check: (s) => s.flags.includes('meas:resistor'),
      },
    ],
    lesson: {
      title: 'Case solved!',
      slides: [
        {
          title: 'The clues add up',
          text: 'The LED used about 2 volts and the resistor about 7 volts. 2 + 7 = 9: exactly the battery! The push is shared out around the loop.',
          scene: 'meterProbe',
          formula: 'V battery = V LED + V resistor',
          action: {
            prompt: 'Measure all three parts again to check the clues.',
            hint: 'Tap the battery, the bulb and the resistor.',
            done: '9 = 2 + 7. Case closed, detective!',
          },
          deeper:
            'This is Kirchhoff\'s voltage law: going all the way round a loop, the voltages used by the parts always add up to the voltage the battery gives. Not a single volt is lost!',
        },
        {
          title: 'Why measure?',
          text: 'Real engineers use a meter to find faults. If a part shows the wrong voltage, they know where the problem is.',
          scene: 'meter',
        },
      ],
    },
  },
  {
    id: 'dimmer',
    title: 'Make a dimmer',
    parts: ['battery', 'led', 'resistor', 'pot'],
    requireResistor: true,
    meter: true,
    explore: [
      'Take the safety resistor out. Turn the knob slowly. At which point does the LED pop?',
      'Use the meter to measure the voltage across the LED as you turn the knob.',
      'Wire the LED to the two END legs of the knob. Can the knob still dim the LED?',
    ],
    steps: [
      {
        label: 'Add a battery, LED, resistor and knob',
        hint: 'Add a battery, an LED, a resistor and a knob (potentiometer).',
        check: (s) => s.hasBattery && s.hasLed && s.hasResistor && s.hasPot,
      },
      {
        label: 'Wire the knob so it changes the LED',
        hint: 'Loop: battery + → LED long leg, LED short leg → one END leg of the knob, knob MIDDLE leg → resistor → battery −. Press Start.',
        check: (s) => s.potControls,
      },
      {
        label: 'Make it burn-proof',
        hint: 'Is the resistor in the loop too? With it, even turning the knob all the way can never burn the LED.',
        check: (s) => s.potControls && s.potSafe,
      },
      {
        label: 'Turn the knob to dim the LED',
        hint: 'Tap the knob and drag its slider until the LED glows softly.',
        check: (s) => s.flags.includes('potDim'),
      },
      {
        label: 'Turn it back to bright',
        hint: 'Now turn the knob the other way to make the LED shine bright!',
        check: (s) => s.flags.includes('potBright'),
      },
    ],
    lesson: {
      title: 'Why did that work?',
      slides: [
        {
          title: 'The knob changes the road length',
          text: 'Turning the knob slides the wiper along the track. More track in the loop means more resistance, less current and a dimmer LED.',
          scene: 'potInside',
        },
        {
          title: 'Why the safety resistor?',
          text: 'At one end of the knob, the track inside is almost zero ohms. Without a resistor, the current would shoot up and pop the LED. The fixed resistor sets the smallest resistance possible.',
          scene: 'burnt',
          formula: 'R total = R knob + R safety',
        },
        {
          title: 'Dimmers everywhere',
          text: 'Volume knobs, light dimmers and game controller joysticks all use potentiometers!',
          scene: 'knobTurn',
          action: {
            prompt: 'Turn the knob to dim the bulb one more time.',
            hint: 'Drag the knob slider.',
            done: 'Smooth! You are a dimmer expert.',
          },
        },
      ],
    },
  },
  {
    id: 'lightmeter',
    title: 'Light meter',
    parts: ['battery', 'led', 'resistor', 'ldr'],
    requireResistor: true,
    meter: true,
    explore: [
      'Add a resistor in series with the sensor. Does the LED still light in full sun?',
      'Use the meter to measure the sensor voltage in sun and in the dark.',
      'Swap the LED for a blue one. Does it need more sun to glow?',
    ],
    steps: [
      {
        label: 'Add a battery, LED and light sensor',
        hint: 'Add a battery, an LED and a light sensor (the orange disc).',
        check: (s) => s.hasBattery && s.hasLed && s.hasLdr,
      },
      {
        label: 'Wire the sensor so light changes the LED',
        hint: 'Loop: battery + → LED long leg, LED short leg → light sensor → battery −. Press Start.',
        check: (s) => s.ldrControls,
      },
      {
        label: 'Make it sunny: the LED glows',
        hint: 'Drag the ☀️ slider in the corner all the way to the sun!',
        check: (s) => s.flags.includes('ldrBright'),
      },
      {
        label: 'Make it dark: the LED fades',
        hint: 'Now drag the slider towards the moon 🌑. Watch the sensor\'s resistance go up!',
        check: (s) => s.flags.includes('ldrDark'),
      },
    ],
    lesson: {
      title: 'Why did that work?',
      slides: [
        {
          title: 'Light lowers the resistance',
          text: 'In sunshine the sensor is only a few hundred ohms, so plenty of current flows. In the dark it is about 100 thousand ohms, so almost none gets through.',
          scene: 'ldrSun',
          action: {
            prompt: 'Drag the sun up once more to light the bulb.',
            hint: 'Use the slider under the picture.',
            done: 'Sun up, resistance down, bulb on!',
          },
        },
        {
          title: 'Sensors are everywhere',
          text: 'Street lights, phone screens that dim at night, and automatic doors all use sensors like this.',
          scene: 'ldr',
          deeper:
            'A street light needs the opposite: ON in the dark. Engineers put the sensor in a voltage divider that controls a transistor, a tiny electronic switch. You will build a real street light in Chapter 2!',
        },
      ],
    },
  },
  {
    id: 'rainbow',
    title: '🌈 Grand challenge: Rainbow board',
    parts: ['battery', 'led', 'resistor'],
    requireResistor: true,
    meter: true,
    explore: [
      'Can you make FIVE colours glow at once?',
      'Try sharing one resistor between all three LEDs. What goes wrong?',
      'Make the blue LED as bright as the red one by picking a different resistor.',
    ],
    steps: [
      {
        label: 'Add 3 LEDs of different colours',
        hint: 'Add three LEDs. Tap each one and give it a different colour.',
        check: (s) => s.ledCount >= 3 && s.flags.includes('threeColours'),
      },
      {
        label: 'Light all three at once',
        hint: 'Give each LED its OWN resistor and its own lane: side by side (in parallel) across the battery. Press Start!',
        check: (s) => s.litColors >= 3,
      },
      {
        label: 'All bright and all safe',
        hint: 'Every LED must glow brightly and none can burn. Check each lane has a resistor that is not too big!',
        check: (s) => s.litColors >= 3 && s.allLitBright,
      },
    ],
    lesson: {
      title: 'You are a circuit master!',
      slides: [
        {
          title: 'Each LED, its own lane',
          text: 'In parallel, each LED gets the full battery push. Each one needs its own resistor to set its own current.',
          scene: 'addParallel',
          action: {
            prompt: 'Tap the empty spot to add a second lane, side by side.',
            hint: 'The empty spot is on the lower wire.',
            done: 'Two lanes, each with its own resistor. That is how your rainbow board works!',
          },
        },
        {
          title: 'Why not share one resistor?',
          text: 'LEDs of different colours use different voltages. When they share one resistor, the red one grabs all the current and the blue one stays dark!',
          scene: 'ohm',
          deeper:
            'A red LED needs about 2 V but a blue one about 3 V. Sharing a resistor ties them to the same voltage, so the red LED starts conducting first and holds the voltage too low for the blue one.',
        },
        {
          title: 'Everything you learned',
          text: 'Voltage, current, resistance, series, parallel, switches, meters, knobs and sensors. You used them all. Well done, engineer!',
          scene: 'loop',
        },
      ],
    },
  },
  {
    id: 'doorbell',
    title: 'Doorbell',
    parts: ['battery', 'button', 'buzzer', 'led'],
    requireResistor: true,
    explore: [
      'Add an LED in the loop, after the buzzer, so the doorbell flashes a light too!',
      'Turn the buzzer around (swap its wires). Why does it go quiet?',
      'Tap the battery and choose 3 V. Is the bell quieter now?',
    ],
    steps: [
      {
        label: 'Add a battery, a button and a buzzer',
        hint: 'Ding dong! Let us build a doorbell. Add a battery 🔋, a button 🔴 and a buzzer 🔔 from the shelf.',
        check: (s) => s.hasBattery && s.buttonCount > 0 && s.hasBuzzer,
      },
      {
        label: 'Wire the loop',
        hint: 'Make one loop: battery + → button → buzzer + leg (red). Then the buzzer − leg → battery −.',
        check: (s) => s.bellReady,
      },
      {
        label: 'Press Start',
        hint: 'Your doorbell is wired! Press the big green Start button.',
        check: (s) => s.bellReady && s.running,
      },
      {
        label: 'Ring the bell!',
        hint: 'Now press and HOLD the button on the board to ring the bell. Let go to stop it!',
        check: (s) => s.flags.includes('rang'),
      },
    ],
    lesson: {
      title: 'How does a doorbell work?',
      slides: [
        {
          title: 'A loop with a gap',
          text: 'Your doorbell is one loop: battery, button and buzzer. The button keeps a gap in the loop until someone presses it.',
          scene: 'doorbell',
        },
        {
          title: 'The buzzer makes the sound',
          text: 'When current flows through the buzzer, a tiny disc inside wobbles thousands of times a second. That wobble pushes the air, and the air carries the sound to your ears.',
          scene: 'buzzer',
          deeper:
            'This kind is called an active buzzer: it has its own little circuit inside that makes the wobble. A passive buzzer needs a changing signal from outside, like the one an Arduino can make to play tunes.',
        },
        {
          title: 'Buzzers have a direction',
          text: 'Just like an LED, a buzzer has a + leg and a − leg. Put it in backwards and it stays silent.',
          scene: 'buzzerBackwards',
        },
        {
          title: 'More parts are coming!',
          text: 'You have learned a new input (the button) and a new output (the buzzer). Inputs tell a circuit something; outputs do something. Next: a motor!',
          scene: 'loop',
        },
      ],
    },
  },
  ...MISSIONS2,
  ...MISSIONS_REAL,
  ...BOOK_MISSIONS.map((b) => b.mission),
  ...COURSE_MISSIONS.map((b) => b.mission),
  ...EXTRA_MISSIONS.map((b) => b.mission), // 🕵️ one in every chapter
  FIRST_BREADBOARD, // 🔳 before the first Arduino mission
  ...MISSIONS3,
  ...MISSIONS3B,
]
