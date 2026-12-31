import { Grip } from '../../game/RealParts'
import { useState } from 'react'
import { Paint } from '../../art/Nature'
import { Magnet } from '../../art/Things'
import Coach from '../../game/Coach'
import type { Result } from '../../game/Coach'
import { ease, mix } from '../../game/ease'
import Hot from '../../game/Hot'
import { sfx } from '../../game/sfx'
import { cheer, click, thud } from '../../game/sounds'
import { Go } from '../../game/ui'
import { useClock } from '../../game/useClock'
import { useSteps } from '../../game/useSteps'
import { Stage, Txt } from '../../kit'
import { useScore } from '../../score'
import type { LevelProps } from '../../types'
import { EarthClip } from './clips'
import { TrainStrip } from './Track'

// 🧭 Level 5, one idea: a magnet that can turn freely shows north. Make a needle into a magnet, let it float, and it turns to the
// north. Then find the way to Grandma at three forks in the fog.

const RESULTS: Result[] = [
  { rule: 'A free magnet shows north', saw: 'You rubbed a needle with a magnet. On the water it turned to the north by itself.', means: 'This is a compass. Its needle is a small magnet, and the Earth is a big one.' },
  { rule: 'Red shows north. Then find the others', saw: 'You found the way in thick fog at three forks.', means: 'When you look to the north, east is on your right, west on your left, and south behind you.' },
]
const FIRST = { rub: 'Fog! We see nothing. Let us make a compass. Rub the needle five times, always the same way.', float: 'Now put the needle on the water.', clip: 'Watch why the needle turns.' }

