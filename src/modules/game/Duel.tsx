import { useState } from 'react'
import type { ReactNode } from 'react'
import { useScore } from '../score'
import { Paint } from '../art/Nature'
import { Stage, Txt } from '../kit'
import { useVoice } from '../voice'
import { cheer, thud } from './sounds'
import { useClock } from './useClock'
import { places, useSeed } from '../../mix'

// ⚖️ Two real things side by side: tap the better one. After the tap both show their value as a bar, so the student sees
// why. Rounds follow each other; `text` is shown and spoken after each right tap.

export type Side = { name: string; art: ReactNode; value: number } // value: 0 to 1
export type Round = { a: Side; b: Side; text: string }
export default function Duel({ rounds, bar, color = '#22a34a', onDone }: { rounds: Round[]; bar: string; color?: string; onDone: () => void }) {
  const [at, setAt] = useState(0)
  const [shown, setShown] = useState(0) // seconds since the right tap; 0 = not yet
  const [bad, setBad] = useState(false)
  const { miss } = useScore()
  const { say } = useVoice()
  const seed = useSeed()
  const written = rounds[at]
  // the better one must not always stand on the same side
  const flip = (places(rounds.map(() => 2), seed)[at] === 0) !== written.a.value > written.b.value
  const r = flip ? { ...written, a: written.b, b: written.a } : written
  const t = useClock((dt) => {
    if (!shown) return
    const n = shown + dt
    setShown(n)
    if (n < 3.8) return
    if (at === rounds.length - 1) {
      if (shown < 3.8) onDone()
      return
    }
    setShown(0)
    setBad(false)
    setAt(at + 1)
  })
  const tap = (me: Side, other: Side) => {
    if (shown) return
    if (me.value < other.value) {
      thud()
      miss(r.text)
      return setBad(true)
    }
    cheer()
    setBad(false)
    setShown(0.01)
    say(r.text)
  }
  return (
    <Stage w={460} h={262} label={`Pair ${at + 1} of ${rounds.length}: ${r.a.name} or ${r.b.name}`}>
      <Paint />
      <rect width={460} height={262} fill="url(#i2-wall)" />
      {([[r.a, r.b, 8], [r.b, r.a, 234]] as const).map(([me, other, x]) => {
        const win = me.value > other.value
        return (
          <g key={me.name} transform={`translate(${x} 8)`}>
            <rect width={218} height={204} rx={18} fill={shown && win ? '#dcfce7' : '#fff'} stroke={shown && win ? '#22a34a' : '#dbe5ee'} strokeWidth="4" />
            <g transform={`translate(109 ${84 + (shown ? 0 : Math.sin(t * 2 + x) * 3)}) scale(1.9)`}>{me.art}</g>
            <Txt x={109} y={162} size={19}>{me.name}</Txt>
            {(shown > 0 || bad) && <g><rect x={20} y={174} width={178} height={16} rx={8} fill="#e2e8f0" /><rect x={20} y={174} width={Math.max(6, 178 * me.value * Math.min(1, shown ? shown * 1.6 : 1))} height={16} rx={8} fill={color} /></g>}
            <rect role="button" tabIndex={0} aria-label={me.name} width={218} height={204} rx={18} fill="#fff" opacity="0" style={{ cursor: 'pointer' }} onClick={() => tap(me, other)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && tap(me, other)} />
          </g>
        )
      })}
      <Txt x={230} y={241} size={18} fill={shown ? '#15803d' : '#475569'}>{shown ? r.text : bad ? `Compare the ${bar} bars and tap again!` : `Which one has more ${bar}?`}</Txt>
    </Stage>
  )
}
