import type { ReactNode } from 'react'

// ======================================================================
// 🎬 The recap film of a chapter. The teacher has taught the chapter in 8 or more periods; this film brings all of it back
// in ONE period, before the students go to our game, missions and test. THE RULES, agreed with the owner (2026-12-27):
// teach first, ask later → the pictures move, the TEACHER explains them (the film is silent) → every topic of the NCERT chapter
// is in it → short labels, no long text → only one "What do you see?" after each topic, or better 🚀 beyond the book: where people really use it, and one of these
// is built with electronics at the end → the scored questions come at the end.
// ======================================================================

export type Scene = {
  name: string // stands under the picture
  secs: number // when everything in the picture has come. It keeps moving after that, until the teacher goes on
  say: string // two or three simple sentences for the teacher (in 📝 Prepare, and for 🔊)
  draw: (t: number) => ReactNode // t: seconds in this scene. The picture is 460 × 250
}
export type FilmTopic = {
  emoji: string
  title: string
  face: number // the scene that stands for this topic on the map
  scenes: Scene[]
  look: [question: string, answer: string] // asked after the topic, about what everybody has just seen
}
// 🚀 what students do not learn from the book: real uses, each with its source (shown on the teacher's page)
export type RealUse = Scene & { source: [name: string, url: string] }
export type Beyond = { job: string; think: string; scenes: RealUse[] } // think: an inventor's question, without one right answer
// ⚡ one of these uses, built by the class with electronics
export type Build = { mission: string; title: string; ask: string; parts: string[]; more: string; scene: Scene }
export type Crack = [topic: number, question: string, right: string, wrong1: string, wrong2: string, why: string]
export type Film = {
  join: string // how the topics belong together, in one or two sentences
  topics: FilmTopic[] // five, in the order of the levels of the chapter's game
  board: string[] // for the notebook
  beyond?: Beyond[] // one for each topic. With it, the questions after a topic stay on the teacher's page
  build?: Build
  crack: Crack[] // five questions in the style of the book, one for each topic
}

type SceneRow = [name: string, secs: number, say: string, draw: Scene['draw']]
export const topic = (emoji: string, title: string, face: number, look: FilmTopic['look'], ...scenes: SceneRow[]): FilmTopic => ({ emoji, title, face, look, scenes: scenes.map(([name, secs, say, draw]) => ({ name, secs, say, draw })) })
