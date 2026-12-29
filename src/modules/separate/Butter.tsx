import { Grip } from '../game/RealParts'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { Buddy } from '../art/Creatures'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import Hot from '../game/Hot'
import { sfx } from '../game/sfx'
import { cheer } from '../game/sounds'
import { Cards, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useRounds } from '../game/useRounds'
import { useSteps } from '../game/useSteps'
import { Magnet } from '../art/Things'
import { Stage, Txt } from '../kit'
import type { LevelProps } from '../types'
import { KAKA } from './cast'
import { ChurnClip } from './clips'
import { Husk, Jar, RotiStrip, Yard } from './parts'

// 🧈 Level 5: churn curd until the butter swims on top. Then the big question of the chapter: which way for which mixture?

const RESULTS: Result[] = [
  { rule: 'Stir fast: butter comes up', saw: 'You pulled the rope again and again, and yellow butter came to the top.', means: 'This is called churning. What stays below is buttermilk, chaas.' },
  { rule: 'First ask: what is different?', saw: 'Light or heavy, big or small, magnetic or not, dissolved or not.', means: 'The difference tells you the way. So you can separate nearly every mixture!' },
]
const PULLS = 8
function Churn({ onButter }: { onButter: () => void }) {
  const [n, setN] = useState(0)
  const [turn, setTurn] = useState(0)
  const t = useClock((dt) => { if (turn < n * 200) setTurn(Math.min(n * 200, turn + 520 * dt)) })
  const k = n / PULLS
  const spin = Math.cos((turn * Math.PI) / 180)
  return (
    <Stage w={460} h={270} label={`You pulled ${n} of ${PULLS} times`}>
      <Yard floor={216}><Buddy p={KAKA} x={76} y={248} s={1.4} t={t} feel={k >= 1 ? 'happy' : 'think'} wave={k >= 1} />
        <path d="M250 24V206" stroke="#a8764a" strokeWidth="11" strokeLinecap="round" /><path d={`M${250 - spin * 44} 206H${250 + spin * 44}`} stroke="#8a5a33" strokeWidth="13" strokeLinecap="round" />
        <path d="M180 116Q160 180 194 238H306Q340 180 320 116Z" fill="#c26a3a" opacity="0.4" /><path d="M176 150Q172 200 197 234H303Q328 200 324 150Z" fill="#fdfaf0" opacity="0.72" />{Array.from({ length: Math.round(k * 16) }, (_, i) => <circle key={i} cx={196 + ((i * 0.618) % 1) * 108} cy={150 - (i % 3) * 7 + Math.sin(t * 4 + i) * 2} r={9} fill="#ffd95a" />)}<path d="M180 116Q160 180 194 238H306Q340 180 320 116" fill="none" stroke="#a5532a" strokeWidth="6" />
        <path d={`M250 70Q300 ${70 + spin * 8} ${366 + spin * 22} 84M250 78Q306 ${90 - spin * 8} ${366 - spin * 22} 110`} stroke="#f1d3a4" strokeWidth="5" fill="none" /><rect x={362 + spin * 22} y={74} width={14} height={20} rx={5} fill="#8a5a33" /><rect x={362 - spin * 22} y={100} width={14} height={20} rx={5} fill="#8a5a33" />
        <Grip x={370 + spin * 22} y={84} a={-8} s={0.85} len={150} /><Grip x={370 - spin * 22} y={111} a={12} s={0.85} len={150} />
        <Pill x={404} y={30} w={90}>{`${n} of ${PULLS}`}</Pill>{n < PULLS && turn >= n * 200 - 60 && <Hot x={370} y={98} r={42} label="Pull the rope" onTap={() => { sfx('splash'); setN(n + 1); if (n === PULLS - 1) { cheer(); setTimeout(onButter, 1500) } }} />}</Yard>
    </Stage>
  )
}
const pins = <g stroke="#64748b" strokeWidth="4" strokeLinecap="round"><path d="M-22 -8L-6 4M2 -12L14 2M-10 12L10 14M16 -14L26 -4" /></g>
const WAY: Record<string, { name: string; art: ReactNode }> = {
  magnet: { name: 'Magnet', art: <Magnet x={0} y={0} w={56} h={22} letters={false} /> },
  hand: { name: 'By hand', art: <g><path d="M-14 -6V-22M-5 -8V-28M4 -8V-27M13 -6V-20M-18 4L-27 -6" stroke="#c68642" strokeWidth="8" strokeLinecap="round" /><rect x={-19} y={-10} width={36} height={32} rx={10} fill="#c68642" /></g> },
  sieve: { name: 'Sieve', art: <g><ellipse rx={26} ry={20} fill="#fff" stroke="#8a5a33" strokeWidth="6" /><path d="M-10 -16V16M0 -18V18M10 -16V16M-22 -6H22M-22 6H22" stroke="#64748b" strokeWidth="1.8" /></g> },
  sun: { name: 'Sun', art: <g><circle r={14} fill="#ffc02e" />{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d="M0 -19v-7" stroke="#ffc02e" strokeWidth="5" strokeLinecap="round" transform={`rotate(${i * 45})`} />)}</g> },
  wind: { name: 'Wind', art: <path d="M-28 -8H10Q20 -8 18 -18Q14 -26 6 -20M-28 4H22Q30 6 26 14Q20 20 14 14M-28 16H2" stroke="#38a3e8" strokeWidth="5" fill="none" strokeLinecap="round" /> },
}
const ROUNDS: { todo: string; right: string; wrong: string; name: string; use: string[]; art: ReactNode }[] = [
  { todo: 'Iron pins fell into the sugar. What takes them out?', right: 'magnet', wrong: 'What is special about iron? Think of the flying train!', name: 'sugar + iron pins', use: ['wind', 'magnet', 'sun'], art: <g><path d="M-60 26Q0 -46 60 26Z" fill="#fff" />{pins}</g> },
  { todo: 'Five little stones are in the rice. What is easiest?', right: 'hand', wrong: 'There are only five, and you can see them.', name: 'rice + 5 stones', use: ['sun', 'magnet', 'hand'], art: <g><path d="M-60 26Q0 -46 60 26Z" fill="#fffbea" />{[-30, -10, 8, 26, 0].map((x, i) => <circle key={x} cx={x} cy={i % 2 ? 6 : 16} r={5} fill="#7d8896" />)}</g> },
  { todo: 'Peanuts and their light skins are mixed. What helps?', right: 'wind', wrong: 'The skins are very light, the peanuts are heavy.', name: 'peanuts + skins', use: ['magnet', 'wind', 'sun'], art: <g>{[-40, -16, 8, 32].map((x) => <g key={x}><ellipse cx={x} cy={14} rx={11} ry={7} fill="#e8b77a" /><Husk x={x + 6} y={-6} a={x} s={1.5} /></g>)}</g> },
  { todo: 'Sugar is dissolved in water. How do you get the sugar back?', right: 'sun', wrong: 'It is dissolved, like the salt. Take the water away!', name: 'sugar water', use: ['sieve', 'hand', 'sun'], art: <Jar x={0} y={34} w={70} h={74} clear={1} /> },
]
export default function Butter({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(false)
  const r = useRounds(ROUNDS, () => finish(1), 1500)
  const q = ROUNDS[r.n]
  return (
    <>
      <RotiStrip at={4} />
      <Coach step={step} steps={2} todo={step === 0 ? (clip ? 'Where does the butter come from? Watch!' : 'Butter for the roti! Pull the rope to stir the curd.') : q.todo} hint={step === 0 ? 'Tap the dashed circle again and again.' : q.wrong} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && !clip && <Churn onButter={() => setClip(true)} />}
        {step === 0 && clip && <ChurnClip onEnd={() => finish(0)} />}
        {step === 1 && (
          <>
            <Stage w={460} h={200} label={q.todo}><Yard floor={150}><ellipse cx={230} cy={154} rx={110} ry={16} fill="url(#i2-steel)" /><g transform="translate(230 112) scale(1.3)">{q.art}</g>{r.ok && <g transform="translate(372 70) scale(1.3)">{WAY[q.right].art}</g>}<Txt x={230} y={190} size={18}>{q.name}</Txt></Yard></Stage>
            {!done && <Cards {...r.cards(q.use.map((id) => ({ id, ...WAY[id], on: r.ok && id === q.right })))} />}
          </>
        )}
      </Coach>
    </>
  )
}
