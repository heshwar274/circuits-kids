import { useState } from 'react'
import type { ReactNode } from 'react'
import { Buddy } from '../art/Creatures'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix } from '../game/ease'
import { beep, cheer, thud } from '../game/sounds'
import { Cards, Go } from '../game/ui'
import { useClock } from '../game/useClock'
import { useRounds } from '../game/useRounds'
import { useSteps } from '../game/useSteps'
import { Stage } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { ARIF } from './cast'
import { BeepClip } from './clips'
import { Bed, Clinic, Digital, NightStrip } from './parts'

// ⏱️ Level 3, one idea: measure in the right way. First the steps in the right order, then wait for the beep.

const RESULTS: Result[] = [
  { rule: 'Wash · on · under the tongue', saw: 'You washed the tip, switched it on and put it under the tongue.', means: 'Under the tongue it is as hot as inside the body. Washing takes the germs away.' },
  { rule: 'Wait for the beep: 38.0 °C', saw: 'The number climbed and climbed. At the beep it stopped.', means: 'Mini has 38 degrees. That is fever! Heat needs time to go into the tip.' },
]
const ART: Record<string, ReactNode> = {
  wash: <g><path d="M-22 -26H6V-12M6 -26V-34" stroke="#94a3b8" strokeWidth="8" fill="none" strokeLinecap="round" /><path d="M6 -4v22M0 2v14M12 2v14" stroke="#38a3e8" strokeWidth="4" strokeLinecap="round" /></g>,
  on: <g><rect x={-26} y={-14} width={52} height={28} rx={14} fill="#cfe3d4" stroke="#94a3b8" strokeWidth="3" /><path d="M0 -8V1M-6 -5a8 8 0 1 0 12 0" stroke="#15803d" strokeWidth="3.6" fill="none" strokeLinecap="round" /></g>,
  mouth: <g><path d="M-26 -6Q0 -22 26 -6Q0 26 -26 -6Z" fill="#7a1f2e" /><path d="M-16 4Q0 -4 16 4Q0 18 -16 4Z" fill="#f08a9a" /><path d="M2 2L30 12" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" /></g>,
  hand: <g><path d="M-14 -6V-22M-5 -8V-28M4 -8V-27M13 -6V-20M-18 4L-27 -6" stroke="#c68642" strokeWidth="8" strokeLinecap="round" /><rect x={-19} y={-10} width={36} height={32} rx={10} fill="#c68642" /></g>,
}
const CHOICES = [{ id: 'on', name: 'Switch it on' }, { id: 'wash', name: 'Wash the tip' }, { id: 'mouth', name: 'Under the tongue' }]
const ROUNDS = [
  { todo: 'Mini gets the thermometer. What comes first?', right: 'wash', wrong: 'Another patient had it in the mouth! So what must you do first?' },
  { todo: 'The tip is clean. What now?', right: 'on', wrong: 'It shows nothing yet. It is still off!' },
  { todo: 'It is on. And now?', right: 'mouth', wrong: 'It is clean and on. Now it must go into the mouth.' },
]
function Wait({ onRight }: { onRight: () => void }) {
  const [s, setS] = useState(0)
  const [out, setOut] = useState(false)
  const { miss } = useScore()
  const END = 6.5
  const t = useClock((dt) => {
    if (out) return
    if (s < END && s + dt >= END) { beep(); setTimeout(beep, 350) }
    setS(s + dt)
  })
  const v = mix(35, 38, ease(s, 0, END) ** 0.8)
  return (
    <>
      <Stage w={460} h={250} label={s >= END ? 'The thermometer beeps: 38.0 degrees' : `The number climbs: ${v.toFixed(1)}`}>
        <Clinic><Bed x={24} y={234} t={t} s={1.1} hot /><Buddy p={ARIF} x={404} y={240} s={1.3} t={t} feel={s >= END ? 'wow' : 'think'} /><Digital x={76} y={164} s={0.5} a={12} shows="" /><Digital x={150} y={82} s={1.5} shows={v.toFixed(1)} beep={s >= END} /></Clinic>
      </Stage>
      <Go disabled={out && s >= END} onClick={() => {
        if (s < END) {
          thud()
          miss('Too early! The number was still climbing. Wait until it beeps.')
          return setS(0.01)
        }
        cheer()
        setOut(true)
        setTimeout(onRight, 700)
      }}>✋ Take it out</Go>
    </>
  )
}
export default function Measure({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(true)
  const t = useClock()
  const r = useRounds(ROUNDS, () => finish(0), 1500)
  const did = r.n + (r.ok ? 1 : 0)
  return (
    <>
      <NightStrip at={2} />
      <Coach step={step} steps={2} todo={step === 0 ? ROUNDS[r.n].todo : clip ? 'Why must we wait? Watch!' : 'Now measure Mini. Take it out at the right time!'} hint={step === 0 ? ROUNDS[r.n].wrong : 'Wait until it beeps. Then tap the button.'} patience={step === 1 ? 30 : undefined} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && (
          <>
            <Stage w={460} h={250} label="Mini in bed and the thermometer">
              <Clinic><Bed x={24} y={234} t={t} s={1.1} hot />{did >= 3 ? <Digital x={76} y={164} s={0.8} a={6} shows="35.0" /> : <Digital x={246} y={146} s={1.35} shows={did >= 2 ? '0.0' : ''} />}{r.n === 0 && !r.ok && [0, 1, 2, 3].map((i) => <circle key={i} cx={250 + i * 5} cy={140 + (i % 2) * 11} r={3} fill="#7a9a2e" />)}{r.n === 0 && r.ok && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={246 + (i % 3) * 9} cy={120 + ((t * 60 + i * 12) % 60)} r={4} fill="#38a3e8" />)}</Clinic>
            </Stage>
            {!done && <Cards disabled={r.ok} items={CHOICES.map((c, i) => ({ ...c, art: ART[c.id], on: ROUNDS.slice(0, did).some((q) => q.right === CHOICES[i].id) }))} onPick={r.pick} />}
          </>
        )}
        {step === 1 && clip && <BeepClip onEnd={() => setClip(false)} />}
        {step === 1 && !clip && <Wait onRight={() => finish(1)} />}
      </Coach>
    </>
  )
}
