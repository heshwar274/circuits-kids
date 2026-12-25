import { useEffect, useState } from 'react'
import { useFrames } from '../../components/MagnetParts'
import { ease, mix } from '../game/ease'
import Same from '../game/Same'
import { cheer, click, thud } from '../game/sounds'
import { Stage, Txt } from '../kit'
import { useVoice } from '../voice'
import { CREW, ISLAND_STEPS } from './cast'
import { Animal, Buddy, Butterfly } from '../art/Creatures'
import Island, { IslandStrip } from './Island'
import { Herb, Roots } from '../art/Nature'

// 🏝️ The ending closes the story: the island is green and full of life again. Then a storm comes, as big as the first
// one. Now there are many roots, and they hold the soil. Some branches break; the island stays. And people plant a new
// tree for every tree they take. At last: the island and the student's own school ground, side by side.

const STORM = 6
const HOME: [string, string][] = [
  ['Herb, shrub and tree', 'Grass, a rose bush, a neem'],
  ['Grass held the hill', 'Grass holds your playground'],
  ['The leaf shows the roots', 'Pick up a leaf and look!'],
  ['The frog at the pond', 'The pigeon on your roof'],
  ['Many kinds are strong', 'Plant more than one kind'],
]
type Part = 'day' | 'storm' | 'morning' | 'home'
// shown and spoken
const TALE = {
  day: { text: 'Many years later the island is green again. But tonight a big storm comes!' },
  storm: { text: 'Everybody is safe on the ship. Will the soil stay this time?' },
  morning: { text: 'Yes! Many roots held the soil. And now people plant a new tree for every tree they take.' },
}

function Life({ t }: { t: number }) {
  return (
    <g>
      <Animal id="bird" walk t={t} s={0.42} x={((t * 32 + 60) % 520) - 30} y={64 + Math.sin(t * 2) * 6} /><Animal id="bird" walk t={t + 1} s={0.36} x={((t * 26 + 300) % 520) - 30} y={86} />
      <Animal id="camel" x={74} y={198} s={0.46} t={t} /><Animal id="yak" x={354} y={104} s={0.44} t={t} /><Animal id="fish" x={404 + Math.sin(t) * 12} y={238} s={0.55} t={t} /><Animal id="goat" x={296} y={208} s={0.42} t={t} />
      {CREW.map((p, i) => <Buddy key={p.id} p={p} x={150 + i * 27} y={210} s={0.4} t={t} wave={i % 2 === 0} />)}
      <Butterfly x={180 + Math.sin(t) * 18} y={150 + Math.sin(t * 2.4) * 6} t={t} />
    </g>
  )
}
// a look into the soil: many roots. (x, y) = the middle of the glass
const Glass = ({ x, y, k }: { x: number; y: number; k: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <defs><clipPath id="i2-glassy"><circle r={56} /></clipPath></defs>
    <g clipPath="url(#i2-glassy)"><rect x={-56} y={-56} width={112} height={50} fill="#dff3fc" /><rect x={-56} y={-8} width={112} height={64} fill="url(#i2-soil)" />{[-36, -12, 12, 36].map((d) => <g key={d}><Herb x={d} y={-8} grow={0.8} /><Roots x={d} y={-8} kind="fibrous" s={1.05} /></g>)}</g>
    <circle r={56} fill="none" stroke="#fff" strokeWidth="6" />
  </g>
)

export default function Alive({ onOver }: { best?: number; onOver: () => void }) {
  const [part, setPart] = useState<Part>('day')
  const [t, setT] = useState(0)
  useFrames((dt) => setT(t + dt))
  const { say } = useVoice()
  const over = part === 'storm' && t >= STORM
  useEffect(() => {
    if (part !== 'home') say(TALE[part].text)
    // speak once per part
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [part])
  useEffect(() => {
    if (part !== 'storm') return
    const a = [300, 2200, 4100].map((ms) => setTimeout(thud, ms))
    return () => a.forEach(clearTimeout)
  }, [part])
  const go = (p: Part) => {
    click()
    if (p === 'morning') cheer()
    setPart(p)
    setT(0)
  }
  const big = 'min-h-14 w-full rounded-full bg-emerald-600 px-6 py-2 text-xl font-extrabold text-white shadow active:scale-95 disabled:bg-slate-400'
  if (part === 'home') return (
    <>
      <IslandStrip at={ISLAND_STEPS.length} />
      <Same title="The island and your school ground" text="Look! Your school ground is like the island. Many plants and many animals live together there. This is called diversity." heads={['🏝️ The island', '🏫 Your school']} steps={ISLAND_STEPS} rows={HOME} go="🌿 I will look for it!" onOk={onOver} />
    </>
  )
  return (
    <div className="space-y-3">
      <IslandStrip at={ISLAND_STEPS.length} />
      <Stage w={460} h={250} label={{ day: 'The island is green and full of life again', storm: 'A big storm. The plants bend, but the roots hold', morning: 'The next morning: the soil and the plants are still there' }[part]}>
        {part === 'storm'
          ? <Island mood="storm" t={t} wind={over ? 5 : 17 + Math.sin(t * 9) * 6} wave={over ? 0 : Math.max(0, Math.sin(t * 0.9)) * 0.4} cam={[230, 160, 1.15]} front={t > 1.8 && <><Glass x={86} y={84} k={ease(t, 1.8, 2.4)} /><rect x={178} y={14} width={216} height={38} rx={19} fill="#fff" /><Txt x={286} y={40} size={20} fill="#15803d">Many roots hold on!</Txt></>} />
          : <Island t={t} cam={[mix(230, 200, ease(t, 0, 4)), 160, mix(1, 1.25, ease(t, 0, 4))]}><Life t={t} />{part === 'morning' && <g stroke="#7a5232" strokeWidth="3.5" strokeLinecap="round"><path d="M118 200l20 -4M126 198l4 -6M262 210l16 3" /></g>}</Island>}
      </Stage>
      <p role="status" className="rounded-2xl bg-white px-4 py-3 text-center text-xl font-extrabold text-slate-800">{TALE[part].text}</p>
      {part === 'day' && <button onClick={() => go('storm')} className={big}>🌩️ Let the storm come</button>}
      {part === 'storm' && <button disabled={!over} onClick={() => go('morning')} className={big}>{over ? '🌅 The next morning' : '👀 Watch…'}</button>}
      {part === 'morning' && <button onClick={() => go('home')} className={big}>🏫 And where you live? ➜</button>}
    </div>
  )
}
