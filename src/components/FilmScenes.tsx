import type { ReactNode } from 'react'
import Mascot from './Mascot'

// ======================================================================
// 🎬 The pictures of the two short films on the front page (FrontFilm.tsx plays them).
// Every picture is drawn from the time t (seconds since its scene began), so it is sharp on every screen,
// needs no video file, and also works without internet. The stage is 480 wide and 270 high.
// ======================================================================

const W = 480
const H = 270
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const part = (t: number, from: number, to: number) => Math.max(0, Math.min(1, (t - from) / (to - from)))
const ease = (t: number, from: number, to: number) => {
  const k = part(t, from, to)
  return k * k * (3 - 2 * k)
}
// comes in a little too big, then settles
const pop = (t: number, at: number) => {
  const k = part(t, at, at + 0.45)
  return k === 0 ? 0 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2
}

type S = { t: number }
type At = { x: number; y: number; s?: number }

// colours used by several scenes (once in the picture; the names start with ff- so nothing else uses them)
export const FilmPaint = () => (
  <defs>
    {(
      [
        ['dusk', ['#0b1437', '#3b2a6b', '#c0566b', '#f9a65a']],
        ['space', ['#03061a', '#0b1236', '#1b1546']],
        ['marsSky', ['#8f4a3a', '#d98a5b', '#f6cf9c']],
        ['marsDusk', ['#120d24', '#41243b', '#8a3f38']],
        ['soil', ['#c8552b', '#8e3216', '#5f1f0e']],
        ['soilBack', ['#b9603c', '#a34a2a']],
        ['white', ['#ffffff', '#dbe4ee', '#94a3b8']],
        ['steel', ['#e2e8f0', '#94a3b8', '#475569']],
        ['gold', ['#fde68a', '#f59e0b', '#b45309']],
        ['panel', ['#3b82f6', '#1e3a8a', '#172554']],
        ['night', ['#0b1224', '#15213f', '#1f3260']],
        ['desk', ['#1e293b', '#0f172a']],
        ['teal', ['#0f766e', '#115e59', '#134e4a']],
        ['uno', ['#0ea5b7', '#0e7490', '#155e75']],
        ['day', ['#38bdf8', '#7dd3fc', '#e0f2fe']],
        ['floor', ['#e2e8f0', '#cbd5e1']],
        ['red', ['#fb7185', '#e11d48', '#9f1239']],
        ['green', ['#4ade80', '#16a34a', '#166534']],
      ] as [string, string[]][]
    ).map(([id, stops]) => (
      <linearGradient key={id} id={`ff-${id}`} x1="0" y1="0" x2="0" y2="1">
        {stops.map((c, i) => <stop key={c} offset={i / (stops.length - 1)} stopColor={c} />)}
      </linearGradient>
    ))}
    <radialGradient id="ff-mars" cx="0.32" cy="0.3" r="0.8"><stop offset="0" stopColor="#ffb27a" /><stop offset="0.45" stopColor="#d9622f" /><stop offset="0.8" stopColor="#7c2a12" /><stop offset="1" stopColor="#2a0d08" /></radialGradient>
    <radialGradient id="ff-earth" cx="0.32" cy="0.3" r="0.8"><stop offset="0" stopColor="#bae6fd" /><stop offset="0.45" stopColor="#2f80ed" /><stop offset="1" stopColor="#0b1e4d" /></radialGradient>
    {[['glowWarm', '#fde68a'], ['glowRed', '#fb7185'], ['glowBlue', '#7dd3fc'], ['glowGreen', '#4ade80']].map(([id, c]) => (
      <radialGradient key={id} id={`ff-${id}`}><stop offset="0" stopColor={c} stopOpacity="0.9" /><stop offset="0.4" stopColor={c} stopOpacity="0.35" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient>
    ))}
    <radialGradient id="ff-dark" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.45" /></radialGradient>
  </defs>
)
const paint = (id: string) => `url(#ff-${id})`

const Back = ({ fill }: { fill: string }) => <rect width={W} height={H} fill={paint(fill)} />
export const Vignette = () => <rect width={W} height={H} fill={paint('dark')} />
const Glow = ({ x, y, r, c, o = 1 }: { x: number; y: number; r: number; c: string; o?: number }) => <circle cx={x} cy={y} r={r} fill={paint(`glow${c}`)} opacity={o} />
const Stars = ({ t, n = 70, h = H, o = 1 }: { t: number; n?: number; h?: number; o?: number }) => (
  <g fill="#fff" opacity={o}>{range(n).map((i) => <circle key={i} cx={(i * 137.5 + t * (i % 3)) % W} cy={(i * 71.3) % h} r={0.5 + (i % 4) * 0.35} opacity={0.5 + 0.45 * Math.sin(t * 2 + i * 1.7)} />)}</g>
)
// the camera: the point (x, y) comes to the middle, s times bigger
const Camera = ({ x, y, s, children }: { x: number; y: number; s: number; children: ReactNode }) => <g transform={`translate(${W / 2} ${H / 2}) scale(${s}) translate(${-x} ${-y})`}>{children}</g>
const Words = ({ x, y, size, children, fill = '#fff', o = 1, anchor = 'middle' }: { x: number; y: number; size: number; children: ReactNode; fill?: string; o?: number; anchor?: 'start' | 'middle' }) => (
  <text x={x} y={y} fontSize={size} fontWeight="800" textAnchor={anchor} fill={fill} opacity={o}>{children}</text>
)

// ---------- film 1: the Mars rover ----------

// (x, y) = the ground under the middle wheel. dust: 0 to 1 · on: the status light is green
function Rover({ x, y, s = 1, roll = 0, dust = 0, on = true, look = 0, t = 0 }: At & { roll?: number; dust?: number; on?: boolean; look?: number; t?: number }) {
  const bump = (i: number) => Math.sin(roll * 1.3 + i * 2) * 1.2
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={84} ry={7} fill="#2a0d08" opacity="0.45" />
      {/* legs */}
      <g stroke="#334155" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={`M-14 -44L-56 ${-16 + bump(0)}M-14 -44L0 ${-16 + bump(1)}M22 -44L56 ${-16 + bump(2)}`} />
      </g>
      <circle cx={-14} cy={-44} r={5} fill={paint('steel')} />
      {/* body */}
      <g transform={`translate(0 ${bump(1) * 0.5})`}>
        <path d="M-52 -76H48L58 -62V-46Q58 -42 54 -42H-50Q-56 -42 -56 -48V-70Q-56 -76 -52 -76Z" fill={paint('white')} stroke="#1e293b" strokeWidth="1.6" />
        <path d="M-56 -52H58V-46Q58 -42 54 -42H-50Q-56 -42 -56 -48Z" fill={paint('gold')} />
        {range(5).map((i) => <path key={i} d={`M${-44 + i * 22} -51l8 8`} stroke="#fff" strokeWidth="1" opacity="0.55" />)}
        <rect x={-46} y={-71} width={30} height={13} rx={2.5} fill="#1e293b" /><path d="M-42 -64.500H-30M-42 -61.500H-24" stroke="#67e8f9" strokeWidth="1.2" />
        <Glow x={44} y={-62} r={on ? 14 : 14 * (0.6 + 0.4 * Math.sin(t * 6))} c={on ? 'Green' : 'Red'} />
        <circle cx={44} cy={-62} r={3.6} fill={on ? '#4ade80' : '#fb7185'} stroke="#1e293b" strokeWidth="1" />
        {/* solar panel */}
        <path d="M-6 -76V-90" stroke="#475569" strokeWidth="5" />
        <path d="M-66 -92H62L72 -100H-54Z" fill={paint('panel')} stroke="#cbd5e1" strokeWidth="1.4" />
        {range(6).map((i) => <path key={i} d={`M${-46 + i * 20} -92l11 -8`} stroke="#93c5fd" strokeWidth="0.8" />)}
        <path d="M-66 -92H62V-88H-66Z" fill="#64748b" />
        <path d="M-66 -92H62L72 -100Q30 -104 0 -102T-54 -100Z" fill="#b4562f" opacity={dust * 0.9} />
        {/* mast with the camera head */}
        <path d="M40 -98V-128" stroke="#64748b" strokeWidth="5" /><path d="M39 -98V-128" stroke="#e2e8f0" strokeWidth="1.5" />
        <g transform={`translate(40 -132) rotate(${look})`}>
          <rect x={-15} y={-11} width={34} height={18} rx={5} fill={paint('white')} stroke="#1e293b" strokeWidth="1.6" />
          <circle cx={11} cy={-2} r={6} fill="#0f172a" /><circle cx={11} cy={-2} r={3.4} fill={on ? '#38bdf8' : '#334155'} /><circle cx={12.500} cy={-3.500} r={1.2} fill="#fff" />
        </g>
        {/* dish */}
        <g transform={`translate(-42 -100) rotate(${on ? -28 : -4})`}>
          <path d="M0 0V-12" stroke="#64748b" strokeWidth="3" /><path d="M-16 -22Q0 -4 16 -22Z" fill={paint('white')} stroke="#1e293b" strokeWidth="1.4" /><path d="M0 -14V-28" stroke="#475569" strokeWidth="1.6" /><circle cx={0} cy={-29} r={2} fill="#f59e0b" />
        </g>
      </g>
      {/* wheels */}
      {[-56, 0, 56].map((wx, i) => (
        <g key={wx} transform={`translate(${wx} ${-14 + bump(i)}) rotate(${roll * 40})`}>
          <circle r={15} fill="#1e293b" />
          {range(12).map((k) => <rect key={k} x={-1.8} y={-17} width={3.6} height={4} rx={1} fill="#0f172a" transform={`rotate(${k * 30})`} />)}
          <circle r={10.500} fill={paint('steel')} />
          {range(5).map((k) => <path key={k} d="M0 0V-10" stroke="#334155" strokeWidth="2" transform={`rotate(${k * 72})`} />)}
          <circle r={3} fill="#f59e0b" />
        </g>
      ))}
    </g>
  )
}

