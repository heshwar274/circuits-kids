import { useState } from 'react'
import { useFrames } from '../../components/MagnetParts'
import { ease, mix } from '../game/ease'
import Hot from '../game/Hot'
import { sfx } from '../game/sfx'
import { cheer, click, thud } from '../game/sounds'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import { crew } from './cast'
import { Animal, Bubble, Buddy } from '../art/Creatures'
import { Ship } from '../art/Things'
import Island from './Island'
import { Herb, Meadow, Shrub, Tree } from '../art/Nature'

// 🌱 The pictures of level 1: the goat finds out what must come first; three seeds grow; then three wishes, three plants.

const BIG = 'min-h-16 w-full rounded-2xl border-4 border-white bg-white px-3 py-2 text-xl font-extrabold text-slate-800 shadow active:scale-95 disabled:opacity-50'

// goat first, or seeds first? The goat finds out by itself; trying costs no star.
export function First({ onEmpty, onSeeds }: { onEmpty: () => void; onSeeds: () => void }) {
  const [walk, setWalk] = useState(-1) // seconds of the goat's walk
  const [t, setT] = useState(0)
  useFrames((dt) => {
    setT(t + dt)
    if (walk < 0 || walk >= 5) return
    setWalk(walk + dt)
    if (walk < 2 && walk + dt >= 2) { thud(); onEmpty() }
  })
  const busy = walk >= 0 && walk < 5
  const x = walk < 0 ? 0 : walk < 3.6 ? ease(walk, 0, 1.8) : 1 - ease(walk, 3.6, 5)
  const at = mix(278, 172, x)
  return (
    <>
      <Stage w={460} h={250} label="The ship at the empty island, with a goat and a bag of seeds">
        <Island green={0} t={t} cam={[240, 172, 1.3]}>
          <Ship x={352} y={208} s={0.8} t={t}><Buddy p={crew('asha')} x={-10} y={1} s={0.5} t={t} /><Buddy p={crew('rohan')} x={-34} y={1} s={0.5} t={t} /></Ship>
          <Animal id="goat" x={at} y={206} s={0.86} t={t} walk={busy && (walk < 1.8 || walk > 3.6)} flip={walk < 3.6} sad={walk > 1.8} />
          {walk > 1.9 && walk < 3.7 && <Bubble x={at - 14} y={158} text="No food! No shade!" w={180} bad />}
        </Island>
      </Stage>
      <div className="grid grid-cols-2 gap-2">
        <button disabled={walk >= 0} onClick={() => { sfx('goat+crunch@0.9'); setWalk(0) }} className={BIG}><span className="block text-3xl">🐐</span>The goat first</button>
        <button disabled={busy} onClick={() => { sfx('sand'); onSeeds() }} className={BIG}><span className="block text-3xl">🌱</span>The seeds first</button>
      </div>
    </>
  )
}

const X = [80, 224, 372]
const G = 186 // the ground
const STEMS = [
  { id: 'herb', name: 'Herb', line: 'small and soft' },
  { id: 'shrub', name: 'Shrub', line: 'many stems' },
  { id: 'tree', name: 'Tree', line: 'one thick trunk' },
]
const Three = ({ g, t }: { g: number; t: number }) => {
  const w = Math.sin(t * 1.8) * 5
  return <><Herb x={X[0]} y={G} grow={g * 1.4} sway={w} /><Shrub x={X[1]} y={G} grow={g * 1.1} sway={w} /><Tree x={X[2]} y={G} grow={g * 1.36} sway={w} /></>
}

