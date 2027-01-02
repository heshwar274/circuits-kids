import { heartWave } from './moreSensors'

// ======================================================================
// The "Sensors in real life" modules: 16 more sensors, all described in one place.
// store.ts builds the part list from this, sim.ts asks it what voltage each sensor
// puts out, and the playground uses the names, help and readings.
// ======================================================================

export const NEW_SENSORS = [
  'touch',
  'flame',
  'rain',
  'reed',
  'tilt',
  'irsensor',
  'line',
  'gas',
  'joystick',
  'dht',
  'accel',
  'irrecv',
  'keypad',
  'rfid',
  'probes',
  'hall',
  // 🧰 2027: only on the shelf where the owner ticked “8 new sensors” (moreSensors.ts)
  'pulse',
  'weight',
  'pressure',
  'compass',
  'gps',
  'wheel',
  'current',
  'flow',
] as const
export type NewSensor = (typeof NEW_SENSORS)[number]
export const isNewSensor = (t: string): t is NewSensor => (NEW_SENSORS as readonly string[]).includes(t)

// What the world around these sensors is like. Kids change it with the world and the tools corner.
export type SensorRoom = {
  touch: boolean // a finger on the touch pad
  flame: number // 0 no fire … 1 big fire
  rain: number // 0 dry … 1 pouring
  doorOpen: boolean // the door (with its magnet) is open
  tilted: boolean // the box is lifted / tipped
  obstacle: boolean // something is right in front of the IR sensor
  onLine: boolean // the line sensor sees something black
  gas: number // 0 clean air … 1 lots of gas
  humidity: number // % (the DHT11 also reads the room's temperature)
  joyX: number // −1 left … 1 right
  joyY: number // −1 down … 1 up
  joyPress: boolean // the joystick is pushed in (its button)
  walking: boolean // the runner wearing the step counter is walking
  steps: number // steps counted so far
  irButton: number // the remote's button being pressed right now (1 … 9), 0 = none
  keypadCode: number // the code typed on the keypad and sent with ✓ (shown for 3 seconds), 0 = none
  keypadTyping: string // keys typed so far, before ✓
  card: number // the card held on the reader, 0 = none
  material: number // what lies between the two test probes (its place in MATERIALS), 0 = nothing
  magnet: number // 0 no magnet near … 1 a magnet right at the magnet sensor
  heart: number // beats a minute of the finger on the heartbeat sensor, 0 = no finger
  kilos: number // kg on the weight sensor (it carries 5 kg)
  kpa: number // the pressure of the air, 101.3 at the sea
  heading: number // degrees: 0 north, 90 east, 180 south, 270 west
  gpsFix: boolean // the GPS hears enough satellites
  gpsLat: number
  gpsLng: number
  gpsSpeed: number // km/h
  spin: number // turns a second of the wheel with the magnet
  amps: number // the electric current through the current sensor
  flow: number // litres a minute through the water pipe
  clock: number // −1 = the real seconds; a mission's own world gives its own time (for the wheel: all its turns until now)
  netMinutes: number // the internet's clock, minutes since midnight. −1 = the real time
  cities: Record<string, [temp: number, rain: number]> // the weather service: °C and the chance of rain in %
  friendNumber: number // the last number the other ESP32 sent
  friendSignal: number // how strongly it is heard, like the Wi-Fi: nearer to 0 is stronger
}
export const DEFAULT_SENSOR_ROOM: SensorRoom = {
  touch: false,
  flame: 0,
  rain: 0,
  doorOpen: false,
  tilted: false,
  obstacle: false,
  onLine: false,
  gas: 0,
  humidity: 50,
  joyX: 0,
  joyY: 0,
  joyPress: false,
  walking: false,
  steps: 0,
  irButton: 0,
  keypadCode: 0,
  keypadTyping: '',
  card: 0,
  material: 0,
  magnet: 0,
  heart: 0,
  kilos: 0,
  kpa: 101.3,
  heading: 0,
  gpsFix: true,
  gpsLat: 17.385,
  gpsLng: 78.4867,
  gpsSpeed: 0,
  spin: 0,
  amps: 0,
  flow: 0,
  clock: -1,
  netMinutes: -1,
  cities: { Delhi: [31, 10], Mumbai: [29, 80], Hyderabad: [30, 20], Chennai: [32, 40], Kolkata: [30, 60], Leh: [4, 5] },
  friendNumber: 0,
  friendSignal: -100,
}

