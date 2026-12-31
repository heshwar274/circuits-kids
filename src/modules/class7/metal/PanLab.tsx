import { useState } from 'react'
import { Paint } from '../../art/Nature'
import { ease, lin, mix, rnd } from '../../game/ease'
import Hot from '../../game/Hot'
import { Grip } from '../../game/RealParts'
import { sfx } from '../../game/sfx'
import { cheer, click, thud } from '../../game/sounds'
import { Go, Note } from '../../game/ui'
import { useClock } from '../../game/useClock'
import { useVoice } from '../../voice'
import { Stage, Txt } from '../../kit'
import { KAVYA } from './cast'

// 🍳 The student builds a pan, cooks an egg with it and touches the handle again and again (owner's idea, 2026-12-29).
// Every mix may be tried; both kinds of handle must be felt before it goes on. Heat in a handle cannot be seen, only felt.

type Mat = 'steel' | 'wood' | 'plastic'
type Touch = { min: number; feel: 'cool' | 'warm' | 'hot' }
type End = 'burnt' | 'melted' | 'ouch' | 'good'

const MATS: { id: Mat; name: string; c: string; light: string; sound: string }[] = [
  { id: 'steel', name: 'Steel', c: '#8793a5', light: '#d5dde7', sound: 'plate' },
  { id: 'wood', name: 'Wood', c: '#a5672a', light: '#cf9455', sound: 'tock' },
  { id: 'plastic', name: 'Plastic', c: '#1f2937', light: '#64748b', sound: 'clack' },
]
const mat = (id: Mat) => MATS.find((m) => m.id === id)!
const FEEL = { cool: { c: 'bg-sky-200 text-sky-950', text: '🙂 cool' }, warm: { c: 'bg-amber-200 text-amber-950', text: '😐 warm' }, hot: { c: 'bg-red-600 text-white', text: '🔥 hot!' } }
const END: Record<End, string> = {
  burnt: 'Smoke! The wooden pan burns, and the egg is still raw. Build a new pan.',
  melted: 'Oh no, the plastic pan melts! Build a new pan.',
  ouch: 'Ouch! The heat went from the fire through the steel, into your hand. Try another handle.',
  good: 'The egg is ready, and the handle stayed cool! Now put on a steel handle and feel the difference.',
}
const TOUCHES = 3
const MIN = 0.5 // one second of the picture = half a minute in the kitchen
const heatOf = (handle: Mat, min: number) => (handle === 'steel' ? 30 + 45 * (1 - Math.exp(-min / 2.6)) : 30 + 5 * (1 - Math.exp(-min / 5)))
const clock = (min: number) => `${Math.floor(min)}:${String(Math.floor((min % 1) * 60)).padStart(2, '0')}`
const feelOf = (deg: number): Touch['feel'] => (deg < 40 ? 'cool' : deg < 54 ? 'warm' : 'hot')

// the pan from the side; (0, 0) = middle of its bottom
function Pan({ body, handle, bad = 0, egg = -1, show = 0, sample }: { body?: Mat; handle?: Mat; bad?: number; egg?: number; show?: number; sample?: boolean }) {
  const b = body && mat(body)
  const h = handle && mat(handle)
  const sag = body === 'plastic' ? bad * 20 : 0
  return (
    <g>
      {h ? <g><rect x={66} y={-33} width={128} height={15} rx={7} fill={h.c} /><rect x={74} y={-30} width={112} height={4} rx={2} fill={h.light} /></g> : !sample && <rect x={66} y={-33} width={128} height={15} rx={7} fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="6 5" />}
      {b ? <g>
        {egg >= 0 && <g><ellipse cx={0} cy={-38} rx={42} ry={7} fill="#fff" opacity={mix(0.35, 1, egg)} /><ellipse cx={2} cy={-43} rx={14} ry={8} fill="#ffb81c" /></g>}
        <path d={`M-76 -38H76L62 ${-4 + sag * 0.3}Q30 ${sag + 2} 0 ${sag}Q-30 ${sag + 2} -62 ${-4 + sag * 0.3}Z`} fill={b.c} />
        <path d="M-72 -34H72" stroke={b.light} strokeWidth="4" strokeLinecap="round" />
        {body === 'wood' && <path d="M-76 -38H76L62 -4Q0 4 -62 -4Z" fill="#1a1210" opacity={bad * 0.85} />}
      </g> : <path d="M-76 -38H76L62 -4Q0 4 -62 -4Z" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="6 5" />}
      {show > 0 && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={mix(-30, 186, Math.min(show, 1) * ((i + 1) / 5))} cy={mix(-14, -26, (i + 1) / 5)} r={7} fill="#ff5a1f" opacity="0.9" />)}
    </g>
  )
}

