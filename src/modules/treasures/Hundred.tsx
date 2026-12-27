import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Bubble, Buddy } from '../art/Creatures'
import { Tree } from '../art/Nature'
import { ease, mix } from '../game/ease'
import Same from '../game/Same'
import { cheer, thud } from '../game/sounds'
import { Cards, Go, Note, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { Stage } from '../kit'
import { useVoice } from '../voice'
import { GAURI, IMRAN, RAGHU, STEPS } from './cast'
import { Coal, Mill, Panel, Rain, Smoke, Town, TownStrip } from './parts'

// 🏡 The ending: the student leads the village for 100 years, with one big decision in each time. At the end the bucket comes up full, and
// the question of the story has its answer.

type Way = { id: string; name: string; art: ReactNode }
const leaf = (n: number) => <g>{Array.from({ length: n }, (_, i) => <Tree key={i} x={(i - (n - 1) / 2) * 22} y={24} grow={0.5} />)}</g>
const DO: { year: number; text: string; right: string; no: string; ways: Way[] }[] = [
  { year: 1, text: 'Year 1: the village needs wood for new houses. What do you say?', right: 'plant', no: 'Then the forest is empty in a few years, like the first time.', ways: [{ id: 'cut', name: 'Cut all we can', art: <g><path d="M-22 20L6 -14" stroke="#8a5a33" strokeWidth="7" strokeLinecap="round" /><path d="M-4 -24Q20 -26 22 -4L4 0Z" fill="#94a3b8" /></g> }, { id: 'plant', name: 'Cut a few, plant new ones', art: leaf(3) }] },
  { year: 25, text: 'Year 25: a new road and a square! How do you build it?', right: 'open', no: 'All concrete: the rain cannot go into the ground, and the well gets empty.', ways: [{ id: 'stone', name: 'Concrete everywhere', art: <rect x={-32} y={-8} width={64} height={24} fill="#a3adba" /> }, { id: 'open', name: 'Leave open soil and rain pits', art: <g><rect x={-32} y={-4} width={64} height={24} fill="#8a5f35" /><rect x={-10} y={-4} width={20} height={16} fill="#4fb4e8" /><path d="M-24 -26v12M0 -28v12M22 -26v12" stroke="#38a3e8" strokeWidth="5" strokeLinecap="round" /></g> }] },
  { year: 50, text: 'Year 50: everybody wants light and fans. Where does the power come from?', right: 'sun', no: 'The coal heap is small now, and new coal needs millions of years.', ways: [{ id: 'coal', name: 'Burn all the coal', art: <g><Coal x={-12} y={8} /><Coal x={14} y={4} /></g> }, { id: 'sun', name: 'Sun and wind', art: <g><Panel x={-12} y={20} s={0.95} /><Mill x={22} y={26} s={0.66} turn={20} /></g> }] },
  { year: 75, text: 'Year 75: a big rain is coming to the hill. What do you do?', right: 'green', no: 'Without roots the rain takes all the soil into the river.', ways: [{ id: 'green', name: 'Keep the hill green', art: <g><path d="M-34 24Q0 -24 34 24Z" fill="#5fae62" /><Tree x={0} y={4} grow={0.4} /></g> }, { id: 'bare', name: 'Cut the hill free', art: <path d="M-34 24Q0 -24 34 24Z" fill="#b98a56" /> }] },
]
const TALE = { // shown and spoken
  full: { text: 'Year 100. Gauri and Imran let the bucket down, and it comes up full!' },
  who: { text: 'So who emptied the well the first time? All of them, a little every day. And all together can keep it full!' },
}
const HOME: [string, string][] = [
  ['Cut 3, plant 3', 'Use both sides of the paper'],
  ['The tap is closed', 'Tap off while you brush'],
  ['Burn less coal', 'Fan off in an empty room'],
  ['Panels on the roof', 'Dry the clothes in the sun'],
  ['Roots on the hill', 'A plant on every free place'],
]
export default function Hundred({ onOver }: { best?: number; onOver: () => void }) {
  const [at, setAt] = useState(0)
  const [s, setS] = useState(-1)
  const [part, setPart] = useState<'lead' | 'full' | 'who' | 'home'>('lead')
  const [note, setNote] = useState('')
  const { say } = useVoice()
  const t = useClock((dt) => {
    if (s < 0) return
    const n = s + dt
    setS(n)
    if (part === 'lead' && n >= 3) { if (at < 3) { setAt(at + 1); setS(-1) } else { setPart('full'); setS(0) } }
    if (part === 'full' && s < 3.4 && n >= 3.4) cheer()
    if (part === 'full' && n >= 6) setPart('who')
  })
  const q = DO[at]
  const text = part === 'lead' ? q.text : part === 'home' ? '' : TALE[part].text
  useEffect(() => {
    if (text) say(text)
    // speak when the words change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])
  if (part === 'home') return <><TownStrip at={STEPS.length} /><Same title="The village and your home" text="You are a leader too: in your own home!" heads={['🏡 The village', '🏠 Your home']} steps={STEPS} rows={HOME} go="🌍 I will do one today!" onOk={onOver} /></>
  const k = s < 0 ? 0 : ease(s, 0.2, 2.6)
  const over = part !== 'lead'
  const won = (i: number) => (over || at > i ? 1 : at === i ? k : 0)
  return (
    <div className="space-y-3">
      <TownStrip at={STEPS.length} />
      <p role="status" className="rounded-2xl bg-white px-4 py-3 text-center text-xl font-extrabold text-slate-800">{text}</p>
      <Stage w={460} h={258} label={text}>
        <Town t={t} trees={mix(6, 8, won(0))} water={mix(0.45, 0.95, won(1))} coal={0.6} solar={won(2) > 0.4} mill={won(2) > 0.4} bucket={part === 'full' ? ease(s, 0.3, 1.8) * 0.6 - ease(s, 2, 3.4) * 0.6 : 0}>
          {won(1) > 0.4 && <g><path d="M392 158H430L424 184H398Z" fill="#5a3a22" /><path d="M395 170H427L424 184H398Z" fill="#4fb4e8" /></g>}{!over && at === 1 && s >= 0 && <Rain t={t} h={156} />}{!over && at === 3 && s >= 0 && <Rain t={t} h={156} n={60} />}{!over && at === 2 && s < 0.6 && <Smoke x={300} y={134} t={t} />}
          {!over && <><Buddy p={RAGHU} x={184} y={172} s={0.9} t={t} feel={s >= 0 ? 'happy' : 'think'} wave={s >= 0} /><Pill x={90} y={34} w={106} fill="#ffd23f">{`year ${Math.round(mix(q.year, DO[at + 1]?.year ?? 100, k))}`}</Pill></>}
          {over && <><Buddy p={RAGHU} x={128} y={172} s={0.9} t={t} wave={part === 'who'} /><Buddy p={GAURI} x={182} y={172} s={0.85} t={t} wave={part === 'who' || s > 3.4} /><Buddy p={IMRAN} x={280} y={172} s={0.85} t={t} wave={part === 'who' || s > 3.4} />{(part === 'who' || s > 3.4) && <><path d="M221 132q9 -7 18 0Z" fill="#4fb4e8" />{part === 'full' && <Bubble x={230} y={56} text="Full!" w={74} />}</>}</>}
        </Town>
      </Stage>
      {part === 'lead' && <Cards ask={{ right: q.right, row: { n: DO.indexOf(q), sizes: DO.map((x) => x.ways.length) } }} cols={2} disabled={s >= 0} items={q.ways} onPick={(id) => { if (id !== q.right) { thud(); setNote(q.no); return say(q.no) } cheer(); setNote(''); setS(0) }} />}
      <Note>{note}</Note>
      {part === 'who' && <Go onClick={() => setPart('home')}>🏠 And in your home? ➜</Go>}
    </div>
  )
}
