import { useState } from 'react'
import type { ReactNode } from 'react'
import { Animal, Buddy } from '../art/Creatures'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix } from '../game/ease'
import { sfx } from '../game/sfx'
import { beep, cheer } from '../game/sounds'
import { Cards, Go, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useRounds } from '../game/useRounds'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import type { LevelProps } from '../types'
import { JAI } from './cast'
import { GillsClip } from './clips'
import { Garden, GardenStrip, Sprout } from './parts'

// 💨 Level 4, one idea: all living things breathe. The student counts the own breaths for 15 seconds, and Jai runs; then: who breathes
// with what?

const RESULTS: Result[] = [
  { rule: 'You breathe all the time', saw: 'You counted your own breaths. After running, Jai breathed 2 times as fast.', means: 'Your body needs more air when it works hard. Air goes in, and used air goes out.' },
  { rule: 'Lungs · gills · skin · tiny holes', saw: 'You found out how a fish, a leaf, a worm and a bird breathe.', means: 'All living things breathe, but not all in the same way.' },
]
const TIME = 15
function Count({ onDone }: { onDone: () => void }) {
  const [s, setS] = useState(-1)
  const [n, setN] = useState(0)
  const [run, setRun] = useState(-1)
  const [last, setLast] = useState(-9)
  const t = useClock((dt) => {
    if (s >= 0 && s < TIME) { setS(s + dt); if (s + dt >= TIME) beep() }
    if (run >= 0 && run < 5) { setRun(run + dt); if (run + dt >= 5) { cheer(); onDone() } }
  })
  const over = s >= TIME
  const b = Math.sin(t * (run >= 2 ? 7 : 2.2))
  return (
    <>
      <Stage w={460} h={250} label={over ? `You took ${n * 4} breaths in one minute` : `${n} breaths`}>
        <Garden>
          {run < 0 ? <g><circle cx={118} cy={128} r={mix(58, 74, (b + 1) / 2)} fill="#fff" opacity="0.55" /><circle cx={118} cy={128} r={52} fill="#38a3e8" /><Txt x={118} y={128} size={42} fill="#fff">{n}</Txt><Txt x={118} y={152} size={17} fill="#fff">breaths</Txt><circle cx={336} cy={118} r={62} fill="#fff" stroke="#334155" strokeWidth="7" /><path d={`M336 118L${336 + Math.sin((Math.max(0, s) / TIME) * 6.283) * 46} ${118 - Math.cos((Math.max(0, s) / TIME) * 6.283) * 46}`} stroke="#e11d48" strokeWidth="6" strokeLinecap="round" /><Pill x={336} y={210} w={122}>{`${Math.ceil(TIME - Math.max(0, s))} seconds`}</Pill>{over && <Pill x={230} y={32} w={224} fill="#16a34a" ink="#fff">{`${n} × 4 = ${n * 4} in 1 minute`}</Pill>}</g>
            : <g><Buddy p={JAI} x={run < 2 ? mix(40, 230, ease(run, 0, 2)) : 230} y={234} s={1.7} t={t} walk={run < 2} feel={run < 2 ? 'happy' : 'tired'} />{run > 2 && [0, 1, 2].map((i) => { const f = (t * 1.6 + i / 3) % 1; return <circle key={i} cx={270 + f * 50} cy={134 + i * 8} r={6 + f * 8} fill="#fff" opacity={0.8 * (1 - f)} /> })}{run > 2.4 && <><Pill x={100} y={60} w={142}>sitting: 18</Pill><Pill x={360} y={60} w={142} fill="#ff9d2e">running: 38</Pill></>}</g>}
        </Garden>
      </Stage>
      {s < 0 && <Go onClick={() => setS(0)}>▶️ Start the clock</Go>}
      {s >= 0 && !over && <Go onClick={() => { if (t - last < 0.9) return; setLast(t); sfx('breath'); setN(n + 1) }}>💨 One breath</Go>}
      {over && run < 0 && n > 0 && <Go onClick={() => setRun(0)}>🏃 Now Jai runs!</Go>}
      {over && n === 0 && <Go onClick={() => setS(0)}>🔁 Count again, tap at each breath</Go>}
    </>
  )
}
const HOW = [{ id: 'lungs', name: 'Lungs', art: <g fill="#ff9db0"><path d="M-6 -10Q-28 0 -26 22Q-10 26 -5 14Z" /><path d="M6 -10Q28 0 26 22Q10 26 5 14Z" /><path d="M0 -28V-10L-10 -2M0 -10L10 -2" stroke="#ff9db0" strokeWidth="6" fill="none" /></g> }, { id: 'gills', name: 'Gills', art: <g><path d="M-22 -22Q18 -26 24 0Q18 26 -22 22Z" fill="#ff8a3d" />{[-10, 0, 10].map((x) => <path key={x} d={`M${x} -14Q${x + 9} 0 ${x} 14`} stroke="#b43c12" strokeWidth="4" fill="none" />)}</g> }, { id: 'skin', name: 'Wet skin', art: <g><path d="M-28 10Q-14 -16 0 4T28 -8" stroke="#e08a9a" strokeWidth="14" fill="none" strokeLinecap="round" /><circle cx={-10} cy={-22} r={3.6} fill="#38a3e8" /><circle cx={12} cy={-24} r={3.6} fill="#38a3e8" /></g> }, { id: 'holes', name: 'Tiny holes', art: <g><ellipse rx={30} ry={22} fill="#5fbd38" />{[[-12, -6], [10, -8], [0, 8]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={6} ry={3.4} fill="#1f4a14" />)}</g> }]
const ROUNDS: { todo: string; right: string; wrong: string; art: (t: number) => ReactNode }[] = [
  { todo: 'A fish lives in the water. How does it breathe?', right: 'gills', wrong: 'It gets air out of the water. Look behind its head: there are red slits.', art: (t) => <g><rect width={460} height={230} fill="#1f7fc4" opacity="0.75" /><Animal id="fish" x={230} y={150} s={2} t={t} /></g> },
  { todo: 'The leaf of a plant: how does air get in?', right: 'holes', wrong: 'A leaf has no lungs. But it has many small openings.', art: () => <Sprout x={230} y={206} k={1} s={2} /> },
  { todo: 'An earthworm lives in wet soil. How does it breathe?', right: 'skin', wrong: 'It has no lungs and no gills. Air goes right through its outside, when it is wet.', art: (t) => <g><rect y={140} width={460} height={100} fill="#6b4423" /><path d={`M130 172Q170 ${150 + Math.sin(t * 3) * 10} 210 176T290 172T350 ${166 + Math.sin(t * 3) * 8}`} stroke="#e08a9a" strokeWidth="20" fill="none" strokeLinecap="round" /><path d="M250 164v20" stroke="#c96a7e" strokeWidth="14" /></g> },
  { todo: 'And a bird?', right: 'lungs', wrong: 'It lives in the air, like we do.', art: (t) => <Animal id="bird" x={230} y={190} s={2.4} t={t} /> },
]
export default function Breath({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(true)
  const t = useClock()
  const r = useRounds(ROUNDS, () => finish(1))
  const q = ROUNDS[r.n]
  return (
    <>
      <GardenStrip at={3} />
      <Coach step={step} steps={2} todo={step === 0 ? 'Sit still and count your own breaths. Tap the button each time you breathe in!' : clip ? 'Do fish and leaves breathe too? Watch!' : q.todo} hint={step === 0 ? 'Start the clock. Then breathe normally and tap at each breath.' : q.wrong} patience={step === 0 ? 45 : undefined} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && <Count onDone={() => finish(0)} />}
        {step === 1 && clip && <GillsClip onEnd={() => setClip(false)} />}
        {step === 1 && !clip && (
          <>
            <Stage w={460} h={220} label={q.todo}><Garden>{q.art(t)}</Garden>{r.ok && <Pill x={230} y={30} w={90} fill="#16a34a" ink="#fff">Yes!</Pill>}</Stage>
            {!done && <Cards cols={4} {...r.cards(HOW.map((h) => ({ ...h, on: r.ok && h.id === q.right })))} />}
          </>
        )}
      </Coach>
    </>
  )
}
