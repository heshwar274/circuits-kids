import type { ReactNode } from 'react'
import { Buddy, Tag } from '../art/Creatures'
import type { Feel } from '../art/Creatures'
import { Paint } from '../art/Nature'
import { ease } from '../game/ease'
import { Txt } from '../kit'
import { TEAM } from './team'

// 🏟️ The cricket stadium of the chapter: stands full of people, floodlights, a big screen. 460 × 250, the grass from y = 128.

const FANS = Array.from({ length: 84 }, (_, i) => ({ x: 6 + (i % 28) * 16.6 + (Math.floor(i / 28) % 2) * 8, y: 72 + Math.floor(i / 28) * 17, c: ['#f97316', '#2563eb', '#db2777', '#16a34a', '#facc15', '#ffffff', '#8b5cf6'][(i * 5) % 7], s: ['#c68642', '#e0ac69', '#8d5524'][i % 3] }))
type GroundProps = { t: number; mood?: 'day' | 'evening' | 'grey'; cheerful?: boolean; screen?: ReactNode; cam?: [x: number, y: number, zoom: number]; children?: ReactNode; front?: ReactNode }

export function Ground({ t, mood = 'day', cheerful, screen, cam = [230, 125, 1], children, front }: GroundProps) {
  const [cx, cy, z] = cam
  return (
    <g>
      <Paint />
      <g transform={`translate(230 125) scale(${z}) translate(${-cx} ${-cy})`}>
        <rect x={-60} y={-60} width={580} height={240} fill={`url(#i2-${mood})`} />
        {[40, 420].map((x) => <g key={x}><path d={`M${x} 70V22`} stroke="#5b6b7f" strokeWidth="5" /><rect x={x - 22} y={6} width={44} height={20} rx={3} fill="#334155" />{[-14, -5, 5, 14].map((d) => <circle key={d} cx={x + d} cy={16} r={3.6} fill={mood === 'day' ? '#e8f1fb' : '#fff7c2'} />)}{mood !== 'day' && <ellipse cx={x} cy={18} rx={44} ry={26} fill="#fff7c2" opacity="0.22" />}</g>)}
        <path d="M-60 62Q230 44 520 62V130H-60Z" fill="#e6edf5" /><path d="M-60 62Q230 44 520 62V54Q230 36 -60 54Z" fill="#3b82f6" />
        {FANS.map((f, i) => { const up = cheerful ? Math.max(0, Math.sin(t * 6 + i * 0.7)) * 5 : 0; return <g key={i}><rect x={f.x - 5} y={f.y - up} width={10} height={12} rx={4} fill={f.c} /><circle cx={f.x} cy={f.y - 3 - up} r={3.8} fill={f.s} /></g> })}
        <rect x={-60} y={116} width={580} height={14} fill="#1d4ed8" />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={i * 92 - 20} y={119} width={60} height={8} rx={2} fill={['#60a5fa', '#fbbf24'][i % 2]} />)}
        <rect x={-60} y={128} width={580} height={180} fill="url(#i2-green)" />{[0, 2, 4, 6].map((i) => <path key={i} d={`M${i * 66 + 14} 128h44l${(i - 3) * 14 + 8} 180h-60Z`} fill="#fff" opacity="0.1" />)}
        {children}
      </g>
      {screen && <g><rect x={150} y={-8} width={160} height={74} rx={7} fill="#0b1220" /><rect x={155} y={3} width={150} height={64} rx={4} fill="#14284b" />{screen}</g>}
      {front}
    </g>
  )
}
export const Pitch = ({ y = 196 }: { y?: number }) => <g><path d={`M20 ${y}H440L456 ${y + 40}H4Z`} fill="#e9cf96" /><path d={`M20 ${y}H440L441 ${y + 4}H19Z`} fill="#fff" opacity="0.4" /></g>
export const Stumps = ({ x, y, fallen = 0 }: { x: number; y: number; fallen?: number }) => <g>{[-8, 0, 8].map((d, i) => <g key={d} transform={`rotate(${fallen * (18 + i * 20)} ${x + d} ${y})`}><path d={`M${x + d} ${y}v-44`} stroke="#d97a1c" strokeWidth="4.4" strokeLinecap="round" /><path d={`M${x + d - 1} ${y - 4}v-38`} stroke="#ffd59b" strokeWidth="1.2" /></g>)}</g>
export const Ball = ({ x, y, r = 7 }: { x: number; y: number; r?: number }) => <g><circle cx={x} cy={y} r={r} fill="#d11f35" /><path d={`M${x - r * 0.7} ${y - r * 0.6}Q${x} ${y} ${x - r * 0.4} ${y + r * 0.85}`} stroke="#fff" strokeWidth="1.3" fill="none" /><circle cx={x - r * 0.3} cy={y - r * 0.4} r={r * 0.28} fill="#fff" opacity="0.6" /></g>
export const BatArt = () => <g><rect x={-2.6} y={-10} width={5.2} height={18} rx={2.4} fill="#1f2937" /><path d="M-6 8H6V38Q6 44 0 44Q-6 44 -6 38Z" fill="#ecc583" /><path d="M2 8H6V38Q6 44 0 44Z" fill="#000" opacity="0.14" /><path d="M-3 18h6M-3 22h6" stroke="#e11d48" strokeWidth="2" /></g>

