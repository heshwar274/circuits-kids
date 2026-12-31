// ======================================================================
// Sign-up choices and rules, shared by the app and the cloud server (no imports here).
// ======================================================================

// details asked at sign-up (the grown-up's email: for a forgotten password, and the weekly report if switched on later)
// (consent: a grown-up agreed to the account and the emails; empty text = skipped)
export type SignUpDetails = {
  email: string
  age: number
  consent: boolean
  grade: string // the class they study in
  experience: '' | 'never' | 'little' | 'yes' // done circuits before?
  language: string // the player's language (also for emails)
  country: string
  school: string // optional
  trainer: string // optional: the trainer or teacher's name
  classCode?: string // optional: the code a teacher gave (ABC-123); fills in school + teacher
}
export const GRADES = ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', 'Not in school']
export const EXPERIENCE = [
  { id: 'never', label: '🌱 Never' },
  { id: 'little', label: '🔋 A little' },
  { id: 'yes', label: '⚡ Yes!' },
] as const
export const LANGUAGES = ['English', 'हिन्दी Hindi', 'తెలుగు Telugu', 'தமிழ் Tamil', 'ಕನ್ನಡ Kannada', 'മലയാളം Malayalam', 'मराठी Marathi', 'বাংলা Bengali']
export const COUNTRIES = ['India', 'United States', 'United Kingdom', 'Canada', 'Australia', 'United Arab Emirates', 'Singapore', 'Other']

// age groups a player can pick, saved as the group's first year (17 = "17 or older")
export const AGE_GROUPS = [
  { from: 5, label: '5 – 7 years' },
  { from: 8, label: '8 – 10 years' },
  { from: 11, label: '11 – 13 years' },
  { from: 14, label: '14 – 16 years' },
  { from: 17, label: '17 or older' },
]
export const AGES = AGE_GROUPS.map((g) => g.from)
// any age (also an exact age saved before the groups) → its group's first year, or null
export function ageGroupOf(age: number | null | undefined): number | null {
  if (!age || age < AGES[0]) return null
  return [...AGES].reverse().find((from) => age >= from) ?? null
}
export const ageLabel = (age: number | null | undefined) => AGE_GROUPS.find((g) => g.from === ageGroupOf(age))?.label ?? '—'

export const AVATARS = ['🦊', '🐼', '🐯', '🦁', '🐸', '🐙', '🦄', '🐲', '🤖', '👾', '🚀', '⚡', '🦉', '🐬', '🐝', '🌈']

// ---------- rules, with kind messages ----------

export function usernameProblem(name: string): string | null {
  if (name.length < 3) return 'Your name needs at least 3 letters.'
  if (name.length > 16) return 'Your name can have at most 16 letters.'
  if (!/^[A-Za-z0-9_]+$/.test(name)) return 'Use only letters, numbers and _ (no spaces).'
  return null
}
export function emailProblem(email: string): string | null {
  if (!email) return "Type a grown-up's email (ask a grown-up to help)."
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return 'That email does not look right. It should look like name@example.com'
  return null
}
export function ageProblem(age: number): string | null {
  return AGES.includes(age) ? null : 'Pick how old you are.'
}
export function gradeProblem(grade: string): string | null {
  return GRADES.includes(grade) ? null : 'Pick the class you study in.'
}
export function consentProblem(consent: boolean): string | null {
  return consent ? null : 'Ask a grown-up to read and tick the box that says they agree.'
}
export function passwordProblem(pw: string): string | null {
  if (pw.length < 6) return 'Your password needs at least 6 characters.'
  return null
}

// ---------- what an account and its saved work look like ----------

export type Player = { id: string; username: string; avatar: string }
// libraries: installed in the player's space · badgesSeen: chapter badges already celebrated
export type Progress = { completed: string[]; codes: Record<string, string>; libraries?: string[]; badgesSeen?: string[]; goal?: string; boards?: Record<string, string>; marks?: string[] } // boards: each mission's circuit (savedBoard.ts); marks: skip tests of the Quick start (course/quick.ts)

export const MAX_BOARD = 12_000 // the longest saved circuit (letters)

export const MIN_PASSWORD = 6

// new classes start with this in their list of open steps: "everything in Chapter 1"
// (the app knows which missions and lessons those are: see openSteps.ts)
export const CHAPTER_1 = '@chapter1'
