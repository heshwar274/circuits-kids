import { useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useFrames } from '../../components/MagnetParts'
import { Stage } from '../kit'
import { useRest } from '../score'
import { cheer, click } from './sounds'

// 🧺 Many things to try: take one from the tray, guess first, then see what really happens. Every tested thing gets
// its result on the tray, so the student builds a collection. A wrong guess costs nothing: guessing is how you learn.

export type Sample = { emoji: string; name: string; is: number; saw: string } // is: the right one of the guesses
export type ExploreSpec = {
  label: string
  guess: [q: string, ...options: string[]]
  samples: Sample[]
  need?: number // how many must be tested (all, if not said)
  scene: (i: number | null, k: number, t: number) => ReactNode // i: the thing on the bench, k: 0 → 1 the test
  h?: number
}

export default function Explore({ label, guess: [q, ...options], samples, need = samples.length, scene, h = 200, onWin }: ExploreSpec & { onWin: () => void }) {
  const [at, setAt] = useState<number | null>(null)
  const [said, setSaid] = useState<number | null>(null)
  const [k, setK] = useState(0)
  const [t, setT] = useState(0)
  const [seen, setSeen] = useState<Record<number, boolean>>({}) // tested → was the guess right?
  const won = useRef(false)
  useRest(at !== null) // trying things out is not being stuck: the hint timer waits
  useFrames((dt) => {
    setT(t + dt)
    if (at === null || said === null || k >= 1) return
    const n = Math.min(1, k + dt / 1.6)
    setK(n)
    if (n < 1) return
    const all = { ...seen, [at]: seen[at] ?? said === samples[at].is }
    setSeen(all)
    if (Object.keys(all).length >= need && !won.current) {
      won.current = true
      cheer()
      setTimeout(onWin, 2200)
    }
  })
  const take = (i: number) => { click(); setAt(i); setK(0); setSaid(null) }
  const x = at === null ? null : samples[at]
  const over = k >= 1
  const n = Object.keys(seen).length
  return (
    <div className="space-y-3">
      <Stage w={460} h={h} label={x ? `${label} On the bench: ${x.name}. ${over ? x.saw : ''}` : label}>{scene(at, k, t)}</Stage>
      {x && said === null && (
        <div className="rounded-2xl bg-white p-3">
          <p className="mb-2 text-lg font-extrabold text-slate-800">{x.emoji} {x.name}: {q}</p>
          <div role="group" aria-label="My guess" className={`grid gap-2 ${options.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>{options.map((o, i) => <button key={o} onClick={() => { click(); setSaid(i) }} className="min-h-14 rounded-2xl bg-sky-700 px-2 text-lg font-extrabold leading-tight text-white shadow active:scale-95">{o}</button>)}</div>
        </div>
      )}
      {x && over && said !== null && <p role="status" className="rounded-2xl bg-white px-4 py-2 text-lg font-bold text-slate-800"><b className="text-emerald-700">{said === x.is ? '🎯 You guessed it!' : `😮 Surprise! ${options[x.is]}.`}</b> {x.saw}</p>}
      <div className="rounded-2xl bg-white p-3">
        <p className="mb-2 text-lg font-extrabold text-slate-800">{x ? `🧺 Tested: ${n}. ${n < need ? `You need ${need}.` : 'Try the others too!'}` : '🧺 Take one:'}</p>
        <div role="group" aria-label="Things to test" className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {samples.map((s, i) => (
            <button key={s.name} aria-pressed={at === i} onClick={() => take(i)} className={`flex min-h-20 flex-col items-center justify-center rounded-2xl border-4 bg-white px-1 py-1 text-3xl active:scale-95 ${at === i ? 'border-fuchsia-600' : i in seen ? 'border-emerald-500' : 'border-slate-200'}`}>
              {s.emoji}<span className="text-sm font-extrabold leading-tight text-slate-700">{s.name}</span>
              {i in seen && <span className="text-xs font-extrabold leading-tight text-emerald-700">✅ {options[s.is]}</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
