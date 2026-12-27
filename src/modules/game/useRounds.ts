import { useState } from 'react'
import { useScore } from '../score'
import { cheer, thud } from './sounds'

// 🔁 Some short questions one after the other, each with one right answer: pick(id) → right: a cheer, `ok` for a moment, then the
// next one; wrong: a thud and the reason. The level shows list[n] and speaks its todo.

export function useRounds(list: readonly { right: string; wrong: string }[], onAll: () => void, pause = 1300) {
  const [n, setN] = useState(0)
  const [ok, setOk] = useState(false)
  const { miss } = useScore()
  const pick = (id: string) => {
    if (ok) return
    if (id !== list[n].right) {
      thud()
      return miss(list[n].wrong)
    }
    cheer()
    setOk(true)
    setTimeout(() => {
      if (n === list.length - 1) return onAll()
      setN(n + 1)
      setOk(false)
    }, pause)
  }
  // for the answer cards: <Cards {...r.cards(items)} />: mixed anew for each question (src/mix.ts)
  const cards = <T,>(items: T[]) => ({ items, disabled: ok, onPick: pick, ask: { right: list[n].right, row: { n, sizes: list.map(() => items.length) } } })
  return { n, ok, pick, cards }
}
