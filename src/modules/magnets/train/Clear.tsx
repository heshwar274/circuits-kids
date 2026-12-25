import { useState } from 'react'
import type { ReactNode } from 'react'
import { Country } from '../../art/Places'
import { Digger } from '../../art/Things'
import Coach from '../../game/Coach'
import type { Result } from '../../game/Coach'
import { ease, mix } from '../../game/ease'
import Hot from '../../game/Hot'
import { beep, cheer, click, thud } from '../../game/sounds'
import { useClock } from '../../game/useClock'
import { useSteps } from '../../game/useSteps'
import { Stage, Txt } from '../../kit'
import { useScore } from '../../score'
import type { LevelProps } from '../../types'
import { Beam, TrainStrip } from './Track'

// 🧹 Level 2, one idea: a magnet pulls only things of iron or steel, not every metal. The magnet crane goes over the things that
// lie on the track; then the student says first what will jump up.

type Thing = { id: string; name: string; of: string; iron?: boolean; wrong?: string; art: ReactNode }
const THINGS: Thing[] = [
  { id: 'nail', name: 'Nail', of: 'iron', iron: true, art: <g transform="rotate(24)"><rect x={-24} y={-3} width={42} height={6} fill="#8b97a6" /><path d="M18 -3L28 0L18 3Z" fill="#8b97a6" /><rect x={-28} y={-8} width={6} height={16} rx={2} fill="#6b7686" /></g> },
  { id: 'can', name: 'Can', of: 'aluminium', art: <g transform="rotate(-78)"><rect x={-13} y={-22} width={26} height={44} rx={5} fill="#16a34a" /><rect x={-13} y={-22} width={26} height={5} rx={2} fill="#dfe6ec" /><path d="M-13 0Q0 -9 13 0V8Q0 0 -13 8Z" fill="#fff" /></g> },
  { id: 'spanner', name: 'Spanner', of: 'steel', iron: true, art: <g transform="rotate(-20)"><rect x={-20} y={-4} width={40} height={8} fill="url(#i2-steel)" /><path d="M16 -10H30V-4H22V4H30V10H16Q10 0 16 -10ZM-16 -10H-30V-4H-22V4H-30V10H-16Q-10 0 -16 -10Z" fill="#8b97a6" /></g> },
  { id: 'wire', name: 'Wire', of: 'copper', art: <g fill="none" stroke="#d9742b" strokeWidth="4.4"><circle r={15} /><circle cx={3} cy={2} r={12} /><path d="M14 8L28 14" strokeLinecap="round" /></g> },
  { id: 'wood', name: 'Stick', of: 'wood', art: <g transform="rotate(12)"><rect x={-28} y={-6} width={56} height={12} rx={4} fill="#b98a58" /><path d="M-20 -1h30M-8 3h28" stroke="#8a6038" strokeWidth="1.8" /></g> },
]
const NEXT: Thing[] = [
  { id: 'key', name: 'Key', of: 'steel', iron: true, art: <g transform="rotate(16)"><circle cx={-16} r={10} fill="none" stroke="#7b8798" strokeWidth="6" /><path d="M-6 0H26M16 0v9M24 0v9" stroke="#7b8798" strokeWidth="6" /></g> },
  { id: 'ring', name: 'Ring', of: 'gold', wrong: 'The ring is of gold. A magnet does not pull gold.', art: <g><ellipse cy={4} rx={16} ry={14} fill="none" stroke="#eab308" strokeWidth="6" /><path d="M-6 -12L0 -20L6 -12Z" fill="#7dd3fc" /></g> },
  { id: 'clip', name: 'Paper clip', of: 'steel', iron: true, art: <path d="M-18 6H14Q22 6 22 -1T14 -8H-12Q-18 -8 -18 -3T-12 2H12" fill="none" stroke="#7b8798" strokeWidth="4" strokeLinecap="round" /> },
  { id: 'eraser', name: 'Eraser', of: 'rubber', wrong: 'The eraser is of rubber. A magnet does not pull rubber.', art: <g transform="rotate(-10)"><rect x={-22} y={-10} width={44} height={20} rx={5} fill="#f9a8d4" /><rect x={-22} y={-10} width={22} height={20} rx={5} fill="#38bdf8" /></g> },
  { id: 'spoon', name: 'Spoon', of: 'plastic', wrong: 'The spoon is of plastic. A magnet does not pull plastic.', art: <g transform="rotate(-20)"><ellipse cx={-18} rx={12} ry={8} fill="#a78bfa" /><path d="M-8 0H26" stroke="#a78bfa" strokeWidth="6" strokeLinecap="round" /></g> },
]
const RESULTS: Result[] = [
  { rule: 'A magnet pulls iron and steel', saw: 'The nail and the spanner jumped up. The can, the wire and the stick stayed down.', means: 'Things that a magnet pulls are called magnetic. Iron, nickel and cobalt are magnetic. Steel has iron in it.' },
  { rule: 'Not every metal!', saw: 'The gold ring stayed down. Only the steel key and the steel clip jumped up.', means: 'Gold, copper and aluminium are metals too, but a magnet does not pull them.' },
]

