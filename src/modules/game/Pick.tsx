import { useState } from 'react'
import { useScore } from '../score'
import { click, thud } from './sounds'
import { mixOrder, useSeed } from '../../mix'

// ❓ One question, big answer buttons. A wrong tap costs a slip and says why; the right one calls onRight.

type Props = { q: string; options: string[]; answer: number; hint: string; onRight: () => void }

export default function Pick({ q, options, answer, hint, onRight }: Props) {
  const [picked, setPicked] = useState<number | null>(null)
  const { miss } = useScore()
  const right = picked === answer
  const seed = useSeed()
  const pick = (i: number) => {
    if (right) return
    setPicked(i)
    if (i === answer) {
      click()
      onRight()
    } else {
      thud()
      miss(`You tapped “${options[i]}”. ${hint}`)
    }
  }
  return (
    <div className="space-y-2 rounded-2xl bg-white p-3">
      <p className="text-xl font-extrabold text-slate-800">{q}</p>
      {mixOrder(options, answer, seed).map((i) => (
        <button key={i} onClick={() => pick(i)} className={`block min-h-12 w-full rounded-2xl border-4 px-4 py-2 text-left text-lg font-extrabold active:scale-[0.99] ${picked === i ? (i === answer ? 'border-emerald-600 bg-emerald-100' : 'border-rose-500 bg-rose-50') : 'border-slate-200 bg-white'} text-slate-800`}>{options[i]}</button>
      ))}
      {picked !== null && !right && <p role="status" className="text-lg font-bold text-rose-700">Not quite. {hint}</p>}
    </div>
  )
}
