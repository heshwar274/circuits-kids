import type { ReactNode } from 'react'
import { Txt } from '../kit'
import { range, within } from './tools'

// 🎨 Small drawn things that many games share. (x, y) is the middle unless it says something else.

export const Sky = ({ h = 250, c = '#e0f2fe', ground, gy = 200 }: { h?: number; c?: string; ground?: string; gy?: number }) => <g><rect width={460} height={h} fill={c} />{ground && <rect y={gy} width={460} height={h - gy} fill={ground} />}</g>
export const E = ({ x, y, s = 30, o = 1, turn = 0, flip, children }: { x: number; y: number; s?: number; o?: number; turn?: number; flip?: boolean; children: ReactNode }) => <text transform={`translate(${x} ${y}) rotate(${turn}) scale(${flip ? -1 : 1} 1)`} y={s * 0.35} fontSize={s} textAnchor="middle" opacity={o}>{children}</text>

export const Arrow = ({ x1, y1, x2, y2, c = '#dc2626', w = 5, o = 1, dash }: { x1: number; y1: number; x2: number; y2: number; c?: string; w?: number; o?: number; dash?: string }) => {
  const d = Math.hypot(x2 - x1, y2 - y1)
  if (d < 3) return null
  const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
  const head = Math.min(d, 6 + w * 2)
  return <g transform={`translate(${x1} ${y1}) rotate(${a})`} opacity={o}><path d={`M0 0H${d - head * 0.8}`} stroke={c} strokeWidth={w} strokeDasharray={dash} /><path d={`M${d} 0L${d - head} ${-head * 0.55}V${head * 0.55}Z`} fill={c} /></g>
}
// a glass with a liquid. (x, y) = the middle of its bottom. level 0 … 1
export const Beaker = ({ x, y, w = 90, h = 100, level = 0.6, c = '#7dd3fc', o = 0.85, children }: { x: number; y: number; w?: number; h?: number; level?: number; c?: string; o?: number; children?: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-h * level} width={w} height={h * level} rx={6} fill={c} opacity={o} />
    {children}
    <path d={`M${-w / 2 - 6} ${-h}h6V-8q0 8 8 8H${w / 2 - 8}q8 0 8 -8V${-h}h6`} fill="none" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
  </g>
)
export const Bubbles = ({ x, y, w, h, t, n = 8, c = '#fff', r = 4 }: { x: number; y: number; w: number; h: number; t: number; n?: number; c?: string; r?: number }) => <g>{range(n).map((i) => { const k = (t * 0.5 + i / n) % 1; return <circle key={i} cx={x + ((i * 37) % 100) / 100 * w + Math.sin(t * 4 + i) * 2} cy={y + h - k * h} r={r * (0.6 + (i % 3) * 0.3)} fill={c} stroke="#64748b" strokeWidth="0.8" opacity={1 - k * 0.5} /> })}</g>
// (x, y) = the bottom of the flame. s = size
export const Flame = ({ x, y, s = 1, t = 0, blue }: { x: number; y: number; s?: number; t?: number; blue?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s} ${s * (1 + Math.sin(t * 13) * 0.06)})`}><path d="M0 0C-22 0 -22 -22 -8 -38C-4 -30 0 -34 2 -56C20 -34 24 0 0 0Z" fill={blue ? '#2563eb' : '#f97316'} /><path d="M0 -2C-11 -2 -11 -14 -2 -26C10 -14 11 -2 0 -2Z" fill={blue ? '#93c5fd' : '#fde047'} /></g>
)
export const Bulb = ({ x, y, on = 0, s = 1 }: { x: number; y: number; on?: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {on > 0 && <circle r={26 + on * 22} fill="#fde047" opacity={0.2 + on * 0.25} />}
    <circle r={20} fill={on > 0 ? `rgb(254 ${240 - on * 20} ${190 - on * 130})` : '#e2e8f0'} stroke="#334155" strokeWidth="3" /><path d="M-7 8L-4 -5L0 4L4 -5L7 8" fill="none" stroke={on > 0 ? '#ea580c' : '#64748b'} strokeWidth="2.5" /><rect x={-9} y={18} width={18} height={14} rx={3} fill="#94a3b8" stroke="#334155" strokeWidth="2" />
  </g>
)
// an electric cell, lying. The + end is on the right
export const Cell = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-34} y={-14} width={64} height={28} rx={4} fill="#1e293b" /><rect x={8} y={-14} width={22} height={28} fill="#f59e0b" /><rect x={30} y={-6} width={6} height={12} fill="#94a3b8" /><Txt x={19} y={6} size={18} fill="#fff">+</Txt><Txt x={-24} y={6} size={18} fill="#fff">−</Txt></g>
// a bar that fills. k 0 … 1, mark: a line that must be reached
export const Bar = ({ x, y, w = 120, h = 16, k, c = '#22c55e', mark, name }: { x: number; y: number; w?: number; h?: number; k: number; c?: string; mark?: number; name?: ReactNode }) => (
  <g>{name && <Txt x={x + w / 2} y={y - 6} size={14}>{name}</Txt>}<rect x={x} y={y} width={w} height={h} rx={h / 2} fill="#fff" stroke="#475569" strokeWidth="2" /><rect x={x} y={y} width={w * within(k, 0, 1)} height={h} rx={h / 2} fill={c} />{mark !== undefined && <path d={`M${x + w * mark} ${y - 5}v${h + 10}`} stroke="#dc2626" strokeWidth="3" />}</g>
)
export const Thermo = ({ x, y, k, h = 110, name }: { x: number; y: number; k: number; h?: number; name?: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}><rect x={-8} y={-h} width={16} height={h + 6} rx={8} fill="#fff" stroke="#475569" strokeWidth="2.5" /><circle cy={10} r={14} fill="#dc2626" stroke="#475569" strokeWidth="2.5" /><rect x={-4} y={-(h - 12) * within(k, 0.03, 1)} width={8} height={(h - 12) * within(k, 0.03, 1) + 6} fill="#dc2626" />{name && <Txt x={0} y={42} size={15}>{name}</Txt>}</g>
)
export const Sun = ({ x, y, r = 24, t = 0 }: { x: number; y: number; r?: number; t?: number }) => <g transform={`translate(${x} ${y})`}><g transform={`rotate(${t * 8})`}>{range(10).map((i) => <path key={i} d={`M0 ${-r - 6}v${-r * 0.4}`} stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" transform={`rotate(${i * 36})`} />)}</g><circle r={r} fill="#facc15" stroke="#f59e0b" strokeWidth="3" /></g>
// a graph: axes with names, and lines given as points in its own units
export const Graph = ({ x, y, w, h, xm, ym, xn, yn, lines, children }: { x: number; y: number; w: number; h: number; xm: number; ym: number; xn: string; yn: string; lines: { p: [number, number][]; c: string; dash?: string }[]; children?: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect y={-h} width={w} height={h} fill="#fff" />{range(5).map((i) => <path key={i} d={`M0 ${(-h * i) / 4}H${w}M${(w * i) / 4} 0V${-h}`} stroke="#e2e8f0" strokeWidth="1.5" />)}
    {lines.map((l, i) => <polyline key={i} points={l.p.map(([a, b]) => `${(a / xm) * w},${(-b / ym) * h}`).join(' ')} fill="none" stroke={l.c} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={l.dash} />)}
    <path d={`M0 ${-h - 6}V0H${w + 6}`} stroke="#334155" strokeWidth="3.5" fill="none" /><Txt x={w / 2} y={18} size={14}>{xn}</Txt><Txt x={2} y={-h - 10} size={14} anchor="start">{yn}</Txt>{children}
  </g>
)
// an atom ball with its symbol
export const Ball = ({ x, y, r = 16, c, ink = '#fff', children }: { x: number; y: number; r?: number; c: string; ink?: string; children?: ReactNode }) => <g><circle cx={x} cy={y} r={r} fill={c} stroke="#1e293b" strokeWidth="2" />{children !== undefined && <Txt x={x} y={y + r * 0.35} size={r * 0.95} fill={ink}>{children}</Txt>}</g>
// Bohr's picture of an atom: electrons in shells
export const Shells = ({ x, y, shells, name, t = 0, r0 = 20, gap = 17, c = '#ea580c', e = '#2563eb' }: { x: number; y: number; shells: number[]; name?: ReactNode; t?: number; r0?: number; gap?: number; c?: string; e?: string }) => (
  <g transform={`translate(${x} ${y})`}><circle r={r0 - 4} fill={c} stroke="#1e293b" strokeWidth="2" />{name !== undefined && <Txt x={0} y={5} size={14} fill="#fff">{name}</Txt>}{shells.map((n, i) => { const r = r0 + gap * (i + 1) - 4; return <g key={i}><circle r={r} fill="none" stroke="#94a3b8" strokeWidth="1.8" />{range(n).map((j) => { const a = (j / n) * 6.283 + t * (0.6 - i * 0.12) + i; return <circle key={j} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={5} fill={e} stroke="#fff" strokeWidth="1" /> })}</g> })}</g>
)
// text on a small white plate, easy to read on any picture
export const Tag = ({ x, y, size = 15, c = '#1e293b', bg = '#fff', w, children }: { x: number; y: number; size?: number; c?: string; bg?: string; w?: number; children: ReactNode }) => { const wide = w ?? String(Array.isArray(children) ? children.join('') : children).length * size * 0.58 + 16; return <g><rect x={x - wide / 2} y={y - size * 0.95} width={wide} height={size * 1.55} rx={size * 0.6} fill={bg} stroke="#94a3b8" strokeWidth="1.5" /><Txt x={x} y={y + size * 0.3} size={size} fill={c}>{children}</Txt></g> }
