import { BREADBOARD } from './lessonsBreadboard'
import { PLUS_MINUS, WIRES } from './lessonsWires'
import { ELECTROMAGNETS, GENERATORS, MAGNETS } from './lessonsMagnets'
import { MISSIONS } from './missions'
import { EASY_START, ESP_ON, MUST_TRY, PARTS_ON, SECRET_MISSIONS_ON } from './extras'
import { ESP_IDS, NEEDS_PARTS, PART_IDS, SECRET_AFTER, SECRET_MORE } from './secret'
import * as easy from './easy/lessons'
import { EASY_AFTER, EASY_MISSIONS } from './easy/missions'
import { withTries } from './mustTry'
import { withExplore } from './exploreIds'
import { BOOK_MISSIONS } from './book'
import { COURSES, COURSE_MISSIONS, coursePlace } from './course'
import { QUICK_CHAPTERS, QUICK_TESTS, isQuickTest, quickPlace } from './course/quick'
import { SENSOR_LESSON_BEFORE, SENSOR_LESSONS } from './lessonsSensors'
import { LIBRARIES_ARDUINO, LIBRARIES_ESP32 } from './lessonsLibraries'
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
  let m = MISSIONS.find((x) => x.id === id) ?? EASY_MISSIONS.find((x) => x.id === id)
  if (!m) throw new Error(`Unknown mission: ${id}`)
  if (EASY_START && EASY_AFTER[id]) m = { ...m, lesson: EASY_AFTER[id] }
  if (MUST_TRY) m = withTries(m)
  m = withExplore(m) // 🔧 Chapters 1 and 2, for everybody
  return { kind: 'mission', id, title: m.title, mission: m }
}

const lesson = (id: string, data: LessonData): PathItem => ({
  kind: 'lesson',
  id,
  title: data.title,
  lesson: data,
})

// the first steps, right after "how to connect"
const USUAL_FIRST: PathItem[] = [
  mission('glow'),
  lesson('learn-plus-minus', PLUS_MINUS), // now the names: +, − and GND
  lesson('learn-voltage-current', VOLTAGE_CURRENT),
  mission('protect'),
  lesson('learn-resistors', RESISTORS),
  lesson('learn-series-parallel', SERIES_PARALLEL),
  mission('series'),
  mission('parallel'),
  mission('ohm'),
]
// 🌱 easier: after every lesson comes a mission, because students stopped where two lessons came in a row
const EASY_FIRST: PathItem[] = [
  mission('glow'),
  mission('first-alarm'),
  lesson('learn-plus-minus', easy.PLUS_MINUS),
  mission('protect'),
  lesson('learn-voltage-current', easy.VOLTAGE_CURRENT),
  mission('fast-fan'),
  lesson('learn-resistors', easy.RESISTORS),
  mission('ohm'),
  lesson('learn-series-parallel', easy.SERIES_PARALLEL),
  mission('series'),
  mission('parallel'),
]
const MAIN_PATH: PathItem[] = [
  lesson('learn-wires', WIRES), // hands only: how to connect, and why
  ...(EASY_START ? EASY_FIRST : USUAL_FIRST),
  lesson('learn-switches', SWITCHES),
  mission('switch'),
  mission('lock'),
  lesson('learn-meter', EASY_START ? easy.MULTIMETER : MULTIMETER),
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
  ...(EASY_START ? [lesson('learn-gnd', easy.GND)] : []),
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
  ...(PARTS_ON ? PART_IDS.map(mission) : []), // 🧰
  // Chapter 5: big projects
  lesson('learn-projects', PROJECTS),
  mission('smartroom'),
  mission('robotcar'),
  mission('weather'),
  // Chapter 6: ESP32 and the internet
  lesson('learn-esp32', ESP32),
  lesson('learn-libraries-esp32', LIBRARIES_ESP32), // before the first ESP32 build
  mission('phonelight'),
  mission('dashboard'),
  mission('smartplant'),
  mission('btrobot'),
  ...(ESP_ON ? ESP_IDS.filter((id) => PARTS_ON || !NEEDS_PARTS.includes(id)).map(mission) : []), // 📡
]

// 🕵️ the secret missions after a mission (two of them need a new sensor, so they wait for that tick)
const secretsAfter = (id: string) => (SECRET_MISSIONS_ON ? [...(SECRET_AFTER[id] ? [SECRET_AFTER[id]] : []), ...(SECRET_MORE[id] ?? [])].filter((x) => PARTS_ON || !NEEDS_PARTS.includes(x)) : [])

// 🎮 every sensor gets its own little lesson, just before the first mission that uses it
const withSensorLessons = MAIN_PATH.flatMap((item) => {
  const before = SENSOR_LESSON_BEFORE.filter(([, m]) => m === item.id).map(([id]) => lesson(`learn-sensor-${id}`, SENSOR_LESSONS[id]))
  // 📚 the servo is the first part that needs a library
  return [...(item.id === 'wave' ? [lesson('learn-libraries', LIBRARIES_ARDUINO)] : []), ...before, item, ...secretsAfter(item.id).map(mission)]
})

// 📖 the missions made for the school books: one chapter per class, after the main path.
// Students reach them through My school book, not through Lessons.
const BOOK_GRADES = [6, 7, 8, 9, 10]
const bookMissions = (grade: number) => BOOK_MISSIONS.filter((b) => b.grade === grade).map((b) => mission(b.mission.id))

