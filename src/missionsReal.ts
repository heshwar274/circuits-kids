import type { LessonData, Mission, Status } from './missions'

// Chapter "Sensors in real life": 14 sensors, each one solving a real problem in its own world
// (kitchen, front door, school gate…). Wiring alone never passes: the code decides what happens.

const now = (s: Status, ...f: string[]) => f.every((x) => s.facts.includes(x))
const ever = (s: Status, ...f: string[]) => f.every((x) => s.flags.includes(x))
// the servo's angle right now (rounded to 10°), or null if it has no angle
const servoAt = (s: Status) => {
  const a = s.facts.find((x) => x.startsWith('servo:'))
  return a && now(s, 'powered:servo') ? Number(a.slice(6)) : null
}
const servoBelow = (s: Status, deg: number) => (servoAt(s) ?? 999) <= deg
const servoAbove = (s: Status, deg: number) => (servoAt(s) ?? -1) >= deg
const alarm = (s: Status) => now(s, 'sound') || now(s, 'lit')
const factNum = (s: Status, prefix: string) => Number(s.facts.find((x) => x.startsWith(prefix))?.slice(prefix.length))
const keypadCode = (s: Status) => s.facts.find((x) => x.startsWith('keypad:'))

// the same check as every alarm: sensed → alarm on, not sensed → alarm off (only by code)
const alarmWatch = (on: string, off: string, sensed: (s: Status) => boolean) => ({
  [on]: (s: Status) => now(s, 'codeRunning') && sensed(s) && alarm(s),
  [off]: (s: Status) => ever(s, on) && now(s, 'codeRunning') && !sensed(s) && !alarm(s),
})

export const SENSORS_REAL: LessonData = {
  title: 'Sensors in real life',
  slides: [
    {
      title: 'Sensors are everywhere',
      text: 'Kitchens have fire and gas alarms. Doors know when they open. School gates read cards. Every one of them is a sensor, a board and a few lines of code.',
      scene: 'smartHome',
    },
    {
      title: 'Yes-or-no sensors',
      text: 'Touch, flame, rain, magnet, tilt, IR and line sensors all say just YES or NO. Read them with the "pin is HIGH" block: HIGH means "I feel it!".',
      scene: 'analogDigital',
    },
    {
      title: 'How-much sensors',
      text: 'A gas sensor or a joystick gives any amount, so they go to an analog pin and give a number from 0 to 1023.',
      scene: 'sensorNumber',
    },
    {
      title: 'Talking sensors',
      text: 'Some sensors send whole messages: the DHT11 sends temperature and humidity, a remote sends which button, a card reader sends the card number, and a step counter (it feels every shake of your step) sends how many steps. Message sensors use SDA → A4 and SCL → A5, just like the screen. They each have their own block.',
      scene: 'lcd',
    },
    {
      title: 'Wires are not enough',
      text: 'In this chapter, wiring a sensor does nothing on its own. Your code must read it and decide. That is the real job of an engineer!',
      scene: 'blocks',
    },
  ],
  quiz: [
    {
      question: 'A flame sensor says YES or NO. Which block reads it?',
      options: ['pin is HIGH', 'analog pin', 'keypad code'],
      answer: 0,
      explain: 'Yes-or-no sensors are digital: HIGH means it sees a flame.',
    },
    {
      question: 'A gas sensor tells how much gas there is. To which pin do you wire its AO pin?',
      options: ['a digital pin', 'an analog pin like A0', 'GND'],
      answer: 1,
      explain: 'Amounts need an analog pin, which turns the voltage into 0 … 1023.',
    },
  ],
}

const slide = (title: string, text: string, scene: Mission['lesson']['slides'][number]['scene']) => ({ title, slides: [{ title, text, scene }] })

