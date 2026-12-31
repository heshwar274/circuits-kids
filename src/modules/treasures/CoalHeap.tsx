import { useState } from 'react'
import type { ReactNode } from 'react'
import { Paint, Tree } from '../art/Nature'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix } from '../game/ease'
import { sfx } from '../game/sfx'
import { cheer } from '../game/sounds'
import { Cards, Go, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useRounds } from '../game/useRounds'
import { useSteps } from '../game/useSteps'
import { Stage } from '../kit'
import type { LevelProps } from '../types'
import { CoalClip } from './clips'
import { Coal, Smoke, TownStrip } from './parts'
import { MEETS } from './meet'

// ⚫ Level 3, one idea: coal and oil took millions of years, so they run out. The student makes coal layer by layer, sees the village burn
// it in a moment, and then answers three questions.

const RESULTS: Result[] = [
  { rule: 'Coal is an old, old forest', saw: 'You put mud on the fallen trees four times. The weight pressed them to coal.', means: 'Coal, petroleum and natural gas come from living things of long ago. They are called fossil fuels.' },
  { rule: 'Burnt is gone', saw: 'The heap was burnt after 40 years. New coal needs millions of years.', means: 'Things that run out are called exhaustible. So use only a little of them.' },
]
function Press({ onCoal }: { onCoal: () => void }) {
  const [n, setN] = useState(0)
  const [s, setS] = useState(1)
  useClock((dt) => { if (s < 1) setS(Math.min(1, s + dt * 1.6)) })
  const lay = n - 1 + ease(s, 0, 1) // how many layers lie on it
  const c = Math.max(0, lay) / 4
  const top = 206 - Math.max(0, lay) * 34
  return (
    <>
      <Stage w={460} h={250} label={`${n} of 4 layers of mud lie on the old trees`}>
        <Paint /><rect width={460} height={250} fill="url(#i2-day)" /><rect y={224} width={460} height={30} fill="#5b6472" />
        <rect y={mix(196, 206, c)} width={460} height={mix(28, 18, c)} fill={c > 0.95 ? '#1f2937' : c > 0.6 ? '#4a3524' : '#7a5a34'} />{c < 0.9 ? Array.from({ length: 6 }, (_, i) => <g key={i} opacity={1 - c} transform={`rotate(${i % 2 ? 84 : -84} ${60 + i * 68} 214)`}><Tree x={60 + i * 68} y={214} grow={0.62} neem={i % 2 === 0} /></g>) : Array.from({ length: 9 }, (_, i) => <Coal key={i} x={26 + i * 51} y={214} s={0.7} />)}
        {Array.from({ length: n }, (_, i) => { const k = i === n - 1 ? ease(s, 0, 1) : 1; return <rect key={i} y={mix(-40, 172 - i * 34, k)} width={460} height={34} fill={['#a8794a', '#8f6238', '#b98a56', '#99703f'][i]} /> })}
        {n === 4 && s >= 1 && <><Pill x={230} y={214} w={90} fill="#ffd23f">coal!</Pill></>}{n > 0 && <Pill x={230} y={Math.max(24, top - 30)} w={232}>{`${n * 75} million years`}</Pill>}
      </Stage>
      {n < 4 && <Go disabled={s < 1} onClick={() => { sfx('thump+dig@0.1'); setN(n + 1); setS(0); if (n === 3) { setTimeout(cheer, 700); setTimeout(onCoal, 2000) } }}>⬇️ Put mud on it</Go>}
    </>
  )
}
const ROUNDS: { todo: string; right: string; wrong: string; items: { id: string; name: string; art: ReactNode }[] }[] = [
  { todo: 'The coal is all burnt! How long does the Earth need to make new coal?', right: 'mio', wrong: 'Think of the four layers of mud: how many years did they need?', items: [{ id: 'week', name: 'Next week' }, { id: 'hundred', name: 'In 100 years' }, { id: 'mio', name: 'In millions of years' }].map((x, i) => ({ ...x, art: <g>{Array.from({ length: [1, 3, 9][i] }, (_, j) => <rect key={j} x={-24 + (j % 3) * 17} y={-22 + Math.floor(j / 3) * 15} width={14} height={12} rx={3} fill={['#86c95e', '#ffb02e', '#e11d48'][i]} />)}</g> })) },
  { todo: 'A scooter runs on petrol. Where does petrol come from?', right: 'oil', wrong: 'People pump it up from deep under the ground, and it is black and thick.', items: [{ id: 'water', name: 'From the river', art: <path d="M-30 -6q15 -12 30 0t30 0M-30 12q15 -12 30 0t30 0" stroke="#38a3e8" strokeWidth="7" fill="none" /> }, { id: 'oil', name: 'From oil in the rock', art: <g><rect x={-30} y={-2} width={60} height={26} rx={4} fill="#8b97a6" /><path d="M0 -28Q18 -4 12 8Q0 18 -12 8Q-18 -4 0 -28Z" fill="#111827" /></g> }, { id: 'milk', name: 'From a plant', art: <Tree x={0} y={26} grow={0.6} /> }] },
  { todo: 'How can the coal last longer?', right: 'less', wrong: 'Every fan and every lamp in an empty room burns coal in the power station.', items: [{ id: 'more', name: 'Burn it faster', art: <path d="M-20 24Q-24 -8 0 -28Q24 -8 20 24Z" fill="#ff8a2a" /> }, { id: 'less', name: 'Switch things off', art: <g><rect x={-18} y={-26} width={36} height={50} rx={6} fill="#fff" stroke="#94a3b8" strokeWidth="4" /><rect x={-7} y={-2} width={14} height={18} rx={3} fill="#e11d48" /></g> }, { id: 'hide', name: 'Hide the heap', art: <path d="M-30 20Q0 -40 30 20Z" fill="#94a3b8" /> }] },
]
export default function CoalHeap({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(false)
  const t = useClock()
  const r = useRounds(ROUNDS, () => finish(1))
  const q = ROUNDS[r.n]
  const size = [0, 0, 0.7][r.n]
  return (
    <>
      <TownStrip at={2} />
      <Coach meet={{ 1: MEETS.fuel }} step={step} steps={2} todo={step === 0 ? (clip ? 'And this is how it really was. Watch!' : 'How is coal made? Old trees lie in the wet ground. Put mud on them!') : q.todo} hint={step === 0 ? 'Tap the green button four times.' : q.wrong} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && !clip && <Press onCoal={() => setClip(true)} />}
        {step === 0 && clip && <CoalClip onEnd={() => finish(0)} />}
        {step === 1 && (
          <>
            <Stage w={460} h={200} label={q.todo}>
              <Paint /><rect width={460} height={200} fill="url(#i2-day)" /><rect y={160} width={460} height={40} fill="#78c257" />
              {r.n === 1 ? <g transform={`translate(${mix(-60, 230, ease(t % 9, 0, 3))} 150)`}><circle cx={-40} r={17} fill="#1f2937" /><circle cx={42} r={17} fill="#1f2937" /><circle cx={-40} r={7} fill="#cbd5e1" /><circle cx={42} r={7} fill="#cbd5e1" /><path d="M-58 -14Q-56 -38 -30 -40H4L10 -12H28L22 -62H40L46 -58L36 -52L50 -6H-22Q-26 -20 -42 -18Z" fill="#e11d48" /><rect x={-40} y={-50} width={42} height={11} rx={5} fill="#334155" /><Smoke x={-66} y={0} t={t} n={3} /></g>
                : <g><path d="M250 164V92H330V164Z" fill="#94a3b8" /><path d="M262 92L266 34H284L288 92Z" fill="#c2410c" /><rect x={264} y={110} width={16} height={16} fill="#ffd23f" /><rect x={296} y={110} width={16} height={16} fill="#ffd23f" />{(size > 0 || r.n > 0) && <Smoke x={275} y={34} t={t} />}<path d={size ? `M${130 - 60 * size} 164Q130 ${164 - 100 * size} ${130 + 60 * size} 164Z` : 'M80 164Q130 158 180 164Z'} fill="#1f2937" /><Pill x={130} y={30} w={size ? 92 : 172}>{size ? 'coal' : '40 years later'}</Pill></g>}
              {r.ok && <Pill x={400} y={34} w={80} fill="#16a34a" ink="#fff">Yes!</Pill>}
            </Stage>
            {!done && <Cards {...r.cards(q.items.map((c) => ({ ...c, on: r.ok && c.id === q.right })))} />}
          </>
        )}
      </Coach>
    </>
  )
}
