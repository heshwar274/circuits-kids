import { useState } from 'react'
import { useFrames } from '../../components/MagnetParts'
import { ease, mix } from '../game/ease'
import Hot from '../game/Hot'
import { cheer, click, thud } from '../game/sounds'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import { useVoice } from '../voice'
import { Animal, Bubble } from '../art/Creatures'
import type { AnimalId } from '../art/Creatures'
import { Ship } from '../art/Things'
import Island from './Island'
import { Paint } from '../art/Nature'

// 🚢 The pictures of level 4: four animals come home by ship, each to its own place. Then you find the part of the body
// that helps them there.

type Place = 'desert' | 'cold' | 'pond' | 'sea'
const PLACES: { id: Place; place: string; x: number; y: number; trouble: string }[] = [
  { id: 'desert', place: 'hot sand', x: 78, y: 200, trouble: 'Too hot and dry!' },
  { id: 'cold', place: 'snowy mountain', x: 360, y: 92, trouble: 'Brrr! Too cold!' },
  { id: 'pond', place: 'pond', x: 238, y: 194, trouble: 'Not my home!' },
  { id: 'sea', place: 'sea', x: 180, y: 238, trouble: 'Help! Salty water!' },
]
const ANIMALS: { id: AnimalId; home: Place; why: string }[] = [
  { id: 'camel', home: 'desert', why: 'The camel likes hot, dry sand.' },
  { id: 'frog', home: 'pond', why: 'The frog likes fresh water and land.' },
  { id: 'yak', home: 'cold', why: 'The yak likes the cold snow.' },
  { id: 'fish', home: 'sea', why: 'This fish lives in salty water.' },
]
const START = { x: 384, y: 206 }

// at: which animal comes now
export function Bring({ at, onRight }: { at: number; onRight: () => void }) {
  const [to, setTo] = useState<Place | null>(null)
  const [k, setK] = useState(0)
  const [t, setT] = useState(0)
  const { miss } = useScore()
  const a = ANIMALS[at]
  const right = to === a.home
  useFrames((dt) => {
    setT(t + dt)
    if (!to) return
    const n = k + dt
    setK(n)
    if (k < 1 && n >= 1) {
      if (right) cheer()
      else {
        thud()
        miss(a.why)
      }
    }
    if (n < (right ? 1.9 : 2.9)) return
    setTo(null)
    setK(0)
    if (right) onRight()
  })
  const spot = PLACES.find((p) => p.id === to)
  const f = !spot ? 0 : right ? ease(k, 0, 1) : k < 2 ? ease(k, 0, 1) : 1 - ease(k, 2.1, 2.9)
  const x = spot ? mix(START.x, spot.x, f) : START.x
  const y = (spot ? mix(START.y, spot.y, f) : START.y) - Math.sin(f * Math.PI) * 34
  const s = mix(0.86, 0.62, f)
  return (
    <>
      <Stage w={460} h={250} label="The island with hot sand, a snowy mountain, a pond and the sea. A ship brings the animals">
        <Island t={t} houses={false}>
          <Ship x={388} y={210} s={0.62} t={t} />
          {ANIMALS.slice(0, at).map((b) => { const p = PLACES.find((q) => q.id === b.home)!; return <Animal key={b.id} id={b.id} x={p.x} y={p.y} s={0.62} t={t} /> })}
          {!to && PLACES.filter((p) => !ANIMALS.slice(0, at).some((b) => b.home === p.id)).map((p) => <Hot key={p.id} x={p.x} y={p.y - (p.id === 'cold' ? 14 : p.id === 'sea' ? 10 : 12)} r={p.id === 'sea' ? 24 : 32} label={`The ${p.place}`} onTap={() => { click(); setTo(p.id) }} />)}
          <Animal id={a.id} x={x} y={y} s={s} t={t} walk={!!spot && f < 1} flip={!!spot && !(k > 2)} sad={!!spot && !right && f > 0.9} />
          {spot && k > 1 && k < 2.1 && <Bubble x={Math.max(110, Math.min(350, spot.x))} y={spot.id === 'cold' ? 146 : spot.y - 46} text={right ? 'I am home!' : spot.trouble} w={right ? 130 : 190} bad={!right} />}
        </Island>
      </Stage>
    </>
  )
}

