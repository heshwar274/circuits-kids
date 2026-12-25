import { useState } from 'react'
import { Food } from '../art/Food'
import type { FoodId } from '../art/Food'
import { Paint } from '../art/Nature'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix } from '../game/ease'
import { cheer, click, thud } from '../game/sounds'
import { Cards, Go, Note } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { Ground, Team, Weeks } from './Ground'
import { TeamStrip } from './TeamStrip'

// 🍱 Level 5, one idea: a bit of everything on one plate, and it can be cheap. ₹60 for a plate, four jobs. The team eats it
// for eight weeks, the same time that made it weak. Then the student spoons the sugar out of one can of cola.

const JOBS = [['Energy', '#e08a00'], ['Protein', '#7c3aed'], ['Vitamins', '#e11d74'], ['Fibre', '#15903e']] as const
type Job = (typeof JOBS)[number][0]
const STALL: { id: FoodId; name: string; price: number; gives: Job[] }[] = [
  { id: 'ragi', name: 'Ragi roti', price: 12, gives: ['Energy', 'Fibre'] }, { id: 'dal', name: 'Dal', price: 15, gives: ['Protein'] }, { id: 'pizza', name: 'Pizza', price: 50, gives: ['Energy'] },
  { id: 'sabzi', name: 'Sabzi', price: 15, gives: ['Vitamins', 'Fibre'] }, { id: 'cola', name: 'Cola', price: 40, gives: [] }, { id: 'egg', name: 'Egg', price: 10, gives: ['Protein'] },
  { id: 'chips', name: 'Chips', price: 20, gives: [] }, { id: 'banana', name: 'Banana', price: 7, gives: ['Energy', 'Vitamins'] }, { id: 'curd', name: 'Curd', price: 10, gives: ['Protein'] },
]
const MONEY = 60
const SPOONS = 8
const SEATS = [[-44, -14], [40, -18], [-2, 20], [-52, 22], [50, 22], [-2, -32]]
const RESULTS: Result[] = [
  { rule: 'A bit of everything', saw: 'Your plate gave energy, protein, vitamins and fibre for 60 rupees or less. After eight weeks the team is strong again.', means: 'This is a balanced diet. It does not need costly food. Millets like ragi are cheap and very good.' },
  { rule: 'Cola: 8 spoons of sugar!', saw: 'You took 8 spoons of sugar out of one can. The rest is water, gas and colour.', means: 'Junk food has a lot of sugar, salt or fat, and very little that helps us.' },
]

