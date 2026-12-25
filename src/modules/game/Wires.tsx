import { useRef, useState } from 'react'
import type { PointerEvent, ReactNode } from 'react'
import { useFrames } from '../../components/MagnetParts'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import { cheer, click, thud } from './sounds'

// 🔌 Join things with wires by hand: pull a wire from one round point to another (or tap both). Tap a wire to take it off.

export type Dot = { id: string; x: number; y: number; name: string }
export type WireSpec = {
  label: string
  dots: Dot[]
  draw: (on: boolean, t: number, links: string[]) => ReactNode // on: the circuit works and is switched on
  judge: (links: string[]) => [ok: boolean, say: string] // a link is 'a-b', in the order of the alphabet
  go: string
  h?: number
  color?: (link: string) => string | undefined // where the colour of a wire means something (live, neutral, earth)
}
const COLORS = ['#dc2626', '#2563eb', '#16a34a', '#ea580c', '#7c3aed', '#0891b2', '#db2777', '#854d0e']

export default function Wires({ label, dots, draw, judge, go, h = 260, color, onWin }: WireSpec & { onWin: () => void }) {
  const [links, setLinks] = useState<string[]>([])
  const [from, setFrom] = useState<string | null>(null)
  const [end, setEnd] = useState<{ x: number; y: number } | null>(null)
  const [state, setState] = useState<'set' | 'bad' | 'won'>('set')
  const [t, setT] = useState(0)
  const down = useRef<string | null>(null)
  const { miss } = useScore()
  const [ok, say] = judge(links)
  const dot = (id: string) => dots.find((d) => d.id === id)!
  useFrames((dt) => setT(t + dt))
  const at = (e: PointerEvent<SVGGElement>) => {
    const m = e.currentTarget.ownerSVGElement?.getScreenCTM()
    return m ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()) : null
  }
  const join = (a: string, b: string) => {
    setFrom(null)
    if (a === b) return
    click()
    const link = [a, b].sort().join('-')
    setLinks(links.includes(link) ? links.filter((l) => l !== link) : [...links, link])
    setState('set')
  }
  const tap = (id: string) => (from ? join(from, id) : setFrom(id))
  const up = (e: PointerEvent<SVGGElement>, id: string) => {
    const p = at(e)
    const near = p && dots.find((d) => Math.hypot(d.x - p.x, d.y - p.y) < 30)
    if (down.current) {
      if (near && near.id !== id) join(id, near.id)
      else if (near) tap(id)
    }
    down.current = null
    setEnd(null)
  }
  const curve = (a: { x: number; y: number }, b: { x: number; y: number }) => `M${a.x} ${a.y}Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + 22} ${b.x} ${b.y}`
  const won = state === 'won'
  const test = () => {
    click()
    if (ok) {
      cheer()
      setState('won')
      setTimeout(onWin, 2200)
    } else {
      thud()
      miss(say)
      setState('bad')
    }
  }
  return (
    <div className="space-y-3">
      <Stage w={460} h={h} label={label}>
        {draw(won, t, links)}
        {links.map((l, i) => { const [a, b] = l.split('-'); const d = curve(dot(a), dot(b)); return (
          <g key={l} role="button" tabIndex={won ? -1 : 0} aria-label={`Take off the wire from ${dot(a).name} to ${dot(b).name}`} style={{ cursor: 'pointer' }} onClick={() => { if (!won) { click(); setLinks(links.filter((x) => x !== l)); setState('set') } }} onKeyDown={(e) => { if (e.key === 'Enter' && !won) { setLinks(links.filter((x) => x !== l)); setState('set') } }}>
            <path d={d} stroke="#fff" strokeOpacity="0" strokeWidth="20" fill="none" /><path d={d} stroke={color?.(l) ?? COLORS[i % 8]} strokeWidth="6" strokeLinecap="round" fill="none" />
            {won && <circle r="4.5" fill="#fde047" stroke="#854d0e"><animateMotion dur="1.4s" repeatCount="indefinite" path={d} /></circle>}
          </g>) })}
        {end && from && <path d={curve(dot(from), end)} stroke="#c026d3" strokeWidth="5" strokeDasharray="8 6" fill="none" />}
        {dots.map((d) => (
          <g key={d.id} role="button" tabIndex={0} data-dot={d.id} aria-label={d.name} aria-pressed={from === d.id} style={{ cursor: 'pointer' }}
            onPointerDown={(e) => { if (won) return; e.currentTarget.setPointerCapture(e.pointerId); down.current = d.id }}
            onPointerMove={(e) => { if (!down.current) return; const p = at(e); if (p && Math.hypot(p.x - d.x, p.y - d.y) > 14) { setFrom(d.id); setEnd(p) } }}
            onPointerUp={(e) => up(e, d.id)} onPointerCancel={() => { down.current = null; setEnd(null) }}
            onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !won) { e.preventDefault(); tap(d.id) } }}>
            <circle cx={d.x} cy={d.y} r={24} fill="#fff" opacity="0" />
            <circle cx={d.x} cy={d.y} r={11} fill={from === d.id ? '#c026d3' : '#fbbf24'} stroke="#1e293b" strokeWidth="3" />
          </g>
        ))}
        {!links.length && !from && <g pointerEvents="none"><text fontSize="28" textAnchor="middle">👆<animateMotion dur="2.4s" repeatCount="indefinite" path={`M${dots[0].x} ${dots[0].y + 22}L${dots[1].x} ${dots[1].y + 22}`} /></text></g>}
        {from && !end && <Txt x={230} y={h - 8} size={15}>Now the second point!</Txt>}
      </Stage>
      <div className="flex gap-2">
        <button disabled={won || !links.length} onClick={() => { click(); setLinks([]); setState('set') }} className="min-h-14 rounded-full bg-slate-200 px-5 text-lg font-extrabold text-slate-800 active:scale-95 disabled:opacity-40">🧹 Clear</button>
        <button disabled={won} onClick={test} className="min-h-14 flex-1 rounded-full bg-emerald-600 px-4 py-2 text-xl font-extrabold text-white shadow active:scale-95 disabled:opacity-50">{go}</button>
      </div>
      {state !== 'set' && <p role="status" className={`rounded-2xl bg-white px-4 py-2 text-lg font-bold ${won ? 'text-emerald-700' : 'text-rose-700'}`}>{say}</p>}
    </div>
  )
}
