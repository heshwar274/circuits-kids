import { useState } from 'react'
import GameMission from '../../GameMission'
import type { MissionProps } from '../../types'
import { CASE } from './case'
import MODERN from './modern'

// the modern game; on this PC the detective trial can still be opened to compare
const nothing = () => {}
const Game = (props: MissionProps) => {
  const [trial, setTrial] = useState(false)
  return (
    <>
      {import.meta.env.DEV && !props.demo && (
        <button onClick={() => setTrial(!trial)} className="min-h-11 w-full rounded-2xl border-2 border-dashed border-fuchsia-500 bg-fuchsia-50 px-4 py-2 font-extrabold text-fuchsia-800">
          {trial ? '🦠 Go back to the modern game' : '🕵️ Compare: open the detective game (nothing is saved)'}
        </button>
      )}
      {trial ? <GameMission key="trial" game={CASE} done={[]} stars={{}} why={{}} seen={[]} demo={{ level: 0 }} onLevel={nothing} onSeen={nothing} onTop={nothing} /> : <MODERN {...props} />}
    </>
  )
}
Game.game = MODERN.game // (the teacher's guide reads it)
export default Game
