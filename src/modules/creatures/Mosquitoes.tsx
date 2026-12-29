import { Grip } from '../game/RealParts'
import { useState } from 'react'
import { DADI } from './cast'
import { Buddy } from '../art/Creatures'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease } from '../game/ease'
import Hot from '../game/Hot'
import { sfx } from '../game/sfx'
import { cheer } from '../game/sounds'
import { Cards, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useRounds } from '../game/useRounds'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import type { LevelProps } from '../types'
import { MozClip } from './clips'
import { Frog, Garden, GardenStrip, Mosquito } from './parts'
import type { Stage4 } from './parts'
import { MEETS } from './meet'

// 🦟 Level 5, one idea: many animals change their body while they grow up (life cycle). The clip shows where mosquitoes come from; so the
// student empties every bit of still water. Then the frog's four faces in the right order.

const RESULTS: Result[] = [
  { rule: 'No still water, no mosquitoes!', saw: 'You emptied five places. No eggs, no larvae, no new mosquitoes.', means: 'Mosquitoes can bring malaria and dengue. So empty all still water once a week.' },
  { rule: 'Egg → tadpole → froglet → frog', saw: 'You put the four faces of the frog in order.', means: 'The way from the egg to the grown-up, which has eggs again, is called the life cycle.' },
]
const SPOTS = [{ x: 60, y: 214, name: 'tyre' }, { x: 148, y: 222, name: 'coconut shell' }, { x: 246, y: 214, name: 'bucket' }, { x: 334, y: 224, name: 'pot tray' }, { x: 410, y: 206, name: 'old cooler' }]
const Spot = ({ i, k }: { i: number; k: number }) => { const w = <ellipse rx={[20, 12, 20, 24, 24][i]} ry={[6, 4, 5, 5, 6][i]} fill="#6cc3ef" opacity={1 - k} />; return i === 0 ? <g><ellipse rx={38} ry={16} fill="#1f2937" /><ellipse rx={22} ry={8} fill="#3b2f25" />{w}</g> : i === 1 ? <g><path d="M-18 -4Q-18 16 0 16Q18 16 18 -4Z" fill="#8a5a33" /><ellipse cy={-4} rx={18} ry={6} fill="#f8f4ea" /><g transform="translate(0 -4)">{w}</g></g> : i === 2 ? <g><path d="M-24 -26H24L18 14H-18Z" fill="#e11d48" /><ellipse cy={-26} rx={24} ry={7} fill="#9f1239" /><g transform="translate(0 -26)">{w}</g></g> : i === 3 ? <g><path d="M-30 -2Q-24 10 0 10Q24 10 30 -2Z" fill="#c2622f" /><ellipse cy={-3} rx={30} ry={7} fill="#8a4420" /><g transform="translate(0 -3)">{w}</g><path d="M-14 -8L-18 -40H18L14 -8Z" fill="#d2703f" /></g> : <g><rect x={-30} y={-56} width={60} height={70} rx={6} fill="#e2e8f0" stroke="#94a3b8" strokeWidth="3" /><path d="M-20 -46H20M-20 -36H20M-20 -26H20" stroke="#94a3b8" strokeWidth="3" /><g transform="translate(0 0)">{w}</g></g> }
function Empty({ onAll }: { onAll: () => void }) {
  const [out, setOut] = useState<Record<number, number>>({})
  const t = useClock((dt) => setOut(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v + dt]))))
  const n = Object.keys(out).length
  return (
    <Stage w={460} h={262} label={`Dadi's garden. ${n} of 5 places are empty`}>
      <Garden floor={170}><Buddy p={DADI} x={220} y={176} s={1} t={t} feel={n === 5 ? 'happy' : 'sad'} wave={n === 5} />
        {SPOTS.map((p, i) => { const k = i in out ? ease(out[i], 0, 0.8) : 0; return <g key={p.name}><g transform={`translate(${p.x} ${p.y}) rotate(${Math.sin(k * Math.PI) * -30})`}><Spot i={i} k={k} /></g>{k > 0 && k < 1 && <path d={`M${p.x - 22} ${p.y}q-20 6 -22 26`} stroke="#6cc3ef" strokeWidth="9" fill="none" strokeLinecap="round" />}{k > 0 && k < 1 && <Grip x={p.x + 24} y={p.y - 14} a={-52} s={0.7} len={170} />}{!(i in out) ? <Hot x={p.x} y={p.y - 8} r={36} label={`Empty the ${p.name}`} onTap={() => { sfx('pour'); setOut({ ...out, [i]: 0 }); if (n === 4) { cheer(); setTimeout(onAll, 1800) } }} /> : null}</g> })}
        {Array.from({ length: 10 - n * 2 }, (_, i) => <Mosquito key={i} x={60 + ((i * 97) % 350)} y={50 + ((i * 53) % 90)} t={t + i} s={0.8} />)}<Pill x={62} y={28} w={92}>{`${n} of 5`}</Pill></Garden>
    </Stage>
  )
}
const ORDER: Stage4[] = ['egg', 'larva', 'pupa', 'adult']
const NAMES = { egg: 'Eggs', larva: 'Tadpole', pupa: 'Froglet', adult: 'Frog' }
const ROUNDS = [
  { todo: 'How does a frog grow up? What is first?', right: 'egg', wrong: 'A frog lays them in the water, in a soft ball.' },
  { todo: 'And then? It has a tail and gills, like a fish.', right: 'larva', wrong: 'It has a tail, but no legs yet.' },
  { todo: 'Now it gets legs, but it still has a tail.', right: 'pupa', wrong: 'Look for legs AND a tail.' },
  { todo: 'And at last?', right: 'adult', wrong: 'The tail is gone, and it breathes with lungs.' },
]
export default function Mosquitoes({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(true)
  const r = useRounds(ROUNDS, () => finish(1), 900)
  const have = r.n + (r.ok ? 1 : 0)
  return (
    <>
      <GardenStrip at={4} />
      <Coach meet={{ 1: MEETS.frog }} step={step} steps={2} todo={step === 0 ? (clip ? 'So many mosquitoes! Where do they come from? Watch!' : 'They need still water. Find it all and empty it!') : ROUNDS[r.n].todo} hint={step === 0 ? 'Tap the dashed circles.' : ROUNDS[r.n].wrong} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && clip && <MozClip onEnd={() => setClip(false)} />}
        {step === 0 && !clip && <Empty onAll={() => finish(0)} />}
        {step === 1 && (
          <>
            <Stage w={460} h={170} label={`${have} of 4 are in order`}><Garden floor={110}>{ORDER.map((id, i) => { const x = 62 + i * 112; return <g key={id}><circle cx={x} cy={76} r={44} fill="#fff" opacity={i < have ? 1 : 0.55} stroke={i < have ? '#16a34a' : '#94a3b8'} strokeWidth="4" strokeDasharray={i < have ? undefined : '8 6'} />{i < have ? <g transform={`translate(${x} 76)`}><Frog id={id} /></g> : <Txt x={x} y={88} size={34} fill="#94a3b8">?</Txt>}{i < 3 && <path d={`M${x + 48} 76h12m-6 -6l6 6l-6 6`} stroke="#334155" strokeWidth="3.6" fill="none" strokeLinecap="round" />}{i < have && <Txt x={x} y={148} size={17}>{NAMES[id]}</Txt>}</g> })}</Garden></Stage>
            {!done && <Cards cols={4} {...r.cards((['adult', 'larva', 'egg', 'pupa'] as const).map((id) => ({ id, name: NAMES[id], on: ORDER.indexOf(id) < have, art: <Frog id={id} /> })))} />}
          </>
        )}
      </Coach>
    </>
  )
}
