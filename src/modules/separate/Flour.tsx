import { Grip } from '../game/RealParts'
import { RANI } from './cast'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { Paint } from '../art/Nature'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { mix } from '../game/ease'
import { sfx } from '../game/sfx'
import { cheer, thud } from '../game/sounds'
import { Cards, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useRounds } from '../game/useRounds'
import { useSteps } from '../game/useSteps'
import { Stage } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { HolesClip } from './clips'
import { Husk, RotiStrip, Yard } from './parts'
import { MEETS } from './meet'

// 🥣 Level 2, one idea: a sieve sorts by size. Choose the holes, shake and see what falls; then say what stays on top in three more sieves.

const RESULTS: Result[] = [
  { rule: 'Small falls, big stays', saw: 'With middle holes only the flour fell into the bowl. Stones and husk stayed on top.', means: 'This is called sieving. It sorts things by their size.' },
  { rule: 'A sieve is everywhere', saw: 'Sand, tea and pasta: the big pieces always stayed on top.', means: 'The holes must be smaller than the thing that should stay.' },
]
const SIEVES = [{ id: 'fine', name: 'Tiny holes', gap: 3, wrong: 'The holes are too small. Even the flour stays on top.' }, { id: 'mid', name: 'Middle holes', gap: 7, wrong: '' }, { id: 'big', name: 'Big holes', gap: 15, wrong: 'The holes are too big. Husk and little stones fall into the flour!' }]
const Mesh = ({ gap }: { gap: number }) => <g><ellipse rx={26} ry={22} fill="#fff" stroke="#8a5a33" strokeWidth="6" />{Array.from({ length: Math.floor(40 / (gap + 2)) }, (_, i) => { const a = -18 + i * (gap + 2); return <path key={i} d={`M${a} -16V16M-20 ${a * 0.8}H20`} stroke="#64748b" strokeWidth="1.6" /> })}</g>
function Shake({ onRight }: { onRight: () => void }) {
  const [id, setId] = useState('')
  const [s, setS] = useState(0)
  const { miss } = useScore()
  const v = SIEVES.find((x) => x.id === id)
  const t = useClock((dt) => {
    if (!v || s >= 3) return
    if (Math.floor(s / 0.6) !== Math.floor((s + dt) / 0.6)) sfx('sand')
    setS(s + dt)
    if (s + dt < 3) return
    if (id === 'mid') { cheer(); return setTimeout(onRight, 900) }
    thud()
    miss(v.wrong)
  })
  const busy = !!v && s < 3
  const k = v ? Math.min(1, s / 2.8) : 0
  const flour = id === 'fine' ? 0 : k
  const junk = id === 'big' ? k : 0
  const sh = busy ? Math.sin(t * 22) * 9 : 0
  return (
    <>
      <Stage w={460} h={262} label={v ? `${v.name}: the sieve shakes` : 'Flour with husk and stones, and an empty bowl'}>
        <Yard floor={216}>
          <path d="M140 188Q146 236 180 238H280Q314 236 320 188Z" fill="url(#i2-steel)" /><ellipse cx={230} cy={188} rx={90} ry={14} fill="#aab6c4" />{flour > 0 && <path d={`M${230 - 84 * flour} 190Q230 ${190 - 48 * flour} ${230 + 84 * flour} 190Q230 204 ${230 - 84 * flour} 190Z`} fill="#fffaf0" />}
          {junk > 0 && [[196, 176], [250, 170], [226, 164], [272, 180]].map(([a, b], i) => i / 4 < junk && (i % 2 ? <circle key={a} cx={a} cy={b} r={6} fill="#7d8896" /> : <Husk key={a} x={a} y={b} a={i * 50} s={1.8} />))}
          {busy && Array.from({ length: 22 }, (_, i) => { const f = (t * 1.5 + ((i * 0.618) % 1)) % 1; return id !== 'fine' && <circle key={i} cx={160 + ((i * 0.75) % 1) * 140 + sh} cy={mix(112, 180, f)} r={3} fill="#fffaf0" /> })}
          <g transform={`translate(${230 + sh} 96)`}><path d={`M${-84 * (1 - flour * 0.75)} -2Q0 ${-46 * (1 - flour * 0.8)} ${84 * (1 - flour * 0.75)} -2Z`} fill="#fffaf0" />{[[-50, -10], [-14, -22], [30, -18], [58, -8]].map(([a, b], i) => (i / 4 >= junk) && <circle key={a} cx={a} cy={mix(b, -8, flour)} r={8} fill="#7d8896" />)}{[[-34, -16], [8, -28], [46, -14], [-64, -6]].map(([a, b], i) => i / 4 >= junk && <Husk key={a} x={a} y={mix(b, -7, flour)} a={i * 40} s={2} />)}<rect x={-104} y={-22} width={12} height={34} rx={5} fill="#8a5a33" /><rect x={92} y={-22} width={12} height={34} rx={5} fill="#8a5a33" /><path d="M-94 6H94" stroke="#64748b" strokeWidth="5" strokeDasharray={v ? `${Math.max(4, 14 - v.gap * 0.6)} ${v.gap}` : '10 4'} /><Grip x={-99} y={-4} a={172} s={0.95} len={150} sleeve={RANI.jersey} skin={RANI.skin} /><Grip x={99} y={-4} a={8} s={0.95} len={150} sleeve={RANI.jersey} skin={RANI.skin} /></g>
        </Yard>
      </Stage>
      <Cards disabled={busy || (id === 'mid' && s >= 3)} items={SIEVES.map((x) => ({ id: x.id, name: x.name, on: id === x.id, art: <Mesh gap={x.gap} /> }))} onPick={(x) => { sfx('sand'); setId(x); setS(0) }} />
    </>
  )
}
const pebble = <g><circle cx={-10} cy={4} r={12} fill="#7d8896" /><circle cx={12} cy={-4} r={14} fill="#94a3b8" /></g>
const ROUNDS: { todo: string; right: string; wrong: string; big: ReactNode; small: string; choices: { id: string; name: string; art: ReactNode }[] }[] = [
  { todo: 'A builder sieves sand with pebbles. What stays on top?', right: 'big', wrong: 'Which one is too big for the holes?', big: pebble, small: '#e0b25c', choices: [{ id: 'small', name: 'Sand', art: <path d="M-28 18Q0 -26 28 18Z" fill="#e0b25c" /> }, { id: 'big', name: 'Pebbles', art: pebble }] },
  { todo: 'Mum pours tea through a strainer. What stays in the strainer?', right: 'big', wrong: 'The tea runs through. What is too big to run through?', big: <g fill="#3b2415"><path d="M-14 2q8 -10 16 0q-8 6 -16 0ZM4 -8q8 -8 16 0q-8 6 -16 0ZM2 10q8 -8 16 0q-8 6 -16 0Z" /></g>, small: '#b8692e', choices: [{ id: 'small', name: 'Tea', art: <path d="M-18 -16H18L13 20H-13Z" fill="#b8692e" /> }, { id: 'big', name: 'Tea leaves', art: <g fill="#3b2415" transform="scale(1.4)"><path d="M-14 2q8 -10 16 0q-8 6 -16 0ZM2 -8q8 -8 16 0q-8 6 -16 0ZM2 10q8 -8 16 0q-8 6 -16 0Z" /></g> }] },
  { todo: 'You want only the big peas. How big must the holes of the sieve be?', right: 'mid', wrong: 'The small peas must fall, and the big ones must stay.', big: <circle r={13} fill="#4ea62b" />, small: '#86c95e', choices: [{ id: 'mid', name: 'Between both sizes', art: <Mesh gap={7} /> }, { id: 'huge', name: 'Bigger than all', art: <Mesh gap={17} /> }] },
]
export default function Flour({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(false)
  const t = useClock()
  const r = useRounds(ROUNDS, () => finish(1))
  const q = ROUNDS[r.n]
  return (
    <>
      <RotiStrip at={1} />
      <Coach meet={{ 0: MEETS.sieve }} step={step} steps={2} todo={step === 0 ? (clip ? 'Watch the holes from very near.' : 'Stones and husk are in the flour. Which sieve cleans it?') : q.todo} hint={step === 0 ? 'The flour must fall through, but nothing else.' : q.wrong} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && !clip && <Shake onRight={() => setClip(true)} />}
        {step === 0 && clip && <HolesClip onEnd={() => finish(0)} />}
        {step === 1 && (
          <>
            <Stage w={460} h={200} label={q.todo}><Paint /><rect width={460} height={200} fill="url(#i2-wall)" /><g transform={`translate(${Math.sin(t * 9) * 4} 0)`}><path d="M90 92H370L340 118H120Z" fill="none" stroke="#8a5a33" strokeWidth="9" strokeLinejoin="round" /><path d="M118 118H342" stroke="#64748b" strokeWidth="6" strokeDasharray="12 8" />{[160, 230, 300].map((x) => <g key={x} transform={`translate(${x} 96)`}>{q.big}</g>)}</g>{Array.from({ length: 26 }, (_, i) => { const f = (t * 0.8 + ((i * 0.618) % 1)) % 1; return <circle key={i} cx={130 + ((i * 0.75) % 1) * 200} cy={mix(124, 200, f)} r={4} fill={q.small} /> })}{r.ok && <Pill x={230} y={36} w={90} fill="#16a34a" ink="#fff">Yes!</Pill>}</Stage>
            {!done && <Cards cols={2} {...r.cards(q.choices.map((c) => ({ ...c, on: r.ok && c.id === q.right })))} />}
          </>
        )}
      </Coach>
    </>
  )
}