// The cards that come with the reader: their number and who they belong to.
export const CARDS = [
  { id: 101, name: 'Riya', emoji: '👧', color: '#f472b6' },
  { id: 102, name: 'Arjun', emoji: '👦', color: '#60a5fa' },
  { id: 999, name: 'Unknown', emoji: '❓', color: '#94a3b8' },
]

// what the test probes can touch. level: how well it carries electricity here (0 not at all … 1 like metal)
export const MATERIALS = [
  { name: 'Nothing', emoji: '✋', level: 0 },
  { name: 'Iron key', emoji: '🔑', level: 1 },
  { name: 'Steel spoon', emoji: '🥄', level: 1 },
  { name: 'Copper coin', emoji: '🟤', level: 1 },
  { name: 'Pencil lead', emoji: '✏️', level: 0.7 },
  { name: 'Wood', emoji: '🌳', level: 0 },
  { name: 'Plastic ruler', emoji: '📏', level: 0 },
  { name: 'Rubber balloon', emoji: '🎈', level: 0 },
  { name: 'Pure water', emoji: '💧', level: 0.02 },
  { name: 'Tap water', emoji: '🚰', level: 0.15 },
  { name: 'Salt water', emoji: '🌊', level: 0.55 },
  { name: 'Sugar in pure water', emoji: '🍬', level: 0.02 },
  { name: 'Lemon juice', emoji: '🍋', level: 0.4 },
  // closed boxes with two metal dots: what is inside? (a gap, a wire, a resistor)
  { name: 'Box A', emoji: '📦', level: 0 },
  { name: 'Box B', emoji: '📦', level: 1 },
  { name: 'Box C', emoji: '📦', level: 0.5 },
]

// how much of a lamp's light reaches the sensor: twice as far away = a quarter of the light
export const lampLight = (cm: number) => Math.min(1, (20 / Math.max(1, cm)) ** 2)

type Pin = { name: string; dx: number; dy: number; label: string }
const three = (out = 'OUT'): Pin[] => [
  { name: 'vcc', dx: 25, dy: 84, label: 'VCC' },
  { name: 'gnd', dx: 55, dy: 84, label: 'GND' },
  { name: 'out', dx: 85, dy: 84, label: out },
]
const i2c: Pin[] = [
  { name: 'vcc', dx: 25, dy: 84, label: 'VCC' },
  { name: 'gnd', dx: 55, dy: 84, label: 'GND' },
  { name: 'sda', dx: 85, dy: 84, label: 'SDA' },
  { name: 'scl', dx: 115, dy: 84, label: 'SCL' },
]

export type SensorInfo = {
  name: string // on the shelf
  short: string // in sentences: "the flame sensor"
  emoji: string
  shelf: string // tailwind colours of its shelf button
  pins: Pin[]
  w: number
  h: number
  help: string // the inspector's text ({power} = the board's power pin)
  // how it shows what it feels: words, and 0 … 1 for its animation
  reading: (r: SensorRoom & { temp: number }) => string
  level: (r: SensorRoom) => number
}

