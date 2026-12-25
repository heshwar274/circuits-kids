import { memo } from 'react'
import type { ReactNode } from 'react'
import { range, spot } from '../../game/tools'
import { SAMPLE, SWIMMERS, swimmer } from './slideList'
import type { SlideId } from './slideList'

// 🔬 What lies on the glass. Every sample is one small tile that repeats, so the whole peel is there when the student moves the slide.

// things that cross the edge of a tile come back on the other side
const Tile = ({ id, w, h, back, children }: { id: string; w: number; h: number; back: string; children: ReactNode }) => (
  <pattern id={id} width={w} height={h} patternUnits="userSpaceOnUse">
    <rect width={w} height={h} fill={back} />
    {range(9).map((i) => <g key={i} transform={`translate(${((i % 3) - 1) * w} ${(Math.floor(i / 3) - 1) * h})`}>{children}</g>)}
  </pattern>
)

const onion = range(8).map((i) => {
  const x = (i % 2) * 160 + (Math.floor(i / 2) % 2) * 74
  const y = Math.floor(i / 2) * 46
  const nx = x + 28 + spot(i) * 100
  return <g key={i}><path d={`M${x + 12} ${y}H${x + 150}L${x + 160} ${y + 23}L${x + 150} ${y + 46}H${x + 12}L${x} ${y + 23}Z`} fill={i % 3 ? '#fce7f3' : '#fbcfe8'} stroke="#9d174d" strokeWidth="4" strokeLinejoin="round" /><ellipse cx={nx} cy={y + 14 + spot(i, 2) * 18} rx={9} ry={7} fill="#7e22ce" /></g>
})
const cheek = range(7).map((i) => {
  const x = [50, 175, 290, 90, 220, 330, 20][i]
  const y = [60, 40, 85, 190, 175, 230, 280][i]
  const p = range(9).map((k) => { const r = 40 + spot(i * 9 + k) * 18; return `${x + Math.cos(k * 0.698) * r} ${y + Math.sin(k * 0.698) * r}` })
  return <g key={i}><path d={`M${p.join('L')}Z`} fill="#bae6fd" fillOpacity="0.85" stroke="#0284c7" strokeWidth="2" strokeLinejoin="round" />{range(6).map((k) => <circle key={k} cx={x - 24 + spot(i + k, 5) * 48} cy={y - 24 + spot(i + k, 6) * 48} r={1.6} fill="#0369a1" />)}<circle cx={x + 5} cy={y - 3} r={9} fill="#1e3a8a" /></g>
})
const mouth = (x: number, y: number, turn: number) => (
  <g key={x} transform={`translate(${x} ${y}) rotate(${turn})`}>
    {[1, -1].map((s) => <g key={s} transform={`scale(1 ${s})`}><path d="M-30 0Q-26 -22 0 -22T30 0Q14 -9 0 -9T-30 0Z" fill="#4ade80" stroke="#166534" strokeWidth="2.5" />{range(5).map((k) => <circle key={k} cx={-18 + k * 9} cy={-14 - (k % 2) * 2} r={3} fill="#15803d" />)}</g>)}
    <ellipse rx={18} ry={7} fill="#14532d" />
  </g>
)
const leaf = (
  <>
    {range(5).map((i) => <path key={i} d={`M0 ${i * 60 + 20}${range(6).map((k) => `q15 ${k % 2 ? 26 : -26} 30 0t30 0`).join('')}`} stroke="#4d7c0f" strokeWidth="2.5" fill="none" />)}
    {range(12).map((i) => <path key={i} d={`M${(i % 4) * 90 + (Math.floor(i / 4) % 2) * 45 + 20} ${Math.floor(i / 4) * 100 + 5}q14 16 0 32t0 32`} stroke="#4d7c0f" strokeWidth="2.5" fill="none" />)}
    {mouth(80, 75, 15)}{mouth(265, 145, -40)}{mouth(130, 240, 80)}
  </>
)
const curd = range(46).map((i) => {
  const x = spot(i) * 220
  const y = spot(i, 2) * 220
  if (i % 4 === 0) return <g key={i}>{range(4).map((k) => <circle key={k} cx={x + k * 6} cy={y + Math.sin(k + i) * 3} r={3.4} fill="#be185d" />)}</g>
  return <rect key={i} x={x} y={y} width={17} height={5.5} rx={2.7} fill="#6d28d9" transform={`rotate(${spot(i, 3) * 180} ${x + 8} ${y + 3})`} />
})
const mould = (
  <>
    {range(9).map((i) => <path key={i} d={`M0 ${i * 58}Q130 ${i * 58 + 70 - spot(i) * 140} 260 ${i * 58}T520 ${i * 58}`} stroke="#94a3b8" strokeWidth="6" fill="none" />)}
    {range(9).map((i) => { const x = 30 + (i % 3) * 170 + spot(i) * 60; const y = 110 + Math.floor(i / 3) * 170; return <g key={i}><path d={`M${x} ${y}q${10 - spot(i, 2) * 20} -40 4 -78`} stroke="#64748b" strokeWidth="7" fill="none" /><circle cx={x + 4} cy={y - 92} r={24} fill="#1e293b" />{range(12).map((k) => <circle key={k} cx={x + 4 + Math.cos(k * 0.9) * (6 + (k % 3) * 6)} cy={y - 92 + Math.sin(k * 0.9) * (6 + (k % 3) * 6)} r={2.6} fill="#94a3b8" />)}{i % 3 === 0 && range(7).map((k) => <circle key={`s${k}`} cx={x + 40 + spot(k, 7) * 60} cy={y - 120 + spot(k, 8) * 60} r={3} fill="#334155" />)}</g> })}
  </>
)
const blood = (
  <>
    {range(64).map((i) => { const x = (i % 8) * 36 + 8 + spot(i) * 16; const y = Math.floor(i / 8) * 36 + 8 + spot(i, 2) * 16; return Math.hypot(x - 150, y - 140) > 34 && <g key={i}><circle cx={x} cy={y} r={14} fill="#f87171" stroke="#dc2626" strokeWidth="1.5" /><circle cx={x} cy={y} r={6} fill="#fecaca" /></g> })}
    <circle cx={150} cy={140} r={23} fill="#ede9fe" stroke="#a78bfa" strokeWidth="2" /><path d="M138 134a8 8 0 1 1 12 6a8 8 0 1 1 8 10a8 8 0 1 1 -14 -4a9 9 0 0 1 -6 -12Z" fill="#6d28d9" />
  </>
)
const plastic = range(9).map((i) => <path key={i} d={`M${spot(i) * 300} ${spot(i, 2) * 200}l${60 + spot(i, 3) * 90} ${spot(i, 4) * 60 - 30}`} stroke="#7dd3fc" strokeWidth={2 + spot(i, 5) * 3} strokeLinecap="round" />)
const commas = range(34).map((i) => <path key={i} d="M-9 3Q0 -9 10 2" fill="none" stroke="#be123c" strokeWidth="5.5" strokeLinecap="round" transform={`translate(${spot(i) * 240} ${spot(i, 2) * 240}) rotate(${spot(i, 3) * 360})`} />)
const TILES: Record<Exclude<SlideId, 'pond'>, [w: number, h: number, back: string, what: ReactNode]> = {
  onion: [320, 184, '#fdf2f8', onion],
  cheek: [380, 330, '#f8fafc', cheek],
  leaf: [360, 300, '#d9f99d', leaf],
  curd: [220, 220, '#fdf4ff', curd],
  mould: [520, 522, '#fefce8', mould],
  blood: [288, 288, '#fff7ed', blood],
  plastic: [320, 220, '#e0f2fe', plastic],
  peel: [320, 184, '#fdf2f8', onion],
  well: [240, 240, '#f0f9ff', commas],
  shop: [220, 220, '#fdf4ff', curd],
}

