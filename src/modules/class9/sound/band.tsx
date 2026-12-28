import type { ReactNode } from 'react'
import { Buddy } from '../../art/Creatures'
import type { Feel } from '../../art/Creatures'
import { rnd } from '../../game/ease'
import type { Person } from '../../game/People'
import { Astro } from './art'
import { shake } from './cast'

// 🥁 The instruments as they really are. A tabla is a PAIR: the small wooden dayan (right hand), the big metal bayan (left hand).
// Nothing moves by itself: a hand hits, a finger plucks, breath blows.

const Rice = ({ age, force, w }: { age: number; force: number; w: number }) => <g>{Array.from({ length: 9 }, (_, i) => {
  const up = age < 0 ? 0 : Math.abs(Math.sin(age * (6 + rnd(i) * 4))) * force * Math.exp(-age * 1.9) * (14 + rnd(i, 2) * 30)
  return <ellipse key={i} cx={(i - 4) * w * 0.2} cy={-2 + rnd(i, 3) * 4 - up} rx={3} ry={1.8} fill="#fff" stroke="#94a3b8" strokeWidth="0.8" />
})}</g>
type DrumProps = { x: number; y: number; s?: number; age?: number; force?: number; move?: number; rice?: boolean }
// (x, y) = the middle of its foot. move: the skin at this moment, instead of age
export const Dayan = ({ x, y, s = 1, age = -1, force = 1, move, rice }: DrumProps) => { const m = move ?? shake(age, force); return <g transform={`translate(${x} ${y}) scale(${s})`}>
  <ellipse cy={-2} rx={31} ry={7} fill="#b91c1c" /><path d="M-23 -50Q-31 -22 -27 -4H27Q31 -22 23 -50Z" fill="#8a4b22" /><path d="M8 -50Q14 -22 12 -4H27Q31 -22 23 -50Z" fill="#5f3115" /><path d="M-20 -48L-24 -6M-10 -46L-12 -5M0 -45V-5M10 -46L12 -5M20 -48L24 -6" stroke="#f1dfb8" strokeWidth="2.4" />
  <ellipse cy={-50} rx={24} ry={8.5} fill="#e9d3a3" stroke="#8a6a3a" strokeWidth="2" /><ellipse cy={-50 + m * 2.6} rx={19} ry={Math.max(2, 6.4 + m * 2)} fill="#fbf3dc" /><ellipse cy={-50 + m * 3.4} rx={9} ry={3} fill="#1f2937" />{rice && <g transform="translate(0 -51)"><Rice age={age} force={force} w={22} /></g>}</g> }
export const Bayan = ({ x, y, s = 1, age = -1, force = 1, move, rice }: DrumProps) => { const m = move ?? shake(age, force, 28, 2.2); return <g transform={`translate(${x} ${y}) scale(${s})`}>
  <ellipse cy={-2} rx={29} ry={7} fill="#b91c1c" /><path d="M-35 -48Q-39 -14 -18 -4H18Q39 -14 35 -48Z" fill="#b8c2cf" /><path d="M14 -46Q20 -14 6 -4H18Q39 -14 35 -48Z" fill="#7f8b9a" /><path d="M-31 -45L-20 -8M-16 -42L-10 -6M0 -41V-5M16 -42L10 -6M31 -45L20 -8" stroke="#f1dfb8" strokeWidth="2.4" />
  <ellipse cy={-48} rx={36} ry={11.5} fill="#e9d3a3" stroke="#8a6a3a" strokeWidth="2" /><ellipse cy={-48 + m * 3.4} rx={30} ry={Math.max(3, 9 + m * 2.6)} fill="#fbf3dc" /><ellipse cx={7} cy={-49 + m * 4.4} rx={11} ry={3.6} fill="#1f2937" />{rice && <g transform="translate(0 -50)"><Rice age={age} force={force} w={32} /></g>}</g> }

