import { lazy, useEffect } from 'react'
import type { ReactNode } from 'react'
import { prepare } from '../../narrator'
import GameMission from '../GameMission'
import type { Game, GameLevel } from '../GameMission'
import type { LevelProps, MissionPlay, MissionProps, Module } from '../types'
import Bench from './Bench'
import type { BenchSpec } from './Bench'
import Clip from './Clip'
import type { Turn } from './CrewRound'
import Explore from './Explore'
import type { ExploreSpec } from './Explore'
import Order from './Order'
import { Compare } from './People'
import type { Person } from './People'
import Pick from './Pick'
import Rush from './Rush'
import Sort from './Sort'
import TeamLevel from './TeamLevel'
import type { PlayStep } from './TeamLevel'
import Wires from './Wires'
import type { WireSpec } from './Wires'
import { quiz } from './tools'

// 🧱 Builds a chapter game from short data (Classes 7, 9 and 10). THE RULES of every level, agreed with the owner:
// ask about the student's own life → a team of four, each their own way, compared → a 10 s clip that shows HOW it
// works → one rule line → the student plays last, with real things to touch (no sliders) → a concept card.
// Every lost star has its reason (Bench, Wires, Sort, Pick and Order call miss() themselves).

export type Three = [rule: string, saw: string, means: string]
type Card = [concept: string, short: string, did: string, learnt: string[], real: string]
type LevelSpec = {
  emoji: string; title: string; idea: string; story: string
  expert: Person
  ask: [q: string, ...options: [emoji: string, name: string, reply: string][]] // the student's answer reaches the plays as '0', '1' …
  crew: [todo: string, ...turns: Turn[]]
  chart?: [title: string, unit: string, ...values: [value: number, label: string][]] // one value for each of the team, in the order of the turns
  clip: [title: string, lines: [at: number, text: string][], draw: (t: number) => ReactNode, length?: number]
  rule: Three
  plays: PlayStep[]
  card: Card
}
const sumOf = ([concept, short, did, learnt, real]: Card) => ({ concept, short, did, learnt, real })
const three = ([rule, saw, means]: Three) => ({ rule, saw, means })

export function level({ emoji, title, idea, story, expert, ask: [q, ...options], crew: [crewTodo, ...turns], chart, clip: [name, lines, draw, length = 10.5], rule, plays, card }: LevelSpec): GameLevel {
  const Play = ({ onDone }: LevelProps) => {
    useEffect(() => prepare([q, crewTodo, `Watch: ${name}`, ...lines.map(([, text]) => text)]), []) // the voices, before they are needed
    return <TeamLevel
      onDone={onDone}
      expert={expert}
      ask={{ q, options: options.map(([e, n], i) => ({ id: String(i), emoji: e, name: n })) }}
      reply={Object.fromEntries(options.map((o, i) => [String(i), o[2]]))}
      crewTodo={crewTodo}
      turns={turns}
      chart={chart && <Compare title={chart[0]} unit={chart[1]} rows={(chart.slice(2) as [number, string][]).map(([value, label], i) => ({ p: turns[i].p, value, label, mood: turns[i].ok ? 'happy' : 'sad' }))} />}
      clipTodo={`Watch: ${name}`}
      clip={(end) => <Clip title={name} length={length} lines={lines.map(([at, text]) => ({ at, text }))} draw={draw} onEnd={end} />}
      rule={three(rule)}
      plays={plays}
    />
  }
  return { emoji, title, idea, story, Play, sum: sumOf(card) }
}

// the plays. Each has its task, the hint for a student who is stuck, and the rule at the end
type Mine<T> = T | ((mine: string) => T) // mine: the student's own answer changes their turn
const of = <T,>(x: Mine<T>, mine: string) => (typeof x === 'function' ? (x as (m: string) => T)(mine) : x)
export const own = (todo: string, hint: string, r: Three, view: PlayStep['view']): PlayStep => ({ todo, hint, result: three(r), view })
export const bench = (todo: string, hint: string, r: Three, spec: Mine<BenchSpec>) => own(todo, hint, r, (mine, win) => <Bench {...of(spec, mine)} onWin={win} />)
export const explore = (todo: string, hint: string, r: Three, spec: ExploreSpec) => own(todo, hint, r, (_, win) => <Explore {...spec} onWin={win} />)
export const wires = (todo: string, hint: string, r: Three, spec: WireSpec) => own(todo, hint, r, (_, win) => <Wires {...spec} onWin={win} />)
export const pick = (todo: string, hint: string, r: Three, q: string, options: string[], answer: number) => own(todo, hint, r, (_, win) => <Pick q={q} options={options} answer={answer} hint={hint} onRight={win} />)
// bins: [emoji, label]. items: [emoji, name, the number of its bin, hint]
export const sort = (todo: string, hint: string, r: Three, bins: [string, string][], items: [string, string, number, string][], seed = 5) =>
  own(todo, hint, r, (_, win) => <Sort seed={seed} onSorted={win} bins={bins.map(([emoji, label], i) => ({ id: String(i), emoji, label }))} items={items.map(([emoji, name, bin, h], i) => ({ id: String(i), emoji, name, bin: String(bin), hint: h }))} />)
export const order = (todo: string, hint: string, r: Three, cards: [string, string, string][], seed = 5) =>
  own(todo, hint, r, (_, win) => <Order seed={seed} onDone={win} cards={cards.map(([emoji, text, h], i) => ({ id: String(i), emoji, text, hint: h }))} />)

type FinaleSpec = { emoji: string; title: string; note: string; card: Card } & (
  | { tell: string; bench: BenchSpec }
  | { start: string; intro: string; won: string; bg: string; ink?: string; options: string[]; cases: [emoji: string, text: string, right: number, why: string][]; need: number; time?: number }
)
type GameSpec = Omit<Game, 'finale'> & { finale: FinaleSpec }
export function chapterGame({ finale, ...rest }: GameSpec): MissionPlay {
  const Play = ({ onOver }: { onOver: () => void }) =>
    'bench' in finale ? (
      <div className="space-y-3">
        <p className="rounded-2xl bg-white p-3 text-lg font-extrabold text-slate-800">{finale.emoji} {finale.tell}</p>
        <Bench {...finale.bench} onWin={onOver} />
      </div>
    ) : (
      <Rush {...finale} options={finale.options.map((label, i) => ({ id: String(i), label }))} cases={finale.cases.map(([emoji, text, right, why]) => ({ emoji, text, right: String(right), why }))} onOver={onOver} />
    )
  const game: Game = { ...rest, finale: { emoji: finale.emoji, title: finale.title, note: finale.note, Play, sum: sumOf(finale.card) } }
  return Object.assign((props: MissionProps) => <GameMission game={game} {...props} />, { game })
}

// the chapter as My school book needs it
type Rows = Parameters<typeof quiz>[0]
export const chapter = (grade: number, no: number, emoji: string, title: string, game: [emoji: string, title: string], load: () => Promise<{ default: MissionPlay }>, rows: Rows, sheet: string[]): Module => ({
  id: `c${grade}-ch${no}`, grade, no, emoji, title, topics: [], test: quiz(rows), sheet,
  mission: { emoji: game[0], title: game[1], levels: 5, load, Play: lazy(load) },
})
