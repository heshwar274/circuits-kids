import { Buddy } from '../art/Creatures'
import { Food } from '../art/Food'
import { Paint } from '../art/Nature'
import { ease, mix } from '../game/ease'
import { beep, cheer, click, thud } from '../game/sounds'
import Story from '../game/Story'
import type { StoryProps, StoryStep } from '../game/Story'
import { Txt } from '../kit'
import { Ball, Batter, Confetti, Cup, Ground, Pitch, Stumps, Team, Weeks } from './Ground'
import { player } from './team'

// 🎬 The back story of Chapter 3: a school team that wins everything, eight weeks of holidays, and a new season in which
// nothing works any more. Training, sleep and bat are the same as before. Whoever looks closely at the holidays can see
// on the table what was different; the words do not say it.

// Arjun hits four, then six
function Hits({ t }: { t: number }) {
  const k = t % 2.4
  const hit = k > 1
  const f = hit ? (k - 1) / 1.1 : k
  return (
    <Ground t={t} cheerful={hit} cam={[250, 135, 1.12]} screen={hit && k < 2.3 && <Txt x={230} y={48} size={34} fill="#ffe07a">{t < 2.4 ? 'FOUR!' : 'SIX!'}</Txt>}>
      <Pitch /><Stumps x={404} y={224} />
      <Batter p={player('arjun')} x={352} y={228} s={1.12} t={t} swing={k > 0.85 && k < 1.6 ? (k - 0.85) / 0.3 : 0} />
      <Ball x={hit ? mix(326, 10, f) : mix(40, 326, f)} y={hit ? 190 - Math.sin(Math.min(1, f) * 1.5) * 160 : 188 - Math.sin(f * 3) * 18} />
    </Ground>
  )
}
export const Winners = ({ t }: { t: number }) => (
  <Ground t={t} mood="evening" cheerful cam={[230, 130, 1.08]} front={<Confetti t={t} />}>
    <Team t={t} jump y={240} s={0.95} /><Cup x={230} y={mix(150, 104, ease(t, 0, 1.2))} s={1.05} />
  </Ground>
)
// the living room: a sofa, a phone, and a table full of packets
function Holidays({ t }: { t: number }) {
  const week = Math.min(8, (t / 6.2) * 8)
  const day = 0.5 + 0.5 * Math.sin(t * 5)
  return (
    <g>
      <Paint />
      <rect width={460} height={250} fill="#efe6da" /><rect y={196} width={460} height={54} fill="#c69a6b" /><rect y={196} width={460} height={5} fill="#000" opacity="0.1" />
      <rect x={22} y={22} width={112} height={84} rx={6} fill="#fff" /><rect x={28} y={28} width={100} height={72} fill="url(#i2-day)" /><rect x={28} y={28} width={100} height={72} fill="#14284b" opacity={0.75 * (1 - day)} /><path d="M78 28v72" stroke="#fff" strokeWidth="4" />
      <Weeks x={346} y={66} week={week} />
      <rect x={34} y={136} width={250} height={64} rx={20} fill="#3e6c93" /><rect x={24} y={160} width={270} height={48} rx={16} fill="#5a8db8" /><path d="M34 206v10M284 206v10" stroke="#5b4632" strokeWidth="7" strokeLinecap="round" />
      <Buddy p={player('meera')} x={96} y={224} s={0.95} t={t} hold={<rect x={-6} y={-12} width={12} height={20} rx={3} fill="#0b1220" />} armTurn={-60} /><Buddy p={player('kabir')} x={212} y={224} s={0.95} t={t} flip hold={<rect x={-6} y={-12} width={12} height={20} rx={3} fill="#0b1220" />} armTurn={-60} />
      <path d="M306 184H446L452 194H300Z" fill="#8a5a33" /><path d="M314 194v44M438 194v44" stroke="#6b4323" strokeWidth="7" strokeLinecap="round" />
      <Food id="chips" x={334} y={160} s={0.85} /><Food id="cola" x={376} y={160} s={0.85} /><Food id="biscuit" x={418} y={164} s={0.72} />
    </g>
  )
}
// Kabir has to stop in the middle; Meera swings too late
function Weak({ t }: { t: number }) {
  if (t < 3) return (
    <Ground t={t} mood="grey" cam={[mix(120, 190, ease(t, 0, 2)), 150, 1.35]}>
      <Pitch /><Stumps x={404} y={224} />
      <Buddy p={player('kabir')} x={mix(40, 200, ease(t, 0, 2.2))} y={228} s={1.12} t={t} walk={t < 1.9} feel={t > 1 ? 'tired' : 'happy'} />
    </Ground>
  )
  const k = t - 3
  const f = Math.min(1, k / 1.3)
  return (
    <Ground t={t} mood="grey" cam={[300, 145, 1.25]} screen={k > 1.4 && <Txt x={230} y={48} size={34} fill="#ff9aa5">OUT!</Txt>}>
      <Pitch /><Stumps x={404} y={224} fallen={ease(k, 1.25, 1.6)} />
      <Batter p={player('meera')} x={348} y={228} s={1.12} t={t} feel="tired" swing={k > 1.6 && k < 2.6 ? Math.min(1, k - 1.6) : 0} />
      {f < 1 && <Ball x={mix(120, 396, f)} y={200} />}
    </Ground>
  )
}
const Lost = ({ t }: { t: number }) => (
  <Ground t={t} mood="grey" cam={[230, 122, 1.04]} screen={[0, 1, 2].map((n) => t > n * 0.9 + 0.3 && <g key={n}><Txt x={166} y={24 + n * 19} size={16} anchor="start" fill="#fff">{`Match ${n + 1}`}</Txt><Txt x={296} y={24 + n * 19} size={16} anchor="end" fill="#ff9aa5">lost</Txt></g>)}>
    <Team t={t} feel="sad" y={238} s={0.95} />
  </Ground>
)
// Arjun checks the team's list on a tablet
function Checked({ t }: { t: number }) {
  return (
    <g>
      <Paint /><rect width={460} height={250} fill="url(#i2-evening)" />
      <Buddy p={player('arjun')} x={66} y={244} s={1.5} t={t} feel="think" point />
      <rect x={128} y={12} width={318} height={226} rx={18} fill="#0b1220" /><rect x={138} y={22} width={298} height={206} rx={10} fill="#f4f8fc" />
      {['Training: every day', 'Sleep: 9 hours', 'The same bat'].map((name, i) => t > i * 1.1 && (
        <g key={name} opacity={ease(t, i * 1.1, i * 1.1 + 0.4)}>
          <rect x={150} y={34 + i * 64} width={274} height={54} rx={14} fill="#fff" stroke="#d6e2ee" strokeWidth="2" />
          <g transform={`translate(180 ${61 + i * 64})`}>{i === 0 ? <Ball x={0} y={0} r={13} /> : i === 1 ? <path d="M4 -14A15 15 0 1 0 14 6A12 12 0 0 1 4 -14Z" fill="#f2b530" /> : <g transform="rotate(32) scale(0.62) translate(0 -18)"><rect x={-2.6} y={-10} width={5.2} height={18} fill="#1f2937" /><path d="M-6 8H6V44H-6Z" fill="#dba765" /></g>}</g>
          <Txt x={206} y={68 + i * 64} size={19} anchor="start">{name}</Txt><circle cx={402} cy={61 + i * 64} r={12} fill="#16a34a" /><path d={`M396 ${61 + i * 64}l5 5l7 -9`} stroke="#fff" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        </g>
      ))}
    </g>
  )
}

