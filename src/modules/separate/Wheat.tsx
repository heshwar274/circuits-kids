import { Reach } from '../game/RealParts'
import { useState } from 'react'
import { Buddy } from '../art/Creatures'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { mix, rnd } from '../game/ease'
import Hot from '../game/Hot'
import { sfx } from '../game/sfx'
import { beep, cheer, thud } from '../game/sounds'
import { Cards, Go, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { RANI } from './cast'
import { WindClip } from './clips'
import { Grain, Husk, RotiStrip, Sheaf, Yard } from './parts'
import { MEETS } from './meet'

// 🌾 Level 1, one idea: heavy falls, light flies. Beat the wheat (threshing), let the wind blow (winnowing), and pick the last stones by
// hand (handpicking).

const RESULTS: Result[] = [
  { rule: 'Heavy falls, light flies', saw: 'You beat the wheat, and the grains came off. The wind took the husk away.', means: 'Beating is called threshing. Using the wind is called winnowing.' },
  { rule: 'A few big pieces? Use your hand', saw: 'You took out six stones with your fingers.', means: 'This is called handpicking. It is good when there are only a few pieces and you can see them.' },
]
const TODO = { beat: 'The grains sit on the straw. Beat the wheat until they fall off!', wind: 'Grain and husk are mixed now. Which wind takes only the husk away?', clip: 'Watch what the wind does.' }
const WINDS = [{ id: 'none', name: 'No wind', blow: 0, wrong: 'Without wind both fall on the same place. They stay mixed.' }, { id: 'soft', name: 'Soft wind', blow: 1, wrong: '' }, { id: 'storm', name: 'Storm', blow: 2.4, wrong: 'The storm takes the grains away too! It is too strong.' }]
function Work({ part, onBeaten, onRight }: { part: string; onBeaten: () => void; onRight: () => void }) {
  const [hits, setHits] = useState(0)
  const [hit, setHit] = useState(9)
  const [wind, setWind] = useState('')
  const [s, setS] = useState(0)
  const { miss } = useScore()
  const w = WINDS.find((x) => x.id === wind)
  const t = useClock((dt) => {
    setHit(hit + dt)
    if (!w || s >= 3.4) return
    setS(s + dt)
    if (s + dt < 3.4) return
    if (w.id === 'soft') { cheer(); return setTimeout(onRight, 800) }
    thud()
    miss(w.wrong)
  })
  const a = -70 + Math.sin(Math.min(1, hit / 0.35) * Math.PI) * 82
  return (
    <>
      <Stage w={460} h={262} label={part === 'beat' ? `You beat the wheat ${hits} of 5 times` : `Grain and husk fall. ${w ? w.name : ''}`}>
        <Yard floor={210}>
          {part === 'beat' ? <><Reach p={RANI} x={90} y={250} s={1.4} t={t} /><rect x={210} y={196} width={150} height={16} rx={5} fill="#8a5a33" /><g transform={`rotate(${a + 72} 150 150)`}><Sheaf x={146} y={160} a={66} grains={1 - hits / 5} s={1.05} /></g>{Array.from({ length: hits * 7 }, (_, i) => <g key={i}><Grain x={222 + ((i * 0.618) % 1) * 140} y={206 + (i % 4) * 9} a={i * 50} s={1.2} />{i % 2 === 0 && <Husk x={214 + ((i * 0.75) % 1) * 160} y={204 + (i % 5) * 8} a={i * 40} s={1.2} />}</g>)}{hits < 5 && hit > 0.4 && <Hot x={270} y={150} r={50} label="Beat the wheat" onTap={() => { sfx('thump+rustle'); setHits(hits + 1); setHit(0); if (hits === 4) setTimeout(onBeaten, 900) }} />}</> : (
            <g><Buddy p={RANI} x={96} y={252} s={1.65} t={t} armTurn={-135} armTurnL={-45} /><path d="M138 92Q176 112 214 92L206 78H146Z" fill="#c98a45" />{[0, 1, 2, 3].map((i) => <Grain key={i} x={158 + i * 12} y={82} a={i * 40} />)}
              {w && w.blow > 0 && [50, 96, 146].map((y, i) => <path key={y} d={`M${((t * 160 * w.blow + i * 120) % 560) - 80} ${y}q20 -11 40 0t40 0`} stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.75" />)}
              {w && Array.from({ length: 26 }, (_, i) => { const f = Math.min(1, Math.max(0, (s - i * 0.07) / 1.4)); const x0 = 160 + (i % 5) * 9; return f > 0 && <g key={i}><Grain x={x0 + (w.blow > 1.5 ? 190 * f : 10 * w.blow * f) + ((i * 7) % 26) - 13} y={mix(90, 226 - (i % 3) * 5, f * f)} a={i * 40} s={1.2} /><Husk x={x0 + [0, 230, 300][Math.ceil(w.blow > 1.5 ? 2 : w.blow)] * f + ((i * 11) % 34) - 17} y={mix(90, 222 - (i % 4) * 5, w.blow ? f : f * f) + Math.sin(f * 9 + i) * 8 * (1 - f)} a={i * 60 + f * 300} s={1.3} /></g> })}
              {s > 2.6 && wind === 'soft' && <><Pill x={176} y={186} w={80} fill="#16a34a" ink="#fff">grain</Pill><Pill x={404} y={186} w={74}>husk</Pill></>}</g>
          )}
        </Yard>
      </Stage>
      {part === 'wind' && <Cards disabled={!!w && (s < 3.4 || wind === 'soft')} items={WINDS.map((x) => ({ id: x.id, name: x.name, on: wind === x.id, art: x.blow ? <path d={x.blow > 1.5 ? 'M-30 -14H12Q24 -14 20 -26M-30 0H24Q34 2 28 12M-30 14H8Q18 16 12 26' : 'M-24 -4q12 -10 24 0t24 0M-24 12q12 -10 24 0t24 0'} stroke="#38a3e8" strokeWidth={x.blow > 1.5 ? 7 : 5} fill="none" strokeLinecap="round" /> : <circle r={20} fill="none" stroke="#94a3b8" strokeWidth="5" strokeDasharray="6 7" /> }))} onPick={(id) => { sfx(id === 'none' ? 'put' : 'wind'); setWind(id); setS(0) }} />}
    </>
  )
}
const STONES = [[92, 92], [176, 170], [236, 84], [300, 156], [366, 100], [130, 214]]
function Pick({ onAll }: { onAll: () => void }) {
  const [out, setOut] = useState<number[]>([])
  const [bag, setBag] = useState(false)
  return (
    <>
      <Stage w={460} h={270} label={`${out.length} of 6 stones are out`}>
        <Yard floor={0}><ellipse cx={230} cy={142} rx={212} ry={118} fill="#a8764a" /><ellipse cx={230} cy={138} rx={196} ry={104} fill="#e6c28a" />{Array.from({ length: 150 }, (_, i) => { const r = Math.sqrt(rnd(i)); const b = rnd(i, 2) * 6.28; return <Grain key={i} x={230 + Math.cos(b) * r * 176} y={138 + Math.sin(b) * r * 90} a={i * 47} s={1.25} /> })}
          {STONES.map(([x, y], i) => !out.includes(i) && <g key={x}><path d={`M${x - 14} ${y + 6}Q${x - 14} ${y - 12} ${x + 2} ${y - 12}Q${x + 17} ${y - 8} ${x + 13} ${y + 8}Q${x} ${y + 13} ${x - 14} ${y + 6}Z`} fill="#7d8896" /><path d={`M${x - 7} ${y - 4}q6 -5 12 -3`} stroke="#fff" strokeWidth="2.6" fill="none" opacity="0.6" /><Hot x={x} y={y} r={24} label={`Take stone ${i + 1}`} onTap={() => { sfx('clack'); const all = [...out, i]; setOut(all); if (all.length === 6) beep() }} /></g>)}
          <Pill x={60} y={28} w={92}>{`${out.length} of 6`}</Pill></Yard>
      </Stage>
      {out.length === 6 && !bag && <Go onClick={() => { setBag(true); cheer(); onAll() }}>🌾 The wheat is clean!</Go>}
    </>
  )
}
export default function Wheat({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [part, setPart] = useState<keyof typeof TODO>('beat')
  return (
    <>
      <RotiStrip at={0} />
      <Coach meet={{ 0: MEETS.grain }} step={step} steps={2} todo={step === 0 ? TODO[part] : 'Stones fell into the wheat. Take them out with your fingers!'} hint={step === 0 ? 'The husk is light and the grain is heavy.' : 'Tap every grey stone, then the green button.'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && part !== 'clip' && <Work part={part} onBeaten={() => setPart('wind')} onRight={() => setPart('clip')} />}
        {step === 0 && part === 'clip' && <WindClip onEnd={() => finish(0)} />}
        {step === 1 && <Pick onAll={() => finish(1)} />}
      </Coach>
    </>
  )
}
