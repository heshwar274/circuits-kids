import { useEffect, useRef, useState } from 'react'
import WhyStars from './WhyStars'
import { starText, whyLine } from './score'
import type { Slip } from './score'
import { useVoice } from './voice'
import { spokenStars, spokenSum } from '../voiceLines'

// ⭐ After a level, lab or game: what it was about and what you learnt, in short, read aloud.
// Every button stays locked for `wait` seconds (30 the first time, 5 on a replay), so nobody taps past it.

export type Summary = {
  title: string // "Level 2 done!"
  concept: string // the idea of the chapter that the game taught, in 1 to 4 words
  short: string // that idea in one short sentence
  did: string // what the game or experiment was about
  learnt: string[] // what you learnt, one short line each
  real: string // where this happens in real life
}

type Props = Summary & { next: string; onNext: () => void; onAgain?: () => void; stars?: number; slips?: Slip[]; wait?: number }

export default function DonePopup({ title, concept, short, did, learnt, real, next, onNext, onAgain, stars, slips, wait = 30 }: Props) {
  const [left, setLeft] = useState(wait)
  const { say } = useVoice()
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // a hint is only counted here: its text is the whole task again
    const why = stars !== undefined && slips ? `${spokenStars(stars)} ${whyLine(slips)} ${slips.find((s) => s.kind === 'miss')?.text ?? ''} ` : ''
    say(`${title} ${why}${spokenSum({ concept, short, learnt, real })}`)
    box.current?.focus()
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(t)
    // once, when the pop-up opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const ready = left === 0
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-3">
      <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="done-title" className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl outline-none sm:p-6">
        <h2 id="done-title" className="text-center text-3xl font-extrabold text-emerald-600">{title}</h2>
        {stars !== undefined && <p className="mt-1 text-center text-4xl" aria-label={`${stars} of 3 stars`}>{starText(stars)}</p>}
        {stars !== undefined && <div className="mt-2"><WhyStars stars={stars} slips={slips} /></div>}
        <div className="pop-in mt-4 rounded-2xl border-4 border-violet-400 bg-violet-100 p-4 text-center shadow-lg">
          <p className="text-base font-extrabold text-violet-700">🃏 New concept card: what you learnt</p>
          <p className="text-3xl font-extrabold text-violet-900">{concept}</p>
          <p className="mt-1 text-xl font-bold text-slate-800">{short}</p>
        </div>
        <ul className="mt-3 space-y-1 px-1">
          {learnt.map((x) => <li key={x} className="text-lg font-bold text-slate-700">✓ {x}</li>)}
        </ul>
        <p className="mt-3 rounded-2xl bg-sky-100 p-3 text-base font-bold text-slate-700">🎮 <b className="font-extrabold">The game:</b> {did}</p>
        <p className="mt-2 rounded-2xl bg-amber-100 p-3 text-base font-bold text-slate-700">🌍 <b className="font-extrabold">In real life:</b> {real}</p>
        <button
          disabled={!ready}
          onClick={onNext}
          className="mt-5 min-h-14 w-full rounded-full bg-emerald-600 px-5 py-2 text-xl font-extrabold text-white shadow transition active:scale-95 disabled:bg-slate-300 disabled:text-slate-600"
        >
          {ready ? next : `⏳ Read and listen… ${left}`}
        </button>
        {onAgain && (
          <button disabled={!ready} onClick={onAgain} className="mt-2 min-h-12 w-full rounded-full border-2 border-slate-300 bg-white px-5 py-2 text-lg font-extrabold text-slate-700 transition active:scale-95 disabled:opacity-40">
            🔁 Play again
          </button>
        )}
        {!ready && (
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
            <div className="h-2 rounded-full bg-emerald-500 transition-all duration-1000" style={{ width: `${((wait - left) / wait) * 100}%` }} />
          </div>
        )}
      </div>
    </div>
  )
}