type Spot = { x: number; y: number; r: number; name: string; ok?: boolean }
const PARTS: { id: AnimalId; bg: string; ground: string; s: number; x: number; y: number; spots: Spot[]; text: string }[] = [
  { id: 'camel', bg: 'evening', ground: 'sand', s: 1.75, x: 206, y: 222, text: 'Wide feet do not sink in the sand.', spots: [{ x: 16, y: -5, r: 34, name: 'the feet', ok: true }, { x: -3, y: -66, r: 28, name: 'the hump' }, { x: 51, y: -78, r: 28, name: 'the head' }] },
  { id: 'yak', bg: 'grey', ground: 'white', s: 2.6, x: 216, y: 218, text: 'Thick fur keeps the yak warm.', spots: [{ x: -8, y: -32, r: 38, name: 'the fur', ok: true }, { x: 40, y: -62, r: 26, name: 'the horns' }, { x: 40, y: -27, r: 26, name: 'the nose' }] },
  { id: 'fish', bg: 'seaDay', ground: 'sand', s: 4.6, x: 226, y: 184, text: 'The fish breathes with its gills.', spots: [{ x: 12, y: -14, r: 28, name: 'the gills', ok: true }, { x: -29, y: -14, r: 28, name: 'the tail' }, { x: 2, y: -31, r: 24, name: 'the top fin' }] },
  { id: 'frog', bg: 'day', ground: 'water', s: 4, x: 230, y: 206, text: 'Wide feet with skin push the water.', spots: [{ x: 28, y: -3, r: 34, name: 'the feet', ok: true }, { x: 0, y: -27, r: 30, name: 'the eyes' }, { x: 0, y: -9, r: 26, name: 'the tummy' }] },
]
// tap the part of the body that helps
export function Parts({ at, onRight }: { at: number; onRight: () => void }) {
  const [got, setGot] = useState(false)
  const [t, setT] = useState(0)
  useFrames((dt) => setT(t + dt))
  const { miss } = useScore()
  const { say } = useVoice()
  const p = PARTS[at]
  const tap = (s: Spot) => {
    if (got) return
    if (!s.ok) {
      thud()
      const why = `You tapped ${s.name}. ${p.text}`
      miss(why)
      return
    }
    cheer()
    setGot(true)
    say(p.text)
    setTimeout(() => { setGot(false); onRight() }, 3200)
  }
  return (
    <>
      <Stage w={460} h={270} label={`A big picture of the ${p.id}`}>
        <Paint />
        <rect width={460} height={270} fill={`url(#i2-${p.bg})`} />
        {p.id === 'fish' ? [0, 1, 2, 3, 4, 5, 6].map((i) => { const y = 270 - ((t * 34 + i * 47) % 290); return <circle key={i} cx={40 + ((i * 67) % 400)} cy={y} r={4 + (i % 3) * 2} fill="#fff" opacity="0.45" /> }) : <path d="M0 176Q120 150 240 172T460 160V270H0Z" fill={`url(#i2-${p.ground})`} opacity="0.6" />}
        <path d={`M0 ${p.id === 'fish' ? 244 : 206}Q115 ${p.id === 'fish' ? 232 : 196} 230 ${p.id === 'fish' ? 244 : 206}T460 ${p.id === 'fish' ? 240 : 204}V270H0Z`} fill={`url(#i2-${p.ground})`} />
        <Animal id={p.id} x={p.x} y={p.y} s={p.s} t={t} />
        {got ? (
          <g>
            <circle cx={p.x + p.spots[0].x * p.s} cy={p.y + p.spots[0].y * p.s} r={p.spots[0].r + Math.sin(t * 6) * 3} fill="none" stroke="#16a34a" strokeWidth="6" />
            <rect x={60} y={10} width={340} height={38} rx={19} fill="#fff" /><Txt x={230} y={35} size={18} fill="#15803d">{p.text}</Txt>
          </g>
        ) : p.spots.map((s) => <Hot key={s.name} x={p.x + s.x * p.s} y={p.y + s.y * p.s} r={s.r} label={`Tap ${s.name}`} onTap={() => tap(s)} />)}
      </Stage>
    </>
  )
}
