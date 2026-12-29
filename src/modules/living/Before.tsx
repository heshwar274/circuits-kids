import { ease, mix } from '../game/ease'
import { beep, cheer, thud } from '../game/sounds'
import Story from '../game/Story'
import type { StoryProps, StoryStep } from '../game/Story'
import { Txt } from '../kit'
import { CREW, crew, YOU } from './cast'
import { Animal, Buddy, Butterfly, Tag } from '../art/Creatures'
import type { AnimalId } from '../art/Creatures'
import { Copter, Digger, Phone, Ship } from '../art/Things'
import Island from './Island'
import { Herb, Meadow, Roots } from '../art/Nature'

// 🎬 The back story of Chapter 2: a green island with modern houses, four friends and many animals. Machines pull out nearly
// all the trees, so few roots hold the soil; a storm washes it away. Everybody is safe: they leave in time. You come back
// with seeds. The answer to the question (plants give food and shade) is not said here: the goat finds it out in level 1.

const HOMES: [AnimalId, number, number, number][] = [['goat', 206, 206, 0.5], ['frog', 252, 192, 0.5], ['yak', 352, 104, 0.5], ['camel', 78, 200, 0.48], ['fish', 404, 236, 0.6]]

const Birds = ({ t, n = 3 }: { t: number; n?: number }) => <>{Array.from({ length: n }, (_, i) => <Animal key={i} id="bird" walk t={t + i * 0.3} s={0.42 - i * 0.05} x={((t * (30 + i * 5) + i * 130 + 40) % 520) - 30} y={62 + i * 17 + Math.sin(t * 2 + i) * 6} />)}</>

