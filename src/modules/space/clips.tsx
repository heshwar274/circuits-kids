import { Paint } from '../art/Nature'
import Clip from '../game/Clip'
import { ease, mix, rnd } from '../game/ease'
import { Pill } from '../game/ui'
import { UP } from './cast'
import { Comet, Globe, Pointing, Sky, Star, SunBall } from './parts'

// 🎬 One short clip for each level.
type P = { onEnd?: () => void }
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

export function EyeClip({ onEnd }: P) {
  return (
    <Clip
      title="Your eye in the dark"
      onEnd={onEnd}
      length={7}
      lines={[{ at: 0, text: 'In bright light the hole in your eye is small.' }, { at: 2.8, text: 'In the dark it opens wide. Now the light of weak stars gets in too!' }]}
      draw={(t) => { const d = ease(t, 2.4, 5.6); return <g><Paint /><rect width={460} height={250} fill="#fff7d6" /><rect width={460} height={250} fill="#0a1230" opacity={d * 0.96} />{range(60).map((i) => <circle key={i} cx={rnd(i) * 460} cy={rnd(i, 2) * 250} r={1.6} fill="#fff" opacity={d} />)}<path d="M70 130Q230 -20 390 130Q230 270 70 130Z" fill="#fff" stroke="#c68642" strokeWidth="10" /><circle cx={230} cy={128} r={64} fill="#8a5a33" />{range(24).map((i) => <path key={i} d="M0 -30V-60" stroke="#a8764a" strokeWidth="3" transform={`translate(230 128) rotate(${i * 15})`} />)}<circle cx={230} cy={128} r={mix(16, 48, d)} fill="#0b0b12" /><circle cx={212} cy={108} r={9} fill="#fff" opacity="0.9" /></g> }}
    />
  )
}
export function PointerClip({ onEnd }: P) {
  return (
    <Clip
      title="The two pointer stars"
      onEnd={onEnd}
      length={7.6}
      lines={[{ at: 0, text: 'Take the last two stars of the bowl.' }, { at: 2.4, text: 'Go on in the same line, five times as far.' }, { at: 5.4, text: 'There is the Pole star. It is over the north!' }]}
      draw={(t) => { const k = ease(t, 2.4, 5); const n = Math.min(5, Math.floor(k * 5.01)); const px = (u: number) => mix(UP.near[0], UP.pole[0], u); const py = (u: number) => mix(UP.near[1], UP.pole[1], u); return <Sky t={t} dark={0.5} h={250}><Pointing t={t} />{t > 0.6 && [UP.far, UP.near].map(([x, y]) => <circle key={y} cx={x} cy={y} r={13} fill="none" stroke="#ffd23f" strokeWidth="4" />)}{k > 0 && <path d={`M${UP.near[0]} ${UP.near[1]}L${px(k)} ${py(k)}`} stroke="#ffd23f" strokeWidth="4" strokeDasharray="8 6" />}{n > 0 && t < 5 && <Pill x={px(n / 5) + 50} y={py(n / 5) + 14} w={56} fill="#ffd23f">{`${n} ×`}</Pill>}{t > 5 && <><Star x={UP.pole[0]} y={UP.pole[1]} r={8} c="#ffe27a" t={t} /><Pill x={UP.pole[0]} y={UP.pole[1] + 44} w={106}>Pole star</Pill></>}</Sky> }}
    />
  )
}
export function SpinClip({ onEnd }: P) {
  return (
    <Clip
      title="Who is moving?"
      onEnd={onEnd}
      length={8}
      lines={[{ at: 0, text: 'On a merry-go-round the trees seem to run around you.' }, { at: 3.4, text: 'But YOU turn! It is the same with the Earth and the stars.' }]}
      draw={(t) => { const p = t > 3.4; if (p) return <Sky t={t} dark={0.8} h={250}><Globe x={230} y={118} r={72} turn={t * 0.12} /><path d="M130 196Q230 246 330 196m-20 -4l20 4l-10 17" stroke="#ffd23f" strokeWidth="6" fill="none" strokeLinecap="round" /></Sky>; const a = t * 1.1; return <g><Paint /><rect width={460} height={250} fill="url(#i2-day)" /><rect y={190} width={460} height={60} fill="url(#i2-green)" />{range(6).map((i) => { const x = (((i * 100 - a * 110) % 600) + 600) % 600 - 60; return <g key={i} transform={`translate(${x} 190)`}><rect x={-6} y={-44} width={12} height={46} fill="#8a5a33" /><circle cy={-64} r={30} fill={i % 2 ? '#4ea62b' : '#5fbd38'} /></g> })}<path d="M60 54H400L372 24H88Z" fill="#e11d48" /><rect x={40} y={206} width={380} height={30} rx={15} fill="#8b5cf6" />{[90, 370].map((x) => <rect key={x} x={x} y={54} width={9} height={154} fill="#ffd23f" />)}<g transform="translate(230 206)"><path d="M0 -150V0" stroke="#ffd23f" strokeWidth="7" /><path d="M-50 -30Q-40 -62 -10 -56H34L56 -84L70 -70L50 -30Q40 -18 34 0H24V-26H-24V0H-36Z" fill="#fff" /></g></g> }}
    />
  )
}
export function FarClip({ onEnd }: P) {
  return (
    <Clip
      title="Fly away from the Sun"
      onEnd={onEnd}
      length={7}
      lines={[{ at: 0, text: 'From near, the Sun is a giant ball of hot gas.' }, { at: 2.6, text: 'Fly very far away, and it looks like every other star!' }]}
      draw={(t) => { const k = ease(t, 1.8, 6); const r = Math.max(2.4, 100 * Math.pow(0.02, k)); return <Sky t={t} dark={0.25 + k * 0.6} h={250}><SunBall x={230} y={125} r={r} t={t} />{k > 0.96 && <><circle cx={230} cy={125} r={18} fill="none" stroke="#ffd23f" strokeWidth="3" /><Pill x={230} y={172} w={98}>our Sun</Pill></>}</Sky> }}
    />
  )
}
export function CometClip({ onEnd }: P) {
  return (
    <Clip
      title="A comet comes to the Sun"
      onEnd={onEnd}
      length={7.4}
      lines={[{ at: 0, text: 'A comet is a ball of ice and dust.' }, { at: 2.4, text: 'Near the Sun it gets warm, and gas and dust fly off. The wind of the Sun blows them away from the Sun!' }]}
      draw={(t) => { const a = mix(-0.5, -4.6, t / 7.4); const x = 250 + Math.cos(a) * 150; const y = 125 + Math.sin(a) * 84; const d = Math.atan2(y - 125, x - 128); const near = 1 - Math.min(1, Math.max(0, (Math.hypot(x - 128, y - 125) - 30) / 170)); return <Sky t={t} dark={0.5} h={250}><ellipse cx={250} cy={125} rx={150} ry={84} fill="none" stroke="#5b6b9a" strokeWidth="2" strokeDasharray="6 7" /><SunBall x={128} y={125} r={17} t={t} /><Comet x={x} y={y} a={(d * 180) / Math.PI} tail={0.1 + near * 0.95} s={0.9} /></Sky> }}
    />
  )
}
