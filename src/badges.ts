import { CHAPTERS, CHAPTER_STEPS, PATH } from './path'

// ======================================================================
// 🏅 One badge for every chapter (not for the Quick start, which many students skip), earned when all its lessons and missions have a star.
// Worked out from the stars, so it is saved with the player's progress automatically.
// ======================================================================

export type Badge = { chapter: number; emoji: string; name: string; ring: string; fill: string }

const FIRST_CLASS_CHAPTER = CHAPTERS.findIndex((c) => c.grade)
const FIRST_COURSE_CHAPTER = CHAPTERS.findIndex((c) => c.course)
// same order as CHAPTERS
export const BADGES: Badge[] = [
  { chapter: 0, emoji: '⚡', name: 'Spark Starter', ring: '#f59e0b', fill: '#fef3c7' },
  { chapter: 1, emoji: '🔔', name: 'Part Explorer', ring: '#ef4444', fill: '#fee2e2' },
  { chapter: 2, emoji: '✍️', name: 'Code Cadet', ring: '#6366f1', fill: '#e0e7ff' },
  { chapter: 3, emoji: '🟦', name: 'Board Builder', ring: '#0891b2', fill: '#cffafe' },
  { chapter: 4, emoji: '🌡️', name: 'Sensor Scout', ring: '#10b981', fill: '#d1fae5' },
  { chapter: 5, emoji: '🔥', name: 'Real-World Inventor', ring: '#f97316', fill: '#ffedd5' },
  { chapter: 6, emoji: '🤖', name: 'Robot Maker', ring: '#8b5cf6', fill: '#ede9fe' },
  { chapter: 7, emoji: '📶', name: 'Internet Wizard', ring: '#0ea5e9', fill: '#e0f2fe' },
  // My school book: one badge per class, in the same order as the class chapters
  ...[
    { emoji: '🔍', name: 'Class 6 Explorer', ring: '#65a30d', fill: '#ecfccb' },
    { emoji: '🔬', name: 'Class 7 Scientist', ring: '#0d9488', fill: '#ccfbf1' },
    { emoji: '⚗️', name: 'Class 8 Inventor', ring: '#c026d3', fill: '#fae8ff' },
    { emoji: '🧭', name: 'Class 9 Engineer', ring: '#2563eb', fill: '#dbeafe' },
    { emoji: '🧬', name: 'Class 10 Expert', ring: '#db2777', fill: '#fce7f3' },
  ].map((b, i) => ({ ...b, chapter: FIRST_CLASS_CHAPTER + i })),
  // My Arduino course: one badge for a full year, in the same order as the course chapters
  ...[
    { emoji: '🎈', name: 'Class 6 Arduino Player', ring: '#ea580c', fill: '#ffedd5' },
    { emoji: '⌨️', name: 'Class 7 Arduino Coder', ring: '#4f46e5', fill: '#e0e7ff' },
    { emoji: '📏', name: 'Class 8 Arduino Measurer', ring: '#059669', fill: '#d1fae5' },
    { emoji: '🛠️', name: 'Class 9 Arduino Designer', ring: '#7c3aed', fill: '#ede9fe' },
    { emoji: '💡', name: 'Class 10 Arduino Inventor', ring: '#ca8a04', fill: '#fef9c3' },
  ].map((b, i) => ({ ...b, chapter: FIRST_COURSE_CHAPTER + i })),
]

// the lessons and missions of one chapter
export function chapterItems(chapter: number) {
  const from = PATH.findIndex((p) => p.id === CHAPTERS[chapter].from)
  const next = CHAPTERS[chapter + 1]
  const to = next ? PATH.findIndex((p) => p.id === next.from) : CHAPTER_STEPS
  return PATH.slice(from, to)
}

// seen: badges celebrated before. A badge once earned stays, even when a chapter gets new lessons later
export const hasBadge = (chapter: number, completed: string[], seen: string[] = []) =>
  seen.includes(BADGES[chapter].name) || chapterItems(chapter).every((p) => completed.includes(p.id))

export const earnedBadges = (completed: string[], seen?: string[]) => BADGES.filter((b) => hasBadge(b.chapter, completed, seen))

// what the kid did in a chapter, for the celebration
export function chapterSummary(chapter: number) {
  const items = chapterItems(chapter)
  const missions = items.filter((p) => p.kind === 'mission')
  return {
    lessons: items.length - missions.length,
    missions: missions.length,
    bugs: missions.filter((p) => p.id.startsWith('bug-')).length,
  }
}
