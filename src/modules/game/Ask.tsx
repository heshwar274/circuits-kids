import { useState } from 'react'
import { useRest } from '../score'
import { click } from './sounds'

// 🙋 "About YOU": one question about the student's real life. The answer changes their own turn in the game.
// many: tap several (e.g. what you ate); otherwise one tap answers.

export type AskOption = { id: string; emoji: string; name: string }
type Props = { q: string; options: AskOption[]; many?: boolean; go?: string; onAnswer: (ids: string[]) => void }

export default function Ask({ q, options, many, go = "✅ That's me!", onAnswer }: Props) {
  const [picked, setPicked] = useState<string[]>([])
  useRest()
  const tap = (id: string) => {
    click()
    if (!many) return onAnswer([id])
    setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id])
  }
  return (
    <div className="space-y-3 rounded-3xl border-4 border-fuchsia-300 bg-gradient-to-b from-fuchsia-50 to-white p-4 shadow">
      <p className="text-sm font-extrabold uppercase tracking-wide text-fuchsia-700">🙋 About YOU</p>
      <p className="text-2xl font-extrabold text-slate-800">{q}</p>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" role="group" aria-label={q}>
        {options.map((o) => (
          <button key={o.id} aria-pressed={picked.includes(o.id)} onClick={() => tap(o.id)} className={`flex min-h-20 flex-col items-center justify-center rounded-2xl border-4 px-1 text-3xl transition active:scale-95 ${picked.includes(o.id) ? 'border-fuchsia-600 bg-fuchsia-100' : 'border-white bg-white shadow'}`}>
            {o.emoji}
            <span className="text-sm font-extrabold leading-tight text-slate-700">{o.name}</span>
          </button>
        ))}
      </div>
      {many && <button disabled={!picked.length} onClick={() => { click(); onAnswer(picked) }} className="min-h-12 w-full rounded-full bg-fuchsia-600 px-6 py-2 text-xl font-extrabold text-white shadow active:scale-95 disabled:opacity-40">{go}</button>}
    </div>
  )
}
