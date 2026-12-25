import { useState } from 'react'
import type { ReactNode } from 'react'
import { cheer, click } from './sounds'

// 👆 Test things yourself: each card needs a few taps (rub, scratch, stir, shine a torch…), and its picture
// changes as you do it. When a card is done its verdict shows. onDone when every card is done.

export type TapItem = { id: string; name: string; verdict: string; good: boolean; draw: (k: number) => ReactNode }
type Props = { items: TapItem[]; taps?: number; verb: string; onDone: () => void }

export default function TapTest({ items, taps = 3, verb, onDone }: Props) {
  const [n, setN] = useState<Record<string, number>>({})
  const tap = (id: string) => {
    const now = Math.min(taps, (n[id] ?? 0) + 1)
    const all = { ...n, [id]: now }
    setN(all)
    if (now === taps) cheer()
    else click()
    if (now === taps && items.every((x) => (all[x.id] ?? 0) >= taps)) setTimeout(onDone, 900)
  }
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {items.map((x) => {
        const k = (n[x.id] ?? 0) / taps
        const over = k >= 1
        return (
          <button key={x.id} onClick={() => tap(x.id)} disabled={over} aria-label={`${x.name}: ${over ? x.verdict : verb}`} className={`flex flex-col items-center rounded-2xl border-4 bg-white p-1.5 shadow active:scale-95 ${over ? (x.good ? 'border-emerald-500' : 'border-slate-300') : 'border-amber-300'}`}>
            <svg viewBox="0 0 120 90" className="h-24 w-full" aria-hidden="true">{x.draw(k)}</svg>
            <span className="text-base font-extrabold text-slate-800">{x.name}</span>
            <span className={`text-sm font-extrabold ${over ? (x.good ? 'text-emerald-700' : 'text-slate-500') : 'text-amber-700'}`}>{over ? x.verdict : `${verb} ${'●'.repeat(n[x.id] ?? 0)}${'○'.repeat(taps - (n[x.id] ?? 0))}`}</span>
          </button>
        )
      })}
    </div>
  )
}
