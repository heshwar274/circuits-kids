// ======================================================================
// 🔑 What a person may open: chosen only by the owner (/admin → 🔑 Access). Shared by the app and the server.
// null = everything, also what is made later, but never 📖 My school book, 🤖 the Arduino courses and 📱 the real phone: these open only where they are ticked. Otherwise a list with:
//   a step id of the Classes page ('glow')    'book:7:3'   = Class 7 book, chapter 3, with its game
//   'course:7:12' = Class 7 Arduino course up to week 12    'free' = 🎨 Free Build    'uno' = ⬆ upload to a real Arduino    'phone' = 📱 a real phone controls the ESP32 on the screen
// ======================================================================

export type Access = string[] | null

export const DENIED = 'Access denied. Please contact the admin.'
export const FREE = 'free'
export const UNO = 'uno'
export const PHONE = 'phone'
export const bookKey = (grade: number, chapter: number) => `book:${grade}:${chapter}`
export const courseKey = (grade: number, week: number) => `course:${grade}:${week}`

export const canUse = (access: Access, key: string) => (access === null ? !/^((book|course):|phone$)/.test(key) : access.includes(key))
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
