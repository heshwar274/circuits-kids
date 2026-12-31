import { useState } from 'react'
import type { ReactNode } from 'react'
import { EarthBall, MoonBall } from '../art/Space'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix } from '../game/ease'
import { sfx } from '../game/sfx'
import { beep, cheer } from '../game/sounds'
import { Cards, Go, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useRounds } from '../game/useRounds'
import { useSteps } from '../game/useSteps'
import { Stage } from '../kit'
import type { LevelProps } from '../types'
import { FarClip } from './clips'
import { Lamp, Sky, SkyStrip, Star, SunBall } from './parts'

// ☀️ Level 4, one idea: the Sun is a star that is near. Carry a lamp away until it is a dot; then: how long does light travel?

const RESULTS: Result[] = [
  { rule: 'Far away, everything looks tiny', saw: 'The same lamp was big from near, and a small dot from far.', means: 'So the Sun is a star too! The other stars look small only because they are so very far away.' },
  { rule: 'Light needs time: 1 second, 8 minutes, 4 years', saw: 'From the Moon light needs 1 second, from the Sun 8 minutes, and from the next star 4 years.', means: 'The way that light goes in one year is called a light-year. The next star is about 4 light-years away.' },
]
const FAR = [1, 5, 20, 100, 500]
function Walk({ onDot }: { onDot: () => void }) {
  const [n, setN] = useState(0)
  const [k, setK] = useState(0)
  const t = useClock((dt) => { if (k < n) setK(Math.min(n, k + dt * 1.4)) })
  const s = Math.pow(0.42, k)
  return (
    <>
      <Stage w={460} h={250} label={`The lamp is ${FAR[n]} metres away`}>
        <Sky t={t} dark={0.35} h={250}><path d="M0 176H460V250H0Z" fill="#1f2a4d" /><path d="M150 250L224 176H236L310 250Z" fill="#33416e" /><g transform={`translate(230 ${mix(244, 178, ease(k, 0, 4))}) scale(${2.4 * s})`}><Lamp x={0} y={0} on /></g>{k > 3.7 && <Star x={230} y={164} r={3} c="#ffe27a" t={t} />}<Pill x={90} y={34} w={136} fill="#ffd23f">{FAR[n] === 1 ? '1 metre' : `${FAR[n]} metres`}</Pill></Sky>
      </Stage>
      {n < 4 && <Go disabled={k < n} onClick={() => { sfx('steps'); setN(n + 1); if (n === 3) { setTimeout(cheer, 900); setTimeout(onDot, 2200) } }}>🚶 Go farther away</Go>}
    </>
  )
}
const CLOCK = (k: number) => <g><circle r={24} fill="#fff" stroke="#334155" strokeWidth="5" /><path d={['M0 0V-15', 'M0 0V-15M0 0L12 8', 'M-12 -10H12M-12 0H12M-12 10H12'][k]} stroke="#334155" strokeWidth="5" fill="none" strokeLinecap="round" /></g>
const TIMES = [{ id: 'sec', name: '1 second', art: CLOCK(0) }, { id: 'min', name: '8 minutes', art: CLOCK(1) }, { id: 'year', name: '4 years', art: CLOCK(2) }]
const ROUNDS: { todo: string; right: string; wrong: string; far: string; w: number; art: (t: number) => ReactNode }[] = [
  { todo: 'Light is very fast. How long does it take from the Moon to us?', right: 'sec', wrong: 'The Moon is the nearest of the three.', far: '1 second', w: 104, art: () => <MoonBall x={70} y={90} r={36} /> },
  { todo: 'The Sun is 400 times farther away than the Moon. How long does its light take to reach us?', right: 'min', wrong: '400 times one second: that is more than a second, but not years.', far: '8 minutes', w: 114, art: (t) => <SunBall x={66} y={90} r={42} t={t} /> },
  { todo: 'How long does light take from the next star to us?', right: 'year', wrong: 'It is so far that you see its light from the time when you were small!', far: '4 years', w: 96, art: (t) => <Star x={60} y={90} r={8} t={t} /> },
]
export default function Sun({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(false)
  const t = useClock()
  const r = useRounds(ROUNDS, () => finish(1), 1800)
  const q = ROUNDS[r.n]
  const f = (t * [1, 0.45, 0.16][r.n]) % 1
  return (
    <>
      <SkyStrip at={3} />
      <Coach step={step} steps={2} todo={step === 0 ? (clip ? 'Now fly away from the Sun!' : 'Is the Sun a star? But it is so big! First walk away from a lamp and look.') : q.todo} hint={step === 0 ? 'Tap the green button until the lamp is a dot.' : q.wrong} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && !clip && <Walk onDot={() => setClip(true)} />}
        {step === 0 && clip && <FarClip onEnd={() => { beep(); finish(0) }} />}
        {step === 1 && (
          <>
            <Stage w={460} h={190} label={q.todo}><Sky t={t} dark={0.4} h={190}>{q.art(t)}<path d="M120 90H350" stroke="#5b6b9a" strokeWidth="3" strokeDasharray="4 9" /><path d={`M${mix(116, 330, f)} 90h22`} stroke="#ffd23f" strokeWidth="8" strokeLinecap="round" /><EarthBall x={400} y={90} r={32} />{r.ok && <Pill x={236} y={136} w={q.w} fill="#ffd23f">{q.far}</Pill>}</Sky></Stage>
            {!done && <Cards {...r.cards(TIMES.map((x) => ({ ...x, on: r.ok && x.id === q.right })))} />}
          </>
        )}
      </Coach>
    </>
  )
}
