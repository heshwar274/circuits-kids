import { useEffect, useState } from 'react'
import Same from '../game/Same'
import { cheer } from '../game/sounds'
import { Go } from '../game/ui'
import { useClock } from '../game/useClock'
import { Stage } from '../kit'
import { useVoice } from '../voice'
import Bat from './Bat'
import { Winners } from './Before'
import { NEEDS } from './team'
import { TeamStrip } from './TeamStrip'

// 🏆 The ending closes the story: the final match. The team eats your plate and has batted well; you come in last and need
// 14 runs. If 6 balls are not enough there is one more over: the cup comes home in any case. Then the team's plate and yours.

const NEED = 14
const TALE = { // shown and spoken
  start: { text: 'The final! The team is fast and strong again. You bat last. Make 14 runs!' },
  more: { text: 'You are still in! One more over.' },
  cup: { text: 'The cup is back! Same players, same bat, but good food again.' },
}
const HOME: [string, string][] = [
  ['Rice, ragi roti', 'Your roti, idli or poha'],
  ['Dal and eggs', 'Your dal, chana or milk'],
  ['Amla, carrot, leaves', 'One fruit or sabzi a day'],
  ['Fruit and water', 'Your bottle of water'],
  ['A plate for ₹60', 'Your tiffin tomorrow'],
]
function Party() {
  const t = useClock()
  return <Stage w={460} h={250} label="The team holds up the cup and everybody cheers"><Winners t={t} /></Stage>
}

export default function Final({ onOver }: { best?: number; onOver: () => void }) {
  const [round, setRound] = useState(0)
  const [part, setPart] = useState<'bat' | 'close' | 'cup' | 'home'>('bat')
  const [runs, setRuns] = useState(0)
  const { say } = useVoice()
  const told = part === 'cup' ? TALE.cup.text : part === 'close' || round ? TALE.more.text : TALE.start.text
  useEffect(() => {
    if (part !== 'home') say(told)
    // speak once per part
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [told, part === 'home'])
  if (part === 'home') return <><TeamStrip at={NEEDS.length} /><Same title="The team's plate and yours" text="Look! Your body needs the same as the team. Energy, protein, vitamins, fibre and water, every day." heads={['🏏 The team', '🍱 You']} steps={NEEDS} rows={HOME} go="💪 I will eat like a champion!" onOk={onOver} /></>
  return (
    <div className="space-y-3">
      <TeamStrip at={NEEDS.length} />
      <p role="status" className="rounded-2xl bg-white px-4 py-3 text-center text-xl font-extrabold text-slate-800">{told}{part !== 'cup' && round + runs > 0 ? ` ${Math.max(0, NEED - runs)} runs to go.` : ''}</p>
      {part === 'bat' && <Bat key={round} fuel="full" balls={6} need={NEED - runs} onOver={(r) => { setRuns(runs + r); if (runs + r >= NEED) cheer(); setPart(runs + r >= NEED ? 'cup' : 'close') }} />}
      {part === 'close' && <Go onClick={() => { setRound(round + 1); setPart('bat') }}>🏏 6 more balls</Go>}
      {part === 'cup' && <><Party /><Go onClick={() => setPart('home')}>🍱 And your lunch box? ➜</Go></>}
    </div>
  )
}
