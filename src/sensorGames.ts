// ======================================================================
// 🎮 Sensor games: one small game for every sensor, used in its lesson.
// The kid changes the world (heat, distance, rain…), and sees what the sensor feels,
// the number the board reads, and the formula with the numbers filled in.
// The numbers match the simulator, so missions show the same readings.
// ======================================================================

export type Control =
  | { kind: 'slider'; label: string; min: number; max: number; start: number; step?: number; unit: string }
  | { kind: 'toggle'; off: string; on: string }
  | { kind: 'tap'; label: string } // each tap adds 1
  | { kind: 'choices'; options: string[] } // pick one (starts with none: -1)

export type World = { emoji: string; label: string; scale?: number; bg?: string; swatch?: string }
export type Reading = { code: string; value: string; high?: boolean; volts?: string }

export type SensorGame = {
  name: string
  emoji: string
  color: string // the module's colour
  pins: string[] // the module's pins, the last one is the signal
  controls: Control[]
  world: (v: number[]) => World
  read: (v: number[]) => Reading
  formula: (v: number[]) => string
  level: (v: number[]) => number // 0..1: how strongly the signal wire glows
  zone: (v: number[]) => string // the game is won once every needed zone was visited
  need: string[] | number // zones to visit, or how many different zones
}

const r1 = (x: number) => Math.round(x * 10) / 10
const r2 = (x: number) => Math.round(x * 100) / 100
const adc = (volts: number) => Math.round((volts / 5) * 1023)
const lowHigh = (x: number, min: number, max: number) => (x <= min + (max - min) * 0.15 ? 'low' : x >= max - (max - min) * 0.15 ? 'high' : 'mid')
const yesNo = (on: boolean): Reading['high'] => on

// a yes-or-no sensor: a toggle, HIGH while it feels the thing
const digital = (g: { name: string; emoji: string; color: string; pin?: string; off: string; on: string; offWorld: World; onWorld: World; why: string }): SensorGame => ({
  name: g.name,
  emoji: g.emoji,
  color: g.color,
  pins: ['VCC', 'GND', g.pin ?? 'OUT'],
  controls: [{ kind: 'toggle', off: g.off, on: g.on }],
  world: (v) => (v[0] ? g.onWorld : g.offWorld),
  read: (v) => ({ code: 'digitalRead(7)', value: v[0] ? 'HIGH (1)' : 'LOW (0)', high: yesNo(!!v[0]), volts: v[0] ? '5 V' : '0 V' }),
  formula: (v) => (v[0] ? `${g.why} → ${g.pin ?? 'OUT'} = 5 V → HIGH` : `nothing felt → ${g.pin ?? 'OUT'} = 0 V → LOW`),
  level: (v) => v[0],
  zone: (v) => String(v[0]),
  need: ['0', '1'],
})

// a yes-or-no sensor with a little knob inside: HIGH once the amount passes its limit
const threshold = (g: { name: string; emoji: string; color: string; pin: string; label: string; limit: number; world: (pct: number) => World; thing: string }): SensorGame => ({
  name: g.name,
  emoji: g.emoji,
  color: g.color,
  pins: ['VCC', 'GND', g.pin],
  controls: [{ kind: 'slider', label: g.label, min: 0, max: 100, start: 0, unit: '%' }],
  world: (v) => g.world(v[0]),
  read: (v) => ({ code: 'digitalRead(7)', value: v[0] > g.limit ? 'HIGH (1)' : 'LOW (0)', high: v[0] > g.limit, volts: v[0] > g.limit ? '5 V' : '0 V' }),
  formula: (v) => `${g.thing} ${v[0]}% ${v[0] > g.limit ? '>' : '≤'} limit ${g.limit}% → ${v[0] > g.limit ? 'HIGH' : 'LOW'}`,
  level: (v) => (v[0] > g.limit ? 1 : 0),
  zone: (v) => (v[0] > g.limit ? 'on' : 'off'),
  need: ['off', 'on'],
})

