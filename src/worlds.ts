// Types and names for the real-life worlds behind the board (drawn in components/Worlds.tsx).
import type { Room } from './store'
import { BOOK_MISSIONS } from './book'
import { COURSE_MISSIONS } from './course'

export type WorldKind =
  | 'farm' // soil sensor
  | 'room' // bedroom: temperature, fans, lamps
  | 'kitchen' // flame and gas sensors
  | 'house' // rain sensor and a window
  | 'door' // magnet switch, keypad lock, doorbell
  | 'museum' // tilt sensor guarding treasure
  | 'park' // IR obstacle sensor: smart dustbin
  | 'greenhouse' // DHT11 temperature + humidity
  | 'track' // step counter
  | 'factory' // line sensor sorting boxes, robot arm
  | 'livingroom' // IR remote, clap, music, mood lamp, screen
  | 'gate' // card reader at the school gate
  | 'garden' // joystick-controlled camera
  | 'street' // light sensor street lamp, traffic lights
  | 'garage' // parking helper
  | 'night' // burglar alarm
  | 'sea' // lighthouse: blinking

export type WorldLive = {
  night: boolean
  running: boolean
  room: Room // everything the sensors feel
  light: number // 0 dark … 1 full sun (the light sensor's sun slider)
  raining: boolean // the farm's rain cloud is raining
  sensorOn: boolean // the world's main sensor is powered
  pumping: boolean
  fan: number // 0 … 1, how fast a fan (motor) spins
  sounding: boolean // a buzzer is buzzing
  toning: boolean // a tune is playing
  lights: string[] // glow colours of the LEDs that are on
  ledCount: number // LEDs on the board (1 = a lamp, 3 = traffic lights…)
  lightLevel: number // 0 … 1, the brightest LED
  rgb: string | null // the RGB LED's colour, if it is on
  servo: number | null // the first servo's angle
  lcd: string[] | null // the screen's two lines, when it shows something
  // 🏠 real-life view: the kid's own parts, drawn where they really live (tap them in the world)
  types: string[] // every part type on the board, for the "← your …" labels
  switches: { id: number; closed: boolean }[]
  buttons: { id: number; pressed: boolean }[]
  pots: { id: number; knob: number }[]
}

// worlds where the circuit hides on ▶ Start and the parts live in the picture: all of them
export const REAL_LIFE_WORLDS: WorldKind[] = ['farm', 'room', 'kitchen', 'house', 'door', 'museum', 'park', 'greenhouse', 'track', 'factory', 'livingroom', 'gate', 'garden', 'street', 'garage', 'night', 'sea']

// what tapping something in the world does
export type WorldAction =
  | 'rain'
  | 'sun'
  | 'hotter'
  | 'colder'
  | { room: Partial<Room> }
  | { light: number }
  | { part: number; patch: { closed?: boolean; pressed?: boolean; knob?: number } } // a part used in the world

export const WORLD_INFO: Record<WorldKind, { name: string; place: string; tip: string }> = {
  farm: { name: '🌾 Farm', place: '🌾 This mission happens on a farm.', tip: 'Tap ☁️ to make it rain · tap ☀️ for a hot, dry day' },
  room: { name: '🛏️ Bedroom', place: '🛏️ This mission happens in a bedroom.', tip: 'Tap ☀️ / ❄️ for hot or cold' },
  kitchen: { name: '🍳 Kitchen', place: '🍳 This mission happens in a kitchen.', tip: 'Tap the stove 🔥 or the gas knob 💨' },
  house: { name: '🏠 House', place: '🏠 This mission happens at home.', tip: 'Tap the cloud to make it rain' },
  door: { name: '🚪 Front door', place: '🚪 This mission happens at the front door.', tip: 'Tap the door to open or close it' },
  museum: { name: '🏛️ Museum', place: '🏛️ This mission happens in a museum.', tip: 'Tap the treasure box to lift it' },
  park: { name: '🌳 Park', place: '🌳 This mission happens in a park.', tip: 'Tap the rubbish to bring it to the bin' },
  greenhouse: { name: '🌿 Greenhouse', place: '🌿 This mission happens in a greenhouse.', tip: 'Tap 🌫️ for mist · tap ☀️ to heat it' },
  track: { name: '🏃 Running track', place: '🏃 This mission happens on a running track.', tip: 'Tap the runner to start or stop' },
  factory: { name: '🏭 Factory', place: '🏭 This mission happens in a factory.', tip: 'Boxes ride the belt past the sensor' },
  livingroom: { name: '🛋️ Living room', place: '🛋️ This mission happens in the living room.', tip: 'Tap 👏 to clap' },
  gate: { name: '🏫 School gate', place: '🏫 This mission happens at the school gate.', tip: 'Hold a card on the reader (corner)' },
  garden: { name: '🏡 Garden', place: '🏡 This mission happens in a garden.', tip: 'Move the joystick to find the cat 🐱' },
  street: { name: '🏙️ Street', place: '🏙️ This mission happens on a street.', tip: 'Tap the sun ☀️ or moon 🌙' },
  garage: { name: '🚗 Garage', place: '🚗 This mission happens in a garage.', tip: 'Tap the car to drive it closer or away' },
  night: { name: '🌙 House at night', place: '🌙 This mission happens at a house at night.', tip: 'Tap the sneaky burglar 🦹' },
  sea: { name: '🌊 Lighthouse', place: '🌊 This mission happens at a lighthouse.', tip: 'Ships watch for your light' },
}