// guess: tap only what will be pulled; otherwise the crane tries each thing that is tapped
function Crane({ things, guess, onAll }: { things: Thing[]; guess?: boolean; onAll: () => void }) {
  const [tried, setTried] = useState<string[]>([])
  const [now, setNow] = useState('')
  const [since, setSince] = useState(0)
  const { miss } = useScore()
  const goal = things.filter((x) => x.iron).length
  const t = useClock((dt) => {
    if (!now) return
    const n = since + dt
    setSince(n)
    if (since < 0.8 && n >= 0.8) (things.find((x) => x.id === now)!.iron ? beep : thud)()
    if (n < 2.2) return
    const all = tried.includes(now) ? tried : [...tried, now]
    setTried(all)
    setNow('')
    setSince(0)
    if (guess ? all.filter((id) => things.find((x) => x.id === id)!.iron).length === goal : all.length === things.length) {
      cheer()
      onAll()
    }
  })
  const x = (i: number) => 52 + i * 89
  const at = things.findIndex((q) => q.id === now)
  const dip = at < 0 ? 0 : ease(since, 0, 0.7) - ease(since, 1.1, 1.9)
  const mx = at < 0 ? 230 : x(at)
  const my = mix(64, 148, dip)
  const tap = (q: Thing) => {
    if (now || tried.includes(q.id)) return
    click()
    if (guess && !q.iron) miss(q.wrong ?? '')
    setNow(q.id)
  }
  return (
    <Stage w={460} h={262} label="The magnet crane over the track">
      <Country ground={150}>
        <rect x={-40} y={22} width={540} height={9} rx={4} fill="url(#i2-yellow)" /><rect x={mx - 20} y={18} width={40} height={18} rx={5} fill="#334155" /><path d={`M${mx} 34V${my - 20}`} stroke="#334155" strokeWidth="4" />
        <Digger x={30} y={158} s={0.5} t={0} /><Beam y={186} h={80} />
        {things.map((q, i) => {
          const gone = q.iron && tried.includes(q.id)
          const up = q.id === now && q.iron ? ease(since, 0.7, 0.85) : 0
          const lift = q.id === now && since > 0.85 ? Math.max(0, 174 - (my + 26)) : up * 6
          return (
            <g key={q.id}>
              {!gone && <g transform={`translate(${x(i)} ${176 - (q.iron ? lift : 0)})`}>{q.art}</g>}
              {gone && <path d={`M${x(i) - 9} 176l7 8l13 -16`} stroke="#16a34a" strokeWidth="6" fill="none" strokeLinecap="round" />}
              <Txt x={x(i)} y={218} size={16}>{q.name}</Txt><Txt x={x(i)} y={240} size={15} fill={q.iron ? '#be123c' : '#475569'}>{!guess || tried.includes(q.id) ? q.of : '?'}</Txt>
              {!now && !tried.includes(q.id) && <Hot x={x(i)} y={176} r={34} label={`${guess ? 'Choose' : 'Test'} the ${q.name.toLowerCase()}`} onTap={() => tap(q)} />}
            </g>
          )
        })}
        <g transform={`translate(${mx} ${my})`}><path d="M-26 -20H26V14H10V-4H-10V14H-26Z" fill="#e11d48" /><rect x={-26} y={8} width={16} height={12} fill="#e8edf3" /><rect x={10} y={8} width={16} height={12} fill="#e8edf3" /><path d="M-20 -14H20" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.4" />{dip > 0.6 && <path d={`M-18 ${26 + (t * 20) % 6}v8M18 ${26 + (t * 20) % 6}v8`} stroke="#facc15" strokeWidth="3" strokeLinecap="round" />}</g>
      </Country>
    </Stage>
  )
}

export default function Clear({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  return (
    <>
      <TrainStrip at={1} />
      <Coach step={step} steps={2} todo={step === 0 ? 'Things lie on the track! Tap each one and see: can the magnet lift it?' : 'New things! Tap only the two that the magnet will lift.'} hint={step === 0 ? 'Tap the dashed circles.' : 'Which two things are of iron or steel?'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 ? <Crane key={0} things={THINGS} onAll={() => finish(0)} /> : <Crane key={1} things={NEXT} guess onAll={() => finish(1)} />}
      </Coach>
    </>
  )
}
