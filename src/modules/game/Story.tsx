import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { prepare, splitSentences } from '../../narrator'
import { Stage } from '../kit'
import { useVoice } from '../voice'
import type { AskOption } from './Ask'
import { playSfx } from './sfx'
import { click } from './sounds'
import { useTelling } from './telling'

// 🎬 The back story of a chapter game, told BEFORE anything is asked: who is this, how was it when all was well,
// and what changed? One short sentence and one moving picture per step; the student makes each next thing happen
// with one big button. It can end with a question (any guess is fine, the answer is never given away); without one,
// the last button leads straight into level 1, which goes on with the same picture.

export type StoryStep = {
  text: string // one or two short sentences, also spoken
  length: number // seconds of the picture. It follows the voice; the button works when both have ended
  at?: number[] // for each sentence: the second of the picture where it belongs (otherwise shared by their length)
  go: string // the button: what the student does next
  draw: (t: number) => ReactNode // t: seconds in this step (it runs on after `length`)
  sounds?: [at: number, play: () => void][]
  sfx?: string // the real sounds of the picture (sfx.ts): 'crash@1.5' = after 1.5 seconds
}
export type StoryProps = { canSkip: boolean; onEnd: () => void }
type Props = StoryProps & {
  title: string
  steps: StoryStep[]
  ask?: { text: string; options: AskOption[]; thenSay: string; go: string }
}

const linesOf = (s: StoryStep) => (s.at ? splitSentences(s.text).map((text, i) => ({ at: s.at?.[i] ?? 0, text })) : [{ at: 0, text: s.text }])

export default function Story({ title, steps, ask, canSkip, onEnd }: Props) {
  const [at, setAt] = useState(0)
  const [guess, setGuess] = useState<string | null>(null)
  const [begun, setBegun] = useState(false)
  const { say } = useVoice()
  const asking = !!ask && at === steps.length
  const step = steps[Math.min(at, steps.length - 1)]
  const text = !asking ? step.text : guess ? ask.thenSay : ask.text
  const { t, heard, play } = useTelling((from, to) => {
    if (asking) return
    step.sounds?.forEach(([when, sound]) => from < when && to >= when && sound())
    playSfx(step.sfx, from, to)
  })
  const ready = begun && heard && t >= step.length
  // the voices of this step and all later ones: fetched while the student watches
  useEffect(() => {
    prepare([...steps.map((s) => s.text), ask?.text ?? '', ask?.thenSay ?? ''])
    // once, when the story opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const start = () => {
    click()
    setBegun(true)
    play(linesOf(steps[0]), steps[0].length)
  }
  const next = () => {
    click()
    if (!ask && at === steps.length - 1) return onEnd()
    setAt(at + 1)
    if (at + 1 < steps.length) play(linesOf(steps[at + 1]), steps[at + 1].length)
    else say(ask?.text ?? '') // the question keeps the last picture
  }
  const pick = (id: string) => {
    click()
    setGuess(id)
    say(ask?.thenSay ?? '')
  }
  const big = 'min-h-14 w-full rounded-full bg-emerald-600 px-6 py-2 text-xl font-extrabold text-white shadow transition active:scale-95 disabled:bg-slate-400'
  return (
    <section id="game-story" aria-label={title} className="dark-lab mx-auto w-full max-w-3xl scroll-mt-4 space-y-3 rounded-3xl bg-sky-200 p-3 shadow sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-extrabold text-sky-800 sm:text-2xl">🎬 {title}</h2>
        {canSkip && <button onClick={() => { click(); onEnd() }} className="min-h-11 rounded-full border-2 border-slate-300 bg-white px-4 font-extrabold text-slate-700 active:scale-95">Skip the story ➜</button>}
      </div>
      <div className="overflow-hidden rounded-2xl border-4 border-slate-800 bg-slate-900 shadow-lg">
        <Stage w={460} h={250} label={text}>{step.draw(t)}</Stage>
        <div className="flex justify-center gap-1.5 pt-2" aria-hidden="true">
          {steps.map((s, i) => <span key={s.text} className={`h-2.5 w-2.5 rounded-full ${i < at ? 'bg-emerald-500' : i === at ? 'bg-amber-300' : 'bg-slate-600'}`} />)}
        </div>
        <p aria-live="polite" className="flex min-h-20 items-center justify-center px-4 py-2 text-center text-xl font-extrabold text-amber-200 sm:text-2xl">{text}</p>
      </div>
      {!begun ? (
        <button onClick={start} className={big}>▶️ Start the story</button>
      ) : !asking ? (
        <button disabled={!ready} onClick={next} className={big}>{ready ? step.go : '👀 Watch…'}</button>
      ) : !guess ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label={ask.text}>
          {ask.options.map((o) => (
            <button key={o.id} onClick={() => pick(o.id)} className="flex min-h-20 flex-col items-center justify-center rounded-2xl border-4 border-white bg-white px-2 text-3xl shadow transition active:scale-95">
              {o.emoji}
              <span className="text-base font-extrabold leading-tight text-slate-700">{o.name}</span>
            </button>
          ))}
        </div>
      ) : (
        <button onClick={() => { click(); onEnd() }} className={big}>{ask.go}</button>
      )}
    </section>
  )
}
