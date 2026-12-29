import { useState } from 'react'
import { Buddy } from '../art/Creatures'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix, rnd } from '../game/ease'
import Hot from '../game/Hot'
import { sfx } from '../game/sfx'
import { beep, cheer, thud } from '../game/sounds'
import { Cards, Go, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useRounds } from '../game/useRounds'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { KABIR } from './cast'
import { SpinClip } from './clips'
import { Sky, SkyStrip, Star, SunBall, Town } from './parts'
import { MEETS } from './meet'

// 🔄 Level 3, one idea: the sky seems to turn, because the Earth turns. A photo over the whole night shows circles around one star; which
// star stands still? Then east and west.

const RESULTS: Result[] = [
  { rule: 'All stars go around one star', saw: 'In one night the stars drew circles. Only the Pole star stayed in its place.', means: 'It is not the stars that move. The Earth turns, and you turn with it. The Pole star is just over the axis of the Earth.' },
  { rule: 'Up in the east, down in the west', saw: 'The Sun and the stars come up on the same side.', means: 'The Earth turns from west to east, once in 24 hours. So the sky seems to go from east to west.' },
]
const POLE = { x: 230, y: 92 }
const AROUND = Array.from({ length: 34 }, (_, i) => ({ r: 26 + rnd(i) * 200, a: rnd(i, 2) * 360, s: 1.6 + rnd(i, 3) * 2.2 }))
const TAP = [{ x: 230, y: 92, name: 'The star in the middle', wrong: '' }, { x: 108, y: 120, name: 'The star on the left', wrong: 'This star drew a long line. It moved!' }, { x: 350, y: 60, name: 'The star on the right', wrong: 'This star drew a long line too. Look for a point without a line.' }]
function Photo({ onFound }: { onFound: () => void }) {
  const [s, setS] = useState(0)
  const [found, setFound] = useState(false)
  const { miss } = useScore()
  const t = useClock((dt) => {
    if (!s || s >= 4) return
    if (s + dt >= 4) beep()
    setS(s + dt)
  })
  const turn = ease(s, 0.1, 3.9) * 100 // degrees in the night
  const arc = (r: number, a0: number, d: number) => { const p = (a: number) => `${POLE.x + Math.cos((a * Math.PI) / 180) * r} ${POLE.y + Math.sin((a * Math.PI) / 180) * r}`; return `M${p(a0)}A${r} ${r} 0 0 0 ${p(a0 - d)}` }
  const all = [...AROUND, ...TAP.slice(1).map((q) => ({ r: Math.hypot(q.x - POLE.x, q.y - POLE.y), a: (Math.atan2(q.y - POLE.y, q.x - POLE.x) * 180) / Math.PI + 100, s: 4 }))]
  return (
    <>
      <Stage w={460} h={256} label={s ? `A photo of the whole night: ${Math.round(8 + turn / 15)} o'clock` : 'The camera looks to the north'}>
        <Sky t={t} dark={0}><rect width={460} height={256} fill="#0a1230" />{all.map((q, i) => <g key={i}>{turn > 1 && <path d={arc(q.r, q.a, turn)} stroke={i % 5 ? '#9db4e6' : '#ffe2b0'} strokeWidth={i > 33 ? 3.4 : 2} fill="none" opacity="0.7" />}<circle cx={POLE.x + Math.cos(((q.a - turn) * Math.PI) / 180) * q.r} cy={POLE.y + Math.sin(((q.a - turn) * Math.PI) / 180) * q.r} r={q.s} fill="#fff" /></g>)}<Star x={POLE.x} y={POLE.y} r={5.4} t={t} c={found ? '#ffe27a' : '#fff'} /><Town y={226} lit={false} /><Pill x={80} y={30} w={122} fill="#ffd23f">{['8 pm', '10 pm', 'midnight', '2 am'][Math.min(3, Math.floor(turn / 30))]}</Pill>{found && <Pill x={230} y={136} w={106}>Pole star</Pill>}
          {s >= 4 && !found && TAP.map((q) => <Hot key={q.name} x={q.x} y={q.y} r={30} label={q.name} onTap={() => { if (q.wrong) { thud(); return miss(q.wrong) } cheer(); setFound(true); setTimeout(onFound, 1400) }} />)}</Sky>
      </Stage>
      {!s && <Go onClick={() => { sfx('camera'); setS(0.01) }}>📷 Take a photo, all night long</Go>}
    </>
  )
}
const SIDE = [{ id: 'east', name: 'East', art: <g><circle r={15} cy={4} fill="#ffc02e" /><rect x={-34} y={6} width={68} height={22} fill="#5fae62" /><path d="M0 -20v-10m-6 6l6 -6l6 6" stroke="#e11d48" strokeWidth="5" fill="none" strokeLinecap="round" /></g> }, { id: 'west', name: 'West', art: <g><circle r={15} cy={4} fill="#ff8a2a" /><rect x={-34} y={6} width={68} height={22} fill="#5b6b9a" /><path d="M0 -32v10m-6 -6l6 6l6 -6" stroke="#e11d48" strokeWidth="5" fill="none" strokeLinecap="round" /></g> }]
const ROUNDS = [
  { todo: 'It is morning. On which side does the Sun come up?', right: 'east', wrong: 'Think of your home: where is the Sun in the early morning?' },
  { todo: 'And the Sun goes down in the …?', right: 'west', wrong: 'It goes down on the other side.' },
  { todo: 'A new star comes up at 9 pm. On which side?', right: 'east', wrong: 'The Earth turns to the east. So everything new comes up there, the Sun and the stars.' },
]
export default function Turn({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(false)
  const t = useClock()
  const r = useRounds(ROUNDS, () => finish(1))
  const k = r.ok ? 1 : 0
  const night = r.n === 2
  const right = ROUNDS[r.n].right
  return (
    <>
      <SkyStrip at={2} />
      <Coach meet={{ 1: MEETS.sides }} step={step} steps={2} todo={step === 0 ? (clip ? 'So do the stars run around us? Watch!' : 'Do stars move? Take a photo of the whole night, then tap the star that stood still!') : ROUNDS[r.n].todo} hint={step === 0 ? 'Every star that moves draws a line.' : ROUNDS[r.n].wrong} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && !clip && <Photo onFound={() => setClip(true)} />}
        {step === 0 && clip && <SpinClip onEnd={() => finish(0)} />}
        {step === 1 && (
          <>
            <Stage w={460} h={210} label={ROUNDS[r.n].todo}><Sky t={t} dark={night ? 0.7 : 0} h={210}>{!night && <rect width={460} height={210} fill={r.n ? '#f7a65a' : '#9bd3f5'} />}{night ? <Star x={right === 'west' ? 60 : 400} y={mix(180, 110, k)} r={8} c="#ffe27a" t={t} /> : <SunBall x={right === 'west' ? 60 : 400} y={r.n ? mix(110, 176, k) : mix(190, 110, k)} r={22} t={t} />}<rect y={158} width={460} height={60} fill={night ? '#1f4a38' : '#5fae62'} /><Buddy p={KABIR} x={230} y={196} s={1.2} t={t} feel={r.ok ? 'happy' : 'think'} /><Txt x={50} y={196} size={20} fill="#fff">West</Txt><Txt x={412} y={196} size={20} fill="#fff">East</Txt></Sky></Stage>
            {!done && <Cards cols={2} {...r.cards([SIDE[1], SIDE[0]].map((x) => ({ ...x, on: r.ok && x.id === right })))} />}
          </>
        )}
      </Coach>
    </>
  )
}
