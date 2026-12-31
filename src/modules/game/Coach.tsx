import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { canSpeak } from '../../narrator'
import { spokenRule } from '../../voiceLines'
import { isResting, useHearMiss, useScore } from '../score'
import { useVoice } from '../voice'
import { Meet } from './Meet'
import type { MeetPart } from './Meet'

// 🗣️ The coach of a mission level, made for students who do not read: they start playing at once.
// - The task is one short line, and it is SPOKEN as soon as it appears.
// - When a step is done, the rule comes as one big picture line (N + S = PULL), spoken too.
// - After a wrong move the reason comes at once, shown and spoken.
// - Stuck for a while? The coach says the task again and gives a hint.
// The long text is still there for those who read, but nothing depends on it.

export type Result = { rule: string; saw: string; means: string }
const STUCK = 20 // seconds without success before the coach helps

type Props = {
  step: number
  steps: number
  todo: string // one short line: what to do now
  hint: string // said when the student is stuck
  result: Result | null // the step is done
  onNext: () => void
  last: string // said on the button of the last step
  patience?: number // seconds before the hint: more for a step that needs trying out
  seen?: boolean // `todo` is not a task now: it says what was just seen, and a button goes on
  meet?: Record<number, MeetPart> // step → what the student meets BEFORE it is asked (the rule in Meet.tsx)
  children: ReactNode
}

export default function Coach({ step, steps, todo: task, hint, result, onNext, last, patience = STUCK, seen, meet, children }: Props) {
  const [met, setMet] = useState<number[]>([]) // the steps whose glimpse was seen
  const glimpse = result || met.includes(step) ? undefined : meet?.[step]
  const todo = glimpse?.todo ?? task
  const { say, quiet, toggle } = useVoice()
  const { help } = useScore()
  const [stuck, setStuck] = useState(false)
  const isLast = step === steps - 1
  const now = `${step} ${todo}`
  const [oops, setOops] = useState({ why: '', at: '' }) // the reason of the last wrong move, until the task changes
  const missed = useRef(-9999) // when it was; the task may change with the mistake itself, then the reason stays
  useHearMiss((why) => {
    if (result || !why) return
    missed.current = performance.now()
    setOops({ why, at: now })
    say(why)
  })

  // speak the task when it changes, and the rule when the step is done
  const spoken = result ? `${spokenRule(result.rule)} ${result.means}` : todo
  useEffect(() => {
    if (!result && performance.now() - missed.current < 700) return setOops((o) => ({ ...o, at: now }))
    say(spoken)
    // only when the words change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spoken, quiet])

  // stuck: after a while, say it again with a hint
  useEffect(() => {
    if (result || glimpse || seen) return
    let left = patience
    const t = setInterval(() => {
      if (isResting() || --left > 0) return // only the time in which there is something to do counts
      clearInterval(t)
      setStuck(true)
      help(`You got a hint for “${todo}”`)
      say(`${todo} ${hint}`)
    }, 1000)
    return () => {
      clearInterval(t)
      setStuck(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todo, result, step, !glimpse, seen])

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="flex gap-1.5" aria-label={`Step ${step + 1} of ${steps}`}>
          {Array.from({ length: steps }, (_, i) => <span key={i} className={`h-4 w-4 rounded-full ${i < step || (i === step && result) ? 'bg-emerald-600' : i === step ? 'bg-sky-600' : 'bg-white'}`} />)}
        </span>
        <span className="flex-1" />
        {canSpeak && (
          <>
            <button onClick={() => say(spoken)} aria-label="Say it again" className="min-h-11 min-w-11 rounded-full bg-white px-3 text-xl shadow active:scale-95">🔁</button>
            <button onClick={toggle} aria-label={quiet ? 'Turn the voice on' : 'Turn the voice off'} className="min-h-11 min-w-11 rounded-full bg-white px-3 text-xl shadow active:scale-95">{quiet ? '🔇' : '🔊'}</button>
          </>
        )}
      </div>
      {!result && (
        <div role="status" data-task={now} className={`rounded-2xl px-4 py-3 text-2xl font-extrabold text-slate-800 ${stuck ? 'animate-pulse bg-amber-300 ring-4 ring-amber-500' : 'bg-amber-200'}`}>
          {seen ? '👀' : '👉'} {todo}
          {oops.at === now && !stuck && <p className="mt-2 rounded-xl bg-white px-3 py-2 text-lg font-bold text-rose-700">✋ {oops.why}</p>}
          {stuck && <p className="mt-1 text-lg font-bold">💡 {hint}</p>}
        </div>
      )}
      {glimpse ? <Meet key={`meet${step}`} p={glimpse} onOk={() => setMet([...met, step])} /> : children}
      {result && (
        <div role="status" data-with className="space-y-2 rounded-2xl bg-white p-4">
          <p className="rounded-2xl bg-violet-100 px-4 py-3 text-center text-2xl font-extrabold text-violet-800 sm:text-3xl">{result.rule}</p>
          <p className="text-lg font-bold text-slate-700">👀 {result.saw}</p>
          <p className="text-lg font-bold text-slate-700">💡 {result.means}</p>
          <button onClick={onNext} className="min-h-14 w-full rounded-full bg-emerald-600 px-5 py-2 text-xl font-extrabold text-white shadow active:scale-95">
            {isLast ? last : 'Next ➜'}
          </button>
        </div>
      )}
    </div>
  )
}
