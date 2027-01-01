import type { ReactNode } from 'react'
import { ease } from '../modules/game/ease'
import { range } from '../modules/game/tools'
import { Txt } from '../modules/kit'
import { M } from '../teach/films/kit'

// 🎨 things that several "Where is this used?" films need
const INK = '#1e293b'

// a car from the side, driving to the right. (x, y) = on the road, in the middle. roll = metres driven
export const Car = ({ x, y, s = 1, c = '#dc2626', roll = 0, open, brake }: { x: number; y: number; s?: number; c?: string; roll?: number; open?: boolean; brake?: boolean }) => (
  <M x={x} y={y} s={s}>
    <ellipse cx={0} cy={0} rx={104} ry={6} fill="#000" opacity="0.18" />
    <path d="M-100 -18V-44Q-98 -54 -84 -56L-62 -58L-38 -88Q-34 -92 -26 -92H24Q32 -92 38 -86L62 -58L88 -52Q100 -48 100 -36V-18Z" fill={c} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M-50 -58L-30 -83H-4V-58ZM4 -83H24L48 -58H4Z" fill="#dbeafe" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    {open && <path d="M52 -54L88 -49Q96 -46 96 -36V-26H52Z" fill="#f8fafc" stroke={INK} strokeWidth="2" />}
    <rect x={-101} y={-46} width={8} height={11} rx={3} fill={brake ? '#ff2d2d' : '#991b1b'} />{brake && <circle cx={-99} cy={-41} r={15} fill="#ff2d2d" opacity="0.35" />}
    <rect x={91} y={-44} width={9} height={10} rx={3} fill="#fde68a" />
    {[-60, 60].map((w) => <M key={w} x={w} y={-16} r={roll * 60}><circle r={17} fill="#111827" /><circle r={9} fill="#cbd5e1" />{range(5).map((i) => <path key={i} d="M0 0V-8" stroke="#475569" strokeWidth="2.5" transform={`rotate(${i * 72})`} />)}</M>)}
  </M>
)
// waves that run from (x, y) to one side: dir 1 = right, -1 = left. k 0 … 1 = how far the newest one is
export const Waves = ({ x, y, t, dir = 1, far = 90, c = '#7c3aed', n = 4, speed = 0.5 }: { x: number; y: number; t: number; dir?: 1 | -1; far?: number; c?: string; n?: number; speed?: number }) => (
  <g fill="none" stroke={c} strokeWidth="4" strokeLinecap="round">
    {range(n).map((i) => {
      const k = (i / n + t * speed) % 1
      const r = 6 + k * 14
      return <path key={i} d={`M${x + dir * k * far} ${y - r}q${dir * r * 0.7} ${r} 0 ${2 * r}`} opacity={Math.sin(k * Math.PI)} />
    })}
  </g>
)
// a small dark screen with one big word or number
export const Screen = ({ x, y, w = 104, name, value, c = '#4ade80' }: { x: number; y: number; w?: number; name: string; value: string; c?: string }) => <g><rect x={x} y={y} width={w} height={52} rx={10} fill="#0f172a" stroke="#475569" strokeWidth="2.5" /><Txt x={x + w / 2} y={y + 18} size={13} fill="#cbd5e1">{name}</Txt><Txt x={x + w / 2} y={y + 42} size={20} fill={c}>{value}</Txt></g>
export const Road = ({ y = 190, roll = 0, sky = '#dbeafe' }: { y?: number; roll?: number; sky?: string }) => <g><rect width={460} height={250} fill={sky} /><rect y={y} width={460} height={250 - y} fill="#64748b" />{range(8).map((i) => <rect key={i} x={((((i * 70 - roll * 60) % 560) + 560) % 560) - 50} y={y + 28} width={36} height={5} rx={2} fill="#f8fafc" />)}</g>
// the sensor the student has just used, big
export const Chip = ({ x, y, s = 1, c = '#0369a1', name, children }: { x: number; y: number; s?: number; c?: string; name: string; children?: ReactNode }) => <M x={x} y={y} s={s}><rect x={-62} y={-34} width={124} height={68} rx={8} fill={c} stroke={INK} strokeWidth="3" />{children}<Txt x={0} y={28} size={12} fill="#fff">{name}</Txt>{range(4).map((i) => <rect key={i} x={-29 + i * 17} y={34} width={6} height={15} fill="#facc15" />)}</M>
// the last picture: the places of the film, side by side
export const Places = ({ t, list }: { t: number; list: [emoji: string, name: string][] }) => (
  <g>
    <rect width={460} height={250} fill="#ecfdf5" />
    {list.map(([e, name], i) => {
      const k = ease(t, 0.4 + i * 0.8, 1 + i * 0.8)
      return <M key={name} x={80 + (i % 3) * 150} y={72 + Math.floor(i / 3) * 104} s={k}><rect x={-64} y={-44} width={128} height={88} rx={14} fill="#fff" stroke="#34d399" strokeWidth="3" /><text y={8} fontSize={38} textAnchor="middle">{e}</text><Txt x={0} y={34} size={14}>{name}</Txt></M>
    })}
  </g>
)
export const Eyes = () => <g>{[-32, 32].map((x) => <g key={x}><circle cx={x} cy={-6} r={19} fill="#cbd5e1" stroke="#1e293b" strokeWidth="3" /><circle cx={x} cy={-6} r={11} fill="#475569" /></g>)}</g>
export const Fan = ({ x, y, turn, s = 1 }: { x: number; y: number; turn: number; s?: number }) => <M x={x} y={y} s={s}><circle r={26} fill="#e2e8f0" stroke="#1e293b" strokeWidth="3" /><g transform={`rotate(${turn})`}>{[0, 90, 180, 270].map((a) => <ellipse key={a} cy={-12} rx={6} ry={12} fill="#0284c7" transform={`rotate(${a})`} />)}</g><circle r={5} fill="#1e293b" /></M>
