import { useState } from 'react'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { rnd } from '../game/ease'
import Hot from '../game/Hot'
import { cheer, thud } from '../game/sounds'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { PLANETS } from './cast'
import { CometClip } from './clips'
import { Comet, Planet, Sky, SkyStrip, SunBall } from './parts'
import { MEETS } from './meet'

// 🪐 Level 5, one idea: eight planets go around the Sun. Find planets by what is special about them; then rocks and comets.

const RESULTS: Result[] = [
  { rule: 'Eight planets go around the Sun', saw: 'You found five planets: ours, the red one, the biggest, the one with rings and the one nearest to the Sun.', means: 'From the Sun: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune. The first four are rocky, the other four are giants.' },
  { rule: 'The tail points away from the Sun', saw: 'You found the belt of rocks and the right tail of the comet.', means: 'Between Mars and Jupiter many rocks go around the Sun: the asteroid belt. Comets are balls of ice and dust.' },
]
const FIND = [
  { todo: 'We live here: it is the 3rd planet from the Sun. Tap it!', i: 2, wrong: 'Count from the Sun: one, two, three.' },
  { todo: 'Rovers drive on it, and it is red. Which planet?', i: 3, wrong: 'It is the next one after the Earth.' },
  { todo: 'The biggest planet: 11 Earths fit side by side!', i: 4, wrong: 'Look for the largest ball. It has stripes.' },
  { todo: 'This one has big rings of ice and rock.', i: 5, wrong: 'Look for the planet with a ring around it.' },
  { todo: 'One year has only 88 days here, because it is so near the Sun.', i: 0, wrong: 'Which one is nearest to the Sun?' },
]
const X = [92, 128, 168, 208, 262, 328, 384, 430]
function Row({ n, onHit }: { n: number; onHit: () => void }) {
  const [ok, setOk] = useState(false)
  const { miss } = useScore()
  const t = useClock()
  const q = FIND[n]
  const tap = (i: number) => {
    if (ok) return
    if (i !== q.i) { thud(); return miss(`This is ${PLANETS[i].name}. ${q.wrong}`) }
    cheer()
    setOk(true)
    setTimeout(() => { setOk(false); onHit() }, 1300)
  }
  return (
    <Stage w={460} h={210} label="The Sun and its eight planets in a row">
      <Sky t={t} dark={0.4} h={210}><SunBall x={-10} y={100} r={70} t={t} />{PLANETS.map((p, i) => <g key={p.name}><Planet i={i} x={X[i]} y={100 + Math.sin(t * 1.4 + i) * 2} s={i > 3 ? 1.5 : 1.7} c={p.c} r={p.r} />{(ok && i === q.i) || FIND.slice(0, n).some((f) => f.i === i) ? <Txt x={X[i]} y={i % 2 ? 160 : 58} size={15} fill="#fff">{p.name}</Txt> : null}{!ok && <Hot x={X[i]} y={100} r={i > 3 && i < 6 ? 27 : 20} label={`Planet ${i + 1}`} onTap={() => tap(i)} />}</g>)}</Sky>
    </Stage>
  )
}
const TAILS = [{ a: 180, x: 214, y: 150, name: 'Tail to the Sun', wrong: 'The Sun blows the gas and dust away. The tail cannot point to it.' }, { a: 0, x: 398, y: 150, name: 'Tail away from the Sun', wrong: '' }, { a: 90, x: 306, y: 214, name: 'Tail down', wrong: 'In space there is no down! Where does the Sun blow it?' }]
function Rocks({ onAll }: { onAll: () => void }) {
  const [part, setPart] = useState<'belt' | 'tail' | 'won'>('belt')
  const { miss } = useScore()
  const t = useClock()
  if (part === 'belt') return (
    <Stage w={460} h={280} label="The planets go around the Sun. Between Mars and Jupiter are many rocks">
      <Sky t={t} dark={0.3} h={280}><g transform="translate(230 140)">{PLANETS.slice(0, 5).map((p) => <circle key={p.name} r={p.far * 0.92} fill="none" stroke="#5b6b9a" strokeWidth="1.6" />)}<SunBall x={0} y={0} r={17} t={t} />{Array.from({ length: 70 }, (_, i) => { const a = rnd(i) * 6.28 + t * 0.08; const d = 104 + rnd(i, 2) * 10; return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={1.6 + rnd(i, 3) * 1.6} fill="#b8a48c" /> })}{PLANETS.slice(0, 5).map((p, i) => { const a = i * 2.1 + t * (0.9 / Math.sqrt(p.year + 0.3)); return <g key={p.name}><Planet i={i} x={Math.cos(a) * p.far * 0.92} y={Math.sin(a) * p.far * 0.92} s={0.9} c={p.c} r={p.r} /></g> })}</g>
        <Hot x={336} y={140} r={24} label="The belt of rocks" onTap={() => { cheer(); setPart('tail') }} /><Hot x={230} y={92} r={22} label="Between Venus and the Sun" onTap={() => { thud(); miss('Here are only planets. Look farther out, for many small dots in a ring.') }} /></Sky>
    </Stage>
  )
  return (
    <Stage w={460} h={280} label="The Sun and a comet. Three tails to choose from">
      <Sky t={t} dark={0.4} h={280}><SunBall x={50} y={150} r={42} t={t} />{part === 'won' ? <Comet x={306} y={150} a={0} s={1.1} /> : <><Comet x={306} y={150} a={0} s={1.3} tail={0} />{TAILS.map((q) => <g key={q.name}><g opacity="0.4"><Comet x={306 + Math.cos((q.a * Math.PI) / 180) * 14} y={150 + Math.sin((q.a * Math.PI) / 180) * 14} a={q.a} s={0.9} /></g><Hot x={q.x} y={q.y} r={32} label={q.name} onTap={() => { if (q.wrong) { thud(); return miss(q.wrong) } cheer(); setPart('won'); setTimeout(onAll, 1300) }} /></g>)}</>}</Sky>
    </Stage>
  )
}
export default function Family({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [n, setN] = useState(0)
  const [clip, setClip] = useState(true)
  return (
    <>
      <SkyStrip at={4} />
      <Coach meet={{ 0: MEETS.planets }} step={step} steps={2} todo={step === 0 ? FIND[Math.min(n, 4)].todo : clip ? 'Not only planets go around the Sun. Watch!' : 'Tap the ring of rocks. Then tap the right tail of the comet!'} hint={step === 0 ? FIND[Math.min(n, 4)].wrong : 'The rocks are between Mars and Jupiter. The Sun blows the tail away.'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && <Row n={Math.min(n, 4)} onHit={() => { if (n === 4) finish(0); else setN(n + 1) }} />}
        {step === 1 && clip && <CometClip onEnd={() => setClip(false)} />}
        {step === 1 && !clip && <Rocks onAll={() => finish(1)} />}
      </Coach>
    </>
  )
}
