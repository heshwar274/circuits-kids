import { Buddy, Tag } from '../art/Creatures'
import { Paint } from '../art/Nature'
import { Country, Room } from '../art/Places'
import { Lander, Rocket, Smoke, Space } from '../art/Space'
import { ease, mix } from '../game/ease'
import { beep, cheer, thud } from '../game/sounds'
import Story from '../game/Story'
import type { StoryProps, StoryStep } from '../game/Story'
import { Pill } from '../game/ui'
import { Txt } from '../kit'
import { GOLU, ISHA, SAM } from './cast'

// 🎬 The back story of Chapter 5, a true one: in 1999 a spacecraft was lost because one team used other units than the other.
// Engine and computers were good, both numbers were right. Then Isha, Sam and little Golu build a lander for the Moon.

function Launch({ t }: { t: number }) {
  const up = ease(t, 1.2, 5) ** 2
  return (
    <Country ground={196} cam={[230, 125 - up * 30, 1]} front={<Pill x={62} y={34} w={86} fill="#1f2f49" ink="#fff">1999</Pill>}>
      <rect x={180} y={204} width={150} height={10} rx={3} fill="#8b97a6" /><path d="M300 206V74M318 206V74M300 92L318 110M318 92L300 110M300 130L318 148M318 130L300 148M300 168L318 186" stroke="#c2410c" strokeWidth="4" />
      <Smoke x={250} y={208} k={ease(t, 0.8, 5)} /><Rocket x={250} y={204 - up * 330} t={t} fire={t > 0.8 ? 1 : 0} />
    </Country>
  )
}
const Probe = ({ x, y, s = 1, tilt = 0 }: { x: number; y: number; s?: number; tilt?: number }) => <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}><rect x={-15} y={-13} width={30} height={26} rx={4} fill="url(#i2-yellow)" />{[-1, 1].map((k) => <g key={k}><path d={`M${k * 15} 0H${k * 24}`} stroke="#cbd5e1" strokeWidth="3" /><rect x={k > 0 ? 24 : -66} y={-12} width={42} height={24} fill="#1f4e9e" /><path d={`M${k * 38} -12V12M${k * 52} -12V12`} stroke="#9ec5ff" strokeWidth="1.4" /></g>)}<path d="M-9 -13Q0 -30 9 -13Z" fill="#e5eaf0" /></g>
// two control rooms, both send 5
function Teams({ t }: { t: number }) {
  return (
    <g>
      <Paint /><rect width={460} height={250} fill="#1a2740" />
      {['#0ea5e9', '#f59e0b'].map((c, i) => { const x = 14 + i * 222; return <g key={c}><rect x={x} y={92} width={210} height={150} rx={14} fill="#24375a" /><rect x={x + 36} y={104} width={138} height={76} rx={8} fill="#0b1220" /><Txt x={x + 105} y={160} size={50} fill={c}>5</Txt><rect x={x + 14} y={196} width={182} height={12} rx={4} fill="#5b6f94" /><circle cx={x + 68} cy={214} r={15} fill="#c68642" /><path d={`M${x + 52} 214a16 16 0 0 1 32 0`} fill="#1f2937" /><path d={`M${x + 42} 242Q${x + 68} 216 ${x + 94} 242Z`} fill={c} /><circle cx={x + 144} cy={214} r={15} fill="#e0ac69" /><path d={`M${x + 128} 214a16 16 0 0 1 32 0`} fill="#3b2a20" /><path d={`M${x + 118} 242Q${x + 144} 216 ${x + 170} 242Z`} fill={c} /></g> })}
      <Probe x={230} y={40 + Math.sin(t * 2) * 3} s={0.95} />
      {[0, 1].map((i) => [0, 1, 2].map((k) => { const f = (t * 0.7 + k / 3) % 1; const x0 = 119 + i * 222; return t > 0.6 && <circle key={`${i}${k}`} cx={mix(x0, 230 + (i ? 26 : -26), f)} cy={mix(96, 52, f)} r={5} fill={i ? '#f59e0b' : '#0ea5e9'} /> }))}
      <Txt x={62} y={64} size={18} fill="#7dd3fc">Team 1</Txt><Txt x={398} y={64} size={18} fill="#fcd34d">Team 2</Txt>
    </g>
  )
}
function Lost({ t }: { t: number }) {
  const k = Math.min(1, t / 3.4)
  const burn = ease(t, 2, 3.4)
  return (
    <Space t={t}>
      <circle cx={230} cy={420} r={262} fill="#f3b27a" opacity="0.25" /><circle cx={230} cy={426} r={246} fill="#c96f3a" /><path d="M20 300Q160 236 300 262T470 330" stroke="#a5532a" strokeWidth="16" fill="none" opacity="0.5" />
      <path d="M-10 60Q210 92 470 40" stroke="#86efac" strokeWidth="3" strokeDasharray="9 8" fill="none" /><Txt x={376} y={42} size={16} fill="#86efac">the plan</Txt>
      <path d="M-10 60Q150 90 290 196" stroke="#fca5a5" strokeWidth="3" strokeDasharray="9 8" fill="none" opacity={ease(t, 1, 2)} />
      {t < 3.5 && <g><circle cx={mix(-10, 286, k)} cy={mix(60, 190, k * k)} r={34 * burn} fill="#ff9d2e" opacity="0.5" /><Probe x={mix(-10, 286, k)} y={mix(60, 190, k * k)} s={mix(0.8, 0.5, k)} tilt={k * 60} /></g>}
      {t > 3.6 && <Pill x={230} y={120} w={190} fill="#e11d48" ink="#fff">no signal…</Pill>}
    </Space>
  )
}
function Good({ t }: { t: number }) {
  return (
    <g>
      <Paint /><rect width={460} height={250} fill="#1a2740" />
      {['The engine was good', 'The computers were good', 'Both teams sent the right number'].map((name, i) => t > i * 1.3 && <g key={name} opacity={ease(t, i * 1.3, i * 1.3 + 0.4)}><rect x={38} y={24 + i * 70} width={384} height={58} rx={16} fill="#fff" /><circle cx={74} cy={53 + i * 70} r={16} fill="#16a34a" /><path d={`M66 ${53 + i * 70}l6 6l10 -12`} stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" /><Txt x={104} y={60 + i * 70} size={19} anchor="start">{name}</Txt></g>)}
    </g>
  )
}
const Build = ({ t }: { t: number }) => (
  <Room floor={190} shelf={false}>
    <Lander x={302} y={222} s={1.35} t={t} />
    <Buddy p={ISHA} x={54} y={230} s={1.28} t={t} wave={t < 1.6} /><Buddy p={SAM} x={128} y={230} s={1.28} t={t} point={t > 1.6} /><Buddy p={GOLU} x={190} y={232} s={0.82} t={t} wave={t > 2} />
    <Tag x={54} y={224} name="Isha" color={ISHA.jersey} w={62} /><Tag x={128} y={224} name="Sam" color="#c2410c" w={58} /><Tag x={194} y={224} name="Golu" color="#15803d" w={62} />
  </Room>
)
const STEPS: StoryStep[] = [
  { sfx: 'rocket@0.8', text: 'This really happened. A spacecraft flies to a far planet.', length: 5.2, at: [0, 1.4], go: '📡 Who steers it?', sounds: [[1, thud], [2, thud]], draw: (t) => <Launch t={t} /> },
  { text: 'Two teams on Earth send it numbers. Both send a 5.', length: 4, at: [0, 2], go: '🛰️ Watch it arrive', sounds: [[0.8, beep], [2.2, beep]], draw: (t) => <Teams t={t} /> },
  { text: 'Oh no! It flies too low. The spacecraft is lost.', length: 4.6, at: [0, 0.6, 2.6], go: '🔍 What went wrong?', sounds: [[3.4, thud]], draw: (t) => <Lost t={t} /> },
  { text: 'The engine was good. The computers were good. And both numbers were right!', length: 4.6, at: [0, 1.3, 2.6], go: '🌙 Many years later…', draw: (t) => <Good t={t} /> },
  { sfx: 'hammer@0.6', text: 'Now Isha, Sam and little Golu build a Moon lander. It must not happen again!', length: 4.6, at: [0, 2.8], go: 'What now? ➜', sounds: [[2.8, cheer]], draw: (t) => <Build t={t} /> },
]
const SAME = [
  { id: 'yes', emoji: '👍', name: 'Yes, 5 is 5' },
  { id: 'no', emoji: '👎', name: 'No' },
  { id: 'dunno', emoji: '🤷', name: 'I do not know' },
]
export default function Before(props: StoryProps) {
  return <Story {...props} title="The lost spacecraft" steps={STEPS} ask={{ text: 'Is 5 the same for everyone?', options: SAME, thenSay: 'Let us test it! The lander needs a door. How wide is it?', go: '🚪 Measure the door' }} />
}
