import type { ReactNode } from 'react'

// Small drawing helpers for the experiments' scenes (400 × 240). Everything moves with t, the seconds run.

const INK = '#1e293b'

// an emoji or a word
export function E({ e, x, y, size = 30, turn = 0, flip = false, fade = 1 }: { e: string; x: number; y: number; size?: number; turn?: number; flip?: boolean; fade?: number }) {
  return (
    <text transform={`translate(${x} ${y}) rotate(${turn})${flip ? ' scale(-1 1)' : ''}`} fontSize={size} textAnchor="middle" dominantBaseline="central" opacity={fade}>
      {e}
    </text>
  )
}
export function T({ x, y, size = 12, color = INK, anchor = 'middle', children }: { x: number; y: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={800} fill={color} textAnchor={anchor}>
      {children}
    </text>
  )
}

// the place behind it all
const SKIES: Record<string, [string, string, string]> = {
  day: ['#bae6fd', '#f0f9ff', '#86efac'],
  night: ['#0f172a', '#312e81', '#14532d'],
  room: ['#fef3c7', '#fffbeb', '#d6b48a'],
  lab: ['#e0f2fe', '#f8fafc', '#cbd5e1'],
  space: ['#020617', '#1e1b4b', '#1e1b4b'],
  body: ['#ffe4e6', '#fff1f2', '#fff1f2'],
  storm: ['#334155', '#64748b', '#3f6212'],
  dark: ['#0f172a', '#1e293b', '#334155'],
}
export function Place({ is, floor = 200 }: { is: string; floor?: number }) {
  const [top, low, ground] = SKIES[is]
  return (
    <>
      <defs>
        <linearGradient id={`sky-${is}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={low} />
        </linearGradient>
      </defs>
      <rect width={400} height={240} fill={`url(#sky-${is})`} />
      {floor < 240 && <rect y={floor} width={400} height={240 - floor} fill={ground} />}
      {(is === 'night' || is === 'space') && [23, 71, 118, 164, 205, 251, 298, 343, 380].map((x, i) => <circle key={x} cx={x} cy={12 + ((i * 37) % 70)} r={1.4} fill="#fff" />)}
    </>
  )
}

// a place along a line of corners: 0 = start, 1 = end
function along(path: number[][], k: number): [number, number] {
  const lens = path.slice(1).map(([x, y], i) => Math.hypot(x - path[i][0], y - path[i][1]))
  let left = k * lens.reduce((a, b) => a + b, 0)
  for (let i = 0; i < lens.length; i++) {
    if (left <= lens[i] || i === lens.length - 1) {
      const p = lens[i] ? Math.min(1, left / lens[i]) : 0
      return [path[i][0] + (path[i + 1][0] - path[i][0]) * p, path[i][1] + (path[i + 1][1] - path[i][1]) * p]
    }
    left -= lens[i]
  }
  return [path[0][0], path[0][1]]
}
// little balls running along a path (electrons, air, food…). speed 0 = they stand still
export function Flow({ path, t, n = 8, speed = 0.2, color = '#facc15', r = 4, sign }: { path: number[][]; t: number; n?: number; speed?: number; color?: string; r?: number; sign?: string }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const k = (((i / n + t * speed) % 1) + 1) % 1
        const [x, y] = along(path, k)
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={r} fill={color} stroke={INK} strokeWidth={0.8} />
            {sign && <text x={x} y={y + 0.5} fontSize={r * 1.9} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill="#fff">{sign}</text>}
          </g>
        )
      })}
    </>
  )
}
export function Line({ path, color = '#64748b', w = 4, dash }: { path: number[][]; color?: string; w?: number; dash?: string }) {
  return <polyline points={path.map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round" />
}

// particles in a box: they jiggle (wild small) or fly around (wild big)
export function Crowd({ x, y, w, h, n, t, wild = 4, color = '#38bdf8', r = 4, sign, pack = 1 }: { x: number; y: number; w: number; h: number; n: number; t: number; wild?: number; color?: string; r?: number; sign?: string; pack?: number }) {
  const cols = Math.max(1, Math.round(Math.sqrt((n * w) / Math.max(1, h * pack))))
  const rows = Math.ceil(n / cols)
  const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const hh = h * pack
        const cx = x + ((i % cols) + 0.5) * (w / cols) + Math.sin(t * (3 + (i % 4)) + i * 1.7) * wild
        const cy = y + h - hh + (Math.floor(i / cols) + 0.5) * (hh / rows) + Math.cos(t * (2.6 + (i % 3)) + i * 2.3) * wild
        return (
          <g key={i} transform={`translate(${clamp(cx, x + r, x + w - r)} ${clamp(cy, y + r, y + h - r)})`}>
            <circle r={r} fill={color} stroke={INK} strokeWidth={0.6} />
            {sign && <text y={0.5} fontSize={r * 1.9} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill="#fff">{sign}</text>}
          </g>
        )
      })}
    </>
  )
}

