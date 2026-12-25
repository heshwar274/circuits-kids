import { ease, lin } from '../game/ease'
import type { Person } from '../game/People'
import { Txt } from '../kit'
import { Earth } from './clips'
import { CREW } from './crew'
import { INK, Mars } from './Rover'

// 🛰️ Mission control on Earth: wall screens, rows of engineers at their computers, and the photo from Mars that
// comes in line by line, on the desk and big on the wall. When it is complete, everybody cheers.
// silent: Earth calls the rover again and again, the screens stay empty and nobody cheers.

const range = (n: number) => Array.from({ length: n }, (_, i) => i)
export const Rock = () => <path d="M385 206L392 178L414 168L432 184L436 206Z" fill="#7c2d12" stroke={INK} strokeWidth="2" />

const LOAD: [number, number] = [0.9, 3.2] // when the photo comes in
const CHEER = 3.5

// the photo as far as it has arrived (k: 0 → 1), from the top down
export type Shot = 'rock' | 'earth'
function PhotoIn({ x, y, w, h, k, shot }: { x: number; y: number; w: number; h: number; k: number; shot: Shot }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#020617" />
      {k > 0 && shot === 'earth' && (
        <svg x={x} y={y} width={w} height={h * k} viewBox={`0 0 184 ${104 * k}`} preserveAspectRatio="none">
          <rect width={184} height={104} fill="#312e4a" /><rect y={48} width={184} height={56} fill="#7c4a5a" opacity="0.6" /><rect y={66} width={184} height={38} fill="#c2715a" opacity="0.6" />
          <path d="M0 84Q40 66 80 82T184 74V104H0Z" fill="#3b1d12" />
          <circle cx={118} cy={30} r={7} fill="#60a5fa" opacity="0.35" /><circle cx={118} cy={30} r={3} fill="#bfdbfe" />
          <Txt x={118} y={54} size={11} fill="#fff">Earth!</Txt>
        </svg>
      )}
      {k > 0 && shot === 'rock' && (
        <svg x={x} y={y} width={w} height={h * k} viewBox={`268 112 184 ${104 * k}`} preserveAspectRatio="none">
          <Mars w={460} h={250} ground={200} />
          <path d="M330 206L334 198L342 196L348 206ZM300 214L303 209L310 209L313 214Z" fill="#9a3412" />
          <Rock />
          <path d="M392 178L414 168L408 206H385Z" fill="#9a3412" opacity="0.7" />
        </svg>
      )}
      {k > 0 && k < 1 && <rect x={x} y={y + h * k - 1.5} width={w} height={3} fill="#67e8f9" />}
    </g>
  )
}

// an engineer behind a desk, seen from the back; or turned round, with a smile
function Engineer({ p, x, y, s, up = 0, front, worried }: { p: Person; x: number; y: number; s: number; up?: number; front?: boolean; worried?: boolean }) {
  const arm = (side: number) => worried ? `M${side * 19} -36L${side * 31} -54L${side * 13} -80` : `M${side * 19} -36L${side * (28 + 2 * up)} ${-14 - 34 * up}L${side * (18 + 8 * up)} ${4 - 80 * up}`
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-1, 1].map((side) => (
        <g key={side} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={arm(side)} stroke={INK} strokeWidth="12" /><path d={arm(side)} stroke={p.jersey} strokeWidth="9" />
          {!worried && <circle cx={side * (18 + 8 * up)} cy={4 - 80 * up} r={5.5} fill={p.skin} stroke={INK} strokeWidth="1.5" />}
        </g>
      ))}
      <path d="M-24 14V-28Q-24 -46 -8 -48H8Q24 -46 24 -28V14Z" fill={p.jersey} stroke={INK} strokeWidth="2" />
      <rect x={-6} y={-56} width={12} height={11} fill={p.skin} />
      <path d="M-11 -49L0 -40L11 -49L8 -53H-8Z" fill="#fff" stroke={INK} strokeWidth="1.2" />
      {front && <g><path d="M-7 -46L0 -18L7 -46" stroke="#0f172a" strokeWidth="1.8" fill="none" /><rect x={-7} y={-19} width={14} height={17} rx={2} fill="#fff" stroke={INK} strokeWidth="1.2" /><rect x={-4} y={-16} width={8} height={6} fill="#38bdf8" /></g>}
      <circle cx={-15} cy={-67} r={3.5} fill={p.skin} stroke={INK} strokeWidth="1.2" /><circle cx={15} cy={-67} r={3.5} fill={p.skin} stroke={INK} strokeWidth="1.2" />
      <ellipse cx={0} cy={-69} rx={14.5} ry={17} fill={front ? p.skin : p.hair} stroke={INK} strokeWidth="1.8" />
      {front ? (
        <g>
          <path d="M-15 -70Q-16 -89 0 -88Q16 -89 15 -70Q10 -80 2 -80Q-8 -80 -15 -70Z" fill={p.hair} />
          <circle cx={-5.5} cy={-69} r={1.9} fill={INK} /><circle cx={5.5} cy={-69} r={1.9} fill={INK} />
          <path d="M-7 -62Q0 -52 7 -62Z" fill="#fff" stroke={INK} strokeWidth="1.4" />
        </g>
      ) : p.girl ? <path d="M-5 -58Q-9 -34 0 -24Q9 -34 5 -58Z" fill={p.hair} stroke={INK} strokeWidth="1.2" /> : <path d="M-11 -58Q0 -50 11 -58L9 -54Q0 -49 -9 -54Z" fill={p.skin} />}
      <g fill="none" stroke="#111827" strokeWidth="2.6"><path d="M-15 -72Q-15 -89 0 -89Q15 -89 15 -72" /></g>
      {worried && [-1, 1].map((side) => <circle key={side} cx={side * 12} cy={-81} r={5.5} fill={p.skin} stroke={INK} strokeWidth="1.5" />)}
      <rect x={-18} y={-74} width={6} height={12} rx={3} fill="#334155" /><rect x={12} y={-74} width={6} height={12} rx={3} fill="#334155" />
    </g>
  )
}

