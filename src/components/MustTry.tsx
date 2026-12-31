import { useEffect, useState } from 'react'
import WhatIfPicture from './WhatIfPicture'
import { useVoice } from '../modules/voice'
import { pictureOf } from '../mustTry'
import type { Tries, Try } from '../mustTry'
import { mixOrder, PAGE_SEED } from '../mix'

// 🔬 The three screens of one must-try experiment: guess → do it → why.

function Card({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div role="dialog" aria-modal="true" aria-label={label} className="fixed inset-0 z-40 flex overflow-y-auto bg-sky-900/40 p-3">
      <div className="m-auto flex w-full max-w-lg flex-col items-center rounded-3xl border-4 border-yellow-300 bg-white p-4 text-center shadow-2xl">{children}</div>
    </div>
  )
}
const Counter = ({ no, of }: { no: number; of: number }) => (
  <p className="font-extrabold text-amber-700">🔬 Experiment {no + 1} of {of}</p>
)
// say the task aloud when it appears
function useSaid(text: string) {
  const { say } = useVoice()
  useEffect(() => say(text), [text]) // eslint-disable-line react-hooks/exhaustive-deps
}

export function TryGuess({ tries, no, onGuess, onExit }: { tries: Tries; no: number; onGuess: (option: number) => void; onExit: () => void }) {
  const t = tries.list[no]
  useSaid(t.ask)
  return (
    <Card label={t.title}>
      <Counter no={no} of={tries.list.length} />
      <h2 className="mb-2 mt-1 text-xl font-extrabold text-sky-700">{t.ask}</h2>
      <WhatIfPicture pic={pictureOf(tries.start, t)} shown={false} />
      <p className="mt-2 font-bold text-slate-600">What do you think? A wrong guess costs nothing.</p>
      <div className="mt-2 grid w-full gap-2">
        {mixOrder(t.options, t.answer, PAGE_SEED, { n: no, sizes: tries.list.map((x) => x.options.length) }).map((i) => (
          <button key={i} onClick={() => onGuess(i)} className="rounded-2xl border-4 border-sky-200 bg-sky-50 px-4 py-2.5 text-lg font-extrabold text-slate-700 hover:border-sky-400">
            {t.options[i]}
          </button>
        ))}
      </div>
      <button onClick={onExit} className="mt-3 rounded-full px-4 py-2 text-sm font-extrabold text-slate-600 hover:bg-slate-100">🏠 Exit</button>
    </Card>
  )
}

// what to do now, inside Volt's box on the board
export function TryTask({ t, no, of, seen, warning, onHelp }: { t: Try; no: number; of: number; seen: boolean; warning: string | null; onHelp: () => void }) {
  useSaid(t.todo)
  const [stuck, setStuck] = useState(0) // 1 = the hint, 2 = Volt may do it
  useEffect(() => {
    if (seen || stuck === 2) return
    const timer = setTimeout(() => setStuck(stuck + 1), stuck ? 25_000 : 20_000)
    return () => clearTimeout(timer)
  }, [seen, stuck])
  return (
    <div aria-live="polite">
      <p className="text-xs font-extrabold uppercase tracking-wide text-amber-700">🔬 Experiment {no + 1} of {of}</p>
      {seen ? (
        <p className="text-green-800">👀 You did it! Watch what happens…</p>
      ) : (
        <>
          <p>{t.todo}</p>
          {warning && <p className="mt-1 text-sm text-rose-700">{warning}</p>}
          {stuck > 0 && <p className="mt-1 rounded-xl bg-amber-100 px-2 py-1 text-sm text-amber-900">💡 {t.hint}</p>}
          {stuck > 1 && (
            <button onClick={onHelp} className="pointer-events-auto mt-2 block rounded-full bg-amber-300 px-3 py-1.5 text-sm font-extrabold text-amber-950 shadow hover:bg-amber-200">
              🤖 Volt, do it for me
            </button>
          )}
        </>
      )}
    </div>
  )
}

export function TrySeen({ tries, no, guess, onNext }: { tries: Tries; no: number; guess: number; onNext: () => void }) {
  const t = tries.list[no]
  const right = guess === t.answer
  const last = no === tries.list.length - 1
  useSaid(t.why)
  return (
    <Card label="What happened">
      <Counter no={no} of={tries.list.length} />
      <h2 className="text-2xl font-extrabold text-sky-700">{right ? '🎯 You guessed it!' : '😮 A surprise!'}</h2>
      {!right && <p className="font-bold text-slate-600">You guessed “{t.options[guess]}”. It was “{t.options[t.answer]}”.</p>}
      <div className="mt-2 flex w-full justify-center"><WhatIfPicture pic={pictureOf(tries.start, t)} shown /></div>
      <p className="mt-2 text-lg font-extrabold text-slate-800">💡 {t.why}</p>
      <p className="mt-1 text-sm font-bold text-slate-600">Volt puts your circuit back the way it was.</p>
      <button onClick={onNext} autoFocus className="mt-3 rounded-full bg-green-700 px-6 py-3 text-lg font-extrabold text-white shadow hover:bg-green-600">
        {last ? 'Finish ➜' : 'Next experiment ➜'}
      </button>
    </Card>
  )
}
