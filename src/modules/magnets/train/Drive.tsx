import { useState } from 'react'
import { Country } from '../../art/Places'
import Coach from '../../game/Coach'
import type { Result } from '../../game/Coach'
import { ease, mix } from '../../game/ease'
import Hot from '../../game/Hot'
import { sfx } from '../../game/sfx'
import { beep, cheer, thud } from '../../game/sounds'
import { Go } from '../../game/ui'
import { useClock } from '../../game/useClock'
import { useSteps } from '../../game/useSteps'
import { Stage } from '../../kit'
import { useScore } from '../../score'
import type { LevelProps } from '../../types'
import { flipped } from './cast'
import type { Pole } from './cast'
import { DriveClip } from './clips'
import { Beam, Pill, TrainOver, Upright, TrainStrip } from './Track'

// 🚄 Level 4, one idea: pull in front and push behind drive the train; no engine, no wheels. Set the two magnets, then switch
// them at the right moment until the train goes 500 km/h.

const RESULTS: Result[] = [
  { rule: 'Pull in front, push behind', saw: 'S in front pulled the train. N behind pushed it. So it moved!', means: 'A floating train needs no engine and no wheels. Magnets in the track drive it.' },
  { rule: '500 km/h without touching', saw: 'You switched the magnets again and again. Each time the train got faster.', means: 'Nothing rubs, so the train is fast and quiet. Real tracks use electric magnets that switch by themselves.' },
]
const FIRST = { set: 'The train has N. Turn the two magnets so that it moves to the right. Then press Go!', clip: 'Watch the magnets drive the train.' }

function Two({ onMoves }: { onMoves: () => void }) {
  const [back, setBack] = useState<Pole>('S')
  const [front, setFront] = useState<Pole>('N')
  const [run, setRun] = useState(0) // seconds since Go; 0 = waiting
  const { miss } = useScore()
  const good = back === 'N' && front === 'S'
  const t = useClock((dt) => {
    if (!run) return
    const n = run + dt
    setRun(n)
    if (good && n >= 2.6 && run < 2.6) onMoves()
    if (!good && n > 1.6) setRun(0)
  })
  const go = () => {
    setRun(0.01)
    if (good) return cheer()
    thud()
    miss(front === 'N' && back === 'S' ? 'N in front pushed the train back. In front you need S: it pulls.' : 'One magnet pulled and the other held it back. In front S pulls, behind N pushes.')
  }
  const both = front === 'N' && back === 'S'
  const x = 230 + (good ? ease(run, 0, 2.6) ** 2 * 420 : both ? -46 * (ease(run, 0, 0.6) - ease(run, 0.9, 1.5)) : run ? Math.sin(run * 30) * 3 : 0)
  return (
    <>
      <Stage w={460} h={250} label={`Behind the train: ${back}. In front of the train: ${front}`}>
        <Country front={<><Pill x={62} y={34} w={96}>behind</Pill><Pill x={398} y={34} w={96}>in front</Pill></>}>
          <Beam y={174} h={80} /><TrainOver x={x} y={172} gap={8 + Math.sin(t * 3)} s={0.78} t={t} people={2} />
          <Upright x={62} y={208} top={back} s={1.25} /><Upright x={398} y={208} top={front} s={1.25} />
          {!run && <><Hot x={62} y={208} r={42} label={`Turn the magnet behind: now ${back} on top`} onTap={() => { sfx('clack'); setBack(flipped(back)) }} /><Hot x={398} y={208} r={42} label={`Turn the magnet in front: now ${front} on top`} onTap={() => { sfx('clack'); setFront(flipped(front)) }} /></>}
        </Country>
      </Stage>
      <Go disabled={run > 0} onClick={go}>🚦 Go!</Go>
    </>
  )
}
const GAP = 230 // from one track magnet to the next
function Switch({ onFast }: { onFast: () => void }) {
  const [speed, setSpeed] = useState(100)
  const [shown, setShown] = useState(100)
  const [move, setMove] = useState(0)
  const [phase, setPhase] = useState(0)
  const [flash, setFlash] = useState<{ ok: boolean; s: number } | null>(null)
  const [used, setUsed] = useState(false)
  const t = useClock((dt) => {
    setShown(shown + (speed - shown) * Math.min(1, dt * 3))
    setMove(move + dt * shown * 2.2)
    const p = phase + dt * 0.42
    if (p >= 1) setUsed(false)
    setPhase(p % 1)
    if (flash) setFlash(flash.s > 0.9 ? null : { ...flash, s: flash.s + dt })
  })
  const near = Math.abs(phase - 0.5) < 0.17
  const hit = () => {
    if (speed >= 500 || used) return
    setUsed(true)
    setFlash({ ok: near, s: 0 })
    if (!near) return thud()
    beep()
    setSpeed(speed + 100)
    if (speed + 100 < 500) return
    cheer()
    setTimeout(onFast, 2200)
  }
  const mx = mix(230 + GAP / 2 + 60, 230 - GAP / 2 + 60, phase) // the magnet that comes
  return (
    <>
      <Stage w={460} h={250} label={`The train goes ${Math.round(shown)} kilometres per hour`}>
        <Country move={move} front={<><Pill x={230} y={34} w={150} fill="#1f2f49" ink="#fff">{`${Math.round(shown / 10) * 10} km/h`}</Pill>{flash && <Pill x={230} y={76} w={flash.ok ? 118 : 170} fill={flash.ok ? '#16a34a' : '#fff'} ink={flash.ok ? '#fff' : '#be123c'}>{flash.ok ? 'Faster!' : 'Not yet, wait!'}</Pill>}</>}>
          <Beam y={174} h={80} />
          <rect x={256} y={178} width={68} height={62} rx={10} fill={near ? '#4ade80' : '#dbe4ec'} opacity="0.85" />
          {[-2, -1, 0, 1].map((i) => <Upright key={i} x={mx + i * GAP} y={208} top={mx + i * GAP > 290 ? 'S' : 'N'} s={1.05} />)}
          <TrainOver x={176} y={172} gap={9 + Math.sin(t * 4)} s={0.92} t={t} people={3} />
          {shown > 250 && [0, 1, 2].map((i) => <path key={i} d={`M${20 + ((t * 300 + i * 90) % 60)} ${104 + i * 22}h${-30 - shown / 14}`} stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.7" />)}
        </Country>
      </Stage>
      <Go disabled={speed >= 500} onClick={hit}>⚡ Switch!</Go>
    </>
  )
}

export default function Drive({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [part, setPart] = useState<keyof typeof FIRST>('set')
  return (
    <>
      <TrainStrip at={3} />
      <Coach step={step} steps={2} todo={step === 0 ? FIRST[part] : 'Tap Switch when a magnet is in the green box. Get to 500!'} hint={step === 0 ? 'In front you need a pull: blue S. Behind you need a push: red N.' : 'Wait until the box lights up green.'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && part === 'set' && <Two onMoves={() => setPart('clip')} />}
        {step === 0 && part === 'clip' && <DriveClip onEnd={() => finish(0)} />}
        {step === 1 && <Switch onFast={() => finish(1)} />}
      </Coach>
    </>
  )
}
