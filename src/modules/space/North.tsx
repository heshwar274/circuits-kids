import { useState } from 'react'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix } from '../game/ease'
import Hot from '../game/Hot'
import { sfx } from '../game/sfx'
import { cheer, click, thud } from '../game/sounds'
import { Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { SEVEN, UP } from './cast'
import { PointerClip } from './clips'
import { Pointing, Roof, Sky, SkyStrip, Star, Town } from './parts'

// 🧭 Level 2, one idea: star patterns show the way. Join the seven stars of Saptarishi, then follow the two pointers to the Pole star.

const RESULTS: Result[] = [
  { rule: 'Saptarishi: seven stars like a big spoon', saw: 'You joined the seven stars, three for the handle and four for the bowl.', means: 'A group of stars that makes a pattern is called a constellation. Saptarishi is also called the Big Dipper.' },
  { rule: 'The pointers show the Pole star', saw: 'You went on from the two pointer stars and found the Pole star, Dhruv tara.', means: 'It is always over the north. Sailors found their way with it.' },
]
function Join({ onJoined }: { onJoined: () => void }) {
  const [n, setN] = useState(0)
  const t = useClock()
  return (
    <Stage w={460} h={256} label={`${n} of 7 stars are joined`}>
      <Sky t={t} dark={0.45}><Town y={236} lit={false} />{n === 7 && <path d="M100 98Q60 70 190 104L210 152Q236 172 270 160L280 106L190 104Z" fill="#7cc7f0" opacity="0.2" transform="translate(66 14)" />}<g transform="translate(66 14)"><path d={SEVEN.slice(0, n).map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('') + (n > 6 ? `L${SEVEN[3][0]} ${SEVEN[3][1]}` : '')} stroke="#7cc7f0" strokeWidth="4" fill="none" strokeLinejoin="round" />{SEVEN.map(([x, y], i) => <g key={x}><Star x={x} y={y} r={6} t={t} c={i < n ? '#ffe27a' : '#fff'} />{i === n && <Hot x={x} y={y} r={24} label={`Star ${i + 1}`} onTap={() => { sfx('glow'); setN(i + 1); if (i === 6) { cheer(); setTimeout(onJoined, 1600) } }} />}</g>)}</g><Pill x={60} y={30} w={84}>{`${n} of 7`}</Pill>{n === 7 && <Pill x={350} y={30} w={128} fill="#ffd23f">Saptarishi!</Pill>}</Sky>
    </Stage>
  )
}
// the pointers are the last two of the seven; the picture is turned so that there is place above them
const LOOK = [{ x: 333, y: 61, name: 'Star at the top right', wrong: '' }, { x: 66, y: 190, name: 'Bright star on the left', wrong: 'This one is brighter, but the two pointers do not show there. The Pole star is not the brightest star!' }, { x: 404, y: 178, name: 'Star at the right', wrong: 'Lay a line through the two yellow rings and go on. It does not come here.' }]
function Find({ onFound }: { onFound: () => void }) {
  const [s, setS] = useState(0)
  const { miss } = useScore()
  const t = useClock((dt) => {
    if (!s) return
    if (s < 2.6 && s + dt >= 2.6) { cheer(); setTimeout(onFound, 900) }
    setS(s + dt)
  })
  const k = ease(s, 0.1, 1.6)
  return (
    <Stage w={460} h={262} label="Saptarishi with two pointer stars, and three stars around it">
      <Sky t={t} dark={0.4}><Roof y={250} /><Pointing t={t} />{[UP.far, UP.near].map(([x, y]) => <circle key={y} cx={x} cy={y} r={13} fill="none" stroke="#ffd23f" strokeWidth="4" />)}{s > 0 && <path d={`M204 180L${mix(204, 333, k)} ${mix(180, 61, k)}`} stroke="#ffd23f" strokeWidth="4" strokeDasharray="8 6" />}
        {LOOK.map((q, i) => <g key={q.name}><Star x={q.x} y={q.y} r={i === 1 ? 9 : 6.4} t={t} c={i === 0 && k > 0.95 ? '#ffe27a' : '#fff'} />{!s && <Hot x={q.x} y={q.y} r={28} label={q.name} onTap={() => { if (q.wrong) { thud(); return miss(q.wrong) } click(); setS(0.01) }} />}</g>)}{s > 1.6 && <Pill x={333} y={106} w={166} fill="#ffd23f">Pole star: north</Pill>}</Sky>
    </Stage>
  )
}
export default function North({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(true)
  return (
    <>
      <SkyStrip at={1} />
      <Coach step={step} steps={2} todo={step === 0 ? 'Nani shows you seven stars. Join them one after the other!' : clip ? 'These stars show you the north. Watch how!' : 'Now you! Go on from the two pointer stars. Which one is the Pole star?'} hint={step === 0 ? 'Tap the star with the dashed circle.' : 'Make a line through the two yellow rings.'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && <Join onJoined={() => finish(0)} />}
        {step === 1 && clip && <PointerClip onEnd={() => setClip(false)} />}
        {step === 1 && !clip && <Find onFound={() => finish(1)} />}
      </Coach>
    </>
  )
}
