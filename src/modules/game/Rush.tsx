import { useState } from 'react'
import type { ReactNode } from 'react'
import { useFrames } from '../../components/MagnetParts'
import { Stage, Txt } from '../kit'
import { cheer, click, thud } from './sounds'

// ⏱️ A finale: cases arrive one after the other, and each one must be decided in time.
// `need` right answers win it. After every case the student hears what was right, and why.

export type Case = { emoji: string; text: string; right: string; why: string; scene?: (t: number) => ReactNode }
type Props = { start: string; intro: string; won: string; options: { id: string; label: string }[]; cases: Case[]; need: number; time?: number; bg: string; ink?: string; onOver: () => void }

export default function Rush({ start, intro, won, options, cases, need, time = 12, bg, ink = '#f8fafc', onOver }: Props) {
  const [at, setAt] = useState(-1)
  const [t, setT] = useState(0)
  const [right, setRight] = useState(0)
  const [reply, setReply] = useState<{ ok: boolean; text: string } | null>(null) // shown between two cases: the clock stands still
  const [over, setOver] = useState(false)
  const c = cases[Math.max(0, at)]
  const name = (id: string) => options.find((o) => o.id === id)?.label ?? id
  const settle = (ok: boolean, text: string) => {
    if (ok) click()
    else thud()
    setRight(right + (ok ? 1 : 0))
    setReply({ ok, text })
  }
  useFrames((dt) => {
    if (at < 0 || over) return
    setT(t + dt)
    if (!reply && t + dt >= time) settle(false, `⏰ Too slow! ${name(c.right)}. ${c.why}`)
  })
  const answer = (id: string) => settle(id === c.right, id === c.right ? `✅ Right! ${c.why}` : `❌ It was: ${name(c.right)}. ${c.why}`)
  const go = () => {
    setReply(null)
    setT(0)
    if (at + 1 < cases.length) return setAt(at + 1)
    setOver(true)
    if (right >= need) {
      cheer()
      onOver()
    } else thud()
  }
  const begin = () => {
    click()
    setAt(0)
    setT(0)
    setRight(0)
    setReply(null)
    setOver(false)
  }
  const playing = at >= 0 && !over
  const left = Math.max(0, 1 - t / time)
  return (
    <div className="space-y-3">
      <Stage w={460} h={200} label={playing ? c.text : intro}>
        <rect width={460} height={200} fill={bg} />
        {playing && (
          <>
            {c.scene ? c.scene(t) : <text x={230} y={135} fontSize="74" textAnchor="middle">{c.emoji}</text>}
            {!reply && <rect x={80} y={34} width={300 * left} height={10} rx={5} fill={left > 0.3 ? '#22c55e' : '#ef4444'} />}
            <Txt x={230} y={24} size={14} fill={ink}>{at + 1} of {cases.length} · ✅ {right} (you need {need})</Txt>
          </>
        )}
        {!playing && <text x={230} y={90} fontSize="46" textAnchor="middle">{over && right < need ? '😮' : over ? '🏆' : '⏱️'}</text>}
        {!playing && <Txt x={230} y={140} size={18} fill={ink}>{over ? `${right} of ${cases.length} right. ${right >= need ? won : 'Try again!'}` : intro}</Txt>}
      </Stage>
      {playing && <p className="rounded-2xl bg-white px-4 py-3 text-center text-xl font-extrabold text-slate-800">{c.text}</p>}
      {playing && !reply && <div className={`grid gap-2 ${options.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>{options.map((o) => <button key={o.id} onClick={() => answer(o.id)} className="min-h-16 rounded-2xl bg-sky-700 px-2 text-lg font-extrabold leading-tight text-white shadow active:scale-95">{o.label}</button>)}</div>}
      {playing && reply && (
        <>
          <p role="status" className={`rounded-2xl bg-white px-4 py-3 text-lg font-bold ${reply.ok ? 'text-emerald-700' : 'text-rose-700'}`}>{reply.text}</p>
          <button onClick={go} className="min-h-14 w-full rounded-full bg-emerald-600 px-6 py-2 text-xl font-extrabold text-white shadow active:scale-95">Next ➜</button>
        </>
      )}
      {(at < 0 || (over && right < need)) && <button onClick={begin} className="min-h-14 w-full rounded-full bg-emerald-600 px-6 py-2 text-xl font-extrabold text-white shadow active:scale-95">{over ? '🔁 Try again' : start}</button>}
    </div>
  )
}
