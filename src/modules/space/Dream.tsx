import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Bubble, Buddy } from '../art/Creatures'
import { MoonBall, Rocket } from '../art/Space'
import { ease, mix, rnd } from '../game/ease'
import Same from '../game/Same'
import { cheer, thud } from '../game/sounds'
import { Cards, Go, Note, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { Stage } from '../kit'
import { useVoice } from '../voice'
import { ANAYA, KABIR, NANI, PLANETS, STEPS, UP } from './cast'
import { Planet, Pointing, Roof, Sky, SkyStrip, Star, SunBall, Town } from './parts'

// 🚀 The ending: Anaya falls asleep on the roof and dreams of a flight to the end of the galaxy. At each stop one question. In the morning
// the stars are gone; now she can say where they are, and the question of the story has its answer.

const dot = (c: string, r = 20) => <circle r={r} fill={c} />
const STOPS: { text: string; right: string; no: string; use: { id: string; name: string; art: ReactNode }[] }[] = [
  { text: 'Anaya falls asleep. In her dream she has a rocket! She wants to fly north. Which star does she follow?', right: 'pole', no: 'Which star always stands over the north?', use: [{ id: 'pole', name: 'The Pole star', art: <Star x={0} y={0} r={10} c="#ffc02e" /> }, { id: 'bright', name: 'The brightest star', art: <Star x={0} y={0} r={14} c="#38a3e8" /> }] },
  { text: 'Past the Moon! Now to the red planet. Which one is it?', right: 'mars', no: 'It is the 4th planet from the Sun, and rovers drive on it.', use: [{ id: 'venus', name: 'Venus', art: dot('#f2cf8a') }, { id: 'mars', name: 'Mars', art: dot('#d9572b') }] },
  { text: 'Careful, rocks everywhere! Where is she?', right: 'belt', no: 'She is between Mars and Jupiter. What did you see there?', use: [{ id: 'belt', name: 'In the asteroid belt', art: <g fill="#a8937a"><circle cx={-16} cy={4} r={10} /><circle cx={8} cy={-10} r={7} /><circle cx={18} cy={10} r={8} /></g> }, { id: 'comet', name: 'In the tail of a comet', art: <path d="M-24 0Q0 -10 28 -18Q20 0 28 16Q0 10 -24 0Z" fill="#7cc7f0" /> }] },
  { text: 'She looks back from very far. The Sun is only a dot now! What is the Sun?', right: 'star', no: 'It shines by itself, like all the dots around it.', use: [{ id: 'planet', name: 'A planet', art: dot('#38a3e8') }, { id: 'star', name: 'A star', art: <Star x={0} y={0} r={12} c="#ffc02e" /> }] },
]
const TALE = { // shown and spoken
  galaxy: { text: 'Now she sees it all: billions of stars, our galaxy, the Milky Way. Our Sun is one of them!' },
  morning: { text: 'Good morning! It was a dream. The Sun is up, and there are no stars.' },
  answer: { text: 'But Anaya knows: they are still there! The bright light only hides them, like the lamps of the town.' },
}
const HOME: [string, string][] = [
  ['The lamps went out', 'Light off, then look out of the window'],
  ['The Pole star', 'Find the north from your roof'],
  ['The photo of the night', 'Look at a star at 8 pm and at 10 pm'],
  ['The lamp far away', 'A plane in the sky looks tiny too'],
  ['The row of planets', 'Venus: very bright, after sunset or before sunrise'],
]
const Galaxy = ({ t, k }: { t: number; k: number }) => <g transform={`translate(230 128) scale(1 0.62) rotate(${t * 5})`} opacity={k}><circle r={26} fill="#ffe9b8" /><circle r={44} fill="#ffe9b8" opacity="0.3" />{Array.from({ length: 420 }, (_, i) => { const arm = i % 3; const u = Math.sqrt(rnd(i)); const a = arm * 2.094 + u * 4.4 + (rnd(i, 2) - 0.5) * 0.7; const r = 24 + u * 180; return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={0.9 + rnd(i, 3) * 1.5} fill={['#fff', '#bcd0ff', '#ffe2b0'][i % 3]} opacity="0.85" /> })}</g>
export default function Dream({ onOver }: { best?: number; onOver: () => void }) {
  const [at, setAt] = useState(0)
  const [s, setS] = useState(-1)
  const [part, setPart] = useState<'fly' | 'galaxy' | 'morning' | 'answer' | 'home'>('fly')
  const [note, setNote] = useState('')
  const { say } = useVoice()
  const t = useClock((dt) => {
    if (s < 0) return
    const n = s + dt
    setS(n)
    if (part === 'fly' && n >= 2.8) { if (at < 3) { setAt(at + 1); setS(-1) } else { setPart('galaxy'); setS(0) } }
  })
  const q = STOPS[at]
  const text = part === 'fly' ? q.text : part === 'home' ? '' : TALE[part].text
  useEffect(() => {
    if (text) say(text)
    // speak when the words change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])
  if (part === 'home') return <><SkyStrip at={STEPS.length} /><Same title="The sky and your evening" text="You do not need a rocket. Your own roof is enough!" heads={['🌌 In the game', '🏠 At your home']} steps={STEPS} rows={HOME} go="🌃 I will look up tonight!" onOk={onOver} /></>
  const k = s < 0 ? 0 : ease(s, 0.1, 2.6)
  const fire = s >= 0 ? 1 : 0.25
  const ship = (x: number, y: number) => <g transform={`rotate(58 ${x} ${y})`}><Rocket x={x} y={y + 40} s={0.6} t={t} fire={fire} /></g>
  return (
    <div className="space-y-3">
      <SkyStrip at={STEPS.length} />
      <p role="status" className="rounded-2xl bg-white px-4 py-3 text-center text-xl font-extrabold text-slate-800">{text}</p>
      <Stage w={460} h={256} label={text}>
        {part === 'fly' && <Sky t={t} dark={0.6}>
          {at === 0 && <g><Pointing t={t} dy={-30} /><g transform={`translate(0 ${k * 200})`}><Town y={190} lit={false} /><Roof y={214} /></g><Star x={UP.pole[0]} y={UP.pole[1] - 30} r={7} c="#ffe27a" t={t} /><Rocket x={330} y={mix(212, 150, k)} s={0.8} t={t} fire={k} /></g>}
          {at === 1 && <g><MoonBall x={mix(110, -80, k)} y={mix(90, 150, k)} r={56} /><Planet i={3} x={mix(500, 370, k)} y={90} s={mix(3, 9, k)} c={PLANETS[3].c} r={5} />{ship(190, 150)}</g>}
          {at === 2 && <g>{Array.from({ length: 16 }, (_, i) => { const x = (((rnd(i) * 560 - (t * 16 + k * 260)) % 560) + 560) % 560 - 50; return <path key={i} d="M-14 6L-10 -10L4 -13L15 -3L10 11L-4 13Z" fill={i % 2 ? '#a8937a' : '#8a7660'} transform={`translate(${x} ${20 + rnd(i, 2) * 220}) scale(${0.7 + rnd(i, 3)}) rotate(${t * 20 + i * 40})`} /> })}{ship(190, 150)}</g>}
          {at === 3 && <g><SunBall x={90} y={100} r={mix(7, 2.6, k)} t={t} /><Pill x={90} y={60} w={92}>the Sun</Pill><Planet i={5} x={mix(400, 520, k)} y={150} s={3.6} c={PLANETS[5].c} r={12} />{ship(230, 170)}</g>}
        </Sky>}
        {part === 'galaxy' && <Sky t={t} dark={0.25}><Galaxy t={t} k={ease(s, 0, 1.6)} />{s > 2.6 && <><circle cx={330} cy={160} r={12} fill="none" stroke="#ffd23f" strokeWidth="4" /><Pill x={362} y={200} w={104} fill="#ffd23f">we are here</Pill></>}</Sky>}
        {(part === 'morning' || part === 'answer') && <Sky t={t} dark={0}><rect width={460} height={256} fill="url(#i2-day)" /><SunBall x={390} y={56} r={28} t={t} />{part === 'answer' && <g opacity={0.35 + 0.25 * Math.sin(t * 2)}>{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={rnd(i) * 460} cy={rnd(i, 2) * 130} r={2} fill="#fff" />)}</g>}<Town y={180} lit={false} /><Roof y={208} /><Buddy p={ANAYA} x={120} y={248} s={1.1} t={t} wave={part === 'answer'} /><Buddy p={KABIR} x={230} y={248} s={1.1} t={t} feel={part === 'answer' ? 'happy' : 'think'} /><Buddy p={NANI} x={340} y={248} s={1.15} t={t} wave={part === 'answer'} />{part === 'morning' && <Bubble x={230} y={70} text="Where are the stars?" w={184} />}</Sky>}
      </Stage>
      {part === 'fly' && <Cards ask={{ right: q.right, row: { n: STOPS.indexOf(q), sizes: STOPS.map((x) => x.use.length) } }} cols={2} disabled={s >= 0} items={q.use} onPick={(id) => { if (id !== q.right) { thud(); setNote(q.no); return say(q.no) } cheer(); setNote(''); setS(0) }} />}
      <Note>{note}</Note>
      {part === 'galaxy' && <Go onClick={() => { setPart('morning'); setS(0) }}>🌅 Wake up! ➜</Go>}
      {part === 'morning' && <Go onClick={() => { cheer(); setPart('answer') }}>💡 I know where they are!</Go>}
      {part === 'answer' && <Go onClick={() => setPart('home')}>🏠 And from your roof? ➜</Go>}
    </div>
  )
}
