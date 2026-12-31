import { Grip } from '../game/RealParts'
import { useState } from 'react'
import { Room } from '../art/Places'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import Duel from '../game/Duel'
import type { Round } from '../game/Duel'
import { ease, mix } from '../game/ease'
import Hot from '../game/Hot'
import { sfx } from '../game/sfx'
import { cheer, thud } from '../game/sounds'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { HardClip } from './clips'
import { SchoolStrip } from './School'
import { Thing } from './things'
import type { Stuff } from './things'
import { MEETS } from './meet'

// 🔨 Level 2, one idea: a hard thing is not easy to scratch. Scratch four materials with a nail, take the hardest for the floor. Then
// compare pairs, up to the hardest thing in nature.

const BLOCKS: { id: Stuff; name: string; deep: number }[] = [{ id: 'chalk', name: 'Chalk', deep: 1 }, { id: 'wood', name: 'Wood', deep: 0.5 }, { id: 'stone', name: 'Stone', deep: 0 }, { id: 'foam', name: 'Foam', deep: 1.3 }]
const COLOR: Partial<Record<Stuff, [string, string]>> = { chalk: ['#fbfbf5', '#c9c9ba'], wood: ['#c08a54', '#7a4c28'], stone: ['#98a4b4', '#98a4b4'], foam: ['#ffc2d3', '#d9708f'] }
const RESULTS: Result[] = [
  { rule: 'Hard = no scratch', saw: 'The nail went into foam, chalk and wood. Stone had no scratch.', means: 'Hard things are not easy to press or scratch. So stone is good for the floor. Soft things are easy to press.' },
  { rule: 'Diamond is the hardest', saw: 'You compared three pairs. Diamond beats everything.', means: 'Hard or soft: both are useful. Chalk must be soft, or it does not write!' },
]
const TODO = { scratch: 'Many children will run on the floor. Scratch each block with the nail!', pick: 'Which block has no scratch? Take it for the floor!', clip: 'Watch the nail from very near.' }
function Scratch({ pick, onAll, onPick }: { pick: boolean; onAll: () => void; onPick: () => void }) {
  const [s, setS] = useState<Record<string, number>>({})
  const { miss } = useScore()
  const [took, setTook] = useState(false)
  const busy = Object.values(s).some((v) => v < 1)
  useClock((dt) => {
    if (!busy) return
    const now = Object.fromEntries(Object.entries(s).map(([k, v]) => [k, Math.min(1, v + dt / 1.2)]))
    setS(now)
    if (Object.keys(now).length === 4 && Object.values(now).every((v) => v >= 1)) onAll()
  })
  const tap = (id: Stuff) => {
    if (!pick) { sfx('scratch'); return setS({ ...s, [id]: 0 }) }
    if (id !== 'stone') { thud(); return miss('This one has a scratch from the nail. The floor needs the block without a scratch.') }
    cheer()
    setTook(true)
    onPick()
  }
  return (
    <Stage w={460} h={250} label="Four blocks and a nail">
      <Room floor={140} shelf={false}>
        {BLOCKS.map((b, i) => {
          const x = 14 + i * 111
          const k = s[b.id]
          const [c, dark] = COLOR[b.id]!
          const nx = mix(x + 16, x + 86, ease(k ?? 0, 0, 1))
          return (
            <g key={b.id}>
              <rect x={x} y={124} width={100} height={72} rx={8} fill={c} /><rect x={x} y={124} width={100} height={10} rx={5} fill="#fff" opacity="0.4" /><rect x={x} y={182} width={100} height={14} rx={6} fill="#000" opacity="0.1" />
              {k !== undefined && b.deep > 0 && <path d={`M${x + 16} 152L${nx} 152`} stroke={dark} strokeWidth={4 + b.deep * 8} strokeLinecap="round" />}
              {k !== undefined && b.id === 'chalk' && <path d={`M${x + 20} 190h${50 * k}`} stroke="#fff" strokeWidth="5" strokeDasharray="3 6" />}
              {k !== undefined && k < 1 && <g transform={`translate(${nx} 152) rotate(24)`}><path d="M-4 -70H4V-10L0 0L-4 -10Z" fill="url(#i2-steel)" /><rect x={-10} y={-76} width={20} height={7} rx={2} fill="#64748b" /><Grip x={0} y={-50} a={-80} s={0.9} len={120} />{b.id === 'stone' && <path d="M4 2l10 -5M4 -2l8 -10" stroke="#ffc02e" strokeWidth="2.6" strokeLinecap="round" />}</g>}
              <Txt x={x + 50} y={222} size={18}>{b.name}</Txt>
              {took && b.id === 'stone' && <><circle cx={x + 88} cy={122} r={14} fill="#16a34a" /><path d={`M${x + 81} 122l5 5l8 -9`} stroke="#fff" strokeWidth="3.4" fill="none" strokeLinecap="round" /></>}
              {!busy && !took && (pick || k === undefined) && <Hot x={x + 50} y={158} r={46} label={`${pick ? 'Take' : 'Scratch'} the ${b.name.toLowerCase()}`} onTap={() => tap(b.id)} />}
            </g>
          )
        })}
      </Room>
    </Stage>
  )
}
const ROUNDS: Round[] = [
  { a: { name: 'Candle', art: <Thing id="candle" />, value: 0.08 }, b: { name: 'Iron nail', art: <Thing id="nail" />, value: 0.45 }, text: 'The nail scratches the candle.' },
  { a: { name: 'Glass', art: <Thing id="glass" />, value: 0.58 }, b: { name: 'Chalk', art: <Thing id="chalk" />, value: 0.1 }, text: 'Glass is hard. It can break, but it is not soft.' },
  { a: { name: 'Stone', art: <Thing id="stone" />, value: 0.6 }, b: { name: 'Diamond', art: <Thing id="diamond" />, value: 1 }, text: 'Diamond can cut stone and glass!' },
]
export default function Floor({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [part, setPart] = useState<keyof typeof TODO>('scratch')
  return (
    <>
      <SchoolStrip at={1} />
      <Coach meet={{ 0: MEETS.hard }} step={step} steps={2} todo={step === 0 ? TODO[part] : 'Which one is harder? Tap it!'} hint={step === 0 ? 'Tap the dashed circles.' : 'The harder one can scratch the other one.'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && part !== 'clip' && <Scratch pick={part === 'pick'} onAll={() => setPart('pick')} onPick={() => setTimeout(() => setPart('clip'), 1300)} />}
        {step === 0 && part === 'clip' && <HardClip onEnd={() => finish(0)} />}
        {step === 1 && !done && <Duel rounds={ROUNDS} bar="hardness" color="#7c3aed" onDone={() => finish(1)} />}
      </Coach>
    </>
  )
}
