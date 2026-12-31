import type { ReactNode } from 'react'
import { Bubble, Buddy, Tag } from '../art/Creatures'
import { ease } from '../game/ease'
import { cheer, thud } from '../game/sounds'
import Story from '../game/Story'
import type { StoryProps, StoryStep } from '../game/Story'
import { Pill } from '../game/ui'
import { ANAYA, KABIR, NANI } from './cast'
import { Lamp, Roof, Sky, Town } from './parts'

// 🎬 The back story of Chapter 12: on a roof in the town Anaya counts only three stars. Then the power goes off in the whole town, and the
// sky is full of stars. Where did they come from?

const LAMPS = [60, 172, 288, 400]
const Night = ({ t, off = -1, children }: { t: number; off?: number; children?: ReactNode }) => { const out = off >= 0 && t > off; const d = out ? ease(t, off + 0.4, off + 3) : 0; return <g><Sky t={t} dark={d} glow><Town y={176} lit={!out} />{LAMPS.map((x) => <Lamp key={x} x={x} y={196} on={!out} />)}<Roof />{children}</Sky></g> }
const People = ({ t, feel }: { t: number; feel?: 'wow' | 'think' | 'happy' | 'sad' }) => <g><Buddy p={ANAYA} x={120} y={246} s={1.05} t={t} feel={feel} /><Buddy p={KABIR} x={230} y={246} s={1.05} t={t} feel={feel} /><Buddy p={NANI} x={344} y={246} s={1.15} t={t} feel={feel === 'sad' ? 'think' : feel} /></g>
const Three = ({ t }: { t: number }) => <Night t={t}><People t={t} feel="think" /><Tag x={120} y={222} name="Anaya" color={ANAYA.jersey} w={70} /><Tag x={230} y={222} name="Kabir" color="#b45309" w={66} /><Tag x={344} y={222} name="Nani" color={NANI.jersey} w={60} />{t > 2 && <Bubble x={150} y={56} text="1, 2, 3 … only 3 stars!" w={204} />}</Night>
const Off = ({ t }: { t: number }) => <Night t={t} off={1.2}><People t={t} feel={t > 1.4 ? 'wow' : 'happy'} />{t > 1.4 && t < 3 && <Bubble x={230} y={70} text="Oh! No power!" w={136} bad />}</Night>
const Full = ({ t }: { t: number }) => <Sky t={t} dark={1}><Town y={176} lit={false} />{LAMPS.map((x) => <Lamp key={x} x={x} y={196} on={false} />)}<Roof /><People t={t} feel="wow" />{t > 0.6 && <Pill x={230} y={40} w={232} fill="#ffd23f">thousands of stars!</Pill>}</Sky>
const STEPS: StoryStep[] = [
  { sfx: 'crickets@0.5', text: 'A hot evening in the town. Anaya, Kabir and Nani sit on the roof and count stars.', length: 4.8, at: [0, 1.6], go: '🌃 How many are there?', draw: (t) => <Three t={t} /> },
  { sfx: 'switch@1.2', text: 'Suddenly the power goes off. In the whole town!', length: 4.6, at: [0, 2.2], go: '👀 Look up!', sounds: [[1.2, thud]], draw: (t) => <Off t={t} /> },
  { sfx: 'crickets@1', text: 'The sky is full of stars! Nani says: when I was a child, it was like this every night.', length: 5, at: [0, 1.8], go: 'How can that be? ➜', sounds: [[0.6, cheer]], draw: (t) => <Full t={t} /> },
]
const WHERE = [
  { id: 'came', emoji: '✨', name: 'They came just now' },
  { id: 'there', emoji: '🌌', name: 'They were always there' },
  { id: 'dunno', emoji: '🤷', name: 'I do not know' },
]
export default function Before(props: StoryProps) {
  return <Story {...props} title="The night without power" steps={STEPS} ask={{ text: 'Where did all the stars come from?', options: WHERE, thenSay: 'Let us test it! The power is back. You put the lamps out, one by one, and count.', go: '💡 Put the lamps out' }} />
}