// a screen with no picture: grey lines that jump
const Static = ({ x, y, w, h, t }: { x: number; y: number; w: number; h: number; t: number }) => (
  <g>{range(16).map((i) => { const n = (Math.floor(t * 9) * 37 + i * 61) % 97; return <rect key={i} x={x + ((n * 7) % (w - 40))} y={y + ((i * h) / 16)} width={18 + (n % 22)} height={1.6} fill="#94a3b8" opacity="0.35" /> })}</g>
)

const BACK = range(6) // the row at the back: only shirts and hair, each with a small screen
const SHIRTS = ['#93c5fd', '#fca5a5', '#e2e8f0', '#86efac', '#fde68a', '#c4b5fd']

export default function ControlRoom({ t, shot = 'rock', silent }: { t: number; shot?: Shot; silent?: boolean }) {
  const k = silent ? 0 : lin(t, ...LOAD)
  const joy = silent ? 0 : ease(t, CHEER, CHEER + 0.4)
  const calls = Math.min(3, 1 + Math.floor(t / 1.6)) // silent: how often Earth has called
  const calling = t % 1.6 < 0.9 && t < 4.8
  const wave = (i: number) => joy * (0.86 + 0.14 * Math.sin(t * 11 + i * 1.7))
  const f = (t * 0.55) % 1 // the signal on its way
  return (
    <g>
      <defs>
        <linearGradient id="room-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1f3f" /><stop offset="1" stopColor="#24507f" /></linearGradient>
        <linearGradient id="room-desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#cbd5e1" /><stop offset="1" stopColor="#64748b" /></linearGradient>
        <radialGradient id="room-glow"><stop offset="0" stopColor="#7dd3fc" stopOpacity="0.5" /><stop offset="1" stopColor="#7dd3fc" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={460} height={250} fill="url(#room-wall)" />
      <path d="M0 0H460L430 7H30Z" fill="#081629" />
      {[70, 185, 300].map((x) => <rect key={x} x={x} y={1.5} width={90} height={3.5} rx={1.5} fill="#f8fafc" />)}
      <ellipse cx={230} cy={64} rx={230} ry={80} fill="url(#room-glow)" />

      {/* wall screens: the way of the signal, the photo, the signal itself */}
      <rect x={10} y={16} width={112} height={82} rx={4} fill="#020617" stroke="#475569" strokeWidth="3" />
      <Txt x={66} y={31} size={11} fill="#a5f3fc">{silent ? 'Earth → Mars' : 'Mars → Earth'}</Txt>
      <circle cx={30} cy={46} r={7} fill="#c2410c" />
      <Earth x={100} y={80} r={10} />
      <path d="M38 48Q80 48 94 70" stroke="#334155" strokeWidth="2" strokeDasharray="3 4" fill="none" />
      {range(3).map((i) => { const q = silent ? 1 - ((f + i / 3) % 1) : (f + i / 3) % 1; const a = (1 - q) * (1 - q), b = 2 * q * (1 - q), c = q * q; return <circle key={i} cx={a * 38 + b * 80 + c * 94} cy={a * 48 + b * 48 + c * 70} r={2.6} fill="#fde047" /> })}

      <rect x={132} y={12} width={196} height={92} rx={4} fill="#020617" stroke="#64748b" strokeWidth="4" />
      <PhotoIn x={136} y={16} w={188} h={84} k={k} shot={shot} />
      {silent && <Static x={136} y={16} w={188} h={84} t={t} />}
      {silent && <Txt x={230} y={52} size={20} fill="#fca5a5">NO SIGNAL</Txt>}
      {silent && <Txt x={230} y={76} size={14} fill="#fff">{calling ? `📞 Call ${calls}…` : 'no answer'}</Txt>}

      <rect x={338} y={16} width={112} height={82} rx={4} fill="#020617" stroke="#475569" strokeWidth="3" />
      <Txt x={394} y={31} size={11} fill="#a5f3fc">Signal</Txt>
      {[48, 62].map((y) => <path key={y} d={`M344 ${y}H444`} stroke="#1e293b" strokeWidth="1" />)}
      {silent ? <path d="M344 55H444" stroke="#f87171" strokeWidth="2" /> : <path d={`M344 ${55 + 9 * Math.sin(t * 6)}${range(25).map((i) => `L${344 + (i + 1) * 4} ${55 + 9 * Math.sin(t * 6 + (i + 1) * 0.75) * (0.55 + 0.45 * Math.sin(i * 0.4))}`).join('')}`} stroke="#4ade80" strokeWidth="2" fill="none" />}
      <circle cx={353} cy={84} r={4} fill={silent ? '#ef4444' : k < 1 ? '#facc15' : '#4ade80'} />
      <Txt x={362} y={88} size={11} anchor="start" fill="#e2e8f0">{silent ? 'No answer' : k <= 0 ? 'Waiting…' : k < 1 ? `Photo ${Math.floor(k * 100)}%` : 'Photo here!'}</Txt>

      {/* the row at the back */}
      <rect y={128} width={460} height={34} fill="#1e3a5f" />
      {BACK.map((i) => {
        const x = 36 + i * 78
        return (
          <g key={i}>
            <rect x={x - 17} y={106} width={34} height={21} rx={2} fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
            <path d={i % 2 ? `M${x - 12} 112h16M${x - 12} 117h22M${x - 12} 122h12` : `M${x - 13} 121l7 -8l6 5l12 -9`} stroke="#67e8f9" strokeWidth="1.6" fill="none" />
            {joy > 0 && i % 3 !== 1 && [-1, 1].map((side) => <path key={side} d={`M${x + side * 11} 143L${x + side * 15} ${143 - 28 * wave(i)}`} stroke={SHIRTS[i]} strokeWidth="5" strokeLinecap="round" />)}
            <path d={`M${x - 14} 162V146Q${x - 14} 138 ${x} 138Q${x + 14} 138 ${x + 14} 146V162Z`} fill={SHIRTS[i]} stroke={INK} strokeWidth="1.3" />
            <circle cx={x} cy={129} r={8.5} fill={i === 2 ? '#64748b' : '#1f2937'} stroke={INK} strokeWidth="1.2" />
          </g>
        )
      })}
      <rect y={158} width={460} height={8} fill="#94a3b8" />
      <rect y={166} width={460} height={84} fill="#17304f" />

      {/* the computer in front: the photo arrives here */}
      <rect y={226} width={460} height={24} fill="url(#room-desk)" />
      <path d="M218 206H242L248 228H212Z" fill="#475569" stroke={INK} strokeWidth="1.5" />
      <rect x={156} y={124} width={148} height={88} rx={6} fill="#111827" stroke="#cbd5e1" strokeWidth="2" />
      <PhotoIn x={162} y={130} w={136} h={62} k={k} shot={shot} />
      {silent && <Static x={162} y={130} w={136} h={62} t={t + 5} />}
      {silent && <Txt x={230} y={157} size={14} fill="#fff">Hello, rover?</Txt>}
      {silent && <Txt x={230} y={178} size={14} fill="#fca5a5">…</Txt>}
      <rect x={162} y={196} width={136} height={11} rx={3} fill="#1e293b" />
      <rect x={162} y={196} width={136 * k} height={11} rx={3} fill="#22c55e" />
      <rect x={196} y={230} width={68} height={10} rx={2} fill="#e2e8f0" stroke={INK} strokeWidth="1.2" />
      <path d="M200 233.5H260M200 236.5H260" stroke="#64748b" strokeWidth="1.2" strokeDasharray="4 2" />

      {CREW.map((p, i) => <Engineer key={p.id} p={p} x={[52, 118, 342, 404][i]} y={238} s={0.88} up={wave(i)} worried={silent && t > 1.2 + i * 0.5} front={joy > 0.5 && (i === 0 || i === 3)} />)}
    </g>
  )
}
