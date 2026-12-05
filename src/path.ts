import { MISSIONS } from './missions'
import type { LessonData, Mission } from './missions'
import { ANALOG, ARDUINO, CODE, ESP32, MODULES, PROJECTS, RELAYS, TRANSISTORS, VARIABLES } from './lessons2'
import { BUTTONS, MULTIMETER, POTENTIOMETERS, RESISTORS, SENSORS, SERIES_PARALLEL, SWITCHES, VOLTAGE_CURRENT } from './lessons'

// The learning path shown on the menu: building missions and reading lessons, in order.
export type PathItem =
  | { kind: 'mission'; id: string; title: string; mission: Mission }
  | { kind: 'lesson'; id: string; title: string; lesson: LessonData }

const mission = (id: string): PathItem => {
  const m = MISSIONS.find((x) => x.id === id)
  if (!m) throw new Error(`Unknown mission: ${id}`)
  return { kind: 'mission', id, title: m.title, mission: m }
}

const lesson = (id: string, data: LessonData): PathItem => ({
  kind: 'lesson',
  id,
  title: data.title,
  lesson: data,
})

export const PATH: PathItem[] = [
  mission('glow'),
  lesson('learn-voltage-current', VOLTAGE_CURRENT),
  mission('protect'),
  lesson('learn-resistors', RESISTORS),
  lesson('learn-series-parallel', SERIES_PARALLEL),
  mission('series'),
  mission('parallel'),
  mission('ohm'),
  lesson('learn-switches', SWITCHES),
  mission('switch'),
  mission('lock'),
  lesson('learn-meter', MULTIMETER),
  mission('detective'),
  lesson('learn-pots', POTENTIOMETERS),
  mission('dimmer'),
  lesson('learn-sensors', SENSORS),
  mission('lightmeter'),
  mission('rainbow'),
  // Chapter 2: more parts
  lesson('learn-buttons', BUTTONS),
  mission('doorbell'),
  mission('fan'),
  lesson('learn-transistor', TRANSISTORS),
  mission('superswitch'),
  // Chapter 3: meet the Arduino
  lesson('learn-arduino', ARDUINO),
  lesson('learn-code', CODE),
  mission('blink'),
  mission('traffic'),
  mission('sos'),
  mission('buttonlamp'),
  lesson('learn-analog', ANALOG),
  mission('knob'),
  mission('smoothdim'),
  mission('nightlight'),
  // Chapter 4: sensors and outputs
  lesson('learn-variables', VARIABLES),
  mission('tune'),
  lesson('learn-modules', MODULES),
  mission('hotalarm'),
  mission('parking'),
  mission('burglar'),
  mission('wave'),
  mission('moodlamp'),
  mission('message'),
  mission('clap'),
  lesson('learn-relay', RELAYS),
  mission('plant'),
  // Chapter 5: big projects
  lesson('learn-projects', PROJECTS),
  mission('smartroom'),
  mission('robotcar'),
  mission('weather'),
  // Chapter 6: ESP32 and the internet
  lesson('learn-esp32', ESP32),
  mission('phonelight'),
  mission('dashboard'),
  mission('smartplant'),
  mission('btrobot'),
]

// Chapter headings on the Classes page: each starts at the path item with this id.
export const CHAPTERS: { title: string; emoji: string; from: string }[] = [
  { title: 'Chapter 1: Electricity basics', emoji: '⚡', from: 'glow' },
  { title: 'Chapter 2: More parts', emoji: '🔔', from: 'learn-buttons' },
  { title: 'Chapter 3: Meet the Arduino', emoji: '🟦', from: 'learn-arduino' },
  { title: 'Chapter 4: Sensors & outputs', emoji: '🌡️', from: 'learn-variables' },
  { title: 'Chapter 5: Big projects', emoji: '🤖', from: 'learn-projects' },
  { title: 'Chapter 6: ESP32 & the internet', emoji: '📶', from: 'learn-esp32' },
]

// Words for a "go to the next item" button.
export const nextLabel = (index: number) => {
  const item = PATH[index]
  if (!item) return 'Next ➜'
  return item.kind === 'lesson' ? 'Next lesson ➜' : 'Next mission ➜'
}
