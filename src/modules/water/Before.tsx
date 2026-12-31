import type { ReactNode } from 'react'
import { Buddy, Tag } from '../art/Creatures'
import { Country } from '../art/Places'
import { ease, mix } from '../game/ease'
import { cheer } from '../game/sounds'
import Story from '../game/Story'
import type { StoryProps, StoryStep } from '../game/Story'
import { Pill } from '../game/ui'
import { LATA, TINKU } from './cast'
import { Bindu, Boat, Puddle } from './parts'

// 🎬 The back story of Chapter 8: a puddle on the stone ground of the school yard, a paper boat, and the next day everything is dry.
// Nobody drank it, and it cannot sink into stone. So where is it? You shrink to a drop and go with the water.

const Yard = ({ children }: { children?: ReactNode }) => <g><rect x={-60} y={186} width={580} height={170} fill="#c4ccd6" />{[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${-40 + i * 90} 186L${-110 + i * 118} 276`} stroke="#a7b1bd" strokeWidth="2.6" />)}<path d="M-60 222H520" stroke="#a7b1bd" strokeWidth="2.6" />{children}</g>
const Rainy = ({ t }: { t: number }) => (
  <Country ground={186} mood="grey" front={<g stroke="#e6f5fd" strokeWidth="2.4" strokeLinecap="round">{Array.from({ length: 50 }, (_, i) => { const y = ((t * 380 + i * 97) % 280) - 20; return <path key={i} d={`M${((i * 0.618) % 1) * 480 - y * 0.1} ${y}l-2 13`} opacity={1 - ease(t, 2.6, 4)} /> })}</g>}>
    <Yard><Puddle x={230} y={224} k={ease(t, 0.4, 3.6)} w={150} /></Yard>
  </Country>
)
const Play = ({ t }: { t: number }) => (
  <Country ground={186}>
    <Yard><Puddle x={230} y={224} w={150} /></Yard>
    <Boat x={mix(150, 306, ease(t, 0.8, 4))} y={218 + Math.sin(t * 3) * 1.5} a={Math.sin(t * 3) * 3} />
    <Buddy p={LATA} x={62} y={232} s={1.2} t={t} point={t < 2} wave={t > 2.6} /><Buddy p={TINKU} x={404} y={232} s={1.2} t={t} wave={t > 1.4} flip />
    <Tag x={62} y={222} name="Lata" color={LATA.jersey} w={58} /><Tag x={404} y={222} name="Tinku" color="#b45309" w={66} />
  </Country>
)
const Gone = ({ t }: { t: number }) => {
  const k = ease(t, 0.6, 3.4)
  return (
    <Country ground={186} front={<Pill x={230} y={28} w={126}>{t < 0.6 ? 'today' : t < 3.4 ? 'the night…' : 'next day'}</Pill>}>
      <Yard>{t > 3.4 && <ellipse cx={230} cy={224} rx={150} ry={26} fill="#b4bdc9" />}<Puddle x={230} y={224} k={1 - k} w={150} /></Yard><Boat x={262} y={226} a={mix(0, 16, k)} />
      {t < 3.4 && <rect x={-60} y={-60} width={580} height={400} fill="#0b1836" opacity={0.65 * Math.sin(Math.min(1, t / 3.4) * Math.PI)} />}
      {t > 3.4 && <><Buddy p={LATA} x={62} y={232} s={1.2} t={t} feel="wow" /><Buddy p={TINKU} x={404} y={232} s={1.2} t={t} feel="sad" flip /></>}
    </Country>
  )
}
const Shrink = ({ t }: { t: number }) => {
  const k = ease(t, 1, 3)
  return (
    <Country ground={186} cam={[230, 170, mix(1, 1.25, k)]}>
      <Yard><Puddle x={230} y={224} k={0.42} w={150} /></Yard>
      {t < 2.6 && <Buddy p={LATA} x={230} y={226} s={mix(1.3, 0.12, k)} t={t} feel="wow" />}
      {t > 1.2 && t < 3.4 && [0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d="M0 -9L2.4 -2.4L9 0L2.4 2.4L0 9L-2.4 2.4L-9 0L-2.4 -2.4Z" fill="#ffd23f" transform={`translate(${230 + Math.cos(i * 0.785 + t * 3) * (70 - k * 34)} ${170 + Math.sin(i * 0.785 + t * 3) * (54 - k * 24)})`} />)}
      {t > 2.4 && <Bindu x={230} y={186} s={ease(t, 2.4, 3.2) * 1.1} t={t} />}{t > 3.2 && <Tag x={230} y={236} name="Bindu" color="#0369a1" w={72} />}
    </Country>
  )
}
const STEPS: StoryStep[] = [
  { sfx: 'rain@0.2', text: 'It rains on the school yard. The ground is stone, and a big puddle comes.', length: 4.4, at: [0, 1.4], go: '⛵ Time to play', draw: (t) => <Rainy t={t} /> },
  { sfx: 'splash@0.8', text: 'Lata and Tinku play with a paper boat. Tomorrow they want to play again!', length: 4.4, at: [0, 2.2], go: '☀️ The next day', sounds: [[2.4, cheer]], draw: (t) => <Play t={t} /> },
  { text: 'But the puddle is gone! Nobody drank it. And it cannot go through stone.', length: 6, at: [3.4, 4.2, 4.8], go: '🤔 Where is it?', draw: (t) => <Gone t={t} /> },
  { sfx: 'drip@3', text: 'You want to know! So you get smaller and smaller, and you are a drop: Bindu!', length: 4.8, at: [0, 1.4], go: 'What now? ➜', sounds: [[3, cheer]], draw: (t) => <Shrink t={t} /> },
]
const WHERE = [
  { id: 'air', emoji: '🌬️', name: 'Into the air' },
  { id: 'sun', emoji: '☀️', name: 'The sun drank it' },
  { id: 'dunno', emoji: '🤷', name: 'I do not know' },
]
export default function Before(props: StoryProps) {
  return <Story {...props} title="The lost puddle" steps={STEPS} ask={{ text: 'Where did the water go?', options: WHERE, thenSay: 'Go with the water, then you will see it! First: what can water become?', go: '💧 I am Bindu!' }} />
}
