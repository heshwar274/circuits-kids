import { useState } from 'react'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { useSteps } from '../game/useSteps'
import type { LevelProps } from '../types'
import { Bring, Parts } from './Bring'
import { CoatClip } from './clips'
import { IslandStrip } from './Island'

// 🐪 Level 4, one idea: every animal needs the right home, and its body fits that home. The plants have grown, so the
// animals come back by ship; you bring each one home. Then you tap the part of the body that helps it there.

const RESULTS: Result[] = [
  { rule: 'Every animal has its home', saw: 'You brought the camel, the frog, the yak and the fish home.', means: 'The home of a living thing is called its habitat. There it finds food, water and shelter.' },
  { rule: 'The body fits the home', saw: 'You found wide feet for sand, thick fur for snow, gills and swimming feet for water.', means: 'A body part that helps an animal live in its home is called an adaptation.' },
]
const WHERE = ['The animals come home! Where does the camel live? Tap its place.', 'Where does the frog live?', 'Where does the yak live?', 'Where does this sea fish live?']
const WHAT = ['What helps the camel walk on soft sand? Tap it!', 'What keeps the yak warm? Tap it!', 'What does the fish breathe with? Tap it!', 'What does the frog swim with? Tap it!']
const LAST = 3

export default function Homes({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(RESULTS.length, onDone)
  const [animal, setAnimal] = useState(0)
  const [seen, setSeen] = useState(false)
  const [part, setPart] = useState(0)
  return (
    <>
      <IslandStrip at={3} />
      <Coach
        step={step}
        steps={RESULTS.length}
        todo={step === 0 ? WHERE[animal] : seen ? WHAT[part] : 'Watch: why is the yak not cold?'}
        hint={['Does it like hot sand, snow, a pond or the sea?', 'Tap a dashed circle on the animal.'][step]}
        result={done ? RESULTS[step] : null}
        last="⭐ Finish the level"
        onNext={next}
      >
        {step === 0 && !done && <Bring at={animal} onRight={() => (animal < LAST ? setAnimal(animal + 1) : finish(0))} />}
        {step === 1 && !seen && <CoatClip onEnd={() => setSeen(true)} />}
        {step === 1 && seen && !done && <Parts at={part} onRight={() => (part < LAST ? setPart(part + 1) : finish(1))} />}
      </Coach>
    </>
  )
}
