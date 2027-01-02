import { useRef } from 'react'
import type { ReactNode } from 'react'
import { useCircuit } from '../store'
import { CARDS, MATERIALS } from '../sensors'
import type { SensorWords } from '../missions'
import type { NewSensor } from '../sensors'

// The tools-corner controls for the "Sensors in real life" modules:
// how a kid makes fire, rain, a code on the keypad, a card on the reader…

const card = 'rounded-2xl border-4 p-2.5 shadow-lg'
const btn = 'rounded-xl px-2 py-1.5 text-sm font-extrabold shadow transition active:scale-95'

function Box({ title, color, children }: { title: string; color: string; children: ReactNode }) {
  return (
    <div className={`${card} ${color}`}>
      <p className="mb-1.5 text-sm font-extrabold text-slate-700">{title}</p>
      {children}
    </div>
  )
}

function Toggle({ on, onText, offText, set, color }: { on: boolean; onText: string; offText: string; set: (v: boolean) => void; color: string }) {
  return (
    <button onClick={() => set(!on)} className={`${btn} w-full ${on ? `${color} text-white` : 'bg-white text-slate-700'}`}>
      {on ? onText : offText}
    </button>
  )
}

function Slider({ value, set, left, right, accent }: { value: number; set: (v: number) => void; left: string; right: string; accent: string }) {
  return (
    <label className="flex items-center gap-2 text-lg">
      {left}
      <input type="range" min={0} max={1} step={0.01} value={value} onChange={(e) => set(Number(e.target.value))} className={`w-full cursor-pointer ${accent}`} />
      {right}
    </label>
  )
}

// a value that is "on" for a moment, then goes back to its rest value
function flash<K extends 'irButton' | 'keypadCode' | 'card'>(key: K, value: number, ms: number) {
  useCircuit.getState().setRoom({ [key]: value })
  window.setTimeout(() => {
    if (useCircuit.getState().room[key] === value) useCircuit.getState().setRoom({ [key]: 0 })
  }, ms)
}

// a joystick pad you drag with a finger
function JoyPad() {
  const room = useCircuit((s) => s.room)
  const setRoom = useCircuit((s) => s.setRoom)
  const pad = useRef<HTMLDivElement>(null)
  const move = (e: React.PointerEvent) => {
    const r = pad.current!.getBoundingClientRect()
    const clamp = (v: number) => Math.max(-1, Math.min(1, v))
    setRoom({ joyX: clamp(((e.clientX - r.left) / r.width) * 2 - 1), joyY: clamp(1 - ((e.clientY - r.top) / r.height) * 2) })
  }
  return (
    <div className="flex items-center gap-2">
      <div
        ref={pad}
        className="relative h-24 w-24 shrink-0 touch-none rounded-full border-4 border-violet-300 bg-violet-100"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          move(e)
        }}
        onPointerMove={(e) => e.buttons && move(e)}
        onPointerUp={() => setRoom({ joyX: 0, joyY: 0 })}
      >
        <div
          className="absolute h-9 w-9 rounded-full bg-slate-800 shadow-lg"
          style={{ left: `calc(${50 + room.joyX * 35}% - 18px)`, top: `calc(${50 - room.joyY * 35}% - 18px)` }}
        />
      </div>
      <button
        onPointerDown={() => setRoom({ joyPress: true })}
        onPointerUp={() => setRoom({ joyPress: false })}
        onPointerLeave={() => setRoom({ joyPress: false })}
        className={`${btn} ${room.joyPress ? 'bg-violet-500 text-white' : 'bg-white text-slate-700'}`}
      >
        Push in
      </button>
    </div>
  )
}

type ControlsProps = {
  types: NewSensor[]
  words?: Partial<Record<string, SensorWords>> // what the controls are called in this mission
  cards?: { emoji: string; name: string }[]
  materials?: number[] // what the test probes can touch (all when not given)
}

