import { useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react'
import { useFrames } from '../../components/MagnetParts'
import { Stage } from '../kit'
import { useRest, useScore } from '../score'
import { cheer, click, thud } from './sounds'
import { range, within } from './tools'

// 🖐️ A bench with real things to touch, no sliders: turn a knob, drag a thing along its path, take a thing from the
// shelf, put things in one by one. Then press the button and watch. The picture is drawn from the settings and the
// time; judge() decides with the science of the level. A failed test says what went wrong, and costs a slip.

export type Values = Record<string, number>
type Base = { id: string; label: string; start: number; show?: (v: number) => string }
export type Control =
  | (Base & { kind: 'drag'; from: [number, number]; to: [number, number]; min: number; max: number; step?: number; r?: number }) // the scene draws the thing itself
  | (Base & { kind: 'turn'; x: number; y: number; min: number; max: number; step?: number; r?: number; color?: string; bare?: boolean; sweep?: number }) // a knob in the picture. bare: the scene draws the thing itself. sweep: degrees from the least to the most (minus = the other way round)
  | (Base & { kind: 'shelf'; options: [emoji: string, name: string][] }) // the value is the place on the shelf
  | (Base & { kind: 'add'; emoji: string; min?: number; max: number; step?: number }) // one more, one less
export type BenchSpec = {
  controls: Control[]
  label: string // the picture in words
  draw: (v: Values, k: number, t: number) => ReactNode // k: 0 = not tested yet … 1 = the test is over. t: seconds, always running
  judge: (v: Values) => [ok: boolean, say: string]
  go: string
  secs?: number
  h?: number
}
type Point = { x: number; y: number }
const spotOf = (e: PointerEvent<SVGGElement>): Point => {
  const m = e.currentTarget.ownerSVGElement?.getScreenCTM()
  return m ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()) : { x: 0, y: 0 }
}
const snap = (v: number, c: { min: number; max: number; step?: number }) => {
  const s = c.step ?? 1
  return Number(within(c.min + Math.round((v - c.min) / s) * s, c.min, c.max).toFixed(4))
}