// a hand that comes down on (x, y) and lifts again; up: 0 = touches, 1 = lifted
export const Hand = ({ x, y, up = 0, flip, sleeve = '#ea580c', skin = '#c98a55' }: { x: number; y: number; up?: number; flip?: boolean; sleeve?: string; skin?: string }) => <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1) rotate(${up * 24}) translate(0 ${-up * 10})`} style={{ pointerEvents: 'none' }}>
  <path d="M38 -28L78 -62" stroke={sleeve} strokeWidth="24" strokeLinecap="round" /><path d="M20 -13L40 -30" stroke={skin} strokeWidth="15" strokeLinecap="round" /><path d="M16 -15L-6 -5M18 -11L-4 0M22 -8L3 3" stroke={skin} strokeWidth="6.5" strokeLinecap="round" /><ellipse cx={19} cy={-13} rx={11} ry={9} fill={skin} /></g>

type Player = { p: Person; x: number; y: number; s: number; t: number; space?: boolean; feel?: Feel }
const lift = (u: number) => Math.sin(Math.PI * u)
// Farid at his tabla: right hand and left hand take turns. (x, y) = on the ground between his feet
export const Drummer = ({ p, x, y, s, t, space, feel, rest }: Player & { rest?: boolean }) => {
  const every = 0.72, at = (off: number) => (t + off) % every, r = rest ? -1 : at(0), l = rest ? -1 : at(every / 2)
  const arms = { armTurn: -6 - (rest ? 0 : lift(r / every) * 42), armTurnL: 6 + (rest ? 0 : lift(l / every) * 42) }
  return <g>{space ? <Astro p={p} x={x} y={y} s={s} t={t} feel={feel} {...arms} /> : <Buddy p={p} x={x} y={y} s={s} t={t} feel={feel} {...arms} />}
    <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-34 -5L-38 1M34 -5L38 1" stroke="#475569" strokeWidth="4" strokeLinecap="round" /><rect x={-40} y={-9} width={80} height={5} rx={2} fill="#64748b" /><Bayan x={-21} y={-8} s={0.47} age={l} /><Dayan x={21} y={-8} s={0.47} age={r} /></g></g>
}
export const Flute = ({ x, y, s = 1, a = 0 }: { x: number; y: number; s?: number; a?: number }) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}><rect x={-8} y={-2.6} width={64} height={5.2} rx={2.4} fill="#d9a441" /><path d="M-4 -2.6v5.2M50 -2.6v5.2" stroke="#b91c1c" strokeWidth="2.4" /><g fill="#5f3115"><circle r={1.3} />{[18, 23, 28, 34, 39, 44].map((q) => <circle key={q} cx={q} r={1.2} />)}</g></g>
// Bina: the bansuri at her lips, both hands on it
export const Flutist = ({ p, x, y, s, t, feel }: Player) => <g><Buddy p={p} x={x} y={y} s={s} t={t} feel={feel} armTurn={-112} armTurnL={-134} /><g transform={`translate(${x} ${y}) scale(${s})`}><Flute x={0} y={-79} a={3} /><circle cx={19} cy={-76} r={4.4} fill={p.skin} /><circle cx={37} cy={-76} r={4.4} fill={p.skin} /></g></g>
// Leela at the microphone
export const Singer = ({ p, x, y, s, t, feel, wave }: Player & { wave?: boolean }) => <g><Buddy p={p} x={x} y={y} s={s} t={t} feel={feel} wave={wave} /><g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-24 0H-8M-16 0V-66L-9 -74" stroke="#94a3b8" strokeWidth="2.6" fill="none" strokeLinecap="round" /><circle cx={-7} cy={-76} r={4.4} fill="#334155" /></g></g>

// a guitar that lies on its side: the string that is played runs from the bridge (x0) to the nut (x1), at y
export const Guitar = ({ x0, x1, y, children }: { x0: number; x1: number; y: number; children?: ReactNode }) => <g>
  <path d={`M${x0 - 34} ${y}C${x0 - 34} ${y - 58} ${x0 + 34} ${y - 58} ${x0 + 54} ${y - 36}C${x0 + 74} ${y - 50} ${x0 + 110} ${y - 42} ${x0 + 110} ${y}C${x0 + 110} ${y + 42} ${x0 + 74} ${y + 50} ${x0 + 54} ${y + 36}C${x0 + 34} ${y + 58} ${x0 - 34} ${y + 58} ${x0 - 34} ${y}Z`} fill="#d08a3e" stroke="#7a4517" strokeWidth="4" />
  <circle cx={x0 + 76} cy={y} r={21} fill="#2b1608" stroke="#7a4517" strokeWidth="4" /><rect x={x0 + 100} y={y - 12} width={x1 - x0 - 96} height={24} fill="#4a2a12" /><rect x={x1 + 2} y={y - 16} width={34} height={32} rx={6} fill="#7a4517" />{[10, 24].map((q) => <g key={q} fill="#e2e8f0"><circle cx={x1 + q} cy={y - 19} r={4} /><circle cx={x1 + q} cy={y + 19} r={4} /></g>)}
  <rect x={x0 - 7} y={y - 18} width={9} height={36} rx={3} fill="#2b1608" /><rect x={x1} y={y - 13} width={4} height={26} fill="#f8fafc" />{[-10, -6, 6, 10].map((q) => <path key={q} d={`M${x0} ${y + q}H${x1}`} stroke="#e2e8f0" strokeWidth="1" opacity="0.7" />)}{children}</g>
// a string that swings to and fro between x0 and x1; m = where its middle is now
export const StringLine = ({ x0, x1, y, m }: { x0: number; x1: number; y: number; m: number }) => <g><path d={`M${x0} ${y}Q${(x0 + x1) / 2} ${y - Math.abs(m) * 2} ${x1} ${y}Q${(x0 + x1) / 2} ${y + Math.abs(m) * 2} ${x0} ${y}`} fill="#fde68a" opacity="0.35" /><path d={`M${x0} ${y}Q${(x0 + x1) / 2} ${y + m * 2} ${x1} ${y}`} stroke="#fff7d6" strokeWidth="3.4" fill="none" /></g>
export const Bell = ({ x, y, m, s = 1 }: { x: number; y: number; m: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 -14V0" stroke="#475569" strokeWidth="5" />{m !== 0 && [-1, 1].map((q) => <path key={q} d="M-30 54Q-24 2 0 2Q24 2 30 54Z" fill="#facc15" opacity="0.4" transform={`translate(${q * Math.abs(m) * 5} 0) scale(${1 + Math.abs(m) * 0.05} 1)`} />)}<path d="M-30 54Q-24 2 0 2Q24 2 30 54Z" fill="#facc15" stroke="#a16207" strokeWidth="3" transform={`scale(${1 + m * 0.05} 1)`} /><path d="M-22 40Q-18 12 -6 10" stroke="#fef9c3" strokeWidth="5" fill="none" strokeLinecap="round" /><circle cy={60} r={6} fill="#a16207" /></g>
