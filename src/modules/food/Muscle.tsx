import { useState } from 'react'
import { Buddy } from '../art/Creatures'
import { Food } from '../art/Food'
import type { FoodId } from '../art/Food'
import { Paint } from '../art/Nature'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import DropLab from '../game/DropLab'
import type { Sample } from '../game/DropLab'
import { sfx } from '../game/sfx'
import { cheer, thud } from '../game/sounds'
import { Cards, Go } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { MuscleView } from './Body'
import { ProteinClip } from './clips'
import { player } from './team'
import { TeamStrip } from './TeamStrip'
import { MEETS } from './meet'

// 💪 Level 2, one idea: protein builds and repairs the body. The violet test finds the protein foods, the clip shows how
// they close a torn muscle; then the student packs a lunch box and watches Meera's muscle for a week.

const VIOLET = '#7c3aed'
const SAMPLES: Sample[] = [
  { id: 'dal', name: 'Dal', art: <Food id="dal" x={0} y={0} s={1.15} />, turns: VIOLET },
  { id: 'egg', name: 'Egg', art: <Food id="egg" x={0} y={0} s={1.15} />, turns: VIOLET },
  { id: 'apple', name: 'Apple', art: <Food id="apple" x={0} y={-2} s={1.05} /> },
  { id: 'paneer', name: 'Paneer', art: <Food id="paneer" x={0} y={0} s={1.15} />, turns: VIOLET },
]
const FOODS: { id: FoodId; name: string; protein?: boolean }[] = [
  { id: 'chana', name: 'Chana', protein: true }, { id: 'chips', name: 'Chips' }, { id: 'milk', name: 'Milk', protein: true },
  { id: 'jalebi', name: 'Jalebi' }, { id: 'peanut', name: 'Peanuts', protein: true }, { id: 'cola', name: 'Cola' },
]
const TODO = { test: 'Meera hurt a muscle in her arm. Test each food: which one has protein?', find: 'Violet means protein. Tap the three that changed!', clip: 'Watch what protein does in her arm.' }
const RESULTS: Result[] = [
  { rule: 'Protein repairs', saw: 'Dal, egg and paneer turned violet. They have protein.', means: 'Proteins build the body and repair it. They are body-building foods.' },
  { rule: 'Some protein every day', saw: 'Chana, milk and peanuts healed the arm in a week. She also rested it.', means: 'You are growing. So your body needs protein every day too.' },
]
const WEEK = 4 // seconds for seven days

export default function Muscle({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [part, setPart] = useState<keyof typeof TODO>('test')
  const [box, setBox] = useState<string[]>([])
  const [day, setDay] = useState(-1) // seconds of the week; -1 = packing
  const { miss } = useScore()
  const good = box.filter((id) => FOODS.find((f) => f.id === id)?.protein).length
  const t = useClock((dt) => {
    if (day < 0 || day >= WEEK) return
    const n = Math.min(WEEK, day + dt)
    setDay(n)
    if (n < WEEK) return
    if (good === 3) {
      cheer()
      return finish(1)
    }
    thud()
    const why = 'Not healed yet. Chips, jalebi and cola have very little protein. Change them!'
    miss(why)
  })
  const running = day >= 0 && day < WEEK
  const heal = 0.1 + (Math.max(0, day) / WEEK) * (good === 3 ? 0.9 : 0.1 + good * 0.2)
  const toggle = (id: string) => {
    sfx('drip')
    setDay(-1)
    setBox(box.includes(id) ? box.filter((x) => x !== id) : box.length < 3 ? [...box, id] : box)
  }
  return (
    <>
      <TeamStrip at={1} />
      <Coach meet={{ 0: MEETS.protein }} step={step} steps={2} todo={step === 0 ? TODO[part] : running ? 'One week goes by. Watch her muscle!' : 'Pack three foods that heal her arm.'} hint={step === 0 ? 'Tap the dashed circles.' : 'Take seeds, nuts and milk. Leave the packets.'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && part !== 'clip' && <DropLab label="Four foods and the liquid for the protein test" liquid="Protein test" bottle="#38a3e8" samples={SAMPLES} wrong="The drop on the apple stayed blue. It has nearly no protein." onTested={() => setPart('find')} onFound={() => setTimeout(() => setPart('clip'), 1500)} />}
        {step === 0 && part === 'clip' && <ProteinClip onEnd={() => finish(0)} />}
        {step === 1 && (
          <>
            <Stage w={460} h={210} label={`Meera and her muscle. Day ${Math.floor((Math.max(0, day) / WEEK) * 7)} of 7`}>
              <Paint />
              <MuscleView heal={heal} t={t} />
              <rect width={136} height={210} fill="url(#i2-wall)" /><Buddy p={player('meera')} x={68} y={204} s={1.35} t={t} feel={heal > 0.95 ? 'happy' : 'sad'} wave={heal > 0.95} />
              <rect x={318} y={10} width={132} height={32} rx={16} fill="#fff" /><Txt x={384} y={32} size={17}>{`Day ${Math.floor((Math.max(0, day) / WEEK) * 7)} of 7`}</Txt>
            </Stage>
            {!done && <Cards items={FOODS.map((f) => ({ id: f.id, name: f.name, art: <Food id={f.id} x={0} y={-2} />, on: box.includes(f.id) }))} disabled={running} onPick={toggle} />}
            {!done && <Go disabled={box.length < 3 || day >= 0} onClick={() => setDay(0)}>{box.length < 3 ? `${box.length} of 3 foods` : '🍱 Eat this for a week'}</Go>}
          </>
        )}
      </Coach>
    </>
  )
}