export const MISSIONS_REAL: Mission[] = [
  {
    id: 'touchlamp',
    title: 'Touch lamp',
    parts: ['arduino', 'touch', 'led', 'resistor'],
    requireResistor: true,
    explore: ['Make one touch turn the lamp ON and the next touch turn it OFF (use a variable!).', 'Fade the lamp in slowly when touched.', 'Add a buzzer that clicks on each touch.'],
    steps: [
      {
        label: 'Power the touch sensor, OUT → pin 2',
        hint: 'Add the touch sensor 👆. Wire VCC → 5V, GND → GND, OUT → pin 2.',
        check: (s) => now(s, 'powered:touch'),
      },
      {
        label: 'Wire the lamp (LED) to pin 13',
        hint: 'Add an LED with a resistor: pin 13 → resistor → LED long leg, short leg → GND.',
        check: (s) => now(s, 'ledWired'),
      },
      {
        label: 'Code: if pin 2 is HIGH → LED ON',
        hint: 'In 🧩 Code: if "pin 2 is HIGH" → turn pin 13 ON, else → turn pin 13 OFF.',
        check: (s) => now(s, 'code:if', 'code:c:high'),
      },
      {
        label: 'Touch: light! Let go: dark',
        hint: 'Press Start, then hold the touch pad in the corner. Let go and the lamp goes off.',
        check: (s) => ever(s, 'touchOn', 'touchOff'),
      },
    ],
    watch: alarmWatch('touchOn', 'touchOff', (s) => now(s, 'touched')),
    lesson: slide('Your skin is a wire', 'A touch sensor feels the tiny electric charge your body holds. Touch it and OUT goes HIGH. Phone screens work the same way!', 'analogDigital'),
  },
  {
    id: 'firealarm',
    title: 'Kitchen fire alarm',
    parts: ['arduino', 'flame', 'buzzer', 'led', 'resistor'],
    requireResistor: true,
    explore: ['Make the alarm beep on and off (wait 0.2 between).', 'Flash a red LED with the beeps.', 'Add a pump 💧 that sprays water when there is fire.'],
    steps: [
      {
        label: 'Power the flame sensor, DO → pin 2',
        hint: 'Add the flame sensor 🔥. Wire VCC → 5V, GND → GND, DO → pin 2.',
        check: (s) => now(s, 'powered:flame'),
      },
      {
        label: 'Wire a buzzer to pin 8',
        hint: 'Wire a buzzer: + → pin 8, − → GND.',
        check: (s) => now(s, 'buzzerWired'),
      },
      {
        label: 'Code: if pin 2 is HIGH → buzzer ON',
        hint: 'In 🧩 Code: if "pin 2 is HIGH" → turn pin 8 ON, else → turn pin 8 OFF.',
        check: (s) => now(s, 'code:if', 'code:c:high'),
      },
      {
        label: 'Fire: alarm! Fire out: quiet',
        hint: 'Press Start and tap the stove 🔥 to light a fire. Then put it out 💧.',
        check: (s) => ever(s, 'fireOn', 'fireOff'),
      },
    ],
    watch: alarmWatch('fireOn', 'fireOff', (s) => now(s, 'fire')),
    lesson: slide('Seeing fire', 'Flames give off invisible infrared light. The flame sensor has a dark "eye" that only sees infrared, so it spots a fire but not a lamp.', 'smartHome'),
  },
  {
    id: 'autowindow',
    title: 'Rain-proof window',
    parts: ['arduino', 'rain', 'servo'],
    requireResistor: false,
    explore: ['Close the window slowly (repeat, change the angle by 10).', 'Add a buzzer that beeps once when the rain starts.', 'Show "RAIN" on a screen.'],
    steps: [
      {
        label: 'Power the rain sensor, DO → pin 2',
        hint: 'Add the rain sensor 🌧️. Wire VCC → 5V, GND → GND, DO → pin 2.',
        check: (s) => now(s, 'powered:rain'),
      },
      {
        label: 'Power the servo, SIG → pin 9',
        hint: 'The servo 🦾 moves the window. Wire VCC → 5V, GND → GND, SIG → pin 9.',
        check: (s) => now(s, 'powered:servo'),
      },
      {
        label: 'Code: rain → servo 0°, dry → servo 90°',
        hint: 'In 🧩 Code: if "pin 2 is HIGH" → turn servo on pin 9 to 0° (shut), else → turn it to 90° (open).',
        check: (s) => now(s, 'code:if', 'code:servo', 'code:c:high'),
      },
      {
        label: 'Rain shuts the window, sun opens it',
        hint: 'Press Start, tap the cloud to make it rain, then stop the rain.',
        check: (s) => ever(s, 'rainShut', 'dryOpen'),
      },
    ],
    watch: {
      rainShut: (s) => now(s, 'codeRunning', 'raining') && servoBelow(s, 20),
      dryOpen: (s) => ever(s, 'rainShut') && now(s, 'codeRunning') && !now(s, 'raining') && servoAbove(s, 80),
    },
    lesson: slide('Water conducts', 'The rain sensor has zig-zag metal stripes. Raindrops join the stripes so a little current flows, and DO goes HIGH: "it is raining!"', 'servo'),
  },
  {
    id: 'dooralarm',
    title: 'Door alarm',
    parts: ['arduino', 'reed', 'buzzer', 'led', 'resistor'],
    requireResistor: true,
    explore: ['Turn on the porch light (LED) when the door opens.', 'Count how many times the door opened and print it.', 'Only beep for 2 seconds, then stop.'],
    steps: [
      {
        label: 'Power the magnet switch, OUT → pin 2',
        hint: 'Add the magnet switch 🧲. Wire VCC → 5V, GND → GND, OUT → pin 2.',
        check: (s) => now(s, 'powered:reed'),
      },
      {
        label: 'Wire a buzzer to pin 8',
        hint: 'Wire a buzzer: + → pin 8, − → GND.',
        check: (s) => now(s, 'buzzerWired'),
      },
      {
        label: 'Code: door open (HIGH) → buzzer ON',
        hint: 'In 🧩 Code: if "pin 2 is HIGH" → turn pin 8 ON, else → OFF.',
        check: (s) => now(s, 'code:if', 'code:c:high'),
      },
      {
        label: 'Open: alarm! Close: quiet',
        hint: 'Press Start, tap the door to open it, then close it again.',
        check: (s) => ever(s, 'doorOn', 'doorOff'),
      },
    ],
    watch: alarmWatch('doorOn', 'doorOff', (s) => now(s, 'doorOpen')),
    lesson: slide('A switch worked by a magnet', 'Inside the reed switch are two thin metal strips. A magnet on the door pulls them together. Open the door, the magnet moves away, and the module tells the board.', 'switchTap'),
  },
  {
    id: 'treasure',
    title: 'Treasure guard',
    parts: ['arduino', 'tilt', 'buzzer', 'led', 'resistor'],
    requireResistor: true,
    explore: ['Keep the alarm going even after the box is put back (use a variable).', 'Flash an LED like a police light.', 'Play a siren: tone 800, wait, tone 400, wait.'],
    steps: [
      {
        label: 'Power the tilt sensor, OUT → pin 2',
        hint: 'Add the tilt sensor ↗️ under the treasure box. Wire VCC → 5V, GND → GND, OUT → pin 2.',
        check: (s) => now(s, 'powered:tilt'),
      },
      {
        label: 'Add an alarm: buzzer (pin 8) or LED',
        hint: 'Wire a buzzer (+ → pin 8, − → GND) or an LED with a resistor.',
        check: (s) => now(s, 'buzzerWired') || now(s, 'ledWired'),
      },
      {
        label: 'Code: tilted (HIGH) → alarm ON',
        hint: 'In 🧩 Code: if "pin 2 is HIGH" → turn the alarm pin ON, else → OFF.',
        check: (s) => now(s, 'code:if', 'code:c:high'),
      },
      {
        label: 'Lift the box: alarm! Put it back: quiet',
        hint: 'Press Start, tap the treasure box to lift it, then put it back.',
        check: (s) => ever(s, 'thiefOn', 'thiefOff'),
      },
    ],
    watch: alarmWatch('thiefOn', 'thiefOff', (s) => now(s, 'tilted')),
    lesson: slide('A ball inside', 'A tilt sensor has a tiny metal ball inside. Level, the ball touches two contacts. Tip it and the ball rolls away: the board knows it moved.', 'switchTap'),
  },
  {
    id: 'dustbin',
    title: 'Smart dustbin',
    parts: ['arduino', 'irsensor', 'servo'],
    requireResistor: false,
    explore: ['Keep the lid open for 2 more seconds after the hand goes away.', 'Count the rubbish thrown in and print it.', 'Add a green LED that says "thank you".'],
    steps: [
      {
        label: 'Power the IR sensor, OUT → pin 2',
        hint: 'Add the IR obstacle sensor 🚧. Wire VCC → 5V, GND → GND, OUT → pin 2.',
        check: (s) => now(s, 'powered:irsensor'),
      },
      {
        label: 'Power the servo (the lid), SIG → pin 9',
        hint: 'Add the servo 🦾. Wire VCC → 5V, GND → GND, SIG → pin 9.',
        check: (s) => now(s, 'powered:servo'),
      },
      {
        label: 'Code: something close → lid 90°, else 0°',
        hint: 'In 🧩 Code: if "pin 2 is HIGH" → servo pin 9 to 90° (open), else → 0° (shut).',
        check: (s) => now(s, 'code:if', 'code:servo', 'code:c:high'),
      },
      {
        label: 'Bring rubbish: lid opens! Walk away: it shuts',
        hint: 'Press Start and tap the kid to bring rubbish to the bin. Then walk away.',
        check: (s) => ever(s, 'lidOpen', 'lidShut'),
      },
    ],
    watch: {
      lidOpen: (s) => now(s, 'codeRunning', 'obstacle') && servoAbove(s, 80),
      lidShut: (s) => ever(s, 'lidOpen') && now(s, 'codeRunning') && !now(s, 'obstacle') && servoBelow(s, 10),
    },
    lesson: slide('Invisible light bounces', 'One "eye" shines invisible infrared light, the other watches for it bouncing back. Something close reflects it, and OUT goes HIGH.', 'servo'),
  },
  {
    id: 'greenhouse',
    title: 'Greenhouse monitor',
    parts: ['arduino', 'dht', 'display', 'led', 'resistor'],
    requireResistor: true,
    explore: ['Add a fan (motor) that turns on when it is hotter than 30 °C.', 'Show "TOO DAMP" on line 2 when humidity is over 70%.', 'Print both numbers to the Serial Monitor.'],
    steps: [
      {
        label: 'Power the DHT11, DATA → pin 2',
        hint: 'Add the DHT11 💧. Wire VCC → 5V, GND → GND, DATA → pin 2.',
        check: (s) => now(s, 'powered:dht'),
      },
      {
        label: 'Power the screen: SDA → A4, SCL → A5',
        hint: 'Add the screen 📺. VCC → 5V, GND → GND, SDA → A4, SCL → A5.',
        check: (s) => now(s, 'powered:display'),
      },
      {
        label: 'Code: show humidity on the screen',
        hint: 'In 🧩 Code: "screen line 1 shows" Humidity with the value "💧 humidity % (DHT11)" on pin 2. Line 2: Temp with "🌡️ DHT temperature".',
        check: (s) => now(s, 'code:lcd', 'code:v:humidity') && now(s, 'screenText'),
      },
      {
        label: 'Code: humidity > 70 → warning LED ON',
        hint: 'Wire an LED to pin 13. In 🧩 Code: if humidity > 70 → pin 13 ON, else → OFF. Tap 🌫️ Mist, then Dry air.',
        check: (s) => ever(s, 'dampOn', 'dampOff', 'humidShown'),
      },
    ],
    watch: {
      humidShown: (s) => now(s, 'codeRunning', 'screenText') && s.facts.includes(`lcdNum:${factNum(s, 'humidityNow:')}`),
      ...alarmWatch('dampOn', 'dampOff', (s) => now(s, 'humid')),
    },
    lesson: slide('Two readings in one message', 'The DHT11 measures heat and how much water is in the air. It sends both as one quick digital message down the DATA wire.', 'lcd'),
  },
  {
    id: 'gasalarm',
    title: 'Gas leak alarm',
    parts: ['arduino', 'gas', 'buzzer', 'led', 'resistor'],
    requireResistor: true,
    explore: ['Print the gas level so you can see the number change.', 'Add a fan (motor) to blow the gas away.', 'Beep faster when there is more gas.'],
    steps: [
      {
        label: 'Power the gas sensor, AO → A0',
        hint: 'Add the gas sensor 💨. Wire VCC → 5V, GND → GND, AO → A0.',
        check: (s) => now(s, 'powered:gas'),
      },
      {
        label: 'Wire a buzzer to pin 8',
        hint: 'Wire a buzzer: + → pin 8, − → GND.',
        check: (s) => now(s, 'buzzerWired'),
      },
      {
        label: 'Code: if analog A0 > 500 → buzzer ON',
        hint: 'In 🧩 Code: if "analog pin" A0 > 500 → turn pin 8 ON, else → OFF.',
        check: (s) => now(s, 'code:if', 'code:v:analog'),
      },
      {
        label: 'Gas leak: alarm! Clean air: quiet',
        hint: 'Press Start, tap the gas cylinder for a leak, then close the gas.',
        check: (s) => ever(s, 'gasOn', 'gasOff'),
      },
    ],
    watch: {
      gasOn: (s) => now(s, 'codeRunning', 'gasHigh') && alarm(s),
      gasOff: (s) => ever(s, 'gasOn') && now(s, 'codeRunning', 'gasLow') && !alarm(s),
    },
    lesson: slide('A nose made of metal', 'Inside is a tiny heater and a special metal. Gas in the air changes how well the metal conducts, so the voltage on AO goes up.', 'sensorNumber'),
  },
  {
    id: 'camera',
    title: 'Joystick camera',
    parts: ['arduino', 'joystick', 'servo'],
    requireResistor: false,
    explore: ['Use VRY and a second servo to tilt the camera up and down.', 'Push the stick in to "take a photo" with a beep.', 'Make the camera move slower and smoother.'],
    steps: [
      {
        label: 'Power the joystick, VRX → A0',
        hint: 'Add the joystick 🕹️. Wire GND → GND, 5V → 5V, VRX → A0.',
        check: (s) => now(s, 'powered:joystick'),
      },
      {
        label: 'Power the servo, SIG → pin 9',
        hint: 'Add the servo 🦾 that turns the camera. VCC → 5V, GND → GND, SIG → pin 9.',
        check: (s) => now(s, 'powered:servo'),
      },
      {
        label: 'Code: servo angle = analog A0 ÷ 6',
        hint: 'In 🧩 Code: set "angle" to analog A0 ÷ 6, then turn servo pin 9 to "angle". (1023 ÷ 6 ≈ 170°)',
        check: (s) => now(s, 'code:servo', 'code:v:analog'),
      },
      {
        label: 'Steer the camera left and right',
        hint: 'Press Start and drag the joystick left, then right. Find the cat 🐱!',
        check: (s) => ever(s, 'camLeft', 'camRight'),
      },
    ],
    watch: {
      camLeft: (s) => now(s, 'codeRunning', 'joyLeft') && servoBelow(s, 50),
      camRight: (s) => now(s, 'codeRunning', 'joyRight') && servoAbove(s, 120),
    },
    lesson: slide('Two knobs in a stick', 'A joystick is two knobs (potentiometers) at right angles. Left-right turns one, up-down turns the other. In the middle each gives about half: 512.', 'potInside'),
  },
  {
    id: 'stepcounter',
    title: 'Step counter',
    parts: ['arduino', 'accel', 'display'],
    requireResistor: false,
    explore: ['Show "GOAL!" when you reach 20 steps.', 'Beep every 10 steps.', 'Count calories: steps ÷ 20.'],
    steps: [
      {
        label: 'Power the step counter: SDA → A4, SCL → A5',
        hint: 'Add the step counter 👟. VCC → 5V, GND → GND, SDA → A4, SCL → A5.',
        check: (s) => now(s, 'powered:accel'),
      },
      {
        label: 'Power the screen on the same SDA/SCL',
        hint: 'Add the screen 📺. VCC → 5V, GND → GND, SDA → A4, SCL → A5 too: both share the two data wires!',
        check: (s) => now(s, 'powered:display'),
      },
      {
        label: 'Code: screen shows "steps counted"',
        hint: 'In 🧩 Code: "screen line 1 shows" Steps with the value "👟 steps counted".',
        check: (s) => now(s, 'code:lcd', 'code:v:steps'),
      },
      {
        label: 'Walk 10 steps and see them on the screen',
        hint: 'Press Start and tap the runner. Watch the number go up!',
        check: (s) => ever(s, 'stepsShown'),
      },
    ],
    watch: {
      stepsShown: (s) => now(s, 'codeRunning', 'steps10') && s.facts.includes(`lcdNum:${factNum(s, 'stepsNow:')}`),
    },
    lesson: slide('Feeling every bump', 'The MPU6050 feels which way it is pushed. Every step gives a little bump, and the chip counts them, like a fitness watch.', 'lcd'),
  },
  {
    id: 'sorter',
    title: 'Factory sorter',
    parts: ['arduino', 'line', 'servo'],
    requireResistor: false,
    explore: ['Count black and white boxes in two variables.', 'Show the counts on a screen.', 'Beep when a black box goes past.'],
    steps: [
      {
        label: 'Power the line sensor, OUT → pin 2',
        hint: 'Add the line sensor ⚫. Wire VCC → 5V, GND → GND, OUT → pin 2.',
        check: (s) => now(s, 'powered:line'),
      },
      {
        label: 'Power the robot arm servo, SIG → pin 9',
        hint: 'Add the servo 🦾. VCC → 5V, GND → GND, SIG → pin 9.',
        check: (s) => now(s, 'powered:servo'),
      },
      {
        label: 'Code: black (HIGH) → arm 0°, white → 180°',
        hint: 'In 🧩 Code: if "pin 2 is HIGH" → servo pin 9 to 0°, else → 180°.',
        check: (s) => now(s, 'code:if', 'code:servo', 'code:c:high'),
      },
      {
        label: 'Sort a black box and a white box',
        hint: 'Press Start and tap the box to switch between black and white.',
        check: (s) => ever(s, 'blackDown', 'whiteUp'),
      },
    ],
    watch: {
      blackDown: (s) => now(s, 'codeRunning', 'onLine') && servoBelow(s, 20),
      whiteUp: (s) => now(s, 'codeRunning') && !now(s, 'onLine') && servoAbove(s, 160),
    },
    lesson: slide('Black eats light', 'The line sensor shines light down. White bounces it back, black swallows it. Robots use this to follow lines and sort things.', 'servo'),
  },
  {
    id: 'tvremote',
    title: 'TV remote lights',
    parts: ['arduino', 'irrecv', 'led', 'resistor'],
    requireResistor: true,
    explore: ['Button 3 makes the light blink.', 'Add a second LED for button 4 and 5.', 'Buttons 1 to 9 set the brightness (PWM)!'],
    steps: [
      {
        label: 'Power the IR receiver, OUT → pin 11',
        hint: 'Add the IR receiver 📺. Wire VCC → 5V, GND → GND, OUT → pin 11.',
        check: (s) => now(s, 'powered:irrecv'),
      },
      {
        label: 'Wire the LED to pin 13',
        hint: 'Add an LED with a resistor on pin 13.',
        check: (s) => now(s, 'ledWired'),
      },
      {
        label: 'Code: button 1 → ON, button 2 → OFF',
        hint: 'In 🧩 Code: if "📺 remote button" on pin 11 = 1 → pin 13 ON. Another if: remote button = 2 → pin 13 OFF. (No else: the light must stay as it is!)',
        check: (s) => now(s, 'code:if', 'code:v:irButton'),
      },
      {
        label: 'Press 1: light stays on. Press 2: off',
        hint: 'Press Start, then press 1 on the remote in the corner. Wait… is it still on? Now press 2.',
        check: (s) => ever(s, 'remoteStays', 'remoteOff'),
      },
    ],
    watch: {
      remoteOn: (s) => now(s, 'codeRunning', 'irButton:1', 'lit'),
      // still on after the button was let go: the code remembers
      remoteStays: (s) => ever(s, 'remoteOn') && now(s, 'codeRunning', 'lit') && !s.facts.some((x) => x.startsWith('irButton:')),
      remoteOff: (s) => ever(s, 'remoteStays') && now(s, 'codeRunning') && !now(s, 'lit'),
    },
    lesson: slide('Light you cannot see', 'A remote blinks an invisible infrared LED very fast. Each button has its own blinking pattern, like Morse code, and the receiver decodes it.', 'analogDigital'),
  },
  {
    id: 'doorlock',
    title: 'Keypad door lock',
    parts: ['arduino', 'keypad', 'servo', 'buzzer'],
    requireResistor: false,
    explore: ['Beep twice for a wrong code.', 'Pick your own secret code.', 'Lock again automatically after 5 seconds.'],
    steps: [
      {
        label: 'Power the keypad: SDA → A4, SCL → A5',
        hint: 'Add the keypad 🔢. VCC → 5V, GND → GND, SDA → A4, SCL → A5.',
        check: (s) => now(s, 'powered:keypad'),
      },
      {
        label: 'Power the lock servo, SIG → pin 9',
        hint: 'Add the servo 🦾 that pulls the bolt. VCC → 5V, GND → GND, SIG → pin 9.',
        check: (s) => now(s, 'powered:servo'),
      },
      {
        label: 'Code: keypad code = 1234 → servo 90°, else 0°',
        hint: 'In 🧩 Code: if "🔢 keypad code" = 1234 → servo pin 9 to 90° (open), else → 0° (locked).',
        check: (s) => now(s, 'code:if', 'code:servo', 'code:v:keypad'),
      },
      {
        label: 'A wrong code stays locked, 1234 opens',
        hint: 'Press Start. Type 1111 and ✓ (stays shut). Then type 1234 and ✓!',
        check: (s) => ever(s, 'wrongShut', 'unlocked', 'relocked'),
      },
    ],
    watch: {
      wrongShut: (s) => now(s, 'codeRunning') && !!keypadCode(s) && keypadCode(s) !== 'keypad:1234' && servoBelow(s, 10),
      unlocked: (s) => now(s, 'codeRunning', 'keypad:1234') && servoAbove(s, 80),
      relocked: (s) => ever(s, 'unlocked') && now(s, 'codeRunning') && !keypadCode(s) && servoBelow(s, 10),
    },
    lesson: slide('A secret number', 'The keypad sends the number you typed. The code compares it with the secret: only the right number moves the bolt. Safes and phones work like this.', 'blocks'),
  },
  {
    id: 'schoolgate',
    title: 'School gate card reader',
    parts: ['arduino', 'rfid', 'servo', 'display'],
    requireResistor: false,
    explore: ['Let Arjun (card 102) in too, with his own greeting.', 'Beep for the unknown card.', 'Count how many kids came to school today.'],
    steps: [
      {
        label: 'Power the card reader: SDA → A4, SCL → A5',
        hint: 'Add the card reader 💳. VCC → 5V, GND → GND, SDA → A4, SCL → A5.',
        check: (s) => now(s, 'powered:rfid'),
      },
      {
        label: 'Power the gate servo (pin 9) and the screen',
        hint: 'Servo 🦾: VCC → 5V, GND → GND, SIG → pin 9. Screen 📺: VCC, GND, SDA → A4, SCL → A5.',
        check: (s) => now(s, 'powered:servo', 'powered:display'),
      },
      {
        label: 'Code: card 101 → gate 90° + "Hello Riya"',
        hint: 'In 🧩 Code: if "💳 card number" = 101 → servo pin 9 to 90° and "screen line 1 shows" Hello Riya. Else → servo 0° and line 1 shows Show your card.',
        check: (s) => now(s, 'code:if', 'code:servo', 'code:v:card', 'code:lcd'),
      },
      {
        label: 'Riya gets in, the unknown card does not',
        hint: 'Press Start. Tap Riya\'s card in the corner, then the Unknown ❓ card.',
        check: (s) => ever(s, 'riyaIn', 'strangerOut'),
      },
    ],
    watch: {
      riyaIn: (s) => now(s, 'codeRunning', 'card:101', 'lcdWord:riya') && servoAbove(s, 80),
      strangerOut: (s) => now(s, 'codeRunning', 'card:999') && servoBelow(s, 10),
    },
    lesson: slide('Cards with a tiny radio', 'An RFID card has a coil and a chip but no battery. The reader sends radio waves that power the chip, and it answers with its number.', 'wifi'),
  },
]
