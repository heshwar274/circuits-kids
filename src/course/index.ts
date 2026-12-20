import { MONTHS_A as A6 } from './class6a'
import { MONTHS_B as B6 } from './class6b'
import { MONTHS_A as A7 } from './class7a'
import { MONTHS_B as B7 } from './class7b'
import { MONTHS_A as A8 } from './class8a'
import { MONTHS_B as B8 } from './class8b'
import { MONTHS_A as A9 } from './class9a'
import { MONTHS_B as B9 } from './class9b'
import { MONTHS_A as A10 } from './class10a'
import { MONTHS_B as B10 } from './class10b'
import { course } from './kit'
import type { Course, CourseMission } from './kit'
import { QUICK_MISSIONS, QUICK_TESTS } from './quick'

// 🤖 My Arduino course: one full year for each class (32 weeks, 64 missions). Nobody needs the course of the class before.
export const COURSES: Course[] = [
  course({ grade: 6, level: 'Play', about: 'Blocks, lights, sounds and things that move.', months: [...A6, ...B6] }),
  course({ grade: 7, level: 'Type', about: 'Your first typed programs: variables, buttons, music and motion.', months: [...A7, ...B7] }),
  course({ grade: 8, level: 'Measure', about: 'Loops, knobs, sensors and the weather: turn the world into numbers.', months: [...A8, ...B8] }),
  course({ grade: 9, level: 'Design', about: 'Your own functions, several things at the same time, security, robots and machines.', months: [...A9, ...B9] }),
  course({ grade: 10, level: 'Invent', about: 'Lists of data, the internet, your phone, Bluetooth robots and your own invention.', months: [...A10, ...B10] }),
]
export const COURSE_MISSIONS: CourseMission[] = [...COURSES.flatMap((c) => c.missions), ...QUICK_MISSIONS, ...QUICK_TESTS]
export const courseOf = (grade: number | null | undefined) => COURSES.find((c) => c.grade === grade)
// where a mission is in its course
export const coursePlace = (id: string) => {
  const m = /^a(\d+)-(\d+)[ab]$/.exec(id)
  return m ? { grade: Number(m[1]), week: Number(m[2]) } : null
}
