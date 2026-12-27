import { BREADBOARD } from './lessonsBreadboard'
import { PLUS_MINUS, WIRES } from './lessonsWires'
import { ELECTROMAGNETS, GENERATORS, MAGNETS } from './lessonsMagnets'
import { MISSIONS } from './missions'
import { BOOK_MISSIONS } from './book'
import { SENSOR_LESSON_BEFORE, SENSOR_LESSONS } from './lessonsSensors'
import { SENSORS_REAL } from './missionsReal'
import type { LessonData, Mission } from './missions'
import { DELAY, FOR_CODE, IF_CODE, PINS_CODE, READ_CODE, SERIAL_CODE, SKETCH, VARIABLES_CODE } from './lessons3'
import { ANALOG, ARDUINO, CODE, ESP32, LIGHT_DIVIDER, MODULES, PROJECTS, RELAYS, TRANSISTORS, VARIABLES } from './lessons2'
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

const MAIN_PATH: PathItem[] = [
  lesson('learn-wires', WIRES), // hands only: how to connect, and why
  mission('glow'),
  lesson('learn-plus-minus', PLUS_MINUS), // now the names: +, − and GND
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
  lesson('learn-magnets', MAGNETS),
  lesson('learn-electromagnets', ELECTROMAGNETS),
  mission('fan'),
  lesson('learn-generators', GENERATORS),
  lesson('learn-transistor', TRANSISTORS),
  mission('superswitch'),
  lesson('learn-light-divider', LIGHT_DIVIDER),
  mission('streetlight'),
  // Chapter 3: Arduino coding (typing real code)
  lesson('learn-breadboard', BREADBOARD),
  mission('first-breadboard'),
  lesson('learn-arduino', ARDUINO),
  lesson('learn-sketch', SKETCH),
  mission('first-sketch'),
  lesson('learn-pins-code', PINS_CODE),
  mission('code-light'),
  mission('bug-pinmode'),
  lesson('learn-delay', DELAY),
  mission('code-blink'),
  mission('bug-blink'),
  lesson('learn-vars-code', VARIABLES_CODE),
  mission('code-variable'),
  mission('bug-name'),
  lesson('learn-read-code', READ_CODE),
  mission('code-upside'),
  mission('bug-ghost'),
  lesson('learn-if-code', IF_CODE),
  mission('code-button'),
  mission('code-night'),
  mission('bug-equals'),
  lesson('learn-for-code', FOR_CODE),
  mission('code-countdown'),
  mission('code-sos'),
  mission('bug-forever'),
  lesson('learn-serial-code', SERIAL_CODE),
  mission('code-hello'),
  mission('code-knob'),
  mission('bug-serial'),
  // Chapter 4: Arduino projects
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
  // Sensors in real life
  lesson('learn-sensors-real', SENSORS_REAL),
  mission('touchlamp'),
  mission('firealarm'),
  mission('autowindow'),
  mission('dooralarm'),
  mission('treasure'),
  mission('dustbin'),
  mission('gasalarm'),
  mission('greenhouse'),
  mission('camera'),
  mission('stepcounter'),
  mission('sorter'),
  mission('tvremote'),
  mission('doorlock'),
  mission('schoolgate'),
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

// 🎮 every sensor gets its own little lesson, just before the first mission that uses it
const withSensorLessons = MAIN_PATH.flatMap((item) => {
  const before = SENSOR_LESSON_BEFORE.filter(([, m]) => m === item.id).map(([id]) => lesson(`learn-sensor-${id}`, SENSOR_LESSONS[id]))
  return [...before, item]
})

// 📖 the missions made for the school books: one chapter per class, after the main path.
// Students reach them through My school book, not through Lessons.
const BOOK_GRADES = [6, 7, 8, 9, 10]
const bookMissions = (grade: number) => BOOK_MISSIONS.filter((b) => b.grade === grade).map((b) => mission(b.mission.id))

export const PATH: PathItem[] = [...withSensorLessons, ...BOOK_GRADES.flatMap(bookMissions)]
// how to connect wires and use a breadboard: also shown in My school book, but only where the owner and the teacher opened them
export const WIRE_LESSONS = ['learn-wires', 'learn-plus-minus', 'learn-breadboard', 'first-breadboard']
export const MAIN_STEPS = withSensorLessons.length // the first steps of PATH are the main path
export const isBookStep = (index: number) => index >= MAIN_STEPS

// Chapter headings on the Lessons page: each starts at the path item with this id.
// grade: the missions of that class's school book (not shown on the Lessons page)
export const CHAPTERS: { title: string; emoji: string; from: string; grade?: number }[] = [
  { title: 'Chapter 1: Electricity basics', emoji: '⚡', from: 'learn-wires' },
  { title: 'Chapter 2: More parts', emoji: '🔔', from: 'learn-buttons' },
  { title: 'Chapter 3: Arduino coding', emoji: '✍️', from: 'learn-breadboard' },
  { title: 'Chapter 4: Arduino projects', emoji: '🟦', from: 'learn-code' },
  { title: 'Chapter 5: Sensors & outputs', emoji: '🌡️', from: 'learn-variables' },
  { title: 'Chapter 6: Sensors in real life', emoji: '🔥', from: 'learn-sensors-real' },
  { title: 'Chapter 7: Big projects', emoji: '🤖', from: 'learn-projects' },
  { title: 'Chapter 8: ESP32 & the internet', emoji: '📶', from: 'learn-esp32' },
  ...BOOK_GRADES.filter((g) => bookMissions(g).length).map((grade) => ({ title: `Class ${grade} book missions`, emoji: '📖', from: bookMissions(grade)[0].id, grade })),
]

// the class a step was made for (undefined = the main path)
export const gradeOfStep = (index: number) => (index < MAIN_STEPS ? undefined : BOOK_MISSIONS.find((b) => b.mission.id === PATH[index]?.id)?.grade)

// Words for a "go to the next item" button.
export const nextLabel = (index: number) => {
  const item = PATH[index]
  if (!item) return 'Next ➜'
  return item.kind === 'lesson' ? 'Next lesson ➜' : 'Next mission ➜'
}