export function Launch({ t }: S) {
  const up = Math.max(0, t - 0.7)
  const y = 214 - 26 * up * up
  const shake = t < 1.6 ? Math.sin(t * 60) * 0.8 : 0
  return (
    <Camera x={240 + shake} y={mix(150, 118, ease(t, 0.8, 3.4))} s={mix(1.18, 1, ease(t, 0, 3.4)) + 0.02}>
      <rect x={-40} y={-70} width={W + 80} height={H + 110} fill={paint('dusk')} />
      <Stars t={t} n={45} h={120} o={0.8} />
      <circle cx={392} cy={186} r={26} fill="#fff1c9" opacity="0.9" /><Glow x={392} y={186} r={95} c="Warm" o={0.6} />
      <path d="M-40 214Q50 172 130 206T300 200T440 196T540 210V320H-40Z" fill="#2b1d47" />
      <path d="M-40 226Q120 208 250 222T540 218V340H-40Z" fill="#150f2b" />
      {/* the tower */}
      <g stroke="#94a3b8" strokeWidth="2.4" fill="none"><path d="M182 226V72M200 226V72M182 72H200" />{range(8).map((i) => <path key={i} d={`M182 ${226 - i * 19}L200 ${207 - i * 19}`} strokeWidth="1.4" />)}</g>
      <path d={`M200 110H${mix(222, 206, ease(t, 0.3, 0.8))}`} stroke="#cbd5e1" strokeWidth="4" />
      <Glow x={240} y={y + 14} r={t > 0.35 ? 90 + 10 * Math.sin(t * 30) : 0} c="Warm" />
      {/* the rocket */}
      <g transform={`translate(240 ${y})`}>
        {t > 0.35 && (
          <g>
            <path d={`M-11 -4Q0 ${74 + 14 * Math.sin(t * 41)} 11 -4Z`} fill="#fb923c" /><path d={`M-7 -4Q0 ${46 + 9 * Math.sin(t * 53)} 7 -4Z`} fill="#fde047" /><path d="M-3.500 -4Q0 22 3.500 -4Z" fill="#fff" />
          </g>
        )}
        <path d="M-16 -34L-30 -2H-14ZM16 -34L30 -2H14Z" fill={paint('red')} />
        <path d="M-17 -4V-92Q-17 -128 0 -146Q17 -128 17 -92V-4Z" fill={paint('white')} /><path d="M6 -4V-138Q17 -122 17 -92V-4Z" fill="#475569" opacity="0.35" />
        <path d="M-15.500 -108Q-12 -132 0 -146Q12 -132 15.500 -108Z" fill={paint('red')} />
        <rect x={-17} y={-34} width={34} height={7} fill="#e11d48" />
        <circle cx={0} cy={-84} r={8} fill="#0f172a" stroke="#cbd5e1" strokeWidth="2.4" /><circle cx={-2} cy={-86} r={3} fill="#7dd3fc" />
        <path d="M-9 -4H9L12 2H-12Z" fill="#334155" />
      </g>
      {/* smoke that rolls over the ground */}
      {t > 0.35 && range(16).map((i) => {
        const k = part(t, 0.35 + (i % 5) * 0.09, 3.2)
        const side = i % 2 ? 1 : -1
        return <circle key={i} cx={240 + side * (8 + (i * 13) * k)} cy={228 - (i % 4) * 7 * k} r={(9 + (i % 5) * 4) * (0.4 + k)} fill={i % 3 ? '#f1e3e6' : '#f9c69a'} opacity={0.92 - k * 0.45} />
      })}
    </Camera>
  )
}

export function Voyage({ t }: S) {
  const k = ease(t, 0, 3.6)
  const x = mix(70, 250, k)
  const y = mix(196, 118, k) - Math.sin(k * Math.PI) * 14
  return (
    <g>
      <Back fill="space" />
      <ellipse cx={150} cy={70} rx={190} ry={60} fill="#6d28d9" opacity="0.13" transform="rotate(-18 150 70)" />
      <Stars t={t * 2} n={95} />
      <g transform={`translate(${mix(52, 34, k)} ${mix(222, 236, k)}) scale(${mix(1, 0.62, k)})`}>
        <Glow x={0} y={0} r={52} c="Blue" o={0.7} /><circle r={28} fill={paint('earth')} />
        <path d="M-18 -10Q-8 -22 4 -16T8 -2T-8 4ZM2 8Q14 2 18 10T6 22Z" fill="#4ade80" opacity="0.75" /><path d="M-24 2Q-6 -4 10 4M-10 -20Q4 -24 16 -16" stroke="#fff" strokeWidth="2.500" opacity="0.7" fill="none" strokeLinecap="round" />
      </g>
      <g transform={`translate(${mix(420, 376, k)} ${mix(96, 116, k)}) scale(${mix(0.62, 1.15, k)})`}>
        <circle r={92} fill="#fb923c" opacity="0.12" /><circle r={78} fill={paint('mars')} />
        <g fill="#7c2a12" opacity="0.5"><ellipse cx={-26} cy={-20} rx={15} ry={9} /><ellipse cx={14} cy={-38} rx={9} ry={5} /><ellipse cx={-6} cy={20} rx={20} ry={10} /><ellipse cx={-44} cy={14} rx={7} ry={5} /></g>
        <path d="M-68 -6Q-30 8 6 0T62 6" stroke="#5f1f0e" strokeWidth="5" opacity="0.35" fill="none" /><ellipse cx={-14} cy={-71} rx={22} ry={5} fill="#fff" opacity="0.7" />
      </g>
      <path d={`M60 206Q${mix(70, 160, k)} ${mix(200, 140, k)} ${x} ${y}`} stroke="#fff" strokeWidth="1.6" strokeDasharray="3 6" opacity="0.55" fill="none" />
      <g transform={`translate(${x} ${y}) rotate(${mix(-34, -12, k)})`}>
        <path d={`M-30 0Q${-52 - 6 * Math.sin(t * 40)} 0 -30 5Z`} fill="#fde047" /><Glow x={-32} y={2} r={20} c="Warm" />
        <path d="M-12 -7V-34H4V-7ZM-12 7V34H4V7Z" fill={paint('panel')} stroke="#cbd5e1" strokeWidth="1.2" /><path d="M-12 -16H4M-12 -25H4M-12 16H4M-12 25H4" stroke="#93c5fd" strokeWidth="0.8" />
        <path d="M-28 -9H14Q30 -7 34 0Q30 7 14 9H-28Z" fill={paint('white')} stroke="#1e293b" strokeWidth="1.2" /><rect x={-28} y={-9} width={7} height={18} fill={paint('gold')} /><circle cx={14} cy={-1} r={4} fill="#38bdf8" stroke="#1e293b" />
      </g>
    </g>
  )
}