function Needle({ part, onRubbed, onTurned }: { part: 'rub' | 'float'; onRubbed: () => void; onTurned: () => void }) {
  const [rubs, setRubs] = useState(0)
  const [stroke, setStroke] = useState(0) // seconds of the stroke
  const [swim, setSwim] = useState(0)
  const t = useClock((dt) => {
    if (stroke) {
      const n = stroke + dt
      setStroke(n > 0.7 ? 0 : n)
      if (n > 0.7) {
        setRubs(rubs + 1)
        if (rubs + 1 === 5) onRubbed()
      }
    }
    if (swim) {
      if (swim < 4 && swim + dt >= 4) onTurned()
      setSwim(swim + dt)
    }
  })
  const k = ease(stroke, 0, 0.7)
  const angle = mix(100, 0, ease(swim, 0.8, 2.4)) + Math.sin(swim * 5) * 14 * Math.max(0, 1 - swim / 3.6)
  return (
    <>
      <Stage w={460} h={250} label={part === 'rub' ? `The needle was rubbed ${rubs} times` : 'The needle on a leaf in a bowl of water'}>
        <Paint /><rect width={460} height={250} fill="#ead7bb" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M0 ${30 + i * 62}H460`} stroke="#d9c09a" strokeWidth="3" />)}
        {part === 'rub' ? (
          <g>
            <path d="M110 158H342" stroke="#64748b" strokeWidth="9" strokeLinecap="round" /><path d="M342 153L372 158L342 163Z" fill="#64748b" /><path d="M112 156H330" stroke="#fff" strokeWidth="2.4" opacity="0.7" />
            <Magnet x={stroke ? mix(120, 350, k) : 120} y={stroke ? 116 - Math.max(0, k - 0.92) * 200 : 108 + Math.sin(t * 3) * 3} w={78} h={34} a={90} />
            <Grip x={stroke ? mix(120, 350, k) : 120} y={(stroke ? 116 - Math.max(0, k - 0.92) * 200 : 108 + Math.sin(t * 3) * 3) - 30} a={-62} len={170} />
            <path d="M150 194H310M296 184L312 194L296 204" stroke="#f59e0b" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={170 + i * 30} cy={226} r={10} fill={rubs > i ? '#16a34a' : '#fff'} />)}
          </g>
        ) : (
          <g>
            <circle cx={230} cy={128} r={112} fill="#10240f" opacity="0.12" /><circle cx={230} cy={124} r={110} fill="#fff" /><circle cx={230} cy={124} r={98} fill="url(#i2-water)" />
            {swim > 0 ? <g transform={`translate(230 124) rotate(${angle})`}>{[1, 2].map((i) => <circle key={i} r={30 + ((t * 18 + i * 20) % 44)} fill="none" stroke="#fff" strokeWidth="2" opacity="0.4" />)}<path d="M0 -50Q36 -20 26 20Q14 44 0 50Q-14 44 -26 20Q-36 -20 0 -50Z" fill="url(#i2-leaf)" /><path d="M0 -66V0" stroke="#e11d48" strokeWidth="7" strokeLinecap="round" /><path d="M0 0V60" stroke="#64748b" strokeWidth="7" strokeLinecap="round" /></g> : <Txt x={230} y={130} size={18}>a bowl of water</Txt>}
            {swim > 2.6 && <><rect x={330} y={14} width={112} height={36} rx={18} fill="#e11d48" /><Txt x={386} y={39} size={19} fill="#fff">north ⬆</Txt></>}
          </g>
        )}
      </Stage>
      {part === 'rub' && rubs < 5 && <Go disabled={stroke > 0} onClick={() => { sfx('scratch'); setStroke(0.01) }}>🧲 Rub the needle</Go>}
      {part === 'float' && !swim && <Go onClick={() => { setSwim(0.01); setTimeout(cheer, 2600) }}>🍃 Put it on the water</Go>}
    </>
  )
}

const FORKS = [
  { faces: 90, want: 0, todo: 'Grandma lives in the north. The red end shows north. Which track?', wrong: 'The red end of the needle shows north. Take the track on that side.' },
  { faces: 0, want: 0, todo: 'Another fork. Still go north! Which track?', wrong: 'The red end points straight ahead. So north is straight ahead.' },
  { faces: 0, want: 90, todo: 'The last fork. Now go east! You look to the north. Where is east?', wrong: 'When you look to the north, east is on your right.' },
]
const WAYS = [['left', -90], ['ahead', 0], ['right', 90]] as const
function Fork({ n, onRight }: { n: number; onRight: () => void }) {
  const f = FORKS[n]
  const [way, setWay] = useState<number | null>(null)
  const [s, setS] = useState(0)
  const { miss } = useScore()
  const t = useClock((dt) => {
    if (way === null) return
    if (s < 1.9 && s + dt >= 1.9) onRight()
    setS(s + dt)
  })
  const k = ease(s, 0, 1.8)
  const tap = (turn: number) => {
    if (way !== null) return
    if ((((f.faces + turn) % 360) + 360) % 360 !== f.want) {
      thud()
      return miss(f.wrong)
    }
    click()
    cheer()
    setWay(turn)
  }
  const X = 150
  const at = way === 0 ? [X, mix(196, 20, k), 0] : way ? [k < 0.4 ? X : mix(X, X + way * 1.4, (k - 0.4) / 0.6), k < 0.4 ? mix(196, 122, k / 0.4) : 122, k < 0.4 ? 0 : way] : [X, 196, 0]
  return (
    <Stage w={460} h={262} label="A fork in the fog, seen from above, and the compass">
      <Paint /><rect width={460} height={262} fill="url(#i2-green)" />{[[34, 60], [40, 214], [262, 210], [258, 46], [96, 30], [214, 236]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r={17} fill="url(#i2-leaf)" /><circle cx={x - 5} cy={y - 5} r={6} fill="#fff" opacity="0.2" /></g>)}
      <g fill="none" stroke="#c3ccd6" strokeWidth="32"><path d={`M${X} 270V-10`} /><path d={`M-10 122H296`} /></g><g fill="none" stroke="#e11d48" strokeWidth="3" strokeDasharray="10 8" opacity="0.7"><path d={`M${X} 270V-10M-10 122H296`} /></g>
      <g transform={`translate(${at[0]} ${at[1]}) rotate(${at[2]})`}><path d="M-13 32V-16Q-12 -38 0 -42Q12 -38 13 -16V32Q0 36 -13 32Z" fill="url(#i2-white)" /><path d="M-8 -20Q0 -34 8 -20V-12H-8Z" fill="#14284b" /><path d="M0 -4V28" stroke="#1d4ed8" strokeWidth="6" /></g>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <ellipse key={i} cx={((i * 97 + t * 14) % 420) - 60} cy={24 + ((i * 61) % 210)} rx={88} ry={30} fill="#fff" opacity={0.5 - 0.35 * k} />)}
      <rect x={300} width={160} height={262} fill="#1f2f49" /><circle cx={380} cy={112} r={68} fill="#fff" stroke="#c9a24a" strokeWidth="9" />
      <g transform={`translate(380 112) rotate(${-f.faces + Math.sin(t * 2.4) * 2.5})`}><path d="M-11 0L0 -50L11 0Z" fill="#e11d48" /><path d="M-11 0L0 50L11 0Z" fill="#8b97a6" /></g><circle cx={380} cy={112} r={6} fill="#1f2937" />
      <g transform={`rotate(${-f.faces} 380 112)`}><text x={380} y={63} transform={`rotate(${f.faces} 380 57)`} fontSize="17" fontWeight={800} textAnchor="middle" fill="#e11d48">N</text></g>
      <Txt x={380} y={216} size={18} fill="#fff">Compass</Txt><Txt x={380} y={240} size={15} fill="#b8c7dc">red = north</Txt>
      {way === null && WAYS.map(([name, turn]) => { const x = X + (turn / 90) * 92; const y = turn ? 122 : 40; return <g key={name}><circle cx={x} cy={y} r={24} fill="#fff" /><g transform={`translate(${x} ${y}) rotate(${turn})`}><path d="M0 12V-10M-9 -2L0 -12L9 -2" stroke="#1d4ed8" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g><Hot x={x} y={y} r={32} label={`Go ${name}`} onTap={() => tap(turn)} /></g> })}
    </Stage>
  )
}

export default function Fog({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [part, setPart] = useState<keyof typeof FIRST>('rub')
  const [n, setN] = useState(0)
  return (
    <>
      <TrainStrip at={4} />
      <Coach step={step} steps={2} todo={step === 0 ? FIRST[part] : FORKS[n].todo} hint={step === 0 ? 'Tap the green button.' : FORKS[n].wrong} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && part !== 'clip' && <Needle part={part} onRubbed={() => setPart('float')} onTurned={() => setPart('clip')} />}
        {step === 0 && part === 'clip' && <EarthClip onEnd={() => finish(0)} />}
        {step === 1 && <Fork key={n} n={n} onRight={() => (n < 2 ? setN(n + 1) : finish(1))} />}
      </Coach>
    </>
  )
}
