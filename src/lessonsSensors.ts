import { MAGNET_MOMENTS } from './lessonsMagnets'
import type { LessonData, QuizQuestion, Slide } from './missions'

// ======================================================================
// One short lesson for every sensor (and moving part), just before its first mission.
// Every lesson has the same shape, so kids know what comes:
//   1. what is it? (a real-life story)   2. how it works inside
//   3. 🎮 play with it (a little game)   4. the formula, kid-sized   + a short quiz
// The game for each one lives in sensorGames.ts (scene "game:<id>").
// ======================================================================

type Plan = {
  title: string
  story: [string, string] // slide title, text
  inside: string
  deeper?: string
  magnet?: Slide // 🧲 a Magnet moment, after "How it works inside"
  play: { text: string; prompt: string; hint: string; done: string }
  formula: { text: string; formula: string }
  quiz: QuizQuestion[]
}

function sensorLesson(id: string, p: Plan): LessonData {
  const scene = `game:${id}` as const
  return {
    title: p.title,
    slides: [
      { title: p.story[0], text: p.story[1], scene },
      { title: 'How it works inside', text: p.inside, scene, ...(p.deeper ? { deeper: p.deeper } : {}) },
      ...(p.magnet ? [p.magnet] : []),
      { title: '🎮 Play with it', text: p.play.text, scene, action: { prompt: p.play.prompt, hint: p.play.hint, done: p.play.done } },
      { title: 'The formula', text: p.formula.text, scene, formula: p.formula.formula },
    ],
    quiz: p.quiz,
  }
}

const q = (question: string, options: string[], answer: number, explain: string): QuizQuestion => ({ question, options, answer, explain })

// a yes-or-no sensor: almost the same lesson every time, so the kid sees the pattern
const yesNoQuiz = (thing: string, feels: string): QuizQuestion[] => [
  q(`The ${thing} feels ${feels}. What does digitalRead say?`, ['HIGH', 'LOW', 'A big number'], 0, `Feeling it = OUT goes to 5 V = HIGH.`),
  q(`Which board pin does the ${thing}’s OUT wire go to?`, ['A digital pin, like 7', 'GND', 'The battery'], 0, 'A yes-or-no answer is read on a digital pin with digitalRead.'),
]

