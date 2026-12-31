import { useEffect, useState } from 'react'
import { Country } from '../art/Places'
import { ease } from '../game/ease'
import Same from '../game/Same'
import { sfx } from '../game/sfx'
import { cheer, click } from '../game/sounds'
import { Cards, Go, Note, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { Stage } from '../kit'
import { useVoice } from '../voice'
import { STEPS } from './cast'
import type { Plan } from './cast'
import { Rain, School, SchoolStrip } from './School'
import { Thing } from './things'
import type { Stuff } from './things'

// 🌧️ The ending: the student builds the school from the materials that were tested, and the same monsoon comes to THIS school. A weak
// part fails and can be changed; then everybody sits dry in the class.

const PARTS: { part: keyof Plan; todo: string; right: string; why: string; choices: [value: string, art: Stuff, name: string][] }[] = [
  { part: 'floor', todo: 'What is the floor made of?', right: 'stone', why: 'The floor got holes. It was too soft.', choices: [['chalk', 'chalk', 'Chalk'], ['stone', 'stone', 'Stone'], ['foam', 'foam', 'Foam']] },
  { part: 'wall', todo: 'And the walls?', right: 'brick', why: 'The walls got soft in the rain.', choices: [['salt', 'salt', 'Salt block'], ['mud', 'mud', 'Mud'], ['brick', 'brick', 'Brick']] },
  { part: 'pane', todo: 'And the windows?', right: 'glass', why: 'The windows let no light in, or they broke.', choices: [['glass', 'glass', 'Glass'], ['wood', 'wood', 'Wood'], ['paper', 'butter', 'Butter paper']] },
  { part: 'roof', todo: 'And the roof?', right: 'metal', why: 'Water came through the roof.', choices: [['straw', 'straw', 'Straw'], ['metal', 'iron', 'Metal'], ['card', 'card', 'Card']] },
]
const TALE = { // shown and spoken
  build: { text: 'Now build the new school with everything you tested!' },
  storm: { text: 'The monsoon is here! Will your school keep them dry?' },
  bad: { text: 'Something was too weak. Change it and try again!' },
  good: { text: 'Dry! It rains and rains, but the children learn. You chose the right materials!' },
}
const HOME: [string, string][] = [
  ['The metal roof', 'A steel plate that shines'],
  ['The stone floor', 'The floor of your kitchen'],
  ['Brick does not dissolve', 'Sugar dissolves in your tea'],
  ['Glass in the window', 'The curtain in your room'],
  ['Air in the glass', 'Air in your bicycle tyre'],
]
const START: Plan = { roof: 'straw', wall: 'mud', pane: 'paper', floor: 'chalk' }
export default function Monsoon({ onOver }: { best?: number; onOver: () => void }) {
  const [part, setPart] = useState<keyof typeof TALE | 'home'>('build')
  const [plan, setPlan] = useState<Plan>(START)
  const [ask, setAsk] = useState(PARTS) // the parts still to choose: all, later only the weak ones
  const [s, setS] = useState(0)
  const { say } = useVoice()
  const weak = PARTS.filter((p) => plan[p.part] !== p.right)
  const t = useClock((dt) => {
    if (part !== 'storm') return
    if (s < 1 && s + dt >= 1) sfx('thunder+rain@0.8')
    setS(s + dt)
    if (s + dt < 5) return
    if (!weak.length) cheer()
    setPart(weak.length ? 'bad' : 'good')
  })
  const asked = ask[0]
  const told = part === 'home' ? '' : part === 'build' && asked && ask.length < 4 ? asked.todo : TALE[part].text
  useEffect(() => {
    if (told) say(told)
    // speak when the words change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [told])
  if (part === 'home') return <><SchoolStrip at={STEPS.length} /><Same title="The new school and your home" text="Look around you! Somebody chose each material, because it can do something well." heads={['🏫 The school', '🏠 Your home']} steps={STEPS} rows={HOME} go="🔍 I will test it!" onOk={onOver} /></>
  const storm = part === 'storm' || part === 'good' || part === 'bad'
  const bad = part === 'storm' ? ease(s, 1, 4.6) : part === 'bad' ? 1 : 0
  return (
    <div className="space-y-3">
      <SchoolStrip at={STEPS.length} />
      <p role="status" className="rounded-2xl bg-white px-4 py-3 text-center text-xl font-extrabold text-slate-800">{TALE[part].text}</p>
      <Stage w={460} h={250} label={`The school: roof of ${plan.roof}, walls of ${plan.wall}, windows of ${plan.pane}, floor of ${plan.floor}`}>
        <Country ground={196} mood={storm ? 'storm' : 'day'} front={<>{part === 'good' && <Pill x={230} y={26} w={190} fill="#16a34a" ink="#fff">Everybody is dry!</Pill>}{part === 'storm' && t % 2.6 > 2.45 && <rect width={460} height={250} fill="#fff" opacity="0.5" />}</>}>
          {storm && <Rain t={t} n={80} bottom={214} />}<School plan={plan} t={t} bad={bad} kids={storm ? 3 : 0} feel={part === 'good' ? 'happy' : bad > 0.4 && weak.length ? 'sad' : storm ? 'wow' : 'happy'} />
        </Country>
      </Stage>
      {part === 'build' && asked && (
        <>
          <p className="rounded-2xl bg-amber-200 px-4 py-3 text-2xl font-extrabold text-slate-800">👉 {asked.todo}</p>
          <Cards ask={{ right: asked.right, row: { n: PARTS.indexOf(asked), sizes: PARTS.map((x) => x.choices.length) } }} items={asked.choices.map(([id, art, name]) => ({ id, name, art: <Thing id={art} /> }))} onPick={(id) => { click(); setPlan({ ...plan, [asked.part]: id } as Plan); setAsk(ask.slice(1)) }} />
        </>
      )}
      {part === 'build' && !asked && <Go onClick={() => { setS(0); setPart('storm') }}>🌧️ Let the monsoon come</Go>}
      {part === 'bad' && <><Note>{weak[0]?.why}</Note><Go onClick={() => { setAsk(weak); setPart('build') }}>🔧 Build it better</Go></>}
      {part === 'good' && <Go onClick={() => setPart('home')}>🏠 And in your home? ➜</Go>}
    </div>
  )
}