// hills in three layers: the far ones move slowly when the camera drives along
function MarsLand({ move, dusk = 0 }: { move: number; dusk?: number }) {
  return (
    <g>
      <Back fill="marsSky" />
      <circle cx={360 - move * 0.03} cy={mix(70, 176, dusk)} r={13} fill="#fff7e0" /><Glow x={360 - move * 0.03} y={mix(70, 176, dusk)} r={62} c="Warm" o={0.8} />
      <g transform={`translate(${-move * 0.12} 0)`}><path d="M-20 180L40 142L74 158L128 118L196 164L250 140L312 172L372 132L420 154L488 122L560 168L640 140V230H-20Z" fill="#a85a42" opacity="0.6" /></g>
      <g transform={`translate(${-move * 0.32} 0)`}><path d="M-20 200Q60 160 140 188T300 182T460 188T640 176T760 190V240H-20Z" fill={paint('soilBack')} /></g>
      <rect y={200} width={W} height={70} fill={paint('soil')} />
      <g transform={`translate(${-move} 0)`}>
        {range(22).map((i) => { const s = 1 + (i % 4) * 0.5; return <g key={i} transform={`translate(${i * 47 - 20} ${212 + ((i * 29) % 52)}) scale(${s})`}><ellipse cy={3} rx={9} ry={2.6} fill="#3d1208" opacity="0.5" /><path d="M-8 3L-5 -4L2 -6L8 -1L9 3Z" fill={i % 3 ? '#a03c1c' : '#7a2a12'} /><path d="M-5 -4L2 -6L3 -2L-4 0Z" fill="#e08a5c" opacity="0.6" /></g> })}
      </g>
    </g>
  )
}

export function Explore({ t }: S) {
  const move = 150 * ease(t, 0, 2.6) + 10 * t
  const flash = part(t, 2.7, 2.78) - part(t, 2.78, 3.1)
  const send = ease(t, 3.05, 3.9)
  return (
    <g>
      <MarsLand move={move} />
      <path d="M0 226H190M0 233H190" stroke="#5f1f0e" strokeWidth="3" strokeDasharray="7 5" strokeDashoffset={move} opacity="0.8" />
      {t < 2.7 && range(6).map((i) => { const k = (t * 1.6 + i / 6) % 1; return <circle key={i} cx={140 - k * 46} cy={222 - k * 14 - (i % 3) * 3} r={3 + k * 9} fill="#e9a57c" opacity={(1 - k) * 0.55} /> })}
      <Rover x={205} y={230} s={1.02} roll={move / 15} look={mix(0, 8, ease(t, 2.2, 2.6))} t={t} />
      <g transform={`translate(${390 - Math.max(0, move - 150) * 0.6} 232)`}><path d="M-40 4L-32 -28L-8 -46L20 -38L38 -12L42 4Z" fill="#7a2a12" /><path d="M-32 -28L-8 -46L20 -38L2 -24Z" fill="#d97b4c" /><path d="M2 -24L20 -38L38 -12L42 4H10Z" fill="#5a1c0c" /></g>
      <rect width={W} height={H} fill="#fff" opacity={flash * 0.85} />
      {t > 2.85 && (
        <g transform={`translate(${mix(300, 398, send)} ${mix(96, 56, send)}) rotate(${mix(-8, 5, send)}) scale(${pop(t, 2.85) * mix(1.1, 0.92, send)})`}>
          <rect x={-56} y={-40} width={112} height={84} rx={4} fill="#fff" /><rect x={-50} y={-34} width={100} height={60} fill={paint('marsSky')} /><rect x={-50} y={8} width={100} height={18} fill={paint('soil')} /><path d="M-26 12L-20 -8L0 -20L20 -12L30 12Z" fill="#7a2a12" /><path d="M-20 -8L0 -20L20 -12L4 -4Z" fill="#d97b4c" />
          <Words x={0} y={39} size={10} fill="#334155">Photo from Mars</Words>
        </g>
      )}
      {t > 3 && range(3).map((i) => { const k = (t * 0.9 + i / 3) % 1; return <path key={i} d={`M${150 - k * 34} ${104 - k * 34}q-10 2 -12 12`} stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity={1 - k} /> })}
    </g>
  )
}

export function Silence({ t }: S) {
  const night = ease(t, 0, 1.8)
  return (
    <Camera x={mix(240, 232, ease(t, 0, 4))} y={mix(135, 146, ease(t, 0, 4))} s={mix(1, 1.18, ease(t, 0, 4))}>
      <MarsLand move={190} dusk={night} />
      <g opacity={night * 0.88}><Back fill="marsDusk" /></g>
      <Stars t={t} n={50} h={130} o={night} />
      <g opacity={night}><path d="M0 196Q120 176 240 192T480 188V270H0Z" fill="#2a0f12" /><ellipse cx={232} cy={236} rx={190} ry={16} fill="#5f2a1e" opacity="0.5" /></g>
      <Rover x={232} y={232} s={1.05} dust={0.85} on={t < 1.2} look={mix(0, 24, ease(t, 1.1, 1.9))} t={t} />
      {range(26).map((i) => <circle key={i} cx={(i * 53 + t * (46 + (i % 5) * 14)) % W} cy={110 + ((i * 37) % 130) + Math.sin(t * 2 + i) * 5} r={0.9 + (i % 3) * 0.7} fill="#f0b08a" opacity="0.5" />)}
      {t > 1.7 && (
        <g transform={`translate(368 66) scale(${pop(t, 1.7) * 0.92})`}>
          <rect x={-66} y={-26} width={132} height={52} rx={12} fill="#0b1020" stroke="#fb7185" strokeWidth="2.4" />
          {range(4).map((i) => <rect key={i} x={-52 + i * 9} y={8 - i * 5} width={6} height={6 + i * 5} rx={1.500} fill="#475569" />)}
          <path d="M-54 -14L-14 16" stroke="#fb7185" strokeWidth="3" strokeLinecap="round" />
          <Words x={24} y={-2} size={13} fill="#fecdd3">NO</Words><Words x={24} y={14} size={13} fill="#fecdd3" o={0.55 + 0.45 * Math.sin(t * 5)}>SIGNAL</Words>
        </g>
      )}
    </Camera>
  )
}

export function WakeIt({ t }: S) {
  const on = t > 1.6
  return (
    <g>
      <MarsLand move={190} dusk={0.75} />
      <rect width={W} height={H} fill="#120d24" opacity={mix(0.62, 0.3, ease(t, 1.5, 2.2))} />
      <Glow x={350} y={176} r={on ? 150 * pop(t, 1.6) : 0} c="Green" o={0.55} />
      <Rover x={350} y={234} s={0.98} dust={0.85} on={on} look={on ? -6 + 5 * Math.sin(t * 5) : 24} t={t} />
      {on && range(14).map((i) => { const k = part(t, 1.6, 2.7); const a = (i / 14) * Math.PI * 2; return <circle key={i} cx={350 + Math.cos(a) * 130 * k} cy={160 + Math.sin(a) * 82 * k} r={3.2 * (1 - k)} fill={i % 2 ? '#fde047' : '#86efac'} /> })}
      <g transform={`translate(${mix(-20, 0, ease(t, 0.1, 0.6))} 0)`} opacity={ease(t, 0.1, 0.6)}><Words x={28} y={92} size={34} anchor="start">Can you</Words></g>
      <g transform={`translate(${mix(-20, 0, ease(t, 0.35, 0.85))} 0)`} opacity={ease(t, 0.35, 0.85)}><Words x={28} y={130} size={34} anchor="start" fill="#fde047">wake it up?</Words></g>
      <g opacity={ease(t, 0.9, 1.4)}><rect x={28} y={150} width={164} height={5} rx={2.500} fill="#fb923c" /><Words x={28} y={180} size={16} anchor="start">Look. Guess. Test.</Words></g>
    </g>
  )
}

