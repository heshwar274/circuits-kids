import { useRef, useState } from 'react'
import { Buddy } from '../../art/Creatures'
import { Country, Room } from '../../art/Places'
import Coach from '../../game/Coach'
import type { Result } from '../../game/Coach'
import Hot from '../../game/Hot'
import { sfx } from '../../game/sfx'
import { cheer, thud } from '../../game/sounds'
import { Go } from '../../game/ui'
import { useClock } from '../../game/useClock'
import { useSteps } from '../../game/useSteps'
import { Stage } from '../../kit'
import { useScore } from '../../score'
import type { LevelProps } from '../../types'
import { ANITA, flipped } from './cast'
import type { Pole } from './cast'
import { PushClip } from './clips'
import { Beam, Force, Pill, TrainOver, Upright, TrainStrip } from './Track'
import { MEETS } from './meet'

// 🧲 Level 1, one idea: same poles push, different poles pull. First a small train over one magnet on the table: turn the
// magnet and let go. Then the big train over five magnets: every S must be turned round.

const RESULTS: Result[] = [
  { rule: 'N + N = PUSH, N + S = PULL', saw: 'With S on top the train slammed down. With N on top it floated.', means: 'Same poles push each other away. This is called repel. Different poles pull. This is called attract.' },
  { rule: 'It floats!', saw: 'You turned the wrong magnets. Now five magnets push the big train up.', means: 'All poles under the train are N, and all poles of the track are N. So they push the heavy train up.' },
]
const FIRST = { drop: 'Let the small train go and see what happens!', turn: 'It slammed down! Now turn the magnet round. Tap it.', again: 'Let the train go again!', clip: 'Watch what two magnets do.' }
const TODO2 = { fix: 'Now the big train! Every magnet must have red N on top. Tap the wrong ones.', go: 'All red! Let the big train go.' }

// a height that falls or rises to its goal like a real thing on a spring
function useHeight(goal: number, start: number, free: boolean) {
  const v = useRef(0)
  const [y, setY] = useState(start)
  const t = useClock((dt) => {
    if (!free) {
      v.current = 0
      return setY(y + (start - y) * Math.min(1, dt * 5))
    }
    const d = Math.min(dt, 0.05)
    v.current += ((goal - y) * 60 - v.current * 5) * d
    let n = y + v.current * d
    if (n <= 0) {
      if (v.current < -60) sfx('clang')
      n = 0
      v.current = 0
    }
    setY(n)
  })
  return [y, t] as const
}

function Table({ part, onDown, onTurn, onUp }: { part: 'drop' | 'turn' | 'again'; onDown: () => void; onTurn: () => void; onUp: () => void }) {
  const [free, setFree] = useState(false)
  const top: Pole = part === 'again' ? 'N' : 'S'
  const [y, t] = useHeight(top === 'N' ? 32 : -40, 74, free)
  const go = () => {
    setFree(true)
    setTimeout(top === 'S' ? onDown : () => { cheer(); onUp() }, top === 'S' ? 1300 : 2400)
  }
  return (
    <>
      <Stage w={460} h={250} label={`A small train over one magnet. ${top} is on top of the magnet.`}>
        <Room floor={206}>
          <Buddy p={ANITA} x={52} y={246} s={1.4} t={t} wave={free && top === 'N'} />
          <rect x={120} y={190} width={310} height={16} rx={5} fill="#b98a58" /><rect x={138} y={206} width={14} height={44} fill="#8a6038" /><rect x={398} y={206} width={14} height={44} fill="#8a6038" />
          <Upright x={270} y={162} top={top} s={1.15} />
          <TrainOver x={270} y={131} gap={Math.max(1, y)} s={0.72} t={t} />
          {free && y > 6 && <Force x={270} y={122} up={top === 'N'} t={t} />}
          {!free && <path d="M200 0V20M340 0V20" stroke="#64748b" strokeWidth="3" />}
          {part === 'turn' && <Hot x={270} y={162} r={42} label="Turn the magnet round" onTap={() => { sfx('clack'); setFree(false); onTurn() }} />}
        </Room>
      </Stage>
      {part !== 'turn' && !free && <Go onClick={go}>✋ Let it go</Go>}
    </>
  )
}
function Big({ onRed, onUp }: { onRed: () => void; onUp: () => void }) {
  const [tops, setTops] = useState<Pole[]>(['N', 'S', 'N', 'S', 'S'])
  const [free, setFree] = useState(false)
  const { miss } = useScore()
  const ok = tops.every((p) => p === 'N')
  const [y, t] = useHeight(20, 2, free)
  const tap = (i: number) => {
    if (free) return
    if (tops[i] === 'N') {
      thud()
      return miss('That magnet had N on top already. N under the train and N on the track push.')
    }
    sfx('clack')
    const now = tops.map((p, k) => (k === i ? flipped(p) : p))
    setTops(now)
    if (now.every((p) => p === 'N')) onRed()
  }
  return (
    <>
      <Stage w={460} h={250} label={`The big train over five magnets: ${tops.join(', ')} on top`}>
        <Country front={free && y > 14 && <Pill x={230} y={34} w={150}>It floats!</Pill>}>
          <Beam y={174} h={80} />
          <TrainOver x={230} y={174} gap={Math.max(1, y)} s={1.35} t={t} people={2} />
          {tops.map((p, i) => <g key={i}><Upright x={62 + i * 84} y={208} top={p} s={1.2} />{free && y > 6 && <Force x={62 + i * 84} y={166} up t={t + i} />}{!ok && <Hot x={62 + i * 84} y={208} r={38} label={`Magnet ${i + 1}: ${p} on top`} onTap={() => tap(i)} />}</g>)}
        </Country>
      </Stage>
      {ok && !free && <Go onClick={() => { setFree(true); setTimeout(cheer, 900); setTimeout(onUp, 3000) }}>✋ Let it go</Go>}
    </>
  )
}

export default function Float({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [part, setPart] = useState<keyof typeof FIRST>('drop')
  const [red, setRed] = useState(false)
  return (
    <>
      <TrainStrip at={0} />
      <Coach meet={{ 0: MEETS.ends }} step={step} steps={2} todo={step === 0 ? FIRST[part] : TODO2[red ? 'go' : 'fix']} hint={step === 0 ? 'Tap the dashed circle or the green button.' : 'Blue S on top is wrong. Tap it.'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && part !== 'clip' && <Table part={part} onDown={() => setPart('turn')} onTurn={() => setPart('again')} onUp={() => setPart('clip')} />}
        {step === 0 && part === 'clip' && <PushClip onEnd={() => finish(0)} />}
        {step === 1 && <Big onRed={() => setRed(true)} onUp={() => finish(1)} />}
      </Coach>
    </>
  )
}
