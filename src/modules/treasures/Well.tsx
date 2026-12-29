import { useState } from 'react'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { Paint } from '../art/Nature'
import { ease, mix, rnd } from '../game/ease'
import Hot from '../game/Hot'
import { sfx } from '../game/sfx'
import { beep, cheer, click, thud } from '../game/sounds'
import { Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { SoakClip } from './clips'
import { Rain, Town, TownStrip } from './parts'
import { MEETS } from './meet'

// 💧 Level 2, one idea: rain that goes into the ground fills the well. Two courtyards, soil and concrete: which one fills the water
// below? Then save the village's well with four small jobs.

const RESULTS: Result[] = [
  { rule: 'Rain fills the well, through the soil', saw: 'On the soil the rain went down. On the concrete it ran away.', means: 'The water under the ground is called groundwater. If everything is concrete, the wells dry up.' },
  { rule: 'Take less, give more back', saw: 'You closed the tap, used a bucket, opened the ground and dug a rain pit. The well got full.', means: 'Collecting rain is called rainwater harvesting.' },
]
function Two({ onRight }: { onRight: () => void }) {
  const [s, setS] = useState(0)
  const { miss } = useScore()
  const t = useClock((dt) => {
    if (!s) return
    if (s < 4 && s + dt >= 4) { cheer(); setTimeout(onRight, 900) }
    setS(s + dt)
  })
  const k = ease(s, 0.8, 4)
  const pick = (soil: boolean) => { sfx('rain'); setS(0.01); if (!soil) { thud(); miss('Look: on the concrete the rain cannot go down. It runs into the drain.') } }
  return (
    <Stage w={460} h={262} label="Two courtyards in the rain, one of soil and one of concrete">
      <Paint /><rect width={460} height={262} fill="url(#i2-grey)" />{s > 0 && <Rain t={t} h={112} />}
      {[0, 236].map((x, i) => <g key={x}><rect x={x} y={110} width={224} height={152} fill="#8a5f35" />{Array.from({ length: 18 }, (_, j) => <circle key={j} cx={x + 8 + rnd(j) * 208} cy={130 + rnd(j, 2) * 120} r={4 + rnd(j, 3) * 4} fill="#a57543" />)}<rect x={x} y={104} width={224} height={14} fill={i ? '#a3adba' : '#78c257'} />{i === 1 && <path d="M280 104V118M330 104V118M380 104V118M430 104V118" stroke="#7d8896" strokeWidth="2" />}<rect x={x} y={mix(246, i ? 240 : 176, k)} width={224} height={90} fill="#3fa0de" opacity="0.75" />
        {i === 0 && s > 0 && Array.from({ length: 14 }, (_, j) => { const f = (t * 0.5 + rnd(j, 4)) % 1; return <circle key={j} cx={12 + rnd(j, 5) * 200} cy={mix(118, 230 - k * 60, f)} r={4.6} fill="#8fd6f7" /> })}{i === 1 && s > 0 && <path d={`M240 102${Array.from({ length: 11 }, (_, j) => `q10 ${j % 2 ? 4 : -4} 20 ${0}`).join('')}`} stroke="#4fb4e8" strokeWidth="9" fill="none" strokeDasharray="20 6" strokeDashoffset={-t * 90} />}</g>)}
      <rect x={224} y={0} width={12} height={262} fill="#fff" /><Pill x={112} y={34} w={70}>soil</Pill><Pill x={348} y={34} w={104}>concrete</Pill>{s > 3 && <><Txt x={112} y={216} size={18} fill="#fff">full of water</Txt><Txt x={348} y={216} size={18} fill="#fff">nearly dry</Txt></>}
      {!s && <><Hot x={112} y={150} r={46} label="Soil fills the well" onTap={() => pick(true)} /><Hot x={348} y={150} r={46} label="Concrete fills the well" onTap={() => pick(false)} /></>}
    </Stage>
  )
}
const JOBS = [
  { x: 98, y: 134, label: 'Close the running tap', did: 'Tap closed!', w: 136 },
  { x: 172, y: 140, label: 'Take a bucket, not the hose', did: 'A bucket is enough!', w: 194 },
  { x: 404, y: 146, label: 'Dig a pit for the rain', did: 'The rain goes into the pit!', w: 246 },
  { x: 316, y: 176, label: 'Open the concrete', did: 'Now the rain can go down!', w: 252 },
]
function Save({ onFull }: { onFull: () => void }) {
  const [got, setGot] = useState<number[]>([])
  const [level, setLevel] = useState(0.12)
  const [end, setEnd] = useState(false)
  const t = useClock((dt) => {
    const want = 0.12 + got.length * 0.2
    if (level < want) setLevel(Math.min(want, level + dt * 0.12))
    if (got.length === 4 && level >= 0.9 && !end) { setEnd(true); cheer(); setTimeout(onFull, 1200) }
  })
  const did = (i: number) => got.includes(i)
  const last = got[got.length - 1]
  return (
    <Stage w={460} h={262} label={`${got.length} of 4 jobs are done. The water in the well rises`}>
      <Town t={t} trees={3} water={level} stone={!did(3)}>
        <g transform="translate(98 128)"><path d="M-14 36V-8H12V2" stroke="#7b8798" strokeWidth="8" fill="none" /><path d="M-22 -14H-6" stroke="#e11d48" strokeWidth="6" strokeLinecap="round" />{!did(0) && <path d="M12 6V34" stroke="#4fb4e8" strokeWidth="6" strokeDasharray="9 5" strokeDashoffset={-t * 70} />}</g>
        <g transform="translate(172 152) scale(-0.72 0.72)"><circle cx={-20} r={13} fill="none" stroke="#1f2937" strokeWidth="4" /><circle cx={22} r={13} fill="none" stroke="#1f2937" strokeWidth="4" /><path d="M-20 0L-6 -20H14L22 0M-6 -20L2 0H-20M2 0L14 -20M14 -20L12 -30H22" stroke="#e11d48" strokeWidth="4" fill="none" />{did(1) ? <path d="M36 -10H58L54 12H40Z" fill="#0f8bd8" /> : <path d="M70 -34Q44 -40 24 -14" stroke="#4fb4e8" strokeWidth="6" fill="none" strokeDasharray="9 5" strokeDashoffset={-t * 70} />}</g>
        {did(2) && <g><path d="M378 158H424L416 190H386Z" fill="#5a3a22" /><path d="M382 172H420L416 190H386Z" fill="#4fb4e8" /><Rain t={t} x0={376} w={50} h={156} n={8} /></g>}{did(3) && <g>{[190, 270, 440].map((x) => <path key={x} d={`M${x} 158q4 -14 0 -16M${x} 158q8 -8 12 -10M${x} 158q-8 -8 -12 -8`} stroke="#3f8f3a" strokeWidth="3" fill="none" />)}</g>}
        {JOBS.map((j, i) => !did(i) && <Hot key={j.label} x={j.x} y={j.y} r={29} label={j.label} onTap={() => { click(); setGot([...got, i]); beep() }} />)}{last !== undefined && <Pill x={230} y={30} w={JOBS[last].w} fill="#16a34a" ink="#fff">{JOBS[last].did}</Pill>}
      </Town>
    </Stage>
  )
}
export default function Well({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(false)
  return (
    <>
      <TownStrip at={1} />
      <Coach meet={{ 0: MEETS.ground }} step={step} steps={2} todo={step === 0 ? (clip ? 'Follow the rain!' : 'It rains on both courtyards. Which one fills the water under the ground? Tap it!') : 'The well is nearly empty. Do the 4 jobs and save it!'} hint={step === 0 ? 'Where can the rain go down?' : 'Tap the dashed circles.'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && !clip && <Two onRight={() => setClip(true)} />}
        {step === 0 && clip && <SoakClip onEnd={() => finish(0)} />}
        {step === 1 && <Save onFull={() => finish(1)} />}
      </Coach>
    </>
  )
}