// the camera flies in over the sea
function Arrive({ t }: { t: number }) {
  const k = ease(t, 0, 4.6)
  return (
    <Island t={t} cam={[mix(230, 216, k), mix(125, 158, k), mix(1, 1.5, k)]}>
      <Birds t={t} />
      <Animal id="goat" x={208 + Math.sin(t * 0.6) * 8} y={206} s={0.46} t={t} />
      <Butterfly x={236 + Math.sin(t) * 16} y={156 + Math.sin(t * 2.3) * 6} t={t} />
    </Island>
  )
}
function Friends({ t }: { t: number }) {
  return (
    <Island t={t} cam={[250, 170, 1.9]} front={
      <g>
        {CREW.map((p, i) => {
          const from = i * 0.6
          const k = ease(t, from, from + 0.7)
          return t > from && <g key={p.id}><Buddy p={p} x={mix(i < 2 ? -40 : 500, 72 + i * 105, k)} y={204} s={1.22} t={t} walk={k < 1} flip={i > 1 && k < 1} wave={k >= 1} />{k >= 1 && <Tag x={72 + i * 105} y={214} name={p.name} color={p.jersey} />}</g>
        })}
      </g>
    } />
  )
}
function Animals({ t }: { t: number }) {
  return (
    <Island t={t}>
      <Birds t={t} />
      {HOMES.map(([id, x, y, s], i) => { const k = ease(t, 0.2 + i * 0.45, 0.8 + i * 0.45); return k > 0 && <g key={id}><circle cx={x} cy={y - 14} r={26 * k} fill="#fff" opacity={0.34} /><Animal id={id} x={x} y={y} s={s * 1.15 * k} t={t} /></g> })}
      <Butterfly x={150 + Math.sin(t) * 14} y={176 + Math.sin(t * 2) * 5} t={t} /><Butterfly x={286 + Math.cos(t) * 12} y={170} t={t + 1} c="#0ea5e9" />
    </Island>
  )
}
// machines take the trees; the camera is close to them
function Cutting({ t }: { t: number }) {
  const cut = ease(t, 0.8, 5.6)
  const drive = ease(t, 0, 6)
  return (
    <Island t={t} cut={cut} cam={[mix(200, 226, drive), 166, mix(1.75, 1.2, ease(t, 3.4, 6))]}>
      <Digger x={mix(100, 262, drive)} y={211} s={0.6} t={t} />
      {[0, 1, 2, 3, 4].map((i) => { const f = (t * 0.9 + i / 5) % 1; return t < 6 && <circle key={i} cx={mix(100, 262, drive) + 38 + i * 6} cy={206 - f * 18} r={3 + f * 7} fill="#d9c4a0" opacity={(1 - f) * 0.6} /> })}
    </Island>
  )
}
// down into the soil
function Few({ t }: { t: number }) {
  const k = ease(t, 0, 2.4)
  return (
    <g transform={`translate(0 ${mix(0, -66, k)})`}>
      <Meadow g={150} h={320} bare>
        {[86, 366].map((x) => <path key={x} d={`M${x - 38} 145H${x + 38}L${x + 22} 170Q${x} 180 ${x - 22} 170Z`} fill="#2f1a0b" opacity="0.75" />)}
        <Herb x={226} y={150} grow={1.1} sway={Math.sin(t * 2) * 5} />
        <Roots x={226} y={152} kind="fibrous" s={1.5} grow={ease(t, 1.4, 3)} />
        {t > 2.2 && [86, 366].map((x, i) => <g key={x} opacity={ease(t, 2.2 + i * 0.4, 2.8 + i * 0.4)}><circle cx={x} cy={208} r={25} fill="none" stroke="#fff" strokeWidth="2.4" strokeDasharray="5 6" /><Txt x={x} y={215} size={20} fill="#fff">?</Txt><Txt x={x} y={256} size={17} fill="#fff">no roots</Txt></g>)}
      </Meadow>
    </g>
  )
}
function Alarm({ t }: { t: number }) {
  return (
    <Island mood="evening" t={t} cut={1} cam={[320, 170, 1.8]} front={
      <g>
        <rect width={460} height={250} fill="#0b1226" opacity={0.35 * ease(t, 0, 1)} />
        <g transform={`translate(0 ${mix(240, 0, ease(t, 0, 0.8))})`}><Phone x={118} y={124} t={t} s={1.05} /><g transform="rotate(-4 118 124)"><Txt x={118} y={176} size={21} fill="#fff">STORM!</Txt></g></g>
        <Buddy p={crew('priya')} x={276} y={238} s={1.35} t={t} feel="wow" point flip /><Buddy p={crew('rohan')} x={376} y={238} s={1.35} t={t} feel="wow" flip />
      </g>
    } />
  )
}
const AWAY = 3.4
const ABOARD: AnimalId[] = ['goat', 'camel', 'frog']
function Leaving({ t }: { t: number }) {
  const sail = ease(t, AWAY, AWAY + 3.4)
  const x = 330 + sail * 300
  const deck = (i: number) => x - 74 + i * 25
  return (
    <Island mood="grey" t={t} cut={1} wind={5}>
      <Ship x={x} y={206} s={0.92} t={t}>
        {CREW.map((p, i) => t > 0.3 + i * 0.35 + 0.9 && <Buddy key={p.id} p={p} x={-76 + i * 22} y={1} s={0.42} t={t} />)}
        {ABOARD.map((id, i) => t > 1.6 + i * 0.4 + 0.9 && <Animal key={id} id={id} x={8 + (i % 2) * 14 - (i === 2 ? 10 : 0)} y={1} s={0.32} t={t} />)}
      </Ship>
      {CREW.map((p, i) => { const k = ease(t, 0.3 + i * 0.35, 1.2 + i * 0.35); return k < 1 && <Buddy key={p.id} p={p} x={mix(150 + i * 22, deck(i), k)} y={208 - Math.sin(k * Math.PI) * 12} s={0.42} t={t} walk /> })}
      {ABOARD.map((id, i) => { const k = ease(t, 1.6 + i * 0.4, 2.5 + i * 0.4); return k < 1 && <Animal key={id} id={id} x={mix(76 + i * 30, 330, k)} y={209 - Math.sin(k * Math.PI) * 12} s={0.36} t={t} walk /> })}
      <Copter x={mix(-60, 540, ease(t, 1, 7.4))} y={mix(74, 48, ease(t, 1, 7))} s={0.8} t={t} />
    </Island>
  )
}
const tornAt = (i: number) => 1.2 + ((i * 5) % 12) * 0.3
const Storm = ({ t }: { t: number }) => <Island mood="storm" t={t} wind={Math.min(26, t * 12) + Math.sin(t * 9) * 5} gone={(i) => ease(t, tornAt(i), tornAt(i) + 1)} cut={1} mud={ease(t, 2.6, 5.4)} wave={ease(t, 3, 4.4) * (0.7 + 0.2 * Math.sin(t * 2))} cam={[220 + Math.sin(t * 11) * 1.5, 160, 1.25]} />

