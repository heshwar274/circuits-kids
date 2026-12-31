import { Bubble, Buddy, Tag } from '../art/Creatures'
import { ease, mix } from '../game/ease'
import { cheer } from '../game/sounds'
import Story from '../game/Story'
import type { StoryProps, StoryStep } from '../game/Story'
import { Pill } from '../game/ui'
import { DADI, JAI, MAYA } from './cast'
import { Can, Garden, Pot, Seed, Sprout, Tin } from './parts'

// 🎬 The back story of Chapter 10: in Dadi's old tin are small brown balls, all hard, dry and still. Half of them are seeds, half are only
// beads. They go into two pots; after some days one pot is green. So was the seed alive in the tin, all the years?

const Find = ({ t }: { t: number }) => <Garden><Tin x={260} y={214} s={1.3}>{[-20, -6, 8, 22, -12, 12, 0].map((a, i) => <Seed key={a} x={a} y={-51 + (i % 3) * 4} a={i * 30} s={0.9} />)}</Tin><Buddy p={DADI} x={74} y={234} s={1.35} t={t} wave={t < 1.6} point={t > 1.6} /><Buddy p={MAYA} x={356} y={236} s={1.05} t={t} feel="wow" /><Buddy p={JAI} x={418} y={236} s={1.05} t={t} feel="wow" /><Tag x={74} y={224} name="Dadi" color={DADI.jersey} w={60} /><Tag x={354} y={226} name="Maya" color={MAYA.jersey} w={62} /><Tag x={420} y={226} name="Jai" color={JAI.jersey} w={48} />{t > 1.4 && <Bubble x={150} y={56} text="This tin is 10 years old!" w={206} />}</Garden>
const Two = ({ t }: { t: number }) => <Garden>{[[130, 'pile 1'], [330, 'pile 2']].map(([x, n], k) => <g key={n as string}><ellipse cx={x as number} cy={202} rx={74} ry={15} fill="#fff" />{Array.from({ length: 9 }, (_, i) => { const u = ease(t, 0.3 + i * 0.12, 1 + i * 0.12); return <Seed key={i} x={(x as number) - 40 + (i % 5) * 20} y={mix(20, 198 - Math.floor(i / 5) * 12, u)} a={i * 40 + k * 20} s={1.3} /> })}<Pill x={x as number} y={236} w={80}>{n}</Pill></g>)}{t > 2 && <><Pill x={230} y={44} w={84}>hard</Pill>{t > 2.8 && <Pill x={230} y={86} w={84}>dry</Pill>}{t > 3.6 && <Pill x={230} y={128} w={84}>still</Pill>}</>}</Garden>
const Plant = ({ t }: { t: number }) => { const day = t < 1.6 ? 1 : Math.min(7, 1 + Math.floor((t - 1.6) * 2)); const k = ease(t, 2.8, 5); return (
  <Garden><Pot x={140} y={236} s={1.5} wet /><Pot x={330} y={236} s={1.5} wet />{t < 1.4 && [140, 330].map((x) => [0, 1, 2].map((i) => <Seed key={`${x}${i}`} x={x - 16 + i * 16} y={mix(60, 148, ease(t, i * 0.15, 0.8 + i * 0.15))} s={1.2} />))}{t > 1.2 && t < 2.1 && [140, 330].map((x) => <Can key={`c${x}`} x={x + 50} y={76} />)}{t > 1.2 && t < 2 && [140, 330].map((x) => [0, 1, 2, 3].map((i) => <circle key={`w${x}${i}`} cx={x - 22 + i * 15} cy={90 + ((t * 120 + i * 20) % 56)} r={4} fill="#38a3e8" />))}<Sprout x={122} y={146} k={k} s={0.8} /><Sprout x={158} y={146} k={k * 0.9} s={0.72} /><Pill x={230} y={34} w={92} fill="#ffd23f">{`day ${day}`}</Pill><Pill x={140} y={204} w={78}>pile 1</Pill><Pill x={330} y={204} w={78}>pile 2</Pill>{t > 5 && <Bubble x={334} y={96} text="Nothing!" w={96} bad />}</Garden>
) }
const Wonder = ({ t }: { t: number }) => <Garden><Pot x={230} y={238} s={1.3} wet /><Sprout x={216} y={162} k={1} s={0.8} /><Sprout x={246} y={162} k={0.9} s={0.7} /><Buddy p={MAYA} x={92} y={236} s={1.3} t={t} feel="think" /><Buddy p={JAI} x={368} y={236} s={1.3} t={t} feel="wow" flip />{t > 0.4 && <Bubble x={106} y={56} text="It lay there like a stone!" w={204} />}{t > 2 && <Bubble x={350} y={84} text="And now it grows?" w={166} />}</Garden>
const STEPS: StoryStep[] = [
  { sfx: 'creak@1', text: 'Dadi has a garden. In her house Maya and Jai find an old tin.', length: 4.4, at: [0, 1.4], go: '👀 What is inside?', draw: (t) => <Find t={t} /> },
  { sfx: 'sand@1.4', text: 'Two piles of little brown balls. They are hard and dry, and they do not move.', length: 4.8, at: [0, 2], go: '🌱 Plant them all', draw: (t) => <Two t={t} /> },
  { sfx: 'pour@0.6', text: 'Both piles get soil and water. After a week one pot is green, and one is empty!', length: 5.8, at: [0, 2.8], go: '🤔 How is that?', sounds: [[4.4, cheer]], draw: (t) => <Plant t={t} /> },
  { sfx: 'sand@1', text: 'Pile 2 was only beads. But pile 1 was seeds. They waited in the tin for 10 years!', length: 4.6, at: [0, 1.6], go: 'What now? ➜', draw: (t) => <Wonder t={t} /> },
]
const WAS = [
  { id: 'yes', emoji: '💚', name: 'Yes, it only slept' },
  { id: 'no', emoji: '🏔️', name: 'No, it was like a stone' },
  { id: 'dunno', emoji: '🤷', name: 'I do not know' },
]
export default function Before(props: StoryProps) {
  return <Story {...props} title="Dadi's old tin" steps={STEPS} ask={{ text: 'Was the seed alive in the tin?', options: WAS, thenSay: 'First we need to know: what does it mean to be alive? Dadi has a time machine for you!', go: '⏩ Look at the time' }} />
}
