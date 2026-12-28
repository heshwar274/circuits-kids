import { useState } from 'react'
import { Bubble, Buddy } from '../art/Creatures'
import { Food } from '../art/Food'
import type { FoodId } from '../art/Food'
import { Paint } from '../art/Nature'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import Hot from '../game/Hot'
import { cheer, click, thud } from '../game/sounds'
import { Cards, Go } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { Lens } from './Body'
import type { Spot } from './Body'
import { player, YOU } from './team'
import { TeamStrip } from './TeamStrip'
import { MEETS } from './meet'

// 🩺 Level 3, one idea: too little of one small helper (a vitamin or a mineral) makes one part of the body ill. The student
// is the team doctor: find the place, look through the lens, give the food, see it heal. Then a check of their own week.

type Patient = { id: string; spot: Spot; says: string; w: number; at: [x: number, y: number]; food: FoodId; tasks: { todo: string }[]; wrong: string }
const PATIENTS: Patient[] = [
  { id: 'zoya', spot: 'eyes', says: 'I cannot see in the evening!', w: 246, at: [92, 100], food: 'carrot', tasks: [{ todo: 'Where is the problem? Tap the place on Zoya.' }, { todo: 'In the evening Zoya sees only dark. Which food helps the eyes?' }, { todo: 'Carrot gives vitamin A. Some weeks later she sees well again!' }], wrong: 'Eyes need vitamin A. Look for the orange root.' },
  { id: 'ravi', spot: 'gums', says: 'My mouth bleeds!', w: 166, at: [92, 116], food: 'amla', tasks: [{ todo: 'Ravi never eats fruit. Tap the place that hurts.' }, { todo: 'His gums bleed. Which food helps the gums?' }, { todo: 'Amla gives vitamin C. Some weeks later his gums are well!' }], wrong: 'Gums need vitamin C. Look for the sour fruit.' },
  { id: 'kabir', spot: 'blood', says: 'I am pale and weak!', w: 184, at: [92, 170], food: 'leaves', tasks: [{ todo: 'Kabir is pale and out of breath. Look into his blood.' }, { todo: 'His blood has too few red cells. Which food helps the blood?' }, { todo: 'Green leaves give iron. Some weeks later his blood is red and strong!' }], wrong: 'Blood needs iron. Look for the green leaves.' },
  { id: 'meera', spot: 'bones', says: 'My bones hurt!', w: 146, at: [100, 212], food: 'milk', tasks: [{ todo: 'Meera drinks cola and never milk. Look into her bones.' }, { todo: 'Her bones are weak and full of holes. Which food helps the bones?' }, { todo: 'Milk gives calcium. With play in the sun, her bones get strong!' }], wrong: 'Bones need calcium. Look for the white drink.' },
]
const BASKET: [FoodId, string][] = [['milk', 'Milk'], ['carrot', 'Carrot'], ['leaves', 'Green leaves'], ['amla', 'Amla']]
const MINE: { id: FoodId; name: string; helps: string; at: [number, number] }[] = [
  { id: 'carrot', name: 'Carrot, papaya', helps: 'Eyes', at: [230, 66] },
  { id: 'amla', name: 'Amla, orange', helps: 'Gums', at: [230, 88] },
  { id: 'salt', name: 'Iodised salt', helps: 'Neck', at: [230, 110] },
  { id: 'leaves', name: 'Green leaves', helps: 'Blood', at: [230, 146] },
  { id: 'milk', name: 'Milk, curd', helps: 'Bones', at: [240, 206] },
]
const RESULTS: Result[] = [
  { rule: 'Small helpers keep you well', saw: 'Vitamin A for eyes, vitamin C for gums, iron for blood, calcium for bones.', means: 'Too little of one vitamin or mineral makes us ill. This is called a deficiency disease.' },
  { rule: 'Eat many colours', saw: 'Every colour on your plate helps another part of your body. Iodised salt helps the neck.', means: 'Many colours give many vitamins and minerals. So your body stays well.' },
]
const HEAL = 3 // seconds for some weeks

