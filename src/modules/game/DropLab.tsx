import { Grip } from './RealParts'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { useScore } from '../score'
import { Paint } from '../art/Nature'
import { Stage, Txt } from '../kit'
import { ease } from './ease'
import Hot from './Hot'
import { beep, cheer, click, thud } from './sounds'
import { useClock } from './useClock'

// 🧪 A real test from the school lab: put a drop of the test liquid on each thing and watch the colour. First every thing
// is tested (tap it), then the student taps those that changed. The task lines come from the level (onTested).

export type Sample = { id: string; name: string; art: ReactNode; turns?: string } // turns: the new colour; none: no change
type Props = { label: string; liquid: string; bottle: string; samples: Sample[]; wrong: string; onTested: () => void; onFound: () => void }

const TIME = 1.7 // seconds for one drop
export default function DropLab({ label, liquid, bottle, samples, wrong, onTested, onFound }: Props) {
  const [since, setSince] = useState<Record<string, number>>({}) // seconds since the drop, for each sample
  const [now, setNow] = useState('')
  const [found, setFound] = useState<string[]>([])
  const { miss } = useScore()
  const t = useClock((dt) => {
    if (!now) return
    const n = since[now] + dt
    setSince({ ...since, [now]: n })
    if (n < TIME) return
    if (samples.find((s) => s.id === now)?.turns) beep()
    setNow('')
    if (Object.keys(since).length === samples.length) onTested()
  })
  const tested = !now && Object.keys(since).length === samples.length
  const goal = samples.filter((s) => s.turns).length
  const x = (i: number) => (460 / samples.length) * (i + 0.5)
  const at = now ? samples.findIndex((s) => s.id === now) : -1
  const tap = (s: Sample) => {
    if (now) return
    if (!tested) {
      if (s.id in since) return
      click()
      setSince({ ...since, [s.id]: 0 })
      return setNow(s.id)
    }
    if (found.includes(s.id) || found.length === goal) return
    if (!s.turns) {
      thud()
      return miss(wrong)
    }
    click()
    const all = [...found, s.id]
    setFound(all)
    if (all.length < goal) return
    cheer()
    onFound()
  }
  const dx = at < 0 ? 230 : x(at)
  const f = at < 0 ? 0 : since[now]
  return (
    <Stage w={460} h={270} label={label}>
      <Paint />
      <rect width={460} height={190} fill="url(#i2-wall)" /><rect y={176} width={460} height={94} fill="url(#i2-floor)" /><rect y={176} width={460} height={5} fill="#fff" opacity="0.6" />
      <g opacity="0.8"><rect x={16} y={24} width={70} height={52} rx={6} fill="#dbe8f3" /><path d="M28 62V44M42 62V36M56 62V50M70 62V40" stroke="#9db4ca" strokeWidth="6" strokeLinecap="round" /></g>
      {samples.map((s, i) => {
        const k = s.id in since ? ease(since[s.id], 0.7, TIME) : 0
        const on = found.includes(s.id)
        return (
          <g key={s.id}>
            <ellipse cx={x(i)} cy={212} rx={48} ry={13} fill="#10240f" opacity="0.15" /><ellipse cx={x(i)} cy={206} rx={48} ry={13} fill="#fff" /><ellipse cx={x(i)} cy={204} rx={40} ry={9} fill="#e6eef5" />
            <g transform={`translate(${x(i)} 182)`}>{s.art}{k > 0 && <ellipse cy={-6} rx={20 * k} ry={13 * k} fill={s.turns ?? bottle} opacity={s.turns ? 0.9 : 0.45} />}{k > 0 && s.turns && <ellipse cx={-6} cy={-10} rx={5 * k} ry={3 * k} fill="#fff" opacity="0.35" />}</g>
            {on && <g><circle cx={x(i) + 34} cy={150} r={13} fill="#16a34a" /><path d={`M${x(i) + 28} 150l4 5l8 -9`} stroke="#fff" strokeWidth="3.4" fill="none" strokeLinecap="round" /></g>}
            <Txt x={x(i)} y={244} size={17}>{s.name}</Txt>
            {!now && !on && (tested || !(s.id in since)) && <Hot x={x(i)} y={182} r={42} label={`${tested ? 'Choose' : 'Test'} ${s.name}`} onTap={() => tap(s)} />}
          </g>
        )
      })}
      {/* the dropper, in your hand */}
      <g transform={`translate(${dx} ${at < 0 ? 92 + Math.sin(t * 2) * 3 : 98}) `}>
        <path d="M-5 0V34L0 44L5 34V0Z" fill="#e8f6fd" stroke="#a8c4d8" strokeWidth="1.4" /><path d="M-4 12V33L0 42L4 33V12Z" fill={bottle} /><rect x={-9} y={-28} width={18} height={29} rx={8} fill="#e11d48" /><rect x={-6} y={-24} width={4} height={18} rx={2} fill="#fff" opacity="0.4" />
        {at >= 0 && f < 0.75 && <path d={`M0 ${46 + f * 30}q6 9 0 13q-6 -4 0 -13Z`} fill={bottle} />}
        <Grip x={0} y={-16} a={-100} s={0.95} len={130} />
      </g>
      <g transform="translate(424 37) scale(0.72)"><path d="M-9 -36H9V-22Q22 -16 22 -4V34H-22V-4Q-22 -16 -9 -22Z" fill={bottle} opacity="0.9" /><rect x={-10} y={-44} width={20} height={10} rx={3} fill="#334155" /></g>
      <rect x={262} y={20} width={138} height={32} rx={16} fill="#fff" /><Txt x={331} y={42} size={17}>{liquid}</Txt>
    </Stage>
  )
}
