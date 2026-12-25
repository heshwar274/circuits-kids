import { useState } from 'react'
import { Buddy } from '../art/Creatures'
import { Food } from '../art/Food'
import type { FoodId } from '../art/Food'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import DropLab from '../game/DropLab'
import type { Sample } from '../game/DropLab'
import { ease } from '../game/ease'
import Hot from '../game/Hot'
import { click, thud } from '../game/sounds'
import { Cards, Go } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import type { LevelProps } from '../types'
import Bat from './Bat'
import { EnergyClip } from './clips'
import { Ground, Tiffin } from './Ground'
import { fuelOf, player } from './team'
import type { Fuel } from './team'
import { TeamStrip } from './TeamStrip'

// ⚡ Level 1, one idea: food with starch gives energy. Kabir's lunch box is empty. The iodine test (the real one from the
// school lab) finds the energy foods; the clip shows how rice becomes running. Then the student bats on their own breakfast.

const BLACK = '#1e1b4b'
const SAMPLES: Sample[] = [
  { id: 'rice', name: 'Rice', art: <Food id="rice" x={0} y={0} s={1.15} />, turns: BLACK },
  { id: 'cucumber', name: 'Cucumber', art: <Food id="cucumber" x={0} y={0} s={1.15} /> },
  { id: 'potato', name: 'Potato', art: <Food id="potato" x={0} y={0} s={1.15} />, turns: BLACK },
  { id: 'roti', name: 'Roti', art: <Food id="roti" x={0} y={0} s={1.15} />, turns: BLACK },
]
const LAST: [FoodId, number][] = [['rice', -76], ['dal', -25], ['sabzi', 25], ['banana', 76]]

function KabirsBox({ onOpen }: { onOpen: () => void }) {
  const [open, setOpen] = useState(false)
  const [since, setSince] = useState(0)
  const t = useClock((dt) => open && setSince(since + dt))
  const k = ease(since, 0, 0.8)
  return (
    <Stage w={460} h={250} label={open ? 'The lunch box is empty. Last season it had rice, dal, vegetables and a banana' : 'Kabir with his closed lunch box'}>
      <Ground t={t} cam={[230, 160, 1.15]} />
      <Buddy p={player('kabir')} x={62} y={244} s={1.45} t={t} feel="tired" />
      <Tiffin x={286} y={164} s={1.12} lid={k}>{k > 0.9 && <Txt x={0} y={10} size={22} fill="#64748b">empty!</Txt>}</Tiffin>
      {k > 0.9 && <g opacity={ease(since, 1, 1.5)}><rect x={134} y={8} width={300} height={82} rx={14} fill="#fff" /><Txt x={284} y={28} size={16}>Last season</Txt>{LAST.map(([id, x]) => <Food key={id} id={id} x={284 + x * 0.92} y={57} s={0.78} />)}</g>}
      {!open && <Hot x={286} y={164} r={70} label="Open the lunch box" onTap={() => { click(); thud(); setOpen(true); setTimeout(onOpen, 1600) }} />}
    </Stage>
  )
}

const BREAKFAST: [FoodId, string][] = [['roti', 'Roti, paratha'], ['rice', 'Rice, idli, poha'], ['bread', 'Bread'], ['dal', 'Dal, sambar'], ['egg', 'Egg'], ['milk', 'Milk'], ['banana', 'Fruit'], ['biscuit', 'Biscuits'], ['water', 'Nothing']]
const TIP: Record<Fuel, string> = {
  full: 'Your breakfast gave energy for the whole over. Keep it up!',
  some: 'Good. Have grains and dal, egg, milk or fruit together, then it lasts longer.',
  quick: 'Biscuits gave quick energy, and soon it was gone. Try roti, idli or poha.',
  none: 'No breakfast, very little energy. Try roti, idli or poha tomorrow!',
}
const START = { box: 'Kabir gets tired first. Open his lunch box!', empty: 'No food in the box, no energy on the ground.', test: 'Which food gives energy? Test each food with a drop.', find: 'Blue-black means energy food. Tap the three that changed!', clip: 'Watch how rice helps Kabir run.' }

export default function Energy({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [part, setPart] = useState<keyof typeof START>('box')
  const [ate, setAte] = useState<string[]>([])
  const [play, setPlay] = useState(false)
  const [runs, setRuns] = useState(0)
  const fuel = fuelOf(ate)
  const results: Result[] = [
    { rule: 'Starch gives energy', saw: 'Rice, potato and roti turned blue-black. They have starch.', means: 'Starch is a carbohydrate. Carbohydrates and fats give the body energy.' },
    { rule: 'Your breakfast is your energy', saw: `You made ${runs} runs. ${TIP[fuel]}`, means: 'Grains with dal, egg, milk or fruit give energy that lasts.' },
  ]
  const toggle = (id: string) => setAte(id === 'water' ? ['water'] : ate.includes(id) ? ate.filter((x) => x !== id) : [...ate.filter((x) => x !== 'water'), id])
  return (
    <>
      <TeamStrip at={0} />
      <Coach
        step={step}
        steps={2}
        todo={step === 0 ? START[part] : play ? 'Tap HIT when the ball is on the green mat!' : 'Now you play! What did you eat this morning?'}
        hint={step === 0 ? 'Tap the dashed circles.' : play ? 'More energy makes the green mat wider.' : 'Tap your food, then the green button.'}
        result={done ? results[step] : null}
        last="⭐ Finish the level"
        onNext={next}
      >
        {step === 0 && (part === 'box' || part === 'empty') && <KabirsBox onOpen={() => setPart('empty')} />}
        {step === 0 && part === 'empty' && <Go onClick={() => setPart('test')}>🧪 Find food with energy</Go>}
        {step === 0 && (part === 'test' || part === 'find') && <DropLab label="Four foods and a bottle of iodine" liquid="Iodine" bottle="#b4611c" samples={SAMPLES} wrong="The drop on the cucumber stayed brown. It has no starch." onTested={() => setPart('find')} onFound={() => setTimeout(() => setPart('clip'), 1500)} />}
        {step === 0 && part === 'clip' && <EnergyClip onEnd={() => finish(0)} />}
        {step === 1 && !play && (
          <>
            <Cards items={BREAKFAST.map(([id, name]) => ({ id, name, art: name === 'Nothing' ? <circle r={24} cy={-2} fill="none" stroke="#94a3b8" strokeWidth="5" strokeDasharray="8 7" /> : <Food id={id} x={0} y={-2} />, on: ate.includes(id) }))} onPick={(id) => { click(); toggle(id) }} />
            <Go disabled={!ate.length} onClick={() => setPlay(true)}>🏏 Play with this breakfast</Go>
          </>
        )}
        {step === 1 && play && <Bat fuel={fuel} balls={6} onOver={(r) => { setRuns(r); finish(1) }} />}
      </Coach>
    </>
  )
}
