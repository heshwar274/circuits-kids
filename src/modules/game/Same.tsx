import { useEffect } from 'react'
import { click } from './sounds'
import type { StripStep } from './Strip'
import { useTelling } from './telling'

// 🏠 The end of a chapter: the story and something from the student's own life, side by side, row by row.
// The rows come while the voice speaks; the button works when both are finished.

type Props = {
  title: string
  text: string // spoken
  heads: [left: string, right: string]
  steps: readonly StripStep[]
  rows: [left: string, right: string][] // one for each step
  go: string
  onOk: () => void
}

export default function Same({ title, text, heads, steps, rows, go, onOk }: Props) {
  const { t, heard, play } = useTelling()
  useEffect(() => {
    play([{ at: 0, text }], 5.4)
  }, [play, text])
  const n = Math.floor(t / 0.9)
  return (
    <div className="space-y-3 rounded-3xl bg-white p-3 shadow sm:p-4">
      <p className="text-center text-2xl font-extrabold text-violet-800">{title}</p>
      <div className="grid grid-cols-[4.5rem_1fr_1fr] gap-1.5 text-center text-base font-extrabold text-slate-800 sm:text-lg">
        <span /><span className="rounded-xl bg-blue-100 px-1 py-1">{heads[0]}</span><span className="rounded-xl bg-orange-100 px-1 py-1">{heads[1]}</span>
        {steps.map(([emoji, name], i) => (
          <div key={name} className={`contents ${i < n ? '' : 'invisible'}`}>
            <span className="flex flex-col items-center justify-center rounded-xl bg-amber-200 py-1 text-xl leading-tight">{emoji}<span className="text-sm">{name}</span></span>
            <span className="flex items-center justify-center rounded-xl bg-blue-50 px-1 py-2 leading-tight">{rows[i][0]}</span>
            <span className="flex items-center justify-center rounded-xl bg-orange-50 px-1 py-2 leading-tight">{rows[i][1]}</span>
          </div>
        ))}
      </div>
      <button disabled={!heard || n < steps.length} onClick={() => { click(); onOk() }} className="min-h-14 w-full rounded-full bg-emerald-600 px-6 py-2 text-xl font-extrabold text-white shadow active:scale-95 disabled:opacity-40">{go}</button>
    </div>
  )
}
