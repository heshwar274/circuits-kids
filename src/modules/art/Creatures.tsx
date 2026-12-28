import type { ReactNode } from 'react'
import { wide } from '../game/ease'
import type { Person } from '../game/People'
import { Txt } from '../kit'

// 🧒🐐 The people and animals of the drawing kit, drawn in the same soft light as the plants. (x, y) = on the ground between
// the feet; s = size; t = seconds, for everything that moves; flip: looks to the left.

export type Feel = 'happy' | 'wow' | 'sad' | 'think' | 'tired'
type BuddyProps = { p: Person; x: number; y: number; s?: number; t?: number; walk?: boolean; wave?: boolean; point?: boolean; flip?: boolean; feel?: Feel; hold?: ReactNode; armTurn?: number; armTurnL?: number }

const JEANS = ['#33415c', '#2c4a7c', '#3a3f63', '#27506b', '#6b5b45']
export function Buddy({ p, x, y, s = 1, t = 0, walk, wave, point, flip, feel = 'happy', hold, armTurn, armTurnL }: BuddyProps) {
  const step = walk ? Math.sin(t * 10) * 26 : 0
  const up = walk ? Math.abs(Math.sin(t * 10)) * -3 : Math.sin(t * 2.4 + p.no) * -0.8
  const blink = (t + p.no * 0.7) % 3.4 > 3.25
  const arm = (side: -1 | 1, turn: number) => (
    <g transform={`rotate(${turn} ${side * 13} -64)`}><path d={`M${side * 13} -64L${side * 19} -42`} stroke={p.jersey} strokeWidth="9.5" strokeLinecap="round" />{side === 1 && hold && <g transform="translate(20 -37)">{hold}</g>}<circle cx={side * 20} cy={-37} r={4.8} fill={p.skin} /></g>
  )
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={3} cy={1} rx={20} ry={4} fill="#10240f" opacity="0.25" />
      {([-1, 1] as const).map((k) => (
        <g key={k} transform={`rotate(${k * step} ${k * 6} -38)`}>
          <path d={`M${k * 6} -38L${k * 7} -7`} stroke={p.pants ?? JEANS[p.no % JEANS.length]} strokeWidth="11" strokeLinecap="round" />
          <path d={`M${k * 7 - 6} -1Q${k * 7 - 6} -9 ${k * 7} -8Q${k * 7 + 9} -6 ${k * 7 + 9} -1Z`} fill="#fff" /><rect x={k * 7 - 6} y={-2} width={15} height={3} rx={1.5} fill={p.jersey} />
        </g>
      ))}
      <g transform={`translate(0 ${up})`}>
        {p.girl && <path d="M-14 -96Q-20 -74 -13 -66H13Q20 -74 14 -96Z" fill={p.hair} />}
        {arm(-1, armTurnL ?? (walk ? -step : 6))}
        <path d="M-15 -64Q-14 -72 0 -72Q14 -72 15 -64L16 -38Q16 -34 12 -34H-12Q-16 -34 -16 -38Z" fill={p.jersey} />
        <path d="M3 -72Q14 -72 15 -64L16 -38Q16 -34 12 -34H5Q9 -52 3 -72Z" fill="#000" opacity="0.14" />
        <path d="M-9 -48H9L7 -39H-7Z" fill="#000" opacity="0.13" /><path d="M-4 -70v9M4 -70v9" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
        {arm(1, armTurn !== undefined ? armTurn : wave ? -148 + Math.sin(t * 9) * 16 : point ? -72 : walk ? step : -6)}
        <rect x={-4.5} y={-76} width={9} height={8} rx={4} fill={p.skin} />
        <circle cx={-16} cy={-91} r={3.4} fill={p.skin} /><circle cx={16} cy={-91} r={3.4} fill={p.skin} />
        <path d="M-16 -94Q-16 -110 0 -110Q16 -110 16 -94Q16 -75 0 -74Q-16 -75 -16 -94Z" fill={p.skin} />
        <path d={p.girl ? 'M-17 -92Q-19 -115 0 -115Q19 -115 17 -92Q14 -103 4 -105Q-8 -104 -17 -92Z' : 'M-17 -95Q-19 -116 2 -116Q19 -115 17 -95Q14 -102 9 -103Q-4 -99 -12 -103Q-16 -101 -17 -95Z'} fill={p.hair} />
        {p.look === 'tail' && <path d="M12 -110Q30 -112 25 -86Q22 -98 12 -102Z" fill={p.hair} />}
        {p.look === 'band' && <path d="M-15 -103Q0 -113 15 -103" stroke="#ffd84a" strokeWidth="3" fill="none" />}
        {blink ? <path d="M-10 -91h7M3 -91h7" stroke="#1f2937" strokeWidth="2" strokeLinecap="round" /> : [-6.5, 6.5].map((a) => <g key={a}><ellipse cx={a} cy={-91} rx={2.9} ry={feel === 'wow' ? 4.4 : 3.7} fill="#1f2430" /><circle cx={a + 1} cy={-92.6} r={1.2} fill="#fff" /></g>)}
        <path d={feel === 'sad' || feel === 'tired' ? 'M-10 -98l6 -2.5M10 -98l-6 -2.5' : feel === 'think' ? 'M-10 -99h6M4 -101l6 1' : 'M-10 -98.5q3 -2.5 6 -0.8M10 -98.5q-3 -2.5 -6 -0.8'} stroke={p.hair} strokeWidth="1.8" fill="none" strokeLinecap="round" />
        {p.look === 'cap' && <><path d="M-17 -98Q-18 -117 1 -117Q18 -117 17 -98Z" fill={p.jersey} /><path d="M2 -100Q22 -103 28 -96Q16 -95 2 -97Z" fill={p.jersey} /><path d="M2 -100Q22 -103 28 -96Q16 -95 2 -97Z" fill="#000" opacity="0.25" /></>}
        {p.look === 'helmet' && <><path d="M-19 -99Q-20 -121 0 -121Q20 -121 19 -99Z" fill="url(#i2-yellow)" /><rect x={-23} y={-101} width={46} height={5} rx={2.5} fill="#e79a06" /><path d="M-4 -121h8v20h-8Z" fill="#fff" opacity="0.5" /></>}
        {feel === 'tired' && <><path d="M-11 -93.5h8M3 -93.5h8" stroke={p.skin} strokeWidth="5" /><path d="M-11 -91h8M3 -91h8" stroke="#1f2430" strokeWidth="1.4" /><path d="M20 -104q5 8 0 10q-5 -2 0 -10ZM-22 -96q4 7 0 9q-4 -2 0 -9Z" fill="#4db7f0" /></>}
        {p.look === 'glasses' && <g fill="none" stroke="#e5e7eb" strokeWidth="1.8"><circle cx={-6.5} cy={-91} r={5.6} /><circle cx={6.5} cy={-91} r={5.6} /><path d="M-1 -91h2" /></g>}
        <circle cx={-10.5} cy={-84.5} r={2.6} fill="#ff6b6b" opacity="0.3" /><circle cx={10.5} cy={-84.5} r={2.6} fill="#ff6b6b" opacity="0.3" />
        {feel === 'happy' ? <path d="M-5.5 -84.5Q0 -83 5.5 -84.5Q4 -78 0 -78Q-4 -78 -5.5 -84.5Z" fill="#8c2f39" /> : feel === 'wow' ? <ellipse cx={0} cy={-81.5} rx={2.8} ry={3.6} fill="#8c2f39" /> : <path d={feel === 'sad' || feel === 'tired' ? 'M-4.5 -80q4.5 -4 9 0' : 'M-3.5 -81.5q4 -1.5 7 0'} stroke="#8c2f39" strokeWidth="2" fill="none" strokeLinecap="round" />}
      </g>
    </g>
  )
}
// the name under a person
export const Tag = ({ x, y, name, color, w = 78 }: { x: number; y: number; name: string; color: string; w?: number }) => (
  <g><rect x={x - w / 2} y={y} width={w} height={26} rx={13} fill="#fff" /><rect x={x - w / 2} y={y} width={w} height={26} rx={13} fill={color} opacity="0.16" /><Txt x={x} y={y + 19} size={17} fill={color}>{name}</Txt></g>
)
// what somebody says: a soft white bubble, its tip at (x, y)
export function Bubble({ x, y, text, w: least, bad }: { x: number; y: number; text: string; w: number; bad?: boolean }) {
  const w = Math.max(least, wide(text, 17))
  const c = x < 0 || x > 460 ? x : Math.max(w / 2 + 4, Math.min(456 - w / 2, x)) // it stays inside the picture
  return <g><path d={`M${x - 8} ${y - 12}L${x} ${y}L${x + 8} ${y - 12}Z`} fill="#fff" /><rect x={c - w / 2} y={y - 44} width={w} height={34} rx={17} fill="#fff" /><Txt x={c} y={y - 21} size={17} fill={bad ? '#c81e4b' : '#1e3a5f'}>{text}</Txt></g>
}

