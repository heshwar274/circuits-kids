import { useState } from 'react'
import { useFrames } from '../../components/MagnetParts'
import { useRest, useScore } from '../score'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix } from '../game/ease'
import { Compare } from '../game/People'
import type { Mood } from '../game/People'
import Pick from '../game/Pick'
import { cheer, click, thud } from '../game/sounds'
import { useSteps } from '../game/useSteps'
import { ShowMe, Stage, Txt } from '../kit'
import { clamp, useDrag } from '../useDrag'
import type { LevelProps } from '../types'
import { SunAngleClip } from './clips'
import Console from './Console'
import { CREW, YOU } from './crew'
import { INK, Rover } from './Rover'
import { ScienceStrip } from './ScienceSteps'
import { MEETS } from './meet'

// 📊 Level 4: the evidence. The rover is awake, but its battery has power for one drive only. When should it drive?
// The student pulls the Sun across the sky of Mars; the panel under it gives power, and the graph draws itself below.
// Then they choose the hour, and the rover really drives. The crew's drives are compared afterwards.

const X0 = 50
const X1 = 430
const tx = (t: number) => X0 + ((X1 - X0) * t) / 24
const power = (t: number, dusty = false) => Math.max(0, Math.sin((Math.PI * (t - 6)) / 12)) * 100 * (dusty ? 0.25 : 1)
const clock = (t: number) => `${String(Math.floor(t)).padStart(2, '0')}:${t % 1 >= 0.5 ? '30' : '00'}`
const metres = (t: number) => Math.round(power(t) * 1.5)
const half = (t: number) => Math.round(t * 2) / 2
const HOURS = Array.from({ length: 49 }, (_, i) => i / 2)

const PICKS: Record<string, { at: number; note: string }> = {
  tara: { at: 22, note: '“Night feels cooler”' },
  dev: { at: 6.5, note: '“Early! Go, go!”' },
  om: { at: 17, note: '“Any time, all luck”' },
  nisha: { at: 12, note: 'read the graph' },
}

const SKY = 150 // the ground line of the picture
const G0 = 296 // graph: no power
const G1 = 186 // graph: full power
const gy = (p: number) => G0 - ((G0 - G1) * p) / 100
const sunY = (t: number) => SKY + 14 - Math.sin((Math.PI * (t - 6)) / 12) * 128

