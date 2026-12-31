import { Bubble, Buddy, Tag } from '../art/Creatures'
import { Paint } from '../art/Nature'
import { Country } from '../art/Places'
import { ease, mix } from '../game/ease'
import { cheer, thud } from '../game/sounds'
import Story from '../game/Story'
import type { StoryProps, StoryStep } from '../game/Story'
import { Txt } from '../kit'
import { ANU, MISS, NEEL, RAJU } from './cast'
import type { Plan } from './cast'
import { Rain, School } from './School'

// 🎬 The back story of Chapter 6: the old school has a roof of straw, walls of mud and paper in the windows. In the monsoon it
// does not hold. Now the village builds a new one, and the student chooses what it is made of.

const OLD: Plan = { roof: 'straw', wall: 'mud', pane: 'paper', floor: 'chalk' }
const Sunny = ({ t }: { t: number }) => (
  <Country ground={196} cam={[230, 140, mix(1, 1.12, ease(t, 0, 4))]} front={<g>{t > 1.6 && ([[ANU, 70], [RAJU, 178], [NEEL, 284], [MISS, 396]] as const).map(([p, x], i) => { const k = ease(t, 1.6 + i * 0.4, 2 + i * 0.4); return k > 0 && <g key={p.id} transform={`translate(0 ${mix(120, 0, k)})`}><Buddy p={p} x={x} y={238} s={p === MISS ? 1.2 : 0.98} t={t} wave /><Tag x={x} y={222} name={p.name} color={p.jersey} w={p === MISS ? 104 : 66} /></g> })}</g>}>
    <School plan={OLD} t={t} kids={0} />
  </Country>
)
const Pour = ({ t }: { t: number }) => (
  <Country ground={196} mood="storm" >
    <Rain t={t} n={80} bottom={214} /><School plan={OLD} t={t} feel="wow" bad={ease(t, 2.4, 4.4) * 0.3} />
    {t % 2.3 > 2.1 && <rect x={-60} y={-60} width={580} height={400} fill="#fff" opacity="0.5" />}
  </Country>
)
const Inside = ({ t }: { t: number }) => (
  <Country ground={196} mood="storm" cam={[230, 160, 1.5]} >
    <Rain t={t} n={50} bottom={214} /><School plan={OLD} t={t} feel="sad" bad={mix(0.3, 0.85, ease(t, 0, 4))} />
    <g transform="translate(262 200) rotate(-8)"><rect x={-20} y={-6} width={40} height={8} rx={2} fill="#fff" /><rect x={-20} y={-12} width={40} height={7} rx={2} fill="#38a3e8" /><path d="M-14 4q4 8 0 10M8 4q4 8 0 10" stroke="#38a3e8" strokeWidth="3" fill="none" /></g>
  </Country>
)
const Out = ({ t }: { t: number }) => (
  <Country ground={196} mood="grey" front={t > 2.4 && <Bubble x={330} y={92} text="No school today" w={164} bad />}>
    <Rain t={t} n={46} bottom={214} /><School plan={OLD} t={t} kids={0} bad={1} />
    {[ANU, RAJU, NEEL].map((p, i) => <Buddy key={p.id} p={p} x={mix(210, 330 + i * 46, ease(t, i * 0.4, 1.8 + i * 0.4))} y={236} s={0.8} t={t} walk={t < 1.8 + i * 0.4} feel="sad" />)}
  </Country>
)
function PlanSheet({ t }: { t: number }) {
  const draw = ease(t, 0.8, 3)
  return (
    <g>
      <Paint /><rect width={460} height={250} fill="#1d4f91" />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 42} 0V250M0 ${i * 42}H460`} stroke="#3d74bd" strokeWidth="1" />)}
      <g fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round" strokeDasharray="900" strokeDashoffset={900 * (1 - draw)}><path d="M96 110L236 44L376 110" /><path d="M116 104V206H356V104" /><path d="M280 128H326V166H280ZM146 128H224V166H146Z" /></g>
      {([['roof?', 236, 36], ['wall?', 62, 162], ['window?', 303, 190], ['floor?', 236, 230]] as const).map(([w, x, y], i) => t > 2.6 + i * 0.3 && <Txt key={w} x={x} y={y} size={19} fill="#ffe07a">{w}</Txt>)}
      <Buddy p={MISS} x={420} y={246} s={1.3} t={t} flip point />
    </g>
  )
}
const STEPS: StoryStep[] = [
  { sfx: 'bell@0.5', text: 'This is our village school. Anu, Raju and Neel learn here with Miss Rosy.', length: 4.4, at: [0, 1.6], go: '🌧️ The monsoon comes', draw: (t) => <Sunny t={t} /> },
  { sfx: 'rain@0.2+rain@2.4', text: 'Now it rains and rains, for days.', length: 4.6, go: '👀 Look inside', sounds: [[2.1, thud], [4.4, thud]], draw: (t) => <Pour t={t} /> },
  { sfx: 'drops@0.5+drops@2.4', text: 'Oh no! Water comes through the roof. All the books are wet.', length: 4.4, at: [0, 0.6, 2.6], go: '🏃 Everybody out', draw: (t) => <Inside t={t} /> },
  { sfx: 'rain@0.2', text: 'The walls get soft too. The school must close.', length: 4.2, at: [0, 2.2], go: '☀️ After the rain', sounds: [[1, thud]], draw: (t) => <Out t={t} /> },
  { sfx: 'hammer@0.8', text: 'The village builds a new school. And you are the builder!', length: 4.4, at: [0, 2.4], go: 'What now? ➜', sounds: [[2.6, cheer]], draw: (t) => <PlanSheet t={t} /> },
]
const HOW = [
  { id: 'cheap', emoji: '💰', name: 'Take the cheapest' },
  { id: 'nice', emoji: '🎨', name: 'Take the prettiest' },
  { id: 'dunno', emoji: '🤷', name: 'I do not know' },
]
export default function Before(props: StoryProps) {
  return <Story {...props} title="The wet school" steps={STEPS} ask={{ text: 'How do we choose materials that keep them dry?', options: HOW, thenSay: 'A good builder does not guess. A good builder tests! Start with the roof.', go: '🔧 Start to test' }} />
}