// a world's tip only talks about things that are really there: each tip needs one of these parts
const TIP_NEEDS: Partial<Record<WorldKind, string[]>> = {
  farm: ['soil'],
  room: ['temp'],
  kitchen: ['flame', 'gas'],
  house: ['rain'],
  door: ['reed'],
  museum: ['tilt'],
  park: ['irsensor'],
  greenhouse: ['dht'],
  track: ['accel'],
  factory: ['line'],
  livingroom: ['sound'],
  gate: ['rfid'],
  garden: ['joystick'],
  street: ['ldr'],
  garage: ['distance'],
  night: ['pir'],
}
export const worldTip = (kind: WorldKind, types: string[]) => {
  const needs = TIP_NEEDS[kind]
  if (!needs || needs.some((t) => types.includes(t))) return WORLD_INFO[kind].tip
  return types.some((t) => t === 'switch' || t === 'button' || t === 'pot') ? 'Use your parts right here in the world' : 'Watch your circuit at work'
}

// which world each mission happens in (night: the room with the lights off)
export const MISSION_WORLDS: Record<string, { kind: WorldKind; night?: boolean }> = {
  // chapters 1–2 (no board)
  'first-alarm': { kind: 'night' },
  'fast-fan': { kind: 'room' },
  switch: { kind: 'room', night: true },
  dimmer: { kind: 'livingroom' },
  doorbell: { kind: 'door' },
  fan: { kind: 'room' },
  superswitch: { kind: 'room' },
  streetlight: { kind: 'street', night: false },
  // chapter 4
  blink: { kind: 'sea' },
  traffic: { kind: 'street' },
  sos: { kind: 'sea' },
  buttonlamp: { kind: 'room', night: true },
  smoothdim: { kind: 'livingroom' },
  nightlight: { kind: 'street' },
  tune: { kind: 'livingroom' },
  // chapter 5
  hotalarm: { kind: 'room' },
  parking: { kind: 'garage' },
  burglar: { kind: 'night' },
  wave: { kind: 'factory' },
  moodlamp: { kind: 'livingroom' },
  message: { kind: 'livingroom' },
  clap: { kind: 'livingroom' },
  plant: { kind: 'farm' },
  // sensors in real life
  touchlamp: { kind: 'room', night: true },
  firealarm: { kind: 'kitchen' },
  autowindow: { kind: 'house' },
  dooralarm: { kind: 'door' },
  treasure: { kind: 'museum' },
  dustbin: { kind: 'park' },
  greenhouse: { kind: 'greenhouse' },
  gasalarm: { kind: 'kitchen' },
  camera: { kind: 'garden' },
  stepcounter: { kind: 'track' },
  sorter: { kind: 'factory' },
  tvremote: { kind: 'livingroom' },
  doorlock: { kind: 'door' },
  schoolgate: { kind: 'gate' },
  // big projects and ESP32
  smartroom: { kind: 'room' },
  weather: { kind: 'room' },
  phonelight: { kind: 'livingroom' },
  dashboard: { kind: 'room' },
  smartplant: { kind: 'farm' },
  // My school book: only where the place really fits (the others just show the circuit)
  ...Object.fromEntries([...BOOK_MISSIONS, ...COURSE_MISSIONS].flatMap((b) => (b.world ? [[b.mission.id, b.world]] : []))),
}

// Free Build: pick a world from the sensors on the board
const PART_WORLDS: [string, WorldKind][] = [
  ['soil', 'farm'],
  ['flame', 'kitchen'],
  ['gas', 'kitchen'],
  ['rain', 'house'],
  ['reed', 'door'],
  ['keypad', 'door'],
  ['tilt', 'museum'],
  ['irsensor', 'park'],
  ['dht', 'greenhouse'],
  ['accel', 'track'],
  ['line', 'factory'],
  ['irrecv', 'livingroom'],
  ['rfid', 'gate'],
  ['joystick', 'garden'],
  ['distance', 'garage'],
  ['pir', 'night'],
  ['sound', 'livingroom'],
  ['ldr', 'street'],
  ['temp', 'room'],
]
// no sensor? everyday parts have a home too (no match at all = no world, just the circuit)
export const worldForParts = (types: string[]): WorldKind | undefined => {
  const bySensor = PART_WORLDS.find(([t]) => types.includes(t))?.[1]
  if (bySensor) return bySensor
  if (types.includes('button') && types.includes('buzzer')) return 'door' // a doorbell
  if (types.includes('pot')) return 'livingroom' // a dimmer
  if (types.includes('switch') || types.includes('button') || types.includes('motor')) return 'room'
  return undefined
}

// ---------- colour helpers for the world drawings ----------

export const clamp01 = (n: number) => Math.max(0, Math.min(1, n))

// mix two #rrggbb colours: t = 0 → a, t = 1 → b
export function mix(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16))
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16))
  const k = clamp01(t)
  return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * k).toString(16).padStart(2, '0')).join('')}`
}