const Still = memo(function Still({ id, uid }: { id: Exclude<SlideId, 'pond'>; uid: string }) {
  const [w, h, back, what] = TILES[id]
  return <g><Tile id={`${uid}-${id}`} w={w} h={h} back={back}>{what}</Tile><circle r={SAMPLE} fill={`url(#${uid}-${id})`} stroke="#94a3b8" strokeWidth="8" /></g>
})

const Swimmer = ({ kind, t }: { kind: number; t: number }) => {
  const beat = Math.sin(t * 14) * 5
  if (kind === 0) // Paramecium, the slipper animal
    return <g><path d="M-62 4Q-54 -26 0 -24T64 -4Q58 22 6 24T-62 4Z" fill="#fef3c7" stroke="#a16207" strokeWidth="3" />{range(14).map((i) => <path key={i} d={`M${-54 + i * 8.4} ${i % 2 ? -23 : 23}l${beat} ${i % 2 ? -9 : 9}`} stroke="#a16207" strokeWidth="2" />)}<ellipse cx={4} rx={15} ry={9} fill="#7e22ce" /><circle cx={-34} r={6} fill="#bae6fd" /><circle cx={40} r={6} fill="#bae6fd" /></g>
  if (kind === 1) // Amoeba changes its shape
    return <g><path d={`M-48 ${beat}Q-60 -34 -22 -26Q-6 ${-56 - beat} 12 -28Q52 ${-34 + beat} 40 0Q${62 + beat} 26 20 28Q-4 ${52 + beat} -20 28Q-60 34 -48 ${beat}Z`} fill="#e0f2fe" stroke="#64748b" strokeWidth="3" /><circle r={11} fill="#7e22ce" /><circle cx={22} cy={8} r={6} fill="#86efac" /><circle cx={-24} cy={10} r={5} fill="#86efac" /></g>
  if (kind === 2) // Euglena, with a whip
    return <g><path d="M-36 0Q-10 -19 26 -7Q36 0 26 7Q-10 19 -36 0Z" fill="#4ade80" stroke="#166534" strokeWidth="2.5" /><path d={`M30 0q12 ${beat * 2} 22 0t20 0`} stroke="#166534" strokeWidth="2.5" fill="none" /><circle cx={22} cy={-2} r={3.5} fill="#dc2626" /></g>
  return <g>{range(6).map((i) => <g key={i}><rect x={-102 + i * 34} y={-13} width={34} height={26} fill="#ecfccb" stroke="#3f6212" strokeWidth="3" /><path d={`M${-98 + i * 34} 7q13 -28 26 0`} stroke="#16a34a" strokeWidth="5" fill="none" /></g>)}</g> // Spirogyra: a green thread
}

export default function Specimen({ id, uid, t }: { id: SlideId; uid: string; t: number }) {
  if (id !== 'pond') return <Still id={id} uid={uid} />
  return (
    <g>
      <circle r={SAMPLE} fill="#d1fae5" stroke="#94a3b8" strokeWidth="8" />
      {range(40).map((i) => <circle key={i} cx={(spot(i, 4) - 0.5) * 1200} cy={(spot(i, 5) - 0.5) * 1200} r={4 + spot(i) * 6} fill="#65a30d" opacity="0.5" />)}
      {range(SWIMMERS).map((i) => { const s = swimmer(i, t); return <g key={i} transform={`translate(${s.x} ${s.y}) rotate(${s.turn})`}><Swimmer kind={s.kind} t={t + i} /></g> })}
    </g>
  )
}