const Bare = ({ t }: { t: number }) => (
  <Island mood="grey" green={0} mud={0.8} t={t} cam={[mix(180, 270, ease(t, 0, 5)), 170, 1.3]}>
    {[[166, 184], [206, 168], [276, 180], [146, 200]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={9} ry={3.4} fill="#4a2c14" opacity="0.8" />)}
    <path d="M268 206l34 -5M178 208l22 3" stroke="#7a5232" strokeWidth="5" strokeLinecap="round" />
  </Island>
)
function Back({ t }: { t: number }) {
  const team = [YOU, ...CREW]
  return (
    <Island green={0} t={t} cam={[250, 160, mix(1, 1.3, ease(t, 1, 4))]} front={
      t > 3 && <g transform={`translate(96 88) scale(${ease(t, 3, 3.5)})`}><circle r={50} fill="#fff" opacity="0.95" /><path d="M-23 -26Q-34 34 -20 36H20Q34 34 23 -26Q0 -14 -23 -26Z" fill="#dcae72" /><path d="M8 -20Q24 34 14 36H20Q34 34 23 -26Z" fill="#000" opacity="0.12" /><path d="M-23 -26Q0 -40 23 -26Q0 -14 -23 -26Z" fill="#8a5a33" /><path d="M0 24V2M0 10Q-16 8 -15 -6Q-1 -5 0 8M0 6Q15 4 15 -10Q1 -8 0 4" fill="#4fbf4b" stroke="#3f9f3c" strokeWidth="2" /></g>
    }>
      <Ship x={mix(640, 318, ease(t, 0, 3))} y={208} s={0.95} t={t}>{team.map((p, i) => <Buddy key={p.id} p={p} x={-78 + i * 23} y={1} s={0.47} t={t} wave={i === 0 && t > 3} />)}</Ship>
    </Island>
  )
}

const STEPS: StoryStep[] = [
  { sfx: 'waves@0.4', text: 'Welcome to our green island!', length: 4.6, go: '👋 Who lives here?', draw: (t) => <Arrive t={t} /> },
  { text: 'Rohan, Priya, Bablu and Asha live here.', length: 4.4, go: '🐐 Who else?', draw: (t) => <Friends t={t} /> },
  { sfx: 'birds@0.6', text: 'Many animals and many plants live here too.', length: 4.2, go: '🚜 One day…', draw: (t) => <Animals t={t} /> },
  { sfx: 'engine@0.2+creak@2.4+engine@4', text: 'Big machines come. They pull out nearly all the trees.', length: 6.4, go: '🔍 Look under the ground', sounds: [1, 2, 3, 4, 5].map((s): [number, () => void] => [s, thud]), draw: (t) => <Cutting t={t} /> },
  { text: 'Look! Now only a few roots hold the soil.', length: 4.4, go: '📱 A phone rings!', draw: (t) => <Few t={t} /> },
  { sfx: 'thunder@2.2', text: 'A big storm is coming! Everybody must leave.', length: 4, go: '🚢 Take everybody away', sounds: [[0.1, beep], [1.4, beep]], draw: (t) => <Alarm t={t} /> },
  { sfx: 'horn@1+drone@2.6', text: 'A ship and a helicopter help. Everybody is safe!', length: 6.6, go: '🌩️ Then the night comes', sounds: [[5.6, cheer]], draw: (t) => <Leaving t={t} /> },
  { sfx: 'storm@0.3+waves@3.4', text: 'The storm takes the last plants. The sea takes the soil.', length: 6, go: '🌅 The next morning', sounds: [[1.4, thud], [3.2, thud], [5, thud]], draw: (t) => <Storm t={t} /> },
  { sfx: 'wind@0.4', text: 'The island is empty.', length: 3.6, go: '🚢 Go and help', draw: (t) => <Bare t={t} /> },
  { sfx: 'waves@0.6', text: 'You come back with the four friends. You have a bag of seeds!', length: 4.8, go: 'What now? ➜', draw: (t) => <Back t={t} /> },
]
const FIRST = [
  { id: 'animals', emoji: '🐐', name: 'The animals' },
  { id: 'plants', emoji: '🌱', name: 'The plants' },
  { id: 'people', emoji: '🧒', name: 'The people' },
]

export default function Before(props: StoryProps) {
  return <Story {...props} title="The story of the island" steps={STEPS} ask={{ text: 'All want to live here again. What must come first?', options: FIRST, thenSay: 'Let us try it out!', go: '🏝️ Go to the island' }} />
}
