import { Bubble, Buddy, Tag } from '../art/Creatures'
import { Country } from '../art/Places'
import { ease, mix } from '../game/ease'
import { cheer, thud } from '../game/sounds'
import Story from '../game/Story'
import type { StoryProps, StoryStep } from '../game/Story'
import { BABLU, KAKA, RANI } from './cast'
import { Roti, Sack } from './parts'

// 🎬 The back story of Chapter 9: Kaka's shop has everything for roti. A flood comes at night and mixes it all. Tomorrow is the feast.

const Shop = ({ low = 0 }: { low?: number }) => <g><rect x={120} y={64} width={300} height={136} rx={5} fill="#f6d9a8" /><rect x={132} y={92} width={276} height={104} fill="#7a4c28" opacity={0.9} /><path d="M104 66L132 34H410L436 66Z" fill="#c2410c" />{[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${110 + i * 46} 66q23 24 46 0Z`} fill={i % 2 ? '#fff' : '#e11d48'} />)}{low > 0 && <rect x={132} y={196 - low} width={276} height={low} fill="#7d6242" />}</g>
const SACKS: [string, string, number][] = [['Wheat', '#e0a83e', 172], ['Flour', '#fffaf0', 246], ['Salt', '#ffffff', 320], ['Butter', '#ffe27a', 380]]
const Good = ({ t }: { t: number }) => (
  <Country ground={196}><Shop />{SACKS.map(([n, c, x]) => <Sack key={n} x={x} y={206} c={c} name={n} />)}
    <Buddy p={KAKA} x={66} y={232} s={1.25} t={t} wave /><Tag x={66} y={224} name="Kaka" color="#475569" w={64} />{t > 1.8 && <g><Buddy p={RANI} x={mix(500, 300, ease(t, 1.8, 3))} y={240} s={1} t={t} walk={t < 3} /><Buddy p={BABLU} x={mix(560, 370, ease(t, 1.8, 3))} y={240} s={1} t={t} walk={t < 3} />{t > 3 && <><Tag x={300} y={232} name="Rani" color={RANI.jersey} w={58} /><Tag x={370} y={232} name="Bablu" color="#15803d" w={64} /></>}</g>}
  </Country>
)
const Feast = ({ t }: { t: number }) => (
  <Country ground={196} front={<Bubble x={156} y={56} text="Roti for the whole village!" w={232} />}><Shop />{SACKS.map(([n, c, x]) => <Sack key={n} x={x} y={206} c={c} name={n} />)}<Buddy p={KAKA} x={66} y={232} s={1.25} t={t} wave={t > 1} />{[0, 1, 2].map((i) => t > 1 + i * 0.4 && <Roti key={i} x={180 + i * 74} y={236} s={0.9} puff={Math.abs(Math.sin(t * 2 + i))} />)}</Country>
)
const Flood = ({ t }: { t: number }) => { const up = ease(t, 1, 4) * 76; return (
  <Country ground={196} mood="storm" front={<g stroke="#bfe6ff" strokeWidth="2.4" strokeLinecap="round" opacity="0.8">{Array.from({ length: 46 }, (_, i) => { const y = ((t * 420 + i * 97) % 280) - 20; return <path key={i} d={`M${((i * 0.618) % 1) * 480 - y * 0.12} ${y}l-2 13`} /> })}</g>}>
    <Shop />{SACKS.map(([n, c, x], i) => <g key={n} transform={`translate(${Math.sin(t * 2 + i) * 5} ${-Math.max(0, up - 26) * 0.7})`}><Sack x={x} y={206} c={c} name={n} wet={t > 2.4} /></g>)}
    <path d={`M-60 ${236 - up}${Array.from({ length: 15 }, (_, i) => `q20 ${i % 2 ? 8 : -8} 40 0`).join('')}V320H-60Z`} fill="#8a6a44" opacity="0.88" />
  </Country>
) }
const Mess = ({ t }: { t: number }) => (
  <Country ground={196}><Shop low={18} />{SACKS.map(([n, c, x]) => <Sack key={n} x={x} y={208} c={c} name={n} wet />)}<path d="M-60 214Q80 202 230 214T520 212V320H-60Z" fill="#8a6a44" />{Array.from({ length: 30 }, (_, i) => <circle key={i} cx={((i * 0.618) % 1) * 460} cy={224 + ((i * 0.75) % 1) * 24} r={3} fill={['#e0a83e', '#fff', '#6b4423'][i % 3]} />)}
    <Buddy p={KAKA} x={66} y={234} s={1.25} t={t} feel="sad" /><Buddy p={RANI} x={410} y={240} s={1} t={t} feel="wow" /><Buddy p={BABLU} x={114} y={240} s={1} t={t} feel="sad" />{t > 2 && <Bubble x={104} y={62} text="All mixed! What now?" w={186} bad />}</Country>
)
const STEPS: StoryStep[] = [
  { text: 'Kaka has a little shop. Rani and Bablu help him.', length: 4.2, at: [0, 1.8], go: '🎉 What is tomorrow?', draw: (t) => <Good t={t} /> },
  { text: 'Tomorrow is a big feast. The village needs a lot of roti!', length: 4, at: [0, 1.6], go: '🌙 In the night…', sounds: [[1, cheer]], draw: (t) => <Feast t={t} /> },
  { sfx: 'rain@0.2+splash@1.8+waves@2.6', text: 'In the night the river comes over. Water runs into the shop!', length: 4.8, at: [0, 2], go: '🌅 The next morning', sounds: [[1.4, thud], [3, thud]], draw: (t) => <Flood t={t} /> },
  { text: 'Now it is all mixed! Straw, stones and mud are everywhere.', length: 4.8, at: [0], go: 'What now? ➜', draw: (t) => <Mess t={t} /> },
]
const DO = [
  { id: 'throw', emoji: '🗑️', name: 'Throw it all away' },
  { id: 'part', emoji: '🧐', name: 'Take the good parts out' },
  { id: 'dunno', emoji: '🤷', name: 'I do not know' },
]
export default function Before(props: StoryProps) {
  return <Story {...props} title="The flood in the shop" steps={STEPS} ask={{ text: 'The shop is a mess. What would you do?', options: DO, thenSay: 'Good food is still in there! Let us get each thing back. First the wheat.', go: '🌾 Save the wheat' }} />
}