type HandleProps = { c: Extract<Control, { kind: 'drag' | 'turn' }>; v: number; set: (v: number) => void; busy: boolean; fresh: boolean }
export function Handle({ c, v, set, busy, fresh }: HandleProps) {
  const last = useRef<{ p: Point; raw: number } | null>(null)
  const share = (v - c.min) / (c.max - c.min || 1)
  const move = (p: Point) => {
    const l = last.current
    if (!l) return
    if (c.kind === 'drag') {
      const dx = c.to[0] - c.from[0], dy = c.to[1] - c.from[1]
      l.raw += (((p.x - l.p.x) * dx + (p.y - l.p.y) * dy) / (dx * dx + dy * dy)) * (c.max - c.min)
    } else {
      const angle = (q: Point) => Math.atan2(q.y - c.y, q.x - c.x)
      const d = angle(p) - angle(l.p)
      l.raw += (Math.atan2(Math.sin(d), Math.cos(d)) / (((c.sweep ?? 270) * Math.PI) / 180)) * (c.max - c.min)
    }
    l.raw = within(l.raw, c.min, c.max)
    l.p = p
    set(snap(l.raw, c))
  }
  const stop = () => { last.current = null }
  const keys = (e: KeyboardEvent) => {
    const n = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
    if (!n || busy) return
    e.preventDefault()
    set(snap(v + n * (c.step ?? 1), c))
  }
  const [x, y] = c.kind === 'drag' ? [c.from[0] + (c.to[0] - c.from[0]) * share, c.from[1] + (c.to[1] - c.from[1]) * share] : [c.x, c.y]
  const r = c.r ?? (c.kind === 'drag' ? 32 : 30)
  return (
    <g
      tabIndex={0} role="slider" data-id={c.id} aria-label={c.label} aria-valuemin={c.min} aria-valuemax={c.max} aria-valuenow={v} aria-valuetext={c.show?.(v)} aria-disabled={busy}
      style={{ cursor: busy ? 'default' : 'grab' }}
      onPointerDown={(e) => { if (busy) return; e.currentTarget.setPointerCapture(e.pointerId); last.current = { p: spotOf(e), raw: v } }}
      onPointerMove={(e) => { if (last.current) move(spotOf(e)) }}
      onPointerUp={stop} onPointerCancel={stop} onKeyDown={keys}
    >
      <circle cx={x} cy={y} r={Math.max(r, 30)} fill="#fff" opacity="0" />
      {(c.kind === 'drag' || c.bare) && !busy && <circle cx={x} cy={y} r={r} fill="none" stroke="#c026d3" strokeWidth="3.5" strokeDasharray="7 6" />}
      {c.kind === 'turn' && !c.bare && (
        <g transform={`translate(${x} ${y})`}>
          {range(11).map((i) => <path key={i} d={`M0 ${-r - 3}V${-r - 8}`} stroke="#64748b" strokeWidth="2.5" transform={`rotate(${-135 + i * 27})`} />)}
          <circle r={r} fill={c.color ?? '#475569'} stroke="#1e293b" strokeWidth="3" />
          <g transform={`rotate(${-135 + share * 270})`}>{range(12).map((i) => <path key={i} d={`M0 ${-r + 1}V${-r + 6}`} stroke="#0f172a" strokeWidth="3" opacity="0.5" transform={`rotate(${i * 30})`} />)}<path d={`M0 ${-r + 5}V-4`} stroke="#fde047" strokeWidth="6" strokeLinecap="round" /></g>
          <text y={r + 21} fontSize={14} fontWeight={800} textAnchor="middle" fill="#1e293b" stroke="#fff" strokeWidth="4" paintOrder="stroke">{c.label}</text>
        </g>
      )}
      {fresh && !busy && (
        <text fontSize="28" textAnchor="middle" pointerEvents="none">👆
          <animateMotion dur="2.4s" repeatCount="indefinite" path={c.kind === 'turn' ? `M${x - r * 0.6} ${y + 20}A${r} ${r} 0 0 1 ${x + r * 0.7} ${y + 14}` : `M${x} ${y + 18}L${x + (c.to[0] - c.from[0]) * (share < 0.5 ? 0.3 : -0.3)} ${y + 18 + (c.to[1] - c.from[1]) * (share < 0.5 ? 0.3 : -0.3)}`} />
        </text>
      )}
    </g>
  )
}

const shown = (c: Control, v: number) => (c.kind === 'shelf' ? `${c.options[v]?.[0] ?? ''} ${c.options[v]?.[1] ?? '…'}` : c.show ? c.show(v) : String(v))

