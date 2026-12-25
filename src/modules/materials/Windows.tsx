import { useState } from 'react'
import { Buddy } from '../art/Creatures'
import { Paint } from '../art/Nature'
import { Country } from '../art/Places'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { beep } from '../game/sounds'
import { Cards } from '../game/ui'
import { useClock } from '../game/useClock'
import { useRounds } from '../game/useRounds'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import type { LevelProps } from '../types'
import { MISS } from './cast'
import { LightClip } from './clips'
import { SchoolStrip } from './School'
import { Thing } from './things'

// 🔦 Level 4, one idea: transparent, translucent, opaque. Hold three sheets before a window and see who stands behind it. Then choose
// for the class window, the toilet window and the store door.

type Pane = 'glass' | 'butter' | 'wood'
const PANES: { id: Pane; name: string }[] = [{ id: 'glass', name: 'Glass' }, { id: 'butter', name: 'Butter paper' }, { id: 'wood', name: 'Wood' }]
const RESULTS: Result[] = [
  { rule: 'Clear · unclear · nothing', saw: 'Behind glass you saw Miss Rosy clearly. Behind butter paper you saw only a shadow. Behind wood you saw nothing.', means: 'Glass is transparent. Butter paper is translucent. Wood is opaque.' },
  { rule: 'Each place needs its own material', saw: 'Glass for the class, milky glass for the toilet, wood for the store.', means: 'We choose a material by what it can do.' },
]
const ROUNDS = [
  { todo: 'The class window: the children want light, and they want to see the trees.', right: 'glass', wrong: 'They want to see the trees clearly. Which one lets you see everything?' },
  { todo: 'The toilet window: it needs light, but nobody may look in!', right: 'butter', wrong: 'It must let light in, but nobody may see clearly. Which one shows only a shadow?' },
  { todo: 'The store door: nobody should see what is inside.', right: 'wood', wrong: 'Nobody should see anything. Which one lets no light through?' },
]
function View({ pane, t, dark }: { pane: Pane | ''; t: number; dark?: boolean }) {
  return (
    <g>
      <defs><clipPath id="i2-pane"><rect x={112} y={26} width={236} height={186} /></clipPath><filter id="i2-blur"><feGaussianBlur stdDeviation="11" /></filter></defs>
      <Paint /><rect width={460} height={262} fill="#f7e8cc" /><rect y={226} width={460} height={36} fill="#c69a6b" />
      <rect x={98} y={12} width={264} height={214} rx={6} fill="#8a5a33" />
      <g clipPath="url(#i2-pane)"><g filter={pane === 'butter' ? 'url(#i2-blur)' : undefined}><Country ground={150} cam={[230, 125, 1]}><Buddy p={MISS} x={230} y={232} s={1.5} t={t} wave /></Country></g>{pane === 'butter' && <rect x={112} y={26} width={236} height={186} fill="#f7ecd0" opacity="0.45" />}{pane === 'glass' && <path d="M130 190L220 40M176 200L250 76" stroke="#fff" strokeWidth="12" opacity="0.25" />}{pane === 'wood' && <g><rect x={112} y={26} width={236} height={186} fill="#b98a58" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M112 ${46 + i * 38}q60 -10 118 0t118 0`} stroke="#8a6038" strokeWidth="3" fill="none" />)}</g>}</g>
      {pane === 'wood' && !dark && <rect width={460} height={262} fill="#0b1220" opacity="0.3" />}
    </g>
  )
}
export default function Windows({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [pane, setPane] = useState<Pane | ''>('')
  const [seen, setSeen] = useState<string[]>([])
  const [clip, setClip] = useState(false)
  const t = useClock()
  const r = useRounds(ROUNDS, () => finish(1), 1700)
  const look = (id: string) => {
    beep()
    setPane(id as Pane)
    const all = seen.includes(id) ? seen : [...seen, id]
    setSeen(all)
    if (all.length === 3 && seen.length < 3) setTimeout(() => setClip(true), 2000)
  }
  const q = ROUNDS[r.n]
  return (
    <>
      <SchoolStrip at={3} />
      <Coach step={step} steps={2} todo={step === 0 ? (clip ? 'Watch what light does at each wall.' : 'Miss Rosy stands outside. Hold each material in the window. Can you see her?') : q.todo} hint={step === 0 ? 'Tap all three cards.' : q.wrong} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && !clip && (
          <>
            <Stage w={460} h={262} label={pane ? `The window with ${pane}` : 'An open window. Miss Rosy waves outside'}><View pane={pane} t={t} /></Stage>
            <Cards items={PANES.map((p) => ({ ...p, art: <Thing id={p.id} />, on: seen.includes(p.id) }))} onPick={look} />
          </>
        )}
        {step === 0 && clip && <LightClip onEnd={() => finish(0)} />}
        {step === 1 && (
          <>
            <Stage w={460} h={262} label={q.todo}><View pane={r.ok ? (q.right as Pane) : ''} t={t} dark /><rect x={138} y={232} width={184} height={28} rx={14} fill="#fff" /><Txt x={230} y={252} size={18}>{['Class window', 'Toilet window', 'Store door'][r.n]}</Txt></Stage>
            {!done && <Cards disabled={r.ok} items={PANES.map((p) => ({ ...p, name: p.id === 'butter' ? 'Milky glass' : p.name, art: <Thing id={p.id} />, on: r.ok && p.id === q.right }))} onPick={r.pick} />}
          </>
        )}
      </Coach>
    </>
  )
}