function Day({ t, seen, go, onMove }: { t: number; seen: number[]; go: number | null; onMove: (t: number) => void }) {
  const p = power(t)
  const drag = useDrag({ x: tx(t), y: 0 }, (x) => onMove(half(clamp(((x - X0) / (X1 - X0)) * 24, 0, 24))), { step: (X1 - X0) / 48 })
  const day = clamp((p + 12) / 60, 0, 1)
  const x = go === null ? 250 : 250 + (metres(t) / 150) * 160 * ease(go, 0, 2.4)
  const path = HOURS.filter((h) => seen.includes(h)).map((h, i, all) => `${i && all[i - 1] === h - 0.5 ? 'L' : 'M'}${tx(h)} ${gy(power(h))}`).join('')
  const up = t > 5.6 && t < 18.4
  return (
    <Stage w={460} h={330} label={`A day on Mars. It is ${clock(t)}, the panel gives ${Math.round(p)} power`}>
      <rect width={460} height={SKY} fill="#1e1b3a" />
      <rect width={460} height={SKY} fill="#fde2c6" opacity={day} />
      {day < 0.6 && [40, 120, 210, 300, 390, 430].map((sx, i) => <circle key={sx} cx={sx} cy={24 + (i % 3) * 26} r={1.6} fill="#fff" opacity={1 - day} />)}
      {p > 4 && [-14, 0, 14].map((d) => <path key={d} d={`M${tx(t)} ${sunY(t)}L${x + d * 1.4} ${SKY - 38}`} stroke="#facc15" strokeWidth={1 + p / 28} opacity={0.25 + p / 170} />)}
      <path d={`M0 ${SKY - 12}Q90 ${SKY - 34} 190 ${SKY - 12}T460 ${SKY - 16}V${SKY}H0Z`} fill="#c2410c" opacity="0.45" />
      <g transform={`translate(${x} ${SKY}) scale(0.5)`}><Rover x={0} y={0} light="green" antenna={0} wheel={x / 5} /></g>
      <rect y={SKY} width={460} height={14} fill="#9a3412" />
      <rect y={SKY + 14} width={460} height={330 - SKY - 14} fill="#fff" />
      {/* what the panel gives now */}
      <rect x={8} y={8} width={104} height={32} rx={12} fill="#fff" stroke={INK} strokeWidth="2" /><Txt x={60} y={30} size={16}>🕐 {clock(t)}</Txt>
      <rect x={336} y={8} width={116} height={32} rx={12} fill="#fff" stroke={INK} strokeWidth="2" /><Txt x={394} y={30} size={16} fill={p > 90 ? '#15803d' : INK}>⚡ power {Math.round(p)}</Txt>
      {/* the graph draws itself */}
      <path d={`M${X0} ${G1 - 8}V${G0}H${X1 + 10}`} stroke={INK} strokeWidth="2.5" fill="none" />
      {[0, 6, 12, 18, 24].map((h) => <Txt key={h} x={tx(h)} y={G0 + 19} size={13}>{`${h}:00`}</Txt>)}
      {[0, 50, 100].map((v) => <Txt key={v} x={X0 - 7} y={gy(v) + 5} size={13} anchor="end">{v}</Txt>)}
      <path d={path} stroke="#16a34a" strokeWidth="4.5" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <path d={`M${tx(t)} ${SKY + 14}V${G0}`} stroke={YOU.jersey} strokeWidth="2.5" strokeDasharray="5 4" />
      <circle cx={tx(t)} cy={gy(p)} r={7} fill={YOU.jersey} stroke="#fff" strokeWidth="2" />
      {go === null && (
        <g {...drag} role="slider" aria-valuemin={0} aria-valuemax={24} aria-valuenow={t} aria-label={`The Sun. It is ${clock(t)}, power ${Math.round(p)}. Drag, or use the arrow keys`}>
          <rect x={tx(t) - 30} y={0} width={60} height={G0} fill="#fff" opacity="0" />
          <circle cx={tx(t)} cy={up ? sunY(t) : SKY - 8} r={27} fill="none" stroke="#c026d3" strokeWidth="3" strokeDasharray="7 6" />
          <text x={tx(t)} y={(up ? sunY(t) : SKY - 8) + 12} fontSize="34" textAnchor="middle">{up ? '☀️' : '🌙'}</text>
        </g>
      )}
      {seen.length < 3 && <g transform={`translate(${tx(t)} ${sunY(t) + 10})`}><ShowMe path="M0 0Q40 -70 90 -90" /></g>}
      {go !== null && <g><rect x={150} y={44} width={160} height={32} rx={14} fill="#15803d" /><Txt x={230} y={66} size={17} fill="#fff">🚙 {Math.round(mix(0, metres(t), ease(go, 0, 2.4)))} metres</Txt></g>}
    </Stage>
  )
}

const line = (dusty: boolean) => HOURS.map((h, i) => `${i ? 'L' : 'M'}${tx(h)} ${200 - 1.6 * power(h, dusty)}`).join('')
function TwoLines() {
  return (
    <Stage w={460} h={236} label="A graph of the power of a clean and a dusty panel over one day on Mars">
      <rect width={460} height={236} fill="#fff" />
      <path d={`M${X0} 30V200H${X1 + 10}`} stroke={INK} strokeWidth="2.5" fill="none" />
      {[0, 6, 12, 18, 24].map((h) => <Txt key={h} x={tx(h)} y={220} size={13}>{`${h}:00`}</Txt>)}
      {[0, 25, 50, 100].map((v) => <Txt key={v} x={X0 - 7} y={205 - 1.6 * v} size={13} anchor="end">{v}</Txt>)}
      <path d={`M${tx(12)} 40V200`} stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 4" />
      <path d={line(false)} stroke="#16a34a" strokeWidth="4.5" fill="none" /><path d={line(true)} stroke="#b45309" strokeWidth="4.5" fill="none" strokeDasharray="9 5" />
      <circle cx={tx(12)} cy={40} r={6} fill="#16a34a" /><circle cx={tx(12)} cy={160} r={6} fill="#b45309" />
      <Txt x={tx(12) + 14} y={32} size={15} fill="#15803d" anchor="start">clean panel</Txt><Txt x={tx(12)} y={184} size={15} fill="#92400e">dusty panel</Txt>
    </Stage>
  )
}

