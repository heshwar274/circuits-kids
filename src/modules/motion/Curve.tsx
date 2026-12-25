import { useState } from 'react'
import { Paint } from '../art/Nature'
import { MoonGround } from '../art/Space'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix } from '../game/ease'
import Hot from '../game/Hot'
import { beep, cheer, click, thud } from '../game/sounds'
import { Go } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { MoonStrip } from './parts'

// 🧵 Level 3, one idea: a thread follows a curve; pulled straight, a scale can measure it. The cable goes round the holes of the
// Moon, peg by peg. Then: which of two paths is longer?

type Pt = readonly [number, number]
const RESULTS: Result[] = [
  { rule: 'Thread first, then ruler', saw: 'You laid a thread along the bent path. Then you pulled it straight: 14 metres.', means: 'A ruler is straight, so it cannot follow a curve. A thread can!' },
  { rule: 'Straight threads are easy to compare', saw: 'The path with many bends was longer, though it looked short.', means: 'Pull both threads straight and compare them. Do not trust your eyes.' },
]
const length = (p: readonly Pt[]) => p.slice(1).reduce((a, [x, y], i) => a + Math.hypot(x - p[i][0], y - p[i][1]), 0)
// the thread between bent (k = 0) and straight (k = 1) along the line y
const thread = (p: readonly Pt[], k: number, x0: number, y0: number, scale = 1) => { let run = 0; return p.map(([x, y], i) => { if (i) run += Math.hypot(x - p[i - 1][0], y - p[i - 1][1]); return `${i ? 'L' : 'M'}${mix(x, x0 + run * scale, k)} ${mix(y, y0, k)}` }).join('') }

const PEGS: Pt[] = [[52, 92], [112, 58], [176, 92], [216, 146], [284, 150], [330, 96], [404, 76]]
function Cable({ onDone }: { onDone: () => void }) {
  const [at, setAt] = useState(1) // pegs with thread
  const [pull, setPull] = useState(0)
  useClock((dt) => {
    if (!pull) return
    if (pull < 2.6 && pull + dt >= 2.6) onDone()
    setPull(pull + dt)
  })
  const k = ease(pull, 0, 1.4)
  const all = at === PEGS.length
  const scale = 392 / length(PEGS)
  return (
    <>
      <Stage w={460} h={270} label={`The thread goes over ${at} of ${PEGS.length} pegs`}>
        <Paint /><rect width={460} height={270} fill="#c3cad5" />{[[168, 140, 34], [262, 92, 40], [92, 118, 24], [372, 140, 26]].map(([x, y, r]) => <g key={x}><ellipse cx={x} cy={y} rx={r} ry={r * 0.62} fill="#8893a4" /><ellipse cx={x} cy={y + 3} rx={r * 0.8} ry={r * 0.44} fill="#6f7c91" /></g>)}
        <g transform="translate(34 92)"><circle r={24} fill="url(#i2-yellow)" /><circle r={10} fill="url(#i2-glass)" /></g><g transform="translate(424 72)"><rect x={-24} y={-20} width={48} height={36} rx={3} fill="#1f4e9e" /><path d="M-8 -20V16M8 -20V16M-24 -2H24" stroke="#9ec5ff" strokeWidth="1.6" /></g>
        <path d={PEGS.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('')} stroke="#fff" strokeWidth="3" strokeDasharray="4 8" fill="none" strokeLinecap="round" />
        <g opacity={pull ? 1 : 0.4}><rect x={22} y={206} width={416} height={40} fill="url(#i2-yellow)" />{Array.from({ length: 15 }, (_, i) => <g key={i}><path d={`M${34 + i * 28} 206v10`} stroke="#3b2c05" strokeWidth="2" />{i % 2 === 0 && <Txt x={34 + i * 28} y={236} size={16} fill="#3b2c05">{i}</Txt>}</g>)}</g>
        <path d={thread(PEGS.slice(0, at), k, 34, 198, scale)} stroke="#e11d48" strokeWidth="5.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {PEGS.slice(1).map(([x, y], i) => <g key={x} opacity={1 - k}><circle cx={x} cy={y} r={7} fill={at > i + 1 ? '#e11d48' : '#fff'} stroke="#334155" strokeWidth="2.4" />{at === i + 1 && <Hot x={x} y={y} r={26} label={`Lay the thread to peg ${i + 1}`} onTap={() => { click(); setAt(at + 1); if (at + 1 === PEGS.length) beep() }} />}</g>)}
        {k > 0.98 && <g><rect x={300} y={158} width={130} height={34} rx={17} fill="#16a34a" /><Txt x={365} y={182} size={20} fill="#fff">14 metres</Txt></g>}
      </Stage>
      {all && !pull && <Go onClick={() => { setPull(0.01); setTimeout(cheer, 1400) }}>↔️ Pull the thread straight</Go>}
    </>
  )
}
const WAVE: Pt[] = Array.from({ length: 41 }, (_, i) => [40 + i * 6.2, 74 + Math.sin(i * 0.95) * 24] as const)
const BOW: Pt[] = Array.from({ length: 41 }, (_, i) => [40 + i * 7.4, 176 - Math.sin((i / 40) * Math.PI) * 26] as const)
function Longer({ onDone }: { onDone: () => void }) {
  const [s, setS] = useState(0)
  const { miss } = useScore()
  useClock((dt) => {
    if (!s) return
    if (s < 4.5 && s + dt >= 4.5) onDone()
    setS(s + dt)
  })
  const k = ease(s, 0, 1.6)
  const scale = 400 / length(WAVE)
  const tap = (wave: boolean) => {
    if (s) return
    setS(0.01)
    if (wave) return cheer()
    thud()
    miss('It looked longer. But the path with many bends has more thread in it.')
  }
  return (
    <Stage w={460} h={250} label="Two paths on the Moon: a red one with many bends and a blue one that is nearly straight">
      <Paint /><MoonGround y={10} /><rect width={460} height={250} fill="#c3cad5" opacity="0.72" />
      {([[WAVE, '#e11d48', 74, 'Red', true], [BOW, '#1d4ed8', 176, 'Blue', false]] as const).map(([p, c, y, name, wave]) => (
        <g key={name}>
          <path d={thread(p, k, 30, y, scale)} stroke="#fff" strokeWidth="13" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d={thread(p, k, 30, y, scale)} stroke={c} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x={344} y={y - 52} width={104} height={32} rx={16} fill={c} /><Txt x={396} y={y - 30} size={18} fill="#fff">{s > 1.7 ? `${Math.round((length(p) * scale) / 28)} m` : name}</Txt>
          {!s && <Hot x={180} y={y - (wave ? 0 : 14)} r={46} label={`The ${name.toLowerCase()} path is longer`} onTap={() => tap(wave)} />}
        </g>
      ))}
    </Stage>
  )
}
export default function Curve({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  return (
    <>
      <MoonStrip at={2} />
      <Coach step={step} steps={2} todo={step === 0 ? 'A cable must go round the holes. How long is it? Lay a thread from peg to peg.' : 'Which path is longer? Tap it. Then both threads are pulled straight.'} hint={step === 0 ? 'Tap the next peg. At the end pull the thread straight.' : 'Bends need a lot of thread.'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 ? <Cable onDone={() => finish(0)} /> : <Longer onDone={() => finish(1)} />}
      </Coach>
    </>
  )
}