export type AnimalId = 'goat' | 'camel' | 'yak' | 'frog' | 'fish' | 'bird'
type AProps = { x: number; y: number; s?: number; t?: number; walk?: boolean; flip?: boolean; sad?: boolean }
const Eye = ({ x, y, r = 2.4 }: { x: number; y: number; r?: number }) => <g><circle cx={x} cy={y} r={r} fill="#1f2430" /><circle cx={x + r * 0.35} cy={y - r * 0.4} r={r * 0.38} fill="#fff" /></g>
const Legs = ({ at, len, w, color, t, walk, foot }: { at: number[]; len: number; w: number; color: string; t: number; walk?: boolean; foot?: (x: number) => ReactNode }) => (
  <>{at.map((a, i) => <g key={a} transform={`rotate(${walk ? Math.sin(t * 11 + i * 1.9) * 20 : 0} ${a} ${-len})`}><path d={`M${a} ${-len}V-2`} stroke={color} strokeWidth={w} strokeLinecap="round" />{foot?.(a)}</g>)}</>
)

function Goat({ t = 0, walk, sad }: AProps) {
  return (
    <g>
      <Legs at={[-13, -7, 9, 15]} len={16} w={4.6} color="#cfc4b5" t={t} walk={walk} foot={(a) => <rect x={a - 3} y={-4} width={6} height={4} rx={1} fill="#5b4a3a" />} />
      <path d="M-20 -24Q-28 -30 -25 -34" stroke="#d9cfc2" strokeWidth="5" strokeLinecap="round" fill="none" />
      <rect x={-21} y={-33} width={40} height={20} rx={10} fill="url(#i2-goat)" />
      <g transform={`rotate(${sad ? 16 : Math.sin(t * 2) * 3} 16 -30)`}>
        <path d="M12 -28L20 -46L28 -40L22 -24Z" fill="#f4eee6" />
        <path d="M21 -52Q14 -62 8 -58M25 -53Q21 -64 15 -64" stroke="#8d7a66" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        <path d="M18 -46Q8 -46 8 -40Q14 -39 19 -42Z" fill="#e3d6c6" /><path d="M17 -48Q19 -56 27 -53L39 -43Q40 -37 33 -37L22 -39Q16 -41 17 -48Z" fill="url(#i2-goat)" />
        <Eye x={26} y={-46.5} /><path d="M32 -37q1 7 -2 9q-3 -4 -1 -9Z" fill="#d9cfc2" /><path d="M39 -42q-2 2 -4 0" stroke="#a48f7c" strokeWidth="1.3" fill="none" />
      </g>
    </g>
  )
}
function Camel({ t = 0, walk }: AProps) {
  return (
    <g>
      <Legs at={[-19, -11, 12, 20]} len={34} w={6} color="#c08a45" t={t} walk={walk} foot={(a) => <ellipse cx={a + 1} cy={-2} rx={6.6} ry={3} fill="#8e5f2b" />} />
      <path d="M-26 -40Q-34 -34 -31 -24" stroke="#b97d38" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M-28 -40Q-28 -52 -14 -54Q-4 -82 8 -54Q26 -54 27 -42Q26 -30 12 -29H-14Q-28 -29 -28 -40Z" fill="url(#i2-camel)" />
      <path d="M20 -44Q34 -40 36 -62Q37 -76 44 -78" stroke="#d69f58" strokeWidth="10" strokeLinecap="round" fill="none" />
      <path d="M38 -83Q42 -90 50 -86L62 -79Q64 -72 56 -72L43 -73Q36 -76 38 -83Z" fill="#e5b36c" /><path d="M41 -85l-2 -7l6 4Z" fill="#c08a45" />
      <Eye x={47.5} y={-81} /><path d="M61 -76q-4 2 -7 0" stroke="#8e5f2b" strokeWidth="1.4" fill="none" />
    </g>
  )
}
function Yak({ t = 0, walk }: AProps) {
  return (
    <g>
      <Legs at={[-18, -9, 10, 19]} len={18} w={7.5} color="#3b2415" t={t} walk={walk} foot={(a) => <rect x={a - 4} y={-4} width={8} height={4} rx={1.5} fill="#1f130a" />} />
      <path d="M-29 -34Q-38 -26 -34 -10L-28 -14Z" fill="#3b2415" />
      <path d="M-30 -30Q-30 -50 -6 -51Q8 -58 20 -48Q32 -42 30 -28L30 -14L25 -8L20 -14L14 -6L8 -13L2 -6L-4 -13L-10 -6L-16 -13L-22 -7L-28 -14Z" fill="url(#i2-yak)" />
      {[-22, -12, -2, 8, 18].map((a) => <path key={a} d={`M${a} -40q-4 12 -1 24`} stroke="#96694b" strokeWidth="1.6" fill="none" opacity="0.7" />)}
      <path d="M31 -46Q26 -62 34 -64M43 -46Q51 -60 45 -66" stroke="#e9dcc6" strokeWidth="3.6" fill="none" strokeLinecap="round" />
      <path d="M26 -40Q26 -52 38 -51Q50 -50 48 -36Q47 -22 38 -22Q28 -23 26 -40Z" fill="#5a3a26" /><path d="M29 -48Q38 -56 46 -47L42 -40L38 -45L34 -39Z" fill="#7a5238" />
      <ellipse cx={39} cy={-27} rx={7} ry={5} fill="#b99379" /><circle cx={36.5} cy={-27.5} r={1.1} fill="#3b2415" /><circle cx={41.5} cy={-27.5} r={1.1} fill="#3b2415" /><Eye x={33} y={-37.5} /><Eye x={44} y={-37.5} />
    </g>
  )
}
function Frog({ t = 0 }: AProps) {
  const puff = 1 + Math.abs(Math.sin(t * 3)) * 0.12
  return (
    <g>
      <path d="M-14 -3Q-28 -2 -24 -14Q-16 -20 -10 -12ZM14 -3Q28 -2 24 -14Q16 -20 10 -12Z" fill="#4aa93f" />
      {[-1, 1].map((k) => <path key={k} d={`M${k * 14} -3L${k * 29} 1L${k * 25} -3L${k * 31} -4L${k * 24} -6Z`} fill="#86d63a" />)}
      <ellipse cx={0} cy={-14} rx={17} ry={14} fill="url(#i2-frog)" /><ellipse cx={0} cy={-9 * puff} rx={10} ry={7 * puff} fill="#eaf8b5" />
      <circle cx={-9} cy={-26} r={6.4} fill="#8fd935" /><circle cx={9} cy={-26} r={6.4} fill="#8fd935" /><circle cx={-9} cy={-26.5} r={4.4} fill="#fff" /><circle cx={9} cy={-26.5} r={4.4} fill="#fff" /><Eye x={-8.4} y={-26.3} /><Eye x={8.4} y={-26.3} />
      <path d="M-9 -17Q0 -11 9 -17" stroke="#2c6b28" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </g>
  )
}
function Fish({ t = 0 }: AProps) {
  const w = Math.sin(t * 7) * 5
  return (
    <g>
      <path d={`M-18 -14Q-28 ${-26 + w} -34 ${-24 + w}Q-30 -14 -34 ${-3 + w}Q-26 -4 -18 -14Z`} fill="#e2510f" />
      <path d="M-6 -24Q2 -36 12 -25ZM-2 -4Q4 4 10 -4Z" fill="#e2510f" />
      <path d="M-22 -14Q-6 -32 14 -25Q27 -20 29 -13Q26 -5 14 -2Q-6 3 -22 -14Z" fill="url(#i2-fish)" />
      <path d="M2 -27Q-5 -14 2 -1L8 -1Q1 -14 8 -26.5Z" fill="#fff" opacity="0.9" />
      <path d="M15 -21Q10 -14 15 -7" stroke="#9c330a" strokeWidth="2" fill="none" /><path d="M-1 -14q-6 -5 -9 0q3 5 9 0Z" fill="#ffc46b" />
      <Eye x={21} y={-16} r={2.8} /><path d="M28 -11q-3 1.6 -5 0" stroke="#9c330a" strokeWidth="1.3" fill="none" />
    </g>
  )
}
function Bird({ t = 0, walk }: AProps) {
  const f = walk ? Math.sin(t * 14) : -0.2
  return (
    <g>
      <path d="M-10 -10L-24 -6L-22 -13Z" fill="#c01f3a" />
      {!walk && <path d="M-1 -3V1M4 -3V1" stroke="#f59e0b" strokeWidth="1.8" />}
      <ellipse cx={0} cy={-11} rx={13} ry={8.5} fill="#ef3e55" /><ellipse cx={3} cy={-8} rx={8} ry={5} fill="#ffd9c7" />
      <circle cx={11} cy={-18} r={7} fill="#ef3e55" /><path d="M17 -19L25 -16.5L17 -14Z" fill="#ffb01f" /><Eye x={13} y={-19.5} r={2} />
      <path d={`M3 -14Q-6 ${-16 - f * 18} -16 ${-14 - f * 22}Q-14 -8 1 -8Z`} fill="#a8152f" />
    </g>
  )
}
const ALL = { goat: Goat, camel: Camel, yak: Yak, frog: Frog, fish: Fish, bird: Bird }
export function Animal({ id, ...a }: AProps & { id: AnimalId }) {
  const Body = ALL[id]
  const s = a.s ?? 1
  const hop = id === 'fish' ? Math.sin((a.t ?? 0) * 2) * 2 : 0
  return (
    <g transform={`translate(${a.x} ${a.y + hop}) scale(${a.flip ? -s : s} ${s})`}>
      {id !== 'fish' && !(id === 'bird' && a.walk) && <ellipse cx={3} cy={0} rx={id === 'frog' ? 20 : id === 'bird' ? 12 : 28} ry={3.5} fill="#10240f" opacity="0.22" />}
      <Body {...a} />
    </g>
  )
}
export const Butterfly = ({ x, y, t, c = '#a855f7' }: { x: number; y: number; t: number; c?: string }) => {
  const k = 0.35 + Math.abs(Math.sin(t * 9)) * 0.65
  return <g transform={`translate(${x} ${y})`}><path d={`M0 0Q${-9 * k} -10 ${-9 * k} -2Q${-9 * k} 5 0 1ZM0 0Q${9 * k} -10 ${9 * k} -2Q${9 * k} 5 0 1Z`} fill={c} /><path d="M0 -4V4" stroke="#1f2430" strokeWidth="1.6" strokeLinecap="round" /></g>
}