const Kitchen = () => (
  <g>
    <rect width={460} height={264} fill="#fdf1dc" />
    {Array.from({ length: 24 }, (_, i) => <rect key={i} x={(i % 8) * 58 + 2} y={Math.floor(i / 8) * 44 + 62} width={54} height={40} rx={3} fill={(i + Math.floor(i / 8)) % 2 ? '#f6e3c0' : '#fbeed6'} />)}
    <rect x={18} y={48} width={130} height={8} rx={3} fill="#a5672a" />
    {['#c0392b', '#e0a020', '#4d8b3a'].map((c, i) => <g key={c}><rect x={30 + i * 38} y={20} width={26} height={28} rx={4} fill={c} /><rect x={28 + i * 38} y={15} width={30} height={8} rx={3} fill="#64748b" /></g>)}
    <rect y={226} width={460} height={40} fill="#8a6a4d" /><rect y={222} width={460} height={8} fill="#b08d6b" />
  </g>
)
const Stove = ({ t }: { t: number }) => (
  <g>
    <rect x={64} y={196} width={232} height={28} rx={7} fill="#cbd5e1" /><circle cx={92} cy={210} r={8} fill="#1f2937" /><path d="M92 210V203" stroke="#fff" strokeWidth="3" />
    <rect x={150} y={186} width={60} height={11} rx={4} fill="#334155" />
    {[-22, -11, 0, 11, 22].map((d, i) => <path key={d} d={`M${180 + d - 5} 187Q${180 + d - 5} 176 ${180 + d} ${168 + Math.sin(t * 11 + i * 2) * 2.5}Q${180 + d + 5} 176 ${180 + d + 5} 187Z`} fill="#3b8bff" />)}
    <path d="M112 197V166M248 197V166M104 165H256" stroke="#1f2937" strokeWidth="5" strokeLinecap="round" />
  </g>
)

