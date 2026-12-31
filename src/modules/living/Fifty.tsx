import { useState } from 'react'
import type { ReactNode } from 'react'
import { useFrames } from '../../components/MagnetParts'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix } from '../game/ease'
import { sfx } from '../game/sfx'
import { cheer, click } from '../game/sounds'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { crew } from './cast'
import { Animal, Buddy, Butterfly } from '../art/Creatures'
import { IslandStrip } from './Island'
import { Herb, Maize, Paint, Pumpkin, Shrub, Tree } from '../art/Nature'

// 🌺 Level 5 (boss), one idea: many kinds are safer than one kind. Rohan has planted only mango on six fields, and one
// sickness jumps from mango to mango. Then you plant the fields yourself; the sickness takes the kind there is most of.

type KindId = 'mango' | 'neem' | 'grass' | 'hibiscus' | 'pumpkin' | 'maize'
const KINDS: KindId[] = ['mango', 'neem', 'grass', 'hibiscus', 'pumpkin', 'maize']
const NAMES: Record<KindId, string> = { mango: 'Mango', neem: 'Neem', grass: 'Grass', hibiscus: 'Hibiscus', pumpkin: 'Pumpkin', maize: 'Maize' }
const ENOUGH = 4 // fields that must live
const RESULTS: Result[] = [
  { rule: 'One kind only: danger!', saw: 'Rohan planted only mango. One sickness jumped from tree to tree and took them all.', means: 'A plant sickness mostly jumps to plants of the same kind.' },
  { rule: 'Many kinds are strong', saw: 'You planted many kinds. The sickness took one kind. The others lived, and animals came.', means: 'Many kinds of living things together are called biodiversity. It keeps nature strong.' },
]
const PLACE = [0, 1, 2, 3, 4, 5].map((i) => ({ x: 82 + (i % 3) * 148, y: i < 3 ? 118 : 226 }))
const Dead = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`} stroke="#8b7461" strokeLinecap="round" fill="none"><path d="M0 0Q-2 -18 4 -30" strokeWidth="6" /><path d="M2 -18Q-10 -24 -16 -16M4 -28Q16 -38 22 -28M4 -30Q0 -42 -8 -42" strokeWidth="3" /><path d="M-22 1q6 -5 12 0M10 2q6 -5 12 0" strokeWidth="3" stroke="#a88b6e" /></g>
function Plant({ kind, x, y, t }: { kind: KindId; x: number; y: number; t: number }) {
  const sway = Math.sin(t * 1.8 + x) * 4
  const what: Record<KindId, ReactNode> = {
    mango: <Tree x={x} y={y} grow={0.76} sway={sway} fruit="#ffb01f" />,
    neem: <Tree x={x} y={y} grow={0.76} sway={sway} neem />,
    grass: <>{[-30, -6, 20].map((d) => <Herb key={d} x={x + d} y={y + (d === -6 ? 4 : 0)} grow={0.95} sway={sway} />)}</>,
    hibiscus: <Shrub x={x} y={y} grow={1.05} sway={sway} />,
    pumpkin: <Pumpkin x={x} y={y + 2} grow={1.15} />,
    maize: <Maize x={x} y={y} grow={0.98} sway={sway} />,
  }
  return what[kind]
}
const Germ = ({ x, y, t }: { x: number; y: number; t: number }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 8) * 3}) rotate(${t * 60})`}>
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M0 -12V-19" stroke="#a21caf" strokeWidth="4" strokeLinecap="round" transform={`rotate(${a})`} />)}
    <circle r={14} fill="#d946ef" /><circle cx={-4} cy={-5} r={4} fill="#fff" opacity="0.45" /><g transform={`rotate(${-t * 60})`}><circle cx={-4.5} cy={-1} r={2.2} fill="#3b0764" /><circle cx={4.5} cy={-1} r={2.2} fill="#3b0764" /><path d="M-5 6q5 -5 10 0" stroke="#3b0764" strokeWidth="2" fill="none" strokeLinecap="round" /></g>
  </g>
)

