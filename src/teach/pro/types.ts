import type { ReactNode } from 'react'
import type { CareerId } from './careers'

// ======================================================================
// 🚀 Beyond the book, "like a pro": one technology for each topic of a chapter. THE RULES, agreed with the owner (2026-12-28):
// far beyond the book → how it really works in FOUR steps, the picture grows with every step and the TEACHER explains it →
// one real number, where it is used, the problem the experts fight with, an inventor's question → how the student can become one of
// these experts: subjects, course, exam, the short way, what to start today (careers.ts).
// Facts are compared with the source by a script: npm run test:pro -- facts
// ======================================================================
export type Tech = {
  e: string
  name: string
  // t: seconds, k: how far each of the four steps has come (0 → 1). The picture is 460 × 250
  draw: (t: number, k: number[]) => ReactNode
  how: [title: string, say: string][] // four: the short words under the picture, and what the teacher says
  num: [value: string, means: string]
  uses: string[] // four, each begins with an emoji
  hard: string // the problem the experts fight with
  think: string
  job: CareerId
  wiki: string // the article the facts were compared with
  proof: string[] // words and numbers that must stand in this article
}
export type Pro = Tech[] // five, in the order of the topics of the chapter