export const SENSOR_LESSONS: Record<string, LessonData> = {
  // ---------------- Chapter 2 ----------------
  motor: sensorLesson('motor', {
    title: 'Motors: electricity that spins',
    story: ['Meet the motor', 'Fans, toy cars, drones and washing machines all have a motor inside. A motor turns electricity into spinning!'],
    inside: 'Inside the motor are magnets and a coil of wire. When current flows through the coil, it becomes a magnet too, and the magnets push it round and round.',
    deeper: 'Swapping the + and − wires makes the current flow the other way, so the coil’s magnet flips and the motor spins the other way.',
    play: {
      text: 'Push more volts in and watch the speed. Then swap the wires!',
      prompt: 'Make the motor spin forwards, then swap the wires to spin it backwards.',
      hint: 'Slide the battery push up, then tap "wires swapped".',
      done: 'More volts = faster. Swapped wires = the other way round!',
    },
    formula: { text: 'In our motor, every volt gives about 1000 turns each minute. Double the volts, double the speed.', formula: 'speed = volts × 1000 turns/min' },
    quiz: [
      q('What happens if you give the motor more volts?', ['It spins faster', 'It spins slower', 'Nothing changes'], 0, 'A stronger push of electricity makes a stronger magnet push, so it spins faster.'),
      q('How do you make a motor spin the other way?', ['Swap its two wires', 'Add a resistor', 'Use a bigger battery'], 0, 'Swapping the wires makes the current flow the other way round.'),
    ],
  }),

  // ---------------- Chapter 5 ----------------
  temp: sensorLesson('temp', {
    title: 'The temperature sensor',
    story: ['Feeling hot and cold', 'Air conditioners, fridges and ovens all need to know how hot it is. The TMP36 temperature sensor tells your board, as a voltage!'],
    inside: 'Inside the little black sensor is a tiny part whose voltage changes with heat. At 0 °C its OUT pin gives 0.5 V, and every extra degree adds 0.01 V (10 millivolts).',
    play: {
      text: 'Change the room temperature and watch the volts and the number the board reads.',
      prompt: 'Make the room very cold, then very hot.',
      hint: 'Drag the temperature slider all the way left, then all the way right.',
      done: 'Hotter = more volts = a bigger number!',
    },
    formula: { text: 'The board reads the volts on an analog pin. To turn volts back into degrees: take away 0.5, then times 100. At 0.75 V: (0.75 − 0.5) × 100 = 25 °C.', formula: '°C = (volts − 0.5) × 100' },
    quiz: [
      q('The room gets hotter. What happens to the sensor’s volts?', ['They go up', 'They go down', 'They stay the same'], 0, 'Every degree adds 0.01 V.'),
      q('The sensor gives 0.8 V. How hot is it?', ['30 °C', '80 °C', '8 °C'], 0, '(0.8 − 0.5) × 100 = 30 °C.'),
      q('To which pin of the Arduino does the OUT wire of the sensor go?', ['An analog pin like A0', 'GND', '5V'], 0, 'It gives any amount, so it needs an analog pin.'),
    ],
  }),
  distance: sensorLesson('distance', {
    title: 'The distance sensor',
    story: ['Seeing with sound, like a bat', 'Bats find their way in the dark by shouting and listening for the echo. Cars use the same trick to help drivers park!'],
    inside: 'The HC-SR04 has two round "eyes". One is a tiny speaker that clicks a sound too high for us to hear (TRIG). The other is a microphone that listens for the echo (ECHO). The board times how long the echo takes.',
    play: {
      text: 'Move your hand closer and further. Watch the echo time.',
      prompt: 'Put your hand very close, then very far away.',
      hint: 'Drag the hand distance slider to the left end, then the right end.',
      done: 'Closer = a quicker echo = a smaller number of centimetres!',
    },
    formula: { text: 'Sound is fast: it takes 58 microseconds to go 1 centimetre there AND back. So divide the echo time by 58 to get centimetres.', formula: 'cm = echo time (µs) ÷ 58' },
    quiz: [
      q('What does the distance sensor send out?', ['A sound we can’t hear', 'A light beam', 'A magnet'], 0, 'It clicks an ultrasound and listens for the echo, like a bat.'),
      q('The echo takes 580 µs. How far away is the hand?', ['10 cm', '58 cm', '580 cm'], 0, '580 ÷ 58 = 10 cm.'),
    ],
  }),
  pir: sensorLesson('pir', {
    title: 'The motion sensor',
    story: ['Is somebody walking past?', 'Lights that switch on when you walk in, and burglar alarms, use a PIR motion sensor. It notices warm bodies moving.'],
    inside: 'People are warm, so they glow with invisible infrared light. The white dome is a lens that looks in many directions. When the warm glow moves from one part to another, OUT goes HIGH.',
    play: {
      text: 'Make someone walk past and watch OUT.',
      prompt: 'Make someone walk past.',
      hint: 'Tap "Walk past".',
      done: 'Moving warm body = HIGH. Empty room = LOW.',
    },
    formula: { text: 'It is a yes-or-no sensor: only two answers. Read it on a digital pin.', formula: 'moving warm body → HIGH,  nothing → LOW' },
    quiz: yesNoQuiz('motion sensor', 'someone walking past'),
  }),
  servo: sensorLesson('servo', {
    title: 'The servo motor',
    story: ['A motor that points', 'A normal motor spins round and round. A servo turns to the exact angle you ask for, and stays there. Robot arms, steering and gates use servos.'],
    inside: 'Inside are a small motor, gears, and a knob that tells the servo where its arm is. It has 3 wires: VCC (5V), GND, and SIG, which comes from a board pin.',
    magnet: MAGNET_MOMENTS.servo,
    play: {
      text: 'Choose an angle and watch the arm and the signal.',
      prompt: 'Point the arm all the way one way, then the other.',
      hint: 'Drag the angle slider to 0°, then to 180°.',
      done: 'The servo can point anywhere from 0° to 180°.',
    },
    formula: { text: 'The board sends a short pulse 50 times a second. A 1 millisecond pulse means 0°, 2 milliseconds means 180°. In code you just write the angle!', formula: 'pulse = 1 ms + angle ÷ 180 ms' },
    quiz: [
      q('How far can our servo turn?', ['0° to 180°', 'Round and round forever', 'Only 10°'], 0, 'A half circle: 0° to 180°.'),
      q('Which wire tells the servo which angle?', ['SIG', 'GND', 'VCC'], 0, 'SIG (signal) goes to a board pin, like 9.'),
    ],
  }),
  rgb: sensorLesson('rgb', {
    title: 'The RGB LED',
    story: ['Three lights in one', 'An RGB LED hides a red, a green and a blue light in one little bulb. Mix them and you can make almost any colour, like a TV screen!'],
    inside: 'It has 4 legs: one for red, one for green, one for blue, and the longest for GND. Each colour gets its own board pin.',
    play: {
      text: 'Mix the three colours. What can you make?',
      prompt: 'Make 3 different colours, like red, yellow and white.',
      hint: 'Red + green = yellow. All three = white. Try the sliders!',
      done: 'Red + green = yellow, red + blue = purple, all three = white!',
    },
    formula: { text: 'analogWrite gives each colour 0 (off) to 255 (full). Light colours add up: red + green makes yellow!', formula: 'colour = red + green + blue (each 0 to 255)' },
    quiz: [
      q('Red light + green light makes…', ['Yellow', 'Blue', 'Black'], 0, 'Light adds up: red + green = yellow.'),
      q('How bright is analogWrite(pin, 255)?', ['Full brightness', 'Off', 'Half'], 0, '255 is the most: full on.'),
    ],
  }),
  display: sensorLesson('display', {
    title: 'The screen',
    story: ['Words from your board', 'Microwaves, washing machines and calculators show words and numbers on a little screen. Your board can too!'],
    inside: 'Our screen has 2 rows of 16 boxes. It talks with the board using I2C on just 2 wires: SDA carries the letters, SCL ticks like a clock. On an Uno: SDA → A4, SCL → A5, plus VCC and GND.',
    play: {
      text: 'Send some words to the screen.',
      prompt: 'Show 2 different messages on the screen.',
      hint: 'Tap one message, then another.',
      done: 'Every letter travels down the SDA wire, one tick of SCL at a time!',
    },
    formula: { text: 'The screen has 16 boxes on each of its 2 rows. A message longer than 16 letters won’t fit on one row.', formula: '16 × 2 = 32 boxes' },
    quiz: [
      q('Which 2 wires carry the screen’s messages?', ['SDA and SCL', 'VCC and GND', 'TRIG and ECHO'], 0, 'SDA = data, SCL = clock. That is I2C.'),
      q('How many letters fit on one row?', ['16', '32', '100'], 0, '16 boxes per row, 2 rows.'),
    ],
  }),
  sound: sensorLesson('sound', {
    title: 'The sound sensor',
    story: ['Ears for your board', 'Clap-on lights and noise meters use a sound sensor: a little microphone that tells the board how loud it is.'],
    inside: 'Sound is the air shaking. The microphone shakes too and turns it into a voltage: quiet gives a small voltage, a loud clap a big one.',
    play: {
      text: 'Make it quiet, then LOUD.',
      prompt: 'Go from quiet to a loud clap.',
      hint: 'Drag loudness to 0, then all the way up.',
      done: 'Louder = more volts = a bigger number!',
    },
    formula: { text: 'In our simulator the volts follow the loudness: half loud gives half of 5 V.', formula: 'OUT = 5 V × loudness' },
    quiz: [
      q('A loud clap gives…', ['A big number', 'A small number', 'Nothing'], 0, 'Loud = more volts = a bigger number.'),
      q('The sensor hears a sound of 40% loudness. How many volts does OUT give?', ['2 V', '4 V', '40 V'], 0, '5 V × 40% = 2 V.'),
    ],
  }),
  soil: sensorLesson('soil', {
    title: 'The soil sensor',
    story: ['Is my plant thirsty?', 'Farmers and gardeners use soil sensors so plants get water at the right time, even when nobody is home.'],
    inside: 'It has two metal prongs you push into the soil. Water lets electricity through, dry soil doesn’t. In our simulator, wetter soil gives more volts on OUT.',
    play: {
      text: 'Water the pot and watch the number.',
      prompt: 'Make the soil dry, then wet.',
      hint: 'Drag "water in the soil" to the left, then to the right.',
      done: 'Wet soil = a big number. Dry soil = a small one: time to water!',
    },
    formula: { text: 'The volts follow how wet the soil is. The board turns 0–5 V into 0–1023.', formula: 'OUT = 5 V × wetness' },
    quiz: [
      q('The soil is very dry. The number is…', ['Small', 'Big', 'Always 512'], 0, 'Dry soil lets little electricity through: a small number.'),
      q('Which pin does a soil sensor go to?', ['An analog pin like A0', 'A digital pin only', 'GND'], 0, 'It gives any amount, so it needs an analog pin.'),
    ],
  }),

  // ---------------- Chapter 6 ----------------
  touch: sensorLesson('touch', {
    title: 'The touch sensor',
    story: ['Just a touch', 'Phone screens and lift buttons can feel your finger without being pushed. The touch sensor works the same way.'],
    inside: 'Your body holds a little electric charge. When a finger comes near the metal pad, the sensor notices the change and sets OUT HIGH.',
    play: { text: 'Touch the pad and watch OUT.', prompt: 'Touch the pad.', hint: 'Tap "Touch the pad".', done: 'Touch = HIGH. No touch = LOW.' },
    formula: { text: 'A yes-or-no sensor: read it with digitalRead on a digital pin.', formula: 'finger → HIGH,  no finger → LOW' },
    quiz: yesNoQuiz('touch sensor', 'a finger'),
  }),
  flame: sensorLesson('flame', {
    title: 'The flame sensor',
    story: ['Fire! Fire!', 'Kitchens and factories use flame sensors to spot fire early and sound the alarm.'],
    inside: 'Flames give off invisible infrared light. The sensor’s dark "eye" sees it. A little knob on the module sets the limit: more flame light than the limit, and DO goes HIGH.',
    deeper: 'Some real flame modules work the other way round (LOW for fire). Always check with the Serial Monitor!',
    play: { text: 'Make the fire bigger and smaller.', prompt: 'Grow the flame until the sensor says HIGH.', hint: 'Drag "fire strength" past 30%.', done: 'Past the limit = HIGH: fire!' },
    formula: { text: 'DO is HIGH only when the flame light is bigger than the limit set by the little knob (30% here).', formula: 'flame > limit → HIGH' },
    quiz: [...yesNoQuiz('flame sensor', 'a big fire'), q('What does the little knob on the module set?', ['The limit for HIGH', 'The colour', 'The battery'], 0, 'Past the limit, DO goes HIGH.')],
  }),
  rain: sensorLesson('rain', {
    title: 'The rain sensor',
    story: ['Is it raining?', 'Some cars switch their wipers on by themselves, and smart windows close when it rains. They use a rain sensor.'],
    inside: 'The plate has metal lines that almost touch. A drop of water joins two lines, so a little electricity flows. Enough water, and DO goes HIGH.',
    play: { text: 'Let it rain on the plate.', prompt: 'Make it rain until the sensor says HIGH.', hint: 'Drag the rain slider past 20%.', done: 'Water joins the lines = HIGH: raining!' },
    formula: { text: 'More water joins more lines. Past the limit (20% here), DO goes HIGH.', formula: 'water > limit → HIGH' },
    quiz: yesNoQuiz('rain sensor', 'lots of rain'),
  }),
  reed: sensorLesson('reed', {
    title: 'The magnet switch',
    story: ['Who opened the door?', 'Door and window alarms use a magnet switch: one part on the door frame, a magnet on the door.'],
    inside: 'Inside a glass tube are two thin metal strips. A magnet pulls them together. When the door opens, the magnet moves away, the strips spring apart, and OUT goes HIGH.',
    magnet: MAGNET_MOMENTS.reed,
    play: { text: 'Open the door and watch OUT.', prompt: 'Open the door.', hint: 'Tap "Open the door".', done: 'Door open = magnet gone = HIGH.' },
    formula: { text: 'Another yes-or-no sensor, read with digitalRead.', formula: 'magnet away (door open) → HIGH' },
    quiz: yesNoQuiz('magnet switch', 'the door opening'),
  }),
  tilt: sensorLesson('tilt', {
    title: 'The tilt sensor',
    story: ['Don’t touch my treasure!', 'Game controllers and anti-theft boxes know when they are moved or tipped, using a tilt sensor.'],
    inside: 'A tiny metal ball sits inside a tube. Keep it still and the ball rests in one place. Tip it, and the ball rolls: OUT goes HIGH.',
    play: { text: 'Tip the box over.', prompt: 'Tip the sensor.', hint: 'Tap "Tip it over".', done: 'Tipped = the ball rolls = HIGH!' },
    formula: { text: 'Yes or no again: read with digitalRead.', formula: 'tipped → HIGH,  still → LOW' },
    quiz: yesNoQuiz('tilt sensor', 'being tipped over'),
  }),
  irsensor: sensorLesson('irsensor', {
    title: 'The IR obstacle sensor',
    story: ['Something in front of me!', 'Automatic taps, smart dustbins and robots that dodge walls use an IR obstacle sensor.'],
    inside: 'One LED shines invisible infrared light forwards. A second eye watches for it bouncing back. Something close in front bounces the light back, and OUT goes HIGH.',
    play: { text: 'Bring your hand closer.', prompt: 'Bring your hand close enough to make it HIGH.', hint: 'Drag the hand distance to 10 cm or less.', done: 'Close = light bounces back = HIGH.' },
    formula: { text: 'It only answers yes or no: is something closer than about 10 cm?', formula: 'closer than 10 cm → HIGH' },
    quiz: [...yesNoQuiz('IR obstacle sensor', 'a hand close in front'), q('What is different between the IR sensor and the distance sensor?', ['It only says yes or no', 'It uses sound', 'It gives centimetres'], 0, 'The IR sensor says yes/no; the HC-SR04 gives centimetres.')],
  }),
  gas: sensorLesson('gas', {
    title: 'The gas sensor',
    story: ['Smell danger', 'Kitchens use gas sensors to warn us about a gas leak or smoke before it is dangerous.'],
    inside: 'Inside is a tiny heater and a special material. Gas makes the material let more electricity through, so AO gives more volts. Clean air still gives a little.',
    play: { text: 'Let some gas into the air.', prompt: 'Go from clean air to lots of gas.', hint: 'Drag the gas slider from 0 all the way up.', done: 'More gas = more volts = a bigger number!' },
    formula: { text: 'Even clean air gives a little (0.08 of 5 V). More gas adds more.', formula: 'AO = 5 V × (0.08 + 0.85 × gas)' },
    quiz: [
      q('More gas in the air gives…', ['A bigger number', 'A smaller number', 'HIGH or LOW only'], 0, 'More gas lets more electricity through.'),
      q('Which pin does AO go to?', ['An analog pin like A0', 'GND', 'SDA'], 0, 'AO = analog out: any amount, so an analog pin.'),
    ],
  }),
  dht: sensorLesson('dht', {
    title: 'The DHT11 sensor',
    story: ['Hot and damp?', 'Weather stations and greenhouses measure humidity: how much water floats in the air.'],
    inside: 'The blue DHT11 has a temperature part and a humidity part. It does not give a voltage: it sends both numbers as a message down its DATA wire to a digital pin.',
    play: { text: 'Make the air dry, then damp.', prompt: 'Make the air very dry, then very damp.', hint: 'Drag "water in the air" to the left, then to the right.', done: 'It sends two numbers: temperature AND humidity.' },
    formula: { text: 'Humidity is a percent: 100% means the air can’t hold any more water (like fog).', formula: 'humidity % = water in air ÷ most it can hold × 100' },
    quiz: [
      q('What does humidity mean?', ['How much water is in the air', 'How hot it is', 'How bright it is'], 0, 'Humidity = water in the air.'),
      q('How does the DHT11 send its numbers?', ['As a message on DATA', 'As a voltage on A0', 'With a sound'], 0, 'It is a talking sensor: it sends a message.'),
    ],
  }),
  joystick: sensorLesson('joystick', {
    title: 'The joystick',
    story: ['Steer with your thumb', 'Game controllers, drones and cranes are steered with a joystick.'],
    inside: 'A joystick is two knobs (potentiometers) in one: one for left-right (VRX) and one for up-down (VRY). Push the stick in, and SW works like a button.',
    play: { text: 'Push the stick around.', prompt: 'Push the stick 3 different ways.', hint: 'Use both sliders: try left, right and up.', done: 'Each direction changes one of the two numbers!' },
    formula: { text: 'Each knob gives 0 to 1023. In the middle it gives about half: 512.', formula: 'left 0 … middle 512 … right 1023' },
    quiz: [
      q('The stick is in the middle. VRX reads about…', ['512', '0', '1023'], 0, 'The middle is half way: about 512.'),
      q('A joystick is like…', ['Two knobs in one', 'A buzzer', 'A battery'], 0, 'Two potentiometers: one for each direction.'),
    ],
  }),
  accel: sensorLesson('accel', {
    title: 'The step counter',
    story: ['Count every step', 'Smart watches and phones count your steps all day. They feel every bump as you walk.'],
    inside: 'The MPU6050 chip feels pushes and shakes in every direction (that is called acceleration). Each step makes a little bump. It talks on SDA and SCL, like the screen.',
    play: { text: 'Take some steps!', prompt: 'Take 5 steps.', hint: 'Tap "Take a step" 5 times.', done: 'Every bump = one step counted!' },
    formula: { text: 'Standing still you feel 1 g (Earth’s pull). A step adds a bump. Each bump bigger than 1.2 g counts as one step.', formula: 'bump > 1.2 g → steps + 1' },
    quiz: [
      q('What does the step counter feel?', ['Bumps and shakes', 'Heat', 'Light'], 0, 'It feels acceleration: every bump and shake.'),
      q('Which wires does it use to talk?', ['SDA and SCL', 'TRIG and ECHO', 'Only GND'], 0, 'Like the screen, it talks with I2C on SDA and SCL.'),
    ],
  }),
  line: sensorLesson('line', {
    title: 'The line sensor',
    story: ['Follow the black line', 'Factory robots follow black lines on the floor, and sorting machines spot dark things. They use a line sensor.'],
    inside: 'It looks down and shines invisible light. White bounces the light back; black swallows it. When no light comes back, it sees black and OUT goes HIGH.',
    play: { text: 'Move it over black, then white.', prompt: 'Move the sensor over black.', hint: 'Tap "Over black".', done: 'Black swallows light = HIGH.' },
    formula: { text: 'Yes or no again: read with digitalRead.', formula: 'black → HIGH,  white → LOW' },
    quiz: yesNoQuiz('line sensor', 'a black line'),
  }),
  irrecv: sensorLesson('irrecv', {
    title: 'The remote receiver',
    story: ['Hear the remote', 'A TV remote talks with invisible flashes of light. The IR receiver on your board can hear them!'],
    inside: 'Each button flashes its own pattern of invisible infrared light, very fast. The receiver turns the flashes into a code number your board can read.',
    play: { text: 'Press some remote buttons.', prompt: 'Press 3 different buttons.', hint: 'Tap 1, 2 and 3.', done: 'Every button has its own code number!' },
    formula: { text: 'No button pressed gives 0. Each button gives its own number.', formula: 'flash pattern → button number' },
    quiz: [
      q('How does a TV remote talk?', ['Invisible light flashes', 'Sound', 'A wire'], 0, 'Infrared light that our eyes can’t see.'),
      q('No button is pressed. The number is…', ['0', '1', '1023'], 0, '0 means nothing was pressed.'),
    ],
  }),
  keypad: sensorLesson('keypad', {
    title: 'The keypad',
    story: ['Type the secret code', 'Door locks, ATMs and phones have keypads for typing numbers.'],
    inside: 'Under the keys are wires in rows and columns, like a grid. Pressing a key joins one row to one column, so the keypad knows exactly which key it was.',
    play: { text: 'Press some keys and see which row and column join.', prompt: 'Press 3 different keys.', hint: 'Tap any 3 number keys.', done: 'Row + column = which key!' },
    formula: { text: 'On a 3-wide keypad: the row before, times 3, plus the column.', formula: 'key = (row − 1) × 3 + column' },
    quiz: [
      q('Pressing a key joins…', ['One row and one column', 'Two batteries', 'Nothing'], 0, 'That tells the keypad which key it was.'),
      q('Row 2, column 3 is key…', ['6', '5', '23'], 0, '(2 − 1) × 3 + 3 = 6.'),
    ],
  }),
  rfid: sensorLesson('rfid', {
    title: 'The card reader',
    story: ['Beep, you’re in!', 'School gates, buses and shops read cards without touching them. That is RFID.'],
    inside: 'The reader sends out radio waves. A card has a tiny chip and an antenna: the radio waves wake the chip up, and it answers with its own number. No battery needed in the card!',
    play: { text: 'Hold things near the reader.', prompt: 'Try a card, then the coin.', hint: 'Tap a card, then tap the coin.', done: 'Only cards with a chip answer with a number.' },
    formula: { text: 'A card answers with its number. Nothing (or a coin) gives 0.', formula: 'radio waves → chip answers → card number' },
    quiz: [
      q('Why does a coin give 0?', ['It has no chip', 'It is too heavy', 'It is round'], 0, 'Only a chip can answer the radio waves.'),
      q('Where does the card get its power?', ['From the reader’s radio waves', 'From a battery inside', 'From the sun'], 0, 'The radio waves wake the chip up.'),
    ],
  }),
}

