import { useEffect, useState } from 'react'
import { EarthBall, Lander, MoonGround, Space } from '../art/Space'
import { mix } from '../game/ease'
import Same from '../game/Same'
import { sfx } from '../game/sfx'
import { cheer, thud } from '../game/sounds'
import { Go, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { Stage, Txt } from '../kit'
import { useVoice } from '../voice'
import { STEPS } from './cast'
import { MoonStrip } from './parts'

// 🌕 The ending: the lander that you measured comes down on the Moon, and you switch its engine. Slower than 4 metres in a second is a
// soft landing. A hard one is only a try on the computer, and you may try again.

const TALE = { // shown and spoken
  start: { text: 'The Moon is near! Switch the engine on and off. Touch down slower than 4.' },
  hard: { text: 'Too fast! Good that this was only a test on the computer. Try again!' },
  soft: { text: 'A soft landing! Every team used metres. Now the door opens, and it fits!' },
}
const HOME: [string, string][] = [
  ['The door: 100 cm', 'Your own height in cm'],
  ['The bolt under your eye', 'Your ruler, from above'],
  ['The thread on the Moon', 'A thread around your wrist'],
  ['2 km = 2000 m', 'The km on a road sign'],
  ['The satellite in a circle', 'The fan in your room'],
]
const MAX = 4
function Fly({ onOver }: { onOver: (soft: boolean) => void }) {
  const [h, setH] = useState(120)
  const [v, setV] = useState(8)
  const [on, setOn] = useState(false)
  const [open, setOpen] = useState(0)
  const [down, setDown] = useState(false)
  const t = useClock((dt) => {
    if (down) return setOpen(open + dt)
    const nv = Math.max(-2, v + (on ? -4.2 : 2.6) * dt)
    const nh = h - nv * dt * 1.6
    setV(nv)
    setH(Math.max(0, Math.min(125, nh)))
    if (nh > 0) return
    setDown(true)
    ;(nv < MAX ? cheer : thud)()
    setTimeout(() => onOver(nv < MAX), nv < MAX ? 3200 : 1500)
  })
  const speed = Math.max(0, v)
  const soft = speed < MAX
  return (
    <>
      <Stage w={460} h={280} label={`Height ${Math.round(h)} metres, speed ${speed.toFixed(0)} metres in one second`}>
        <Space t={t}>
          <EarthBall x={400} y={44} r={22} /><MoonGround y={222} />
          <Lander x={186} y={mix(244, 118, h / 125)} s={0.84} t={t} fire={on && !down ? 1 : 0} tilt={down && !soft ? 18 : 0} />
          {down && soft && <g><path d={`M186 226L${186 + Math.min(1, open) * 66} ${226 + Math.min(1, open) * 26}`} stroke="#e8650a" strokeWidth="8" strokeLinecap="round" />{open > 1 && <g transform={`translate(${mix(200, 330, (open - 1) / 1.8)} ${mix(230, 258, Math.min(1, (open - 1) * 1.4))})`}><rect x={-18} y={-20} width={36} height={12} rx={3} fill="url(#i2-white)" /><path d="M6 -20V-32H16" stroke="#64748b" strokeWidth="3" fill="none" />{[-12, 0, 12].map((d) => <circle key={d} cx={d} cy={-4} r={6} fill="#334155" />)}</g>}</g>}
          {down && !soft && [0, 1, 2, 3].map((i) => <circle key={i} cx={140 + i * 30} cy={240 - (i % 2) * 12} r={18} fill="#e2e8f0" opacity="0.7" />)}
        </Space>
        <rect x={300} y={78} width={150} height={60} rx={14} fill="#0b1220" opacity="0.9" /><Txt x={375} y={98} size={15} fill="#7dd3fc">height</Txt><Txt x={375} y={126} size={24} fill="#fff">{`${Math.round(h)} m`}</Txt>
        <rect x={300} y={146} width={150} height={60} rx={14} fill={soft ? '#15803d' : '#be123c'} /><Txt x={375} y={166} size={15} fill="#fff">speed</Txt><Txt x={375} y={194} size={24} fill="#fff">{Math.floor(speed)}</Txt>
        {down && <Pill x={130} y={34} w={170} fill={soft ? '#16a34a' : '#e11d48'} ink="#fff">{soft ? 'Soft landing!' : 'Too fast!'}</Pill>}
      </Stage>
      <Go disabled={down} onClick={() => { sfx(on ? 'switch' : 'rocket'); setOn(!on) }}>{on ? '✋ Engine off' : '🔥 Engine on'}</Go>
    </>
  )
}
export default function Landing({ onOver }: { best?: number; onOver: () => void }) {
  const [part, setPart] = useState<keyof typeof TALE | 'home'>('start')
  const [go, setGo] = useState(0)
  const { say } = useVoice()
  useEffect(() => {
    if (part !== 'home') say(TALE[part].text)
    // speak once per part
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [part])
  if (part === 'home') return <><MoonStrip at={STEPS.length} /><Same title="The Moon and your home" text="Look! You measure and move every day too. A good number with a good unit helps everywhere." heads={['🌙 The Moon', '🏠 You']} steps={STEPS} rows={HOME} go="📏 I will measure it!" onOk={onOver} /></>
  return (
    <div className="space-y-3">
      <MoonStrip at={STEPS.length} />
      <p role="status" className="rounded-2xl bg-white px-4 py-3 text-center text-xl font-extrabold text-slate-800">{TALE[part].text}</p>
      {!go ? <Stage w={460} h={250} label="The lander high over the Moon"><Space><MoonGround y={214} /><EarthBall x={400} y={44} r={22} /><Lander x={186} y={150} s={0.95} fire={0.5} /></Space></Stage> : <Fly key={go} onOver={(soft) => setPart(soft ? 'soft' : 'hard')} />}
      {(part === 'start' && !go) && <Go onClick={() => setGo(1)}>🌕 Go down</Go>}
      {part === 'hard' && <Go onClick={() => { setPart('start'); setGo(go + 1) }}>🔁 Try again</Go>}
      {part === 'soft' && <Go onClick={() => setPart('home')}>🏠 And where you live? ➜</Go>}
    </div>
  )
}
