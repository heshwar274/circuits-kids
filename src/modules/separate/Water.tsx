import { Tripod } from '../game/RealParts'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { Buddy } from '../art/Creatures'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease } from '../game/ease'
import { sfx } from '../game/sfx'
import { cheer, beep } from '../game/sounds'
import { Cards, Go, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useRounds } from '../game/useRounds'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import type { LevelProps } from '../types'
import { BABLU } from './cast'
import { SinkClip } from './clips'
import { Jar, RotiStrip, Yard } from './parts'
import { MEETS } from './meet'

// 💧 Level 3, one idea: clean water in the right order: wait, pour, filter; and then boil, because clear does not mean safe.

const RESULTS: Result[] = [
  { rule: 'Wait → pour → filter', saw: 'The mud sank, you poured off the water, and the cloth took the fine dirt.', means: 'Sinking is called sedimentation, pouring off is decantation, and the cloth does filtration.' },
  { rule: 'Clear is not always safe: boil it!', saw: 'In the clear water you still saw germs. After boiling they were all dead.', means: 'Germs are too small for a cloth. Boiling kills them. Now the water is good to drink.' },
]
const ROUNDS = [
  { todo: 'The well water is full of mud. What do you do first?', right: 'wait', wrong: 'If you pour or filter now, the thick mud comes too and the cloth is full at once. Let the heavy mud sink first!' },
  { todo: 'The mud is on the bottom now. And next?', right: 'pour', wrong: 'Get the water away from the mud, slowly.' },
  { todo: 'Tiny bits still swim in it. What now?', right: 'filter', wrong: 'The bits are too light to sink. Something with tiny holes must catch them.' },
]
const ART: Record<string, ReactNode> = {
  wait: <g><circle r={24} fill="#fff" stroke="#334155" strokeWidth="5" /><path d="M0 -14V0L10 8" stroke="#334155" strokeWidth="5" fill="none" strokeLinecap="round" /></g>,
  pour: <g><g transform="rotate(48)"><path d="M-14 -20V14H14V-20" fill="#8fd6f7" stroke="#6b94aa" strokeWidth="4" /></g><path d="M20 0Q30 6 28 26" stroke="#38a3e8" strokeWidth="6" fill="none" strokeLinecap="round" /></g>,
  filter: <g><path d="M-28 -22H28L6 6V22H-6V6Z" fill="#fff" stroke="#64748b" strokeWidth="4" strokeLinejoin="round" /><path d="M0 26v4" stroke="#38a3e8" strokeWidth="6" strokeLinecap="round" /></g>,
}
const Germ = ({ x, y, t, dead, s = 1 }: { x: number; y: number; t: number; dead?: boolean; s?: number }) => <g transform={`translate(${x} ${y}) rotate(${dead ? 160 : Math.sin(t * 3 + x) * 20}) scale(${s})`} opacity={dead ? 0.35 : 1}>{[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M0 -12v-7" stroke="#5b8c1a" strokeWidth="3" strokeLinecap="round" transform={`rotate(${a})`} />)}<circle r={13} fill="#8bc53f" /><circle cx={-4} cy={-2} r={2.4} fill="#1f2937" /><circle cx={5} cy={-2} r={2.4} fill="#1f2937" /></g>
function Boil({ onSafe }: { onSafe: () => void }) {
  const [look, setLook] = useState(false)
  const [heat, setHeat] = useState(0) // seconds on the fire
  const t = useClock((dt) => {
    if (!heat) return
    if (heat < 4.6 && heat + dt >= 4.6) { cheer(); setTimeout(onSafe, 1500) }
    setHeat(heat + dt)
  })
  const deg = Math.round(25 + 75 * ease(heat, 0, 3))
  const dead = heat > 4
  return (
    <>
      <Stage w={460} h={262} label={`Water in a pot, ${deg} degrees. ${look ? (dead ? 'The germs are dead' : 'Germs swim in it') : ''}`}>
        <Yard floor={216}>
          {heat > 0 && [-26, 0, 26].map((a, i) => <path key={a} d={`M${120 + a - 10} 236Q${120 + a - 9} ${216 - Math.sin(t * 9 + i) * 4} ${120 + a} ${204 - Math.sin(t * 7 + i) * 5}Q${120 + a + 9} 216 ${120 + a + 10} 236Z`} fill={i === 1 ? '#ffd23f' : '#ff8a2a'} />)}
          <Tripod x={120} y={240} w={92} h={34} />
          <path d="M70 114V188Q70 204 86 204H154Q170 204 170 188V114Z" fill="url(#i2-steel)" /><ellipse cx={120} cy={114} rx={50} ry={11} fill="#8fd6f7" stroke="#aab6c4" strokeWidth="4" />{heat > 2.6 && [0, 1, 2, 3].map((i) => <g key={i}><circle cx={90 + i * 20} cy={114 - Math.abs(Math.sin(t * 8 + i)) * 7} r={5} fill="#fff" /><path d={`M${94 + i * 17} ${92 - ((t * 24 + i * 9) % 26)}q6 -8 0 -15`} stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.7" /></g>)}
          <Pill x={120} y={164} w={92} fill={deg > 95 ? '#e11d48' : '#fff'} ink={deg > 95 ? '#fff' : undefined}>{`${deg} °C`}</Pill>
          {look && <g><path d="M170 120L236 92" stroke="#334155" strokeWidth="3" strokeDasharray="6 5" /><circle cx={324} cy={116} r={92} fill="#d9f2fd" stroke="#334155" strokeWidth="8" />{Array.from({ length: 7 }, (_, i) => { const a = i * 0.9; const mv = dead ? 0 : 1; return <Germ key={i} x={324 + Math.cos(a + t * 0.3 * mv) * (22 + i * 7)} y={116 + Math.sin(a * 1.7 + t * 0.4 * mv) * (18 + i * 6) + (dead ? 10 : 0)} t={dead ? 0 : t} dead={dead} s={0.95} /> })}</g>}
        </Yard>
      </Stage>
      {!look ? <Go onClick={() => { beep(); setLook(true) }}>🔬 Look into the clear water</Go> : !heat ? <Go onClick={() => { sfx('fire+bubbles@1.8+bubbles@3.6'); setHeat(0.01) }}>🔥 Boil it</Go> : null}
    </>
  )
}
export default function Water({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(false)
  const t = useClock()
  const r = useRounds(ROUNDS, () => setClip(true), 1700)
  const d = r.n + (r.ok ? 1 : 0)
  return (
    <>
      <RotiStrip at={2} />
      <Coach meet={{ 0: MEETS.ways }} step={step} steps={2} todo={step === 0 ? (clip ? 'You found the right order! Watch it again.' : ROUNDS[r.n].todo) : 'The water is clear. Can we drink it now? Look into it, then boil it!'} hint={step === 0 ? ROUNDS[r.n].wrong : 'Tap the green button.'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && !clip && (
          <>
            <Stage w={460} h={250} label={['Brown muddy water', 'The mud lies on the bottom', 'The water without the mud', 'Clear water'][d]}><Yard floor={210}><Buddy p={BABLU} x={76} y={242} s={1.4} t={t} feel={d === 3 ? 'happy' : 'think'} wave={d === 3} /><Jar x={250} y={232} w={130} h={166} clear={[0, 0.72, 0.82, 1][d]} mud={d === 1 ? 26 : 0} floating={[1, 0.8, 0.8, 0][d]} full={d < 2 ? 0.85 : 0.68} t={t} />{d === 1 && <Txt x={250} y={224} size={16} fill="#fff">mud</Txt>}{d === 3 && <Pill x={390} y={90} w={90} fill="#16a34a" ink="#fff">Clear!</Pill>}</Yard></Stage>
            <Cards {...r.cards([{ id: 'filter', name: 'Filter it' }, { id: 'wait', name: 'Wait' }, { id: 'pour', name: 'Pour slowly' }].map((c) => ({ ...c, art: ART[c.id], on: ROUNDS.slice(0, d).some((q) => q.right === c.id) })))} />
          </>
        )}
        {step === 0 && clip && <SinkClip onEnd={() => finish(0)} />}
        {step === 1 && <Boil onSafe={() => finish(1)} />}
      </Coach>
    </>
  )
}