const STEPS: StoryStep[] = [
  { text: 'Meet our school cricket team: Arjun, Meera, Kabir, Zoya and Ravi.', length: 4.6, go: '🏏 Watch them play', draw: (t) => <Ground t={t} cam={[230, 140, 1.05]}><Team t={t} names count={Math.min(5, 1 + Math.floor(t / 0.7))} s={1.15} /></Ground> },
  { text: 'They are fast and strong. Four! Six! Nobody can stop them.', length: 4.8, at: [0, 1.2, 3.2, 4], go: '🏆 Play the final', sounds: [[1, click], [1.2, cheer], [3.4, click], [3.6, cheer]], draw: (t) => <Hits t={t} /> },
  { text: 'They win every match, and they win the cup!', length: 4, go: '🗓️ The holidays begin', sounds: [[1, cheer]], draw: (t) => <Winners t={t} /> },
  { text: 'Then come the long holidays. Eight weeks go by.', length: 6.6, at: [0, 2.6], go: '🏏 The new season starts', sounds: Array.from({ length: 7 }, (_, i): [number, () => void] => [0.78 * (i + 1), click]), draw: (t) => <Holidays t={t} /> },
  { sfx: 'breath@1+running@3.1', text: 'Now Kabir must stop in the middle. And Meera is too slow. Out!', length: 5.8, at: [0, 3, 4.4], go: '📋 See the result', sounds: [[4.4, thud]], draw: (t) => <Weak t={t} /> },
  { text: 'They lose. They lose again and again!', length: 3.8, at: [0, 1.2], go: '🤔 What is wrong?', sounds: [[0.4, beep], [1.3, beep], [2.2, beep]], draw: (t) => <Lost t={t} /> },
  { sfx: 'running@0.4', text: 'They train every day. They sleep well. The bat is the same.', length: 4.2, at: [0, 1.1, 2.2], go: 'Then why? ➜', draw: (t) => <Checked t={t} /> },
]
const WHY = [
  { id: 'luck', emoji: '🍀', name: 'Bad luck' },
  { id: 'food', emoji: '🍱', name: 'Their food' },
  { id: 'dunno', emoji: '🤷', name: 'I do not know' },
]
export default function Before(props: StoryProps) {
  return <Story {...props} title="The story of the team" steps={STEPS} ask={{ text: 'Same players, same bat. What changed?', options: WHY, thenSay: 'Let us find out! Kabir gets tired first. Look into his lunch box.', go: '🍱 Go to Kabir' }} />
}
