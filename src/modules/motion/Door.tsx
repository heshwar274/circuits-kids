import { Grip } from '../game/RealParts'
import { useState } from 'react'
import { Buddy } from '../art/Creatures'
import { Room } from '../art/Places'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease } from '../game/ease'
import Hot from '../game/Hot'
import { sfx } from '../game/sfx'
import { beep, cheer } from '../game/sounds'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import type { LevelProps } from '../types'
import { GOLU, ISHA, SAM } from './cast'
import { DoorClip } from './clips'
import { Hand, MoonStrip } from './parts'

// 🖐️ Level 1, one idea: hands are different, a centimetre is the same for all. Three hands measure one door, then one tape.

const WHO = [{ p: ISHA, n: 5, s: 1.05 }, { p: SAM, n: 4, s: 1.2 }, { p: GOLU, n: 8, s: 0.74 }]
const RESULTS: Result[] = [
  { rule: 'One door: 5, 4 and 8 hands!', saw: 'Isha needed 5 hands, Sam 4, and little Golu 8. But it was the same door.', means: 'Hands are different. So 5 hands is not the same for everyone.' },
  { rule: '100 cm for everyone', saw: 'With the tape all three got the same number.', means: 'Centimetre and metre are the same in the whole world. They are called standard units.' },
]
const TODO = { hands: 'How many hands wide is the door? Tap each child.', clip: 'They order a door of 5 hands. Watch!', tape: 'Now use a tape! Tap each child again.' }
const X0 = 80
const X1 = 380

function Doorway({ tape, onAll }: { tape?: boolean; onAll: () => void }) {
  const [seen, setSeen] = useState<number[]>([])
  const [now, setNow] = useState(-1)
  const [s, setS] = useState(0)
  const len = now < 0 ? 1 : tape ? 1.6 : WHO[now].n * 0.32 + 0.7
  const t = useClock((dt) => {
    if (now < 0 || s > len) return
    const n = s + dt
    setS(n)
    if (n <= len) return
    beep()
    const all = seen.includes(now) ? seen : [...seen, now]
    setSeen(all)
    if (all.length < 3) return
    cheer()
    setTimeout(onAll, 1700)
  })
  const w = now < 0 ? 0 : (X1 - X0) / WHO[now].n
  const pull = ease(s, 0.1, 1.2)
  return (
    <Stage w={460} h={280} label={`The door of the lander. ${seen.map((i) => `${WHO[i].p.name}: ${tape ? '100 centimetres' : `${WHO[i].n} hands`}`).join(', ')}`}>
      <Room floor={250} shelf={false}>
        <rect x={56} y={14} width={348} height={110} rx={20} fill="url(#i2-yellow)" /><rect x={X0} y={30} width={X1 - X0} height={82} rx={6} fill="#14284b" /><circle cx={130} cy={56} r={2} fill="#fff" /><circle cx={300} cy={74} r={2} fill="#fff" /><circle cx={220} cy={48} r={1.6} fill="#fff" />
        {!tape && now >= 0 && Array.from({ length: WHO[now].n }, (_, i) => s > i * 0.32 && <Hand key={i} x={X0 + (i + 0.5) * w} y={84} w={w * 0.96} skin={WHO[now].p.skin} sleeve={WHO[now].p.jersey} />)}
        {tape && now >= 0 && <g><rect x={X0} y={78} width={(X1 - X0) * pull} height={22} fill="#fde047" />{Array.from({ length: 11 }, (_, i) => i / 10 <= pull && <g key={i}><path d={`M${X0 + i * 30} 78v9`} stroke="#3b2c05" strokeWidth="2" />{i % 5 === 0 && i > 0 && <Txt x={X0 + i * 30 - (i === 10 ? 17 : 0)} y={97} size={14} fill="#3b2c05">{i * 10}</Txt>}</g>)}<circle cx={X0 + (X1 - X0) * pull + 14} cy={90} r={17} fill="#e11d48" /><circle cx={X0 + (X1 - X0) * pull + 14} cy={90} r={7} fill="#fff" /><Grip x={X0 - 2} y={92} a={118} s={0.7} len={80} skin={WHO[now].p.skin} sleeve={WHO[now].p.jersey} /><Grip x={X0 + (X1 - X0) * pull + 16} y={98} a={68} s={0.7} len={80} skin={WHO[now].p.skin} sleeve={WHO[now].p.jersey} /></g>}
        {WHO.map(({ p, n, s: size }, i) => { const x = 62 + i * 138; return <g key={p.id}><Buddy p={p} x={x} y={270} s={size} t={t} wave={now === i && s > len} /><g><rect x={x + 22} y={144} width={tape ? 82 : 62} height={36} rx={18} fill={seen.includes(i) ? p.jersey : '#fff'} /><Txt x={x + (tape ? 63 : 53)} y={169} size={20} fill={seen.includes(i) ? '#fff' : '#94a3b8'}>{seen.includes(i) ? (tape ? '100 cm' : n) : '?'}</Txt></g>{!seen.includes(i) && (now < 0 || s > len) && <Hot x={x} y={210} r={44} label={`${p.name} measures`} onTap={() => { sfx(tape ? 'paper' : 'tock'); setNow(i); setS(0.01) }} />}</g> })}
      </Room>
    </Stage>
  )
}
export default function Door({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [part, setPart] = useState<'hands' | 'clip'>('hands')
  return (
    <>
      <MoonStrip at={0} />
      <Coach step={step} steps={2} todo={step === 0 ? TODO[part] : TODO.tape} hint="Tap the dashed circles." result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && part === 'hands' && <Doorway key="h" onAll={() => setPart('clip')} />}
        {step === 0 && part === 'clip' && <DoorClip onEnd={() => finish(0)} />}
        {step === 1 && <Doorway key="t" tape onAll={() => finish(1)} />}
      </Coach>
    </>
  )
}
