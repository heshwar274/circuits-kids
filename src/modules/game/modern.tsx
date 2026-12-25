import GameMission from '../GameMission'
import type { Game } from '../GameMission'
import type { LevelProps, MissionPlay, MissionProps } from '../types'
import type { AskOption } from './Ask'
import { EndPlay, LevelPlay } from './ModernParts'
import type { End, Hard, Look, Step } from './ModernParts'
import Story from './Story'
import type { StoryProps, StoryStep } from './Story'

// 🧱 Builds a modern chapter game from short data (Classes 7 to 10). THE RULES, agreed with the owner:
// a back story first → five levels that go on from it, one idea each, two short steps, the student acts first, a short clip shows how it
// works, the school word comes only in the result → an ending where the trouble of the story goes well → the story next to the own life.

type Sum = { concept: string; short: string; did: string; learnt: string[]; real: string }
type Spec = {
  emoji: string; title: string; intro: string
  look: Look
  before: { title: string; steps: StoryStep[]; ask?: { text: string; options: AskOption[]; thenSay: string; go: string } }
  levels: { emoji: string; title: string; idea: string; story: string; steps: Step[]; sum: Sum }[]
  finale: { emoji: string; title: string; note: string; sum: Sum } & End
  hard?: Hard
  life: Game['life']
}
export function modernGame({ look, before, levels, hard, finale: { choices, secs, h, tale, same, ...finale }, ...rest }: Spec): MissionPlay {
  const Before = (p: StoryProps) => <Story {...p} {...before} />
  const Over = ({ onOver }: { onOver: () => void }) => <EndPlay {...{ look, choices: [...choices, ...(hard?.choices ?? [])], secs, h, tale, same }} onOver={onOver} />
  const game: Game = {
    ...rest,
    Before,
    levels: levels.map(({ steps, ...level }, at) => ({ ...level, Play: ({ onDone }: LevelProps) => <LevelPlay look={look} at={at} steps={hard ? [...steps, hard.steps[at]] : steps} hard={hard?.badge} onDone={onDone} /> })),
    finale: { ...finale, Play: Over },
  }
  return Object.assign((props: MissionProps) => <GameMission game={game} {...props} />, { game })
}