export default function SensorControls({ types, words = {}, materials, cards }: ControlsProps) {
  const room = useCircuit((s) => s.room)
  const setRoom = useCircuit((s) => s.setRoom)
  const has = (t: NewSensor) => types.includes(t)
  return (
    <>
      {has('touch') && (
        <Box title={words.touch?.title ?? '👆 Touch pad'} color="border-pink-300 bg-pink-50">
          <button
            onPointerDown={() => setRoom({ touch: true })}
            onPointerUp={() => setRoom({ touch: false })}
            onPointerLeave={() => setRoom({ touch: false })}
            className={`${btn} w-full ${room.touch ? 'bg-pink-500 text-white' : 'bg-white text-slate-700'}`}
          >
            {room.touch ? '👆 Touching!' : (words.touch?.on ?? 'Hold to touch the pad')}
          </button>
        </Box>
      )}
      {has('flame') && (
        <Box title={words.flame?.title ?? '🔥 Fire'} color="border-orange-300 bg-orange-50">
          <Toggle on={room.flame > 0.3} onText={words.flame?.off ?? '💧 Put the fire out'} offText={words.flame?.on ?? '🔥 Light a fire'} set={(v) => setRoom({ flame: v ? 1 : 0 })} color="bg-orange-500" />
        </Box>
      )}
      {has('rain') && (
        <Box title={words.rain?.title ?? `🌧️ Rain: ${room.rain > 0.2 ? 'raining!' : 'dry'}`} color="border-sky-300 bg-sky-50">
          <Slider value={room.rain} set={(rain) => setRoom({ rain })} left={words.rain?.ends?.[0] ?? '☀️'} right={words.rain?.ends?.[1] ?? '🌧️'} accent="accent-sky-500" />
        </Box>
      )}
      {has('reed') && (
        <Box title={words.reed?.title ?? '🚪 Door with a magnet'} color="border-red-300 bg-red-50">
          <Toggle on={room.doorOpen} onText={words.reed?.off ?? '🚪 Close the door'} offText={words.reed?.on ?? '🚪 Open the door'} set={(doorOpen) => setRoom({ doorOpen })} color="bg-red-500" />
        </Box>
      )}
      {has('tilt') && (
        <Box title={words.tilt?.title ?? '📦 Treasure box'} color="border-amber-300 bg-amber-50">
          <Toggle on={room.tilted} onText={words.tilt?.off ?? '📦 Put it down'} offText={words.tilt?.on ?? '🖐️ Lift the box'} set={(tilted) => setRoom({ tilted })} color="bg-amber-500" />
        </Box>
      )}
      {has('irsensor') && (
        <Box title={words.irsensor?.title ?? '🚧 In front of the IR sensor'} color="border-teal-300 bg-teal-50">
          <Toggle on={room.obstacle} onText={words.irsensor?.off ?? '✋ Take it away'} offText={words.irsensor?.on ?? '✋ Put something close'} set={(obstacle) => setRoom({ obstacle })} color="bg-teal-500" />
        </Box>
      )}
      {has('line') && (
        <Box title={words.line?.title ?? '⚫ Under the line sensor'} color="border-zinc-300 bg-zinc-50">
          <Toggle on={room.onLine} onText={words.line?.off ?? '⚫ Black (tap for white)'} offText={words.line?.on ?? '⚪ White (tap for black)'} set={(onLine) => setRoom({ onLine })} color="bg-zinc-800" />
        </Box>
      )}
      {has('gas') && (
        <Box title={`${words.gas?.title ?? '💨 Gas in the air'}: ${Math.round(room.gas * 100)}%`} color="border-stone-300 bg-stone-50">
          <Slider value={room.gas} set={(gas) => setRoom({ gas })} left={words.gas?.ends?.[0] ?? '🌿'} right={words.gas?.ends?.[1] ?? '💨'} accent="accent-stone-500" />
        </Box>
      )}
      {has('joystick') && (
        <Box title="🕹️ Joystick" color="border-violet-300 bg-violet-50">
          <JoyPad />
        </Box>
      )}
      {has('dht') && (
        <Box title={`💧 Humidity: ${Math.round(room.humidity)}%  🌡️ ${Math.round(room.temp)} °C`} color="border-cyan-300 bg-cyan-50">
          <Slider value={room.humidity / 100} set={(v) => setRoom({ humidity: Math.round(v * 100) })} left="🏜️" right="🌫️" accent="accent-cyan-500" />
          <label className="mt-1 flex items-center gap-2 text-lg">
            🥶
            <input type="range" min={0} max={45} step={1} value={room.temp} onChange={(e) => setRoom({ temp: Number(e.target.value) })} className="w-full cursor-pointer accent-rose-500" />
            🥵
          </label>
        </Box>
      )}
      {has('accel') && (
        <Box title={`👟 Steps: ${room.steps}`} color="border-emerald-300 bg-emerald-50">
          <div className="flex gap-2">
            <Toggle on={room.walking} onText="🛑 Stop walking" offText="🚶 Start walking" set={(walking) => setRoom({ walking })} color="bg-emerald-500" />
            <button onClick={() => setRoom({ steps: 0 })} className={`${btn} bg-white text-slate-600`}>
              0
            </button>
          </div>
        </Box>
      )}
      {has('irrecv') && (
        <Box title="📺 TV remote (point it at the receiver)" color="border-slate-300 bg-slate-50">
          <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-800 p-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
              <button
                key={n}
                onClick={() => flash('irButton', n, 700)}
                className={`rounded-lg py-1 text-sm font-extrabold ${room.irButton === n ? 'bg-red-500 text-white' : 'bg-slate-600 text-white hover:bg-slate-500'}`}
              >
                {n}
              </button>
            ))}
          </div>
        </Box>
      )}
      {has('keypad') && (
        <Box title={`🔢 Keypad ${room.keypadCode ? `· sent ${room.keypadCode}` : room.keypadTyping ? `· ${room.keypadTyping.replace(/./g, '•')}` : ''}`} color="border-indigo-300 bg-indigo-50">
          <div className="grid grid-cols-3 gap-1.5">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'].map((k) => (
              <button
                key={k}
                onClick={() => {
                  const typing = useCircuit.getState().room.keypadTyping
                  if (k === '⌫') setRoom({ keypadTyping: typing.slice(0, -1) })
                  else if (k === '✓') {
                    if (typing) flash('keypadCode', Number(typing), 3000)
                    setRoom({ keypadTyping: '' })
                  } else if (typing.length < 6) setRoom({ keypadTyping: typing + k })
                }}
                className={`rounded-lg py-1 text-sm font-extrabold shadow ${k === '✓' ? 'bg-green-500 text-white' : k === '⌫' ? 'bg-rose-200 text-rose-700' : 'bg-white text-slate-700'}`}
              >
                {k}
              </button>
            ))}
          </div>
        </Box>
      )}
      {has('probes') && (
        <Box title={words.probes?.title ?? '🔬 Touch this with the probes'} color="border-yellow-300 bg-yellow-50">
          <div className="grid grid-cols-2 gap-1.5">
            {(materials ?? MATERIALS.map((_, i) => i)).map((i) => (
              <button
                key={i}
                onClick={() => setRoom({ material: i })}
                className={`${btn} flex items-center gap-1 !px-1.5 text-left !text-xs leading-tight ${room.material === i ? 'bg-yellow-400 text-slate-900' : 'bg-white text-slate-700'}`}
              >
                <span className="text-lg">{MATERIALS[i].emoji}</span> {MATERIALS[i].name}
              </button>
            ))}
          </div>
        </Box>
      )}
      {has('hall') && (
        <Box title={words.hall?.title ?? `🧲 Magnet: ${room.magnet > 0.6 ? 'very near' : room.magnet > 0.1 ? 'a little near' : 'far away'}`} color="border-red-300 bg-red-50">
          <Slider value={room.magnet} set={(magnet) => setRoom({ magnet })} left="far" right="🧲" accent="accent-red-500" />
        </Box>
      )}
      {has('pulse') && (
        <Box title={`❤️ Finger: ${room.heart ? `${Math.round(room.heart)} beats a minute` : 'not on the sensor'}`} color="border-rose-300 bg-rose-50">
          <Toggle on={room.heart > 0} onText="☝️ Take the finger away" offText="☝️ Put a finger on it" set={(v) => setRoom({ heart: v ? 75 : 0 })} color="bg-rose-500" />
          {room.heart > 0 && <Slider value={(room.heart - 50) / 100} set={(v) => setRoom({ heart: Math.round(50 + v * 100) })} left="😴" right="🏃" accent="accent-rose-500" />}
        </Box>
      )}
      {has('weight') && (
        <Box title={`⚖️ On the scale: ${room.kilos.toFixed(2)} kg`} color="border-blue-300 bg-blue-50">
          <Slider value={room.kilos / 5} set={(v) => setRoom({ kilos: v * 5 })} left="🪶" right="🎒" accent="accent-blue-500" />
        </Box>
      )}
      {has('pressure') && (
        <Box title={`🏔️ Air pressure: ${room.kpa.toFixed(1)} kPa`} color="border-sky-300 bg-sky-50">
          <Slider value={(101.3 - room.kpa) / 51.3} set={(v) => setRoom({ kpa: 101.3 - v * 51.3 })} left="🏖️" right="🏔️" accent="accent-sky-500" />
        </Box>
      )}
      {has('compass') && (
        <Box title={`🧭 It points to ${Math.round(room.heading)}° (${['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(room.heading / 45) % 8]})`} color="border-teal-300 bg-teal-50">
          <Slider value={room.heading / 359} set={(v) => setRoom({ heading: Math.round(v * 359) })} left="N" right="N" accent="accent-teal-500" />
        </Box>
      )}
      {has('gps') && (
        <Box title={`🛰️ GPS: ${room.gpsFix ? `${room.gpsLat.toFixed(4)}, ${room.gpsLng.toFixed(4)}` : 'no satellites'}`} color="border-indigo-300 bg-indigo-50">
          <Toggle on={room.gpsFix} onText="☀️ Under the sky (go inside)" offText="🏠 Inside (go outside)" set={(v) => setRoom({ gpsFix: v })} color="bg-indigo-500" />
          <Slider value={(room.gpsLng - 78.4367) / 0.1} set={(v) => setRoom({ gpsLng: 78.4367 + v * 0.1 })} left="W" right="E" accent="accent-indigo-500" />
          <Slider value={(room.gpsLat - 17.335) / 0.1} set={(v) => setRoom({ gpsLat: 17.335 + v * 0.1 })} left="S" right="N" accent="accent-indigo-500" />
        </Box>
      )}
      {has('wheel') && (
        <Box title={`🚲 Wheel: ${room.spin.toFixed(1)} turns a second`} color="border-stone-300 bg-stone-50">
          <Slider value={room.spin / 3} set={(v) => setRoom({ spin: v * 3 })} left="🛑" right="💨" accent="accent-stone-500" />
        </Box>
      )}
      {has('current') && (
        <Box title={`⚡ Current: ${room.amps.toFixed(1)} A`} color="border-yellow-300 bg-yellow-50">
          <Slider value={room.amps / 10} set={(v) => setRoom({ amps: v * 10 })} left="0" right="10" accent="accent-yellow-500" />
        </Box>
      )}
      {has('flow') && (
        <Box title={`🚰 Water: ${room.flow.toFixed(1)} litres a minute`} color="border-cyan-300 bg-cyan-50">
          <Slider value={room.flow / 15} set={(v) => setRoom({ flow: v * 15 })} left="🚱" right="🌊" accent="accent-cyan-500" />
        </Box>
      )}
      {has('rfid') && (
        <Box title="💳 Cards (tap one to hold it on the reader)" color="border-fuchsia-300 bg-fuchsia-50">
          <div className="flex gap-1.5">
            {CARDS.map((c, i) => ({ ...c, ...cards?.[i] })).map((c) => (
              <button
                key={c.id}
                onClick={() => flash('card', c.id, 3000)}
                className={`${btn} flex-1 ${room.card === c.id ? 'ring-4 ring-fuchsia-400' : ''} bg-white text-slate-700`}
                title={`Card number ${c.id}`}
              >
                {c.emoji}
                <span className="block text-xs">{c.name}</span>
              </button>
            ))}
          </div>
        </Box>
      )}
    </>
  )
}
