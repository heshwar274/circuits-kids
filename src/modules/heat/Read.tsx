import { Grip } from '../game/RealParts'
import { useState } from 'react'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix } from '../game/ease'
import { sfx } from '../game/sfx'
import { beep } from '../game/sounds'
import { Cards, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useRounds } from '../game/useRounds'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import type { LevelProps } from '../types'
import { ClimbClip } from './clips'
import { Bowl, Clinic, Glass, NightStrip } from './parts'
import { MEETS } from './meet'

// 🌡️ Level 2, one idea: warm = up, cold = down, and how to read the small marks. Bring the bulb into ice and into warm water; then read
// three patients: the whole number first, then the small marks.

const RESULTS: Result[] = [
  { rule: 'Warm: up! Cold: down!', saw: 'In ice water the red line went down. In warm water it went up.', means: 'Warm things need a little more room. So the liquid climbs in the thin tube.' },
  { rule: 'Big number + small marks', saw: 'You read 37, 38.5 and 39.2 degrees.', means: 'Each small mark is 0.1 degree. A healthy body has about 37 degrees Celsius. 38 or more is fever.' },
]
const ROUNDS = [
  { v: 37, todo: 'Arif is healthy. What does his thermometer show?', right: '37', wrong: 'The red line stops exactly at a big mark. Which number stands there?', choices: ['36', '37', '40'] },
  { v: 38.5, todo: 'An old man in bed 2. Where does the red line stop?', right: '38.5', wrong: 'It is past 38. Now count the small marks after 38.', choices: ['38.5', '39', '37.5'] },
  { v: 39.2, todo: 'And a baby in bed 3?', right: '39.2', wrong: 'It is a little past 39. Count the small marks after 39: one, two.', choices: ['38.2', '39.8', '39.2'] },
]
const DIPS = [{ id: 'ice', name: 'Ice water', c: '#5fb7ec', v: 2 }, { id: 'warm', name: 'Warm water', c: '#ffb38a', v: 45 }]
export default function Read({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(false)
  const [dip, setDip] = useState('')
  const [from, setFrom] = useState(25)
  const [s, setS] = useState(0)
  const [seen, setSeen] = useState<string[]>([])
  const d = DIPS.find((x) => x.id === dip)
  const t = useClock((dt) => {
    if (!dip) return
    if (s < 1.8 && s + dt >= 1.8) {
      beep()
      const all = seen.includes(dip) ? seen : [...seen, dip]
      setSeen(all)
    }
    if (s < 2.8 && s + dt >= 2.8 && seen.length === 2) setClip(true)
    setS(s + dt)
  })
  const r = useRounds(ROUNDS, () => finish(1), 1500)
  const q = ROUNDS[r.n]
  const at = d ? mix(from, d.v, ease(s, 0.3, 1.7)) : 25
  return (
    <>
      <NightStrip at={1} />
      <Coach meet={{ 1: MEETS.marks }} step={step} steps={2} todo={step === 0 ? (clip ? 'Why does the red line move? Watch!' : 'What does the red line do? Try the ice water and the warm water.') : q.todo} hint={step === 0 ? 'Tap both cards.' : q.wrong} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && !clip && (
          <>
            <Stage w={460} h={262} label={`The thermometer shows ${Math.round(at)} degrees`}>
              <Clinic floor={214}><Glass x={230} y={196} h={140} lo={0} hi={50} every={5} big={2} at={at} w={24} /><Grip x={230} y={50} a={-80} s={0.8} len={110} />{d ? <Bowl x={230} y={190} w={132} c={d.c} ice={d.id === 'ice'} steam={d.id === 'warm'} t={t} /> : null}{s > 1.8 && d && <Pill x={360} y={110} w={134} fill={d.id === 'ice' ? '#38a3e8' : '#ff9d2e'}>{d.id === 'ice' ? '⬇ goes down' : '⬆ goes up'}</Pill>}</Clinic>
            </Stage>
            <Cards cols={2} disabled={(!!dip && s < 1.8) || seen.length === 2} items={DIPS.map((x) => ({ id: x.id, name: x.name, on: seen.includes(x.id), art: <Bowl x={0} y={-10} w={58} c={x.c} ice={x.id === 'ice'} steam={x.id === 'warm'} /> }))} onPick={(id) => { sfx('drip'); setFrom(at); setDip(id); setS(0) }} />
          </>
        )}
        {step === 0 && clip && <ClimbClip onEnd={() => finish(0)} />}
        {step === 1 && (
          <>
            <Stage w={460} h={296} label={`A thermometer between ${Math.floor(q.v) - 1} and ${Math.floor(q.v) + 2}`}>
              <Clinic floor={250} bare><Glass x={210} y={268} h={204} lo={Math.floor(q.v) - (q.v % 1 ? 0 : 1)} hi={Math.floor(q.v) + (q.v % 1 ? 1 : 1)} every={0.1} at={q.v} w={34} wide={1.7} />{r.ok && <g><rect x={300} y={130} width={136} height={48} rx={24} fill="#16a34a" /><Txt x={368} y={163} size={26} fill="#fff">{`${q.right} °C`}</Txt></g>}</Clinic>
            </Stage>
            {!done && <Cards {...r.cards(q.choices.map((c) => ({ id: c, name: `${c} °C`, on: r.ok && c === q.right, art: <text textAnchor="middle" y={12} fontSize={30} fontWeight={800} fill="#be123c">{c}</text> })))} />}
          </>
        )}
      </Coach>
    </>
  )
}
