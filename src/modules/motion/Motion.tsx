import { useState } from 'react'
import type { ReactNode } from 'react'
import { MoonBall, Rocket, Space } from '../art/Space'
import { Paint } from '../art/Nature'
import { Buddy } from '../art/Creatures'
import { Copter, OldTrain } from '../art/Things'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { cheer, thud } from '../game/sounds'
import { Cards, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { GOLU, SAM } from './cast'
import { FrameClip } from './clips'
import { MoonStrip } from './parts'

// 🎢 Level 5: (1) moving or still? It depends on what you compare with. (2) Three kinds of motion: in a line, in a circle, to and fro.

const RESULTS: Result[] = [
  { rule: 'Compare with what?', saw: 'For the seat, Sam did not move. For the Moon, he moved.', means: 'We need a thing to compare with. It is called the reference point.' },
  { rule: 'Line · circle · to and fro', saw: 'You sorted five things by how they move.', means: 'The names are linear motion, circular motion and oscillatory motion.' },
]
const ASK = [
  { todo: 'We fly! Sam sits in his seat. Look at the seat: does Sam move away from it?', yes: false, wrong: 'Sam sits in the seat all the time. He stays in the same place.' },
  { todo: 'Now look at the Moon outside. Does Sam come nearer to it?', yes: true, wrong: 'The Moon gets bigger and bigger in the window. So Sam comes nearer.' },
]
function Cabin({ n, t }: { n: number; t: number }) {
  return (
    <Stage w={460} h={250} label={n ? 'The window: the Moon gets bigger' : 'Sam sits in his seat in the spaceship'}>
      <Paint /><rect width={460} height={250} fill="#d7e1ec" /><rect y={214} width={460} height={36} fill="#9fb0c3" /><path d="M0 26H460M0 200H460" stroke="#b8c6d6" strokeWidth="5" />
      <defs><clipPath id="i2-win"><circle cx={344} cy={108} r={76} /></clipPath></defs><circle cx={344} cy={108} r={86} fill="#5b6777" /><g clipPath="url(#i2-win)"><g transform="translate(230 0)"><Space t={t}><MoonBall x={124} y={106} r={16 + ((t * 7) % 60)} /></Space></g></g>
      <path d="M58 112Q58 92 78 92H108V206H58Z" fill="#334155" /><rect x={58} y={184} width={124} height={28} rx={11} fill="#475569" /><Buddy p={SAM} x={132} y={238} s={1.35} t={t} /><path d="M110 154L160 186" stroke="#f2b530" strokeWidth="9" strokeLinecap="round" />
      {n === 0 ? <rect x={48} y={82} width={144} height={138} rx={14} fill="none" stroke="#e11d48" strokeWidth="4" strokeDasharray="10 7" /> : <circle cx={344} cy={108} r={92} fill="none" stroke="#e11d48" strokeWidth="4" strokeDasharray="10 7" />}
    </Stage>
  )
}
type Kind = 'line' | 'circle' | 'swing'
const MOVES: { todo: string; kind: Kind; wrong: string; draw: (t: number) => ReactNode }[] = [
  { todo: 'The rocket goes up. How does it move?', kind: 'line', wrong: 'The rocket goes straight up, in one line.', draw: (t) => <Rocket x={230} y={300 - ((t * 90) % 420)} s={0.8} t={t} fire={1} /> },
  { todo: 'A satellite flies around the Moon. How does it move?', kind: 'circle', wrong: 'The satellite goes round and round.', draw: (t) => <g><MoonBall x={230} y={125} r={42} /><circle cx={230} cy={125} r={86} fill="none" stroke="#7dd3fc" strokeWidth="2.4" strokeDasharray="6 8" /><g transform={`translate(${230 + Math.cos(t * 1.6) * 86} ${125 + Math.sin(t * 1.6) * 86})`}><rect x={-9} y={-9} width={18} height={18} rx={3} fill="url(#i2-yellow)" /><path d="M-30 -7H-11V7H-30ZM11 -7H30V7H11Z" fill="#2563b8" /></g></g> },
  { todo: 'Golu is on a swing. How does he move?', kind: 'swing', wrong: 'The swing goes forward and back, again and again.', draw: (t) => <g><rect width={460} height={250} fill="url(#i2-day)" /><rect y={214} width={460} height={40} fill="url(#i2-green)" /><path d="M120 218L150 20H310L340 218" stroke="#8a6038" strokeWidth="9" fill="none" strokeLinejoin="round" /><g transform={`rotate(${Math.sin(t * 2) * 34} 230 20)`}><path d="M214 20V176M246 20V176" stroke="#475569" strokeWidth="3.4" /><rect x={204} y={174} width={52} height={8} rx={3} fill="#e8650a" /><Buddy p={GOLU} x={230} y={188} s={0.92} t={t} /></g></g> },
  { todo: 'The helicopter blades turn. How do they move?', kind: 'circle', wrong: 'The blades go round and round.', draw: (t) => <g><rect width={460} height={250} fill="url(#i2-day)" /><Copter x={230} y={140} s={2.1} t={t} /></g> },
  { todo: 'The train goes on straight rails. How does it move?', kind: 'line', wrong: 'The train goes along one straight line.', draw: (t) => <g><rect width={460} height={250} fill="url(#i2-day)" /><rect y={196} width={460} height={60} fill="url(#i2-green)" /><rect y={196} width={460} height={5} fill="#64748b" /><OldTrain x={((t * 90) % 760) - 150} y={196} t={t} /></g> },
]
const KINDS: { id: Kind; name: string; art: ReactNode }[] = [
  { id: 'line', name: 'In a line', art: <path d="M-26 0H24M12 -12L26 0L12 12" stroke="#1d4ed8" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" /> },
  { id: 'circle', name: 'In a circle', art: <path d="M20 -8A22 22 0 1 0 22 6M22 -22V-6H7" stroke="#e11d48" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" /> },
  { id: 'swing', name: 'To and fro', art: <path d="M-26 -8Q0 26 26 -8M-28 8V-9H-12M28 8V-9H12" stroke="#16a34a" strokeWidth="6.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /> },
]
export default function Motion({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [n, setN] = useState(0)
  const [clip, setClip] = useState(false)
  const [m, setM] = useState(0)
  const [ok, setOk] = useState(false)
  const { miss } = useScore()
  const t = useClock()
  const answer = (yes: boolean) => {
    if (yes !== ASK[n].yes) {
      thud()
      return miss(ASK[n].wrong)
    }
    cheer()
    if (n === 0) setN(1)
    else setClip(true)
  }
  const pick = (id: string) => {
    if (ok) return
    if (id !== MOVES[m].kind) {
      thud()
      return miss(MOVES[m].wrong)
    }
    cheer()
    setOk(true)
    setTimeout(() => {
      if (m === MOVES.length - 1) return finish(1)
      setM(m + 1)
      setOk(false)
    }, 1100)
  }
  return (
    <>
      <MoonStrip at={4} />
      <Coach step={step} steps={2} todo={step === 0 ? (clip ? 'So, does Sam move or not? Watch!' : ASK[n].todo) : MOVES[m].todo} hint={step === 0 ? ASK[n].wrong : MOVES[m].wrong} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && !clip && <><Cabin n={n} t={t} /><Cards ask={{ right: ASK[n].yes ? 'yes' : 'no', row: { n: n, sizes: ASK.map(() => 2) } }} cols={2} items={[{ id: 'yes', name: 'Yes, he moves', art: <path d="M-26 0H24M12 -12L26 0L12 12" stroke="#16a34a" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" /> }, { id: 'no', name: 'No, he stays', art: <rect x={-18} y={-18} width={36} height={36} rx={6} fill="#e11d48" /> }]} onPick={(id) => answer(id === 'yes')} /></>}
        {step === 0 && clip && <FrameClip onEnd={() => finish(0)} />}
        {step === 1 && (
          <>
            <Stage w={460} h={250} label={MOVES[m].todo}><Space t={t}>{MOVES[m].draw(t)}</Space><Pill x={400} y={26} w={90}>{`${m + 1} of 5`}</Pill></Stage>
            {!done && <Cards ask={{ right: MOVES[m].kind, row: { n: m, sizes: MOVES.map(() => 3) } }} items={KINDS.map((k) => ({ ...k, on: ok && k.id === MOVES[m].kind }))} onPick={pick} />}
          </>
        )}
      </Coach>
    </>
  )
}
