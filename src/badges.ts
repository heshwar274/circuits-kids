import { CHAPTERS, PATH } from './path'

// ======================================================================
// 🏅 One badge for every chapter, earned when all its lessons and missions have a star.
// Worked out from the stars, so it is saved with the player's progress automatically.
// ======================================================================

export type Badge = { chapter: number; emoji: string; name: string; ring: string; fill: string }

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
]

// the lessons and missions of one chapter
export function chapterItems(chapter: number) {
  const from = PATH.findIndex((p) => p.id === CHAPTERS[chapter].from)
  const next = CHAPTERS[chapter + 1]
  const to = next ? PATH.findIndex((p) => p.id === next.from) : PATH.length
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
