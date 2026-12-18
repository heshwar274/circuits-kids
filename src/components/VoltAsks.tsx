import { useState } from 'react'
import type { Question } from '../codeQuestion'
import { ding } from '../ding'
import Mascot from './Mascot'

// 🤔 One easy question after Volt helped. A wrong answer only shows the meaning: try again, nothing is lost.
export function VoltAsks({ q, onTry, onDone }: { q: Question; onTry: (right: boolean) => void; onDone: () => void }) {
  const [wrong, setWrong] = useState<string[]>([])
  const [right, setRight] = useState(false)
  const pick = (o: string) => {
    if (right || wrong.includes(o)) return
    onTry(o === q.right)
    if (o === q.right) {
      ding()
      setRight(true)
    } else setWrong([...wrong, o])
  }
  return (
    <div role="dialog" aria-label="Volt asks" className="fixed inset-0 z-50 flex overflow-y-auto bg-sky-900/50 p-4">
      <div className="m-auto w-full max-w-md rounded-3xl border-4 border-amber-300 bg-white p-5 text-center shadow-2xl">
        <div className="flex items-center gap-3 text-left">
          <Mascot happy={right} small />
          <p className="font-extrabold text-sky-800">{right ? 'Yes! Now you know it too. 🎉' : `I helped you. Now you help me: ${q.ask}`}</p>
        </div>
        <p className="mt-3 overflow-x-auto whitespace-pre rounded-xl bg-slate-900 px-3 py-2 font-mono text-sm font-bold text-green-300">{q.about}</p>
        <div className="mt-3 space-y-2">
          {q.options.map((o) => (
            <button
              key={o}
              onClick={() => pick(o)}
              disabled={right || wrong.includes(o)}
              className={`block w-full rounded-2xl border-2 px-4 py-2.5 text-left font-bold ${
                right && o === q.right
                  ? 'border-emerald-400 bg-emerald-100 text-emerald-900'
                  : wrong.includes(o)
                    ? 'border-slate-200 bg-slate-100 text-slate-400 line-through'
                    : 'border-sky-200 bg-sky-50 text-sky-900 hover:border-sky-400 disabled:opacity-60'
              }`}
            >
              {o}
            </button>
          ))}
        </div>
        {wrong.length > 0 && !right && <p className="mt-3 rounded-2xl bg-amber-50 px-3 py-2 font-bold text-amber-900">Not that one. Look: {q.why} Try again!</p>}
        {right && (
          <button onClick={onDone} className="mt-4 rounded-full bg-emerald-500 px-6 py-2.5 font-extrabold text-white shadow hover:bg-emerald-400">
            Go on ➜
          </button>
        )}
      </div>
    </div>
  )
}
