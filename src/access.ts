// ======================================================================
// 🔑 What a person may open: chosen only by the owner (/admin → 🔑 Access). Shared by the app and the server.
// null = everything, also what is made later, but never 📖 My school book, 🤖 the Arduino courses, 📱 the real phone and 🆕 the new things: these open only where they are ticked. Otherwise a list with:
//   a step id of the Classes page ('glow')    'book:7:3'   = Class 7 book, chapter 3, with its game
//   'course:7:12' = Class 7 Arduino course up to week 12    'free' = 🎨 Free Build    'uno' = ⬆ upload to a real Arduino    'phone' = 📱 a real phone controls the ESP32 on the screen
// ======================================================================

export type Access = string[] | null

export const DENIED = 'Access denied. Please contact the admin.'
export const FREE = 'free'
export const UNO = 'uno'
export const PHONE = 'phone'
// 🆕 new things, locked for everybody until the owner ticks them
export const GUIDES = 'new:guides' // teachers: chapter guides, games on the projector
export const PLANS = 'new:plans' // teachers: lesson plans, worksheets, chapter tests
export const FILMS = 'new:films' // teachers: the whole chapter in one period
export const PRO = 'new:pro' // teachers: 5 technologies for each chapter
export const REPORT = 'new:report' // teachers and schools: one page about a student
export const LAB = 'new:lab' // students: my sensor lab
export const START = 'new:start' // students: easier first steps, "What do you want to build?"
export const TRIES = 'new:tries' // students: must-try experiments and the "What if?" quiz
export const USES = 'new:uses' // students: 🎬 after a sensor mission a film shows where it is used
export const READY = 'new:ready' // ⌨️ the code of every mission is already written: for demos and for checking
export const PARTS = 'new:parts' // students: 🧰 8 new sensors, with their lessons and missions
export const ESP = 'new:esp' // students: 📡 10 more ESP32 missions
export const SECRETS = 'new:secrets' // students: 🕵️ a secret mission in every chapter of Lessons
export const NEW_THINGS = [
  { key: START, emoji: '🌱', name: 'Easier first steps', for: 'students', about: 'Shorter first lessons, 2 more missions, and “What do you want to build?”' },
  { key: LAB, emoji: '🧪', name: 'My sensor lab', for: 'students', about: 'Invent own sensors. Comes after half of Chapter 5. Needs 🎨 Free Build' },
  { key: TRIES, emoji: '🔬', name: 'Must-try experiments', for: 'students', about: '3 experiments and a “What if?” quiz. A sample in 3 missions' },
  { key: SECRETS, emoji: '🕵️', name: 'Secret missions', for: 'students', about: '24 rare missions in Lessons: see through walls with Wi-Fi, a child in a hot car, weigh without a scale …' },
  { key: PARTS, emoji: '🧰', name: '8 new sensors', for: 'students', about: 'Heartbeat, weight, air pressure, compass, GPS, wheel, current and water flow: 8 lessons and 8 missions in Chapter 6' },
  { key: ESP, emoji: '📡', name: '10 more ESP32 missions', for: 'students', about: 'Internet clock, weather, door alarm, two boards that talk … in Chapter 8. The bus tracker also needs the 8 new sensors' },
  { key: USES, emoji: '🎥', name: 'Where is it used? films', for: 'students', about: 'After a sensor mission one video: in cars, in space, in hospitals … A sample in 3 missions' },
  { key: READY, emoji: '⌨️', name: 'Code already written', for: 'students', about: 'Only for your own demo login! Every mission opens with its finished code: build the circuit and press Start. Students would get stars without writing code' },
  { key: REPORT, emoji: '📄', name: 'Student report', for: 'teachers', about: 'One page about a student, to print for the parents' },
  { key: GUIDES, emoji: '🎮', name: 'Chapter game guides', for: 'teachers', about: 'Prepare a chapter game, and show it on the projector' },
  { key: PLANS, emoji: '🗓️', name: 'Lesson plans and tests', for: 'teachers', about: 'Class 7: lessons. Class 8: also worksheets and 25-mark tests' },
  { key: FILMS, emoji: '🎬', name: 'Chapter films', for: 'teachers', about: 'A whole chapter in one period: Chapters 1 to 3 of every class' },
  { key: PRO, emoji: '🚀', name: 'Beyond the book', for: 'teachers', about: '5 technologies for every chapter' },
] as const
// 👁️ the parts of the teacher page: ticked for each teacher (/admin → Schools & teachers)
export const SEE_DEMO = 'see:demo'
export const SEE_SESSIONS = 'see:sessions'
export const SEE_BUILDS = 'see:builds'
export const SEE_BOOK = 'see:book'
export const SEE_COURSE = 'see:course'
const OLD_PARTS = [SEE_DEMO, SEE_SESSIONS, SEE_BUILDS, SEE_BOOK, SEE_COURSE]
export const TEACHER_PARTS: { key: string; emoji: string; name: string; about: string }[] = [
  { key: SEE_DEMO, emoji: '🧪', name: 'Show a mission', about: 'Any mission on the projector' },
  { key: SEE_SESSIONS, emoji: '📽️', name: 'Teaching sessions', about: 'Only in schools with “Teach by teacher”' },
  { key: SEE_BUILDS, emoji: '🎨', name: 'Free builds of students', about: 'Look at them, give stars and comments' },
  { key: SEE_BOOK, emoji: '📖', name: 'School book: buttons and results', about: 'Only when the school has My school book' },
  { key: SEE_COURSE, emoji: '🤖', name: 'Arduino course: weeks and results', about: 'Only when the school has the course' },
  ...NEW_THINGS.filter((x) => x.for === 'teachers'),
]
// never ticked for this teacher (null): the page as it always was, with the new things of the school
export const teacherSees = (sees: Access | undefined, school: Access): string[] =>
  sees ?? [...OLD_PARTS, ...NEW_THINGS.filter((x) => x.for === 'teachers' && canUse(school, x.key)).map((x) => x.key)]

