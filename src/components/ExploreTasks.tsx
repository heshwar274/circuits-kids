import { useEffect, useState } from 'react'
import { useSaid } from '../modules/voice'
import { Card } from './MustTry'
import type { ExploreTask } from '../exploreTasks'

// 🔧 The explore tasks of Chapters 1 and 2 (exploreTasks.ts): do it on the board → why.

// what to do now, inside Volt's box on the board
export function ExploreBox({ t, no, of, seen, warning, onShow }: { t: ExploreTask; no: number; of: number; seen: number[]; warning: string | null; onShow: () => void }) {
  useSaid(t.todo)
  const done = seen.length === t.moments.length
  const [stuck, setStuck] = useState(0) // 1 = the hint, 2 = Volt may show it
  useEffect(() => {
    if (done || stuck === 2) return
    const timer = setTimeout(() => setStuck(stuck + 1), stuck ? 40_000 : 20_000)
    return () => clearTimeout(timer)
  }, [done, stuck])
  return (
    <div aria-live="polite">
      <p className="text-xs font-extrabold uppercase tracking-wide text-green-700">🔧 Explore task {no + 1} of {of}</p>
      {done ? (
        <p className="text-green-800">👀 You did it! Look what happens…</p>
      ) : (
        <>
          <p>{t.todo}</p>
          {t.moments.length > 1 && (
            <p className="mt-1 flex flex-wrap gap-x-3 text-sm text-slate-600">
              {t.moments.map((m, i) => (
                <span key={m.label}>{seen.includes(i) ? '✅' : '⬜'} {m.label}</span>
              ))}
            </p>
          )}
          {warning && <p className="mt-1 text-sm text-rose-700">{warning}</p>}
          {stuck > 0 && <p className="mt-1 rounded-xl bg-amber-100 px-2 py-1 text-sm text-amber-900">💡 {t.hint}</p>}
          {stuck > 1 && (
            <button onClick={onShow} className="pointer-events-auto mt-2 block rounded-full bg-amber-300 px-3 py-1.5 text-sm font-extrabold text-amber-950 shadow hover:bg-amber-200">
              🤖 Volt, build it for me
            </button>
          )}
        </>
      )}
    </div>
  )
}

export function ExploreWhy({ t, no, of, onNext }: { t: ExploreTask; no: number; of: number; onNext: () => void }) {
  useSaid(t.why)
  return (
    <Card label="What happened">
      <p className="font-extrabold text-green-700">🔧 Explore task {no + 1} of {of}</p>
      <h2 className="text-2xl font-extrabold text-sky-700">✅ You did it!</h2>
      <p className="mt-2 text-lg font-extrabold text-slate-800">💡 {t.why}</p>
      <p className="mt-1 text-sm font-bold text-slate-600">Volt puts your circuit back the way it was.</p>
      <button onClick={onNext} autoFocus className="mt-3 rounded-full bg-green-700 px-6 py-3 text-lg font-extrabold text-white shadow hover:bg-green-600">
        {no === of - 1 ? 'Finish ➜' : 'Next task ➜'}
      </button>
    </Card>
  )
}
