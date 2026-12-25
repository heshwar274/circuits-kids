import { useState } from 'react'
import { Paint } from '../art/Nature'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { mix } from '../game/ease'
import { beep, cheer } from '../game/sounds'
import { Cards, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useRounds } from '../game/useRounds'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import type { LevelProps } from '../types'
import { FacesClip } from './clips'
import { Bindu, Bits, DropStrip } from './parts'

// 🧊 Level 1, one idea: ice, water and vapour are the same water. Heat it and cool it; then find each one by what it can do.

const RESULTS: Result[] = [
  { rule: 'Ice ⇄ water ⇄ vapour', saw: 'You cooled Bindu to ice and heated Bindu to vapour. The bits stayed the same!', means: 'At 0 degrees ice melts. At 100 degrees water boils. Only heat goes in or out.' },
  { rule: 'Solid · liquid · gas', saw: 'Ice keeps its shape, water flows, vapour goes everywhere.', means: 'These are the three states: ice is a solid, water is a liquid, and vapour is a gas.' },
]
const TODO = { ice: 'Bindu is water now. Make Bindu ice!', gas: 'Brr! Now make Bindu vapour. How?', clip: 'Watch the bits inside.' }
const TEMPS = [-10, 25, 60, 105]
function Lab({ goal, onIce, onGas }: { goal: string; onIce: () => void; onGas: () => void }) {
  const [at, setAt] = useState(1)
  const [v, setV] = useState(25)
  const t = useClock((dt) => {
    const aim = TEMPS[at]
    if (v === aim) return
    const n = Math.abs(aim - v) < 45 * dt ? aim : v + Math.sign(aim - v) * 45 * dt
    setV(n)
    if (n !== aim) return
    if (at === 0 && goal === 'ice') { beep(); onIce() }
    if (at === 3 && goal === 'gas') { cheer(); setTimeout(onGas, 1200) }
  })
  const heat = v < 0 ? 0 : v < 4 ? v / 4 : v < 98 ? 1 : Math.min(2, 1 + (v - 98) / 5)
  const state = heat < 0.5 ? 'ice' : heat < 1.5 ? 'water' : 'vapour'
  return (
    <>
      <Stage w={460} h={262} label={`Bindu is ${state}. ${Math.round(v)} degrees`}>
        <Paint /><rect width={460} height={262} fill="url(#i2-wall)" /><rect y={222} width={460} height={40} fill="url(#i2-floor)" />
        <rect x={168} y={18} width={274} height={196} rx={16} fill="#0d2a4d" stroke="#9fb9c9" strokeWidth="5" /><Bits x={172} y={22} w={266} h={190} heat={heat} t={t} />
        <Bindu x={62} y={142} s={1.3} t={t} as={state} feel={state === 'water' ? 'happy' : 'wow'} /><Pill x={64} y={36} w={104}>{state}</Pill>
        <rect x={16} y={200} width={98} height={36} rx={18} fill={v < 1 ? '#38a3e8' : v > 90 ? '#e11d48' : '#0f766e'} /><Txt x={65} y={225} size={20} fill="#fff">{`${Math.round(v)} °C`}</Txt>
        {at === 3 || v < TEMPS[at] ? [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${210 + i * 48} 246Q${202 + i * 48} 232 ${210 + i * 48} ${218 - Math.sin(t * 12 + i) * 3}Q${218 + i * 48} 232 ${210 + i * 48} 246Z`} fill="#ff8a2a" />) : at === 0 && [0, 1, 2, 3, 4].map((i) => <path key={i} d="M0 -9V9M-8 -5L8 5M-8 5L8 -5" stroke="#38a3e8" strokeWidth="3" strokeLinecap="round" transform={`translate(${210 + i * 48} 236)`} />)}
      </Stage>
      <Cards cols={2} items={[{ id: 'heat', name: 'Heat it', art: <path d="M0 24Q-22 20 -16 -2Q-10 4 -8 -4Q-6 -20 4 -28Q2 -12 12 -4Q24 12 0 24Z" fill="#ff8a2a" /> }, { id: 'cool', name: 'Cool it', art: <path d="M0 -26V26M-22 -13L22 13M-22 13L22 -13" stroke="#38a3e8" strokeWidth="6" strokeLinecap="round" /> }]} onPick={(id) => setAt(Math.max(0, Math.min(3, at + (id === 'heat' ? 1 : -1))))} />
    </>
  )
}
const ROUNDS = [
  { todo: 'Which one keeps its shape on a plate?', right: 'ice', wrong: 'It must stay hard and keep its shape. Think of the freezer.' },
  { todo: 'Which one flows and takes the shape of the glass?', right: 'water', wrong: 'It flows down and fills the glass from the bottom. You drink it!' },
  { todo: 'Which one goes everywhere in the room, and you cannot see it?', right: 'vapour', wrong: 'You cannot see it, and its bits fly on their own.' },
]
export default function Faces({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [part, setPart] = useState<keyof typeof TODO>('ice')
  const t = useClock()
  const r = useRounds(ROUNDS, () => finish(1))
  return (
    <>
      <DropStrip at={0} />
      <Coach step={step} steps={2} todo={step === 0 ? TODO[part] : ROUNDS[r.n].todo} hint={step === 0 ? 'Cool it for ice. Heat it again and again for vapour.' : ROUNDS[r.n].wrong} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && part !== 'clip' && <Lab goal={part} onIce={() => setPart('gas')} onGas={() => setPart('clip')} />}
        {step === 0 && part === 'clip' && <FacesClip onEnd={() => finish(0)} />}
        {step === 1 && (
          <>
            <Stage w={460} h={200} label={ROUNDS[r.n].todo}><Paint /><rect width={460} height={200} fill="url(#i2-wall)" /><rect y={164} width={460} height={40} fill="url(#i2-floor)" />
              {r.n === 0 ? <g><ellipse cx={230} cy={164} rx={110} ry={16} fill="#fff" stroke="#cbd5e1" strokeWidth="3" />{r.ok && <Bindu x={230} y={132} s={1.4} t={t} as="ice" />}</g> : r.n === 1 ? <g>{r.ok && <path d="M186 90L192 170H268L274 90Z" fill="#4fb4e8" />}<path d="M178 40L190 174H270L282 40" fill="#e8f6fd" opacity="0.5" stroke="#9fb9c9" strokeWidth="4" />{r.ok && <Bindu x={230} y={124} s={0.9} t={t} />}</g> : <g><rect x={90} y={20} width={280} height={148} fill="none" stroke="#9fb9c9" strokeWidth="4" rx={6} />{r.ok && [0, 1, 2, 3, 4].map((i) => <Bindu key={i} x={mix(130, 330, (i * 0.618 + 0.1) % 1)} y={56 + ((i * 0.75) % 1) * 80} s={0.6} t={t + i} as="vapour" />)}</g>}
            </Stage>
            {!done && <Cards disabled={r.ok} items={(['ice', 'water', 'vapour'] as const).map((id) => ({ id, name: { ice: 'Ice', water: 'Water', vapour: 'Vapour' }[id], on: r.ok && ROUNDS[r.n].right === id, art: <Bindu x={0} y={0} s={0.72} as={id} /> }))} onPick={r.pick} />}
          </>
        )}
      </Coach>
    </>
  )
}
