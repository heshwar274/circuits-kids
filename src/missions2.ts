import type { Mission, Status } from './missions'
import { makeProgram } from './program'

// Missions for chapters 2 to 6: motors and transistors, the Arduino, sensors, big projects and the ESP32.

// is it true right now? / has it ever happened in this mission?
const now = (s: Status, ...f: string[]) => f.every((x) => s.facts.includes(x))
const ever = (s: Status, ...f: string[]) => f.every((x) => s.flags.includes(x))
const count = (s: Status, prefix: string) => s.flags.filter((x) => x.startsWith(prefix)).length
const blinks = (s: Status) => count(s, 'blink:')
const servoSpread = (s: Status) => {
  const angles = s.flags.filter((x) => x.startsWith('servo:')).map((x) => Number(x.slice(6)))
  return angles.length ? Math.max(...angles) - Math.min(...angles) : 0
}
const coloursMixed = (s: Status) => s.flags.filter((x) => x.startsWith('rgb:') && x !== 'rgb:000').length

export const MISSIONS2: Mission[] = [
  // ======================= Chapter 2: more parts =======================
  {
    id: 'fan',
    title: 'Mini fan',
    parts: ['battery', 'switch', 'motor'],
    requireResistor: true,
    explore: [
      'Swap the two wires on the motor. Which way does the fan spin now?',
      'Tap the battery and pick 3 V. Is the fan slower?',
      'Add a second motor. Can you run two fans from one switch?',
    ],
    steps: [
      {
        label: 'Add a battery, a switch and a motor',
        hint: 'Let us build a fan! Add a battery 🔋, a switch 🔘 and a motor 🌀 from the shelf.',
        check: (s) => now(s, 'has:battery', 'has:switch', 'has:motor'),
      },
      {
        label: 'Wire it, switch on and Start',
        hint: 'Make one loop: battery + → switch → motor → battery −. Tap the switch ON and press Start!',
        check: (s) => ever(s, 'spin'),
      },
      {
        label: 'Switch the fan off',
        hint: 'Whirr! Now tap the switch to turn the fan OFF.',
        check: (s) => ever(s, 'fanOff'),
      },
    ],
    watch: { fanOff: (s) => ever(s, 'spin') && s.running && !now(s, 'spin') },
    lesson: {
      title: 'How does a motor spin?',
      slides: [
        {
          title: 'Magnets inside',
          text: 'Inside a motor are magnets and a coil of wire. When current flows through the coil, it becomes a magnet too, and the magnets push and pull it round and round.',
          scene: 'motor',
        },
        {
          title: 'Flip the wires, flip the spin',
          text: 'If the current flows the other way, the push and pull swap, and the motor spins backwards. Robots use this to drive forwards and backwards.',
          scene: 'motor',
        },
        {
          title: 'Motors are hungry',
          text: 'A motor needs lots of current, much more than an LED. Later, when a tiny computer controls a motor, it will need a helper: the transistor.',
          scene: 'transistor',
        },
      ],
    },
  },
  {
    id: 'superswitch',
    title: 'Super switch (transistor)',
    parts: ['battery', 'button', 'resistor', 'transistor', 'motor'],
    requireResistor: true,
    resistorValues: [1000, 4700, 10000, 100],
    explore: [
      'Take the resistor away from the B leg. What does Volt say?',
      'Try a 10 kΩ base resistor instead of 1 kΩ. Does the motor still spin?',
      'Try a 100 Ω base resistor. What happens to the current into the B leg?',
    ],
    steps: [
      {
        label: 'Add battery, transistor, motor, button and resistor',
        hint: 'A transistor lets a tiny current control a big one! Add a battery, a transistor, a motor, a button and a resistor.',
        check: (s) => now(s, 'has:battery', 'has:transistor', 'has:motor', 'has:button', 'has:resistor'),
      },
      {
        label: 'Wire it, Start, and hold the button',
        hint: 'Big loop: battery + → motor → transistor C leg, and E leg → battery −. Small path: battery + → button → 1 kΩ resistor → B leg. Press Start and hold the button!',
        check: (s) => ever(s, 'tSpin'),
      },
      {
        label: 'Let go: it stops',
        hint: 'Now let go of the button. The transistor switches off.',
        check: (s) => ever(s, 'tStop'),
      },
    ],
    watch: {
      tSpin: (s) => now(s, 'transistorOn', 'spin', 'pressed'),
      tStop: (s) => ever(s, 'tSpin') && s.running && !now(s, 'spin') && !now(s, 'pressed'),
    },
    lesson: {
      title: 'You built an electronic switch',
      slides: [
        {
          title: 'Tiny in, big out',
          text: 'The button only sent a tiny current through the big resistor into B. But that was enough to let the big motor current flow from C to E.',
          scene: 'transistorTap',
          action: {
            prompt: 'Tap the small button to switch the fan on.',
            hint: 'Tap the small red button.',
            done: 'Exactly like your circuit!',
          },
        },
        {
          title: 'Next: a computer finger',
          text: 'Soon an Arduino pin will send that tiny current instead of your button. Then code can switch big things on and off!',
          scene: 'arduino',
        },
      ],
    },
  },

  {
    id: 'streetlight',
    title: 'Real street light',
    parts: ['battery', 'resistor', 'ldr', 'transistor', 'led'],
    requireResistor: true,
    meter: true,
    resistorValues: [330, 47000, 10000, 1000],
    explore: [
      'Put the 📟 meter on the middle point. Make it sunny, then dark. When does the meter show more than 0.7 V?',
      'Change the top resistor from 47 kΩ to 10 kΩ. Must it get darker now before the lamp comes on?',
      'Slide the sun slowly. Can you find the exact moment the street lamp switches on?',
    ],
    steps: [
      {
        label: 'Add a battery, two resistors, a light sensor, a transistor and an LED',
        hint: 'A real street light switches ON in the dark. Add a battery, a light sensor, a transistor, an LED and TWO resistors.',
        check: (s) => now(s, 'has:battery', 'has:ldr', 'has:transistor', 'has:led') && s.resistorCount >= 2,
      },
      {
        label: 'Build the light divider into the B leg',
        hint: 'Tap one resistor and pick 47 kΩ. Divider: battery + → 47 kΩ → middle → light sensor → battery −. Then join the middle to the transistor B leg.',
        check: (s) => now(s, 'ldrDivider'),
      },
      {
        label: 'Lamp loop through the transistor',
        hint: 'Battery + → 330 Ω resistor → LED long leg; LED short leg → transistor C leg; E leg → battery −.',
        check: (s) => now(s, 'nightSwitch'),
      },
      {
        label: 'Night: ON. Day: OFF',
        hint: 'Press Start. Slide the sun to dark 🌑: the street lamp comes on! Then make it sunny ☀️: off.',
        check: (s) => ever(s, 'streetOn', 'streetOff'),
      },
    ],
    watch: {
      streetOn: (s) => s.running && now(s, 'dark', 'lit', 'transistorOn'),
      streetOff: (s) => s.running && now(s, 'bright', 'nightSwitch') && !now(s, 'lit'),
    },
    lesson: {
      title: 'A real automatic light',
      slides: [
        {
          title: 'Sense and switch, no computer',
          text: 'The light sensor and the 47 kΩ resistor make a divider. In the dark the middle goes high, and the transistor switches the lamp on. No code needed!',
          scene: 'lightDivider',
          action: {
            prompt: 'Make it dark once more to light the lamp.',
            hint: 'Slide towards the moon 🌑.',
            done: 'Exactly like your street light!',
          },
        },
        {
          title: 'Next: a computer decides',
          text: 'Later an Arduino will read this same middle voltage on its A0 pin, and code will decide when to switch on.',
          scene: 'analogDigital',
        },
      ],
    },
  },

  // ======================= Chapter 3: meet the Arduino =======================
  {
    id: 'blink',
    title: 'Blink!',
    parts: ['arduino', 'led', 'resistor'],
    requireResistor: true,
    explore: [
      'Change both waits to 0.2 seconds. How fast can it blink?',
      'Look at the board: the little light marked L blinks too. It is wired to pin 13 inside!',
      'Open the ✍️ Code tab. Can you find digitalWrite and delay?',
    ],
    steps: [
      {
        label: 'Add an Arduino, an LED and a resistor',
        hint: 'Meet the Arduino! Add the Arduino 🟦, an LED 💡 and a resistor from the shelf.',
        check: (s) => now(s, 'has:arduino', 'has:led', 'has:resistor'),
      },
      {
        label: 'Wire pin 13 → resistor → LED → GND',
        hint: 'Wire pin 13 → resistor → LED long leg (+). Then LED short leg → GND (next to pin 13).',
        check: (s) => now(s, 'ledWired'),
      },
      {
        label: 'Build the blink code',
        hint: 'In 🧩 Code, add these blocks to "forever": turn pin 13 ON, wait 1 second, turn pin 13 OFF, wait 1 second.',
        check: (s) => now(s, 'code:write', 'code:wait'),
      },
      {
        label: 'Press Start and watch it blink',
        hint: 'Press ▶ Start and watch your LED blink!',
        check: (s) => blinks(s) >= 3,
      },
    ],
    lesson: {
      title: 'Your first program!',
      slides: [
        {
          title: 'The board followed your blocks',
          text: 'Pin 13 turned ON, so 5 volts pushed current through the resistor and LED. Then OFF. Then the loop started again, forever.',
          scene: 'blocks',
        },
        {
          title: 'Hello, world!',
          text: 'Blink is the first program almost every engineer writes on a new board. You are one of them now!',
          scene: 'arduino',
        },
      ],
    },
  },
  {
    id: 'traffic',
    title: 'Traffic light',
    parts: ['arduino', 'led', 'resistor'],
    requireResistor: true,
    explore: [
      'Add a short yellow light between red and green, like real traffic lights in some countries.',
      'Add a button for people who want to cross!',
      'Use a repeat block to flash the green light before it turns yellow.',
    ],
    steps: [
      {
        label: 'Add 3 LEDs: red, yellow and green',
        hint: 'Add three LEDs and three resistors. Tap the LEDs to make one red, one yellow and one green.',
        check: (s) => s.ledCount >= 3 && ever(s, 'threeColours'),
      },
      {
        label: 'Give each LED its own pin',
        hint: 'Wire each LED to its own pin through its own resistor: for example red → pin 12, yellow → pin 11, green → pin 10. All the short legs go to GND.',
        check: (s) => now(s, 'allLedsWired'),
      },
      {
        label: 'Red, then green, then yellow',
        hint: 'Code it: red ON, wait 3, red OFF, green ON, wait 3, green OFF, yellow ON, wait 1, yellow OFF. Press Start!',
        check: (s) => ever(s, 'litOnly:red', 'litOnly:green', 'litOnly:yellow'),
      },
    ],
    lesson: {
      title: 'Timing is everything',
      slides: [
        {
          title: 'Steps in order',
          text: 'Your traffic light runs one step after another. The waits decide how long each colour stays on. Real traffic lights are little computers doing the same thing!',
          scene: 'blocks',
        },
      ],
    },
  },
  {
    id: 'sos',
    title: 'SOS signal',
    parts: ['arduino', 'led', 'resistor'],
    requireResistor: true,
    explore: [
      'Can you blink your name in Morse code?',
      'Make the gap between letters longer than the gap between flashes.',
      'Put a repeat block inside another repeat block!',
    ],
    steps: [
      {
        label: 'Wire an LED to a pin',
        hint: 'SOS is the signal for help: 3 short, 3 long, 3 short flashes. First wire an LED (with a resistor) from a pin to GND.',
        check: (s) => now(s, 'ledWired'),
      },
      {
        label: 'Use a repeat block',
        hint: 'In 🧩 Code, add a "repeat 3 times" block. Inside it: pin ON, wait 0.2, pin OFF, wait 0.2. Copy it ⧉ for the long flashes (wait 0.6).',
        check: (s) => now(s, 'code:repeat'),
      },
      {
        label: 'Flash 9 times',
        hint: 'Press Start: short short short, long long long, short short short!',
        check: (s) => blinks(s) >= 9,
      },
    ],
    lesson: {
      title: 'Loops save work',
      slides: [
        {
          title: 'Repeat instead of copy',
          text: 'Instead of writing the same blocks again and again, a repeat block does it for you. Less work, fewer mistakes. Programmers love loops!',
          scene: 'loopFlow',
        },
      ],
    },
  },
  {
    id: 'buttonlamp',
    title: 'Button lamp',
    parts: ['arduino', 'button', 'led', 'resistor'],
    requireResistor: true,
    explore: [
      'Swap ON and OFF in your blocks. Now the light is on until you press!',
      'Add a second button that turns on a second LED.',
      'Make the LED blink while the button is held.',
    ],
    steps: [
      {
        label: 'Wire an LED to pin 13',
        hint: 'Wire pin 13 → resistor → LED long leg, and the LED short leg → GND.',
        check: (s) => now(s, 'ledWired'),
      },
      {
        label: 'Wire a button from pin 2 to GND',
        hint: 'Wire one side of a button to pin 2 and the other side to GND. (The board keeps pin 2 HIGH until the button pulls it to GND.)',
        check: (s) => now(s, 'buttonToPin'),
      },
      {
        label: 'Code: if pressed, light ON, else OFF',
        hint: 'In 🧩 Code use 🤔 Decide: "if button pressed on pin 2" → turn pin 13 ON, else → turn pin 13 OFF.',
        check: (s) => now(s, 'code:if', 'code:c:pressed'),
      },
      {
        label: 'Press it: ON. Let go: OFF',
        hint: 'Press Start, then hold the button on the board. Let go to switch it off.',
        check: (s) => ever(s, 'btnOn', 'btnOff'),
      },
    ],
    watch: {
      btnOn: (s) => now(s, 'codeRunning', 'pressed', 'lit'),
      btnOff: (s) => ever(s, 'btnOn') && now(s, 'codeRunning') && !now(s, 'pressed') && !now(s, 'lit'),
    },
    lesson: {
      title: 'Inputs and outputs',
      slides: [
        {
          title: 'The board listened',
          text: 'The button is an input: the board feels it. The LED is an output: the board controls it. The if block connects them: if this happens, do that.',
          scene: 'switchVsButton',
        },
        {
          title: 'Code decides',
          text: 'With code in the middle, a button can do anything: turn on, turn off, count presses, or even play a song. That is the magic of microcontrollers!',
          scene: 'blocks',
        },
      ],
    },
  },
  {
    id: 'knob',
    title: 'Knob reader',
    parts: ['arduino', 'pot'],
    requireResistor: true,
    explore: [
      'Turn the knob all the way each side. Do you see 0 and 1023?',
      'Add a wait of 0.5 seconds so the numbers scroll slower.',
      'Add an "if" that prints "BIG!" when the number is over 800.',
    ],
    steps: [
      {
        label: 'Knob ends to 5V and GND, middle to A0',
        hint: 'Add the knob 🎛️. Wire its left leg to 5V, its right leg to GND, and its middle leg to A0.',
        check: (s) => now(s, 'potToAnalog'),
      },
      {
        label: 'Code: print analog pin A0',
        hint: 'In 🧩 Code, add 🖥️ "print", tap "+ value" and choose "read analog pin" A0. Add a short wait.',
        check: (s) => now(s, 'code:print', 'code:v:analog'),
      },
      {
        label: 'Start and turn the knob',
        hint: 'Press Start, open the 🖥️ Serial tab, then tap the knob and slide it. Watch the numbers change!',
        check: (s) => ever(s, 'serialRange'),
      },
    ],
    lesson: {
      title: 'Reading the world as numbers',
      slides: [
        {
          title: 'A voltage divider',
          text: 'The knob splits the 5 volts. Turn it one way and the middle leg gets less voltage, the other way more. A0 measures it.',
          scene: 'analogDigital',
        },
        {
          title: '0 to 1023',
          text: 'The board turns 0 to 5 volts into a number from 0 to 1023. Now your code can use how far the knob is turned!',
          scene: 'serial',
        },
      ],
    },
  },
  {
    id: 'smoothdim',
    title: 'Smooth dimmer',
    parts: ['arduino', 'led', 'resistor', 'pot'],
    requireResistor: true,
    explore: [
      'Use the knob! Set a variable to "read analog pin A0" ÷ 4, then set the brightness to that variable.',
      'Make the LED slowly fade up with a repeat block and a change block.',
      'Try to set the brightness on pin 13. It has no ~ sign. What can this pin do?',
    ],
    steps: [
      {
        label: 'Wire an LED to pin 9 (a ~ pin)',
        hint: 'Only pins with ~ can dim. Wire pin 9 → resistor → LED → GND.',
        check: (s) => now(s, 'ledWired'),
      },
      {
        label: 'Use the "set brightness" block',
        hint: 'In 🧩 Code → 💡 Pins, add "set brightness of pin 9 to …". Try 40 (dim), wait 1, then 255 (bright), wait 1.',
        check: (s) => now(s, 'code:pwm'),
      },
      {
        label: 'See it dim and bright',
        hint: 'Press Start. Can you see the LED change from dim to bright?',
        check: (s) => ever(s, 'pwmSoft', 'pwmBright'),
      },
    ],
    watch: {
      pwmSoft: (s) => now(s, 'codeRunning', 'code:pwm', 'veryDim'),
      pwmBright: (s) => now(s, 'codeRunning', 'code:pwm', 'glowing'),
    },
    lesson: {
      title: 'PWM in action',
      slides: [
        {
          title: 'Flicking fast',
          text: 'Brightness 40 means the pin is ON only 40 out of every 255 moments. Brightness 255 means ON all the time. Your eyes see the average.',
          scene: 'pwm',
        },
        {
          title: 'Dim anything',
          text: 'PWM also sets motor speed and mixes colours on an RGB LED. You will use it a lot!',
          scene: 'pwmSlider',
          action: {
            prompt: 'Make the bulb dim once more.',
            hint: 'Drag the slider below 30%.',
            done: 'Perfect!',
          },
        },
      ],
    },
  },
  {
    id: 'nightlight',
    title: 'Automatic night light',
    parts: ['arduino', 'ldr', 'resistor', 'led'],
    requireResistor: true,
    resistorValues: [330, 1000, 10000, 220],
    explore: [
      'Print the light sensor number to the Serial Monitor. What is it in the dark? In the sun?',
      'Change the number in your if block so the light comes on a little earlier.',
      'Make it dim instead of OFF in the day, using set brightness.',
    ],
    steps: [
      {
        label: 'Wire an LED to pin 13',
        hint: 'Wire pin 13 → resistor → LED → GND, like before.',
        check: (s) => now(s, 'ledWired'),
      },
      {
        label: 'Light sensor: 5V → sensor → A0 → 10 kΩ → GND',
        hint: 'This is the light divider from your street light! Wire 5V → light sensor → A0. Then A0 → a 10 kΩ resistor → GND. A0 now measures the light!',
        check: (s) => now(s, 'ldrToAnalog'),
      },
      {
        label: 'Code: if A0 < 300 → ON, else OFF',
        hint: 'In 🧩 Code: if "read analog pin A0" < 300 → turn pin 13 ON, else → OFF.',
        check: (s) => now(s, 'code:if', 'code:v:analog'),
      },
      {
        label: 'Dark: ON. Sunny: OFF',
        hint: 'Press Start and slide the sun 🌑 to dark: the light should come on. Then make it sunny ☀️: off!',
        check: (s) => ever(s, 'nightOn', 'dayOff'),
      },
    ],
    watch: {
      nightOn: (s) => now(s, 'codeRunning', 'dark', 'lit'),
      dayOff: (s) => now(s, 'codeRunning', 'bright') && !now(s, 'lit'),
    },
    lesson: {
      title: 'Your first smart gadget',
      slides: [
        {
          title: 'Sense, decide, act',
          text: 'The light sensor senses. The if block decides. The LED acts. Street lights that switch on at night work exactly like this!',
          scene: 'smartHome',
        },
      ],
    },
  },

  // ======================= Chapter 4: sensors and outputs =======================
  {
    id: 'tune',
    title: 'Play a tune',
    parts: ['arduino', 'buzzer'],
    requireResistor: true,
    explore: [
      'Play C D E F G: 262, 294, 330, 349, 392 Hz.',
      'Can you play the start of a song you know?',
      'Use a random number for the note. Robot music!',
    ],
    steps: [
      {
        label: 'Buzzer + to pin 8, − to GND',
        hint: 'Add a buzzer 🔔. Wire its + leg (red) to pin 8 and its − leg to GND.',
        check: (s) => now(s, 'buzzerWired'),
      },
      {
        label: 'Use "play a note" blocks',
        hint: 'In 🧩 Code → 🎵 Sound: play note on pin 8 at 262 Hz, wait 0.5, play 330 Hz, wait 0.5, play 392 Hz, wait 0.5.',
        check: (s) => now(s, 'code:tone'),
      },
      {
        label: 'Play 3 different notes',
        hint: 'Press Start and listen! (Is the sound on? Check 🔊 at the top.)',
        check: (s) => count(s, 'tone:') >= 3,
      },
    ],
    lesson: {
      title: 'Sound is wobbling air',
      slides: [
        {
          title: 'Fast wobbles, high notes',
          text: 'The pin flicks the buzzer on and off. 262 times a second sounds like the note C. Twice as fast, 524 times, is the C one octave higher!',
          scene: 'buzzer',
          formula: 'more Hz = higher note',
        },
      ],
    },
  },
  {
    id: 'hotalarm',
    title: 'Too hot! alarm',
    parts: ['arduino', 'temp', 'buzzer', 'led', 'resistor'],
    requireResistor: true,
    explore: [
      'Show the temperature on the Serial Monitor with a print block.',
      'Add a second LED that lights when it is too cold (below 10 °C).',
      'Make the alarm beep on and off instead of a long beep.',
    ],
    steps: [
      {
        label: 'Power the temperature sensor',
        hint: 'Add the temperature sensor 🌡️. Wire VCC → 5V, GND → GND, OUT → A0.',
        check: (s) => now(s, 'powered:temp'),
      },
      {
        label: 'Add an alarm: a buzzer or LED on a pin',
        hint: 'Wire a buzzer (+ → pin 8, − → GND) or an LED with a resistor to a pin.',
        check: (s) => now(s, 'buzzerWired') || now(s, 'ledWired'),
      },
      {
        label: 'Code: if temperature > 30 → alarm ON',
        hint: 'In 🧩 Code: if "temperature °C" on A0 > 30 → turn the alarm pin ON, else → OFF.',
        check: (s) => now(s, 'code:if', 'code:v:temp'),
      },
      {
        label: 'Hot: alarm! Cool: quiet',
        hint: 'Press Start, then slide the room temperature above 30 °C. Then cool it below 25 °C.',
        check: (s) => ever(s, 'hotOn', 'coolOff'),
      },
    ],
    watch: {
      hotOn: (s) => now(s, 'codeRunning', 'hot') && (now(s, 'lit') || now(s, 'sound')),
      coolOff: (s) => ever(s, 'hotOn') && now(s, 'codeRunning', 'cool') && !now(s, 'lit') && !now(s, 'sound'),
    },
    lesson: {
      title: 'Thermostats everywhere',
      slides: [
        {
          title: 'Reading temperature',
          text: 'The sensor gives 0.5 volts at 0 °C, and 10 millivolts more for every degree. The temperature block does the maths for you.',
          scene: 'sensorNumber',
          formula: '°C = (volts − 0.5) × 100',
        },
        {
          title: 'Fridges and heaters',
          text: 'Fridges, ovens and heaters all have a little circuit like yours: if it is too hot or too cold, switch something on.',
          scene: 'smartHome',
        },
      ],
    },
  },
  {
    id: 'parking',
    title: 'Parking helper',
    parts: ['arduino', 'distance', 'buzzer', 'led', 'resistor'],
    requireResistor: true,
    explore: [
      'Beep faster when closer: wait for "distance cm" ÷ 100 seconds between beeps!',
      'Add a red LED for "STOP!" when closer than 10 cm.',
      'Print the distance to the Serial Monitor.',
    ],
    steps: [
      {
        label: 'Power the distance sensor',
        hint: 'Add the HC-SR04 distance sensor 📏. Wire VCC → 5V, GND → GND, TRIG → pin 9, ECHO → pin 10.',
        check: (s) => now(s, 'powered:distance'),
      },
      {
        label: 'Wire a buzzer to a pin',
        hint: 'Wire a buzzer: + → pin 8, − → GND.',
        check: (s) => now(s, 'buzzerWired'),
      },
      {
        label: 'Code: if distance < 20 → beep',
        hint: 'In 🧩 Code: if "distance cm" (trig 9, echo 10) < 20 → turn pin 8 ON, else → OFF.',
        check: (s) => now(s, 'code:if', 'code:v:dist'),
      },
      {
        label: 'Close: beep! Far: quiet',
        hint: 'Press Start, then slide your hand closer than 20 cm. Then move it far away.',
        check: (s) => ever(s, 'closeBeep', 'farQuiet'),
      },
    ],
    watch: {
      closeBeep: (s) => now(s, 'codeRunning', 'close', 'sound'),
      farQuiet: (s) => ever(s, 'closeBeep') && now(s, 'codeRunning', 'far') && !now(s, 'sound'),
    },
    lesson: {
      title: 'Seeing without eyes',
      slides: [
        {
          title: 'Bouncing signals',
          text: 'The HC-SR04 is like a bat: one silver eye shouts a sound too high for us to hear, the other listens for the echo. The longer the echo takes, the further away the wall. Cars use this to help drivers park.',
          scene: 'robot',
        },
      ],
    },
  },
  {
    id: 'burglar',
    title: 'Burglar alarm',
    parts: ['arduino', 'pir', 'buzzer', 'led', 'resistor'],
    requireResistor: true,
    explore: [
      'Make the LED flash 5 times when someone is seen.',
      'Count the visitors with a variable and print the count!',
      'Add a button to switch the alarm off.',
    ],
    steps: [
      {
        label: 'Power the motion sensor',
        hint: 'Add the motion sensor 🚶. Wire VCC → 5V, GND → GND, OUT → pin 7.',
        check: (s) => now(s, 'powered:pir'),
      },
      {
        label: 'Wire an alarm (buzzer or LED)',
        hint: 'Wire a buzzer (+ → pin 8, − → GND) or an LED with a resistor.',
        check: (s) => now(s, 'buzzerWired') || now(s, 'ledWired'),
      },
      {
        label: 'Code: if pin 7 is HIGH → alarm',
        hint: 'In 🧩 Code: if "pin is HIGH" 7 → alarm pin ON, else → OFF.',
        check: (s) => now(s, 'code:if', 'code:c:high'),
      },
      {
        label: 'Someone there: alarm! Nobody: quiet',
        hint: 'Press Start, then press 🚶 "Walk past" in the corner. Press it again when they leave.',
        check: (s) => ever(s, 'motionOn', 'motionOff'),
      },
    ],
    watch: {
      motionOn: (s) => now(s, 'codeRunning', 'motion') && (now(s, 'sound') || now(s, 'lit')),
      motionOff: (s) => ever(s, 'motionOn') && now(s, 'codeRunning') && !now(s, 'motion') && !now(s, 'sound') && !now(s, 'lit'),
    },
    lesson: {
      title: 'Feeling body heat',
      slides: [
        {
          title: 'PIR sensors',
          text: 'PIR means Passive InfraRed. People give off warm infrared light. When a warm shape moves, the sensor sets its OUT pin HIGH. Automatic doors and lights use them!',
          scene: 'smartHome',
        },
      ],
    },
  },
  {
    id: 'wave',
    title: 'Robot arm wave',
    parts: ['arduino', 'servo'],
    requireResistor: true,
    explore: [
      'Make the arm sweep slowly: repeat 18 times, change angle by 10, turn servo to angle.',
      'Use the knob to steer the servo (angle = analog ÷ 6).',
      'Make a "yes" nod: small fast moves.',
    ],
    steps: [
      {
        label: 'Power the servo and wire SIG to pin 9',
        hint: 'Add a servo 🦾. Wire VCC → 5V, GND → GND, SIG → pin 9.',
        check: (s) => now(s, 'powered:servo'),
      },
      {
        label: 'Code: turn the servo',
        hint: 'In 🧩 Code → 🦾 Servo: turn servo on pin 9 to 0°, wait 1, turn to 180°, wait 1.',
        check: (s) => now(s, 'code:servo'),
      },
      {
        label: 'Wave! (move at least 90°)',
        hint: 'Press Start and watch the arm wave hello!',
        check: (s) => servoSpread(s) >= 90,
      },
    ],
    lesson: {
      title: 'Motors that know their angle',
      slides: [
        {
          title: 'Inside a servo',
          text: 'A servo has a motor, gears and a little sensor that knows the angle. The board sends pulses that say "go to 90 degrees", and it goes there and stays.',
          scene: 'servo',
        },
      ],
    },
  },
  {
    id: 'moodlamp',
    title: 'Mood lamp',
    parts: ['arduino', 'rgb', 'resistor'],
    requireResistor: true,
    explore: [
      'Make white: all three colours ON.',
      'Use random brightness for each colour every second. Party lamp!',
      'Slowly fade from red to blue with set brightness.',
    ],
    steps: [
      {
        label: 'Wire the RGB LED: R → 9, G → 10, B → 11',
        hint: 'Add the RGB LED 🌈 and 3 resistors. Wire pin 9 → resistor → R, pin 10 → resistor → G, pin 11 → resistor → B, and the long − leg → GND.',
        check: (s) => now(s, 'rgbWired'),
      },
      {
        label: 'Code: turn colours on and off',
        hint: 'In 🧩 Code, turn pin 9 ON (red), wait 1, turn pin 10 ON too (red + green = ?), wait 1, turn pin 9 OFF, wait 1…',
        check: (s) => now(s, 'code:write') || now(s, 'code:pwm'),
      },
      {
        label: 'Show 3 different colours',
        hint: 'Press Start. Mix them: red + green = yellow, green + blue = cyan, red + blue = purple!',
        check: (s) => coloursMixed(s) >= 3,
      },
    ],
    lesson: {
      title: 'Mixing light',
      slides: [
        {
          title: 'Red, green and blue',
          text: 'Every colour on a screen is made by mixing red, green and blue light. Your mood lamp is one giant pixel!',
          scene: 'rgbMix',
          action: {
            prompt: 'Mix two colours together.',
            hint: 'Slide two of the colours up high.',
            done: 'Mixed! Red and green make yellow light.',
          },
        },
      ],
    },
  },
  {
    id: 'message',
    title: 'Message board',
    parts: ['arduino', 'display'],
    requireResistor: true,
    explore: [
      'Show "seconds running" on line 2, so it counts up.',
      'Make a message that changes every 2 seconds.',
      'Add the temperature sensor and show the temperature!',
    ],
    steps: [
      {
        label: 'Power the screen',
        hint: 'Add the screen 📺. Wire VCC → 5V and GND → GND.',
        check: (s) => now(s, 'powered:display'),
      },
      {
        label: 'Code: show text on the screen',
        hint: 'In 🧩 Code → 📺 Screen: "screen line 1 shows" your name. Put it in "when the board starts".',
        check: (s) => now(s, 'code:lcd'),
      },
      {
        label: 'Data wires: SDA → A4, SCL → A5',
        hint: 'The screen gets its letters through 2 wires: SDA → A4 and SCL → A5. Press Start!',
        check: (s) => now(s, 'screenText'),
      },
    ],
    lesson: {
      title: 'Talking over two wires',
      slides: [
        {
          title: 'I2C',
          text: 'The screen uses I2C: data travels down SDA, and SCL ticks like a clock to keep it in time. Many sensors can share the same two wires!',
          scene: 'lcd',
        },
      ],
    },
  },
  {
    id: 'clap',
    title: 'Clap light',
    parts: ['arduino', 'sound', 'led', 'resistor'],
    requireResistor: true,
    explore: [
      'Make the light stay on for 5 seconds after a clap.',
      'Count claps with a variable and print them.',
      'Clap twice to switch off? That is a tricky one!',
    ],
    steps: [
      {
        label: 'Power the sound sensor',
        hint: 'Add the sound sensor 👂. Wire VCC → 5V, GND → GND, OUT → pin 7.',
        check: (s) => now(s, 'powered:sound'),
      },
      {
        label: 'Wire an LED to pin 13',
        hint: 'Wire pin 13 → resistor → LED → GND.',
        check: (s) => now(s, 'ledWired'),
      },
      {
        label: 'Code: if pin 7 HIGH → light on 3 s',
        hint: 'In 🧩 Code: if "pin is HIGH" 7 → turn pin 13 ON, wait 3, turn pin 13 OFF.',
        check: (s) => now(s, 'code:if', 'code:c:high'),
      },
      {
        label: 'Clap: the light comes on, then off',
        hint: 'Press Start, then press 👏 Clap! in the corner.',
        check: (s) => ever(s, 'clapOn', 'clapOff'),
      },
    ],
    watch: {
      clapOn: (s) => now(s, 'codeRunning', 'lit') && ever(s, 'clap'),
      clapOff: (s) => ever(s, 'clapOn') && now(s, 'codeRunning') && !now(s, 'lit'),
    },
    lesson: {
      title: 'Listening for loud sounds',
      slides: [
        {
          title: 'A microphone inside',
          text: 'The sound sensor has a tiny microphone. When the sound is loud enough, OUT goes HIGH for a moment. Your code catches that moment!',
          scene: 'analogDigital',
        },
      ],
    },
  },
  {
    id: 'plant',
    title: 'Plant helper',
    parts: ['arduino', 'soil', 'relay', 'pump', 'battery'],
    requireResistor: true,
    explore: [
      'Print the soil number to the Serial Monitor to find the best "dry" number.',
      'Add an LED that lights while the pump runs.',
      'Only water for 2 seconds, then wait, so you never flood the plant.',
    ],
    steps: [
      {
        label: 'Power the soil sensor and the relay',
        hint: 'Soil sensor 🌱: VCC → 5V, GND → GND, OUT → A0. Relay 🧲: VCC → 5V, GND → GND, IN → pin 7.',
        check: (s) => now(s, 'powered:soil', 'powered:relay'),
      },
      {
        label: 'Pump loop: battery → COM, NO → pump → battery',
        hint: 'The pump gets its own power: battery + → relay COM. Relay NO → pump. Pump other leg → battery −.',
        check: (s) => now(s, 'relayWired', 'motorWired'),
      },
      {
        label: 'Code: if soil < 300 → pin 7 ON',
        hint: 'In 🧩 Code: if "read analog pin A0" < 300 → turn pin 7 ON, else → OFF. (Wet soil gives big numbers.)',
        check: (s) => now(s, 'code:if', 'code:v:analog'),
      },
      {
        label: 'Dry: water it! Wet: stop',
        hint: 'Press Start and slide the soil to dry. The pump should water it until it is wet again!',
        check: (s) => ever(s, 'dryPump', 'wetStop'),
      },
    ],
    watch: {
      dryPump: (s) => now(s, 'codeRunning', 'dry', 'pumping'),
      wetStop: (s) => ever(s, 'dryPump') && now(s, 'codeRunning', 'wet') && !now(s, 'pumping'),
    },
    lesson: {
      title: 'A circuit that looks after itself',
      slides: [
        {
          title: 'A feedback loop',
          text: 'Dry soil turns the pump on. Water makes the soil wet. Wet soil turns the pump off. The circuit keeps the plant happy all by itself!',
          scene: 'relay',
        },
        {
          title: 'Real farms do this',
          text: 'Farms and greenhouses use sensors and pumps like yours to save water and grow food.',
          scene: 'cloud',
        },
      ],
    },
  },

  // ======================= Chapter 5: big projects =======================
  {
    id: 'smartroom',
    title: 'Smart room',
    parts: ['arduino', 'pir', 'temp', 'led', 'resistor', 'transistor', 'motor', 'battery'],
    requireResistor: true,
    resistorValues: [330, 1000, 220, 10000],
    explore: [
      'Show the temperature on the Serial Monitor.',
      'Make the fan faster when it is hotter, using set brightness on the transistor pin.',
      'Turn the light off 5 seconds after the person leaves.',
    ],
    steps: [
      {
        label: 'Power the motion and temperature sensors',
        hint: 'Motion sensor: VCC → 5V, GND → GND, OUT → pin 7. Temperature sensor: VCC → 5V, GND → GND, OUT → A0.',
        check: (s) => now(s, 'powered:pir', 'powered:temp'),
      },
      {
        label: 'Light on pin 13, fan through a transistor',
        hint: 'LED: pin 13 → resistor → LED → GND. Fan: battery + → motor → transistor C; E → battery −; pin 9 → 1 kΩ → B. Join battery − to GND!',
        check: (s) => now(s, 'ledWired', 'motorWired'),
      },
      {
        label: 'Motion → light ON, nobody → OFF',
        hint: 'Code: if pin 7 is HIGH → pin 13 ON, else OFF. Press Start and walk past, then walk away!',
        check: (s) => ever(s, 'roomLight', 'roomDark'),
      },
      {
        label: 'Hot → fan ON, cool → OFF',
        hint: 'Add: if temperature on A0 > 28 → pin 9 ON, else OFF. Then heat up the room and watch the fan cool it down!',
        check: (s) => ever(s, 'roomFan', 'roomFanOff'),
      },
    ],
    watch: {
      roomLight: (s) => now(s, 'codeRunning', 'motion', 'lit'),
      roomDark: (s) => ever(s, 'roomLight') && now(s, 'codeRunning') && !now(s, 'motion') && !now(s, 'lit'),
      roomFan: (s) => now(s, 'codeRunning', 'spin', 'hot'),
      roomFanOff: (s) => ever(s, 'roomFan') && now(s, 'codeRunning') && !now(s, 'hot') && !now(s, 'spin'),
    },
    lesson: {
      title: 'You built a smart home!',
      slides: [
        {
          title: 'Many parts, one brain',
          text: 'Two sensors, two outputs and one board. Real smart homes are exactly this, just with more sensors and a WiFi connection.',
          scene: 'smartHome',
        },
      ],
    },
  },
  {
    id: 'robotcar',
    title: 'Robot car',
    parts: ['arduino', 'car'],
    requireResistor: true,
    starter: makeProgram(
      [],
      [
        { t: 'pwm', pin: 'D5', value: { k: 'num', n: 200 } },
        { t: 'pwm', pin: 'D6', value: { k: 'num', n: 200 } },
      ]
    ),
    explore: [
      'Make it drive in a circle by giving one wheel more speed.',
      'Print the distance to the Serial Monitor while it drives.',
      'Can it drive around the whole room without crashing for a minute?',
    ],
    steps: [
      {
        label: 'Power the car and wire its pins',
        hint: 'Add the robot car 🚗. Wire VCC → 5V, GND → GND, LEFT → pin 5, RIGHT → pin 6, TRIG → pin 9, ECHO → pin 10.',
        check: (s) => now(s, 'powered:car'),
      },
      {
        label: 'Drive forwards',
        hint: 'The starter code sets both wheels to 200. Press Start and watch the arena!',
        check: (s) => ever(s, 'carMoved'),
      },
      {
        label: 'Turn away from walls',
        hint: 'Add: if "distance cm" (trig 9, echo 10) < 30 → set pin 6 brightness to 0 (one wheel stops, so it turns), else both 200. Press ↺ Reset after a crash.',
        check: (s) => ever(s, 'carAvoided'),
      },
    ],
    lesson: {
      title: 'Robots sense, think and move',
      slides: [
        {
          title: 'Steering with speed',
          text: 'Your car has no steering wheel! When one wheel goes slower than the other, the car turns. Robot vacuum cleaners steer the same way.',
          scene: 'robot',
        },
        {
          title: 'A robot brain',
          text: 'Sense the wall, decide to turn, move the wheels: sense, think, act, many times a second. That is robotics!',
          scene: 'robot',
        },
      ],
    },
  },
  {
    id: 'weather',
    title: 'Weather station',
    parts: ['arduino', 'temp', 'ldr', 'resistor', 'display'],
    requireResistor: true,
    resistorValues: [10000, 1000, 330],
    explore: [
      'Show "Sunny" or "Cloudy" depending on the light number.',
      'Print the readings every 2 seconds to the Serial Monitor too.',
      'Add the motion sensor to wake the screen up.',
    ],
    steps: [
      {
        label: 'Power the temperature sensor and screen',
        hint: 'Temperature: VCC → 5V, GND → GND, OUT → A0. Screen: VCC → 5V, GND → GND, SDA → A4, SCL → A5.',
        check: (s) => now(s, 'powered:temp', 'powered:display'),
      },
      {
        label: 'Light sensor into A1',
        hint: '5V → light sensor → A1, and A1 → 10 kΩ → GND.',
        check: (s) => now(s, 'ldrToAnalog'),
      },
      {
        label: 'Show temperature and light on the screen',
        hint: 'Code: screen line 1 shows "Temp" + temperature °C on A0. Screen line 2 shows "Light" + read analog pin A1. Wait 1.',
        check: (s) => now(s, 'code:lcd', 'code:v:temp', 'code:v:analog', 'screenText'),
      },
    ],
    lesson: {
      title: 'Measuring the weather',
      slides: [
        {
          title: 'Real weather stations',
          text: 'Weather stations measure temperature, light, wind and rain, and show or send the numbers. Scientists use thousands of them to predict the weather.',
          scene: 'lcd',
        },
      ],
    },
  },

  // ======================= Chapter 6: ESP32 and the internet =======================
  {
    id: 'phonelight',
    title: 'Phone-controlled light',
    parts: ['esp32', 'led', 'resistor'],
    requireResistor: true,
    phone: 'wifi',
    explore: [
      'Add a phone slider to set the brightness (0 to 100 × 2.5).',
      'Add a second switch for a second LED.',
      'Make the LED blink when a phone switch called "Party" is ON.',
    ],
    steps: [
      {
        label: 'Wire an LED to ESP32 pin 2',
        hint: 'Add the ESP32 ⬛, an LED and a resistor. Wire pin 2 → resistor → LED → GND.',
        check: (s) => now(s, 'ledWired'),
      },
      {
        label: 'Code: if phone switch "Light" → ON',
        hint: 'In 🧩 Code: if "phone switch is ON" Light → turn pin 2 ON, else → OFF.',
        check: (s) => now(s, 'code:if', 'code:c:phoneSwitch'),
      },
      {
        label: 'Switch it on and off from the phone',
        hint: 'Press Start. A switch called Light appears on the 📱 phone. Flip it on, then off!',
        check: (s) => ever(s, 'phoneOn', 'phoneOff'),
      },
    ],
    watch: {
      phoneOn: (s) => now(s, 'codeRunning', 'phoneSwitchOn', 'lit'),
      phoneOff: (s) => ever(s, 'phoneOn') && now(s, 'codeRunning') && !now(s, 'phoneSwitchOn') && !now(s, 'lit'),
    },
    lesson: {
      title: 'Controlling things from far away',
      slides: [
        {
          title: 'Over WiFi',
          text: 'Your phone sent a message through the WiFi. The ESP32 read it and switched the pin. Smart light bulbs work this way!',
          scene: 'wifi',
        },
      ],
    },
  },
  {
    id: 'dashboard',
    title: 'Live temperature dashboard',
    parts: ['esp32', 'temp'],
    requireResistor: true,
    phone: 'wifi',
    explore: [
      'Send the light level too, with a light sensor on pin 33.',
      'Send a phone alert when it is hotter than 30 °C.',
      'Send a value every 5 seconds instead of every second.',
    ],
    steps: [
      {
        label: 'Power the sensor from 3V3',
        hint: 'Temperature sensor: VCC → 3V3, GND → GND, OUT → pin 34.',
        check: (s) => now(s, 'powered:temp'),
      },
      {
        label: 'Code: send the temperature to the phone',
        hint: 'In 🧩 Code → 📱 Phone: "send to phone Temperature = temperature °C on 34", then wait 1.',
        check: (s) => now(s, 'code:phoneShow'),
      },
      {
        label: 'Watch the live chart',
        hint: 'Press Start and change the room temperature. Watch the chart on the 📱 phone!',
        check: (s) => ever(s, 'phoneData5'),
      },
    ],
    lesson: {
      title: 'Data you can see anywhere',
      slides: [
        {
          title: 'Dashboards',
          text: 'A dashboard shows live numbers from sensors. Scientists, farmers and factories watch dashboards to see what is happening, even from far away.',
          scene: 'cloud',
        },
      ],
    },
  },
  {
    id: 'smartplant',
    title: 'Smart plant (IoT)',
    parts: ['esp32', 'soil', 'relay', 'pump', 'battery'],
    requireResistor: true,
    phone: 'wifi',
    explore: [
      'Water the plant automatically too, with the relay and pump.',
      'Send the soil number to the phone every few seconds.',
      'Add a phone switch to water it by hand.',
    ],
    steps: [
      {
        label: 'Power the soil sensor from 3V3',
        hint: 'Soil sensor: VCC → 3V3, GND → GND, OUT → pin 34.',
        check: (s) => now(s, 'powered:soil'),
      },
      {
        label: 'Code: if soil is dry → phone alert',
        hint: 'In 🧩 Code: if "read analog pin 34" < 1200 → 📱 phone alert "Water me! 🌱". Add a wait of 1.',
        check: (s) => now(s, 'code:if', 'code:phoneNotify'),
      },
      {
        label: 'Make the soil dry and get the alert',
        hint: 'Press Start, then slide the soil to dry. Your phone should buzz!',
        check: (s) => ever(s, 'plantAlert'),
      },
    ],
    watch: { plantAlert: (s) => now(s, 'codeRunning', 'notified', 'dry') },
    lesson: {
      title: 'The Internet of Things',
      slides: [
        {
          title: 'Things that talk',
          text: 'Your plant can now tell you when it is thirsty, wherever you are. When everyday things talk over the internet, it is called the Internet of Things.',
          scene: 'cloud',
        },
      ],
    },
  },
  {
    id: 'btrobot',
    title: 'Bluetooth robot',
    parts: ['esp32', 'car'],
    requireResistor: true,
    phone: 'bluetooth',
    starter: makeProgram(
      [],
      [
        {
          t: 'if',
          cond: { k: 'phoneHold', name: 'Forward' },
          body: [
            { t: 'pwm', pin: 'D25', value: { k: 'num', n: 200 } },
            { t: 'pwm', pin: 'D26', value: { k: 'num', n: 200 } },
          ],
          else: [
            { t: 'pwm', pin: 'D25', value: { k: 'num', n: 0 } },
            { t: 'pwm', pin: 'D26', value: { k: 'num', n: 0 } },
          ],
        },
      ]
    ),
    explore: [
      'Add a phone slider for the speed!',
      'Add a "Spin" button that turns on the spot.',
      'Can you drive all the way round the arena?',
    ],
    steps: [
      {
        label: 'Power the car: LEFT → 25, RIGHT → 26',
        hint: 'Robot car: VCC → 3V3, GND → GND, LEFT → pin 25, RIGHT → pin 26.',
        check: (s) => now(s, 'powered:car'),
      },
      {
        label: 'Drive forwards from the phone',
        hint: 'The starter code drives while "Forward" is held on the 📱 phone. Press Start and hold Forward!',
        check: (s) => ever(s, 'carMoved') && s.flags.some((f) => f.startsWith('phoneHold:')),
      },
      {
        label: 'Add Left and Right buttons and turn',
        hint: 'Add another if: "phone button held" Left → pin 25 brightness 0 and pin 26 brightness 200. (And Right the other way.)',
        check: (s) => ever(s, 'carTurned') && (ever(s, 'phoneHold:Left') || ever(s, 'phoneHold:Right')),
      },
    ],
    lesson: {
      title: 'You did it, inventor!',
      slides: [
        {
          title: 'From a battery to a robot',
          text: 'You started with one LED and a battery. Now you can code boards, read sensors, run motors and control robots from a phone!',
          scene: 'robot',
        },
        {
          title: 'Keep inventing',
          text: 'Everything you learned works with real Arduino and ESP32 kits. Open Free Build and invent something nobody has made before!',
          scene: 'cloud',
        },
      ],
    },
  },
]
