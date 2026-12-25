import type { ReactNode } from 'react'
import { Paint } from '../../art/Nature'
import { rnd } from '../../game/ease'
import { tri } from './cast'
import type { State } from './cast'

// 🍋 The stall, the glass, and the particles in it.
export const Stall = ({ children }: { children?: ReactNode }) => <g><Paint /><rect width={460} height={264} fill="url(#i2-day)" /><path d="M0 190H460V264H0Z" fill="#e8cf9a" /><rect x={40} y={60} width={10} height={140} fill="#a5672a" /><rect x={410} y={60} width={10} height={140} fill="#a5672a" />{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${30 + i * 40} 34h40v30a20 14 0 0 1 -40 0Z`} fill={i % 2 ? '#fff' : '#f59e0b'} />)}{children}<path d="M30 198H430V264H30Z" fill="#c98a52" /><rect x={22} y={188} width={416} height={14} rx={4} fill="#a5672a" /></g>
export const Glass = ({ x, y, s = 1, k = 0.8, c = '#fdf3a5', children }: { x: number; y: number; s?: number; k?: number; c?: string; children?: ReactNode }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d={`M${-32 - 6 * k} ${-90 * k}H${32 + 6 * k}L30 0H-30Z`} fill={c} opacity="0.9" />{children}<path d="M-40 -100L-31 2H31L40 -100" stroke="#7fb7d1" strokeWidth="4" fill="#ffffff22" strokeLinejoin="round" /></g>
// one particle; grey ring for sugar
const Dot = ({ x, y, r, c }: { x: number; y: number; r: number; c: string }) => <g><circle cx={x} cy={y} r={r} fill={c} stroke="#0f172a22" strokeWidth="2" /><circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.28} fill="#fff" opacity="0.8" /></g>
export const Parts = ({ x, y, w, h, state, t, c = '#38bdf8', heat = 0.4, r = 9 }: { x: number; y: number; w: number; h: number; state: State; t: number; c?: string; heat?: number; r?: number }) => {
  const step = r * 2.15
  if (state === 'gas') return <g>{Array.from({ length: 12 }, (_, i) => <Dot key={i} x={x + r + tri(rnd(i) * 2 + t * (0.25 + rnd(i, 3) * 0.3) * (0.5 + heat * 1.6)) * (w - 2 * r)} y={y + r + tri(rnd(i, 2) * 2 + t * (0.3 + rnd(i, 4) * 0.35) * (0.5 + heat * 1.6)) * (h - 2 * r)} r={r} c={c} />)}</g>
  const solid = state === 'solid', cols = Math.floor((w - r) / (step * (solid ? 1 : 1.1))), rows = Math.max(2, Math.floor((h * 0.62) / (step * (solid ? 1 : 1.04))))
  return <g>{Array.from({ length: cols * rows }, (_, i) => {
    const a = i % cols, b = Math.floor(i / cols), wob = solid ? 0.6 + heat * 2.4 : 4 + heat * 6, sp = solid ? 16 : 1.6 + heat * 3
    const left = solid ? x + (w - (cols - 1) * step) / 2 : x + r + 2
    return <Dot key={i} x={Math.min(x + w - r, Math.max(x + r, left + a * step * (solid ? 1 : 1.1) + (!solid && b % 2 ? r * 0.8 : 0) + Math.sin(t * sp + rnd(i) * 6) * wob))} y={Math.min(y + h - r, y + h - r - b * step * (solid ? 1 : 0.98) + Math.cos(t * sp * 0.9 + rnd(i, 2) * 6) * wob)} r={r} c={c} />
  })}</g>
}
export const Box = ({ x, y, w, h, children, name }: { x: number; y: number; w: number; h: number; children?: ReactNode; name?: string }) => <g><rect x={x} y={y} width={w} height={h} rx={10} fill="#f8fafc" stroke="#475569" strokeWidth="5" />{children}{name && <text x={x + w / 2} y={y - 9} textAnchor="middle" fontSize={17} fontWeight={800} fill="#1f2937">{name}</text>}</g>
// a syringe closed at the left; k = how far it is pressed (0 … 1)
export const Syringe = ({ x, y, k, children }: { x: number; y: number; k: number; children?: ReactNode }) => <g transform={`translate(${x} ${y})`}><rect x={-14} y={-9} width={16} height={18} rx={3} fill="#ef4444" /><rect width={230} height={76} y={-38} rx={8} fill="#eef6fb" stroke="#475569" strokeWidth="5" />{children}<g transform={`translate(${-k * 140} 0)`}><rect x={200} y={-35} width={16} height={70} rx={3} fill="#1f2937" /><rect x={216} y={-8} width={96} height={16} fill="#94a3b8" /><rect x={306} y={-32} width={12} height={64} rx={5} fill="#64748b" /></g></g>