function Plate({ items, t }: { items: string[]; t: number }) {
  const has = (j: Job) => items.some((id) => STALL.find((f) => f.id === id)!.gives.includes(j))
  const spent = items.reduce((a, id) => a + STALL.find((f) => f.id === id)!.price, 0)
  return (
    <Stage w={460} h={220} label={`Your plate: ${items.join(', ') || 'empty'}. ${spent} of ${MONEY} rupees`}>
      <Paint />
      <rect width={460} height={220} fill="#f3e3cc" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M0 ${36 + i * 56}H460`} stroke="#e2c9a5" strokeWidth="3" />)}
      <ellipse cx={156} cy={128} rx={140} ry={72} fill="#10240f" opacity="0.14" /><ellipse cx={156} cy={118} rx={140} ry={72} fill="url(#i2-steel)" /><ellipse cx={156} cy={115} rx={118} ry={57} fill="#e3eaf1" />
      {items.map((id, i) => <Food key={id} id={id as FoodId} x={156 + (SEATS[i]?.[0] ?? 0) * 1.25} y={112 + (SEATS[i]?.[1] ?? 0)} s={1.05 + Math.sin(t * 2 + i) * 0.01} />)}
      {JOBS.map(([j, c], i) => <g key={j}><rect x={316} y={12 + i * 38} width={134} height={32} rx={16} fill={has(j) ? c : '#fff'} /><Txt x={383} y={34 + i * 38} size={17} fill={has(j) ? '#fff' : '#8a94a3'}>{has(j) ? `${j} ✓` : j}</Txt></g>)}
      <rect x={316} y={168} width={134} height={40} rx={12} fill="#1f2f49" /><Txt x={383} y={195} size={20} fill="#fff">{`₹${spent} of ₹${MONEY}`}</Txt>
    </Stage>
  )
}

const EIGHT = 7 // seconds for eight weeks
function EightWeeks({ onOver }: { onOver: () => void }) {
  const [over, setOver] = useState(false)
  const t = useClock(() => {
    if (over || t < EIGHT + 1) return
    setOver(true)
    cheer()
    onOver()
  })
  const week = Math.min(8, (t / EIGHT) * 8)
  return (
    <Stage w={460} h={250} label="The team eats your plate and trains for eight weeks">
      <Ground t={t} mood={week > 5 ? 'day' : 'grey'}><Team t={t} y={242} s={0.95} feel={week < 3 ? 'tired' : week < 5 ? 'think' : 'happy'} jump={week > 5.5} /><Weeks x={230} y={66} week={week} /></Ground>
    </Stage>
  )
}

function Cola({ onAll }: { onAll: () => void }) {
  const [out, setOut] = useState(0)
  const [fly, setFly] = useState(0) // seconds of the spoon on its way
  const t = useClock((dt) => {
    if (!fly) return
    const n = fly + dt
    setFly(n > 0.55 ? 0 : n)
    if (n <= 0.55) return
    setOut(out + 1)
    if (out + 1 === SPOONS) {
      cheer()
      onAll()
    }
  })
  const k = ease(fly, 0, 0.55)
  return (
    <>
      <Stage w={460} h={240} label={`${out} spoons of sugar from one can of cola`}>
        <Paint />
        <rect width={460} height={240} fill="url(#i2-wall)" /><rect y={196} width={460} height={44} fill="url(#i2-floor)" />
        <Food id="cola" x={96} y={122} s={3.1} /><ellipse cx={330} cy={208} rx={112} ry={13} fill="#fff" />
        {out > 0 && <path d={`M${330 - 26 - out * 8} 206Q${330 - out * 3} ${206 - out * 15} 330 ${200 - out * 15}Q${330 + out * 3} ${206 - out * 15} ${330 + 26 + out * 8} 206Z`} fill="#fff" stroke="#d5e0ea" strokeWidth="2.5" />}
        {fly > 0 && <g transform={`translate(${mix(110, 330, k)} ${56 - Math.sin(k * Math.PI) * 26 + k * 20}) rotate(${k > 0.8 ? 40 : 0})`}><path d="M10 0H62" stroke="#8595a6" strokeWidth="6" strokeLinecap="round" /><ellipse rx={17} ry={8} fill="url(#i2-steel)" /><path d="M-14 -2Q0 -20 14 -2Z" fill="#fff" stroke="#d5e0ea" strokeWidth="1.5" /></g>}
        <rect x={236} y={12} width={190} height={38} rx={19} fill="#1f2f49" /><Txt x={331} y={38} size={20} fill="#fff">{`${out} spoons`}</Txt>
        <circle cx={96} cy={36 + Math.sin(t * 4) * 2} r={3} fill="#fff" />
      </Stage>
      {out < SPOONS && <Go disabled={fly > 0} onClick={() => setFly(0.01)}>🥄 Take out one spoon</Go>}
    </>
  )
}

export default function PlateLevel({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [items, setItems] = useState<string[]>([])
  const [note, setNote] = useState('')
  const [weeks, setWeeks] = useState(false)
  const { miss } = useScore()
  const t = useClock()
  const cost = (list: string[]) => list.reduce((a, id) => a + STALL.find((f) => f.id === id)!.price, 0)
  const pick = (id: string) => {
    if (items.includes(id)) {
      click()
      setNote('')
      return setItems(items.filter((x) => x !== id))
    }
    if (cost([...items, id]) > MONEY) {
      thud()
      return setNote('That is more than 60 rupees. Take something off the plate.')
    }
    click()
    setNote('')
    setItems([...items, id])
  }
  const serve = () => {
    const missing = JOBS.filter(([j]) => !items.some((id) => STALL.find((f) => f.id === id)!.gives.includes(j))).map(([j]) => j.toLowerCase())
    if (!missing.length) {
      cheer()
      return setWeeks(true)
    }
    thud()
    miss('One job on the plate was still empty. All four must light up.')
    setNote(`Still missing: ${missing.join(', ')}.`)
  }
  return (
    <>
      <TeamStrip at={4} />
      <Coach step={step} steps={2} todo={step === 0 ? (weeks ? 'The team eats your plate for eight weeks. Watch!' : 'You are the food coach! Fill one plate. All four signs must light up.') : 'What is in one can of cola? Take the sugar out!'} hint={step === 0 ? 'Try ragi roti, dal and sabzi.' : 'Tap the green button again and again.'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && !weeks && (
          <>
            <Plate items={items} t={t} />
            <Cards items={STALL.map((f) => ({ id: f.id, name: f.name, sub: `₹${f.price}`, art: <Food id={f.id} x={0} y={-2} />, on: items.includes(f.id) }))} onPick={pick} />
            <Go disabled={!items.length} onClick={serve}>🍽️ Give this plate to the team</Go>
            <Note>{note}</Note>
          </>
        )}
        {step === 0 && weeks && <EightWeeks onOver={() => finish(0)} />}
        {step === 1 && <Cola onAll={() => finish(1)} />}
      </Coach>
    </>
  )
}