// 🧰 the 8 new sensors (only with the owner's tick)
Object.assign(SENSOR_LESSONS, {
  pulse: sensorLesson('pulse', {
    title: 'The heartbeat sensor',
    story: ['Light can feel your heart', 'Smart watches count your heartbeat all day. They only shine a small light on your skin.'],
    inside: 'The light goes into your finger. Blood swallows a part of it. With every beat more blood comes, so the light that comes back changes a little. One change = one beat.',
    play: { text: 'Sleep, stand and run.', prompt: 'Let the person sleep, and then run.', hint: 'Slide it far to the left, then far to the right.', done: 'A running body needs more blood, so the heart beats faster.' },
    formula: { text: 'Nobody has to count for a whole minute. Count for 10 seconds and multiply by 6.', formula: 'beats a minute = beats in 10 s × 6' },
    quiz: [
      q('You count 12 beats in 10 seconds. How many are that in a minute?', ['72', '120', '12'], 0, '12 × 6 = 72. That is normal for a resting body.'),
      q('What does the sensor look at?', ['Light that comes back from your finger', 'The sound of your heart', 'How warm you are'], 0, 'More blood swallows more light.'),
    ],
  }),
  weight: sensorLesson('weight', {
    title: 'The weight sensor',
    story: ['Weigh it', 'The shop scale, the school-bag check at the airport and the lift in a tall house all feel weight.'],
    inside: 'Inside is a metal bar. A weight bends it, much less than you can see. A thin wire on the bar gets a little longer, and the board measures that.',
    play: { text: 'Put more fruit on the scale.', prompt: 'Put 2 kg on it, and then 5 kg.', hint: 'Slide to the middle, then to the end.', done: 'Twice the weight = twice the number.' },
    formula: { text: 'Our sensor carries 5 kg, and then it gives 1023.', formula: 'kg = number × 5 ÷ 1023' },
    quiz: [
      q('What happens inside when you put something on it?', ['A metal bar bends a tiny bit', 'A spring jumps out', 'A lamp gets brighter'], 0, 'The bend is tiny, but it can be measured.'),
      q('1 kg gives 205. What does 2 kg give?', ['About 410', 'About 205', 'About 1023'], 0, 'Twice the weight, twice the number.'),
    ],
  }),
  pressure: sensorLesson('pressure', {
    title: 'The air pressure sensor',
    story: ['Air is heavy', 'Above you there are many kilometres of air, and it presses on you. You do not notice it, because you are used to it.'],
    inside: 'A tiny box with a thin skin is inside. When the air presses more, the skin bends in. Up on a mountain there is less air above you, so the skin bends less.',
    play: { text: 'Climb from the sea to the top.', prompt: 'Go to the sea, and then up to 5000 metres.', hint: 'Slide to the left end, then to the right end.', done: 'Higher up = less air above you = less pressure.' },
    formula: { text: 'Near the ground you lose about 1 kPa for every 85 metres that you climb.', formula: 'height ≈ (101.3 − pressure) × 85' },
    quiz: [
      q('You climb a mountain. What does the air pressure do?', ['It gets smaller', 'It gets bigger', 'It stays the same'], 0, 'There is less air above you.'),
      q('How does a lift or a drone know its height?', ['It measures the air pressure', 'It counts the clouds', 'It listens'], 0, 'Less pressure means higher up.'),
    ],
  }),
  compass: sensorLesson('compass', {
    title: 'The compass sensor',
    story: ['Which way is north?', 'Your phone turns the map when you turn around. It has a compass inside.'],
    inside: 'The Earth is a giant, weak magnet. The sensor feels this magnetism from three sides and works out the angle to the north. A motor or a magnet close to it gives wrong numbers.',
    play: { text: 'Turn all the way around.', prompt: 'Look to the east, the south and the west.', hint: 'Slide to 90, 180 and 270.', done: 'Four directions, one number.' },
    formula: { text: 'A full circle has 360 degrees. North is 0.', formula: 'N 0°,  E 90°,  S 180°,  W 270°' },
    quiz: [
      q('The compass says 180. Where do you look?', ['To the south', 'To the north', 'To the east'], 0, 'Half a circle from the north is the south.'),
      q('What disturbs a compass sensor?', ['A magnet or a motor close to it', 'Darkness', 'Rain'], 0, 'They have their own magnetism.'),
    ],
  }),
  gps: sensorLesson('gps', {
    title: 'GPS: where am I?',
    story: ['Found by satellites', 'Maps, taxis and food delivery know where they are. Satellites far above the Earth help them.'],
    inside: 'Every satellite calls: I am here, and it is exactly this time. The receiver hears when the call arrives. The later it comes, the farther away the satellite is. With at least 4 satellites it knows its place.',
    play: { text: 'Go outside and let it hear more satellites.', prompt: 'Start with none, then find at least 4.', hint: 'Slide to the right.', done: 'With 4 satellites it knows the place.' },
    formula: { text: 'The signal is radio. It flies as fast as light: 300,000 km every second.', formula: 'distance = time × speed of light' },
    quiz: [
      q('How many satellites does a GPS need at least?', ['4', '1', '100'], 0, 'Three for the place, and one more for the exact time.'),
      q('Why does GPS work badly inside a house?', ['The roof and walls hold back the weak signals', 'It is too dark', 'The Wi-Fi is too strong'], 0, 'The signals come from very far away and are very weak.'),
    ],
  }),
  wheel: sensorLesson('wheel', {
    title: 'The wheel sensor',
    story: ['How fast does my cycle go?', 'A cycle computer, and the brakes of a car, want to know how fast a wheel turns.'],
    inside: 'A small magnet sits on the wheel. The sensor beside it feels the magnet each time it passes. So one turn gives one pulse.',
    play: { text: 'Turn the wheel.', prompt: 'Turn the wheel 5 times.', hint: 'Tap it 5 times.', done: '5 turns = 5 pulses. Now you know how far you rode!' },
    formula: { text: 'One turn of this wheel is 2 metres on the road.', formula: 'distance = turns × way around the wheel' },
    quiz: [
      q('The wheel is 2 metres around. You count 50 pulses. How far did you go?', ['100 metres', '52 metres', '25 metres'], 0, '50 × 2 = 100.'),
      q('What gives the pulse?', ['The magnet that passes the sensor', 'The rubber of the tyre', 'The wind'], 0, 'One magnet, one pulse for each turn.'),
    ],
  }),
  current: sensorLesson('current', {
    title: 'The current sensor',
    story: ['Feel electricity without touching it', 'The electricity meter of your house knows how much flows. Chargers and electric cars measure it too.'],
    inside: 'Electricity in a wire makes magnetism around the wire. A small sensor feels this magnetism. More current = more magnetism.',
    play: { text: 'Send more electricity through the wire.', prompt: 'Start with 0, then go up to 10 amperes.', hint: 'Slide to both ends.', done: 'More current moves the number away from the middle.' },
    formula: { text: 'Without current it rests in the middle, at 512. So it can show both directions.', formula: 'amperes = (number − 512) ÷ 20.5' },
    quiz: [
      q('No current flows. What does analogRead give?', ['About 512', '0', '1023'], 0, 'It rests in the middle.'),
      q('What does the sensor really feel?', ['The magnetism around the wire', 'The heat of the wire', 'The colour of the wire'], 0, 'Current makes magnetism.'),
    ],
  }),
  flow: sensorLesson('flow', {
    title: 'The water flow sensor',
    story: ['Count the water', 'The water meter of a house and the petrol pump count litres with a little wheel.'],
    inside: 'The water turns a small wheel inside the pipe. A magnet on the wheel makes pulses. Fast water = many short pulses.',
    play: { text: 'Open the tap slowly.', prompt: 'Let a little water run, and then much water.', hint: 'Slide to both ends.', done: 'More water = shorter pulses.' },
    formula: { text: 'pulseIn measures how long one pulse is, in millionths of a second.', formula: 'litres a minute = 66667 ÷ pulse' },
    quiz: [
      q('The pulses get shorter. What does the water do?', ['It flows faster', 'It flows slower', 'It gets warmer'], 0, 'The little wheel turns faster.'),
      q('What does pulseIn give when no water flows?', ['0', '66667', 'The last number again'], 0, 'No wheel turns, so no pulse comes.'),
    ],
  }),
})

