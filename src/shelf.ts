import { NEW_SENSORS, SENSOR_INFO } from './sensors'
import type { NewSensor } from './sensors'
import type { PartType } from './store'

// the parts on the shelf, and what each part is called
export type ShelfCat = 'basics' | 'light' | 'move' | 'control' | 'boards' | 'sensors'

export const SHELF_ALL: { type: PartType; name: string; emoji: string; color: string; cat: ShelfCat }[] = [
  { type: 'battery', name: 'Battery', emoji: '🔋', color: 'bg-amber-300 hover:bg-amber-200', cat: 'basics' },
  { type: 'led', name: 'LED', emoji: '💡', color: 'bg-rose-300 hover:bg-rose-200', cat: 'light' },
  { type: 'resistor', name: 'Resistor', emoji: '〰️', color: 'bg-lime-300 hover:bg-lime-200', cat: 'basics' },
  { type: 'switch', name: 'Switch', emoji: '🔘', color: 'bg-sky-300 hover:bg-sky-200', cat: 'basics' },
  { type: 'pot', name: 'Knob', emoji: '🎛️', color: 'bg-violet-300 hover:bg-violet-200', cat: 'basics' },
  { type: 'ldr', name: 'Light sensor', emoji: '🌞', color: 'bg-orange-300 hover:bg-orange-200', cat: 'sensors' },
  { type: 'button', name: 'Button', emoji: '🔴', color: 'bg-red-300 hover:bg-red-200', cat: 'basics' },
  { type: 'buzzer', name: 'Buzzer', emoji: '🔔', color: 'bg-slate-300 hover:bg-slate-200', cat: 'light' },
  { type: 'motor', name: 'Motor', emoji: '🌀', color: 'bg-cyan-300 hover:bg-cyan-200', cat: 'move' },
  { type: 'transistor', name: 'Transistor', emoji: '', color: 'bg-purple-300 hover:bg-purple-200', cat: 'control' },
  { type: 'arduino', name: 'Arduino', emoji: '🟦', color: 'bg-teal-300 hover:bg-teal-200', cat: 'boards' },
  { type: 'esp32', name: 'ESP32', emoji: '⬛', color: 'bg-slate-400 hover:bg-slate-300', cat: 'boards' },
  { type: 'breadboard', name: 'Breadboard', emoji: '🔳', color: 'bg-stone-300 hover:bg-stone-200', cat: 'basics' },
  { type: 'temp', name: 'Temp sensor', emoji: '🌡️', color: 'bg-rose-200 hover:bg-rose-100', cat: 'sensors' },
  { type: 'distance', name: 'Distance', emoji: '📏', color: 'bg-sky-200 hover:bg-sky-100', cat: 'sensors' },
  { type: 'pir', name: 'Motion', emoji: '🚶', color: 'bg-lime-200 hover:bg-lime-100', cat: 'sensors' },
  { type: 'sound', name: 'Sound sensor', emoji: '👂', color: 'bg-purple-200 hover:bg-purple-100', cat: 'sensors' },
  { type: 'soil', name: 'Soil sensor', emoji: '🌱', color: 'bg-yellow-200 hover:bg-yellow-100', cat: 'sensors' },
  { type: 'servo', name: 'Servo', emoji: '🦾', color: 'bg-blue-300 hover:bg-blue-200', cat: 'move' },
  { type: 'rgb', name: 'RGB LED', emoji: '🌈', color: 'bg-fuchsia-300 hover:bg-fuchsia-200', cat: 'light' },
  { type: 'display', name: 'Screen', emoji: '📺', color: 'bg-green-300 hover:bg-green-200', cat: 'light' },
  { type: 'relay', name: 'Relay', emoji: '🧲', color: 'bg-indigo-300 hover:bg-indigo-200', cat: 'control' },
  { type: 'pump', name: 'Pump', emoji: '💧', color: 'bg-sky-300 hover:bg-sky-200', cat: 'move' },
  { type: 'emagnet', name: 'Electromagnet', emoji: '🧲', color: 'bg-rose-300 hover:bg-rose-200', cat: 'move' },
  { type: 'car', name: 'Robot car', emoji: '🚗', color: 'bg-orange-300 hover:bg-orange-200', cat: 'move' },
  ...NEW_SENSORS.map((t) => ({ type: t, name: SENSOR_INFO[t].name, emoji: SENSOR_INFO[t].emoji, color: SENSOR_INFO[t].shelf, cat: 'sensors' as ShelfCat })),
]

export const PART_NAMES: Record<PartType, string> = {
  lab: 'experiment part', // (a mission gives it its own name)
  labcell: 'experiment part',
  labmod: 'secret sensor',
  labmod2: 'secret sensor',
  battery: 'battery',
  led: 'LED',
  resistor: 'resistor',
  switch: 'switch',
  pot: 'knob',
  ldr: 'light sensor',
  button: 'button',
  buzzer: 'buzzer',
  motor: 'motor',
  transistor: 'transistor',
  arduino: 'Arduino',
  esp32: 'ESP32',
  breadboard: 'breadboard',
  temp: 'temperature sensor',
  distance: 'distance sensor',
  pir: 'motion sensor',
  sound: 'sound sensor',
  soil: 'soil sensor',
  mysensor: 'own sensor',
  servo: 'servo',
  rgb: 'RGB LED',
  display: 'screen',
  relay: 'relay',
  pump: 'pump',
  emagnet: 'electromagnet',
  car: 'robot car',
  ...(Object.fromEntries(NEW_SENSORS.map((t) => [t, SENSOR_INFO[t].short])) as Record<NewSensor, string>),
}
