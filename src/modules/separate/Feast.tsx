import { Grip, Tripod } from '../game/RealParts'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Buddy } from '../art/Creatures'
import { Magnet } from '../art/Things'
import { ease, mix } from '../game/ease'
import Same from '../game/Same'
import { cheer, thud } from '../game/sounds'
import { Cards, Go, Note, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { Stage } from '../kit'
import { useVoice } from '../voice'
import { BABLU, KAKA, RANI, STEPS } from './cast'
import { Jar, Roti, RotiStrip, Yard } from './parts'

// 🫓 The ending: the last bucket from the shop: leaves, nails, mud and salt in one water. Four ways in the right order; then the salt goes
// into the dough, and the whole village has roti.

const DO: { text: string; right: string; no: string }[] = [
  { text: 'One last bucket: leaves, nails, mud and salt in one water! What do you take out first?', right: 'hand', no: 'Look at the top: big leaves swim there. You can take them with your hand.' },
  { text: 'Now iron nails are still in it. What gets them?', right: 'magnet', no: 'They are of iron. What pulls iron?' },
  { text: 'And the mud?', right: 'filter', no: 'The mud does not dissolve. Let it sink, pour, and use a cloth.' },
  { text: 'The water is clear, but it is salty. We need the salt!', right: 'sun', no: 'The salt is dissolved. Take the water away, then the salt stays.' },
]
const TALE = { // shown and spoken
  bake: { text: 'Flour, clean water, salt and butter: now we have all we need!' },
  feast: { text: 'The feast can begin! Nothing was thrown away. You got each thing back.' },
}
const HOME: [string, string][] = [
  ['The wind and the husk', 'Blowing the skins off peanuts'],
  ['The sieve for flour', 'The strainer for tea'],
  ['Mud sinks, then a cloth', 'The water filter at home'],
  ['Salt from the sun', 'White marks on a sweaty shirt'],
  ['Butter from curd', 'Lassi and chaas'],
]
const ART: Record<string, ReactNode> = {
  hand: <g><path d="M-14 -6V-22M-5 -8V-28M4 -8V-27M13 -6V-20M-18 4L-27 -6" stroke="#c68642" strokeWidth="8" strokeLinecap="round" /><rect x={-19} y={-10} width={36} height={32} rx={10} fill="#c68642" /></g>,
  magnet: <Magnet x={0} y={0} w={56} h={22} letters={false} />,
  filter: <path d="M-28 -22H28L6 6V22H-6V6Z" fill="#fff" stroke="#64748b" strokeWidth="4" strokeLinejoin="round" />,
  sun: <g><circle r={14} fill="#ffc02e" />{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d="M0 -19v-7" stroke="#ffc02e" strokeWidth="5" strokeLinecap="round" transform={`rotate(${i * 45})`} />)}</g>,
}
const LEAF = 'M-14 0Q0 -12 14 0Q0 12 -14 0Z'
export default function Feast({ onOver }: { best?: number; onOver: () => void }) {
  const [at, setAt] = useState(0)
  const [s, setS] = useState(-1)
  const [part, setPart] = useState<'bucket' | 'bake' | 'feast' | 'home'>('bucket')
  const [note, setNote] = useState('')
  const { say } = useVoice()
  const t = useClock((dt) => {
    if (s < 0) return
    const n = s + dt
    setS(n)
    if (part === 'bucket' && n >= 2.4) {
      if (at < 3) { setAt(at + 1); setS(-1) } else { setPart('bake'); setS(0) }
    }
    if (part === 'bake' && n >= 5.4) { cheer(); setPart('feast') }
  })
  const text = part === 'bucket' ? DO[at].text : part === 'home' ? '' : TALE[part].text
  useEffect(() => {
    if (text) say(text)
    // speak when the words change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])
  if (part === 'home') return <><RotiStrip at={STEPS.length} /><Same title="The shop and your home" text="In your kitchen somebody separates things every day. Watch!" heads={['🏪 The shop', '🏠 Your home']} steps={STEPS} rows={HOME} go="🔍 I will find one!" onOk={onOver} /></>
  const k = s < 0 ? 0 : ease(s, 0.2, 2)
  const gone = (i: number) => (at > i ? 1 : at === i ? k : 0)
  return (
    <div className="space-y-3">
      <RotiStrip at={STEPS.length} />
      <p role="status" className="rounded-2xl bg-white px-4 py-3 text-center text-xl font-extrabold text-slate-800">{text}</p>
      <Stage w={460} h={256} label={text}>
        <Yard floor={210}>
          {part === 'bucket' && <g><Buddy p={RANI} x={70} y={242} s={1.35} t={t} feel="think" /><Buddy p={BABLU} x={402} y={242} s={1.35} t={t} feel="think" />
            <Jar x={236} y={234} w={170} h={164} clear={gone(2)} mud={(1 - gone(2)) * 20} full={0.8 * (1 - gone(3))} floating={1 - gone(2)} t={t} />
            {[[-50, 0], [-8, 5], [36, 0], [60, 6]].map(([a, b], i) => <path key={a} d={LEAF} fill={i % 2 ? '#4ea62b' : '#c98a24'} opacity={1 - gone(0)} transform={`translate(${236 + a} ${mix(104 + b + Math.sin(t * 2 + i) * 2, 20, gone(0))}) rotate(${i * 40}) scale(1.2)`} />)}
            {[[-46, 196], [-14, 206], [20, 198], [48, 208]].map(([a, b], i) => <g key={a} opacity={gone(1) > 0.95 ? 0 : 1} transform={`translate(${mix(236 + a, 236 + (i - 1.5) * 12, gone(1))} ${mix(b, 74, gone(1))}) rotate(${i * 50})`}><rect x={-13} y={-2.4} width={26} height={5} fill="#e2e8f0" /><rect x={-16} y={-6} width={5} height={12} rx={1.6} fill="#94a3b8" /></g>)}
            {at === 1 && s > 0 && <Magnet x={236} y={mix(20, 50, Math.min(1, k * 3))} w={96} h={28} />}{at === 1 && s > 0 && <Grip x={236} y={mix(12, 42, Math.min(1, k * 3))} a={-60} len={120} />}{at === 0 && s >= 0 && <Grip x={240} y={mix(98, 20, k)} a={-50} len={160} />}{at === 3 && <g><circle cx={404} cy={50} r={26} fill="#ffd23f" /><g opacity={k}>{Array.from({ length: 16 }, (_, i) => <rect key={i} x={164 + i * 9} y={218 - (i % 3) * 5} width={10} height={10} rx={2} fill="#fff" stroke="#cbd8e6" strokeWidth="1.2" />)}</g></g>}</g>}
          {part === 'bake' && <g><Buddy p={KAKA} x={78} y={242} s={1.4} t={t} feel="happy" />{[-24, 0, 24].map((a, i) => <path key={a} d={`M${290 + a - 10} 226Q${290 + a - 9} 206 ${290 + a} ${190 - Math.sin(t * 8 + i) * 5}Q${290 + a + 9} 206 ${290 + a + 10} 226Z`} fill={i === 1 ? '#ffd23f' : '#ff8a2a'} />)}<Tripod x={290} y={240} w={120} h={48} /><ellipse cx={290} cy={184} rx={70} ry={13} fill="#334155" /><Roti x={290} y={176} s={1.6} puff={ease(s, 2, 4)} />{(['Flour', 'Water', 'Salt', 'Butter'] as const).map((n, i) => s > i * 0.6 && s < 3 + i * 0.1 && <g key={n} opacity={1 - ease(s, 2.4, 3)}><Pill x={190 + i * 66} y={mix(40, 120, ease(s, 1.6, 2.8))} w={i === 1 || i === 3 ? 72 : 62}>{n}</Pill></g>)}</g>}
          {part === 'feast' && <g>{[KAKA, RANI, BABLU].map((p, i) => <Buddy key={p.id} p={p} x={70 + i * 160} y={214} s={1.35} t={t + i} wave />)}<rect x={24} y={196} width={412} height={16} rx={6} fill="#a8764a" />{[0, 1, 2, 3, 4, 5].map((i) => <Roti key={i} x={70 + i * 64} y={192} s={0.72} puff={Math.abs(Math.sin(t * 2 + i)) * 0.6} />)}{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={((i * 0.618) % 1) * 460} cy={(t * 60 + i * 37) % 200} r={4} fill={['#e11d74', '#f59e0b', '#22c55e', '#38a3e8'][i % 4]} />)}</g>}
        </Yard>
      </Stage>
      {part === 'bucket' && <Cards ask={{ right: DO[at].right, row: { n: at, sizes: DO.map(() => 4) } }} cols={4} disabled={s >= 0} items={[['sun', 'Sun'], ['magnet', 'Magnet'], ['filter', 'Sink + filter'], ['hand', 'Hand']].map(([id, name]) => ({ id, name, art: ART[id] }))} onPick={(id) => { if (id !== DO[at].right) { thud(); setNote(DO[at].no); return say(DO[at].no) } cheer(); setNote(''); setS(0) }} />}
      <Note>{note}</Note>
      {part === 'feast' && <Go onClick={() => setPart('home')}>🏠 And in your kitchen? ➜</Go>}
    </div>
  )
}
