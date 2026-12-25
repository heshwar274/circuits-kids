import type { ReactNode } from 'react'
import { Says } from './People'
import type { Person } from './People'
import { useTimeline } from './useTimeline'

// 👥 The cast takes turns, one after the other, by itself: each one does it their own way, and the result
// is shown under their face. scene(i, local) draws the picture of turn i, local seconds into it.

export type Turn = { p: Person; say: string; result: string; ok: boolean }
type Props = { turns: Turn[]; each?: number; scene?: (i: number, local: number) => ReactNode; onDone: () => void }

export default function CrewRound({ turns, each = 2.6, scene, onDone }: Props) {
  const t = useTimeline(each * turns.length + 0.6, onDone)
  const at = Math.min(turns.length - 1, Math.floor(t / each))
  const local = t - at * each
  const shown = turns.slice(0, at + (local > each * 0.55 ? 1 : 0))
  return (
    <div className="space-y-2">
      {scene?.(at, local)}
      {!scene && local <= each * 0.55 && <Says p={turns[at].p}>{turns[at].say}</Says>}
      {shown.map((k, i) => (
        <div key={i} className="space-y-1">
          <Says p={k.p} mood={k.ok ? 'happy' : 'sad'}>{k.say}</Says>
          <p className={`pop-in ml-14 inline-block rounded-xl border-4 px-3 py-1 text-lg font-extrabold ${k.ok ? 'border-emerald-600 text-emerald-700' : 'border-rose-500 text-rose-600'}`}>{k.result}</p>
        </div>
      ))}
    </div>
  )
}
