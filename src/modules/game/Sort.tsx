import { useState } from 'react'
import { useScore } from '../score'
import { click, thud } from './sounds'
import { mixed } from './useSteps'

// 🗂️ A sorting game: tap a card, then tap the box it belongs in. Works with a finger, a mouse and the keyboard.
// A wrong box: the card shakes, a short hint says where to look, and it costs a star point.

export type SortItem = { id: string; emoji: string; name: string; bin: string; hint: string }
export type SortBin = { id: string; emoji: string; label: string }
type Props = { items: SortItem[]; bins: SortBin[]; onSorted: () => void; seed?: number }

export default function Sort({ items, bins, onSorted, seed }: Props) {
  const [placed, setPlaced] = useState<Record<string, string>>({})
  const [picked, setPicked] = useState<string | null>(null)
  const [shake, setShake] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const { miss } = useScore()
  const order = mixed(items, seed)
  const left = order.filter((x) => !(x.id in placed))
  const pick = (id: string) => {
    click()
    setPicked(id === picked ? null : id)
    setNote('')
  }
  const drop = (bin: string) => {
    const item = items.find((x) => x.id === picked)
    if (!item) return setNote('First tap a card, then tap its box.')
    if (item.bin !== bin) {
      thud()
      miss(`You put “${item.name}” in “${bins.find((b) => b.id === bin)?.label}”. ${item.hint}`)
      setShake(item.id)
      setTimeout(() => setShake(null), 500)
      return setNote('')
    }
    click()
    const all = { ...placed, [item.id]: bin }
    setPlaced(all)
    setPicked(null)
    setNote('')
    if (Object.keys(all).length === items.length) onSorted()
  }
  return (
    <div className="space-y-3">
      <div className={`grid gap-2 ${bins.length > 3 ? 'grid-cols-2 sm:grid-cols-4' : bins.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {bins.map((b) => (
          <button
            key={b.id}
            onClick={() => drop(b.id)}
            className={`flex min-h-28 flex-col items-center rounded-2xl border-4 border-dashed p-2 text-center transition ${picked ? 'border-amber-500 bg-amber-50 hover:bg-amber-100' : 'border-slate-300 bg-white'}`}
          >
            <span className="text-3xl">{b.emoji}</span>
            <span className="text-base font-extrabold leading-tight text-slate-800">{b.label}</span>
            <span className="mt-1 flex flex-wrap justify-center gap-1">
              {items.filter((x) => placed[x.id] === b.id).map((x) => <span key={x.id} title={x.name} className="pop-in text-2xl">{x.emoji}</span>)}
            </span>
          </button>
        ))}
      </div>
      {left.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Cards to sort">
          {left.map((x, i) => (
            <button
              key={x.id}
              aria-pressed={picked === x.id}
              onClick={() => pick(x.id)}
              className={`relative min-h-14 rounded-2xl border-4 px-3 py-2 text-lg font-extrabold shadow transition active:scale-95 ${picked === x.id ? '-translate-y-1 border-sky-600 bg-sky-100 text-sky-900' : 'border-white bg-white text-slate-800'} ${shake === x.id ? 'animate-bounce border-rose-500' : ''}`}
            >
              <span className="mr-1 text-2xl">{x.emoji}</span>
              {x.name}
              {i === 0 && !picked && Object.keys(placed).length === 0 && <span aria-hidden="true" className="absolute -bottom-3 -right-2 animate-bounce text-2xl">👆</span>}
            </button>
          ))}
        </div>
      )}
      {note && <p role="status" className="rounded-2xl bg-white px-4 py-2 text-lg font-bold text-rose-700">{note}</p>}
    </div>
  )
}