export const SENSOR_INFO: Record<NewSensor, SensorInfo> = {
  touch: {
    name: 'Touch sensor', short: 'touch sensor', emoji: '👆', shelf: 'bg-pink-200 hover:bg-pink-100', pins: three(), w: 110, h: 90,
    help: 'VCC to {power}, GND to GND, OUT to a digital pin. OUT goes HIGH while a finger touches the pad. Read it with "pin is HIGH".',
    reading: (r) => (r.touch ? 'touched!' : 'no touch'), level: (r) => (r.touch ? 1 : 0),
  },
  flame: {
    name: 'Flame sensor', short: 'flame sensor', emoji: '🔥', shelf: 'bg-orange-200 hover:bg-orange-100', pins: three('DO'), w: 110, h: 90,
    help: 'VCC to {power}, GND to GND, DO to a digital pin. It sees the infrared light of a flame: DO goes HIGH when there is fire. (Some real modules work the other way round: LOW for fire.)',
    reading: (r) => (r.flame > 0.3 ? 'FIRE!' : 'no fire'), level: (r) => r.flame,
  },
  rain: {
    name: 'Rain sensor', short: 'rain sensor', emoji: '🌧️', shelf: 'bg-sky-200 hover:bg-sky-100', pins: three('DO'), w: 110, h: 90,
    help: 'VCC to {power}, GND to GND, DO to a digital pin. Rain drops join the metal lines on the plate: DO goes HIGH when it rains.',
    reading: (r) => (r.rain > 0.2 ? 'raining!' : 'dry'), level: (r) => r.rain,
  },
  reed: {
    name: 'Magnet switch', short: 'magnet (reed) switch', emoji: '🧲', shelf: 'bg-red-200 hover:bg-red-100', pins: three(), w: 110, h: 90,
    help: 'VCC to {power}, GND to GND, OUT to a digital pin. A magnet on the door keeps it closed. When the door opens, the magnet moves away and OUT goes HIGH.',
    reading: (r) => (r.doorOpen ? 'door OPEN' : 'door shut'), level: (r) => (r.doorOpen ? 1 : 0),
  },
  tilt: {
    name: 'Tilt sensor', short: 'tilt sensor', emoji: '↗️', shelf: 'bg-amber-200 hover:bg-amber-100', pins: three(), w: 110, h: 90,
    help: 'VCC to {power}, GND to GND, OUT to a digital pin. A tiny metal ball rolls inside: when the sensor is tipped or lifted, OUT goes HIGH.',
    reading: (r) => (r.tilted ? 'tipped!' : 'still'), level: (r) => (r.tilted ? 1 : 0),
  },
  irsensor: {
    name: 'IR obstacle', short: 'IR obstacle sensor', emoji: '🚧', shelf: 'bg-teal-200 hover:bg-teal-100', pins: three(), w: 110, h: 90,
    help: 'VCC to {power}, GND to GND, OUT to a digital pin. It shines invisible light and sees it bounce back: OUT goes HIGH when something is close in front of it.',
    reading: (r) => (r.obstacle ? 'something close!' : 'clear'), level: (r) => (r.obstacle ? 1 : 0),
  },
  line: {
    name: 'Line sensor', short: 'line sensor', emoji: '⚫', shelf: 'bg-zinc-300 hover:bg-zinc-200', pins: three(), w: 110, h: 90,
    help: 'VCC to {power}, GND to GND, OUT to a digital pin. It looks down: black hardly reflects light, so OUT goes HIGH when it sees black.',
    reading: (r) => (r.onLine ? 'black' : 'white'), level: (r) => (r.onLine ? 1 : 0),
  },
  gas: {
    name: 'Gas sensor', short: 'gas sensor', emoji: '💨', shelf: 'bg-stone-300 hover:bg-stone-200', pins: three('AO'), w: 110, h: 90,
    help: 'VCC to {power}, GND to GND, AO to an analog pin. Clean air gives a small number, gas or smoke a big one. Read it with "read analog pin".',
    reading: (r) => (r.gas > 0.5 ? 'GAS!' : r.gas > 0.2 ? 'a little gas' : 'clean air'), level: (r) => r.gas,
  },
  joystick: {
    name: 'Joystick', short: 'joystick', emoji: '🕹️', shelf: 'bg-violet-200 hover:bg-violet-100',
    pins: [
      { name: 'gnd', dx: 15, dy: 84, label: 'GND' },
      { name: 'vcc', dx: 40, dy: 84, label: '5V' },
      { name: 'vrx', dx: 65, dy: 84, label: 'VRX' },
      { name: 'vry', dx: 90, dy: 84, label: 'VRY' },
      { name: 'sw', dx: 115, dy: 84, label: 'SW' },
    ],
    w: 130, h: 90,
    help: 'GND to GND, 5V to {power}, VRX and VRY to two analog pins (left/right and up/down: middle is about half), SW to a digital pin (pushing the stick in = "button pressed").',
    reading: (r) => (r.joyX < -0.3 ? '◀ left' : r.joyX > 0.3 ? 'right ▶' : r.joyY > 0.3 ? '▲ up' : r.joyY < -0.3 ? '▼ down' : 'middle'), level: (r) => Math.max(Math.abs(r.joyX), Math.abs(r.joyY)),
  },
  dht: {
    name: 'DHT11', short: 'DHT11 temperature + humidity sensor', emoji: '💧', shelf: 'bg-cyan-200 hover:bg-cyan-100', pins: three('DATA'), w: 110, h: 90,
    help: 'VCC to {power}, GND to GND, DATA to a digital pin. It measures temperature AND humidity (how much water is in the air). Use the "humidity %" and "DHT temperature" blocks with the DATA pin.',
    reading: (r) => `${Math.round(r.temp)}°C ${Math.round(r.humidity)}%`, level: (r) => r.humidity / 100,
  },
  accel: {
    name: 'Step counter', short: 'MPU6050 motion sensor', emoji: '👟', shelf: 'bg-emerald-200 hover:bg-emerald-100', pins: i2c, w: 140, h: 90,
    help: 'VCC to {power}, GND to GND, SDA and SCL to the board\'s SDA/SCL pins (A4/A5 on Arduino). It feels every bump and shake, so it can count steps: use the "steps counted" block.',
    reading: (r) => `${r.steps} steps`, level: (r) => (r.walking ? 1 : 0),
  },
  irrecv: {
    name: 'IR receiver', short: 'IR remote receiver', emoji: '📺', shelf: 'bg-slate-300 hover:bg-slate-200', pins: three(), w: 110, h: 90,
    help: 'VCC to {power}, GND to GND, OUT to a digital pin. It hears the invisible flashes from a TV remote. Use the "remote button" block with the OUT pin: it gives the number you press (0 = none).',
    reading: (r) => (r.irButton ? `button ${r.irButton}` : 'waiting'), level: (r) => (r.irButton ? 1 : 0),
  },
  keypad: {
    name: 'Keypad', short: 'keypad', emoji: '🔢', shelf: 'bg-indigo-200 hover:bg-indigo-100', pins: i2c, w: 140, h: 90,
    help: 'VCC to {power}, GND to GND, SDA and SCL to the board\'s SDA/SCL pins. Type a code and press ✓: the "keypad code" block gives that number for 3 seconds (0 = none).',
    reading: (r) => (r.keypadCode ? `code ${r.keypadCode}` : r.keypadTyping ? r.keypadTyping.replace(/./g, '•') : 'ready'), level: (r) => (r.keypadCode ? 1 : 0),
  },
  rfid: {
    name: 'Card reader', short: 'RFID card reader', emoji: '💳', shelf: 'bg-fuchsia-200 hover:bg-fuchsia-100', pins: i2c, w: 140, h: 90,
    help: 'VCC to {power}, GND to GND, SDA and SCL to the board\'s SDA/SCL pins. Hold a card near it: the "card number" block gives the card\'s number (0 = no card).',
    reading: (r) => (r.card ? `card ${r.card}` : 'no card'), level: (r) => (r.card ? 1 : 0),
  },
  probes: {
    name: 'Test probes', short: 'test probes', emoji: '🔬', shelf: 'bg-yellow-200 hover:bg-yellow-100', pins: three('AO'), w: 110, h: 90,
    help: 'VCC to {power}, GND to GND, AO to an analog pin. Touch something with the two metal tips: the more electricity it lets through, the bigger the number. Metals give a big number, plastic gives 0.',
    reading: (r) => (r.material ? MATERIALS[r.material].name : 'nothing'), level: (r) => MATERIALS[r.material]?.level ?? 0,
  },
  hall: {
    name: 'Magnet sensor', short: 'magnet (Hall) sensor', emoji: '🧭', shelf: 'bg-red-200 hover:bg-red-100', pins: three('AO'), w: 110, h: 90,
    help: 'VCC to {power}, GND to GND, AO to an analog pin. It feels a magnet without touching it: no magnet gives a small number, a near magnet a big one. (Many real ones rest in the middle and go up for one pole and down for the other.)',
    reading: (r) => (r.magnet > 0.6 ? 'strong!' : r.magnet > 0.1 ? 'weak' : 'no magnet'), level: (r) => r.magnet,
  },
  pulse: {
    name: 'Heartbeat', short: 'heartbeat sensor', emoji: '❤️', shelf: 'bg-rose-200 hover:bg-rose-100', pins: three('AO'), w: 110, h: 90,
    help: 'VCC to {power}, GND to GND, AO to an analog pin. It shines light into your finger. With every beat more blood comes, and the number jumps up. Count the jumps. (It is for learning, not for a doctor.)',
    reading: (r) => (r.heart ? `${Math.round(r.heart)} beats/min` : 'no finger'), level: (r) => (r.heart ? 1 : 0),
  },
  weight: {
    name: 'Weight sensor', short: 'weight sensor', emoji: '⚖️', shelf: 'bg-blue-200 hover:bg-blue-100', pins: three('AO'), w: 110, h: 90,
    help: 'VCC to {power}, GND to GND, AO to an analog pin. A metal bar bends a tiny bit under the weight: 0 kg gives 0, 5 kg gives the biggest number. (Many real scales use an HX711 board between the bar and the Arduino.)',
    reading: (r) => `${r.kilos.toFixed(1)} kg`, level: (r) => r.kilos / 5,
  },
  pressure: {
    name: 'Air pressure', short: 'air pressure sensor', emoji: '🏔️', shelf: 'bg-sky-200 hover:bg-sky-100', pins: three('AO'), w: 110, h: 90,
    help: 'VCC to {power}, GND to GND, AO to an analog pin. It feels how strongly the air presses. Higher up there is less air above you, so the number gets smaller. That tells your height!',
    reading: (r) => `${r.kpa.toFixed(1)} kPa`, level: (r) => Math.max(0, Math.min(1, (r.kpa - 30) / 80)),
  },
  compass: {
    name: 'Compass', short: 'compass sensor', emoji: '🧭', shelf: 'bg-teal-200 hover:bg-teal-100', pins: i2c, w: 140, h: 90,
    help: 'VCC to {power}, GND to GND, SDA and SCL to the board\'s SDA/SCL pins (A4/A5 on Arduino). It feels the magnetism of the Earth and gives an angle: 0 north, 90 east, 180 south, 270 west. Keep motors and magnets away from it!',
    reading: (r) => `${Math.round(r.heading)}°`, level: () => 1,
  },
  gps: {
    name: 'GPS', short: 'GPS receiver', emoji: '🛰️', shelf: 'bg-indigo-200 hover:bg-indigo-100', pins: three('TX'), w: 110, h: 90,
    help: 'VCC to {power}, GND to GND, TX to a digital pin. It listens to satellites and works out where you are. It needs to see the sky: inside a house it often finds nothing.',
    reading: (r) => (r.gpsFix ? `${r.gpsLat.toFixed(3)}, ${r.gpsLng.toFixed(3)}` : 'no satellites'), level: (r) => (r.gpsFix ? 1 : 0),
  },
  wheel: {
    name: 'Wheel sensor', short: 'wheel sensor', emoji: '🚲', shelf: 'bg-stone-300 hover:bg-stone-200', pins: three(), w: 110, h: 90,
    help: 'VCC to {power}, GND to GND, OUT to a digital pin. A small magnet sits on the wheel. Each time it passes, OUT goes HIGH for a moment: one pulse = one turn.',
    reading: (r) => (r.spin > 0 ? `${r.spin.toFixed(1)} turns/s` : 'stands still'), level: (r) => Math.min(1, r.spin / 3),
  },
  current: {
    name: 'Current sensor', short: 'current sensor', emoji: '⚡', shelf: 'bg-yellow-200 hover:bg-yellow-100', pins: three(), w: 110, h: 90,
    help: 'VCC to {power}, GND to GND, OUT to an analog pin. It feels the magnetism around a wire, so it knows how much electricity flows. No current gives the middle, about 512. Each ampere adds about 20. Never open a real mains cable for it!',
    reading: (r) => `${r.amps.toFixed(1)} A`, level: (r) => Math.min(1, Math.abs(r.amps) / 10),
  },
  flow: {
    name: 'Water flow', short: 'water flow sensor', emoji: '🚰', shelf: 'bg-cyan-200 hover:bg-cyan-100', pins: three(), w: 110, h: 90,
    help: 'VCC to {power}, GND to GND, OUT to a digital pin. Water turns a little wheel inside the pipe, and OUT goes HIGH and LOW as it turns. Measure one pulse with pulseIn: short pulses = much water.',
    reading: (r) => (r.flow > 0.05 ? `${r.flow.toFixed(1)} L/min` : 'no water'), level: (r) => Math.min(1, r.flow / 15),
  },
}