// a glass with something in it. level 0 … 1
export function Glass({ x, y, w, h, level, color = '#7dd3fc', children }: { x: number; y: number; w: number; h: number; level: number; color?: string; children?: ReactNode }) {
  return (
    <g>
      <rect x={x} y={y + h * (1 - level)} width={w} height={h * level} fill={color} opacity={0.75} />
      {children}
      <path d={`M ${x} ${y} V ${y + h} H ${x + w} V ${y}`} fill="none" stroke="#94a3b8" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}
// a meter: value 0 … 1
export function Bar({ x, y, w = 90, value, color = '#22c55e', label }: { x: number; y: number; w?: number; value: number; color?: string; label: string }) {
  return (
    <g>
      <rect x={x - 5} y={y - 15} width={w + 10} height={28} rx={7} fill="#fff" opacity={0.85} />
      <text x={x} y={y - 4} fontSize={10} fontWeight={800} fill={INK}>{label}</text>
      <rect x={x} y={y} width={w} height={8} rx={4} fill="#cbd5e1" />
      <rect x={x} y={y} width={w * Math.max(0, Math.min(1, value))} height={8} rx={4} fill={color} />
    </g>
  )
}
// a lamp in the scene itself
export function Lamp({ x, y, on, color = '#fde047', r = 12 }: { x: number; y: number; on: boolean; color?: string; r?: number }) {
  return (
    <g>
      {on && <circle cx={x} cy={y} r={r * 2.2} fill={color} opacity={0.35} />}
      <circle cx={x} cy={y} r={r} fill={on ? color : '#94a3b8'} stroke={INK} strokeWidth={2} />
      <rect x={x - r * 0.5} y={y + r - 1} width={r} height={r * 0.6} fill="#64748b" stroke={INK} strokeWidth={1.5} />
    </g>
  )
}
export function Arrow({ from, to, color = '#ef4444', w = 4 }: { from: [number, number]; to: [number, number]; color?: string; w?: number }) {
  const a = Math.atan2(to[1] - from[1], to[0] - from[0])
  const tip = (d: number) => `${to[0] - Math.cos(a + d) * w * 3},${to[1] - Math.sin(a + d) * w * 3}`
  return (
    <g>
      <line x1={from[0]} y1={from[1]} x2={to[0] - Math.cos(a) * w} y2={to[1] - Math.sin(a) * w} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${to[0]},${to[1]} ${tip(0.5)} ${tip(-0.5)}`} fill={color} />
    </g>
  )
}
// a sign with a few words
export function Tag({ x, y, children, color = '#fff', ink = INK, w }: { x: number; y: number; children: string; color?: string; ink?: string; w?: number }) {
  const width = w ?? children.length * 6.6 + 14
  return (
    <g>
      <rect x={x - width / 2} y={y - 11} width={width} height={20} rx={8} fill={color} stroke={INK} strokeWidth={1.5} />
      <text x={x} y={y + 3.5} fontSize={11} fontWeight={800} fill={ink} textAnchor="middle">{children}</text>
    </g>
  )
}
// a bar magnet: N is at the left end unless flipped
export function Magnet({ x, y, flip = false, w = 70 }: { x: number; y: number; flip?: boolean; w?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-11} width={w / 2} height={22} fill={flip ? '#3b82f6' : '#ef4444'} stroke={INK} strokeWidth={2} />
      <rect x={0} y={-11} width={w / 2} height={22} fill={flip ? '#ef4444' : '#3b82f6'} stroke={INK} strokeWidth={2} />
      <T x={-w / 4} y={5} size={13} color="#fff">{flip ? 'S' : 'N'}</T>
      <T x={w / 4} y={5} size={13} color="#fff">{flip ? 'N' : 'S'}</T>
    </g>
  )
}
// a clock on the wall. m = minutes since midnight
export function Clock({ x, y, r, m, light = true }: { x: number; y: number; r: number; m: number; light?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={light ? '#fff' : '#334155'} stroke="#1e293b" strokeWidth={4} />
      {[0, 90, 180, 270].map((a) => <path key={a} d={`M0 ${-r + 4}V${-r + 11}`} stroke="#64748b" strokeWidth={3} transform={`rotate(${a})`} />)}
      <path d={`M0 0V${-r * 0.5}`} stroke="#1e293b" strokeWidth={6} strokeLinecap="round" transform={`rotate(${(m / 720) * 360})`} />
      <path d={`M0 0V${-r * 0.78}`} stroke="#dc2626" strokeWidth={3} strokeLinecap="round" transform={`rotate(${(m % 60) * 6})`} />
    </g>
  )
}
