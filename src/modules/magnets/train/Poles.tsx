import { useState } from 'react'
import { Paint } from '../../art/Nature'
import { Magnet } from '../../art/Things'
import Coach from '../../game/Coach'
import type { Result } from '../../game/Coach'
import { ease, mix } from '../../game/ease'
import Hot from '../../game/Hot'
import { sfx } from '../../game/sfx'
import { beep, cheer } from '../../game/sounds'
import { useClock } from '../../game/useClock'
import { useSteps } from '../../game/useSteps'
import { Stage, Txt } from '../../kit'
import type { LevelProps } from '../../types'
import { PoleClip } from './clips'
import { TrainStrip } from './Track'

// ✂️ Level 3, one idea: a magnet is strong at its two ends, the poles, and every piece has two poles. The track needs four short
// magnets and there is only one long one. First: where is it strong? Then: cut it, and look at the new ends.

const HOLDS = [5, 2, 0, 2, 5]
const RESULTS: Result[] = [
  { rule: 'Strong at the two ends', saw: 'Each end held 5 clips. The middle held nothing.', means: 'The two ends are called poles: the North pole, N, and the South pole, S.' },
  { rule: 'Every piece has N and S', saw: 'You cut one magnet into four. Every piece has two poles again.', means: 'You can never get only one pole. Poles always come in pairs.' },
]
const FIRST = { hang: 'Where is a magnet strong? Hang paper clips on all five places!', clip: 'Watch where the iron powder goes.' }

const Clip1 = ({ x, y, a }: { x: number; y: number; a: number }) => <g transform={`translate(${x} ${y}) rotate(${a})`}><path d="M-4 0V15Q-4 20 0 20T4 15V3Q4 0 1.5 0T-1 3V13" fill="none" stroke="#64748b" strokeWidth="2.4" strokeLinecap="round" /></g>
function Hang({ onAll }: { onAll: () => void }) {
  const [since, setSince] = useState<Record<number, number>>({})
  const t = useClock((dt) => {
    const now = Object.fromEntries(Object.entries(since).map(([k, v]) => [k, v + dt]))
    const last = Object.values(since)
    if (last.length === 5 && Math.min(...last) < 2 && Math.min(...last) + dt >= 2) onAll()
    setSince(now)
  })
  const x = (i: number) => 66 + i * 82
  return (
    <Stage w={460} h={262} label="A long bar magnet. Paper clips hang on it">
      <Paint /><rect width={460} height={262} fill="url(#i2-wall)" /><path d="M120 0V60M340 0V60" stroke="#94a3b8" strokeWidth="4" />
      <Magnet x={230} y={84} w={390} h={48} />
      {HOLDS.map((n, i) => {
        const s = since[i]
        if (s === undefined) return <Hot key={i} x={x(i)} y={126} r={28} label={`Hang clips on place ${i + 1}`} onTap={() => { sfx('clink'); setSince({ ...since, [i]: 0 }) }} />
        return <g key={i}>{Array.from({ length: n || 1 }, (_, k) => { const f = ease(s, k * 0.18, k * 0.18 + 0.3); const fall = n ? 0 : ease(s, 0.5, 1.1); return f > 0 && <Clip1 key={k} x={x(i) + Math.sin(t * 2 + k) * k * 0.7} y={mix(130, 108 + k * 18, f) + fall * 116} a={fall * 80} /> })}{s > 1.2 && <g><circle cx={x(i)} cy={234} r={18} fill={n > 4 ? '#16a34a' : '#fff'} /><Txt x={x(i)} y={241} size={20} fill={n > 4 ? '#fff' : '#334155'}>{n}</Txt></g>}</g>
      })}
    </Stage>
  )
}
function Cut({ onFour }: { onFour: () => void }) {
  const [cuts, setCuts] = useState<number[]>([]) // which of the three marks are cut
  const [saw, setSaw] = useState<{ at: number; s: number } | null>(null)
  const t = useClock((dt) => {
    if (!saw) return
    const s = saw.s + dt
    if (s < 0.9) return setSaw({ ...saw, s })
    const now = [...cuts, saw.at]
    setCuts(now)
    setSaw(null)
    beep()
    if (now.length < 3) return
    cheer()
    setTimeout(onFour, 1600)
  })
  const W = 384
  const edges = [0, ...[0, 1, 2].filter((c) => cuts.includes(c)).map((c) => (c + 1) / 4), 1]
  const shift = (i: number) => (i - (edges.length - 2) / 2) * 16
  return (
    <Stage w={460} h={220} label={`The magnet in ${edges.length - 1} pieces. Every piece has N and S`}>
      <Paint /><rect width={460} height={220} fill="url(#i2-wall)" /><rect y={150} width={460} height={70} fill="#b98a58" /><rect y={150} width={460} height={6} fill="#dcb584" />
      {edges.slice(1).map((e, i) => { const a = edges[i]; const w = (e - a) * W; return <Magnet key={`${a}${e}`} x={230 - W / 2 + a * W + w / 2 + shift(i)} y={126} w={w - 2} h={50} /> })}
      {[0, 1, 2].filter((c) => !cuts.includes(c)).map((c) => { const f = (c + 1) / 4; const piece = edges.findIndex((e, i) => f > e && f < edges[i + 1]); const x = 230 - W / 2 + f * W + shift(piece); return <g key={c}>{saw?.at === c ? <g transform={`translate(${x} ${70 + saw.s * 40}) rotate(${t * 700})`}><circle r={24} fill="url(#i2-steel)" />{Array.from({ length: 10 }, (_, i) => <path key={i} d="M-4 -23L0 -30L4 -23Z" fill="#7b8798" transform={`rotate(${i * 36})`} />)}<circle r={6} fill="#334155" /></g> : <><path d={`M${x} 92V160`} stroke="#fff" strokeWidth="3" strokeDasharray="6 5" />{!saw && <Hot x={x} y={126} r={30} label={`Cut here, mark ${c + 1}`} onTap={() => { sfx('grind'); setSaw({ at: c, s: 0 }) }} />}</>}</g> })}
      <rect x={150} y={16} width={160} height={36} rx={18} fill="#1f2f49" /><Txt x={230} y={41} size={19} fill="#fff">{edges.length === 2 ? '1 magnet' : `${edges.length - 1} magnets`}</Txt>
    </Stage>
  )
}

export default function Poles({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [part, setPart] = useState<keyof typeof FIRST>('hang')
  return (
    <>
      <TrainStrip at={2} />
      <Coach step={step} steps={2} todo={step === 0 ? FIRST[part] : 'The track needs four short magnets. Cut the long one! What is at the new ends?'} hint={step === 0 ? 'Tap the dashed circles.' : 'Tap all three lines.'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && part === 'hang' && <Hang onAll={() => setPart('clip')} />}
        {step === 0 && part === 'clip' && <PoleClip onEnd={() => finish(0)} />}
        {step === 1 && <Cut onFour={() => finish(1)} />}
      </Coach>
    </>
  )
}