export const SENSOR_GAMES: Record<string, SensorGame> = {
  // ---------- Chapter 2 ----------
  motor: {
    name: 'Motor',
    emoji: '⚙️',
    color: '#94a3b8',
    pins: ['+', '−'],
    controls: [
      { kind: 'slider', label: 'Battery push', min: 0, max: 9, start: 0, unit: 'V' },
      { kind: 'toggle', off: 'wires normal', on: 'wires swapped' },
    ],
    world: (v) => ({ emoji: v[0] === 0 ? '🪫' : '🌀', label: v[0] === 0 ? 'not spinning' : `${v[1] ? '↺ backwards' : '↻ forwards'}, ${Math.round((v[0] / 9) * 100)}% speed`, scale: 0.6 + (v[0] / 9) * 0.6 }),
    read: (v) => ({ code: 'spin speed', value: `${Math.round(v[0] * 1000)} turns/min`, volts: `${v[0]} V` }),
    formula: (v) => `${v[0]} V × 1000 = ${Math.round(v[0] * 1000)} turns each minute`,
    level: (v) => v[0] / 9,
    zone: (v) => (v[0] === 0 ? 'stop' : v[1] ? 'back' : 'fwd'),
    need: ['fwd', 'back'],
  },

  // ---------- Chapter 5 ----------
  temp: {
    name: 'Temperature sensor (TMP36)',
    emoji: '🌡️',
    color: '#fca5a5',
    pins: ['VCC', 'GND', 'OUT'],
    controls: [{ kind: 'slider', label: 'Room temperature', min: 0, max: 50, start: 20, unit: '°C' }],
    world: (v) => ({ emoji: v[0] >= 30 ? '🥵' : v[0] <= 10 ? '🥶' : '🙂', label: `${v[0]} °C`, bg: v[0] >= 30 ? '#fee2e2' : v[0] <= 10 ? '#e0f2fe' : '#f0fdf4' }),
    read: (v) => ({ code: 'analogRead(A0)', value: String(adc(0.5 + v[0] * 0.01)), volts: `${r2(0.5 + v[0] * 0.01)} V` }),
    formula: (v) => `volts = 0.5 + ${v[0]} × 0.01 = ${r2(0.5 + v[0] * 0.01)} V     °C = (volts − 0.5) × 100`,
    level: (v) => v[0] / 50,
    zone: (v) => lowHigh(v[0], 0, 50),
    need: ['low', 'high'],
  },
  distance: {
    name: 'Distance sensor (HC-SR04)',
    emoji: '🦇',
    color: '#93c5fd',
    pins: ['VCC', 'TRIG', 'ECHO', 'GND'],
    controls: [{ kind: 'slider', label: 'Hand distance', min: 2, max: 200, start: 100, unit: 'cm' }],
    world: (v) => ({ emoji: '✋', label: `${v[0]} cm away`, scale: 1.4 - (v[0] / 200) * 0.8 }),
    read: (v) => ({ code: 'echo time', value: `${v[0] * 58} µs`, volts: `${v[0]} cm` }),
    formula: (v) => `cm = echo time ÷ 58 = ${v[0] * 58} ÷ 58 = ${v[0]} cm`,
    level: (v) => 1 - v[0] / 200,
    zone: (v) => lowHigh(v[0], 2, 200),
    need: ['low', 'high'],
  },
  pir: digital({
    name: 'Motion sensor (PIR)',
    emoji: '🚶',
    color: '#e5e7eb',
    off: '🏠 Empty room',
    on: '🚶 Walk past',
    offWorld: { emoji: '🏠', label: 'nobody moving' },
    onWorld: { emoji: '🚶', label: 'someone walks past!', bg: '#fef9c3' },
    why: 'warm body moving',
  }),
  servo: {
    name: 'Servo motor',
    emoji: '🦾',
    color: '#5eead4',
    pins: ['VCC', 'GND', 'SIG'],
    controls: [{ kind: 'slider', label: 'Angle', min: 0, max: 180, start: 90, unit: '°' }],
    world: (v) => ({ emoji: v[0] < 60 ? '👈' : v[0] > 120 ? '👉' : '☝️', label: `arm at ${v[0]}°` }),
    read: (v) => ({ code: 'myServo.write', value: `${v[0]}°`, volts: `${r2(1 + v[0] / 180)} ms pulse` }),
    formula: (v) => `pulse = 1 ms + ${v[0]} ÷ 180 ms = ${r2(1 + v[0] / 180)} ms (every 20 ms)`,
    level: (v) => v[0] / 180,
    zone: (v) => lowHigh(v[0], 0, 180),
    need: ['low', 'high'],
  },
  rgb: {
    name: 'RGB LED',
    emoji: '🌈',
    color: '#f5f5f4',
    pins: ['R', 'GND', 'G', 'B'],
    controls: [
      { kind: 'slider', label: 'Red', min: 0, max: 255, start: 0, unit: '' },
      { kind: 'slider', label: 'Green', min: 0, max: 255, start: 0, unit: '' },
      { kind: 'slider', label: 'Blue', min: 0, max: 255, start: 0, unit: '' },
    ],
    world: (v) => ({ emoji: '💡', label: colourName(v), swatch: `rgb(${v[0]},${v[1]},${v[2]})` }),
    read: (v) => ({ code: 'analogWrite ×3', value: `${v[0]}, ${v[1]}, ${v[2]}` }),
    formula: (v) => `red ${Math.round((v[0] / 255) * 100)}% + green ${Math.round((v[1] / 255) * 100)}% + blue ${Math.round((v[2] / 255) * 100)}% = ${colourName(v)}`,
    level: (v) => Math.max(...v) / 255,
    zone: (v) => colourName(v),
    need: 3,
  },
  display: {
    name: 'Screen (16×2 LCD)',
    emoji: '📺',
    color: '#bef264',
    pins: ['VCC', 'GND', 'SDA', 'SCL'],
    controls: [{ kind: 'choices', options: ['Hello!', 'Hot: 31 C', 'I love code'] }],
    world: (v) => ({ emoji: '📺', label: v[0] < 0 ? '(blank)' : ['Hello!', 'Hot: 31 C', 'I love code'][v[0]] }),
    read: (v) => ({ code: 'lcd.print', value: v[0] < 0 ? '—' : `"${['Hello!', 'Hot: 31 C', 'I love code'][v[0]]}"` }),
    formula: (v) => `${v[0] < 0 ? 0 : ['Hello!', 'Hot: 31 C', 'I love code'][v[0]].length} letters used of 16 × 2 = 32 boxes`,
    level: (v) => (v[0] < 0 ? 0 : 1),
    zone: (v) => String(v[0]),
    need: 2,
  },
  sound: {
    name: 'Sound sensor',
    emoji: '🎤',
    color: '#c4b5fd',
    pins: ['VCC', 'GND', 'OUT'],
    controls: [{ kind: 'slider', label: 'Loudness', min: 0, max: 100, start: 0, unit: '%' }],
    world: (v) => ({ emoji: v[0] > 60 ? '👏' : v[0] > 20 ? '🗣️' : '🤫', label: v[0] > 60 ? 'a loud clap!' : v[0] > 20 ? 'talking' : 'quiet', scale: 0.7 + v[0] / 150 }),
    read: (v) => ({ code: 'analogRead(A0)', value: String(adc(5 * (v[0] / 100))), volts: `${r1(5 * (v[0] / 100))} V` }),
    formula: (v) => `OUT = 5 V × ${v[0]}% = ${r1(5 * (v[0] / 100))} V`,
    level: (v) => v[0] / 100,
    zone: (v) => lowHigh(v[0], 0, 100),
    need: ['low', 'high'],
  },
  soil: {
    name: 'Soil sensor',
    emoji: '🌱',
    color: '#bbf7d0',
    pins: ['VCC', 'GND', 'OUT'],
    controls: [{ kind: 'slider', label: 'Water in the soil', min: 0, max: 100, start: 10, unit: '%' }],
    world: (v) => ({ emoji: v[0] < 30 ? '🥀' : '🪴', label: v[0] < 30 ? 'dry: water me!' : v[0] > 70 ? 'nice and wet' : 'a bit damp', bg: v[0] < 30 ? '#fef3c7' : '#dcfce7' }),
    read: (v) => ({ code: 'analogRead(A0)', value: String(adc(5 * (v[0] / 100))), volts: `${r1(5 * (v[0] / 100))} V` }),
    formula: (v) => `OUT = 5 V × ${v[0]}% wet = ${r1(5 * (v[0] / 100))} V → ${adc(5 * (v[0] / 100))}`,
    level: (v) => v[0] / 100,
    zone: (v) => lowHigh(v[0], 0, 100),
    need: ['low', 'high'],
  },

  // ---------- Chapter 6 ----------
  touch: digital({
    name: 'Touch sensor',
    emoji: '👆',
    color: '#f9a8d4',
    off: '✋ Hands off',
    on: '👆 Touch the pad',
    offWorld: { emoji: '🟦', label: 'nobody touching' },
    onWorld: { emoji: '👆', label: 'a finger on the pad!', bg: '#fce7f3' },
    why: 'finger on the pad',
  }),
  flame: threshold({
    name: 'Flame sensor',
    emoji: '🔥',
    color: '#fdba74',
    pin: 'DO',
    label: 'Fire strength',
    limit: 30,
    thing: 'flame light',
    world: (p) => ({ emoji: p > 30 ? '🔥' : p > 5 ? '🕯️' : '🍳', label: p > 30 ? 'FIRE!' : p > 5 ? 'a small flame' : 'no fire', scale: 0.7 + p / 120 }),
  }),
  rain: threshold({
    name: 'Rain sensor',
    emoji: '🌧️',
    color: '#7dd3fc',
    pin: 'DO',
    label: 'Rain on the plate',
    limit: 20,
    thing: 'water',
    world: (p) => ({ emoji: p > 20 ? '🌧️' : p > 0 ? '🌦️' : '☀️', label: p > 20 ? 'raining!' : p > 0 ? 'a few drops' : 'dry', bg: p > 20 ? '#e0f2fe' : '#fefce8' }),
  }),
  reed: digital({
    name: 'Magnet (reed) switch',
    emoji: '🧲',
    color: '#fca5a5',
    off: '🚪 Door shut',
    on: '🚪 Open the door',
    offWorld: { emoji: '🚪', label: 'magnet close: door shut' },
    onWorld: { emoji: '🚶', label: 'magnet gone: door OPEN!', bg: '#fef9c3' },
    why: 'magnet moved away',
  }),
  tilt: digital({
    name: 'Tilt sensor',
    emoji: '↗️',
    color: '#fcd34d',
    off: '📦 Keep it still',
    on: '↗️ Tip it over',
    offWorld: { emoji: '📦', label: 'ball sits still' },
    onWorld: { emoji: '🎳', label: 'the ball rolled: tipped!', bg: '#fef3c7' },
    why: 'ball rolled',
  }),
  irsensor: {
    name: 'IR obstacle sensor',
    emoji: '🚧',
    color: '#5eead4',
    pins: ['VCC', 'GND', 'OUT'],
    controls: [{ kind: 'slider', label: 'Hand distance', min: 1, max: 30, start: 25, unit: 'cm' }],
    world: (v) => ({ emoji: '✋', label: v[0] <= 10 ? 'close: light bounces back!' : 'far: no light comes back', scale: 1.4 - (v[0] / 30) * 0.8 }),
    read: (v) => ({ code: 'digitalRead(7)', value: v[0] <= 10 ? 'HIGH (1)' : 'LOW (0)', high: v[0] <= 10, volts: v[0] <= 10 ? '5 V' : '0 V' }),
    formula: (v) => `${v[0]} cm ${v[0] <= 10 ? '≤' : '>'} 10 cm → ${v[0] <= 10 ? 'IR light bounces back → HIGH' : 'no bounce → LOW'}`,
    level: (v) => (v[0] <= 10 ? 1 : 0),
    zone: (v) => (v[0] <= 10 ? 'on' : 'off'),
    need: ['off', 'on'],
  },
  gas: {
    name: 'Gas sensor (MQ-2)',
    emoji: '💨',
    color: '#d6d3d1',
    pins: ['VCC', 'GND', 'AO'],
    controls: [{ kind: 'slider', label: 'Gas in the air', min: 0, max: 100, start: 0, unit: '%' }],
    world: (v) => ({ emoji: v[0] > 50 ? '😷' : v[0] > 20 ? '😐' : '😊', label: v[0] > 50 ? 'GAS!' : v[0] > 20 ? 'a little gas' : 'clean air', bg: v[0] > 50 ? '#fee2e2' : '#f8fafc' }),
    read: (v) => ({ code: 'analogRead(A0)', value: String(adc(5 * (0.08 + 0.85 * (v[0] / 100)))), volts: `${r2(5 * (0.08 + 0.85 * (v[0] / 100)))} V` }),
    formula: (v) => `AO = 5 V × (0.08 + 0.85 × ${v[0]}%) = ${r2(5 * (0.08 + 0.85 * (v[0] / 100)))} V`,
    level: (v) => v[0] / 100,
    zone: (v) => lowHigh(v[0], 0, 100),
    need: ['low', 'high'],
  },
  dht: {
    name: 'DHT11 (temperature + humidity)',
    emoji: '💧',
    color: '#67e8f9',
    pins: ['VCC', 'GND', 'DATA'],
    controls: [
      { kind: 'slider', label: 'Water in the air', min: 10, max: 90, start: 40, unit: '%' },
      { kind: 'slider', label: 'Temperature', min: 0, max: 50, start: 25, unit: '°C' },
    ],
    world: (v) => ({ emoji: v[0] > 70 ? '🌫️' : v[0] < 30 ? '🏜️' : '🌤️', label: v[0] > 70 ? 'damp and sticky' : v[0] < 30 ? 'very dry air' : 'comfy air' }),
    read: (v) => ({ code: 'dht.read…', value: `${v[1]} °C, ${v[0]} %` }),
    formula: (v) => `humidity = water in the air ÷ the most it can hold × 100 = ${v[0]} %`,
    level: (v) => v[0] / 100,
    zone: (v) => lowHigh(v[0], 10, 90),
    need: ['low', 'high'],
  },
  joystick: {
    name: 'Joystick',
    emoji: '🕹️',
    color: '#c4b5fd',
    pins: ['GND', '5V', 'VRX', 'VRY', 'SW'],
    controls: [
      { kind: 'slider', label: '◀ Left / Right ▶', min: -100, max: 100, start: 0, unit: '' },
      { kind: 'slider', label: '▼ Down / Up ▲', min: -100, max: 100, start: 0, unit: '' },
    ],
    world: (v) => ({ emoji: '🕹️', label: joyWord(v) }),
    read: (v) => ({ code: 'analogRead ×2', value: `X ${adc(5 * (0.5 + v[0] / 200))}, Y ${adc(5 * (0.5 + v[1] / 200))}` }),
    formula: (v) => `X = 512 + ${v[0]}% × 511 = ${adc(5 * (0.5 + v[0] / 200))}   (middle ≈ 512)`,
    level: (v) => Math.max(Math.abs(v[0]), Math.abs(v[1])) / 100,
    zone: (v) => joyWord(v),
    need: 3,
  },
  accel: {
    name: 'Step counter (MPU6050)',
    emoji: '👟',
    color: '#6ee7b7',
    pins: ['VCC', 'GND', 'SDA', 'SCL'],
    controls: [{ kind: 'tap', label: '👟 Take a step' }],
    world: (v) => ({ emoji: v[0] % 2 ? '🚶' : '🧍', label: `${v[0]} steps` }),
    read: (v) => ({ code: 'steps', value: String(v[0]) }),
    formula: (v) => `each bump bigger than 1.2 g = 1 step → ${v[0]} bumps = ${v[0]} steps`,
    level: (v) => (v[0] % 2 ? 1 : 0.3),
    zone: (v) => (v[0] >= 5 ? 'walked' : 'not yet'),
    need: ['walked'],
  },
  // ---------- 🧰 8 new sensors ----------
  pulse: {
    name: 'Heartbeat sensor', emoji: '❤️', color: '#fda4af', pins: ['VCC', 'GND', 'AO'],
    controls: [{ kind: 'slider', label: 'How fast the heart beats', min: 50, max: 150, start: 70, unit: 'beats/min' }],
    world: (v) => ({ emoji: v[0] < 65 ? '😴' : v[0] > 120 ? '🏃' : '🧍', label: v[0] < 65 ? 'sleeping' : v[0] > 120 ? 'running' : 'standing', bg: v[0] > 120 ? '#ffe4e6' : '#f8fafc' }),
    read: (v) => ({ code: 'jumps in 10 s', value: String(Math.round(v[0] / 6)) }),
    formula: (v) => `${Math.round(v[0] / 6)} jumps in 10 s × 6 = ${Math.round(v[0] / 6) * 6} beats a minute`,
    level: (v) => v[0] / 150,
    zone: (v) => (v[0] < 65 ? 'sleep' : v[0] > 120 ? 'run' : 'mid'),
    need: ['sleep', 'run'],
  },
  weight: {
    name: 'Weight sensor', emoji: '⚖️', color: '#93c5fd', pins: ['VCC', 'GND', 'AO'],
    controls: [{ kind: 'slider', label: 'Put fruit on the scale', min: 0, max: 5, start: 0, step: 0.1, unit: 'kg' }],
    world: (v) => ({ emoji: v[0] > 4 ? '🍉' : v[0] > 1 ? '🍎' : v[0] ? '🍒' : '⚖️', label: `${r1(v[0])} kg`, scale: 0.8 + v[0] / 8 }),
    read: (v) => ({ code: 'analogRead(A0)', value: String(adc(v[0])), volts: `${r2(v[0])} V` }),
    formula: (v) => `${adc(v[0])} × 5 ÷ 1023 = ${r2((adc(v[0]) * 5) / 1023)} kg`,
    level: (v) => v[0] / 5,
    zone: (v) => lowHigh(v[0], 0, 5),
    need: ['mid', 'high'],
  },
  pressure: {
    name: 'Air pressure sensor', emoji: '🏔️', color: '#7dd3fc', pins: ['VCC', 'GND', 'AO'],
    controls: [{ kind: 'slider', label: 'Climb the mountain', min: 0, max: 5000, start: 0, step: 50, unit: 'm' }],
    world: (v) => ({ emoji: v[0] > 4000 ? '🏔️' : v[0] > 1000 ? '⛰️' : '🏖️', label: v[0] > 4000 ? 'thin air' : v[0] > 1000 ? 'in the hills' : 'at the sea', bg: v[0] > 4000 ? '#e0e7ff' : '#f0f9ff' }),
    read: (v) => ({ code: 'air pressure', value: `${r1(101.3 * (1 - v[0] / 44330) ** 5.255)} kPa` }),
    formula: (v) => `${v[0]} m higher = less air above you = ${r1(101.3 * (1 - v[0] / 44330) ** 5.255)} kPa`,
    level: (v) => 1 - v[0] / 8000,
    zone: (v) => lowHigh(v[0], 0, 5000),
    need: ['low', 'high'],
  },
  compass: {
    name: 'Compass sensor', emoji: '🧭', color: '#5eead4', pins: ['VCC', 'GND', 'SDA', 'SCL'],
    controls: [{ kind: 'slider', label: 'Turn around', min: 0, max: 359, start: 0, unit: '°' }],
    world: (v) => ({ emoji: '🧭', label: ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(v[0] / 45) % 8] }),
    read: (v) => ({ code: 'compass.getAzimuth()', value: `${v[0]}°` }),
    formula: (v) => `0° north, 90° east, 180° south, 270° west → you look at ${v[0]}°`,
    level: () => 1,
    zone: (v) => ['north', 'east', 'south', 'west'][Math.round(v[0] / 90) % 4],
    need: ['east', 'south', 'west'],
  },
  gps: {
    name: 'GPS receiver', emoji: '🛰️', color: '#a5b4fc', pins: ['VCC', 'GND', 'TX'],
    controls: [{ kind: 'slider', label: 'Satellites that it hears', min: 0, max: 12, start: 0, unit: '' }],
    world: (v) => ({ emoji: v[0] >= 4 ? '📍' : '❓', label: v[0] >= 4 ? 'place found!' : 'where am I?', bg: v[0] >= 4 ? '#dcfce7' : '#f1f5f9' }),
    read: (v) => ({ code: 'gps.ready()', value: v[0] >= 4 ? 'yes (1)' : 'no (0)' }),
    formula: (v) => `${v[0]} satellites: ${v[0] >= 4 ? 'enough. Time × speed of radio = distance to each one' : 'it needs at least 4'}`,
    level: (v) => v[0] / 12,
    zone: (v) => (v[0] >= 4 ? 'found' : 'lost'),
    need: ['lost', 'found'],
  },
  wheel: {
    name: 'Wheel sensor', emoji: '🚲', color: '#d6d3d1', pins: ['VCC', 'GND', 'OUT'],
    controls: [{ kind: 'tap', label: '🚲 Turn the wheel once' }],
    world: (v) => ({ emoji: '🚲', label: `${v[0] * 2} metres` }),
    read: (v) => ({ code: 'pulses', value: String(v[0]) }),
    formula: (v) => `${v[0]} turns × 2 m around the wheel = ${v[0] * 2} m`,
    level: (v) => (v[0] % 2 ? 1 : 0.3),
    zone: (v) => (v[0] >= 5 ? 'rode' : 'not yet'),
    need: ['rode'],
  },
  current: {
    name: 'Current sensor', emoji: '⚡', color: '#fde047', pins: ['VCC', 'GND', 'OUT'],
    controls: [{ kind: 'slider', label: 'Electricity in the wire', min: 0, max: 10, start: 0, step: 0.1, unit: 'A' }],
    world: (v) => ({ emoji: v[0] > 6 ? '🔥' : v[0] > 2 ? '🌀' : v[0] ? '💡' : '🔌', label: v[0] > 6 ? 'very much!' : v[0] > 2 ? 'a motor' : v[0] ? 'a lamp' : 'nothing is on', bg: v[0] > 6 ? '#fee2e2' : '#fefce8' }),
    read: (v) => ({ code: 'analogRead(A0)', value: String(adc(2.5 + v[0] / 10)), volts: `${r2(2.5 + v[0] / 10)} V` }),
    formula: (v) => `(${adc(2.5 + v[0] / 10)} − 512) ÷ 20.5 = ${r1((adc(2.5 + v[0] / 10) - 512) / 20.5)} A`,
    level: (v) => v[0] / 10,
    zone: (v) => lowHigh(v[0], 0, 10),
    need: ['low', 'high'],
  },
  flow: {
    name: 'Water flow sensor', emoji: '🚰', color: '#67e8f9', pins: ['VCC', 'GND', 'OUT'],
    controls: [{ kind: 'slider', label: 'Open the tap', min: 1, max: 15, start: 1, step: 0.5, unit: 'L/min' }],
    world: (v) => ({ emoji: v[0] > 10 ? '🌊' : '🚰', label: v[0] > 10 ? 'fast water' : 'slow water' }),
    read: (v) => ({ code: 'pulseIn(2, HIGH)', value: `${Math.round(1e6 / (15 * v[0]))} µs` }),
    formula: (v) => `66667 ÷ ${Math.round(1e6 / (15 * v[0]))} = ${r1(66667 / Math.round(1e6 / (15 * v[0])))} litres a minute`,
    level: (v) => v[0] / 15,
    zone: (v) => lowHigh(v[0], 1, 15),
    need: ['low', 'high'],
  },
  line: digital({
    name: 'Line sensor',
    emoji: '⚫',
    color: '#d4d4d8',
    off: '⬜ Over white',
    on: '⬛ Over black',
    offWorld: { emoji: '⬜', label: 'white: light bounces back' },
    onWorld: { emoji: '⬛', label: 'black: light is swallowed', bg: '#e4e4e7' },
    why: 'black swallows the light',
  }),
  irrecv: {
    name: 'IR remote receiver',
    emoji: '📺',
    color: '#cbd5e1',
    pins: ['VCC', 'GND', 'OUT'],
    controls: [{ kind: 'choices', options: ['1', '2', '3', '4'] }],
    world: (v) => ({ emoji: '🎮', label: v[0] < 0 ? 'press a remote button' : `flash flash: button ${v[0] + 1}` }),
    read: (v) => ({ code: 'remote button', value: v[0] < 0 ? '0 (none)' : String(v[0] + 1) }),
    formula: (v) => (v[0] < 0 ? 'no flashes → 0' : `a pattern of flashes = code number ${v[0] + 1}`),
    level: (v) => (v[0] < 0 ? 0 : 1),
    zone: (v) => String(v[0]),
    need: 3,
  },
  keypad: {
    name: 'Keypad',
    emoji: '🔢',
    color: '#a5b4fc',
    pins: ['VCC', 'GND', 'SDA', 'SCL'],
    controls: [{ kind: 'choices', options: ['1', '2', '3', '4', '5', '6', '7', '8', '9'] }],
    world: (v) => ({ emoji: '🔢', label: v[0] < 0 ? 'press a key' : `row ${Math.floor(v[0] / 3) + 1} + column ${(v[0] % 3) + 1} joined` }),
    read: (v) => ({ code: 'key', value: v[0] < 0 ? '—' : String(v[0] + 1) }),
    formula: (v) => (v[0] < 0 ? 'key = (row − 1) × 3 + column' : `key = (${Math.floor(v[0] / 3) + 1} − 1) × 3 + ${(v[0] % 3) + 1} = ${v[0] + 1}`),
    level: (v) => (v[0] < 0 ? 0 : 1),
    zone: (v) => String(v[0]),
    need: 3,
  },
  rfid: {
    name: 'Card reader (RFID)',
    emoji: '💳',
    color: '#f0abfc',
    pins: ['VCC', 'GND', 'SDA', 'SCL'],
    controls: [{ kind: 'choices', options: ['💳 Riya’s card', '💳 Sam’s card', '🪙 A coin'] }],
    world: (v) => ({ emoji: v[0] === 2 ? '🪙' : v[0] < 0 ? '📡' : '💳', label: v[0] < 0 ? 'hold something near' : v[0] === 2 ? 'a coin has no chip' : 'the card wakes up and answers!' }),
    read: (v) => ({ code: 'card number', value: v[0] < 0 || v[0] === 2 ? '0 (none)' : v[0] === 0 ? '4711' : '2034' }),
    formula: (v) => (v[0] < 0 ? 'radio waves → no answer → 0' : v[0] === 2 ? 'radio waves → no chip → 0' : `radio waves → chip answers → ${v[0] === 0 ? 4711 : 2034}`),
    level: (v) => (v[0] >= 0 && v[0] < 2 ? 1 : 0.2),
    zone: (v) => String(v[0]),
    need: ['0', '2'],
  },
}

function colourName([r, g, b]: number[]) {
  const on = (x: number) => x > 110
  const key = `${on(r) ? 'r' : ''}${on(g) ? 'g' : ''}${on(b) ? 'b' : ''}`
  return { '': 'off', r: 'red', g: 'green', b: 'blue', rg: 'yellow', rb: 'purple', gb: 'cyan', rgb: 'white' }[key] ?? 'off'
}
function joyWord([x, y]: number[]) {
  if (Math.abs(x) < 30 && Math.abs(y) < 30) return 'middle'
  if (Math.abs(x) >= Math.abs(y)) return x < 0 ? '◀ left' : 'right ▶'
  return y < 0 ? '▼ down' : '▲ up'
}

