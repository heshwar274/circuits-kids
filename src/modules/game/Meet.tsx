import { useState } from 'react'
import type { ReactNode } from 'react'
import { Stage } from '../kit'
import { useRest } from '../score'
import { useVoice } from '../voice'
import { click } from './sounds'
import { Go } from './ui'
import { useClock } from './useClock'

// 👋 Meet it first. THE RULE (owner, 2026-12-28): no new word, sign, unit or formula is asked before the student has seen what it is.
// One button per new thing. A tap shows it in a short moving picture with ONE sentence. When all are seen, the level goes on. Nothing to get wrong here.
// k goes from 0 to 1 while the picture tells it, t = seconds.
export type MeetItem = { name: string; say: string; draw: (k: number, t: number) => ReactNode }
export type MeetPart = { kind: 'meet'; todo: string; items: MeetItem[]; secs?: number; h?: number }
// where the glimpses belong: 'level.step.part', counted from 1 like in the picture sheets; the glimpse comes just before that part
export type Meets = Record<string, MeetPart>

export function Meet({ p, onOk }: { p: MeetPart; onOk: () => void }) {
  const [at, setAt] = useState(-1)
  const [seen, setSeen] = useState<number[]>([])
  const [s, setS] = useState(0)
  const { say } = useVoice()
  const secs = p.secs ?? 2.6
  const playing = at >= 0 && s < secs
  useRest(playing)
  const t = useClock((dt) => { if (playing) setS(s + dt) })
  const it = p.items[Math.max(0, at)]
  const all = seen.length === p.items.length
  const open = (i: number) => { click(); setAt(i); setS(0); if (!seen.includes(i)) setSeen([...seen, i]); say(p.items[i].say) }
  return (
    <>
      <Stage w={460} h={p.h ?? 210} label={at < 0 ? p.todo : it.say}>{it.draw(at < 0 ? 0 : Math.min(1, s / secs), t)}</Stage>
      <p aria-live="polite" className="flex min-h-16 items-center justify-center rounded-2xl bg-white px-4 py-2 text-center text-lg font-extrabold text-slate-800">{at < 0 ? '👇 Tap each one and look.' : it.say}</p>
      <div className={`grid gap-2 ${p.items.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {p.items.map((x, i) => <button key={x.name} aria-pressed={i === at} onClick={() => open(i)} className={`min-h-14 rounded-2xl border-4 px-2 py-1 text-base font-extrabold leading-tight transition active:scale-95 ${i === at ? 'border-amber-400 bg-amber-100 text-amber-900' : seen.includes(i) ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-white bg-white text-slate-700 shadow'}`}>{seen.includes(i) ? '✓ ' : ''}{x.name}</button>)}
      </div>
      {all && <Go disabled={playing} onClick={() => { click(); onOk() }}>I have seen them ➜</Go>}
    </>
  )
}
