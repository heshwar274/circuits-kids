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

// 🎬 The new-style opening for a level that already has its own play: ask about the student's real life, let the cast
// try it their own way, show the 10 s "inside view" clip, then the rule. After that the student plays the level.

type Props = {
  you: Person
  expert: Person
  ask: { q: string; options: AskOption[] }
  reply: (id: string) => { text: string; good?: boolean }
  crewTodo: string
  turns: Turn[]
  clipTodo: string
  clip: (onEnd: () => void) => ReactNode
  result: Result
  children: ReactNode
}

export default function Before({ you, expert, ask, reply, crewTodo, turns, clipTodo, clip, result, children }: Props) {
  const [phase, setPhase] = useState<'ask' | 'reply' | 'crew' | 'clip' | 'rule' | 'play'>('ask')
  const [mine, setMine] = useState<string | null>(null)
  if (phase === 'play') return <>{children}</>
  const picked = ask.options.find((o) => o.id === mine)
  const r = mine ? reply(mine) : null
  const todo = { ask: ask.q, reply: 'Here is what we found.', crew: crewTodo, clip: clipTodo, rule: 'Now it is YOUR turn!' }[phase]
  return (
    <Coach step={0} steps={1} todo={todo} hint={phase === 'ask' ? 'Tap one answer.' : 'Watch and listen.'} result={phase === 'rule' ? result : null} last="▶ My turn!" onNext={() => setPhase('play')}>
      {phase === 'ask' && <Ask q={ask.q} options={ask.options} onAnswer={([id]) => { setMine(id); setPhase('reply') }} />}
      {phase === 'reply' && picked && r && <Reply you={you} expert={expert} answer={`${picked.emoji} ${picked.name}`} reply={r.text} good={r.good} onOk={() => setPhase('crew')} />}
      {phase === 'crew' && <CrewRound turns={turns} onDone={() => setTimeout(() => setPhase('clip'), 800)} />}
      {phase === 'clip' && clip(() => setPhase('rule'))}
    </Coach>
  )
}