// push three seeds into the soil, let 10 years pass, then tap each plant
export function Grow({ onSown, onGrown, onFelt }: { onSown: () => void; onGrown: () => void; onFelt: () => void }) {
  const [sown, setSown] = useState<number[]>([])
  const [g, setG] = useState(0) // 0 to 1: how far they have grown
  const [growing, setGrowing] = useState(false)
  const [felt, setFelt] = useState<string[]>([])
  const [t, setT] = useState(0)
  useFrames((dt) => {
    setT(t + dt)
    if (!growing) return
    const n = Math.min(1, g + dt / 4)
    setG(n)
    if (n < 1) return
    setGrowing(false)
    cheer()
    onGrown()
  })
  const sow = (i: number) => {
    if (sown.includes(i)) return
    sfx('dig')
    setSown([...sown, i])
    if (sown.length === 2) onSown()
  }
  const feel = (id: string) => {
    if (felt.includes(id)) return
    click()
    const all = [...felt, id]
    setFelt(all)
    if (all.length === STEMS.length) onFelt()
  }
  return (
    <>
      <Stage w={460} h={250} label="Three seeds and the soil of the island">
        <Meadow g={G} h={250} bare={g < 0.3}>
          {growing && Array.from({ length: 14 }, (_, i) => { const y = (t * 260 + i * 41) % (G + 10); return <path key={i} d={`M${(i * 67 + 20) % 460} ${y - 12}v11`} stroke="#5cc4f5" strokeWidth="3" strokeLinecap="round" opacity="0.8" /> })}
          {g > 0 && <Three g={Math.max(0.05, ease(g, 0, 1))} t={t} />}
          {growing && <g><rect x={176} y={12} width={108} height={34} rx={17} fill="#fff" /><Txt x={230} y={36} size={20}>Year {Math.floor(g * 10)}</Txt></g>}
          {g === 0 && X.map((x, i) => sown.includes(i)
            ? <g key={x}><ellipse cx={x} cy={G} rx={24} ry={9} fill="#7a4d28" /><ellipse cx={x} cy={G + 24} rx={7} ry={10} fill="#e9bd7d" /></g>
            : <g key={x}><g transform={`translate(0 ${Math.sin(t * 3 + i) * 3})`}><ellipse cx={x} cy={G - 44} rx={9} ry={13} fill="#d79a55" /><ellipse cx={x - 3} cy={G - 48} rx={2.6} ry={5} fill="#fff" opacity="0.55" /><path d={`M${x} ${G - 26}v13M${x - 6} ${G - 19}l6 7l6 -7`} stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" /></g><Hot x={x} y={G - 32} r={38} label={`Push seed ${i + 1} into the soil`} onTap={() => sow(i)} /></g>)}
          {g >= 1 && STEMS.map((s, i) => felt.includes(s.id)
            ? <g key={s.id}><rect x={X[i] - 70} y={196} width={140} height={48} rx={14} fill="#fff" /><Txt x={X[i]} y={217} size={20} fill="#15803d">{s.name}</Txt><Txt x={X[i]} y={236} size={16}>{s.line}</Txt></g>
            : <Hot key={s.id} x={X[i]} y={G - 24} r={34} label={`Feel stem ${i + 1}`} onTap={() => feel(s.id)} />)}
        </Meadow>
      </Stage>
      {sown.length === 3 && g === 0 && !growing && <button onClick={() => { sfx('pour'); setGrowing(true) }} className="min-h-14 w-full rounded-full bg-emerald-600 px-6 py-2 text-xl font-extrabold text-white shadow active:scale-95">💧 Water them for 10 years</button>}
    </>
  )
}

const WRONG = [
  ['', 'The shrub has hard stems. Look for the small, soft plant.', 'The tree is tall and hard. Look for the small, soft plant.'],
  ['Everybody sees the bird in the small herb. Look for the thick bush.', '', 'Under the tree there is only a trunk. Look for the thick bush.'],
  ['The herb is too small for shade. Look for the tall plant.', 'The shrub is too low for shade. Look for the tall plant.', ''],
]
const START = [[224, 236], [224, 226], [196, 240]]
// three wishes, one after the other: the goat, the bird, the children. wish: which one now
export function Wishes({ wish, onRight }: { wish: number; onRight: () => void }) {
  const [to, setTo] = useState(-1)
  const [k, setK] = useState(0)
  const [t, setT] = useState(0)
  const { miss } = useScore()
  useFrames((dt) => {
    setT(t + dt)
    if (to < 0) return
    const n = k + dt
    setK(n)
    if (k < 1.1 && n >= 1.1) {
      if (to === wish) cheer()
      else {
        thud()
        miss(WRONG[wish][to])
      }
    }
    if (n < (to === wish ? 2.6 : 2)) return
    setTo(-1)
    setK(0)
    if (to === wish) onRight()
  })
  const f = to < 0 ? 0 : ease(k, 0, 1)
  const back = to >= 0 && to !== wish ? 1 - ease(k, 1.4, 2) : 1
  const [sx, sy] = START[wish]
  const x = to < 0 ? sx : mix(sx, X[to] + (wish === 0 ? -34 : wish === 1 ? -4 : -18), f * back)
  const y = to < 0 ? sy : mix(sy, wish === 1 && to > 0 ? G - 14 : G + 8, f * back)
  const right = to === wish && k >= 1
  const moving = to >= 0 && !(f === 1 && k < 1.4) && !right
  const bird = <Animal id="bird" x={x} y={y} s={1.25} t={t} walk={moving} flip={to >= 0 && X[to] < sx} />
  return (
    <>
      <Stage w={460} h={250} label="A herb, a shrub and a tree. Which animal needs which plant?">
        <Meadow g={G} h={250}>
          {wish === 1 && right && bird}
          <Three g={1} t={t} />
          {wish === 2 && right && <ellipse cx={X[2]} cy={G + 8} rx={66} ry={12} fill="#10240f" opacity="0.35" />}
          {wish === 0 && <Animal id="goat" x={x} y={y} s={1} t={right ? t * 3 : t} walk={moving} flip={to >= 0 && X[to] < sx && !right} />}
          {wish === 1 && !right && bird}
          {wish === 2 && [0, 1].map((i) => <Buddy key={i} p={crew(i ? 'priya' : 'bablu')} x={x + i * 38} y={y} s={0.72} t={t} walk={moving} feel={right ? 'happy' : 'sad'} />)}
          {right && <Bubble x={Math.max(100, Math.min(360, x + 10))} y={wish === 1 ? 112 : wish === 2 ? 64 : 126} text={['Yummy!', 'Nobody sees me!', 'Cool shade!'][wish]} w={[110, 170, 140][wish]} />}
          {to < 0 && X.map((px, i) => <Hot key={px} x={px} y={G - [26, 34, 74][i]} r={36} label={`The ${STEMS[i].name.toLowerCase()}`} onTap={() => { sfx('steps'); setTo(i); setK(0) }} />)}
        </Meadow>
      </Stage>
    </>
  )
}