const Drives = ({ go }: { go: boolean }) => { useRest(go); return null }

export default function Graph({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [t, setT] = useState(7)
  const [seen, setSeen] = useState<number[]>([7]) // the half hours the Sun has passed
  const [go, setGo] = useState<number | null>(null) // seconds of the drive
  const [drove, setDrove] = useState<number | null>(null)
  const [clip, setClip] = useState(true)
  const { miss } = useScore()
  useFrames((dt) => {
    if (go === null || drove !== null) return
    if (go < 3) return setGo(go + dt)
    setDrove(t)
    if (Math.abs(t - 12) <= 1) {
      cheer()
      finish(0)
    } else {
      thud()
      miss(`You drove at ${clock(t)}. The green line was higher at another time. Drive when it is at the top.`)
    }
  })
  const move = (n: number) => {
    if (n === t || go !== null) return
    setSeen([...new Set([...seen, ...HOURS.filter((h) => h >= Math.min(t, n) && h <= Math.max(t, n))])])
    setT(n)
  }
  const again = () => {
    click()
    setGo(null)
    setDrove(null)
  }
  const results: Result[] = [
    { rule: 'Decide with evidence', saw: `Tara went by a feeling and drove 0 m. Om trusted luck. You looked at the graph and drove when the Sun was high: ${metres(drove ?? 12)} m!`, means: 'Measurements and graphs are evidence. They tell you what really happens, not what you feel.' },
    { rule: 'Compare: clean vs dusty', saw: 'At noon the clean panel gave 100, the dusty one only 25: about 4 times less.', means: 'Comparing two results shows how big a difference is. The dust really was the problem.' },
  ]
  const todo = step === 0
    ? drove !== null && !done ? `Only ${metres(drove)} metres. Look at the graph: when is the line at the top?` : go !== null ? 'Go, rover, go!' : seen.length < 14 ? 'The battery is weak: one drive only! Pull the Sun over the sky.' : 'Pull the Sun to the best time, then drive.'
    : clip ? 'Watch: why is noon the best time?' : 'Look at noon: compare the clean and the dusty panel.'
  return (
    <>
    <ScienceStrip at="Answer" />
    <Coach meet={{ 0: MEETS.graph }} step={step} steps={2} todo={todo} hint={step === 0 ? 'Stop the Sun where the green line is highest, then press Drive.' : 'At 12:00 the green line is at 100. Where is the brown line?'} result={done ? results[step] : null} last="⭐ Finish the level" onNext={next} patience={35}>
      {step === 0 && <Drives go={go !== null && drove === null} />}
      {step === 0 && !done && (
        <>
          <Console title="A day on Mars" state="weak"><Day t={t} seen={seen} go={go} onMove={move} /></Console>
          {drove === null
            ? <button disabled={go !== null} onClick={() => { click(); setGo(0) }} className="min-h-14 w-full rounded-full bg-emerald-600 px-6 py-2 text-xl font-extrabold text-white shadow active:scale-95 disabled:opacity-50">🚙 Drive at {clock(t)}</button>
            : <button onClick={again} className="min-h-14 w-full rounded-full bg-fuchsia-600 px-6 py-2 text-xl font-extrabold text-white shadow active:scale-95">🔁 Next day: try another time</button>}
        </>
      )}
      {step === 0 && done && drove !== null && (
        <Compare
          title="Metres driven on one day's power"
          unit="metres"
          rows={[...CREW.map((p) => { const k = PICKS[p.id]; return { p, value: metres(k.at), label: `${metres(k.at)} m`, note: `${clock(k.at)} ${k.note}`, mood: (metres(k.at) > 100 ? 'happy' : 'sad') as Mood } }), { p: YOU, value: metres(drove), label: `${metres(drove)} m`, note: clock(drove), mood: 'happy' as Mood }]}
        />
      )}
      {step === 1 && clip && <SunAngleClip onEnd={() => setClip(false)} />}
      {step === 1 && !clip && (
        <>
          <TwoLines />
          <Pick q="At noon, how much more power does the clean panel give?" options={['The same', 'About 4 times more', 'Less']} answer={1} hint="At 12:00, read both lines: 100 and 25." onRight={() => finish(1)} />
        </>
      )}
    </Coach>
    </>
  )
}