// ---------- film 2: what you can build ----------

function Led({ x, y, s = 1, c, on }: At & { c: 'red' | 'gold' | 'green'; on: number }) {
  const glow = { red: 'Red', gold: 'Warm', green: 'Green' }[c]
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-5 14V40M5 14V34" stroke="#cbd5e1" strokeWidth="2.6" />
      <Glow x={0} y={-4} r={64 * on} c={glow} />
      <path d="M-14 12V-6Q-14 -22 0 -22Q14 -22 14 -6V12Z" fill={paint(c)} opacity={mix(0.5, 1, on)} /><rect x={-17} y={10} width={34} height={6} rx={2} fill={paint(c)} />
      <path d="M-8 -4Q-8 -14 -1 -16" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.8" />
    </g>
  )
}

const WIRE_A = 'M132 118C132 40 226 36 256 92S282 148 313 146'
const WIRE_B = 'M168 118C172 92 196 92 210 130S250 226 300 214S330 190 330 168'
export function Circuit({ t }: S) {
  const a = ease(t, 0.3, 1.2)
  const b = ease(t, 1.2, 2.1)
  const on = ease(t, 2.1, 2.3)
  return (
    <Camera x={mix(232, 250, ease(t, 0, 3.8))} y={134} s={mix(1.03, 1.12, ease(t, 1.8, 3.8))}>
      <rect x={-30} y={-20} width={W + 60} height={H + 40} fill={paint('night')} />
      {range(13).map((i) => <path key={i} d={`M${i * 42 - 20} -20V300M-30 ${i * 26 - 10}H520`} stroke="#fff" strokeWidth="0.6" opacity="0.07" />)}
      <Glow x={325} y={118} r={240 * on} c="Warm" o={0.45} />
      {/* battery */}
      <rect x={104} y={132} width={92} height={96} rx={10} fill="#0f172a" /><rect x={104} y={132} width={92} height={34} rx={10} fill={paint('gold')} /><rect x={104} y={156} width={92} height={12} fill={paint('gold')} />
      <rect x={122} y={118} width={20} height={16} rx={4} fill={paint('steel')} /><rect x={158} y={118} width={20} height={16} rx={4} fill={paint('steel')} />
      <Words x={132} y={157} size={20} fill="#7f1d1d">+</Words><Words x={168} y={157} size={20} fill="#1e293b">−</Words><Words x={150} y={206} size={26}>9V</Words>
      {/* the bulb's own resistor */}
      <g fill="none" strokeLinecap="round" strokeWidth="6">
        <path d={WIRE_A} stroke="#ef4444" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - a} /><path d={WIRE_B} stroke="#38bdf8" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - b} />
        {on > 0 && <g stroke="#fef9c3" strokeWidth="3" strokeDasharray="2 16" strokeDashoffset={-t * 46}><path d={WIRE_A} /></g>}
        {on > 0 && <g stroke="#fef9c3" strokeWidth="3" strokeDasharray="2 16" strokeDashoffset={t * 46}><path d={WIRE_B} /></g>}
      </g>
      {/* bulb */}
      <g transform="translate(325 122)">
        <path d="M-13 14H13V40Q13 48 0 50Q-13 48 -13 40Z" fill={paint('steel')} />{[20, 27, 34].map((y) => <path key={y} d={`M-13 ${y}L13 ${y + 3}`} stroke="#475569" strokeWidth="2" />)}
        <path d="M-13 14Q-14 2 -24 -8A33 33 0 1 1 24 -8Q14 2 13 14Z" fill="#fef9c3" fillOpacity={mix(0.16, 0.95, on)} stroke="#e2e8f0" strokeWidth="2" />
        <path d="M-6 14V-10L-9 -20L-3 -14L0 -22L3 -14L9 -20L6 -10V14" fill="none" stroke={on > 0.5 ? '#f97316' : '#94a3b8'} strokeWidth="2.2" />
        <path d="M-20 -24Q-14 -40 0 -42" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.8" />
        {range(9).map((i) => { const g = (i / 8) * Math.PI + Math.PI; const r = 48 + 4 * Math.sin(t * 7 + i); return <path key={i} d={`M${Math.cos(g) * r} ${-26 + Math.sin(g) * r}L${Math.cos(g) * (r + 14)} ${-26 + Math.sin(g) * (r + 14)}`} stroke="#fde047" strokeWidth="4" strokeLinecap="round" opacity={on} /> })}
      </g>
    </Camera>
  )
}

const CODE: [string, string][] = [
  ['void loop() {', '#c4b5fd'],
  ['  digitalWrite(RED, HIGH);', '#fda4af'],
  ['  delay(1000);', '#7dd3fc'],
  ['  digitalWrite(RED, LOW);', '#fda4af'],
  ['  digitalWrite(GREEN, HIGH);', '#86efac'],
  ['  delay(1000);', '#7dd3fc'],
]
const LETTERS = CODE.reduce((n, [l]) => n + l.length, 0)
const BEFORE = CODE.map((_, i) => CODE.slice(0, i).reduce((n, [l]) => n + l.length, 0))
export function Coding({ t }: S) {
  const typed = Math.floor(part(t, 0.2, 2.2) * LETTERS)
  const line = t < 2.4 ? -1 : t < 3.3 ? 1 : 4
  const red = t >= 2.4 && t < 3.3 ? 1 : 0.06
  const green = t >= 3.3 ? 1 : 0.06
  return (
    <g>
      <Back fill="night" />
      <g transform={`translate(${mix(-30, 0, ease(t, 0, 0.5))} 0)`} opacity={ease(t, 0, 0.4)}>
        <rect x={22} y={34} width={292} height={200} rx={14} fill="#0b1020" stroke="#334155" strokeWidth="1.500" /><path d="M22 62V48Q22 34 36 34H300Q314 34 314 48V62Z" fill="#1e293b" />
        {['#fb7185', '#fbbf24', '#4ade80'].map((c, i) => <circle key={c} cx={40 + i * 15} cy={48} r={4.500} fill={c} />)}<Words x={168} y={53} size={12} fill="#cbd5e1">traffic_light.ino</Words>
        {line >= 0 && <rect x={28} y={70 + line * 26} width={280} height={24} rx={5} fill="#fde047" opacity="0.18" />}
        {CODE.map(([l, c], i) => { const n = Math.max(0, Math.min(l.length, typed - BEFORE[i])); return <text key={i} x={36} y={87 + i * 26} fontSize="15.500" fontWeight="600" fontFamily="ui-monospace, Consolas, monospace" fill={c} style={{ whiteSpace: 'pre' }}>{l.slice(0, n)}{typed < LETTERS && n > 0 && n < l.length ? '▌' : ''}</text> })}
      </g>
      <g transform={`translate(${mix(40, 0, ease(t, 0.1, 0.6))} 0)`}>
        <rect x={390} y={196} width={12} height={74} fill="#475569" /><rect x={354} y={40} width={84} height={166} rx={20} fill="#111827" stroke="#475569" strokeWidth="3" />
        {([[74, 'red', red], [123, 'gold', 0.06], [172, 'green', green]] as const).map(([y, c, on]) => <g key={y}><circle cx={396} cy={y} r={20} fill={paint(c)} opacity={mix(0.18, 1, on)} /><circle cx={396} cy={y} r={20} fill="none" stroke="#334155" strokeWidth="3" />{on > 0.5 && <><Glow x={396} y={y} r={58} c={c === 'red' ? 'Red' : 'Green'} /><circle cx={389} cy={y - 7} r={4} fill="#fff" opacity="0.7" /></>}</g>)}
      </g>
    </g>
  )
}