const FIRST = 1.6 // the second when the first plant gets sick
const JUMP = 0.75
// the fields the sickness takes: all of the kind there is most of
const sickOf = (fields: KindId[]) => {
  const most = [...KINDS].sort((a, b) => fields.filter((f) => f === b).length - fields.filter((f) => f === a).length)[0]
  return fields.flatMap((f, i) => (f === most ? [i] : []))
}
function Fields({ fixed, onOver }: { fixed?: boolean; onOver: (alive: number) => void }) {
  const [fields, setFields] = useState<KindId[]>(Array(6).fill('mango'))
  const [run, setRun] = useState(-1) // seconds since the sickness came
  const [t, setT] = useState(0)
  const sick = sickOf(fields)
  const end = FIRST + sick.length * JUMP + 0.8
  const over = run >= end
  const deadNow = (r: number) => Math.max(0, Math.min(sick.length, Math.floor((r - FIRST) / JUMP) + 1))
  const n = run < 0 ? 0 : deadNow(run)
  useFrames((dt) => {
    setT(t + dt)
    if (run < 0 || over) return
    if (deadNow(run + dt) > n) sfx('rustle')
    setRun(run + dt)
    if (run + dt >= end) onOver(6 - sick.length)
  })
  const turn = (i: number) => {
    if (fixed || run >= 0) return
    click()
    setFields(fields.map((k, j) => (j === i ? KINDS[(KINDS.indexOf(k) + 1) % KINDS.length] : k)))
  }
  const from = n > 0 ? PLACE[sick[n - 1]] : { x: 500, y: 30 }
  const to = n < sick.length ? PLACE[sick[n]] : { x: 520, y: 20 }
  const hop = n < sick.length ? ease(run, FIRST + (n - 1) * JUMP + (n ? 0.15 : -0.8), FIRST + n * JUMP) : ease(run, end - 0.7, end)
  const alive = fields.flatMap((k, i) => (sick.includes(i) ? [] : [{ k, ...PLACE[i] }]))
  return (
    <>
      <Stage w={460} h={270} label="Six fields of the island">
        <Paint />
        <rect width={460} height={270} fill="url(#i2-day)" /><rect y={60} width={460} height={210} fill="url(#i2-green)" />
        <path d="M0 62Q60 36 130 54T290 50T460 58V70H0Z" fill="#6cc3a0" />
        {fields.map((k, i) => {
          const { x, y } = PLACE[i]
          const dead = run >= 0 && sick.slice(0, n).includes(i)
          return (
            <g key={i}>
              <path d={`M${x - 68} ${y + 8}L${x - 52} ${y - 14}H${x + 52}L${x + 68} ${y + 8}V${y + 14}Q${x + 68} ${y + 18} ${x + 64} ${y + 18}H${x - 64}Q${x - 68} ${y + 18} ${x - 68} ${y + 14}Z`} fill="#5f3a1c" /><path d={`M${x - 68} ${y + 8}L${x - 52} ${y - 14}H${x + 52}L${x + 68} ${y + 8}Z`} fill={dead ? '#a48c72' : '#a56a38'} />
              {[-4, 2].map((d) => <path key={d} d={`M${x - 58 - d} ${y + d}H${x + 58 + d}`} stroke="#000" opacity="0.1" strokeWidth="2" />)}
              {dead ? <Dead x={x} y={y - 2} /> : <Plant kind={k} x={x} y={y - 2} t={t} />}
              {!fixed && run < 0 && <><g transform={`translate(${x + 54} ${y - 22})`}><circle r={12} fill="#fff" /><path d="M-5 -2A6 6 0 0 1 5 -3M5 2A6 6 0 0 1 -5 3" stroke="#0369a1" strokeWidth="2.6" fill="none" strokeLinecap="round" /><path d="M6 -8V-2H0ZM-6 8V2H0Z" fill="#0369a1" /></g>
                <rect role="button" tabIndex={0} aria-label={`Field ${i + 1}: ${NAMES[k]}. Tap to change`} x={x - 70} y={y - 76} width={140} height={94} fill="#fff" opacity="0" style={{ cursor: 'pointer' }} onClick={() => turn(i)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && turn(i)} /></>}
            </g>
          )
        })}
        {fixed && run < 0 && <Buddy p={crew('rohan')} x={230} y={262} s={0.86} t={t} wave />}
        {run >= 0.3 && !over && <Germ x={mix(from.x, to.x, hop)} y={mix(from.y, to.y, hop) - 40 - Math.sin(hop * Math.PI) * 34} t={t} />}
        {over && alive.map((a, i) => i % 3 === 0 ? <Animal key={i} id="bird" x={a.x + 34} y={a.y + 8} s={0.8} t={t} /> : i % 3 === 1 ? <Butterfly key={i} x={a.x - 30 + Math.sin(t * 1.4) * 14} y={a.y - 46 + Math.sin(t * 2.6) * 8} t={t} /> : <Animal key={i} id="goat" x={a.x - 38} y={a.y + 14} s={0.62} t={t} />)}
        {over && <g><rect x={146} y={6} width={168} height={36} rx={18} fill="#fff" /><Txt x={230} y={31} size={20} fill={alive.length >= ENOUGH ? '#15803d' : '#be123c'}>{alive.length} of 6 alive</Txt></g>}
      </Stage>
      {run < 0 && <button onClick={() => { click(); setRun(0) }} className="min-h-14 w-full rounded-full bg-emerald-600 px-6 py-2 text-xl font-extrabold text-white shadow active:scale-95">🦠 A plant sickness comes</button>}
      {over && !fixed && alive.length < ENOUGH && <button onClick={() => { click(); setRun(-1) }} className="min-h-14 w-full rounded-full border-4 border-white bg-white px-5 py-2 text-xl font-extrabold text-slate-700 shadow active:scale-95">↺ Plant again</button>}
    </>
  )
}

const TOO_FEW = 'Too many fields had the same plant, and the sickness took them all. Plant more kinds!'
export default function Fifty({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(RESULTS.length, onDone)
  const [gone, setGone] = useState(false)
  const [few, setFew] = useState(false)
  const { miss } = useScore()
  const todo = step === 0
    ? gone ? 'All the mango trees are gone!' : 'Rohan planted only mango. A plant sickness comes. Tap the button and watch!'
    : few ? TOO_FEW : 'Your turn! Tap the fields and plant many kinds. Then let the sickness come.'
  return (
    <>
      <IslandStrip at={4} />
      <Coach
        step={step}
        steps={RESULTS.length}
        todo={todo}
        hint={step === 0 ? 'Tap the green button.' : 'Tap a field again and again: the plant changes. Do not leave many of the same.'}
        result={done ? RESULTS[step] : null}
        last="⭐ Finish the level"
        onNext={next}
        patience={step ? 40 : undefined}
      >
        {step === 0 && <Fields key="rohan" fixed onOver={() => { setGone(true); setTimeout(() => finish(0), 2600) }} />}
        {step === 1 && (
          <Fields key="you" onOver={(n) => {
            if (n >= ENOUGH) {
              cheer()
              setTimeout(() => finish(1), 2200)
            } else {
              miss(TOO_FEW)
              setFew(true)
            }
          }} />
        )}
      </Coach>
    </>
  )
}
