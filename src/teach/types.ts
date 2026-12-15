// ======================================================================
// 📽️ Teaching sessions: one topic, about one school period, taught from the teacher's page (/teacher).
// ======================================================================

export type Idea = { title: string; text: string }
export type Ask = { q: string; a: string }
// a program typed live, piece by piece: [the code, what the teacher (or Volt) says about it]
export type Demo = { title: string; lines: [code: string, say: string][]; change: string[] }
// a program with a mistake to find together. floating = its button pin is joined to nothing while not pressed
export type Bug = { code: string; ask: string; why: string; fixed: string; floating?: boolean }

// 🧪 a real experiment on the table
export type Experiment = { title: string; need: string[]; steps: string[]; see: string; safe: string }

export type SessionText = {
  title: string
  steps: string[] // the lessons and missions it opens (ids on the learning path)
  hook: string // the question or story that starts the class
  ideas: Idea[] // related concepts, to go further than the lesson
  high: { emoji: string; title: string; text: string } // the same idea in space, medicine, robots…
  asks: Ask[] // questions for the whole class
  experiment?: Experiment
  // coding sessions
  demos?: Demo[]
  bug?: Bug
  mistakes?: string[] // what students often get wrong (teacher's notes)
  homework?: string
}