// a robot car that measures the way in front with sound, and turns away
export function RobotCar({ t }: S) {
  const go = ease(t, 0, 1.9)
  const back = ease(t, 2.5, 3.8)
  const x = mix(70, 262, go) - 170 * back
  const near = t > 1.7 && t < 2.6
  const facing = Math.cos(ease(t, 2.2, 2.7) * Math.PI)
  const cm = Math.max(12, Math.round(mix(90, 12, go) + 78 * back))
  return (
    <g>
      <Back fill="day" /><rect y={196} width={W} height={74} fill={paint('floor')} />
      {range(9).map((i) => <path key={i} d={`M${i * 60} 196L${(i - 4) * 86 + 240} 270`} stroke="#94a3b8" strokeWidth="1" opacity="0.5" />)}
      <circle cx={64} cy={56} r={90} fill="#fff" opacity="0.25" />
      {/* books as a wall */}
      <g transform="translate(392 0)">{[['#e11d48', 60, 30], ['#0ea5e9', 74, 28], ['#f59e0b', 66, 32], ['#16a34a', 78, 30]].map(([c, w, h], i) => <g key={i} transform={`translate(${(i % 2) * -5} ${214 - range(i).reduce((n, k) => n + [30, 28, 32, 30][k], 0) - Number(h)})`}><rect width={w} height={h} rx={4} fill={String(c)} /><rect x={5} y={5} width={Number(w) - 5} height={5} fill="#fff" opacity="0.55" /><rect y={Number(h) - 5} width={w} height={5} rx={2} fill="#000" opacity="0.18" /></g>)}</g>
      {t < 2.3 && range(3).map((i) => { const k = (t * 1.5 + i / 3) % 1; const px = x + 64 + k * Math.max(6, 384 - x - 64); return <path key={i} d={`M${px} ${168 - 10 - k * 14}q9 ${10 + k * 14} 0 ${20 + k * 28}`} stroke={near ? '#e11d48' : '#0284c7'} strokeWidth="3.500" fill="none" strokeLinecap="round" opacity={0.9 - k * 0.5} /> })}
      <g transform={`translate(${x} 214)`}>
        <ellipse cx={0} cy={3} rx={64} ry={7} fill="#0f172a" opacity="0.25" />
        <g transform={`scale(${Math.abs(facing) < 0.12 ? 0.12 : facing} 1)`}>
          <path d="M-54 -28H50Q58 -28 58 -20V-14H-58V-24Q-58 -28 -54 -28Z" fill={paint('gold')} />
          <rect x={-42} y={-52} width={66} height={24} rx={4} fill={paint('uno')} /><rect x={-34} y={-46} width={26} height={9} rx={1.500} fill="#0f172a" /><rect x={-2} y={-46} width={8} height={12} rx={1} fill="#cbd5e1" />{range(9).map((i) => <circle key={i} cx={-34 + i * 6} cy={-32} r={1.3} fill="#fde047" />)}
          <path d="M20 -40Q34 -62 44 -50" stroke="#ef4444" strokeWidth="2.6" fill="none" /><path d="M20 -36Q32 -52 44 -44" stroke="#22c55e" strokeWidth="2.6" fill="none" />
          <rect x={42} y={-60} width={14} height={30} rx={3} fill={paint('uno')} />{[-53, -38].map((y) => <g key={y}><rect x={54} y={y - 6} width={9} height={12} rx={2} fill={paint('steel')} /></g>)}
          {[-34, 34].map((wx) => <g key={wx} transform={`translate(${wx} -14) rotate(${x * 3.4})`}><circle r={16} fill="#1e293b" /><circle r={9} fill="#fbbf24" />{[0, 60, 120].map((a) => <path key={a} d="M0 -9V9" stroke="#92400e" strokeWidth="2" transform={`rotate(${a})`} />)}<circle r={2.500} fill="#1e293b" /></g>)}
        </g>
      </g>
      <g transform={`translate(${x} 122) scale(${pop(t, 0.3)})`}><rect x={-48} y={-22} width={96} height={34} rx={12} fill={near ? '#e11d48' : '#0f172a'} /><path d="M-6 11H6L0 19Z" fill={near ? '#e11d48' : '#0f172a'} /><Words x={0} y={2} size={18}>{near ? 'Wall!' : `${cm} cm`}</Words></g>
    </g>
  )
}

const Card = ({ t, i, title, fill, children }: { t: number; i: number; title: string; fill: string; children: ReactNode }) => (
  <g transform={`translate(${86 + i * 154} ${mix(330, 134, ease(t, i * 0.16, 0.55 + i * 0.16))})`}>
    <rect x={-69} y={-104} width={138} height={208} rx={18} fill="#000" opacity="0.25" transform="translate(0 5)" /><rect x={-69} y={-104} width={138} height={208} rx={18} fill={paint(fill)} stroke="#fff" strokeWidth="2.500" />
    {children}
    <path d="M-68 70H68V86Q68 103 51 103H-51Q-68 103 -68 86Z" fill="#fff" /><Words x={0} y={92} size={15.500} fill="#0f172a">{title}</Words>
  </g>
)
export function Sensors({ t }: S) {
  const water = ease(t, 0.9, 2.6)
  const lid = ease(t, 1.2, 1.7) - ease(t, 3, 3.4)
  const keys = Math.floor(part(t, 1, 2.2) * 4)
  const open = ease(t, 2.4, 2.9)
  return (
    <g>
      <Back fill="teal" />
      {range(12).map((i) => <circle key={i} cx={(i * 91) % W} cy={(i * 67) % H} r={20 + (i % 4) * 12} fill="#fff" opacity="0.04" />)}
      <Card t={t} i={0} title="Plant helper" fill="day">
        <g transform={`translate(0 34) rotate(${Math.sin(t * 1.6) * 2 * water})`}>
          <path d={`M0 4Q${mix(20, 0, water)} -30 ${mix(26, 0, water)} ${mix(-34, -72, water)}`} stroke="#15803d" strokeWidth="6" fill="none" strokeLinecap="round" />
          {[-1, 1].map((d) => <path key={d} d="M0 0Q26 -26 44 -6Q22 12 0 0Z" fill={water > 0.6 ? '#22c55e' : '#a3a635'} transform={`translate(${mix(12, 0, water)} ${mix(-18, -30, water)}) scale(${d * 0.9} 0.9) rotate(${mix(48, -8, water)})`} />)}
          <g transform={`translate(${mix(27, 0, water)} ${mix(-34, -74, water)}) scale(${0.65 + 0.4 * water})`}>{range(6).map((i) => <ellipse key={i} cx={0} cy={-13} rx={7} ry={12} fill="#fb7185" transform={`rotate(${i * 60})`} />)}<circle r={8} fill="#fde047" /></g>
        </g>
        <path d="M-30 32H30L23 68H-23Z" fill="#c2410c" /><rect x={-34} y={26} width={68} height={11} rx={4} fill="#ea580c" />
        <path d="M-68 -46H-44Q-34 -46 -34 -36V-30" stroke="#64748b" strokeWidth="8" fill="none" />{water > 0 && water < 1 && range(4).map((i) => { const k = (t * 1.8 + i / 4) % 1; return <path key={i} d="M0 -6Q5 2 0 5Q-5 2 0 -6Z" fill="#0284c7" transform={`translate(${-34 + k * 12} ${-24 + k * 48})`} /> })}
      </Card>
      <Card t={t} i={1} title="Smart dustbin" fill="soilBack">
        <g transform="translate(0 6)">
          <path d="M-30 -14H30L24 62H-24Z" fill={paint('steel')} />{[-14, 0, 14].map((x) => <path key={x} d={`M${x} -4L${x * 0.85} 54`} stroke="#475569" strokeWidth="3" strokeLinecap="round" opacity="0.6" />)}
          <g transform={`translate(-32 -16) rotate(${-68 * lid})`}><rect x={0} y={-8} width={66} height={10} rx={4} fill="#334155" /><rect x={26} y={-14} width={14} height={7} rx={3} fill="#334155" /></g>
          <rect x={-10} y={-8} width={20} height={11} rx={3} fill={paint('uno')} /><circle cx={-4} cy={-2.500} r={3} fill="#e2e8f0" /><circle cx={4} cy={-2.500} r={3} fill="#e2e8f0" />
          {t > 1.5 && t < 2.8 && (() => { const k = part(t, 1.6, 2.5); return <path d="M-9 -5L-3 -10L7 -8L10 1L4 9L-7 7Z" fill="#fef9c3" stroke="#ca8a04" strokeWidth="1.500" transform={`translate(${mix(46, 4, k)} ${-46 - Math.sin(k * Math.PI) * 26 + 46 * k * k}) rotate(${k * 260})`} opacity={k < 0.97 ? 1 : 0} /> })()}
        </g>
      </Card>
      <Card t={t} i={2} title="Keypad lock" fill="night">
        <Glow x={0} y={-48} r={54 * open} c="Green" />
        <g transform="translate(0 -44)"><path d="M-13 0V-14Q-13 -30 0 -30Q13 -30 13 -14V0" stroke="#e2e8f0" strokeWidth="6" fill="none" transform={`translate(0 ${-7 * open}) rotate(${22 * open} 13 0)`} /><rect x={-21} y={-3} width={42} height={31} rx={7} fill={open > 0.5 ? paint('green') : paint('gold')} /><circle cx={0} cy={10} r={4} fill="#0f172a" /><path d="M0 11V19" stroke="#0f172a" strokeWidth="3" /></g>
        {range(9).map((i) => { const press = [1, 4, 2, 8][keys - 1] === i && open === 0; return <g key={i} transform={`translate(${-28 + (i % 3) * 28} ${6 + Math.floor(i / 3) * 21})`}><rect x={-11} y={-9} width={22} height={17} rx={4} fill={press ? '#fde047' : '#334155'} /><Words x={0} y={4} size={12} fill={press ? '#0f172a' : '#fff'}>{i + 1}</Words></g> })}
      </Card>
    </g>
  )
}

