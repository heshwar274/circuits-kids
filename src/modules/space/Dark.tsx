import { useState } from 'react'
import { Buddy } from '../art/Creatures'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix } from '../game/ease'
import Hot from '../game/Hot'
import { sfx } from '../game/sfx'
import { cheer, click, thud } from '../game/sounds'
import { Cards, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { ANAYA } from './cast'
import { EyeClip } from './clips'
import { Lamp, Roof, Sky, SkyStrip, Town } from './parts'

// 🌃 Level 1, one idea: lamps hide the stars. Put out five lamps and count; then find out how to see still more.

const RESULTS: Result[] = [
  { rule: 'Lamps hide the stars', saw: 'With every lamp that went out you saw more stars. They were there all the time!', means: 'Too much light at night is called light pollution. The weak stars cannot be seen any more.' },
  { rule: 'Give your eyes time', saw: 'After 10 minutes in the dark you saw the most stars.', means: 'The hole in your eye, the pupil, opens wide in the dark. One look at a phone, and you must wait again.' },
]
const LAMPS = [44, 136, 230, 324, 416]
const COUNT = [3, 20, 80, 300, 900, 2000]
function Lamps({ onDark }: { onDark: () => void }) {
  const [off, setOff] = useState<number[]>([])
  const [d, setD] = useState(0)
  const t = useClock((dt) => { if (d < off.length / 5) setD(Math.min(off.length / 5, d + dt * 0.3)) })
  return (
    <Stage w={460} h={256} label={`${off.length} of 5 lamps are out. You can see about ${COUNT[off.length]} stars`}>
      <Sky t={t} dark={d} glow><Town y={190} lit={off.length < 5} /><rect y={228} width={460} height={40} fill="#141c38" />{LAMPS.map((x, i) => <g key={x}><Lamp x={x} y={236} on={!off.includes(i)} />{!off.includes(i) && <Hot x={x} y={180} r={34} label={`Put out lamp ${i + 1}`} onTap={() => { sfx('switch'); setOff([...off, i]); if (off.length === 4) { cheer(); setTimeout(onDark, 2000) } }} />}</g>)}<Pill x={230} y={32} w={136} fill="#ffd23f">{`${COUNT[off.length]} stars`}</Pill></Sky>
    </Stage>
  )
}
const WAYS = [{ id: 'quick', name: 'Look for 1 second', wrong: 'Only a few! Your eyes came from the light. They are not ready yet.' }, { id: 'phone', name: 'Take the phone torch', wrong: 'Oh no! The bright phone closes the hole in your eye again.' }, { id: 'wait', name: 'Wait 10 minutes', wrong: '' }]
function Eyes({ onRight }: { onRight: () => void }) {
  const [id, setId] = useState('')
  const [s, setS] = useState(0)
  const { miss } = useScore()
  const w = WAYS.find((x) => x.id === id)
  const t = useClock((dt) => {
    if (!w || s >= 3) return
    setS(s + dt)
    if (s + dt < 3) return
    if (!w.wrong) { cheer(); return setTimeout(onRight, 1000) }
    thud()
    miss(w.wrong)
  })
  const k = ease(s, 0.2, 2.8)
  const open = id === 'wait' ? mix(0.25, 1, k) : id === 'phone' ? mix(0.25, 0.06, k) : 0.25
  return (
    <>
      <Stage w={460} h={250} label={w ? w.name : 'Anaya looks at the sky, and you see her eye large'}>
        <Sky t={t} dark={open}><Roof /><Buddy p={ANAYA} x={110} y={244} s={1.3} t={t} feel={id === 'wait' && k > 0.9 ? 'wow' : 'think'} />{id === 'phone' && <g><path d="M142 178L250 130V220Z" fill="#fff" opacity="0.5" /><rect x={134} y={164} width={16} height={28} rx={3} fill="#e2e8f0" /></g>}
          <circle cx={340} cy={104} r={74} fill="#f4d2a8" /><path d="M276 106Q340 36 404 106Q340 170 276 106Z" fill="#fff" /><circle cx={340} cy={104} r={33} fill="#8a5a33" /><circle cx={340} cy={104} r={mix(7, 27, open)} fill="#0b0b12" /><circle cx={331} cy={94} r={5} fill="#fff" />{id === 'wait' && <Pill x={340} y={206} w={128} fill="#ffd23f">{`${Math.round(k * 10)} minutes`}</Pill>}</Sky>
      </Stage>
      <Cards ask={{ right: 'wait' }} disabled={!!w && (s < 3 || !w.wrong)} items={WAYS.map((x) => ({ id: x.id, name: x.name, on: id === x.id, art: x.id === 'phone' ? <g><rect x={-13} y={-26} width={26} height={48} rx={5} fill="#334155" /><circle cy={-14} r={6} fill="#fff3b0" /><path d="M-22 -22L-32 -28M22 -22L32 -28M0 -32v-6" stroke="#ffd23f" strokeWidth="4" strokeLinecap="round" /></g> : <g><circle r={24} fill="#fff" stroke="#334155" strokeWidth="5" />{x.id === 'wait' && <path d="M0 0V-24A24 24 0 0 1 20.8 12Z" fill="#8b5cf6" />}<path d={x.id === 'wait' ? 'M0 -15V0L12 7' : 'M0 0V-15'} stroke="#334155" strokeWidth="5" fill="none" strokeLinecap="round" /></g> }))} onPick={(x) => { click(); setId(x); setS(0) }} />
    </>
  )
}
export default function Dark({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(false)
  return (
    <>
      <SkyStrip at={0} />
      <Coach step={step} steps={2} todo={step === 0 ? 'Put out the lamps of the street one by one, and count the stars!' : clip ? 'What happens in your eye? Watch!' : 'It is dark now. How does Anaya see the most stars?'} hint={step === 0 ? 'Tap the dashed circles.' : 'Look at her eye: when does the black hole get big?'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && <Lamps onDark={() => finish(0)} />}
        {step === 1 && !clip && <Eyes onRight={() => setClip(true)} />}
        {step === 1 && clip && <EyeClip onEnd={() => finish(1)} />}
      </Coach>
    </>
  )
}