// which lesson goes before which mission (its first mission with that part)
export const SENSOR_LESSON_BEFORE: [lesson: string, mission: string][] = [
  ['motor', 'fan'],
  ['temp', 'hotalarm'],
  ['distance', 'parking'],
  ['pir', 'burglar'],
  ['servo', 'wave'],
  ['rgb', 'moodlamp'],
  ['display', 'message'],
  ['sound', 'clap'],
  ['soil', 'plant'],
  ['touch', 'touchlamp'],
  ['flame', 'firealarm'],
  ['rain', 'autowindow'],
  ['reed', 'dooralarm'],
  ['tilt', 'treasure'],
  ['irsensor', 'dustbin'],
  ['gas', 'gasalarm'],
  ['dht', 'greenhouse'],
  ['joystick', 'camera'],
  ['accel', 'stepcounter'],
  ['line', 'sorter'],
  ['irrecv', 'tvremote'],
  ['keypad', 'doorlock'],
  ['rfid', 'schoolgate'],
  ['pulse', 'new-pulse'],
  ['weight', 'new-weight'],
  ['pressure', 'new-pressure'],
  ['compass', 'new-compass'],
  ['gps', 'new-gps'],
  ['wheel', 'new-wheel'],
  ['current', 'new-current'],
  ['flow', 'new-flow'],
]
