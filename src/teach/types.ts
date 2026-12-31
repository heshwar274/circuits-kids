// ======================================================================
// 📽️ Teaching sessions: one topic, about one school period, taught from the teacher's page (/teacher).
// ======================================================================

import type { BoardType } from '../board'
import type { PartCardId } from './partCards'

export type Idea = { title: string; text: string }
export type Ask = { q: string; a: string }
// a program typed live, piece by piece: [the code, what the teacher (or Volt) says about it]
export type Demo = { title: string; lines: [code: string, say: string][]; change: string[]; board?: BoardType } // board: when it is not the board of the session (one week can use both)
// a program with a mistake to find together. floating = its button pin is joined to nothing while not pressed
export type Bug = { code: string; ask: string; why: string; fixed: string; floating?: boolean }

// 🧪 a real experiment on the table
export type Experiment = { title: string; need: string[]; steps: string[]; see: string; safe: string; noKit?: string; show?: string } // noKit: what to do without real parts; show: a mission that shows it on the screen

// 🎁 a part the class meets for the first time (partCards.ts)
export type PartCard = { name: string; clues: [string, string, string]; does: string; like: string; legs: [leg: string, what: string][]; where: string[]; care: string }
// 🎪 a lively lesson: the class guesses, plays the program, votes, builds and competes (lively6.ts)
export type Lively = {
  meet?: PartCardId[]
  act: { title: string; steps: string[] } // the children are the program
  vote: { q: string; options: [string, string, string]; answer: number; why: string; test: 'a' | 'b' } // test: the mission of the week that shows the answer
  table: Experiment
  challenge: { task: string; levels: [easy: string, middle: string, hard: string]; win: string }
}

export type SessionText = {
  title: string
  steps: string[] // the lessons and missions it opens (ids on the learning path)
  hook: string // the question or story that starts the class
  ideas: Idea[] // related concepts, to go further than the lesson
  high: { emoji: string; title: string; text: string } // the same idea in space, medicine, robots…
  asks: Ask[] // questions for the whole class
  experiment?: Experiment
  lively?: Lively
  // coding sessions
  demos?: Demo[]
  bug?: Bug
  mistakes?: string[] // what students often get wrong (teacher's notes)
  homework?: string
}
