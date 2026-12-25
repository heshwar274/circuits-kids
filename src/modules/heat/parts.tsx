import type { ReactNode } from 'react'
import { Buddy } from '../art/Creatures'
import type { Feel } from '../art/Creatures'
import { Paint } from '../art/Nature'
import type { Person } from '../game/People'
import Strip from '../game/Strip'
import { Txt } from '../kit'
import { MINI, STEPS } from './cast'

// 🩺 The clinic at night, the bed, and the two thermometers.
export const NightStrip = ({ at }: { at: number }) => <Strip steps={STEPS} at={at} label="The night at the clinic" />

export function Clinic({ children, morning, floor = 200, bare }: { children?: ReactNode; morning?: boolean; floor?: number; bare?: boolean }) {
  return (
    <g>
      <Paint /><rect width={460} height={290} fill={morning ? '#fdf1d6' : '#cfdcec'} /><rect y={floor} width={460} height={100} fill={morning ? '#e0c79c' : '#9fb1c9'} /><rect y={floor} width={460} height={5} fill="#fff" opacity="0.5" />
      {!bare && <g><rect x={24} y={22} width={92} height={72} rx={6} fill="#fff" /><rect x={30} y={28} width={80} height={60} fill={morning ? 'url(#i2-day)' : 'url(#i2-night)'} />{morning ? <circle cx={88} cy={48} r={13} fill="#ffd23f" /> : <><path d="M90 36a14 14 0 1 0 10 22a11 11 0 0 1 -10 -22Z" fill="#fdf6d8" /><circle cx={46} cy={42} r={1.6} fill="#fff" /><circle cx={62} cy={68} r={1.6} fill="#fff" /><circle cx={54} cy={56} r={1.2} fill="#fff" /></>}<path d="M70 28V88M30 58H110" stroke="#fff" strokeWidth="4" /></g>}
      {children}
    </g>
  )
}
// Mini in her bed; (x, y) = the left foot of the bed on the floor
export function Bed({ x, y, t, feel = 'sad', s = 1, hot }: { x: number; y: number; t: number; feel?: Feel; s?: number; hot?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={90} cy={2} rx={104} ry={7} fill="#10240f" opacity="0.15" /><rect x={-4} y={-92} width={12} height={92} rx={5} fill="#8a5a33" /><rect x={172} y={-56} width={12} height={56} rx={5} fill="#8a5a33" /><rect x={2} y={-34} width={176} height={14} rx={3} fill="#a8764a" />
      <rect x={6} y={-48} width={168} height={16} rx={6} fill="#fff" /><rect x={8} y={-84} width={54} height={40} rx={13} fill="#fff" stroke="#dbe5ee" strokeWidth="2" />
      <clipPath id="i2-bed"><rect x={-20} y={-160} width={220} height={126} /></clipPath><g clipPath="url(#i2-bed)"><Buddy p={MINI} x={42} y={14} s={0.92} t={t} feel={feel} /></g>{hot && <g fill="#ff6b5e" opacity="0.5"><circle cx={30} cy={-73} r={5} /><circle cx={54} cy={-73} r={5} /></g>}
      <path d="M10 -48Q16 -62 44 -58Q74 -54 110 -58Q160 -62 176 -50V-22H6Z" fill="#6aa6e8" /><path d="M10 -48Q16 -62 44 -58Q74 -54 110 -58Q160 -62 176 -50" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" />{[70, 104, 138].map((a) => <circle key={a} cx={a} cy={-38} r={5} fill="#fff" opacity="0.6" />)}
    </g>
  )
}
// Doctor Sara on the screen of a phone or tablet
export const Call = ({ x, y, p, t, w = 96, feel = 'think' }: { x: number; y: number; p: Person; t: number; w?: number; feel?: Feel }) => (
  <g transform={`translate(${x} ${y}) scale(${w / 96})`}><rect x={-48} y={-36} width={96} height={72} rx={9} fill="#1f2937" /><clipPath id="i2-call"><rect x={-42} y={-30} width={84} height={60} rx={4} /></clipPath><g clipPath="url(#i2-call)"><rect x={-42} y={-30} width={84} height={60} fill="#bfe3f7" /><Buddy p={p} x={0} y={78} s={1.05} t={t} feel={feel} /></g><circle cx={34} cy={-22} r={4} fill="#22c55e" /></g>
)
// a glass thermometer standing upright: scale from lo to hi over the length h; (x, y) = the middle of the bulb
export function Glass({ x, y, h, lo, hi, at, big = 10, every, wide = 1, w = 22 }: { x: number; y: number; h: number; lo: number; hi: number; at: number; big?: number; every: number; wide?: number; w?: number }) {
  const n = Math.round((hi - lo) / every)
  const Y = (v: number) => y - 22 - ((v - lo) / (hi - lo)) * h
  return (
    <g>
      <rect x={x - w / 2} y={y - h - 40} width={w} height={h + 40} rx={w / 2} fill="#f8fdff" stroke="#9fb9c9" strokeWidth="2.4" /><circle cx={x} cy={y} r={w * 0.62} fill="#f8fdff" stroke="#9fb9c9" strokeWidth="2.4" /><circle cx={x} cy={y} r={w * 0.44} fill="#e11d48" /><rect x={x - w * 0.13} y={Y(Math.max(lo - (hi - lo) * 0.04, Math.min(hi, at)))} width={w * 0.26} height={y - Y(Math.max(lo - (hi - lo) * 0.04, Math.min(hi, at)))} fill="#e11d48" />
      {Array.from({ length: n + 1 }, (_, i) => { const whole = i % big === 0; const half = i % (big / 2) === 0; return <g key={i}><path d={`M${x + w / 2 - 1} ${Y(lo + i * every)}h${(whole ? 15 : half ? 11 : 7) * wide}`} stroke="#334155" strokeWidth={whole ? 2.4 : 1.4} />{whole && <Txt x={x + w / 2 + 18 * wide + 2} y={Y(lo + i * every) + 6} size={17} anchor="start">{Math.round(lo + i * every)}</Txt>}</g> })}
    </g>
  )
}
// a digital thermometer lying with its tip to the left; (x, y) = the tip
export const Digital = ({ x, y, s = 1, a = 0, shows, beep }: { x: number; y: number; s?: number; a?: number; shows: string; beep?: boolean }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}><rect x={0} y={-3} width={14} height={6} rx={3} fill="url(#i2-steel)" /><path d="M12 -5L44 -13H128Q138 -13 138 0Q138 13 128 13H44L12 5Z" fill="#fff" stroke="#b6c6d4" strokeWidth="2" /><rect x={50} y={-9} width={56} height={18} rx={4} fill={beep ? '#bbf7a0' : '#cfe3d4'} /><Txt x={78} y={6} size={15}>{shows}</Txt><circle cx={122} r={6} fill="#0f8bd8" />{beep && <path d="M146 -8q7 8 0 16M154 -13q11 13 0 26" stroke="#f59e0b" strokeWidth="3" fill="none" strokeLinecap="round" />}</g>
)
// a bowl of water; (x, y) = the middle of its rim
export const Bowl = ({ x, y, w = 100, c, steam, ice, t = 0 }: { x: number; y: number; w?: number; c: string; steam?: boolean; ice?: boolean; t?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${w / 100})`}><ellipse cy={48} rx={40} ry={6} fill="#10240f" opacity="0.15" /><path d="M-50 0Q-46 46 -18 48H18Q46 46 50 0Z" fill="url(#i2-white)" /><ellipse rx={50} ry={11} fill="#dbe5ee" /><ellipse cy={1} rx={45} ry={8.6} fill={c} />{ice && [[-20, 0], [8, 3], [24, -2]].map(([a, b]) => <rect key={a} x={a - 7} y={b - 8} width={14} height={11} rx={3} fill="#f1fbff" opacity="0.92" />)}{steam && [-18, 2, 22].map((a, i) => <path key={a} d={`M${a} ${-14 - ((t * 12 + i * 7) % 12)}q6 -7 0 -13t0 -12`} stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.75" />)}</g>
)
export const Hand = ({ x, y, skin = '#c68642', flip, glow, s = 1 }: { x: number; y: number; skin?: string; flip?: boolean; glow?: string; s?: number }) => <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>{glow && <ellipse cy={-2} rx={28} ry={32} fill={glow} opacity="0.45" />}<path d="M-11 10V26M-4 12V32M4 12V31M11 10V26M-14 2L-23 14" stroke={skin} strokeWidth="7.6" strokeLinecap="round" /><rect x={-15} y={-18} width={30} height={32} rx={9} fill={skin} /><rect x={-12} y={-66} width={24} height={54} rx={6} fill={skin} /><rect x={-16} y={-80} width={32} height={34} rx={6} fill="#0f766e" /></g>