// a player with a bat; swing 0 → 1
export const Batter = ({ p, x, y, s = 1, t, swing = 0, feel, walk, flip = true }: { p: (typeof TEAM)[number]; x: number; y: number; s?: number; t: number; swing?: number; feel?: Feel; walk?: boolean; flip?: boolean }) => (
  <Buddy p={p} x={x} y={y} s={s} t={t} flip={flip} walk={walk} feel={feel} hold={<BatArt />} armTurn={swing ? 62 - 178 * ease(swing, 0, 1) : -16} />
)

// the five players side by side; count: how many have come already
export const Team = ({ t, y = 226, feel = 'happy', names, count = 5, s = 1, jump }: { t: number; y?: number; feel?: Feel; names?: boolean; count?: number; s?: number; jump?: boolean }) => (
  <g>{TEAM.slice(0, count).map((p, i) => <g key={p.id}><Buddy p={p} x={56 + i * 87} y={y - (jump ? Math.abs(Math.sin(t * 5 + i)) * 14 : 0)} s={s} t={t} feel={feel} wave={jump || (names && i === count - 1)} />{names && <Tag x={56 + i * 87} y={y - 2} name={p.name} color={p.jersey} w={76} />}</g>)}</g>
)
export const Cup = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-24 -56Q-46 -52 -36 -34Q-30 -24 -18 -26M24 -56Q46 -52 36 -34Q30 -24 18 -26" fill="none" stroke="#d98e04" strokeWidth="5" />
    <path d="M-26 -62H26Q26 -20 6 -14V-4H18V6H-18V-4H-6V-14Q-26 -20 -26 -62Z" fill="url(#i2-yellow)" /><path d="M-18 -56Q-17 -34 -8 -24" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.7" />
  </g>
)
export const Confetti = ({ t }: { t: number }) => <g>{FANS.slice(0, 46).map((_, i) => <rect key={i} x={(i * 53) % 460} y={((t * 90 + i * 37) % 280) - 20} width={7} height={11} rx={2} fill={['#f97316', '#2563eb', '#db2777', '#facc15'][i % 4]} transform={`rotate(${(t * 120 + i * 40) % 360} ${((i * 53) % 460) + 3} ${((t * 90 + i * 37) % 280) - 15})`} />)}</g>

// the calendar of eight weeks: a clean card, one square is ticked for each week
export const Weeks = ({ x, y, week, s = 1 }: { x: number; y: number; week: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-86} y={-44} width={172} height={98} rx={14} fill="#fff" /><path d="M-86 -16V-30Q-86 -44 -72 -44H72Q86 -44 86 -30V-16Z" fill="#e11d48" /><Txt x={0} y={-23} size={18} fill="#fff">{`Week ${Math.min(8, Math.floor(week) + 1)} of 8`}</Txt>
    {Array.from({ length: 8 }, (_, i) => { const a = -60 + (i % 4) * 40; const b = 4 + Math.floor(i / 4) * 30; return <g key={i}><rect x={a - 14} y={b - 12} width={28} height={24} rx={6} fill={week >= i + 1 ? '#dcfce7' : '#eef2f7'} />{week >= i + 1 && <path d={`M${a - 6} ${b}l5 5l8 -10`} stroke="#16a34a" strokeWidth="3.4" fill="none" strokeLinecap="round" />}</g> })}
  </g>
)

// a steel lunch box seen from above; lid 0 = closed, 1 = open. What is inside stands around (0, 0), 200 × 90
export const Tiffin = ({ x, y, s = 1, lid = 1, children }: { x: number; y: number; s?: number; lid?: number; children?: ReactNode }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cy={62} rx={122} ry={9} fill="#10240f" opacity="0.18" /><rect x={-116} y={-56} width={232} height={114} rx={24} fill="url(#i2-steel)" /><rect x={-106} y={-47} width={212} height={94} rx={17} fill="#64748b" /><rect x={-106} y={-42} width={212} height={89} rx={17} fill="#cfd8e2" />
    {children}
    {lid < 1 && <g transform={`translate(0 ${-lid * 130}) rotate(${-lid * 18})`} opacity={1 - lid * lid}><rect x={-118} y={-60} width={236} height={116} rx={25} fill="url(#i2-steel)" /><path d="M-90 -44H40" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity="0.8" /><rect x={-28} y={-12} width={56} height={20} rx={10} fill="#64748b" opacity="0.5" /></g>}
  </g>
)