export const bookKey = (grade: number, chapter: number) => `book:${grade}:${chapter}`
export const courseKey = (grade: number, week: number) => `course:${grade}:${week}`

export const canUse = (access: Access, key: string) => (access === null ? !/^((book|course|new):|phone$)/.test(key) : access.includes(key))
// 📖 is at least one chapter of the school book open?
export const hasBook = (access: Access | undefined) => !!access?.some((k) => k.startsWith('book:'))
// 🤖 is at least one week of an Arduino course open?
export const hasCourse = (access: Access | undefined) => !!access?.some((k) => k.startsWith('course:'))
// 'c7-ch3' → 'book:7:3'
export const chapterKey = (moduleId: string) => moduleId.replace(/^c(\d+)-ch(\d+)$/, 'book:$1:$2')

// up to which week the course of a class is open
export function courseCap(access: Access, grade: number): number {
  if (access === null) return 0 // (only where it is ticked)
  const start = `course:${grade}:`
  return Math.max(0, ...access.filter((k) => k.startsWith(start)).map((k) => Number(k.slice(start.length)) || 0))
}

// the classes (6, 7 …) with something open in 📖 the school books or 🤖 the Arduino courses
export const gradesIn = (access: Access, kind: 'book' | 'course'): number[] =>
  access === null ? [] : [...new Set(access.filter((k) => k.startsWith(`${kind}:`)).map((k) => Number(k.split(':')[1])))]

const MAX_KEYS = 2000
// what was sent or saved → a clean list. Anything that is not a list opens nothing.
export function cleanAccess(v: unknown): Access {
  if (v === null) return null
  if (!Array.isArray(v)) return []
  return [...new Set(v.filter((k): k is string => typeof k === 'string' && /^[\w:-]{1,80}$/.test(k)))].slice(0, MAX_KEYS)
}
export function readAccess(raw: string | null | undefined): Access {
  if (raw === null || raw === undefined) return null
  try {
    return cleanAccess(JSON.parse(raw))
  } catch {
    return []
  }
}
