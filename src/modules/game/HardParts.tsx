import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Stage } from '../kit'
import { useScore } from '../score'
import type { Item } from './ModernParts'
import { cheer, click, thud } from './sounds'
import { Cards, Go } from './ui'
import { useClock } from './useClock'

// 🎓 The harder parts for Classes 8 to 10: here nobody can guess. Type a number, tick EVERYTHING that is true, put things in order.
// k goes from 0 to 1 after the right answer. Each wrong answer is explained; `traps` name the typical mistakes.

type Told = { todo: string; hint: string; h?: number; draw: (k: number, t: number) => ReactNode }
export type NumPart = Told & { kind: 'num'; answer: number; near?: number; unit: string; wrong: string; traps?: { at: number; wrong: string }[] }
export type AllPart = Told & { kind: 'all'; items: Item[]; cols?: 2 | 3 | 4; wrong: string } // an item with `wrong` is false; `wrong` of the part: some are missing
export type SortPart = Told & { kind: 'sort'; items: Item[]; show: string[]; cols?: 2 | 3 | 4; wrong: string } // items in the right order, `show` = the ids as they are shown

const PAUSE = 1.8
function useWin(onOk: () => void) {
  const [s, setS] = useState(-1)
  const t = useClock((dt) => {
    if (s < 0 || s >= PAUSE) return
    setS(s + dt)
    if (s + dt >= PAUSE) onOk()
  })
  return { t, k: s < 0 ? 0 : Math.min(1, s / 1.2), won: s >= 0, win: () => { cheer(); setS(0) } }
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '−', '0', '.']
export function Num({ p, onOk }: { p: NumPart; onOk: () => void }) {
  const [text, setText] = useState('')
  const [old, setOld] = useState(false) // a checked, wrong number: the next key starts a new one
  const { miss } = useScore()
  const { t, k, won, win } = useWin(onOk)
  const press = (key: string) => {
    if (won) return
    click()
    const now = old ? '' : text
    setOld(false)
    if (key === '⌫') return setText(now.slice(0, -1))
    if (key === '−') return setText(now.startsWith('−') ? now.slice(1) : `−${now}`)
    if ((key === '.' && now.includes('.')) || now.length > 8) return
    setText(now + key)
  }
  const value = Number(text.replace('−', '-'))
  const ready = /\d/.test(text) && !old
  const check = () => {
    if (won || !ready) return
    const same = (a: number) => Math.abs(value - a) <= (p.near ?? 0) + 1e-9
    if (same(p.answer)) return win()
    thud()
    setOld(true)
    miss(p.traps?.find((x) => same(x.at))?.wrong ?? p.wrong)
  }
  // a real keyboard works too
  const keys = useRef({ press, check })
  useEffect(() => { keys.current = { press, check } })
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (/^\d$/.test(e.key) || e.key === '.') keys.current.press(e.key)
      else if (e.key === ',') keys.current.press('.')
      else if (e.key === '-') keys.current.press('−')
      else if (e.key === 'Backspace') keys.current.press('⌫')
      else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) keys.current.check()
    }
    addEventListener('keydown', down)
    return () => removeEventListener('keydown', down)
  }, [])
  return (
    <>
      <Stage w={460} h={p.h ?? 210} label={p.todo}>{p.draw(k, t)}</Stage>
      <div className="mx-auto max-w-sm space-y-2">
        <output aria-label="Your answer" className={`flex min-h-14 items-center justify-center gap-2 rounded-2xl border-4 bg-white text-3xl font-extrabold ${won ? 'border-emerald-500 text-emerald-700' : old ? 'border-rose-400 text-rose-700' : 'border-sky-300 text-slate-800'}`}><span>{text || '?'}</span><span className="text-xl text-slate-500">{p.unit}</span></output>
        {!won && (
          <>
            <div className="grid grid-cols-6 gap-1.5">{KEYS.map((x) => <button key={x} aria-label={`Key ${x === '−' ? 'minus' : x === '.' ? 'point' : x}`} onClick={() => press(x)} className="min-h-12 rounded-xl bg-white text-2xl font-extrabold text-slate-800 shadow active:scale-95">{x}</button>)}</div>
            <div className="grid grid-cols-[1fr_3fr] gap-1.5"><button aria-label="Delete" onClick={() => press('⌫')} className="min-h-14 rounded-full bg-white text-2xl font-extrabold text-slate-800 shadow active:scale-95">⌫</button><Go disabled={!ready} onClick={check}>✔ Check</Go></div>
          </>
        )}
      </div>
    </>
  )
}

export function All({ p, onOk }: { p: AllPart; onOk: () => void }) {
  const [on, setOn] = useState<string[]>([])
  const { miss } = useScore()
  const { t, k, won, win } = useWin(onOk)
  const check = () => {
    const bad = p.items.find((x) => x.wrong && on.includes(x.id))
    if (bad?.wrong) { thud(); setOn(on.filter((x) => x !== bad.id)); return miss(bad.wrong) }
    if (p.items.some((x) => !x.wrong && !on.includes(x.id))) { thud(); return miss(p.wrong) }
    win()
  }
  return (
    <>
      <Stage w={460} h={p.h ?? 210} label={p.todo}>{p.draw(k, t)}</Stage>
      <Cards ask={{}} cols={p.cols ?? 2} disabled={won} items={p.items.map((x) => ({ ...x, on: on.includes(x.id) }))} onPick={(id) => { click(); setOn(on.includes(id) ? on.filter((x) => x !== id) : [...on, id]) }} />
      {!won && <Go disabled={!on.length} onClick={check}>✔ Check</Go>}
    </>
  )
}

export function Sort({ p, onOk }: { p: SortPart; onOk: () => void }) {
  const [n, setN] = useState(0)
  const { miss } = useScore()
  const { t, k, won, win } = useWin(onOk)
  const place = (id: string) => p.items.findIndex((x) => x.id === id)
  const pick = (id: string) => {
    const at = place(id)
    if (at < n) return
    if (at > n) { thud(); return miss(p.items[at].wrong ?? p.wrong) }
    click()
    setN(n + 1)
    if (n + 1 === p.items.length) win()
  }
  return (
    <>
      <Stage w={460} h={p.h ?? 210} label={p.todo}>{p.draw(k, t)}</Stage>
      <Cards cols={p.cols ?? 2} disabled={won} items={p.show.map((id) => ({ ...p.items[place(id)], on: place(id) < n, sub: place(id) < n ? `number ${place(id) + 1}` : undefined }))} onPick={pick} />
    </>
  )
}
