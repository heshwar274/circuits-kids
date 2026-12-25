import { useState } from 'react'
import type { ReactNode } from 'react'
import Ask from './Ask'
import type { AskOption } from './Ask'
import Coach from './Coach'
import type { Result } from './Coach'
import CrewRound from './CrewRound'
import type { Turn } from './CrewRound'
import type { Person } from './People'
import Reply from './Reply'
import { YOU } from './cast'
import { useSteps } from './useSteps'

// 🎬 A whole level in the agreed style: ask about the student's real life → the cast tries, each their own way →
// a 10 s "inside view" clip → the rule. Then the student plays: one or more plays, each with its own task and rule.
// A play gets the student's own answer (mine), so their real life can change their turn.

export type PlayStep = { todo: string; hint: string; result: Result; view: (mine: string, win: () => void) => ReactNode }
type Props = {
  onDone: () => void
  expert: Person
  ask: { q: string; options: AskOption[] }
  reply: string | Record<string, string> // one answer for all, or one for each option
  crewTodo: string
  turns: Turn[]
  chart?: ReactNode // compares the cast, below the clip
  clipTodo: string
  clip: (onEnd: () => void) => ReactNode
  rule: Result
  plays: PlayStep[]
}

export default function TeamLevel({ onDone, expert, ask, reply, crewTodo, turns, chart, clipTodo, clip, rule, plays }: Props) {
  const { step, done, finish, next } = useSteps(1 + plays.length, onDone)
  const [phase, setPhase] = useState<'ask' | 'reply' | 'crew' | 'clip'>('ask')
  const [mine, setMine] = useState('')
  const picked = ask.options.find((o) => o.id === mine)
  const play = step > 0 ? plays[step - 1] : null
  const todo = play ? play.todo : { ask: ask.q, reply: 'Listen to this.', crew: crewTodo, clip: clipTodo }[phase]
  return (
    <Coach step={step} steps={1 + plays.length} todo={todo} hint={play ? play.hint : phase === 'ask' ? 'Tap one answer.' : 'Watch and listen.'} result={done ? (play ? play.result : rule) : null} last="⭐ Finish the level" patience={play ? 45 : undefined} onNext={next}>
      {!play && phase === 'ask' && <Ask q={ask.q} options={ask.options} onAnswer={([id]) => { setMine(id); setPhase('reply') }} />}
      {!play && phase === 'reply' && picked && <Reply you={YOU} expert={expert} answer={`${picked.emoji} ${picked.name}`} reply={typeof reply === 'string' ? reply : reply[mine]} onOk={() => setPhase('crew')} />}
      {!play && phase === 'crew' && <CrewRound turns={turns} onDone={() => setTimeout(() => setPhase('clip'), 800)} />}
      {!play && phase === 'clip' && <>{clip(() => finish(0))}{chart}</>}
      {play && <div key={step} className="space-y-3">{play.view(mine, () => finish(step))}</div>}
    </Coach>
  )
}