// ---------- the ESP32: a board that talks without wires ----------

const WifiSign = ({ x, y, s = 1, c = '#fff' }: At & { c?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={c} strokeWidth="3.4" strokeLinecap="round" fill="none"><path d="M-14 -4A20 20 0 0 1 14 -4M-8.500 3A12 12 0 0 1 8.500 3" /><circle cy={9} r={1.4} fill={c} /></g>
)
const BlueSign = ({ x, y, s = 1 }: At) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-7 -7L7 6L0 13V-13L7 -6L-7 7" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" /></g>
)
// radio waves on their way from (x, y) to the right (d = 1) or to the left (d = -1)
const Waves = ({ t, x, y, far, d = 1, c = '#67e8f9', o = 1 }: { t: number; x: number; y: number; far: number; d?: 1 | -1; c?: string; o?: number }) => (
  <g stroke={c} strokeWidth="4" strokeLinecap="round" fill="none" opacity={o}>{range(3).map((i) => { const k = (t * 1.1 + i / 3) % 1; const r = 9 + k * 12; return <path key={i} d={`M${x + d * k * far} ${y - r}q${d * r * 0.7} ${r} 0 ${r * 2}`} opacity={Math.sin(k * Math.PI)} /> })}</g>
)
// the board, 200 wide and 104 high; its antenna is on the right
const Esp32 = ({ x, y, s = 1, on = 1 }: At & { on?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={5} y={7} width={200} height={104} rx={8} fill="#000" opacity="0.35" /><rect width={200} height={104} rx={8} fill="#1e293b" stroke="#64748b" strokeWidth="1.500" />
    {range(15).map((i) => <g key={i}><circle cx={14 + i * 12.300} cy={8} r={3} fill="#fbbf24" /><circle cx={14 + i * 12.300} cy={96} r={3} fill="#fbbf24" /></g>)}
    <rect x={-9} y={39} width={26} height={26} rx={3} fill={paint('steel')} />
    <rect x={26} y={24} width={14} height={12} rx={2} fill="#e2e8f0" /><circle cx={33} cy={30} r={3.500} fill="#334155" /><rect x={26} y={68} width={14} height={12} rx={2} fill="#e2e8f0" /><circle cx={33} cy={74} r={3.500} fill="#334155" />
    <rect x={56} y={26} width={8} height={6} rx={1} fill={on ? '#fb7185' : '#78716c'} /><Glow x={60} y={29} r={14 * on} c="Red" />
    <rect x={76} y={18} width={124} height={68} rx={3} fill="#0b1020" /><rect x={81} y={22} width={84} height={60} rx={3} fill={paint('steel')} stroke="#f8fafc" strokeWidth="1" />
    <Words x={123} y={58} size={19} fill="#0f172a">ESP32</Words>
    <path d="M171 26H194V34H176V42H194V50H176V58H194V66H176V74H194" fill="none" stroke="#fbbf24" strokeWidth="2.600" />
  </g>
)
const Handset = ({ x, y, link, children }: { x: number; y: number; link: 'Wi-Fi' | 'Bluetooth'; children: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={5} y={8} width={122} height={212} rx={20} fill="#000" opacity="0.3" /><rect width={122} height={212} rx={20} fill="#0f172a" stroke="#94a3b8" strokeWidth="2.500" /><rect x={7} y={9} width={108} height={194} rx={13} fill="#f8fafc" />
    <path d="M7 40V22Q7 9 20 9H102Q115 9 115 22V40Z" fill={link === 'Wi-Fi' ? '#0369a1' : '#1d4ed8'} />
    {link === 'Wi-Fi' ? <WifiSign x={28} y={24} s={0.62} /> : <BlueSign x={22} y={25} s={0.7} />}<Words x={link === 'Wi-Fi' ? 68 : 69} y={30} size={14}>{link}</Words>
    {children}
  </g>
)
const Finger = ({ x, y, down }: { x: number; y: number; down: number }) => (
  <g transform={`translate(${x} ${y + 7 * (1 - down)}) rotate(-14)`}>
    {down > 0.6 && <circle r={15} fill="none" stroke="#0284c7" strokeWidth="2.500" opacity="0.6" />}
    <path d="M-7 2Q-7 -5 0 -5Q7 -5 7 2V24Q20 24 21 34V48Q20 62 6 62Q-8 62 -14 48L-20 36Q-18 29 -7 36Z" fill="#f2b48a" stroke="#8a4b24" strokeWidth="1.800" strokeLinejoin="round" />
  </g>
)

const Badge = ({ t, x, at, fill, name, children }: S & { x: number; at: number; fill: string; name: string; children: ReactNode }) => (
  <g transform={`translate(${x} 224) scale(${pop(t, at)})`}><rect x={-80} y={-22} width={160} height={44} rx={22} fill={fill} stroke="#fff" strokeWidth="2" />{children}<Words x={18} y={7} size={20}>{name}</Words></g>
)
export function MeetEsp32({ t }: S) {
  const zoom = mix(1.32, 1.42, ease(t, 0, 3.8))
  return (
    <g>
      <Back fill="night" />
      {range(13).map((i) => <path key={i} d={`M${i * 42 - 10} 0V270M0 ${i * 26}H480`} stroke="#fff" strokeWidth="0.6" opacity="0.06" />)}
      <Glow x={240} y={110} r={210} c="Blue" o={0.55} />
      <Esp32 x={218 - 100 * zoom} y={mix(-170, 106 - 52 * zoom, ease(t, 0, 0.6))} s={zoom} />
      <Waves t={t} x={372} y={106} far={74} o={ease(t, 0.8, 1.1)} />
      <Badge t={t} x={146} at={0.9} fill="#0369a1" name="Wi-Fi"><WifiSign x={-46} y={0} s={0.9} /></Badge>
      <Badge t={t} x={334} at={1.500} fill="#1d4ed8" name="Bluetooth"><BlueSign x={-56} y={0} s={1.05} /></Badge>
    </g>
  )
}

// the mission "Phone-controlled light": tap the switch, the message flies, the light follows
const TAPS = [1, 2.3, 3.4]
export function PhoneLight({ t }: S) {
  const state = (late: number) => TAPS.filter((at) => t >= at + late).length % 2
  const slide = TAPS.reduce((k, at, i) => mix(k, i % 2 ? 0 : 1, ease(t, at, at + 0.15)), 0)
  const lit = state(0.45)
  const flying = TAPS.some((at) => t > at && t < at + 0.6)
  const down = Math.max(...TAPS.map((at) => 1 - Math.min(1, Math.abs(t - at) / 0.3)))
  return (
    <g>
      <Back fill="night" /><rect y={222} width={W} height={48} fill={paint('desk')} />
      <Glow x={92} y={66} r={200 * lit} c="Warm" o={0.5} />
      {/* pin 2 → resistor → LED → GND */}
      <path d="M70 142V122M70 104V96" stroke="#ef4444" strokeWidth="4.500" fill="none" strokeLinecap="round" /><path d="M116 94V142" stroke="#0f172a" strokeWidth="7" /><path d="M116 94V142" stroke="#94a3b8" strokeWidth="4" />
      <rect x={63} y={101} width={14} height={24} rx={5} fill="#e7cfa0" stroke="#92703a" strokeWidth="1" />{[['#dc2626', 106], ['#dc2626', 112], ['#78350f', 118]].map(([c, y]) => <rect key={y} x={63} y={Number(y)} width={14} height={3} fill={String(c)} />)}
      <path d="M70 96Q70 90 86 90M116 94Q116 90 100 90" stroke="#cbd5e1" strokeWidth="3" fill="none" />
      <g transform="translate(93 50) scale(1.45)"><path d="M-5 14V28M5 14V28" stroke="#cbd5e1" strokeWidth="2.200" /><path d="M-14 12V-6Q-14 -22 0 -22Q14 -22 14 -6V12Z" fill={paint('gold')} opacity={mix(0.45, 1, lit)} /><rect x={-17} y={10} width={34} height={6} rx={2} fill={paint('gold')} /><path d="M-8 -4Q-8 -14 -1 -16" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.8" /><Glow x={0} y={-4} r={52 * lit} c="Warm" /></g>
      <Esp32 x={36} y={136} s={0.95} />
      <Waves t={t * 1.3} x={326} y={176} far={72} d={-1} o={flying ? 1 : 0.25} />
      <Handset x={336} y={26} link="Wi-Fi">
        <rect x={15} y={56} width={92} height={74} rx={12} fill="#e2e8f0" /><Words x={61} y={78} size={16} fill="#0f172a">Light</Words>
        <rect x={31} y={90} width={60} height={30} rx={15} fill={slide > 0.5 ? '#16a34a' : '#64748b'} /><circle cx={mix(46, 76, slide)} cy={105} r={12} fill="#fff" />
        <Words x={61} y={192} size={24} fill={slide > 0.5 ? '#166534' : '#475569'}>{slide > 0.5 ? 'ON' : 'OFF'}</Words>
        <Finger x={66} y={108} down={down} />
      </Handset>
    </g>
  )
}

const Key = ({ x, y, w, on, arrow }: At & { w: number; on: boolean; arrow: number }) => (
  <g transform={`translate(${x} ${y + (on ? 2 : 0)})`}><rect x={-w / 2} y={-22} width={w} height={44} rx={11} fill={on ? '#0e7490' : '#cffafe'} stroke="#0e7490" strokeWidth="2" /><path d="M0 -11L11 2H4V11H-4V2H-11Z" fill={on ? '#fff' : '#155e75'} transform={`rotate(${arrow})`} /></g>
)
// the mission "Bluetooth robot", seen from above: the button held on the phone moves the car
const DRIVE: [number, number, 'Forward' | 'Left'][] = [[0.5, 1.7, 'Forward'], [1.7, 2.1, 'Left'], [2.1, 2.9, 'Forward'], [2.9, 3.3, 'Left'], [3.3, 4.3, 'Forward']]
export function PhoneRobot({ t }: S) {
  const held = DRIVE.find(([from, to]) => t >= from && t < to)?.[2]
  const x = mix(212, 412, part(t, 0.5, 1.7)) - 150 * part(t, 3.3, 4.3)
  const y = mix(200, 78, part(t, 2.1, 2.9))
  const turn = -90 * (ease(t, 1.7, 2.1) + ease(t, 2.9, 3.3))
  const home = pop(t, 4.2)
  return (
    <g>
      <Back fill="teal" />
      <rect x={168} y={24} width={294} height={222} rx={14} fill="#fff7ed" stroke="#9a3412" strokeWidth="5" />
      {range(6).map((i) => <path key={i} d={`M${210 + i * 42} 28V242M172 ${28 + (i + 0.5) * 38}H458`} stroke="#fdba74" strokeWidth="1" opacity="0.5" />)}
      {/* the way it drove */}
      <path d={`M212 200H${Math.min(412, t < 1.7 ? x : 412)}${t > 2.1 ? `V${y}` : ''}${t > 3.3 ? `H${x}` : ''}`} stroke="#0891b2" strokeWidth="4" strokeDasharray="2 9" strokeLinecap="round" fill="none" opacity="0.7" />
      {/* a block in the way, and the goal */}
      <rect x={248} y={122} width={106} height={36} rx={6} fill="#000" opacity="0.18" transform="translate(4 5)" />{[['#e11d48', 0], ['#0ea5e9', 1], ['#f59e0b', 2]].map(([c, i]) => <g key={c}><rect x={248 + Number(i) * 36} y={122} width={34} height={36} rx={5} fill={String(c)} /><rect x={253 + Number(i) * 36} y={126} width={24} height={5} rx={2} fill="#fff" opacity="0.45" /></g>)}
      <g transform={`translate(206 78) scale(${1 + 0.35 * home})`}><circle r={19} fill="#fef3c7" stroke="#d97706" strokeWidth="2" /><path d="M0 -13L4 -4.500L13 -3.500L6.500 3L8 12L0 7.500L-8 12L-6.500 3L-13 -3.500L-4 -4.500Z" fill="#f59e0b" /></g>
      {/* the car from above */}
      <g transform={`translate(${x} ${y})`}>
        {held && range(2).map((i) => { const k = (t * 1.6 + i / 2) % 1; return <circle key={i} r={24 + k * 24} fill="none" stroke="#2563eb" strokeWidth="3" opacity={0.7 * (1 - k)} /> })}
        <g transform={`rotate(${turn})`}>
          <rect x={-29} y={-19} width={60} height={42} rx={9} fill="#000" opacity="0.2" />
          {[-16, 14].map((wx) => [-25, 17].map((wy) => <rect key={`${wx}${wy}`} x={wx - 9} y={wy} width={19} height={8} rx={3} fill="#1e293b" />))}
          <rect x={-29} y={-19} width={58} height={38} rx={9} fill="#f97316" stroke="#7c2d12" strokeWidth="2" /><rect x={-21} y={-12} width={34} height={24} rx={3} fill="#1e293b" /><rect x={-7} y={-8} width={17} height={16} rx={2} fill={paint('steel')} />
          <circle cx={24} cy={-11} r={4} fill="#fef9c3" /><circle cx={24} cy={11} r={4} fill="#fef9c3" />
        </g>
      </g>
      <Handset x={24} y={28} link="Bluetooth">
        <Key x={61} y={76} w={52} on={held === 'Forward'} arrow={0} /><Key x={35} y={128} w={44} on={held === 'Left'} arrow={-90} /><Key x={87} y={128} w={44} on={false} arrow={90} />
        <Words x={61} y={182} size={16} fill="#0f172a">{held === 'Left' ? 'Turn left' : (held ?? (t < 1 ? 'Ready' : 'You did it!'))}</Words>
      </Handset>
    </g>
  )
}

export function Volt({ t }: S) {
  const amps = ease(t, 1.4, 2.4)
  return (
    <g>
      <Back fill="night" /><Glow x={96} y={150} r={170} c="Blue" o={0.35} />
      <g transform={`translate(24 ${74 + Math.sin(t * 3) * 3}) scale(${1.45 * pop(t, 0)})`}><svg width={96} height={115} viewBox="0 0 96 115"><Mascot talking={t < 3.2} /></svg></g>
      <g transform={`translate(${mix(40, 0, ease(t, 0.2, 0.7))} 0)`} opacity={ease(t, 0.2, 0.6)}>
        <rect x={186} y={34} width={272} height={196} rx={18} fill="#fff" /><path d="M186 130L168 142L186 150Z" fill="#fff" />
        <Words x={322} y={64} size={18} fill="#0f172a">Why a resistor?</Words>
        {/* a wide road, then a narrow one: fewer dots get through */}
        <path d="M200 92H290L312 116H356L378 92H444V172H378L356 148H312L290 172H200Z" fill="#e0f2fe" stroke="#0284c7" strokeWidth="3" strokeLinejoin="round" />
        {range(16).map((i) => { const k = (t * 0.32 + i / 16) % 1; const x = 204 + k * 236; const pinch = x > 290 && x < 378 ? Math.min(1, Math.min(x - 290, 378 - x) / 22) : 0; return <circle key={i} cx={x} cy={132 + (((i * 7) % 5) - 2) * mix(14, 4.500, pinch)} r={5} fill="#f59e0b" stroke="#b45309" strokeWidth="1.2" /> })}
        <g opacity={amps}><rect x={214} y={186} width={216} height={30} rx={15} fill="#dcfce7" /><Words x={322} y={206} size={14.500} fill="#166534">A narrow road slows it down</Words></g>
      </g>
    </g>
  )
}

export function RealBoard({ t }: S) {
  const send = ease(t, 0.5, 1.9)
  const blink = t > 2 && Math.floor((t - 2) * 2.6) % 2 === 0 ? 1 : 0
  return (
    <g>
      <Back fill="desk" /><rect y={206} width={W} height={64} fill="#3f2a1d" /><rect y={206} width={W} height={4} fill="#7c5436" />
      <Glow x={130} y={120} r={170} c="Blue" o={0.35} />
      {/* laptop */}
      <rect x={36} y={58} width={184} height={124} rx={9} fill="#0b1020" stroke="#94a3b8" strokeWidth="4" /><path d="M18 184H238L252 206H4Z" fill={paint('steel')} /><path d="M104 188H152L155 194H101Z" fill="#475569" />
      {['#c4b5fd', '#fda4af', '#7dd3fc', '#fda4af', '#7dd3fc'].map((c, i) => <rect key={i} x={i ? 60 : 50} y={74 + i * 14} width={[70, 112, 60, 104, 60][i]} height={6} rx={3} fill={c} opacity="0.85" />)}
      <rect x={50} y={150} width={156} height={18} rx={9} fill="#1e293b" /><rect x={50} y={150} width={Math.max(18, 156 * send)} height={18} rx={9} fill={paint('green')} /><Words x={128} y={163.500} size={12}>{send < 1 ? 'Uploading…' : 'Done!'}</Words>
      {/* cable with the code running through */}
      <path d="M244 198C280 238 268 168 304 172" stroke="#1d4ed8" strokeWidth="7" fill="none" strokeLinecap="round" />{send > 0 && send < 1 && <path d="M244 198C280 238 268 168 304 172" stroke="#bfdbfe" strokeWidth="4" fill="none" strokeDasharray="4 12" strokeDashoffset={-t * 70} strokeLinecap="round" />}
      {/* the Uno */}
      <g transform="translate(300 118)">
        <rect x={4} y={92} width={160} height={8} rx={4} fill="#000" opacity="0.35" /><path d="M8 0H140L150 10V88Q150 94 144 94H8Q2 94 2 88V6Q2 0 8 0Z" fill={paint('uno')} stroke="#083344" strokeWidth="1.500" />
        <rect x={-10} y={42} width={34} height={28} rx={3} fill={paint('steel')} /><rect x={-4} y={10} width={26} height={20} rx={3} fill="#0f172a" />
        <rect x={40} y={5} width={96} height={9} rx={1.500} fill="#0f172a" />{range(14).map((i) => <circle key={i} cx={45 + i * 6.600} cy={9.500} r={1.600} fill="#64748b" />)}<rect x={56} y={80} width={80} height={9} rx={1.500} fill="#0f172a" />{range(11).map((i) => <circle key={i} cx={62 + i * 6.800} cy={84.500} r={1.600} fill="#64748b" />)}
        <rect x={58} y={54} width={74} height={17} rx={2} fill="#111827" />{range(12).map((i) => <path key={i} d={`M${62 + i * 6} 54v-4M${62 + i * 6} 71v4`} stroke="#cbd5e1" strokeWidth="2" />)}
        <Words x={98} y={37} size={15}>UNO</Words><rect x={44} y={26} width={8} height={5} rx={1} fill={blink ? '#fde047' : '#78716c'} /><Glow x={48} y={28} r={20 * blink} c="Warm" />
      </g>
      <Led x={402} y={92} s={1.15} c="red" on={blink} />
    </g>
  )
}

const STARS_IN_CLASS = [3, 2, 3, 1, 3, 2]
export function Finish({ t }: S) {
  const title = ease(t, 2.7, 3.2)
  return (
    <g>
      <Back fill="night" /><Stars t={t} n={50} o={0.6} />
      {/* what the teacher sees */}
      <g opacity={1 - title} transform={`translate(0 ${-20 * title})`}>
        <rect x={96} y={28} width={288} height={200} rx={16} fill="#fff" /><path d="M96 62V44Q96 28 112 28H368Q384 28 384 44V62Z" fill="#0284c7" /><Words x={240} y={51} size={16}>My class today</Words>
        {STARS_IN_CLASS.map((n, i) => { const k = ease(t, 0.2 + i * 0.12, 0.9 + i * 0.12); return <g key={i} transform={`translate(0 ${80 + i * 24})`}><circle cx={122} cy={0} r={8} fill={['#fb7185', '#fbbf24', '#4ade80', '#38bdf8', '#c084fc', '#fb923c'][i]} /><rect x={142} y={-5} width={140} height={10} rx={5} fill="#e2e8f0" /><rect x={142} y={-5} width={[140, 104, 132, 66, 140, 96][i] * k} height={10} rx={5} fill="#22c55e" />{range(3).map((s) => <path key={s} d="M0 -8L2.400 -2.600L8 -2L3.800 1.800L5 7.400L0 4.500L-5 7.400L-3.800 1.800L-8 -2L-2.400 -2.600Z" fill={s < n && k > 0.4 + s * 0.2 ? '#f59e0b' : '#cbd5e1'} transform={`translate(${306 + s * 22} 0)`} />)}</g> })}
      </g>
      <g opacity={title}>
        <Glow x={240} y={120} r={210} c="Blue" o={0.5} />
        <g transform={`translate(240 96) scale(${Math.max(0.01, pop(t, 2.75))})`}><path d="M10 -58L-26 8H-4L-12 52L28 -14H5Z" fill="#fde047" stroke="#f59e0b" strokeWidth="3" strokeLinejoin="round" /></g>
        <Words x={240} y={192} size={42}>Circuit Kids</Words><Words x={240} y={222} size={17} fill="#bae6fd">Learn it. Build it. Code it.</Words>
        {range(18).map((i) => { const k = part(t, 2.8, 4.4); const a = (i / 18) * Math.PI * 2; return <circle key={i} cx={240 + Math.cos(a) * 230 * k} cy={110 + Math.sin(a) * 130 * k} r={4 * (1 - k)} fill={['#fde047', '#fb7185', '#4ade80', '#38bdf8'][i % 4]} /> })}
      </g>
    </g>
  )
}
