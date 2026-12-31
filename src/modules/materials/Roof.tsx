import { Grip } from '../game/RealParts'
import { useState } from 'react'
import { Room } from '../art/Places'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix } from '../game/ease'
import Hot from '../game/Hot'
import { sfx } from '../game/sfx'
import { beep, cheer, thud } from '../game/sounds'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { ShineClip } from './clips'
import { SchoolStrip } from './School'
import type { Stuff } from './things'

// ✨ Level 1, one idea: metals shine when they are clean (lustre). Four dirty sheets from the yard: rub them, find the metals. Then pour
// water on three roofs: which one keeps the rain out?

const RESULTS: Result[] = [
  { rule: 'Clean metal shines', saw: 'You rubbed four dirty sheets. Iron and copper began to shine. Wood and card did not.', means: 'This shine is called lustre. Most metals have it. Dirt and rust hide it.' },
  { rule: 'The roof is made of metal', saw: 'Water went through straw and card. It ran off the metal sheet.', means: 'Metal does not let water in. So metal is good for the roof.' },
]
const TODO = { rub: 'All sheets are dirty. Which ones are metal? Rub each one clean!', find: 'Two sheets shine now. Tap the two metals!', clip: 'Watch why metal shines.' }
const SHEETS: { id: Stuff; name: string; metal?: boolean }[] = [{ id: 'wood', name: 'Sheet 1' }, { id: 'iron', name: 'Sheet 2', metal: true }, { id: 'card', name: 'Sheet 3' }, { id: 'copper', name: 'Sheet 4', metal: true }]
const FLAT = 'M-46 16L-26 -24H46L28 16Z'
const LOOK: Partial<Record<Stuff, string>> = { wood: '#c08a54', iron: 'url(#i2-steel)', card: '#dcb27c', copper: '#d9793c' }
const Sheet = ({ id, x, y }: { id: Stuff; x: number; y: number }) => <g transform={`translate(${x} ${y})`}><ellipse cy={24} rx={46} ry={6} fill="#10240f" opacity="0.14" /><path d={FLAT} fill={LOOK[id]} /><path d="M-46 16H28V22H-46ZM28 16L46 -24V-18L28 22Z" fill="#000" opacity="0.22" /><path d="M-46 16H28V22H-46ZM28 16L46 -24V-18L28 22Z" fill={LOOK[id]} opacity="0.7" />{id === 'wood' && <path d="M-38 4Q0 -4 32 6M-32 -10Q4 -18 38 -8" stroke="#8a5a33" strokeWidth="2.4" fill="none" />}{id === 'card' && <path d="M-42 8H31M-36 -4H36M-30 -16H42" stroke="#b98a55" strokeWidth="1.6" strokeDasharray="7 4" />}</g>
function Rub({ find, onRubbed, onFound }: { find: boolean; onRubbed: () => void; onFound: () => void }) {
  const [clean, setClean] = useState<Record<string, number>>({})
  const [got, setGot] = useState<string[]>([])
  const { miss } = useScore()
  const busy = Object.values(clean).some((v) => v < 1)
  const t = useClock((dt) => {
    if (!busy) return
    const now = Object.fromEntries(Object.entries(clean).map(([k, v]) => [k, Math.min(1, v + dt / 1.3)]))
    setClean(now)
    if (Object.keys(now).length === 4 && Object.values(now).every((v) => v >= 1)) onRubbed()
  })
  const tap = (s: (typeof SHEETS)[number]) => {
    if (!find) {
      sfx('rub')
      return setClean({ ...clean, [s.id]: 0 })
    }
    if (!s.metal) {
      thud()
      return miss('That sheet did not shine after rubbing. So it is not metal.')
    }
    beep()
    const all = [...got, s.id]
    setGot(all)
    if (all.length < 2) return
    cheer()
    onFound()
  }
  return (
    <Stage w={460} h={250} label="Four sheets on a table">
      <Room floor={150} shelf={false}>
        {SHEETS.map((s, i) => {
          const x = 62 + i * 112
          const k = clean[s.id] ?? 0
          const on = got.includes(s.id)
          return (
            <g key={s.id}>
              <Sheet id={s.id} x={x} y={156} />
              {k < 1 && <g opacity={1 - k}><path d={FLAT} transform={`translate(${x} 156)`} fill="#6d5a48" />{[[-22, 16], [6, -2], [20, 12], [-6, 6]].map(([a, b]) => <circle key={a} cx={x + a} cy={146 + b} r={5} fill="#54432f" />)}</g>}
              {k > 0 && k < 1 && <g transform={`translate(${x + Math.sin(k * 26) * 26} ${150})`}><rect x={-20} y={-13} width={40} height={26} rx={9} fill="#0f8bd8" /><rect x={-14} y={-8} width={28} height={8} rx={4} fill="#fff" opacity="0.4" /><Grip x={2} y={-6} a={-64} len={150} /></g>}
              {k >= 1 && s.metal && [0, 1].map((j) => <path key={j} d="M0 -11L3 -3L11 0L3 3L0 11L-3 3L-11 0L-3 -3Z" fill="#fff" transform={`translate(${x - 18 + j * 36} ${132 + j * 26}) scale(${0.7 + Math.abs(Math.sin(t * 3 + j)) * 0.6})`} />)}
              <Txt x={x} y={222} size={17}>{k >= 1 ? { wood: 'Wood', iron: 'Iron', card: 'Card', copper: 'Copper' }[s.id as 'wood'] : s.name}</Txt>
              {on && <g><circle cx={x + 38} cy={112} r={13} fill="#16a34a" /><path d={`M${x + 32} 112l4 5l8 -9`} stroke="#fff" strokeWidth="3.4" fill="none" strokeLinecap="round" /></g>}
              {!busy && !on && (find || !(s.id in clean)) && <Hot x={x} y={154} r={46} label={`${find ? 'Choose' : 'Rub'} sheet ${i + 1}`} onTap={() => tap(s)} />}
            </g>
          )
        })}
      </Room>
    </Stage>
  )
}
const ROOFS = [{ id: 'straw', name: 'Straw', c: '#d9ad55' }, { id: 'card', name: 'Card', c: '#c9975e' }, { id: 'iron', name: 'Metal', c: '#aab6c4' }]
function Pour({ onAll }: { onAll: () => void }) {
  const [wet, setWet] = useState<Record<string, number>>({})
  useClock((dt) => {
    const all = Object.values(wet)
    if (all.length === 3 && Math.min(...all) < 2.8 && Math.min(...all) + dt >= 2.8) { cheer(); onAll() }
    setWet(Object.fromEntries(Object.entries(wet).map(([k, v]) => [k, v + dt])))
  })
  return (
    <Stage w={460} h={262} label="Three small roofs, and a book under each one">
      <Room floor={206} shelf={false}>
        {ROOFS.map((r, i) => {
          const x = 80 + i * 150
          const s = wet[r.id]
          const metal = r.id === 'iron'
          const k = s === undefined ? 0 : ease(s, 0.6, 1.8)
          return (
            <g key={r.id}>
              <path d={`M${x - 46} 130V212M${x + 46} 130V212`} stroke="#8a5a33" strokeWidth="6" /><path d={`M${x - 62} 136L${x} 100L${x + 62} 136L${x + 58} 146L${x} 113L${x - 58} 146Z`} fill={metal ? 'url(#i2-steel)' : r.c} />
              {!metal && k > 0 && <path d={`M${x - 30} 126L${x} 108L${x + 30} 126L${x} 116Z`} fill="#4b3a26" opacity={k * 0.7} />}
              <g transform={`translate(${x} 206)`}><rect x={-20} y={-8} width={40} height={10} rx={2} fill="#fff" /><rect x={-20} y={-13} width={40} height={6} rx={2} fill={metal || k < 0.5 ? '#e11d48' : '#7a4a5a'} />{!metal && k > 0.6 && <path d="M-26 4Q0 -2 26 4Q0 12 -26 4Z" fill="#38a3e8" opacity="0.7" />}</g>
              {s !== undefined && s < 2.6 && <g><g transform={`translate(${x + 26} 48) rotate(${-mix(0, 62, ease(s, 0, 0.4))})`}><path d="M-15 -14H15L11 18H-11Z" fill="#0f8bd8" /></g><Grip x={x + 36} y={52} a={-38} s={0.8} len={110} />{[0, 1, 2, 3, 4].map((j) => { const f = (s * 2.2 + j / 5) % 1; return s > 0.4 && <circle key={j} cx={x + 2} cy={mix(52, 104, f)} r={4} fill="#38a3e8" /> })}{metal ? [0, 1, 2, 3].map((j) => { const f = (s * 1.6 + j / 4) % 1; return s > 0.7 && [-1, 1].map((d) => <circle key={`${j}${d}`} cx={x + d * mix(4, 72, f)} cy={mix(104, 144, f) + Math.max(0, f - 0.9) * 300} r={3.6} fill="#38a3e8" />) }) : [0, 1, 2, 3, 4, 5].map((j) => { const f = (s * 1.7 + j / 6) % 1; return s > 1 && <circle key={j} cx={x - 20 + j * 8} cy={mix(122, 196, f)} r={3.4} fill="#38a3e8" /> })}</g>}
              {s !== undefined && s > 2 && <g><rect x={x - 32} y={60} width={64} height={30} rx={15} fill={metal ? '#16a34a' : '#e11d48'} /><Txt x={x} y={81} size={17} fill="#fff">{metal ? 'dry' : 'wet'}</Txt></g>}
              <Txt x={x} y={240} size={18}>{r.name}</Txt>
              {s === undefined && <Hot x={x} y={124} r={46} label={`Pour water on the ${r.name.toLowerCase()} roof`} onTap={() => { sfx(r.id === 'iron' ? 'pour+plate' : 'pour'); setWet({ ...wet, [r.id]: 0 }) }} />}
            </g>
          )
        })}
      </Room>
    </Stage>
  )
}
export default function Roof({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [part, setPart] = useState<keyof typeof TODO>('rub')
  return (
    <>
      <SchoolStrip at={0} />
      <Coach step={step} steps={2} todo={step === 0 ? TODO[part] : 'Which roof keeps the book dry? Pour water on all three.'} hint="Tap the dashed circles." result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && part !== 'clip' && <Rub find={part === 'find'} onRubbed={() => setPart('find')} onFound={() => setTimeout(() => setPart('clip'), 1300)} />}
        {step === 0 && part === 'clip' && <ShineClip onEnd={() => finish(0)} />}
        {step === 1 && <Pour onAll={() => finish(1)} />}
      </Coach>
    </>
  )
}