// 🤖 My Arduino course: one chapter per class, after the book missions. Students reach them through My Arduino course.
const courseMissions = COURSES.flatMap((c) => c.missions.map((b) => mission(b.mission.id)))

// what a teacher switches on and off one by one (👁️ Lessons). The weeks of the Arduino course have their own switch.
export const LESSON_PATH: PathItem[] = [...withSensorLessons, ...BOOK_GRADES.flatMap(bookMissions)]
// 🚀 the Quick start weeks come last, then the builds of the skip tests (these belong to no chapter)
const chapterSteps = [...LESSON_PATH, ...courseMissions, ...QUICK_CHAPTERS.flatMap((c) => c.steps.map(mission))]
export const CHAPTER_STEPS = chapterSteps.length
export const PATH: PathItem[] = [...chapterSteps, ...QUICK_TESTS.map((t) => mission(t.mission.id))]
// how to connect wires and use a breadboard: also shown in My school book, but only where the owner and the teacher opened them
export const WIRE_LESSONS = ['learn-wires', 'learn-plus-minus', ...(EASY_START ? ['learn-gnd'] : []), 'learn-breadboard', 'first-breadboard']
// steps that came later (📚 the library lessons, 🌱 the easier start): a teacher's or the owner's list opens them together with this older step
export const CAME_WITH: Record<string, string> = {
  'learn-libraries': 'wave',
  'learn-libraries-esp32': 'phonelight',
  ...(EASY_START ? { 'first-alarm': 'glow', 'fast-fan': 'learn-voltage-current', 'learn-gnd': 'learn-breadboard' } : {}),
  ...Object.fromEntries(MAIN_PATH.flatMap((p) => secretsAfter(p.id).map((id) => [id, p.id]))), // 🕵️
  ...(PARTS_ON ? Object.fromEntries(SENSOR_LESSON_BEFORE.filter(([, m]) => PART_IDS.includes(m)).flatMap(([l, m]) => [[`learn-sensor-${l}`, 'schoolgate'], [m, 'schoolgate']])) : {}), // 🧰
  ...(ESP_ON ? Object.fromEntries(ESP_IDS.map((id) => [id, 'btrobot'])) : {}), // 📡
}
export const MAIN_STEPS = withSensorLessons.length // the first steps of PATH are the main path
export const isBookStep = (index: number) => index >= MAIN_STEPS

// Chapter headings on the Lessons page: each starts at the path item with this id.
// grade: the missions of that class's school book or Arduino course (not shown on the Lessons page)
export const CHAPTERS: { title: string; emoji: string; from: string; grade?: number; course?: boolean; quick?: boolean }[] = [
  { title: 'Chapter 1: Electricity basics', emoji: '⚡', from: 'learn-wires' },
  { title: 'Chapter 2: More parts', emoji: '🔔', from: 'learn-buttons' },
  { title: 'Chapter 3: Arduino coding', emoji: '✍️', from: 'learn-breadboard' },
  { title: 'Chapter 4: Arduino projects', emoji: '🟦', from: 'learn-code' },
  { title: 'Chapter 5: Sensors & outputs', emoji: '🌡️', from: 'learn-variables' },
  { title: 'Chapter 6: Sensors in real life', emoji: '🔥', from: 'learn-sensors-real' },
  { title: 'Chapter 7: Big projects', emoji: '🤖', from: 'learn-projects' },
  { title: 'Chapter 8: ESP32 & the internet', emoji: '📶', from: 'learn-esp32' },
  ...BOOK_GRADES.filter((g) => bookMissions(g).length).map((grade) => ({ title: `Class ${grade} book missions`, emoji: '📖', from: bookMissions(grade)[0].id, grade })),
  ...COURSES.map((c) => ({ title: `Class ${c.grade} Arduino course`, emoji: '🤖', from: c.weeks[0].ids[0], grade: c.grade, course: true })),
  ...QUICK_CHAPTERS.map((c) => ({ title: c.title, emoji: '🚀', from: c.steps[0], grade: c.grade, quick: true })),
]
// the order for teachers: the Quick start stands before the courses
const place = (i: number) => (CHAPTERS[i].quick ? CHAPTERS.findIndex((c) => c.course) - 0.5 : i)
export const CHAPTER_ORDER = [...CHAPTERS.keys()].sort((a, b) => place(a) - place(b))

// the class a step was made for (undefined = the main path)
const GRADE_OF = new Map([...BOOK_MISSIONS, ...COURSE_MISSIONS].map((b) => [b.mission.id, b.grade]))
export const gradeOfStep = (index: number) => (index < MAIN_STEPS ? undefined : GRADE_OF.get(PATH[index]?.id))
// steps with the same track follow each other: the main path, one class's book, one class's course, or one Quick start week
export const trackOfStep = (index: number) => {
  if (index < MAIN_STEPS) return 'main'
  const id = PATH[index]?.id ?? ''
  return isQuickTest(id) ? id : (quickPlace(id) ?? `${coursePlace(id) ? 'course' : 'book'}${gradeOfStep(index)}`)
}

// Words for a "go to the next item" button.
export const nextLabel = (index: number) => {
  const item = PATH[index]
  if (!item) return 'Next ➜'
  return item.kind === 'lesson' ? 'Next lesson ➜' : 'Next mission ➜'
}
