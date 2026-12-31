import { useEffect, useState } from 'react'
import { DEFAULT_ROOM, PART_SIZES } from '../store'
import type { Room } from '../store'
import type { PartCardId } from '../teach/partCards'
import Buzzer from './Buzzer'
import LDR from './LDR'
import LED from './LED'
import { Board, Display, Motor, Relay, RgbLed, SensorModule, Servo, Transistor } from './MoreParts'
import { NewSensorPart } from './NewSensors'
import Potentiometer from './Potentiometer'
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
  pot: ['👉 Turn it up', '👈 Turn it down'],
  motor: ['▶ Power on', '⏹ Power off'],
  transistor: ['▶ Small current on', '⏹ Off'],
  temp: ['☀️ Make it hot', '🧊 Make it cool'],
  rgb: ['▶ Mix red and green', '⏹ Only blue'],
  dht: ['😮‍💨 Breathe on it', 'Let it dry'],
  rain: ['🌧️ Let it rain', '🌤️ Stop the rain'],
  sound: ['👏 Clap', '🤫 Be quiet'],
  soil: ['💧 Water the soil', '☀️ Let it dry'],
  relay: ['▶ Click!', '⏹ Let go'],
  distance: ['✋ Come near', '🏃 Go far away'],
  gas: ['😮‍💨 Bad air', '🍃 Fresh air'],
  rfid: ['💳 Hold a card to it', 'Take the card away'],
  keypad: ['🔢 Type a code', '⏹ Clear'],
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
  const room: Room = { ...DEFAULT_ROOM, touch: on, obstacle: on, magnet: on ? 0.9 : 0, humidity: on ? 90 : 45, rain: on ? 0.8 : 0, gas: on ? 0.9 : 0, card: on ? 1 : 0, keypadCode: on ? 2468 : 0 }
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
        return <Display x={0} y={0} lines={on ? ['Hello, class!', 'I am a screen'] : ['', '']} status={on ? 'on' : 'off'} />
      case 'pot':
        return <Potentiometer x={0} y={0} knob={on ? 0.9 : 0.1} />
      case 'motor':
        return <Motor x={0} y={0} speed={on ? 1 : 0} />
      case 'transistor':
        return <Transistor x={0} y={0} on={on} />
      case 'rgb':
        return <RgbLed x={0} y={0} levels={on ? [1, 1, 0] : [0, 0, 1]} />
      case 'relay':
        return <Relay x={0} y={0} on={on} powered />
      case 'temp':
        return <SensorModule type="temp" x={0} y={0} powered level={on ? 0.9 : 0.3} reading={on ? '38 °C' : '18 °C'} />
      case 'sound':
        return <SensorModule type="sound" x={0} y={0} powered level={on ? 0.9 : 0.05} reading={on ? '920' : '50'} />
      case 'soil':
        return <SensorModule type="soil" x={0} y={0} powered level={on ? 0.9 : 0.1} reading={on ? '920' : '100'} />
      case 'distance':
        return <SensorModule type="distance" x={0} y={0} powered level={on ? 0.05 : 0.8} reading={on ? '10 cm' : '150 cm'} />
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
