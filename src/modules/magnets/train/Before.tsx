import { Bubble, Buddy, Tag } from '../../art/Creatures'
import { Paint } from '../../art/Nature'
import { Country } from '../../art/Places'
import { Maglev, OldTrain } from '../../art/Things'
import { ease, mix } from '../../game/ease'
import { cheer, scrape, thud } from '../../game/sounds'
import Story from '../../game/Story'
import type { StoryProps, StoryStep } from '../../game/Story'
import { Txt } from '../../kit'
import { ANITA, DEV, TARA } from './cast'
import { Beam, Pill, TrainOver } from './Track'

// 🎬 The back story of Chapter 4: an old, slow train; a real train in Japan that floats; and the train of engineer Anita, which
// is far too heavy to lift. How it can float is the question; nobody says "magnet" as the answer.

const Rails = ({ y = 212, move = 0 }: { y?: number; move?: number }) => <g>{Array.from({ length: 16 }, (_, i) => <rect key={i} x={((((i * 34 - move) % 544) + 544) % 544) - 44} y={y + 3} width={17} height={8} rx={2} fill="#7a5a3c" />)}<rect x={-60} y={y} width={580} height={4.5} fill="#7b8798" /></g>

function Friends({ t }: { t: number }) {
  const k = ease(t, 2.2, 3)
  return (
    <Country cam={[230, 140, 1.1]} front={k > 0 && <g transform={`translate(332 104) scale(${k})`}><rect x={-104} y={-84} width={208} height={150} rx={16} fill="#0b1220" /><rect x={-96} y={-76} width={192} height={134} rx={9} fill="#d9efcf" /><path d="M-96 20Q-30 -6 20 24T96 10V58H-96Z" fill="#a8d9f0" /><path d="M-66 34Q-40 -34 6 -22T62 -50" stroke="#e11d48" strokeWidth="5" strokeDasharray="9 7" fill="none" /><circle cx={-66} cy={34} r={8} fill="#0f8bd8" /><circle cx={62} cy={-50} r={8} fill="#8b5cf6" /><Txt x={10} y={-54} size={17} fill="#6d28d9">Grandma</Txt><Txt x={26} y={8} size={20}>300 km</Txt></g>}>
      <rect x={-60} y={214} width={580} height={60} fill="#cfd8e2" /><rect x={-60} y={214} width={580} height={6} fill="#f2b530" />
      <Buddy p={TARA} x={74} y={226} s={1.2} t={t} wave={t < 2} /><Buddy p={DEV} x={160} y={226} s={1.2} t={t} wave={t < 2} /><Tag x={74} y={228} name="Tara" color={TARA.jersey} w={66} /><Tag x={160} y={228} name="Dev" color={DEV.jersey} w={66} />
    </Country>
  )
}
const Slow = ({ t }: { t: number }) => <Country move={t * 60} front={t > 2.6 && <Pill x={92} y={38} w={150}>Slow and loud!</Pill>}><Rails move={t * 100} /><OldTrain x={235} y={212} s={1.35} t={t} /></Country>
function Japan({ t }: { t: number }) {
  const x = mix(-300, 760, ease(t, 1, 3.4))
  return (
    <g>
      <Paint /><rect width={460} height={250} fill="#1b2a45" />
      <Buddy p={TARA} x={52} y={250} s={1.35} t={t} feel="wow" /><Buddy p={DEV} x={412} y={250} s={1.35} t={t} feel="wow" flip />
      <rect x={84} y={20} width={292} height={196} rx={20} fill="#0b1220" />
      <svg x={94} y={30} width={272} height={176} viewBox="60 30 340 220" preserveAspectRatio="xMidYMid slice">
        <Country move={t * 200} houses={false}><path d="M130 178L230 50L330 178Z" fill="#6c86b0" /><path d="M230 50L262 91L246 84L232 96L214 84L198 91Z" fill="#fff" /><Beam y={206} />{t > 0.6 && <Maglev x={t < 3.4 ? x : 225 + Math.sin(t * 2) * 6} y={198 + Math.sin(t * 3)} s={0.9} t={t} />}{t < 3.4 && [0, 1, 2].map((i) => <path key={i} d={`M${x - 160 - i * 26} ${158 + i * 14}h-60`} stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.8" />)}</Country>
      </svg>
      {t > 3.6 && <Pill x={230} y={52} w={132} fill="#e11d48" ink="#fff">600 km/h</Pill>}
      {t > 1 && <Txt x={230} y={240} size={19} fill="#fff">A train in Japan</Txt>}
    </g>
  )
}
// Anita shows her train: it lies flat on the track
function Heavy({ t }: { t: number }) {
  const try1 = t > 2.6
  const push = try1 ? Math.sin(t * 14) * 2 : 0
  return (
    <Country cam={[mix(236, 226, ease(t, 0, 2)), 140, 1.08]}>
      <Beam y={196} /><TrainOver x={238} y={196} gap={0} t={t} s={0.86} /><Buddy p={ANITA} x={390} y={236} s={1.1} t={t} point={t < 2.4} flip />
      <Buddy p={DEV} x={92 + push} y={236} s={1.02} t={t} point={try1} feel={try1 ? 'wow' : 'happy'} /><Buddy p={TARA} x={52 + push} y={238} s={1.02} t={t} point={try1} feel={try1 ? 'wow' : 'happy'} />
      {try1 && <Bubble x={98} y={124} text="Too heavy!" w={120} />}
      <Tag x={390} y={226} name="Anita" color="#c2620a" w={70} />
    </Country>
  )
}
const STEPS: StoryStep[] = [
  { text: 'This is Tara, and this is Dev. They want to visit Grandma, 300 kilometres away.', length: 4.6, at: [0, 2], go: '🚂 Take the old train', draw: (t) => <Friends t={t} /> },
  { sfx: 'train@0.2+train@2.4', text: 'The old train is slow. The wheels rub on the rails. It is so loud!', length: 5, at: [0, 1.6, 3.2], go: '📱 Look what Tara found', sounds: [[1.8, scrape], [2.8, scrape], [3.8, scrape]], draw: (t) => <Slow t={t} /> },
  { sfx: 'whoosh@1.2', text: 'Wow! In Japan a train floats. It touches nothing!', length: 5.4, at: [0, 0.6, 2.8], go: '👷 Ask an engineer', sounds: [[2.4, cheer]], draw: (t) => <Japan t={t} /> },
  { text: 'Engineer Anita is building one too. But it is as heavy as five elephants!', length: 5.6, at: [0, 2.6], go: 'What now? ➜', sounds: [[2.8, thud], [4, thud]], draw: (t) => <Heavy t={t} /> },
]
const HOW = [
  { id: 'air', emoji: '🎈', name: 'With balloons' },
  { id: 'magnet', emoji: '🧲', name: 'With magnets' },
  { id: 'dunno', emoji: '🤷', name: 'I do not know' },
]
export default function Before(props: StoryProps) {
  return <Story {...props} title="The train that touches nothing" steps={STEPS} ask={{ text: 'How can such a heavy train float?', options: HOW, thenSay: 'Let us try it! Anita has a small train and a magnet on her table.', go: '🔧 Go to the workshop' }} />
}
