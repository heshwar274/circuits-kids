import GameMission from '../GameMission'
import type { Game } from '../GameMission'
import type { LevelProps, MissionPlay, MissionProps } from '../types'
import type { AskOption } from './Ask'
import type { Meets } from './Meet'
import { EndPlay, LevelPlay } from './ModernParts'
import type { End, Hard, Look, Step } from './ModernParts'
import Story from './Story'
import type { StoryProps, StoryStep } from './Story'

// 🧱 Builds a modern chapter game from short data (Classes 7 to 10). THE RULES, agreed with the owner:
// a back story first → five levels that go on from it, one idea each, two short steps, the student acts first, a short clip shows how it
// works, the school word comes only in the result → an ending where the trouble of the story goes well → the story next to the own life.

type Sum = { concept: string; short: string; did: string; learnt: string[]; real: string }
export type Spec = {
  emoji: string; title: string; intro: string
  look: Look
  before: { title: string; steps: StoryStep[]; ask?: { text: string; options: AskOption[]; thenSay: string; go: string } }
  levels: { emoji: string; title: string; idea: string; story: string; steps: Step[]; sum: Sum }[]
  finale: { emoji: string; title: string; note: string; sum: Sum } & End
  hard?: Hard
  meets?: Meets // 👋 what the student sees before it is asked
  life: Game['life']
}
// puts each glimpse just before the part that asks for it
const withMeets = ({ meets, ...spec }: Spec): Spec => {
  if (!meets) return spec
  const left = new Set(Object.keys(meets))
  const fill = (s: Spec['levels'][number]['steps'][number], i: number, j: number) => ({ ...s, parts: s.parts.flatMap((p, k) => {
    const key = `${i + 1}.${j + 1}.${k + 1}`
    return left.delete(key) ? [meets[key], p] : [p]
  }) })
  const levels = spec.levels.map((l, i) => ({ ...l, steps: l.steps.map((s, j) => fill(s, i, j)) }))
  const hard = spec.hard && { ...spec.hard, steps: spec.hard.steps.map((s, i) => fill(s, i, spec.levels[i].steps.length)) } // the harder step counts as the last one
  if (left.size) throw new Error(`No place for the glimpse ${[...left].join(', ')}`)
  return { ...spec, levels, hard }
}
export function modernGame(given: Spec): MissionPlay & { spec: Spec } {
  const spec = withMeets(given)
  const { look, before, levels, hard, finale: { choices, secs, h, tale, same, ...finale }, ...rest } = spec
  const Before = (p: StoryProps) => <Story {...p} {...before} />
  const Over = ({ onOver }: { onOver: () => void }) => <EndPlay {...{ look, choices: [...choices, ...(hard?.choices ?? [])], secs, h, tale, same }} onOver={onOver} />
  const game: Game = {
    ...rest,
    Before,
    levels: levels.map(({ steps, ...level }, at) => ({ ...level, Play: ({ onDone }: LevelProps) => <LevelPlay look={look} at={at} steps={hard ? [...steps, hard.steps[at]] : steps} hard={hard?.badge} onDone={onDone} /> })),
    finale: { ...finale, Play: Over },
  }
  return Object.assign((props: MissionProps) => <GameMission game={game} {...props} />, { game, spec }) // spec: for the check of all pictures and words (scripts/chapter-sheet.tsx)
}
