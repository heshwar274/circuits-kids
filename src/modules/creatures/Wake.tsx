import { useState } from 'react'
import type { ReactNode } from 'react'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease } from '../game/ease'
import { sfx } from '../game/sfx'
import { beep, cheer, click, thud } from '../game/sounds'
import { Cards, Go, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { SeedClip } from './clips'
import { Garden, GardenStrip, Pot, Sprout } from './parts'

// 🌱 Level 2, one idea: water, air and warmth wake a seed (germination). Choose water and place, let a week go by; then test if it needs
// light, with a surprise.

const RESULTS: Result[] = [
  { rule: 'Water + air + warm = it wakes up', saw: 'With a little water in a warm place green leaves came out.', means: 'This is called germination. Under too much water the seed gets no air, and in the cold it sleeps on.' },
  { rule: 'A seed can start in the dark', saw: 'Both pots got a sprout! In the dark it was yellow and thin.', means: 'To wake up, a seed needs no light: it has its own food. But to grow on, the plant needs light.' },
]
const WATER: { id: string; name: string; art: ReactNode }[] = [{ id: 'dry', name: 'No water', art: <Pot x={0} y={24} s={0.7} /> }, { id: 'wet', name: 'A little water', art: <g><Pot x={0} y={24} s={0.7} wet /><path d="M0 -34q8 12 0 15q-8 -3 0 -15Z" fill="#38a3e8" /></g> }, { id: 'flood', name: 'Full of water', art: <Pot x={0} y={24} s={0.7} flood /> }]
const PLACE: { id: string; name: string; art: ReactNode }[] = [{ id: 'cold', name: 'In the fridge', art: <g><rect x={-18} y={-28} width={36} height={54} rx={5} fill="#e2e8f0" stroke="#94a3b8" strokeWidth="3" /><path d="M-18 -8H18M10 -20v6M10 -2v10" stroke="#94a3b8" strokeWidth="3" /></g> }, { id: 'warm', name: 'Warm garden', art: <g><circle r={14} fill="#ffc02e" />{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d="M0 -19v-7" stroke="#ffc02e" strokeWidth="5" strokeLinecap="round" transform={`rotate(${i * 45})`} />)}</g> }]
const BAD: Record<string, string> = { dry: 'The soil is dry. Without water the seed sleeps on.', flood: 'The pot is full of water. The seed gets no air and goes bad.', cold: 'It is too cold in the fridge. The seed sleeps on.' }
function Week({ onGreen }: { onGreen: () => void }) {
  const [water, setWater] = useState('')
  const [place, setPlace] = useState('')
  const [s, setS] = useState(-1)
  const { miss } = useScore()
  const good = water === 'wet' && place === 'warm'
  useClock((dt) => {
    if (s < 0 || s >= 3.6) return
    setS(s + dt)
    if (s + dt < 3.6) return
    if (good) { cheer(); return setTimeout(onGreen, 1000) }
    thud()
    miss(BAD[water] ?? BAD.cold)
  })
  const busy = s >= 0 && s < 3.6
  const lock = busy || (good && s >= 3.6)
  const day = s < 0 ? 0 : Math.min(7, Math.floor(s * 2) + 1)
  return (
    <>
      <Stage w={460} h={210} label={`A pot with seeds. Water: ${water || 'not chosen'}. Place: ${place || 'not chosen'}`}>
        {place === 'cold' ? <g><rect width={460} height={210} fill="#dfe9f2" /><rect x={60} y={6} width={340} height={220} rx={14} fill="#f8fbfe" stroke="#b6c6d6" strokeWidth="6" /><path d="M66 70H394" stroke="#b6c6d6" strokeWidth="4" />{[110, 180, 340].map((x) => <path key={x} d="M0 -10V10M-9 -5L9 5M-9 5L9 -5" stroke="#7cc7f0" strokeWidth="3" transform={`translate(${x} 40)`} />)}<Pot x={230} y={200} s={1.3} wet={water === 'wet'} flood={water === 'flood'} /></g> : <Garden><Pot x={230} y={200} s={1.3} wet={water === 'wet'} flood={water === 'flood'} />{good && s >= 0 && [-18, 4, 22].map((a, i) => <Sprout key={a} x={230 + a} y={122} k={ease(s, 1.2 + i * 0.2, 3.4)} s={0.72} />)}</Garden>}
        {s >= 0 && <Pill x={62} y={104} w={88} fill="#ffd23f">{`day ${day}`}</Pill>}
      </Stage>
      <Cards disabled={lock} items={WATER.map((w) => ({ ...w, on: water === w.id }))} onPick={(id) => { sfx(id === 'dry' || id === 'none' ? 'put' : 'pour'); setWater(id); setS(-1) }} />
      <Cards cols={2} disabled={lock} items={PLACE.map((w) => ({ ...w, on: place === w.id }))} onPick={(id) => { click(); setPlace(id); setS(-1) }} />
      <Go disabled={!water || !place || s >= 0} onClick={() => setS(0)}>⏩ Wait one week</Go>
    </>
  )
}
function Dark({ onDone }: { onDone: () => void }) {
  const [s, setS] = useState(0)
  const { miss } = useScore()
  useClock((dt) => {
    if (!s) return
    if (s < 4.8 && s + dt >= 4.8) onDone()
    setS(s + dt)
  })
  const k = ease(s, 0.6, 3)
  const tap = (id: string) => {
    if (s) return
    beep()
    setS(0.01)
    if (id !== 'both') setTimeout(() => miss('Look, both of them wake up! The seed has its own food inside.'), 3000)
    else setTimeout(cheer, 3000)
  }
  return (
    <>
      <Stage w={460} h={230} label="One pot in the light and one pot in a dark box">
        <Garden><Pot x={120} y={212} s={1.2} wet /><Sprout x={120} y={140} k={k} /><rect x={248} y={40} width={186} height={184} rx={8} fill="#8a5a33" /><rect x={258} y={50} width={166} height={166} fill="#1a1410" /><Pot x={340} y={212} s={1.2} wet /><rect x={258} y={50} width={166} height={166} fill="#0b0806" opacity="0.4" /><Sprout x={340} y={140} k={k} pale s={1.06} /><path d="M248 40L434 40L448 20H262Z" fill="#a8764a" /><circle cx={60} cy={44} r={20} fill="#ffd23f" /></Garden>
        <rect x={76} y={194} width={88} height={28} rx={14} fill="#fff" /><Txt x={120} y={214} size={17}>light</Txt><rect x={296} y={194} width={88} height={28} rx={14} fill="#fff" /><Txt x={340} y={214} size={17}>dark</Txt>
      </Stage>
      <Cards ask={{ right: 'both' }} disabled={s > 0} items={[{ id: 'light', name: 'Only in the light', art: PLACE[1].art }, { id: 'dark', name: 'Only in the dark', art: <g><rect x={-24} y={-22} width={48} height={46} rx={4} fill="#1a1410" /><path d="M-24 -22L-14 -30H32L24 -22" fill="#a8764a" /></g> }, { id: 'both', name: 'Both', on: s > 3, art: <g><Sprout x={-13} y={22} k={1} s={0.46} /><Sprout x={14} y={22} k={1} s={0.46} pale /></g> }]} onPick={tap} />
    </>
  )
}
export default function Wake({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(false)
  return (
    <>
      <GardenStrip at={1} />
      <Coach step={step} steps={2} todo={step === 0 ? (clip ? 'Look into the soil!' : 'Wake the seeds! Choose the water and the place. Then wait one week.') : 'Does a seed need light to wake up? What do you think?'} hint={step === 0 ? 'A seed needs water, but it needs air too. And it does not like cold.' : 'Just guess, and watch both pots.'} patience={step === 0 ? 40 : undefined} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && !clip && <Week onGreen={() => setClip(true)} />}
        {step === 0 && clip && <SeedClip onEnd={() => finish(0)} />}
        {step === 1 && <Dark onDone={() => finish(1)} />}
      </Coach>
    </>
  )
}
