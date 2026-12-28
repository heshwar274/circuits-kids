import { useState } from 'react'
import { Paint } from '../art/Nature'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import Hot from '../game/Hot'
import { beep, cheer, thud } from '../game/sounds'
import { Cards } from '../game/ui'
import { useRounds } from '../game/useRounds'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { ScaleClip } from './clips'
import { Digital, NightStrip } from './parts'
import { MEETS } from './meet'

// 📈 Level 5, one idea: measure again and again, and draw it: the chart shows where the fever goes. Then the same fever in Fahrenheit.

const RESULTS: Result[] = [
  { rule: 'The line goes up!', saw: 'You drew 38, 39 and 40. The line went up all the time.', means: 'One number says how hot. Many numbers say if it gets better or worse. Doctor Sara must come!' },
  { rule: '37 °C = 98.6 °F', saw: 'You found out who has fever, on a Fahrenheit thermometer.', means: 'Celsius and Fahrenheit are two scales for the same thing. Always say which one you use.' },
]
const TIMES = ['9 pm', '10 pm', '11 pm']
const FEVER = [38, 39, 40]
const ROWS = [41, 40, 39, 38, 37]
const chartX = (i: number) => 130 + i * 126
const chartY = (v: number) => 50 + (41 - v) * 45
function Paper() {
  return <g><Paint /><rect width={460} height={290} rx={12} fill="#fff" /><rect x={62} y={chartY(37) - 4} width={386} height={8} fill="#86efac" />{ROWS.map((v) => <g key={v}><path d={`M62 ${chartY(v)}H448`} stroke={'#b6c6d6'} strokeWidth="2" /><Txt x={54} y={chartY(v) + 6} size={16} anchor="end">{v}</Txt></g>)}{TIMES.map((h, i) => <g key={h}><path d={`M${chartX(i)} 40V240`} stroke="#e2e8f0" strokeWidth="2" /><Txt x={chartX(i)} y={264} size={17}>{h}</Txt></g>)}<Txt x={34} y={28} size={16}>°C</Txt></g>
}
function Draw({ onAll }: { onAll: () => void }) {
  const [n, setN] = useState(0)
  const { miss } = useScore()
  const tap = (v: number) => {
    if (v !== FEVER[n]) {
      thud()
      return miss('Look at the thermometer. Find this number on the left side, then go to the right.')
    }
    beep()
    setN(n + 1)
    if (n < 2) return
    cheer()
    setTimeout(onAll, 1400)
  }
  return (
    <Stage w={460} h={330} label={`The fever chart with ${n} points. ${n < 3 ? `At ${TIMES[n]} the thermometer shows ${FEVER[n]}` : 'The line goes up'}`}>
      <g transform="translate(0 42)"><Paper />
        <path d={FEVER.slice(0, n).map((v, i) => `${i ? 'L' : 'M'}${chartX(i)} ${chartY(v)}`).join('')} stroke="#e11d48" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />{FEVER.slice(0, n).map((v, i) => <circle key={v} cx={chartX(i)} cy={chartY(v)} r={8} fill="#e11d48" />)}
        {n < 3 && ROWS.slice(1).map((v) => <Hot key={v} x={chartX(n)} y={chartY(v)} r={21} label={`${v} at ${TIMES[n]}`} onTap={() => tap(v)} />)}
      </g>
      {n < 3 && <g><Digital x={150} y={22} s={1.25} shows={FEVER[n].toFixed(1)} beep /><Txt x={104} y={29} size={20}>{TIMES[n]}</Txt></g>}
    </Stage>
  )
}
const ROUNDS = [
  { todo: 'Aunt Rani has 98.6 °F. Does she have fever?', right: 'no', wrong: '98.6 degrees Fahrenheit is the same as 37 degrees Celsius. That is healthy.', f: '98.6 °F', c: '37 °C' },
  { todo: 'Uncle Joy has 102.2 °F. Does he have fever?', right: 'yes', wrong: '102.2 is much more than 98.6. So he is hotter than a healthy body.', f: '102.2 °F', c: '39 °C' },
  { todo: 'And Arif has 37 °C. Does he have fever?', right: 'no', wrong: 'Look at the letter: C means Celsius. 37 degrees Celsius is healthy.', f: '37 °C', c: '98.6 °F' },
]
export default function Chart({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(true)
  const r = useRounds(ROUNDS, () => finish(1), 1500)
  const q = ROUNDS[r.n]
  return (
    <>
      <NightStrip at={4} />
      <Coach meet={{ 0: MEETS.chart }} step={step} steps={2} todo={step === 0 ? 'Measure Mini every hour! Tap the right place on the chart.' : clip ? 'The next clinic uses another scale. Watch!' : q.todo} hint={step === 0 ? 'Read the number on the thermometer and find it on the left side.' : q.wrong} patience={40} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && <Draw onAll={() => finish(0)} />}
        {step === 1 && clip && <ScaleClip onEnd={() => setClip(false)} />}
        {step === 1 && !clip && (
          <>
            <Stage w={460} h={170} label={q.todo}><Paint /><rect width={460} height={170} fill="url(#i2-wall)" /><Digital x={82} y={64} s={2.1} shows={q.f.split(' ')[0]} /><Txt x={230} y={136} size={24} fill={r.ok ? '#15803d' : '#334155'}>{r.ok ? `${q.f} = ${q.c}` : q.f}</Txt></Stage>
            {!done && <Cards cols={2} {...r.cards([{ id: 'yes', name: 'Yes, fever', on: r.ok && q.right === 'yes', art: <g><circle r={24} fill="#ff8a7a" /><circle cx={-8} cy={-3} r={3} fill="#7a1f2e" /><circle cx={8} cy={-3} r={3} fill="#7a1f2e" /><path d="M-9 12q9 -8 18 0" stroke="#7a1f2e" strokeWidth="3.4" fill="none" strokeLinecap="round" /></g> }, { id: 'no', name: 'No, healthy', on: r.ok && q.right === 'no', art: <g><circle r={24} fill="#86e3a0" /><circle cx={-8} cy={-3} r={3} fill="#14532d" /><circle cx={8} cy={-3} r={3} fill="#14532d" /><path d="M-9 6q9 10 18 0" stroke="#14532d" strokeWidth="3.4" fill="none" strokeLinecap="round" /></g> }])} />}
          </>
        )}
      </Coach>
    </>
  )
}
