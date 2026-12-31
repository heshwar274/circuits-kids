import { useState } from 'react'
import { Paint } from '../art/Nature'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import Hot from '../game/Hot'
import { beep, cheer, click, thud } from '../game/sounds'
import { Cards } from '../game/ui'
import { useClock } from '../game/useClock'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import type { LevelProps } from '../types'
import { Eye, EyeClip } from './clips'
import { Bolt, MoonStrip, Ruler } from './parts'
import { MEETS } from './meet'

// 📏 Level 2, one idea: read a ruler from straight above, and count the centimetres. Look from three places; then measure with a
// ruler that has no zero any more.

const RESULTS: Result[] = [
  { rule: 'Look from straight above', saw: 'From the side you saw 7 or 5. From straight above you saw 6.', means: 'Keep your eye right above the mark. Then you read the right number.' },
  { rule: 'No zero? Count the centimetres', saw: 'You counted the jumps from the first mark to the last mark.', means: 'Take the last number and take away the first number: 8 − 2 = 6 centimetres.' },
]
const EYES = [{ x: 118, y: 62, reads: 7 }, { x: 268, y: 44, reads: 6 }, { x: 402, y: 62, reads: 5 }]
const TODO = { look: 'How long is the bolt? Look from all three places.', pick: 'Three answers! Where must your eye be to read the right mark?', clip: 'Watch what the eye sees.' }

function Look({ onLooked, onPicked, pick }: { pick: boolean; onLooked: () => void; onPicked: () => void }) {
  const [seen, setSeen] = useState<number[]>([])
  const [now, setNow] = useState(-1)
  const { miss } = useScore()
  const tap = (i: number) => {
    if (pick) {
      if (i !== 1) {
        thud()
        return miss('From the side you see a wrong mark. The eye must be straight above the end.')
      }
      cheer()
      setNow(1)
      return onPicked()
    }
    beep()
    setNow(i)
    const all = seen.includes(i) ? seen : [...seen, i]
    setSeen(all)
    if (all.length === 3 && seen.length < 3) setTimeout(onLooked, 1300)
  }
  return (
    <Stage w={460} h={250} label={`A bolt on a ruler, and three eyes. ${now >= 0 ? `This eye reads ${EYES[now].reads}` : ''}`}>
      <Paint /><rect width={460} height={250} fill="url(#i2-wall)" /><rect y={214} width={460} height={36} fill="#b98a58" />
      <Ruler x={52} y={168} px={36} /><Bolt x={52} y={150} w={216} />
      {EYES.map((e, i) => <g key={i} opacity={now === i || now < 0 || pick ? 1 : 0.55}><Eye x={e.x} y={e.y} />{seen.includes(i) && <g><circle cx={e.x} cy={e.y - 32} r={14} fill="#1f2f49" /><Txt x={e.x} y={e.y - 26} size={17} fill="#fff">{e.reads}</Txt></g>}{(pick || !seen.includes(i)) && <Hot x={e.x} y={e.y} r={34} label={`Look from place ${i + 1}`} onTap={() => tap(i)} />}</g>)}
      {now >= 0 && <g><path d={`M${EYES[now].x} ${EYES[now].y + 12}L${52 + EYES[now].reads * 36} 168`} stroke="#e11d48" strokeWidth="3.6" strokeDasharray="8 6" /><circle cx={52 + EYES[now].reads * 36} cy={195} r={18} fill="none" stroke="#e11d48" strokeWidth="4" /></g>}
    </Stage>
  )
}
const BROKEN = [{ from: 2, to: 8, options: [8, 6, 10], wrong: 'The bolt starts at 2, not at 0. Count the jumps from 2 to 8.' }, { from: 1, to: 6, options: [6, 7, 5], wrong: 'The bolt starts at 1. Count the jumps from 1 to 6.' }]
function Broken({ onAll }: { onAll: () => void }) {
  const [n, setN] = useState(0)
  const [hop, setHop] = useState(0) // seconds since the right answer
  const { miss } = useScore()
  const b = BROKEN[n]
  const long = b.to - b.from
  useClock((dt) => {
    if (!hop) return
    const h = hop + dt
    const end = long * 0.35 + 1.4
    if (hop < end && h >= end) {
      if (n === 1) onAll()
      else { setN(1); setHop(0); return }
    }
    setHop(h)
  })
  const jumps = Math.min(long, Math.floor(hop / 0.35))
  const x = (v: number) => 34 + v * 42
  return (
    <>
      <Stage w={460} h={210} label={`A broken ruler. The bolt goes from ${b.from} to ${b.to}`}>
        <Paint /><rect width={460} height={210} fill="url(#i2-wall)" /><rect y={176} width={460} height={34} fill="#b98a58" />
        <Ruler x={34} y={130} px={42} from={b.from === 2 ? 2 : 1} to={9} broken /><Bolt x={x(b.from)} y={116} w={long * 42} />
        {Array.from({ length: jumps }, (_, i) => <g key={i}><path d={`M${x(b.from + i)} 84Q${x(b.from + i) + 21} 42 ${x(b.from + i + 1)} 84`} stroke="#16a34a" strokeWidth="4" fill="none" strokeLinecap="round" /><Txt x={x(b.from + i) + 21} y={52} size={18} fill="#15803d">{i + 1}</Txt></g>)}
        {jumps === long && <><rect x={350} y={10} width={100} height={34} rx={17} fill="#16a34a" /><Txt x={400} y={34} size={19} fill="#fff">{`${long} cm`}</Txt></>}
      </Stage>
      <Cards ask={{ right: String(long), row: { n: n, sizes: BROKEN.map((x) => x.options.length) } }} disabled={hop > 0} items={b.options.map((o) => ({ id: String(o), name: `${o} cm`, art: <Bolt x={-26} y={12} w={52} /> }))} onPick={(id) => {
        if (Number(id) === long) {
          click()
          cheer()
          return setHop(0.01)
        }
        thud()
        miss(b.wrong)
      }} />
    </>
  )
}
export default function Scale({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [part, setPart] = useState<keyof typeof TODO>('look')
  return (
    <>
      <MoonStrip at={1} />
      <Coach meet={{ 0: MEETS.cm }} step={step} steps={2} todo={step === 0 ? TODO[part] : 'This ruler is broken. It has no zero! How long is the bolt?'} hint={step === 0 ? 'The eye must be right above the end of the bolt.' : 'Count the jumps from mark to mark.'} result={done ? RESULTS[step] : null} last="⭐ Finish the level" onNext={next}>
        {step === 0 && part !== 'clip' && <Look pick={part === 'pick'} onLooked={() => setPart('pick')} onPicked={() => setTimeout(() => setPart('clip'), 1200)} />}
        {step === 0 && part === 'clip' && <EyeClip onEnd={() => finish(0)} />}
        {step === 1 && <Broken onAll={() => finish(1)} />}
      </Coach>
    </>
  )
}
