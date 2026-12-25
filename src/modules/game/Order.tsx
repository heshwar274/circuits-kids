import { useState } from 'react'
import { useScore } from '../score'
import { click, thud } from './sounds'
import { mixed } from './useSteps'

// 🔢 Put things in order: tap the cards one after the other. A wrong card shakes and gives a hint.
export type OrderCard = { id: string; emoji: string; text: string; hint: string } // hint: said if it is tapped too early
type Props = { cards: OrderCard[]; onDone: () => void; seed?: number }

export default function Order({ cards, onDone, seed }: Props) {
  const [n, setN] = useState(0) // how many are in place
  const [shake, setShake] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const { miss } = useScore()
  const tap = (c: OrderCard) => {
    if (cards[n].id !== c.id) {
      thud()
      miss(`You tapped “${c.text}” too early. ${c.hint}`)
      setShake(c.id)
      setTimeout(() => setShake(null), 500)
      return setNote('')
    }
    click()
    setNote('')
    setN(n + 1)
    if (n + 1 === cards.length) onDone()
  }
  const left = mixed(cards, seed).filter((c) => cards.indexOf(c) >= n)
  return (
    <div className="space-y-3">
      <ol className="space-y-2 rounded-2xl bg-white p-3">
        {cards.map((c, i) => (
          <li key={c.id} className={`flex min-h-12 items-center gap-3 rounded-xl px-3 py-1 text-lg font-extrabold ${i < n ? 'pop-in bg-emerald-100 text-slate-800' : 'border-2 border-dashed border-slate-300 text-slate-400'}`}>
            <span className="w-6 text-right">{i + 1}.</span>
            {i < n ? <><span className="text-2xl">{c.emoji}</span> {c.text}</> : '…'}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap justify-center gap-2">
        {left.map((c) => (
          <button key={c.id} onClick={() => tap(c)} className={`min-h-14 rounded-2xl border-4 border-white bg-white px-3 py-2 text-left text-lg font-extrabold text-slate-800 shadow active:scale-95 ${shake === c.id ? 'animate-bounce border-rose-500' : ''}`}>
            <span className="mr-1 text-2xl">{c.emoji}</span>
            {c.text}
          </button>
        ))}
      </div>
      {note && <p role="status" className="rounded-2xl bg-white px-4 py-2 text-lg font-bold text-rose-700">{note}</p>}
    </div>
  )
}
