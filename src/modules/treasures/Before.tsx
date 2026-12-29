import { Bubble, Buddy, Tag } from '../art/Creatures'
import { ease, mix } from '../game/ease'
import { cheer, thud } from '../game/sounds'
import Story from '../game/Story'
import type { StoryProps, StoryStep } from '../game/Story'
import { Pill } from '../game/ui'
import { GAURI, IMRAN, RAGHU } from './cast'
import { Smoke, Town } from './parts'

// 🎬 The back story of Chapter 11: a rich village uses its forest, its coal and its water without a thought. After 30 years the bucket
// comes up empty. Nobody was bad. So who emptied the well? The student goes back to year 1.

const Rich = ({ t }: { t: number }) => <Town t={t} coal={1} bucket={0.55 - 0.55 * ease(t, 1, 2.6)}><Buddy p={RAGHU} x={184} y={172} s={0.9} t={t} wave /><Tag x={184} y={196} name="Raghu" color="#475569" w={70} />{t > 2.4 && <Bubble x={250} y={56} text="We have everything!" w={176} />}</Town>
const Use = ({ t }: { t: number }) => { const k = ease(t, 0.6, 5); return <Town t={t} trees={mix(8, 1, k)} water={mix(0.9, 0.3, k)} coal={mix(1, 0.2, k)} bare={k > 0.7} stone={k > 0.4} bucket={0.5 + Math.sin(t * 5) * 0.4}><Smoke x={294} y={134} t={t} /><Smoke x={342} y={134} t={t + 1} /><Pill x={230} y={34} w={104} fill="#ffd23f">{`year ${Math.max(1, Math.round(k * 30))}`}</Pill></Town> }
const Empty = ({ t }: { t: number }) => <Town t={t} trees={0} water={0} dry bare stone bucket={ease(t, 0.4, 2) - ease(t, 2.4, 4)}><Buddy p={GAURI} x={182} y={172} s={0.85} t={t} feel={t > 3.6 ? 'sad' : 'think'} /><Buddy p={IMRAN} x={280} y={172} s={0.85} t={t} feel={t > 3.6 ? 'sad' : 'think'} /><Tag x={182} y={196} name="Gauri" color="#b45309" w={66} /><Tag x={280} y={196} name="Imran" color={IMRAN.jersey} w={68} />{t > 3.8 && <Bubble x={230} y={56} text="Empty!" w={90} bad />}</Town>
const Ask = ({ t }: { t: number }) => <Town t={t} trees={0} water={0} dry bare stone><Buddy p={RAGHU} x={126} y={172} s={0.9} t={t} feel="sad" /><Buddy p={GAURI} x={182} y={172} s={0.85} t={t} feel="sad" /><Buddy p={IMRAN} x={280} y={172} s={0.85} t={t} feel="think" />{t > 0.6 && <Bubble x={108} y={56} text="But I was never bad!" w={178} />}</Town>
const STEPS: StoryStep[] = [
  { sfx: 'birds@0.5', text: 'Raghu leads a rich village. It has a forest, a full well, coal and good soil.', length: 4.8, at: [0, 1.6], go: '⏩ The years go by', sounds: [[2.6, cheer]], draw: (t) => <Rich t={t} /> },
  { sfx: 'grind@0.6+fire@2', text: 'Every year they cut trees, burn coal and take water. Nobody counts.', length: 5.4, at: [0], go: '⏳ After 30 years', draw: (t) => <Use t={t} /> },
  { sfx: 'creak@0.6+tock@4', text: 'Gauri and Imran let the bucket down. It comes up empty!', length: 5.2, at: [0, 2.4], go: '😟 What now?', sounds: [[4, thud]], draw: (t) => <Empty t={t} /> },
  { text: 'No water, no trees, no coal. And nobody wanted that.', length: 4, at: [0, 2], go: 'What do you think? ➜', draw: (t) => <Ask t={t} /> },
]
const WHO = [
  { id: 'sun', emoji: '☀️', name: 'The hot sun' },
  { id: 'raghu', emoji: '👤', name: 'Only Raghu' },
  { id: 'all', emoji: '👥', name: 'All of them, bit by bit' },
]
export default function Before(props: StoryProps) {
  return <Story {...props} title="The empty bucket" steps={STEPS} ask={{ text: 'Who emptied the well?', options: WHO, thenSay: 'Go and see for yourself! You go back to year 1. Now YOU lead the village.', go: '⏪ Back to year 1' }} />
}