export default function PanLab({ onOk }: { onOk: () => void }) {
  const [body, setBody] = useState<Mat>()
  const [handle, setHandle] = useState<Mat>()
  const [cooking, setCooking] = useState(false)
  const [s, setS] = useState(0) // seconds on the fire
  const [touch, setTouch] = useState(-9) // when the hand went down
  const [felt, setFelt] = useState<Touch[]>([])
  const [end, setEnd] = useState<End>()
  const [tried, setTried] = useState({ cool: false, hot: false })
  const [note, setNote] = useState('')
  const { say } = useVoice()
  const over = tried.cool && tried.hot
  const min = s * MIN
  const steel = body === 'steel'
  const tell = (text: string) => { setNote(text); say(text) }
  const finish = (e: End) => {
    setEnd(e)
    const now = { cool: tried.cool || e === 'good', hot: tried.hot || e === 'ouch' }
    setTried(now)
    if (e === 'good') cheer()
    else if (e === 'ouch') sfx('sizzle')
    else thud()
    if (now.cool && now.hot) { setNote(''); return void setTimeout(onOk, 1800) } // the coach says what was seen
    tell(END[e])
  }
  const t = useClock((dt) => {
    if (!cooking || end) return
    const next = s + dt
    setS(next)
    if (!steel && next >= 4) return finish(body === 'wood' ? 'burnt' : 'melted')
    const last = felt.at(-1)
    if (last?.feel === 'hot' && next > touch + 0.7) return finish('ouch')
    if (steel && handle !== 'steel' && felt.length >= TOUCHES && next * MIN >= 3 && next > touch + 1.2) finish('good')
  })
  const build = () => { click(); setCooking(false); setEnd(undefined); setS(0); setTouch(-9); setFelt([]); setNote(''); if (!steel) setBody(undefined); setHandle(undefined) }
  const cook = () => { sfx('match+sizzle@0.8'); setCooking(true); setNote('') }
  const feel = () => {
    const deg = heatOf(steel ? handle! : 'wood', min)
    sfx('put')
    setTouch(s)
    setFelt([...felt, { min, feel: feelOf(deg) }])
  }
  const pick = (part: 'body' | 'handle', m: Mat) => { sfx(mat(m).sound); if (part === 'body') setBody(m); else setHandle(m) }
  const down = end === 'ouch' ? 0 : ease(s, touch, touch + 0.3) * (1 - ease(s, touch + 0.8, touch + 1.1))
  const bad = steel ? 0 : lin(s, 1.2, 4)
  const mustSteel = tried.cool && !tried.hot

  return (
    <>
      <Stage w={460} h={264} label={cooking ? `Pan of ${body} with a handle of ${handle}, on the fire for ${min.toFixed(1)} minutes` : 'Build your pan: choose the pan and the handle'}>
        {cooking ? (
          <g>
            <Kitchen /><Stove t={t} />
            <g transform="translate(180 162)"><Pan body={body} handle={handle} bad={bad} egg={steel ? lin(min, 0.4, 3) : 0} show={end === 'ouch' ? ease(t % 3, 0, 1.6) : 0} /></g>
            {steel && min > 0.8 && [0, 1, 2].map((i) => { const u = (t * 0.5 + i / 3) % 1; return <path key={i} d={`M${160 + i * 22} ${112 - u * 34}q7 -8 0 -16t0 -16`} stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" opacity={0.8 * (1 - u)} /> })}
            {bad > 0.15 && Array.from({ length: 9 }, (_, i) => { const u = (t * 0.4 + i / 9) % 1; return <circle key={i} cx={150 + rnd(i) * 70 + Math.sin(t + i) * 8} cy={128 - u * 110} r={8 + u * 14} fill="#475569" opacity={bad * 0.55 * (1 - u)} /> })}
            <Grip x={340} y={mix(66, 128, down)} a={-62} s={1.15} len={240} sleeve={KAVYA.jersey} skin={KAVYA.skin} />
            {end === 'ouch' && <g><path d="M262 30L276 50L298 42L294 62L318 68L296 80L304 100L280 92L268 110L258 90L236 98L244 78L222 70L244 60L238 40L258 48Z" fill="#dc2626" /><Txt x={270} y={77} size={19} fill="#fff">Ouch!</Txt></g>}
            <rect x={352} y={196} width={98} height={30} rx={15} fill="#1e3a5f" /><Txt x={401} y={217} size={18} fill="#fff">{`⏱ ${clock(min)}`}</Txt>
          </g>
        ) : (
          <g>
            <Paint /><rect width={460} height={264} fill="#e8f1f8" /><rect y={118} width={460} height={148} fill="#d9b98c" /><rect y={114} width={460} height={8} fill="#b08d6b" />
            <g transform="translate(176 100)"><Pan body={body} handle={handle} /></g>
            <Txt x={118} y={146} size={19}>1. The pan</Txt><Txt x={342} y={146} size={19}>2. The handle</Txt>
            {MATS.map((m, i) => <g key={m.id}>
              {body === m.id && <circle cx={46 + i * 72} cy={192} r={33} fill="#fff" />}
              <g transform={`translate(${46 + i * 72} 206) scale(0.36)`}><Pan body={m.id} sample /></g>
              {handle === m.id && <circle cx={270 + i * 72} cy={192} r={33} fill="#fff" />}
              <g transform={`translate(${270 + i * 72} 192) rotate(-24)`}><rect x={-27} y={-6} width={54} height={12} rx={6} fill={m.c} /><rect x={-22} y={-3.5} width={44} height={3} rx={1.5} fill={m.light} /></g>
              <Txt x={46 + i * 72} y={246} size={17}>{m.name}</Txt><Txt x={270 + i * 72} y={246} size={17}>{m.name}</Txt>
              <Hot x={46 + i * 72} y={192} r={33} show={!body} label={`Pan of ${m.name}`} onTap={() => pick('body', m.id)} />
              {(!mustSteel || m.id === 'steel') && <Hot x={270 + i * 72} y={192} r={33} show={!!body && !handle} label={`Handle of ${m.name}`} onTap={() => pick('handle', m.id)} />}
            </g>)}
          </g>
        )}
      </Stage>
      {cooking && <div aria-live="polite" className="flex min-h-10 flex-wrap items-center justify-center gap-2">{felt.map((f, i) => <span key={i} className={`rounded-full px-3 py-1 text-base font-extrabold ${FEEL[f.feel].c}`}>{clock(f.min)} {FEEL[f.feel].text}</span>)}</div>}
      <Note>{note}</Note>
      {!cooking && <Go disabled={!body || !handle} onClick={cook}>🔥 Cook an egg</Go>}
      {cooking && !end && <Go disabled={s < touch + 1.2} onClick={feel}>✋ Touch the handle</Go>}
      {end && !over && <Go onClick={build}>🔧 Build again</Go>}
    </>
  )
}
