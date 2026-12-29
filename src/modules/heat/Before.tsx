import { Bubble, Buddy, Tag } from '../art/Creatures'
import { Paint } from '../art/Nature'
import { ease, mix } from '../game/ease'
import { beep } from '../game/sounds'
import Story from '../game/Story'
import type { StoryProps, StoryStep } from '../game/Story'
import { Txt } from '../kit'
import { ARIF, DAD, MINI, MUM, SARA } from './cast'
import { Bed, Bowl, Call, Clinic } from './parts'

// 🎬 The back story of Chapter 7: Mini is ill at night. Mum comes from cold water, Dad from the fire; both touch the same forehead at
// the same time and feel something different. The doctor on the phone needs to know exactly.

const Arrive = ({ t }: { t: number }) => { const x = mix(-150, 0, ease(t, 0, 2.4)); return (
  <g><Paint /><rect width={460} height={250} fill="url(#i2-night)" />{[[60, 40], [140, 24], [250, 50], [330, 22], [420, 60]].map(([a, b]) => <circle key={a} cx={a} cy={b} r={1.8} fill="#fff" />)}<circle cx={90} cy={56} r={18} fill="#fdf6d8" /><rect y={196} width={460} height={60} fill="#1f3a33" />
    <rect x={276} y={74} width={170} height={132} rx={5} fill="#f4f7fb" /><path d="M264 78L361 30L458 78Z" fill="#c2410c" /><rect x={336} y={120} width={52} height={86} fill="#ffe27a" /><rect x={296} y={118} width={28} height={28} fill="#ffe27a" /><rect x={400} y={118} width={28} height={28} fill="#ffe27a" /><circle cx={361} cy={94} r={14} fill="#fff" /><path d="M361 86v16M353 94h16" stroke="#e11d48" strokeWidth="5" /><path d="M336 206L300 250H424L388 206Z" fill="#ffe27a" opacity="0.18" />
    <g transform={`translate(${x} 0)`}><Buddy p={DAD} x={104} y={236} s={1.25} t={t} walk={t < 2.4} /><Buddy p={MINI} x={176} y={236} s={0.86} t={t} walk={t < 2.4} feel="sad" /><Buddy p={MUM} x={246} y={236} s={1.22} t={t} walk={t < 2.4} feel="sad" /></g>
    {t > 2.6 && <><Tag x={104} y={222} name="Dad" color={DAD.jersey} w={56} /><Tag x={176} y={222} name="Mini" color="#b45309" w={60} /><Tag x={246} y={222} name="Mum" color={MUM.jersey} w={62} /></>}
  </g>
) }
// first the cold water and the warm fire, then the two hands on one forehead
const Hands = ({ t }: { t: number }) => (
  <g><Paint /><rect width={460} height={250} fill="#cfdcec" /><rect y={204} width={460} height={50} fill="#9fb1c9" /><rect x={228} width={4} height={250} fill="#fff" />
    <Buddy p={MUM} x={64} y={236} s={1.35} t={t} armTurn={62} /><Bowl x={152} y={168} c="#7fd0f7" ice t={t} w={104} /><rect x={104} y={214} width={96} height={8} rx={3} fill="#8a5a33" />
    <Buddy p={DAD} x={406} y={236} s={1.35} t={t} flip armTurn={62} /><g transform="translate(312 212)"><path d="M-34 6L34 -4M-34 -4L34 6" stroke="#6b4323" strokeWidth="9" strokeLinecap="round" />{[-14, 0, 14].map((a, i) => <path key={a} d={`M${a - 11} 0Q${a - 9} ${-26 - Math.sin(t * 9 + i) * 6} ${a} ${-46 - Math.sin(t * 7 + i * 2) * 8}Q${a + 9} -24 ${a + 11} 0Z`} fill={i === 1 ? '#ffd23f' : '#ff8a2a'} />)}</g>
    <Txt x={114} y={34} size={19}>Mum: cold water</Txt><Txt x={346} y={34} size={19}>Dad: warm fire</Txt>
  </g>
)
const Forehead = ({ t }: { t: number }) => (
  <Clinic><Bed x={148} y={236} t={t} s={1.1} hot /><Buddy p={MUM} x={96} y={240} s={1.35} t={t} point feel="wow" /><Buddy p={DAD} x={372} y={240} s={1.35} t={t} flip point={t > 1.6} feel="think" />{t > 0.8 && <Bubble x={106} y={40} text="She is so hot!" w={148} bad />}{t > 2.4 && <Bubble x={356} y={40} text="No, she is cool." w={160} />}</Clinic>
)
const Phone = ({ t }: { t: number }) => (
  <Clinic><Bed x={24} y={238} t={t} s={1.05} hot /><Buddy p={ARIF} x={256} y={242} s={1.35} t={t} feel="think" /><Tag x={256} y={226} name="Arif" color={ARIF.jersey} w={58} /><Call x={374} y={150} p={SARA} t={t} w={158} />{t > 1.6 && <Bubble x={352} y={46} text="How hot is she, exactly?" w={208} />}<Txt x={374} y={232} size={17}>Doctor Sara</Txt></Clinic>
)
const STEPS: StoryStep[] = [
  { sfx: 'steps@0.6', text: 'It is late at night. Little Mini feels ill. Mum and Dad bring her to the clinic.', length: 4.8, at: [0, 1.4, 2.8], go: '👀 What came before?', draw: (t) => <Arrive t={t} /> },
  { sfx: 'pour@0.3+fire@2.2', text: 'Mum was washing in cold water. Dad was sitting at the fire.', length: 4.4, at: [0, 2.2], go: '✋ Feel her head', draw: (t) => <Hands t={t} /> },
  { text: 'Mum says: so hot! Dad says: no, cool! But it is the same Mini.', length: 5, at: [0, 2.2, 3.8], go: '📱 Call the doctor', draw: (t) => <Forehead t={t} /> },
  { text: 'Doctor Sara is far away. She asks Arif and you: how hot is Mini, exactly?', length: 4.8, at: [0, 1.6], go: 'What now? ➜', sounds: [[0.2, beep], [1, beep]], draw: (t) => <Phone t={t} /> },
]
const CAN = [
  { id: 'yes', emoji: '✋', name: 'Yes, a hand is enough' },
  { id: 'no', emoji: '🤔', name: 'No, a hand can be wrong' },
  { id: 'dunno', emoji: '🤷', name: 'I do not know' },
]
export default function Before(props: StoryProps) {
  return <Story {...props} title="Hot or not?" steps={STEPS} ask={{ text: 'Can a hand tell how hot she is?', options: CAN, thenSay: 'Let us test our own hands first!', go: '✋ Test my hands' }} />
}
