import { useEffect, useState } from 'react'
import { DEFAULT_ROOM, PART_SIZES } from '../store'
import type { Room } from '../store'
import type { PartCardId } from '../teach/partCards'
import Buzzer from './Buzzer'
import LDR from './LDR'
import LED from './LED'
import { Board, Display, Servo } from './MoreParts'
import { NewSensorPart } from './NewSensors'
import PushButton from './PushButton'
import Resistor from './Resistor'

// 🔍 one part, as big as the projector allows, and the class sees it work: ▶ Wake it up
const WAKE: Partial<Record<PartCardId, [rest: string, awake: string]>> = {
  arduino: ['▶ Give it power', '⏹ Power off'],
  led: ['▶ Light on', '⏹ Light off'],
  buzzer: ['▶ Beep (you see it shake)', '⏹ Silence'],
  button: ['👇 Press it', '👆 Let go'],
  ldr: ['☀️ Make it bright', '🌙 Make it dark'],
  touch: ['👆 Touch it', '✋ Let go'],
  servo: ['▶ 0°, 90°, 180°', '⏹ Stop'],
  irsensor: ['✋ Hold a hand near it', 'Take the hand away'],
  display: ['▶ Say hello', '⏹ Wipe it'],
  hall: ['🧲 Bring a magnet', 'Take the magnet away'],
}
const ANGLES = [0, 90, 180, 90]

export default function PartPicture({ id }: { id: PartCardId }) {
  const [on, setOn] = useState(false)
  const [turn, setTurn] = useState(1)
  const moving = on && id === 'servo'
  useEffect(() => {
    if (!moving) return
    const timer = setInterval(() => setTurn((t) => (t + 1) % ANGLES.length), 1100)
    return () => clearInterval(timer)
  }, [moving])

  const { w, h } = PART_SIZES[id]
  const pad = 26
  const room: Room = { ...DEFAULT_ROOM, touch: on, obstacle: on, magnet: on ? 0.9 : 0 }
  const part = () => {
    switch (id) {
      case 'arduino':
        return <Board x={0} y={0} type="arduino" running={on} pinHigh={() => 0} />
      case 'led':
        return <LED x={0} y={0} color="red" brightness={on ? 1 : 0} />
      case 'resistor':
        return <Resistor x={0} y={0} ohms={330} />
      case 'buzzer':
        return <Buzzer x={0} y={0} loudness={on ? 1 : 0} />
      case 'button':
        return <PushButton x={0} y={0} pressed={on} />
      case 'ldr':
        return <LDR x={0} y={0} light={on ? 1 : 0.1} />
      case 'servo':
        return <Servo x={0} y={0} angle={ANGLES[turn]} powered={on} />
      case 'display':
        return <Display x={0} y={0} lines={on ? ['Hello, Class 6!', 'I am a screen'] : ['', '']} status={on ? 'on' : 'off'} />
      default:
        return <NewSensorPart type={id} x={0} y={0} powered={on} room={room} />
    }
  }
  const wake = WAKE[id]
  return (
    <div className="flex flex-col items-center gap-4 rounded-3xl bg-white p-4 shadow-lg">
      <svg viewBox={`${-pad} ${-pad} ${w + pad * 2} ${h + pad * 2}`} role="img" aria-label="The part" className="h-72 w-full">
        {part()}
      </svg>
      {wake && (
        <button onClick={() => setOn(!on)} aria-pressed={on} className="rounded-full bg-amber-400 px-6 py-3 text-xl font-extrabold text-slate-900 shadow hover:bg-amber-300">
          {wake[on ? 1 : 0]}
        </button>
      )}
    </div>
  )
}
