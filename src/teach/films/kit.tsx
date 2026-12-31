import type { ReactNode } from 'react'
import { Paint } from '../../modules/art/Nature'
import { Tag } from '../../modules/game/art'
import { ease } from '../../modules/game/ease'
import { Txt } from '../../modules/kit'

// 🎨 Small helpers for the recap films. t = seconds in the scene, a = the second when a thing comes, z = when it goes.
type Kids = { children?: ReactNode }

export const Bg = ({ c = '#eaf4fd', c2, y = 190 }: { c?: string; c2?: string; y?: number }) => <g><Paint /><rect width={460} height={250} fill={c} />{c2 && <rect y={y} width={460} height={250 - y} fill={c2} />}</g>
// comes softly (and goes)
export const F = ({ t, a = 0, d = 0.7, z, children }: Kids & { t: number; a?: number; d?: number; z?: number }) => {
  const k = ease(t, a, a + d) * (z === undefined ? 1 : 1 - ease(t, z, z + d))
  return k > 0 ? <g opacity={k}>{children}</g> : null
}
// at a place, bigger or smaller, turned
export const M = ({ x = 0, y = 0, s = 1, r = 0, o, children }: Kids & { x?: number; y?: number; s?: number; r?: number; o?: number }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>{children}</g>
// pops up at its place
export const P = ({ t, a = 0, x, y, s = 1, children }: Kids & { t: number; a?: number; x: number; y: number; s?: number }) => {
  const k = ease(t, a, a + 0.5)
  return k > 0 ? <M x={x} y={y} s={s * (k < 1 ? k * (1.35 - 0.35 * k) : 1)}>{children}</M> : null
}
// a label, with a line to the thing it names
export const L = ({ t = 99, a = 0, x: x0, y, to, s = 15, c, bg, children }: { t?: number; a?: number; x: number; y: number; to?: [number, number]; s?: number; c?: string; bg?: string; children: ReactNode }) => {
  // it never leaves the picture, however long the words are
  const half = (String(Array.isArray(children) ? children.join('') : children).length * s * 0.58 + 16) / 2 + 4
  const x = Math.max(half, Math.min(460 - half, x0))
  return <F t={t} a={a}>{to && <><path d={`M${x} ${y}L${to[0]} ${to[1]}`} stroke="#1e293b" strokeWidth="2" /><circle cx={to[0]} cy={to[1]} r={3.5} fill="#1e293b" /></>}<Tag x={x} y={y} size={s} c={c} bg={bg}>{children}</Tag></F>
}
export const Yes = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <M x={x} y={y} s={s}><circle r={13} fill="#16a34a" /><path d="M-6 0L-2 5L7 -5" stroke="#fff" strokeWidth="3.6" fill="none" strokeLinecap="round" /></M>
export const No = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <M x={x} y={y} s={s}><circle r={13} fill="#dc2626" /><path d="M-5 -5L5 5M5 -5L-5 5" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" /></M>
// a white card, for things side by side
export const Card = ({ x, y, w, h, c = '#fff', line = '#cbd5e1', name, children }: Kids & { x: number; y: number; w: number; h: number; c?: string; line?: string; name?: string }) => <g><rect x={x} y={y} width={w} height={h} rx={12} fill={c} stroke={line} strokeWidth="2.5" />{name && <Txt x={x + w / 2} y={y + h - 9} size={14}>{name}</Txt>}{children}</g>
// a round window. Every window needs its own id
export const Win = ({ id, x, y, r, c = '#fff', children }: Kids & { id: string; x: number; y: number; r: number; c?: string }) => <g><clipPath id={`film-${id}`}><circle cx={x} cy={y} r={r} /></clipPath><circle cx={x} cy={y} r={r + 5} fill="#1f2937" /><g clipPath={`url(#film-${id})`}><rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill={c} />{children}</g></g>

