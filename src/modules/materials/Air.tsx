import { Grip } from '../game/RealParts'
import { useState } from 'react'
import { Room } from '../art/Places'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix } from '../game/ease'
import { sfx } from '../game/sfx'
import { cheer } from '../game/sounds'
import { Cards, Go, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useRounds } from '../game/useRounds'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import type { LevelProps } from '../types'
import { AirClip } from './clips'
import { SchoolStrip } from './School'
import { Thing } from './things'
import type { Stuff } from './things'
import { MEETS } from './meet'

// 🎈 Level 5, one idea: matter takes up space and has weight. The "empty" glass is full of air: the paper in it stays dry under water.
// The clip weighs a balloon. Then: matter or not?

const RESULTS: Result[] = [
  { rule: 'The glass was full of air', saw: 'You pushed the glass under water. The paper stayed dry! Air was in the way.', means: 'Air takes up space, and it has weight. So air is a real thing too.' },
  { rule: 'Matter = takes space + has weight', saw: 'Stone, water and air are matter. Light and sound are not.', means: 'Everything that takes up space and has weight is called matter.' },
]
const TODO = { start: 'This glass looks empty. Paper sits inside. Push the glass into the water!', down: 'The glass is under water. Is the paper wet? Take it out!', clip: 'Watch: does air have weight?' }
function Glass({ onDown, onOut, down }: { down: boolean; onDown: () => void; onOut: () => void }) {
  const [go, setGo] = useState(0) // 1 = down, 2 = up
  const [s, setS] = useState(0)
  const t = useClock((dt) => {
    if (!go) return
    const n = s + dt
    if (s < 1.8 && n >= 1.8) {
      if (go === 1) onDown()
      else cheer()
    }
    if (go === 2 && s < 3.4 && n >= 3.4) onOut()
    setS(n)
  })
  const k = go === 1 ? ease(s, 0, 1.5) : go === 2 ? 1 - ease(s, 0, 1.3) : 0
  const y = mix(34, 118, k)
  return (
    <>
      <Stage w={460} h={262} label={go === 2 ? 'The paper in the glass is dry' : down ? 'The glass is under water. Inside is air' : 'A glass upside down over a bowl of water, with paper in it'}>
        <Room floor={226} shelf={false}>
          <path d="M96 104V214Q96 230 114 230H346Q364 230 364 214V104" fill="#dff1fb" opacity="0.7" /><path d={`M98 ${132 - k * 10}H362V214Q362 228 346 228H114Q98 228 98 214Z`} fill="#4fb4e8" opacity="0.75" />
          <g transform={`translate(230 ${y})`}><path d="M-50 0H50L58 92H-58Z" fill={k > 0.3 ? '#f4fbff' : '#eef7fc'} opacity="0.92" />{k > 0.85 && <path d="M-56.6 78H56.6L58 92H-58Z" fill="#4fb4e8" opacity="0.8" />}<path d="M-50 0H50L58 92H-58Z" fill="none" stroke="#7fb0cc" strokeWidth="4" /><path d="M-28 6Q-34 34 -10 38Q18 44 28 26Q36 8 20 5Z" fill="#fff" stroke="#c4ccd6" strokeWidth="2" /><path d="M-14 12L4 30M6 10L20 24" stroke="#c4ccd6" strokeWidth="2" /><path d="M-38 12L-44 76" stroke="#fff" strokeWidth="6" opacity="0.7" strokeLinecap="round" /><Grip x={0} y={-4} a={-84} len={170} /></g>
          <path d={`M98 ${132 - k * 10}H362`} stroke="#fff" strokeWidth="3" opacity="0.7" /><path d="M96 104V214Q96 230 114 230H346Q364 230 364 214V104" fill="none" stroke="#7fb0cc" strokeWidth="5" />
          {go === 1 && s > 1.6 && <Pill x={406} y={150} w={66}>air</Pill>}{go === 1 && s > 1.6 && <path d="M372 150H296" stroke="#fff" strokeWidth="3" strokeDasharray="6 5" />}
          {go === 2 && s > 1.6 && <Pill x={398} y={70} w={92} fill="#16a34a" ink="#fff">Dry!</Pill>}
          {go === 0 && <path d={`M330 ${46 + Math.sin(t * 4) * 5}v34m-11 -11l11 12l11 -12`} stroke="#f59e0b" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
        </Room>
      </Stage>
      {go === 0 && <Go onClick={() => { sfx('bubbles'); setGo(1); setS(0) }}>⬇️ Push it down</Go>}
      {go === 1 && down && <Go onClick={() => { setGo(2); setS(0) }}>⬆️ Take it out</Go>}
    </>
  )
}
const ROUNDS: { todo: string; right: string; wrong: string; id: Stuff; name: string }[] = [
  { todo: 'A stone. Does it take up space and have weight?', right: 'yes', wrong: 'You can hold a stone. It is heavy and it needs a place.', id: 'stone', name: 'Stone' },
  { todo: 'The light of a lamp. Does it have weight?', right: 'no', wrong: 'You cannot put light on a scale or keep it in a box.', id: 'lamp', name: 'Light' },
  { todo: 'Water. Does it take up space and have weight?', right: 'yes', wrong: 'Water fills a glass, and a full bucket is heavy.', id: 'water', name: 'Water' },
  { todo: 'The sound of the school bell. Does it have weight?', right: 'no', wrong: 'The bell has weight, but its sound has none.', id: 'bell', name: 'Sound' },
  { todo: 'The air in a balloon. Does it take up space and have weight?', right: 'yes', wrong: 'Think of the paper in the glass, and of the balloon on the balance.', id: 'balloon', name: 'Air' },
]
export default function Air({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [part, setPart] = useState<keyof typeof TODO>('start')
  const t = useClock()
  const r = useRounds(ROUNDS, () => finish(1), 1000)
  const q = ROUNDS[r.n]
  return (
    <>
      <SchoolStrip at={4} />
      <Coach meet={{ 1: MEETS.matter }} step={step} steps={2} todo={step === 0 ? TODO[part] : q.todo} hint={step === 0 ? 'Tap the green button.' : q.wrong} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && part !== 'clip' && <Glass down={part === 'down'} onDown={() => setPart('down')} onOut={() => setPart('clip')} />}
        {step === 0 && part === 'clip' && <AirClip onEnd={() => finish(0)} />}
        {step === 1 && (
          <>
            <Stage w={460} h={210} label={q.todo}><Room floor={160} shelf={false}><Thing id={q.id} x={230} y={98 + Math.sin(t * 2) * 3} s={2.3} /><Txt x={230} y={198} size={21}>{q.name}</Txt></Room></Stage>
            {!done && <Cards cols={2} {...r.cards([{ id: 'yes', name: 'Yes, it is matter', art: <path d="M-20 0L-6 16L22 -18" stroke="#16a34a" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" />, on: r.ok && q.right === 'yes' }, { id: 'no', name: 'No, not matter', art: <path d="M-16 -16L16 16M16 -16L-16 16" stroke="#e11d48" strokeWidth="10" strokeLinecap="round" />, on: r.ok && q.right === 'no' }])} />}
          </>
        )}
      </Coach>
    </>
  )
}