const seconds = (r: SensorRoom) => (r.clock >= 0 ? r.clock : performance.now() / 1000)

// the voltage on each output pin, for a given supply voltage (pins not listed are not driven)
export function sensorOutputs(type: NewSensor, supply: number, r: SensorRoom): [string, number][] {
  const hi = (on: boolean): [string, number][] => [['out', on ? supply : 0]]
  switch (type) {
    case 'touch':
      return hi(r.touch)
    case 'flame':
      return hi(r.flame > 0.3)
    case 'rain':
      return hi(r.rain > 0.2)
    case 'reed':
      return hi(r.doorOpen)
    case 'tilt':
      return hi(r.tilted)
    case 'irsensor':
      return hi(r.obstacle)
    case 'line':
      return hi(r.onLine)
    case 'gas':
      return [['out', supply * (0.08 + 0.85 * r.gas)]]
    case 'probes':
      return [['out', supply * (MATERIALS[r.material]?.level ?? 0)]]
    case 'hall':
      return [['out', supply * (0.02 + 0.95 * r.magnet)]]
    case 'pulse':
      return [['out', supply * heartWave(r.heart, seconds(r))]]
    case 'weight':
      return [['out', (supply * Math.max(0, Math.min(5, r.kilos))) / 5]]
    case 'pressure':
      return [['out', supply * Math.max(0, Math.min(1, 0.009 * r.kpa - 0.095))]] // (like the real MPX4115)
    case 'wheel':
      return hi((((seconds(r) * (r.clock < 0 ? r.spin : 1)) % 1) + 1) % 1 > 0.6 && (r.spin > 0 || r.clock >= 0))
    case 'current':
      return [['out', supply * Math.max(0, Math.min(1, 0.5 + r.amps / 50))]] // (like the real ACS712, 20 A: half without current, 0.1 V for each ampere)
    case 'flow':
      return hi(r.flow > 0.05 && (seconds(r) * 3) % 1 > 0.5) // (really much faster: pulseIn asks moreSensors.ts)
    case 'joystick':
      return [
        ['vrx', supply * (0.5 + 0.5 * r.joyX)],
        ['vry', supply * (0.5 + 0.5 * r.joyY)],
        ['sw', r.joyPress ? 0 : supply],
      ]
    default:
      return [] // the DHT11, IR receiver, keypad, card reader and step counter talk in digital messages (read with their own blocks)
  }
}

// these talk through the board's SDA/SCL pins
export const I2C_SENSORS: NewSensor[] = ['accel', 'keypad', 'rfid', 'compass']
// inputs that are "almost disconnected" (like a module's IN pin)
export const SENSOR_INPUTS: Partial<Record<NewSensor, string[]>> = { accel: ['sda', 'scl'], keypad: ['sda', 'scl'], rfid: ['sda', 'scl'], compass: ['sda', 'scl'] }