export default function Doctor({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [at, setAt] = useState(0)
  const [part, setPart] = useState<0 | 1 | 2>(0) // look for the place, choose the food, it heals
  const [healed, setHealed] = useState(0)
  const [mine, setMine] = useState<string[]>([])
  const { miss } = useScore()
  const p = PATIENTS[at]
  const t = useClock((dt) => {
    if (part !== 2 || healed > HEAL) return
    setHealed(healed + dt)
    if (healed + dt > HEAL) cheer()
  })
  const give = (id: string) => {
    if (id === p.food) {
      click()
      return setPart(2)
    }
    thud()
    miss(p.wrong)
  }
  const on = () => {
    if (at === PATIENTS.length - 1) return finish(0)
    setAt(at + 1)
    setPart(0)
    setHealed(0)
  }
  const k = Math.min(1, healed / HEAL)
  return (
    <>
      <TeamStrip at={2} />
      <Coach meet={{ 0: MEETS.helpers }} step={step} steps={2} todo={step === 0 ? p.tasks[part].todo : 'And you? Tap what you ate this week.'} hint={step === 0 ? (part === 0 ? 'Tap the dashed circle.' : p.wrong) : 'Each food lights up one part of your body.'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && !done && (
          <>
            <Stage w={460} h={262} label={`${player(p.id).name} says: ${p.says}`}>
              <Paint />
              <rect width={460} height={262} fill="url(#i2-wall)" /><rect y={226} width={460} height={36} fill="url(#i2-floor)" />
              <Buddy p={player(p.id)} x={92} y={250} s={1.7} t={t} feel={k >= 1 ? 'happy' : part === 0 ? 'sad' : 'think'} wave={k >= 1} />
              {part === 0 ? <g><Bubble x={148 + p.w / 2} y={82} text={p.says} w={p.w} bad /><path d="M330 160v44M308 182h44" stroke="#e11d48" strokeWidth="15" strokeLinecap="round" opacity="0.85" /></g> : <Lens spot={p.spot} k={k} t={t} x={318} y={122} />}
              {part === 2 && <g><rect x={196} y={226} width={160} height={30} rx={15} fill="#fff" /><Txt x={276} y={247} size={17} fill={k >= 1 ? '#15803d' : '#334155'}>{k >= 1 ? 'Well again!' : `Week ${1 + Math.floor(k * 7.9)}`}</Txt></g>}
              <Txt x={92} y={22} size={17}>{`${at + 1}. ${player(p.id).name}`}</Txt>
              {part === 0 && <Hot x={p.at[0]} y={p.at[1]} r={28} label={`Look at the ${p.spot} of ${player(p.id).name}`} onTap={() => { click(); setPart(1) }} />}
            </Stage>
            {part === 1 && <Cards cols={2} items={BASKET.map(([id, name]) => ({ id, name, art: <Food id={id} x={0} y={-2} /> }))} onPick={give} />}
            {k >= 1 && <Go onClick={on}>{at < 3 ? '👋 Next player' : '✅ The team is well'}</Go>}
          </>
        )}
        {step === 1 && (
          <>
            <Stage w={460} h={262} label={`Your body. Green: ${mine.join(', ') || 'nothing yet'}`}>
              <Paint />
              <rect width={460} height={262} fill="url(#i2-wall)" /><rect y={226} width={460} height={36} fill="url(#i2-floor)" />
              <Buddy p={YOU} x={230} y={252} s={1.75} t={t} />
              {MINE.map((m, i) => { const got = mine.includes(m.id); const left = i % 2 === 0; const [x, y] = m.at; const lx = left ? 74 : 386; const ly = 38 + i * 44; return <g key={m.id}><path d={`M${left ? lx + 50 : lx - 50} ${ly}L${x + (left ? -12 : 12)} ${y}`} stroke={got ? '#22a34a' : '#94a3b8'} strokeWidth="3" strokeDasharray={got ? undefined : '5 5'} /><circle cx={x + (left ? -12 : 12)} cy={y} r={5} fill={got ? '#22a34a' : '#94a3b8'} /><rect x={lx - 54} y={ly - 17} width={108} height={34} rx={17} fill={got ? '#22a34a' : '#fff'} /><Txt x={lx} y={ly + 6} size={18} fill={got ? '#fff' : '#475569'}>{m.helps}</Txt></g> })}
            </Stage>
            {!done && <Cards items={MINE.map((m) => ({ id: m.id, name: m.name, art: <Food id={m.id} x={0} y={-2} />, on: mine.includes(m.id) }))} onPick={(id) => { click(); setMine(mine.includes(id) ? mine.filter((x) => x !== id) : [...mine, id]) }} />}
            {!done && <Go onClick={() => finish(1)}>{mine.length === MINE.length ? '✅ All green!' : '👍 I will eat the missing ones'}</Go>}
          </>
        )}
      </Coach>
    </>
  )
}
