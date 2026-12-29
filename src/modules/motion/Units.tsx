import { useState } from 'react'
import type { ReactNode } from 'react'
import { Lander, MoonGround, Space } from '../art/Space'
import { EarthBall, MoonBall } from '../art/Space'
import { Paint } from '../art/Nature'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix } from '../game/ease'
import { beep, cheer, thud } from '../game/sounds'
import { Cards, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { LadderClip } from './clips'
import { Bolt, MoonStrip } from './parts'
import { MEETS } from './meet'

// 🔢 Level 4, one idea: a number needs its unit. The test computer of the lander wants metres, the message says 2 kilometres. A wrong
// number, and the lander falls in the test. Then: which unit fits to which thing?

const RESULTS: Result[] = [
  { rule: '2 km = 2000 m', saw: 'The computer wanted metres. With 2000 it braked at the right time.', means: 'This is why the spacecraft of 1999 was lost: the teams used different units, and nobody changed them.' },
  { rule: 'Every length has a good unit', saw: 'Kilometres for the way to the Moon, metres for the lander, centimetres for a pencil, millimetres for an ant.', means: 'Always write the unit after the number. A number alone tells nothing.' },
]
const TODO = { type: 'The lander is 2 kilometres high. The computer wants metres. Which number is right?', clip: 'Watch how big units become small units.' }

function Test({ onSoft }: { onSoft: () => void }) {
  const [pick, setPick] = useState(0)
  const [s, setS] = useState(0)
  const { miss } = useScore()
  const good = pick === 2000
  const END = good ? 4 : 2.4
  const t = useClock((dt) => {
    if (!pick || s >= END) return
    const n = s + dt
    setS(n)
    if (n < END) return
    if (good) {
      cheer()
      return setTimeout(onSoft, 900)
    }
    thud()
    const why = pick === 2 ? 'The computer read 2 metres. It thought: we are down! It switched the engine off too early.' : 'The computer read 200 metres. It braked much too early, high above the ground. Then the fuel was empty. One kilometre is 1000 metres.'
    miss(why)
  })
  const k = good ? ease(s, 0, 3.6) : Math.min(1, (s / 2.2) ** 2)
  const crash = !!pick && !good && s >= 2.2
  return (
    <>
      <Stage w={460} h={262} label="A test on the computer: the lander over the Moon">
        <Space t={t}>
          <MoonGround y={202} /><rect y={250} width={460} height={12} fill="#a9b3c1" />
          <Lander x={150} y={mix(118, 226, k)} s={0.8} t={t} fire={!pick ? 0.7 : good ? (s < 3.6 ? 0.9 : 0) : s < 0.5 ? 0.6 : 0} tilt={crash ? 24 : !good && pick ? k * 8 : 0} />
          {crash && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={96 + i * 28} cy={222 - (i % 2) * 14} r={15 + (i % 3) * 5} fill="#e2e8f0" opacity="0.75" />)}
          <rect x={284} y={16} width={164} height={104} rx={12} fill="#0b1220" stroke="#38bdf8" strokeWidth="3" /><Txt x={366} y={42} size={17} fill="#7dd3fc">height in metres</Txt><Txt x={366} y={88} size={38} fill="#fff">{pick || '?'}</Txt>
          <Pill x={104} y={28} w={150} fill="#f59e0b">2 kilometres</Pill>
          {crash && <Pill x={360} y={158} w={150} fill="#e11d48" ink="#fff">Test failed</Pill>}{good && s > 3.8 && <Pill x={360} y={158} w={150} fill="#16a34a" ink="#fff">Soft landing!</Pill>}
        </Space>
      </Stage>
      <Cards ask={{ right: '2000' }} disabled={!!pick && s < END} items={[2, 200, 2000].map((n) => ({ id: String(n), name: `${n} m`, art: <text textAnchor="middle" y={12} fontSize={n > 1000 ? 28 : 34} fontWeight={800} fill="#1d4ed8">{n}</text> }))} onPick={(id) => { if (good) return; beep(); setPick(Number(id)); setS(0) }} />
    </>
  )
}
const UNITS = [['km', 'kilometres'], ['m', 'metres'], ['cm', 'centimetres'], ['mm', 'millimetres']]
const THINGS: { todo: string; num: string; unit: string; wrong: string; art: ReactNode }[] = [
  { todo: 'How far is the Moon? 384 thousand of which unit?', num: '384 000', unit: 'km', wrong: 'The Moon is very far away. You need the biggest unit.', art: <g><EarthBall x={90} y={92} r={44} /><MoonBall x={378} y={84} r={18} /><path d="M146 90H350" stroke="#fde047" strokeWidth="4" strokeDasharray="10 8" /></g> },
  { todo: 'How high is the lander? 4 of which unit?', num: '4', unit: 'm', wrong: 'The lander is a bit higher than a room. Think of the door.', art: <g><Lander x={230} y={172} s={1.2} /><path d="M356 172V28M346 28h20M346 172h20" stroke="#fde047" strokeWidth="4" /></g> },
  { todo: 'How long is this pencil? 15 of which unit?', num: '15', unit: 'cm', wrong: 'A pencil fits into your hand. Think of your ruler.', art: <g><rect x={90} y={84} width={230} height={26} fill="url(#i2-yellow)" /><path d="M320 84L368 97L320 110Z" fill="#f3d6ae" /><path d="M352 93L368 97L352 101Z" fill="#334155" /><rect x={66} y={84} width={26} height={26} rx={5} fill="#f472b6" /><path d="M90 93H320" stroke="#fff" strokeWidth="3" opacity="0.5" /></g> },
  { todo: 'How long is a small ant? 3 of which unit?', num: '3', unit: 'mm', wrong: 'An ant is much smaller than one centimetre.', art: <g fill="#3b2415"><path d="M60 104Q150 10 400 60Q380 176 200 170Q110 164 60 104Z" fill="url(#i2-leaf)" /><path d="M70 104Q220 96 392 66" stroke="#d9f7b0" strokeWidth="4" fill="none" /><ellipse cx={190} cy={100} rx={34} ry={22} /><ellipse cx={236} cy={98} rx={18} ry={14} /><circle cx={272} cy={92} r={18} /><path d="M206 114l-14 34M228 110l-4 38M246 110l16 36M206 84l-20 -28M284 78l16 -24M276 74l4 -28" stroke="#3b2415" strokeWidth="5" fill="none" strokeLinecap="round" /><circle cx={278} cy={88} r={3} fill="#fff" /></g> },
]
export default function Units({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [clip, setClip] = useState(false)
  const [n, setN] = useState(0)
  const [ok, setOk] = useState(false)
  const { miss } = useScore()
  const q = THINGS[n]
  const tap = (id: string) => {
    if (ok) return
    if (id !== q.unit) {
      thud()
      return miss(q.wrong)
    }
    cheer()
    setOk(true)
    setTimeout(() => {
      if (n === 3) return finish(1)
      setN(n + 1)
      setOk(false)
    }, 1500)
  }
  return (
    <>
      <MoonStrip at={3} />
      <Coach meet={{ 0: MEETS.km, 1: MEETS.units }} step={step} steps={2} todo={step === 0 ? (clip ? TODO.clip : TODO.type) : q.todo} hint={step === 0 ? 'One kilometre is 1000 metres. So two kilometres are…' : q.wrong} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && !clip && <Test onSoft={() => setClip(true)} />}
        {step === 0 && clip && <LadderClip onEnd={() => finish(0)} />}
        {step === 1 && (
          <>
            <Stage w={460} h={236} label={q.todo}>
              <Paint /><rect width={460} height={236} fill="url(#i2-night)" />{q.art}
              <rect x={110} y={184} width={240} height={42} rx={21} fill={ok ? '#16a34a' : '#fff'} /><Txt x={230} y={212} size={23} fill={ok ? '#fff' : '#334155'}>{`${q.num} ${ok ? q.unit : '?'}`}</Txt>
            </Stage>
            {!done && <Cards ask={{ right: q.unit, row: { n: n, sizes: THINGS.map(() => 4) } }} cols={4} disabled={ok} items={UNITS.map(([id, name]) => ({ id, name: id, sub: name, art: id === 'km' ? <path d="M-24 22Q-6 -4 -4 -24H4Q6 -4 24 22Z" fill="#64748b" /> : id === 'mm' ? <path d="M-3 -20V20M3 -20V20" stroke="#e11d48" strokeWidth="2.4" /> : id === 'cm' ? <Bolt x={-20} y={10} w={40} /> : <rect x={-13} y={-24} width={26} height={46} rx={3} fill="#e8650a" /> }))} onPick={tap} />}
          </>
        )}
      </Coach>
    </>
  )
}
