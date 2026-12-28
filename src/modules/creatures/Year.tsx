import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Buddy } from '../art/Creatures'
import { ease, mix } from '../game/ease'
import Same from '../game/Same'
import { cheer, thud } from '../game/sounds'
import { Cards, Go, Note, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { Stage } from '../kit'
import { useVoice } from '../voice'
import { DADI, JAI, MAYA, STEPS } from './cast'
import { Can, Garden, GardenStrip, Mosquito, Pot, Seed, Sprout, Tin } from './parts'

// 🌻 The ending: one seed of the tin, one whole year. The student gives what it needs at each moment; in the end the sunflower dries, but
// new seeds go into the tin: so life goes on.

const ART: Record<string, ReactNode> = {
  water: <path d="M0 -28Q24 2 16 16Q0 32 -16 16Q-24 2 0 -28Z" fill="url(#i2-water)" />,
  light: <g><circle r={14} fill="#ffc02e" />{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d="M0 -19v-7" stroke="#ffc02e" strokeWidth="5" strokeLinecap="round" transform={`rotate(${i * 45})`} />)}</g>,
  empty: <g><path d="M-26 -4Q-20 12 0 12Q20 12 26 -4Z" fill="#c2622f" transform="rotate(-24)" /><path d="M-22 14v12" stroke="#38a3e8" strokeWidth="7" strokeLinecap="round" /></g>,
  seeds: <g><Seed x={-12} y={6} s={1.2} /><Seed x={8} y={10} s={1.2} a={40} /><Seed x={2} y={-10} s={1.2} a={80} /></g>,
  throw: <path d="M-18 -14H18L14 24H-14ZM-24 -20H24M-8 -26H8" fill="#94a3b8" stroke="#64748b" strokeWidth="5" strokeLinejoin="round" />,
}
const DO: { text: string; right: string; use: string[]; no: string }[] = [
  { text: 'One dry seed from the tin is in the pot. What wakes it up?', right: 'water', use: ['light', 'water', 'throw'], no: 'It has its own food, and it does not need light yet. But it is dry!' },
  { text: 'It is up! But it is yellow and thin. What does it need?', right: 'light', use: ['light', 'empty', 'throw'], no: 'It looks like the plant in the dark box.' },
  { text: 'It grows well. But mosquitoes come out of the tray! What do you do?', right: 'empty', use: ['water', 'seeds', 'empty'], no: 'Mosquitoes need still water. Where is it?' },
  { text: 'Autumn: the flower is dry. Is everything over? What do you take?', right: 'seeds', use: ['throw', 'seeds', 'water'], no: 'Look into the middle of the flower. Something is waiting there!' },
]
const NAME: Record<string, string> = { water: 'Water', light: 'Light', empty: 'Empty the tray', seeds: 'The new seeds', throw: 'Throw it away' }
const END = { text: 'Hundreds of new seeds! They go into the tin, and they wait for you.' } // shown and spoken
const HOME: [string, string][] = [
  ['The puppy grew', 'Your old shoes are too small'],
  ['The seed woke up', 'Moong sprouts in the kitchen'],
  ['The leaf closed', 'You blink when dust comes'],
  ['Jai ran', 'Your breath after the stairs'],
  ['Egg, tadpole, frog', 'Your baby photos'],
]
export default function Year({ onOver }: { best?: number; onOver: () => void }) {
  const [at, setAt] = useState(0)
  const [s, setS] = useState(-1)
  const [part, setPart] = useState<'grow' | 'end' | 'home'>('grow')
  const [note, setNote] = useState('')
  const { say } = useVoice()
  const t = useClock((dt) => {
    if (s < 0) return
    const n = s + dt
    setS(n)
    if (part === 'grow' && n >= 2.8) {
      if (at < 3) { setAt(at + 1); setS(-1) } else { cheer(); setPart('end'); setS(0) }
    }
  })
  const q = DO[at]
  const text = part === 'grow' ? q.text : part === 'end' ? END.text : ''
  useEffect(() => {
    if (text) say(text)
    // speak when the words change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])
  if (part === 'home') return <><GardenStrip at={STEPS.length} /><Same title="The garden and you" text="You are alive too! You do all of this yourself, every day." heads={['🌻 The garden', '🧒 You']} steps={STEPS} rows={HOME} go="🌱 I will plant a seed!" onOk={onOver} /></>
  const k = s < 0 ? 0 : ease(s, 0.3, 2.4)
  const size = [k * 0.4, mix(0.4, 0.7, k), mix(0.7, 1, k), 1][at]
  const pale = at === 0 || (at === 1 && k < 0.5)
  const flower = at === 2 ? k : at === 3 ? 1 : 0
  return (
    <div className="space-y-3">
      <GardenStrip at={STEPS.length} />
      <p role="status" className="rounded-2xl bg-white px-4 py-3 text-center text-xl font-extrabold text-slate-800">{text}</p>
      <Stage w={460} h={262} label={text}>
        <Garden>
          {part === 'grow' ? <g><Buddy p={MAYA} x={74} y={238} s={1.3} t={t} feel={at === 3 && s < 0 ? 'sad' : 'happy'} /><Buddy p={JAI} x={394} y={238} s={1.3} t={t} feel="think" />
            <ellipse cx={230} cy={242} rx={62} ry={11} fill="#8a4420" />{at === 2 && <ellipse cx={230} cy={241} rx={54} ry={8} fill="#6cc3ef" opacity={1 - k} />}<Pot x={230} y={238} s={1.25} wet={at > 0 || s >= 0} /><g style={{ filter: at === 3 ? 'sepia(0.8)' : undefined }}><Sprout x={230} y={164} k={size} pale={pale} s={1.35} flower={flower} /></g>
            {at === 0 && s < 0 && <Seed x={230} y={160} s={1.6} />}{at === 0 && s >= 0 && s < 1.4 && [0, 1, 2, 3].map((i) => <circle key={i} cx={206 + i * 16} cy={90 + ((t * 130 + i * 20) % 70)} r={5} fill="#38a3e8" />)}{at === 0 && s >= 0 && s < 1.5 && <Can x={284} y={82} />}{at === 1 && s >= 0 && <g opacity={k}><circle cx={330} cy={44} r={24} fill="#ffd23f" /><path d="M316 60L200 200H280L340 66Z" fill="#ffe27a" opacity="0.4" /></g>}
            {at === 2 && k < 0.8 && [0, 1, 2, 3].map((i) => <Mosquito key={i} x={150 + i * 50} y={110 + (i % 2) * 40 - k * 120} t={t + i} s={0.9} />)}{at === 3 && s >= 0 && Array.from({ length: 10 }, (_, i) => <Seed key={i} x={mix(230, 150 + i * 18, k)} y={mix(56, 214 + (i % 3) * 8, k * k)} a={i * 40 + k * 200} s={1.1} />)}
            <Pill x={66} y={28} w={106} fill="#ffd23f">{['April', 'May', 'July', 'October'][at]}</Pill></g>
            : <g><Tin x={230} y={222} s={1.6}>{[-22, -10, 2, 14, 24, -16, 8].map((a, i) => <Seed key={a} x={a} y={mix(-150, -51 + (i % 3) * 4, ease(s, 0.2 + i * 0.2, 1 + i * 0.2))} a={i * 40} s={0.85} />)}</Tin><Buddy p={DADI} x={80} y={238} s={1.35} t={t} wave /><Buddy p={MAYA} x={352} y={238} s={1.15} t={t} wave /><Buddy p={JAI} x={420} y={238} s={1.15} t={t} wave /></g>}
        </Garden>
      </Stage>
      {part === 'grow' && <Cards ask={{ right: q.right, row: { n: DO.indexOf(q), sizes: DO.map((x) => x.use.length) } }} disabled={s >= 0} items={q.use.map((id) => ({ id, name: NAME[id], art: ART[id] }))} onPick={(id) => { if (id !== q.right) { thud(); setNote(q.no); return say(q.no) } cheer(); setNote(''); setS(0) }} />}
      <Note>{note}</Note>
      {part === 'end' && <Go onClick={() => setPart('home')}>🧒 And what about you? ➜</Go>}
    </div>
  )
}
