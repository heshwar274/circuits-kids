import { useState } from 'react'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { useSteps } from '../game/useSteps'
import type { LevelProps } from '../types'
import { StemClip } from './clips'
import { IslandStrip } from './Island'
import { First, Grow, Wishes } from './Seeds'

// 🌱 Level 1, one idea: plants are small, medium or tall, and the stem shows it. The goat finds out why plants come
// first; you plant three seeds and tap what has grown. Then a goat, a bird and the children each need another plant.

const RESULTS: Result[] = [
  { rule: 'Herb · Shrub · Tree', saw: 'You planted three seeds. After 10 years you had a small, a medium and a tall plant.', means: 'A herb is small and soft. A shrub has many hard stems. A tree has one thick trunk.' },
  { rule: 'Look at the stem', saw: 'The goat ate the soft herb. The bird hid in the shrub. The tree gave shade.', means: 'The stem tells you: herb, shrub or tree.' },
]
const FIRST = { try: 'Who goes first onto the empty island? Tap one!', empty: 'The goat finds no food and no shade. So what must go first?', sow: 'Push the three seeds into the soil!', water: 'Now water them and let ten years pass!', feel: 'Ten years later! Tap each plant.', clip: 'Watch: the wind comes!' }
const WISHES = ['The goat is hungry. Which plant is small and soft?', 'The bird wants to hide. Which plant is a thick bush?', 'It is so hot! Which plant gives big shade?']

export default function Stems({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(RESULTS.length, onDone)
  const [part, setPart] = useState<keyof typeof FIRST>('try')
  const [wish, setWish] = useState(0)
  return (
    <>
      <IslandStrip at={0} />
      <Coach
        step={step}
        steps={RESULTS.length}
        todo={step === 0 ? FIRST[part] : WISHES[wish]}
        hint={step === 0 ? 'Tap the dashed circles or the button.' : 'Look at the size and at the stem.'}
        result={done ? RESULTS[step] : null}
        last="⭐ Finish the level"
        onNext={next}
      >
        {step === 0 && (part === 'try' || part === 'empty') && <First onEmpty={() => setPart('empty')} onSeeds={() => setPart('sow')} />}
        {step === 0 && (part === 'sow' || part === 'water' || part === 'feel') && <Grow onSown={() => setPart('water')} onGrown={() => setPart('feel')} onFelt={() => setTimeout(() => setPart('clip'), 1800)} />}
        {step === 0 && part === 'clip' && <StemClip onEnd={() => finish(0)} />}
        {step === 1 && <Wishes wish={wish} onRight={() => (wish < 2 ? setWish(wish + 1) : finish(1))} />}
      </Coach>
    </>
  )
}