export default function Bench({ controls, label, draw, judge, go, secs = 2.2, h = 220, onWin }: BenchSpec & { onWin: () => void }) {
  const [v, setV] = useState<Values>(() => Object.fromEntries(controls.map((c) => [c.id, c.start])))
  const [touched, setTouched] = useState<string[]>([])
  const [k, setK] = useState(0)
  const [t, setT] = useState(0)
  const [state, setState] = useState<'set' | 'run' | 'bad' | 'won'>('set')
  const over = useRef(false)
  const { miss } = useScore()
  const [ok, say] = judge(v)
  useFrames((dt) => {
    setT(t + dt)
    if (state !== 'run' || over.current) return
    const n = Math.min(1, k + dt / secs)
    setK(n)
    if (n < 1) return
    over.current = true
    if (ok) {
      cheer()
      setState('won')
      setTimeout(onWin, 1300)
    } else {
      thud()
      miss(say)
      setState('bad')
    }
  })
  const busy = state === 'run' || state === 'won'
  useRest(busy)
  const set = (id: string, n: number) => {
    if (busy) return
    if (!touched.includes(id)) setTouched([...touched, id])
    if (n === v[id]) return
    setV({ ...v, [id]: n })
    setK(0)
    setState('set')
  }
  const hands = controls.filter((c) => c.kind === 'drag' || c.kind === 'turn')
  const next = hands.find((c) => !touched.includes(c.id))?.id // the moving hand shows one thing at a time
  return (
    <div className="space-y-3">
      <Stage w={460} h={h} label={label}>
        {draw(v, k, t)}
        {hands.map((c) => <Handle key={c.id} c={c} v={v[c.id]} set={(n) => set(c.id, n)} busy={busy} fresh={c.id === next} />)}
      </Stage>
      {hands.length > 0 && <p className="flex flex-wrap justify-center gap-2">{hands.map((c) => <span key={c.id} className="rounded-full bg-white px-3 py-1 text-base font-extrabold text-slate-800 shadow">{c.label}: <span className="text-fuchsia-700">{shown(c, v[c.id])}</span></span>)}</p>}
      {controls.map((c) => c.kind === 'shelf' ? (
        <div key={c.id} className="rounded-2xl border-b-8 border-amber-700 bg-amber-100 p-2">
          <p className="mb-1 text-center text-base font-extrabold text-amber-900">{c.label}</p>
          <div role="group" aria-label={c.label} data-id={c.id} className={`grid gap-2 ${c.options.length === 2 ? 'grid-cols-2' : c.options.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'}`}>
            {c.options.map(([emoji, name], i) => <button key={name} disabled={busy} aria-pressed={v[c.id] === i} onClick={() => { click(); set(c.id, i) }} className={`flex min-h-16 flex-col items-center justify-center rounded-2xl border-4 bg-white px-1 py-1 text-2xl transition active:scale-95 ${v[c.id] === i ? '-translate-y-1 border-fuchsia-600 shadow-lg' : 'border-white shadow'}`}>{emoji}<span className="text-sm font-extrabold leading-tight text-slate-700">{name}</span></button>)}
          </div>
        </div>
      ) : c.kind === 'add' ? (
        <div key={c.id} data-id={c.id} data-v={v[c.id]} role="group" aria-label={c.label} className="flex items-center gap-2 rounded-2xl bg-white p-2">
          <button disabled={busy || v[c.id] <= (c.min ?? 0)} aria-label={`${c.label}: one less`} onClick={() => { click(); set(c.id, Math.max(c.min ?? 0, v[c.id] - (c.step ?? 1))) }} className="min-h-14 min-w-14 rounded-2xl bg-slate-200 text-2xl font-extrabold text-slate-800 active:scale-95 disabled:opacity-40">−</button>
          <span className="min-w-0 flex-1 text-center text-lg font-extrabold leading-tight text-slate-800"><span className="block">{c.label}: <span className="text-fuchsia-700">{shown(c, v[c.id])}</span></span><span className="block h-7 overflow-hidden text-lg" aria-hidden="true">{c.emoji.repeat(Math.min(12, Math.ceil(v[c.id] / (c.step ?? 1))))}</span></span>
          <button disabled={busy || v[c.id] >= c.max} aria-label={`${c.label}: one more`} onClick={() => { click(); set(c.id, Math.min(c.max, v[c.id] + (c.step ?? 1))) }} className="min-h-14 min-w-16 rounded-2xl bg-fuchsia-600 px-2 text-2xl font-extrabold text-white active:scale-95 disabled:opacity-40">+ {c.emoji}</button>
        </div>
      ) : null)}
      <button disabled={busy} onClick={() => { click(); over.current = false; setK(0); setState('run') }} className="min-h-14 w-full rounded-full bg-emerald-600 px-6 py-2 text-xl font-extrabold text-white shadow active:scale-95 disabled:opacity-50">{state === 'bad' ? '🔁 Test again' : go}</button>
      {(state === 'bad' || state === 'won') && <p role="status" className={`rounded-2xl bg-white px-4 py-2 text-lg font-bold ${state === 'won' ? 'text-emerald-700' : 'text-rose-700'}`}>{say}</p>}
    </div>
  )
}
