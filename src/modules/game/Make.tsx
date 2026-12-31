import { useState } from 'react'
import type { ReactNode } from 'react'
import { Stage } from '../kit'
import { useVoice } from '../voice'
import type { Item } from './ModernParts'
import { sfx } from './sfx'
import { cheer, click } from './sounds'
import { Cards, Go, Note } from './ui'
import { useClock } from './useClock'

// 🔧 THE RULE (owner, 2026-12-29): the student builds the thing, uses it and sees or feels what happens, instead of a question.
// Every mix may be tried and no star is lost. It goes on when all results in `need` were seen, the bad ones too.

type Result = { id: string; short: string; tell: string; sfx?: string }
export type MakePart = {
  kind: 'make'; todo: string; hint: string; see?: string; h?: number; sfx?: string
  slots: { name?: string; cols?: 2 | 3 | 4; items: Item[] }[]
  go: string; secs: number
  steps?: number // the button is pressed so many times; `feel` = what is noticed after each time
  feel?: (pick: string[], n: number) => string
  need: string[]
  result: (pick: string[]) => Result
  draw: (pick: string[], s: number, t: number) => ReactNode // an empty string = nothing chosen yet
}

export default function Make({ p, onOk }: { p: MakePart; onOk: () => void }) {
  const steps = p.steps ?? 1
  const [pick, setPick] = useState(() => p.slots.map(() => ''))
  const [n, setN] = useState(0) // how often the button was pressed
  const [s, setS] = useState(0)
  const [felt, setFelt] = useState<string[]>([])
  const [found, setFound] = useState<Record<string, string>>({})
  const [note, setNote] = useState('')
  const { say } = useVoice()
  const over = p.need.every((id) => id in found)
  const until = (p.secs * n) / steps
  const busy = s < until
  const t = useClock((dt) => {
    if (!busy) return
    const next = Math.min(until, s + dt)
    setS(next)
    if (next < until) return
    if (p.feel) setFelt([...felt, p.feel(pick, n)])
    if (n < steps) return
    const r = p.result(pick)
    const now = { ...found, [r.id]: r.short }
    setFound(now)
    sfx(r.sfx)
    if (p.need.every((id) => id in now)) { cheer(); setNote(''); return void setTimeout(onOk, 1600) } // the coach says what was seen
    setNote(r.tell)
    say(r.tell)
  })
  const choose = (slot: number, id: string) => {
    click()
    setPick((old) => old.map((x, i) => (i === slot ? id : x)))
    setN(0); setS(0); setFelt([]); setNote('')
  }
  const names = p.slots.map((q, i) => q.items.find((x) => x.id === pick[i])?.name).filter(Boolean).join(' + ')
  const chips = Object.values(found)
  return (
    <>
      <Stage w={460} h={p.h ?? 250} label={names ? `${p.todo} ${names}` : p.todo}>{p.draw(pick, s, t)}</Stage>
      {felt.length > 0 && <div aria-live="polite" className="flex flex-wrap justify-center gap-2">{felt.map((f, i) => <span key={i} className="rounded-full bg-sky-200 px-3 py-1 text-base font-extrabold text-sky-950">{f}</span>)}</div>}
      <Note>{note}</Note>
      {p.slots.map((q, i) => (
        <div key={i} className="space-y-1">
          {q.name && <p className="text-lg font-extrabold text-slate-800">{q.name}</p>}
          <Cards cols={q.cols ?? 3} disabled={busy || over} items={q.items.map((x) => ({ ...x, on: x.id === pick[i] }))} onPick={(id) => choose(i, id)} />
        </div>
      ))}
      {!over && <Go disabled={busy || n >= steps || pick.some((x) => !x)} onClick={() => { if (!sfx(p.sfx)) click(); setN(n + 1) }}>{p.go}</Go>}
      {chips.length > 0 && <p className="rounded-2xl bg-white px-4 py-2 text-center text-base font-extrabold text-slate-800">🔎 Found {p.need.filter((id) => id in found).length} of {p.need.length}: {chips.join(' · ')}</p>}
    </>
  )
}
