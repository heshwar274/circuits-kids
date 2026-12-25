import type { ComponentType } from 'react'
import type { Game } from './GameMission'
import type { BookInfo } from './subjects'
import type { Slip } from './work'

// ======================================================================
// 📖 A module = one whole chapter of the school book, without Arduino or wiring.
// Every topic goes: story and guess → lab, one step at a time → find the rule → explanation → 3 questions.
// Then something to do for real, a chapter test and a revision sheet.
// Chapter and topic names follow the book; all words and pictures are our own.
// ======================================================================

export type Guess = { question: string; options: string[]; answer: number }
export type Question = Guess & {
  why: string // shown when it is right
  hint: string // shown when it is wrong: where to look, not the answer
}
export type TestQuestion = Guess & { why: string; topic: number } // topic: its place in module.topics
export type RuleLine = { before: string; options: string[]; answer: number; after: string; hint: string }

export type LabProps = { onGoal: (goal: number) => void } // the step that is done, from 0

export type Topic = {
  id: string // never change it: saved progress uses it
  emoji: string
  title: string
  mission: string // the next piece of the chapter's story: why we need this lab
  guess: Guess & { after: string } // after: said once the lab is done
  Lab: ComponentType<LabProps>
  goals: number // how many steps the lab has
  rule: RuleLine[]
  explain: { title: string; text: string }[]
  words: [word: string, meaning: string][]
  checks: Question[]
}

// one level of a chapter game. onScore: a number to keep (the top speed …), saved when the level is finished
export type LevelProps = { onDone: () => void; onScore: (n: number) => void; best?: number }

// the one standout mission of a chapter: something a school lab cannot do
export type MissionProps = {
  done: number[]
  stars: Record<string, number>
  why: Record<string, Slip[]> // level → what cost the stars
  seen: number[]
  top?: number
  onLevel: (level: number, stars: number, why: Slip[]) => void
  onSeen: (level: number) => void
  onTop: (kmh: number) => void
  onNextPart?: () => void
  nextPart?: string
  book?: BookInfo & { grade: number; no: number; title: string } // the real chapter: shown before the name of the story
  demo?: { level: number } // a teacher shows it to the class: every level is open, no waiting, nothing saved
}
export type MissionPlay = ComponentType<MissionProps> & { game: Game } // game: its levels and words, for the teacher's guide
export type Mission = { emoji: string; title: string; levels: number; load: () => Promise<{ default: MissionPlay }>; Play: ComponentType<MissionProps> }

export type Module = {
  id: string // never change it
  grade: number
  no: number
  emoji: string
  title: string
  question?: string // the older chapters without a game start with a question and a story
  story?: string
  guess?: Guess
  answerIn?: number // the topic that answers the big question
  Picture?: ComponentType
  mission?: Mission
  topics: Topic[]
  real?: { title: string; need: string[]; steps: string[]; think: string; safe: string }
  more?: { title: string; text: string }[] // things from the chapter that need no lab
  test: TestQuestion[]
  sheet: string[] // the revision sheet
}
