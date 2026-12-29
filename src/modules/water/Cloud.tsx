import { Grip } from '../game/RealParts'
import { useState } from 'react'
import { Buddy } from '../art/Creatures'
import { Paint } from '../art/Nature'
import { Room } from '../art/Places'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { ease, mix } from '../game/ease'
import { sfx } from '../game/sfx'
import { cheer, thud } from '../game/sounds'
import { Cards, Go, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { LATA } from './cast'
import { GlassClip } from './clips'
import { Bindu, DropStrip } from './parts'

// ☁️ Level 3, one idea: cold makes water out of vapour (condensation). First the riddle of the wet glass with RED juice: the drops
// outside are clear, so they did not come through. Then Bindu rises until it is cold enough for a cloud.

const RESULTS: Result[] = [
  { rule: 'The drops came out of the air', saw: 'The juice is red, but the drops outside were clear. So they did not come through the glass.', means: 'Vapour from the air got cold at the glass and became water. This is called condensation.' },
  { rule: 'High up it is cold: a cloud!', saw: 'Bindu went up. The air got colder, and the vapour became tiny drops.', means: 'A cloud is made of very many tiny drops. They sit on tiny bits of dust.' },
]
const TODO = { wipe: 'Lata has cold red juice. The glass gets wet outside! Wipe it with a white tissue.', ask: 'The tissue is wet, but not red. So where do the drops come from?', clip: 'Watch the cold glass from very near.' }
function Juice({ ask, onWiped, onRight }: { ask: boolean; onWiped: () => void; onRight: () => void }) {
  const [s, setS] = useState(0)
  const [ok, setOk] = useState(false)
  const { miss } = useScore()
  const [wet, setWet] = useState(0)
  const t = useClock((dt) => {
    setWet(Math.min(1, wet + dt / 3))
    if (!s) return
    if (s < 1.6 && s + dt >= 1.6) onWiped()
    setS(s + dt)
  })
  const k = ease(s, 0, 1.4)
  const wrong: Record<string, string> = { through: 'Then the tissue would be red, like the juice. But it is clear!', ice: 'The ice is inside, and the glass has no hole. Ice water cannot get out.' }
  return (
    <>
      <Stage w={460} h={262} label={s ? 'The tissue is wet but white' : 'A glass of cold red juice with drops on the outside'}>
        <Room floor={214} shelf={false}>
          <Buddy p={LATA} x={74} y={250} s={1.4} t={t} feel={ask ? 'think' : 'wow'} />
          <path d="M196 60L208 226H292L304 60Z" fill="#eef9ff" opacity="0.8" /><path d="M199 96L208 226H292L301 96Z" fill="#e11d48" opacity="0.85" />{[[218, 88], [246, 96], [272, 86]].map(([a, b]) => <rect key={a} x={a - 11} y={b - 10} width={24} height={22} rx={5} fill="#fff" opacity="0.75" />)}<path d="M196 60L208 226H292L304 60" fill="none" stroke="#b9d5e4" strokeWidth="4" />
          {Array.from({ length: 26 }, (_, i) => { const a = 208 + ((i * 0.618) % 1) * 86; const b = 108 + ((i * 0.7548) % 1) * 108; return !(k > 0 && a > 214 && a < 286 && b > 118 && b < 118 + k * 90) && <g key={i} opacity={Math.min(1, wet * 1.6 - (i % 5) * 0.12)}><circle cx={a} cy={b} r={3 + (i % 3)} fill="#dff3ff" stroke="#6fb8de" strokeWidth="1.2" /></g> })}
          {s > 0 && <g transform={`translate(${mix(250, 382, ease(s, 1.4, 2.2))} ${mix(120, 190, k) - ease(s, 1.4, 2.2) * 40}) scale(${mix(1, 1.4, ease(s, 1.4, 2.2))})`}><path d="M-32 -24Q0 -32 32 -22L28 24Q0 30 -30 24Z" fill="#fff" stroke="#cbd5e1" strokeWidth="2" />{k > 0.6 && [[-12, 0], [6, -8], [12, 10], [-6, 12]].map(([a, b]) => <ellipse key={a} cx={a} cy={b} rx={8} ry={6} fill="#cfe9f7" />)}<Grip x={27} y={-18} a={-32} s={0.8} len={170} /></g>}
          {s > 2.2 && <Pill x={382} y={84} w={122}>wet, not red</Pill>}
        </Room>
      </Stage>
      {!ask && !s && <Go onClick={() => { sfx('squeak'); setS(0.01) }}>🧻 Wipe the glass</Go>}
      {ask && <Cards ask={{ right: 'air' }} disabled={ok} items={[{ id: 'through', name: 'Through the glass', art: <g><path d="M-14 -24L-10 24H12L16 -24Z" fill="#fecdd3" stroke="#e11d48" strokeWidth="3" /><path d="M4 0H30M22 -8L30 0L22 8" stroke="#e11d48" strokeWidth="5" fill="none" strokeLinecap="round" /></g> }, { id: 'air', name: 'Out of the air', on: ok, art: <Bindu x={0} y={0} s={0.8} as="vapour" /> }, { id: 'ice', name: 'From the ice', art: <Bindu x={0} y={0} s={0.8} as="ice" /> }]} onPick={(id) => { if (id !== 'air') { thud(); return miss(wrong[id]) } cheer(); setOk(true); setTimeout(onRight, 1100) }} />}
    </>
  )
}
const LEVELS = [30, 22, 14, 6]
function Rise({ onCloud }: { onCloud: () => void }) {
  const [at, setAt] = useState(0)
  const [y, setY] = useState(0)
  const t = useClock((dt) => {
    if (y >= at) return
    const n = Math.min(at, y + dt)
    setY(n)
    if (n === 3) { cheer(); setTimeout(onCloud, 2200) }
  })
  const cloud = ease(y, 2.4, 3)
  const deg = Math.round(mix(LEVELS[Math.floor(y)], LEVELS[Math.min(3, Math.ceil(y))], y % 1))
  return (
    <>
      <Stage w={460} h={290} label={`Bindu is ${Math.round(y)} kilometres high. The air has ${deg} degrees`}>
        <Paint /><rect width={460} height={290} fill="url(#i2-day)" /><g transform={`translate(0 ${y * 70})`}><path d="M0 250Q120 200 230 240T460 226V500H0Z" fill="#6fb77b" /><rect y={270} width={460} height={200} fill="url(#i2-green)" /></g>
        {[0, 1, 2, 3].map((i) => <g key={i}><path d={`M0 ${240 - i * 90 + y * 70}H60`} stroke="#fff" strokeWidth="3" strokeDasharray="8 6" />{236 - i * 90 + y * 70 > 20 && 236 - i * 90 + y * 70 < 270 && <Pill x={404} y={236 - i * 90 + y * 70} w={90}>{`${i} km`}</Pill>}</g>)}
        {cloud > 0 && <g opacity={cloud}><g fill="#fff"><circle cx={150} cy={128} r={42} /><circle cx={210} cy={104} r={54} /><circle cx={276} cy={122} r={46} /><rect x={120} y={124} width={200} height={46} rx={23} /></g>{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={130 + ((i * 0.618) % 1) * 180} cy={92 + ((i * 0.7548) % 1) * 64} r={4.6} fill="#7cc7f0" />)}</g>}
        <Bindu x={220} y={mix(214, 128, Math.min(1, y / 1.4))} s={1.2} t={t} as={cloud > 0.6 ? 'water' : 'vapour'} feel={y >= 3 ? 'happy' : 'wow'} />
        <Pill x={70} y={36} w={110} fill={deg < 10 ? '#38a3e8' : '#ff9d2e'}>{`${deg} °C`}</Pill>
      </Stage>
      <Go disabled={y < at || at === 3} onClick={() => { sfx('wind'); setAt(at + 1) }}>⬆️ Fly higher</Go>
    </>
  )
}
export default function Cloud({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [part, setPart] = useState<keyof typeof TODO>('wipe')
  return (
    <>
      <DropStrip at={2} />
      <Coach step={step} steps={2} todo={step === 0 ? TODO[part] : 'Bindu is vapour and goes up. Fly higher! What does the cold air do?'} hint={step === 0 ? 'Look at the colour of the tissue.' : 'Tap the green button until Bindu is in the cold air.'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && part !== 'clip' && <Juice ask={part === 'ask'} onWiped={() => setPart('ask')} onRight={() => setPart('clip')} />}
        {step === 0 && part === 'clip' && <GlassClip onEnd={() => finish(0)} />}
        {step === 1 && <Rise onCloud={() => finish(1)} />}
      </Coach>
    </>
  )
}
