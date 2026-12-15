import { useEffect, useRef, useState } from 'react'
import { colourCode } from '../arduino/colour'
import { compile } from '../arduino/lang'
import { newRunner, runRunner, stepRunner, watchVars } from '../arduino/run'
import type { Runner } from '../arduino/run'
import { BOARDS } from '../board'
import type { BoardType } from '../board'
import type { World } from '../program'
import { canRun } from '../teach'

// ======================================================================
// 🧑‍💻 Live coding for the class: big code the teacher can change, and a small pretend board that runs it.
// The board shows what the code uses: lights, buttons, sliders for sensors, screens and Serial messages.
// ======================================================================

const pinLabel = (pin: string) => pin.replace(/^D/, '')
const big = 'rounded-full px-5 py-2 text-lg font-extrabold shadow transition active:scale-95 disabled:opacity-40'

// other sensors the code may ask for: a slider for each
const KNOBS: { key: string; uses: RegExp; label: string; min: number; max: number; start: number }[] = [
  { key: 'distance', uses: /pulseIn/, label: '📏 Distance (cm)', min: 2, max: 200, start: 60 },
  { key: 'temp', uses: /readTemperature/, label: '🌡️ Temperature (°C)', min: 0, max: 50, start: 22 },
  { key: 'humidity', uses: /readHumidity/, label: '💧 Humidity (%)', min: 20, max: 90, start: 50 },
  { key: 'ir', uses: /\.button\(\)/, label: '📺 Remote button (0 = none)', min: 0, max: 9, start: 0 },
  { key: 'steps', uses: /\.count\(\)/, label: '👟 Steps', min: 0, max: 100, start: 0 },
]

export default function LiveCode({ source, full, board, floating = false, highlight }: { source: string; full: string; board: BoardType; floating?: boolean; highlight?: [from: number, to: number] }) {
  const [code, setCode] = useState(source)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState<{ line: number; msg: string } | null>(null)
  const [, redraw] = useState(0)
  const [shot, setShot] = useState<{ runner: Runner; modes: [string, string][]; lamps: [string, number][] } | null>(null)
  const [held, setHeld] = useState<Record<string, boolean>>({})
  const [levels, setLevels] = useState<Record<string, number>>({})
  const [typed, setTyped] = useState({ keypad: 0, card: 0 })
  const box = useRef<HTMLDivElement>(null)
  const runner = useRef<Runner | null>(null)
  // a long program: scroll to the lines being explained
  const last = highlight?.[1]
  useEffect(() => {
    if (last && box.current) box.current.scrollTop = Math.max(0, last * 32 + 24 - box.current.clientHeight)
  }, [last])
  const live = useRef({ held, levels, typed })
  useEffect(() => {
    live.current = { held, levels, typed }
  }, [held, levels, typed])

  const def = BOARDS[board]
  const knobs = KNOBS.filter((k) => k.uses.test(code))
  const analogPins = [...new Set([...code.matchAll(/analogRead\s*\(\s*(\w+)/g)].map((m) => m[1]))]
  const echoPins = /pulseIn/.test(code)

  const world = (r: Runner): World => {
    const now = live.current
    const level = (pin: string) => now.levels[pin] ?? now.levels[pinLabel(pin)] ?? 512
    const knob = (key: string) => now.levels[key] ?? KNOBS.find((k) => k.key === key)!.start
    const isAnalog = (pin: string) => analogPins.includes(pin) || (pin.startsWith('A') && r.modes.get(pin) === undefined)
    return {
      board,
      analog: (pin) => level(pin),
      volts: (pin) => {
        const mode = r.modes.get(pin)
        if (mode === 'pullup' || (mode === 'in' && floating)) return now.held[pin] ? 0 : def.logicV // a button to GND
        if (mode === 'in') return now.held[pin] ? def.logicV : 0 // a sensor that says HIGH
        return isAnalog(pin) ? (level(pin) / def.adcMax) * def.logicV : 0
      },
      floating: (pin) => floating && r.modes.get(pin) === 'in' && !now.held[pin],
      sonar: () => knob('distance'),
      phoneSwitch: () => false,
      phoneHold: () => false,
      phoneSlider: () => 50,
      dht: () => ({ temp: knob('temp'), humidity: knob('humidity') }),
      irButton: () => knob('ir'),
      bus: (kind) => (kind === 'keypad' ? now.typed.keypad : kind === 'card' ? now.typed.card : knob('steps')),
    }
  }

  // copy what the screen shows (the runner itself keeps changing)
  const show = (r: Runner) => {
    const lamps: [string, number][] = [...r.out.drive].filter(([p, d]) => d.mode === 'out' && !r.out.tones.has(p)).map(([p, d]) => [p, d.mode === 'out' ? d.duty : 0])
    for (const p of r.weakPins) lamps.push([p, 0.12])
    setShot({ runner: r, modes: [...r.modes].filter(([, m]) => m !== 'out'), lamps })
    if (r.error) {
      setError({ line: r.errorLine, msg: r.error })
      setRunning(false)
    }
  }

  const load = (): Runner | null => {
    const c = compile(code)
    if (!c.ok) {
      setError(c.error)
      setShot(null)
      return null
    }
    setError(null)
    return newRunner(c.sketch, board, performance.now())
  }

  const start = () => {
    runner.current = load()
    setRunning(!!runner.current)
  }
  const step = () => {
    const r = !running && runner.current ? runner.current : load()
    if (!r) return
    setRunning(false)
    runner.current = r
    stepRunner(r, world(r), performance.now())
    show(r)
    redraw((n) => n + 1)
  }
  const reset = () => {
    runner.current = null
    setRunning(false)
    setShot(null)
    setError(null)
  }

  const tick = useRef(() => {})
  useEffect(() => {
    tick.current = () => {
      const r = runner.current
      if (!r) return
      runRunner(r, world(r), performance.now())
      show(r)
    }
  })
  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => tick.current(), 50)
    return () => clearInterval(timer)
  }, [running])

  const lines = colourCode(code)
  const r = shot?.runner
  const vars = r ? watchVars(r) : []
  const buttons = (shot?.modes ?? []).filter(([p]) => !analogPins.includes(p) && !echoPins)
  const runnable = canRun(full)
  const halfWritten = code === source && full !== source && full.startsWith(source) // the teacher is still showing it line by line
  const tones = r ? [...r.out.tones] : []
  const servos = r ? [...r.out.servos] : []

  return (
    <div className="grid min-h-0 gap-4 lg:grid-cols-[3fr_2fr]">
      {/* the code: coloured letters, with a see-through box on top to type in */}
      <div ref={box} className="min-w-0 overflow-auto rounded-2xl bg-slate-900 py-3 font-mono text-lg leading-8 lg:max-h-[58vh]">
        <div className="relative w-max min-w-full">
          <pre aria-hidden className="m-0">
            {lines.map((parts, i) => {
              const n = i + 1
              const on = r && !error ? r.line === n : false
              const fresh = highlight && n >= highlight[0] && n <= highlight[1]
              return (
                <div key={i} className={`flex pr-4 ${error?.line === n ? 'bg-rose-500/40' : on ? 'bg-yellow-400/25' : fresh ? 'bg-sky-400/20' : ''}`}>
                  <span className="w-12 shrink-0 select-none pr-3 text-right text-slate-500">{n}</span>
                  <span className="whitespace-pre">{parts.length ? parts.map((p, j) => <span key={j} className={p.cls}>{p.text}</span>) : ' '}</span>
                </div>
              )
            })}
          </pre>
          <textarea
            aria-label="The code (you can change it)"
            value={code}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            onChange={(e) => {
              setCode(e.target.value)
              reset()
            }}
            className="absolute inset-y-0 left-12 right-0 m-0 resize-none overflow-hidden whitespace-pre border-0 bg-transparent p-0 text-transparent caret-white outline-none"
          />
        </div>
      </div>

      {/* the pretend board */}
      <div className="min-w-0 space-y-3">
        {halfWritten && runnable ? (
          <p className="rounded-xl bg-white/70 px-4 py-2 text-lg font-bold text-slate-600">✍️ We are still writing. Press Next for the next line. You can run it when it is finished.</p>
        ) : runnable ? (
          <div className="flex flex-wrap gap-2">
            <button onClick={running ? reset : start} className={`${big} text-white ${running ? 'bg-rose-500 hover:bg-rose-400' : 'bg-green-600 hover:bg-green-500'}`}>
              {running ? '⏹ Stop' : '▶ Run'}
            </button>
            <button onClick={step} className={`${big} bg-white text-slate-700 ring-2 ring-slate-200`}>
              👣 One line
            </button>
            {code !== source && (
              <button
                onClick={() => {
                  setCode(source)
                  reset()
                }}
                className={`${big} bg-white text-slate-700 ring-2 ring-slate-200`}
              >
                ↺ Undo changes
              </button>
            )}
          </div>
        ) : (
          <p className="rounded-xl bg-sky-50 px-4 py-2 font-bold text-sky-900">📱 This program talks to a phone. Read it here; it runs in the mission itself.</p>
        )}

        {error && (
          <p className="rounded-xl bg-rose-50 px-4 py-2 text-lg font-bold text-rose-800">
            🚫 Line {error.line}: {error.msg}
          </p>
        )}

        {(knobs.length > 0 || analogPins.length > 0) && (
          <div className="space-y-2 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
            {analogPins.map((p) => (
              <label key={p} className="block font-bold text-slate-700">
                🎚️ Sensor on {p}: {levels[p] ?? 512}
                <input type="range" min={0} max={def.adcMax} value={levels[p] ?? 512} onChange={(e) => setLevels({ ...levels, [p]: Number(e.target.value) })} className="block w-full accent-sky-600" />
              </label>
            ))}
            {knobs.map((k) => (
              <label key={k.key} className="block font-bold text-slate-700">
                {k.label}: {levels[k.key] ?? k.start}
                <input type="range" min={k.min} max={k.max} value={levels[k.key] ?? k.start} onChange={(e) => setLevels({ ...levels, [k.key]: Number(e.target.value) })} className="block w-full accent-sky-600" />
              </label>
            ))}
          </div>
        )}
        {/keypad\.code/.test(code) && (
          <label className="block font-bold text-slate-700">
            🔢 Code typed on the keypad
            <input type="number" value={typed.keypad} onChange={(e) => setTyped({ ...typed, keypad: Number(e.target.value) })} className="ml-2 w-28 rounded-lg border-2 border-slate-200 px-2 py-1" />
          </label>
        )}
        {/reader\.cardNumber/.test(code) && (
          <label className="block font-bold text-slate-700">
            💳 Card on the reader
            <input type="number" value={typed.card} onChange={(e) => setTyped({ ...typed, card: Number(e.target.value) })} className="ml-2 w-28 rounded-lg border-2 border-slate-200 px-2 py-1" />
          </label>
        )}

        {buttons.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {buttons.map(([p, mode]) => (
              <button
                key={p}
                aria-pressed={!!held[p]}
                onClick={() => setHeld({ ...held, [p]: !held[p] })}
                className={`${big} ${held[p] ? 'bg-amber-400 text-amber-950' : 'bg-slate-200 text-slate-700'}`}
              >
                {mode === 'pullup' || floating ? `🔘 Button on pin ${pinLabel(p)}: ${held[p] ? 'held down' : 'not pressed'}` : `📡 Sensor on pin ${pinLabel(p)}: ${held[p] ? 'HIGH' : 'LOW'}`}
              </button>
            ))}
          </div>
        )}

        {r && (
          <>
            <div className="flex flex-wrap gap-4">
              {shot.lamps.map(([p, duty]) => (
                <div key={p} className="flex flex-col items-center">
                  <span
                    className="h-16 w-16 rounded-full border-4 border-slate-700"
                    style={{ backgroundColor: `color-mix(in srgb, #facc15 ${Math.round(duty * 100)}%, #334155)`, boxShadow: duty > 0 ? `0 0 ${Math.round(duty * 40)}px ${Math.round(duty * 12)}px #fde047` : undefined }}
                  />
                  <span className="mt-1 text-sm font-extrabold text-slate-600">
                    pin {pinLabel(p)}: {duty === 0 ? 'OFF' : duty === 1 ? 'ON' : `${Math.round(duty * 100)}%`}
                  </span>
                </div>
              ))}
              {servos.map(([p, angle]) => (
                <div key={p} className="flex flex-col items-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-sky-100 text-3xl ring-4 ring-sky-300">
                    <span className="transition-transform duration-300" style={{ transform: `rotate(${angle - 90}deg)` }}>
                      ⬆
                    </span>
                  </span>
                  <span className="mt-1 text-sm font-extrabold text-slate-600">
                    servo {pinLabel(p)}: {angle}°
                  </span>
                </div>
              ))}
              {tones.map(([p, hz]) => (
                <span key={p} className="self-center rounded-full bg-violet-100 px-4 py-2 font-extrabold text-violet-800">
                  🎵 pin {pinLabel(p)}: {hz} Hz
                </span>
              ))}
            </div>
            {r.out.lcd.some((l) => l) && (
              <pre className="w-max rounded-lg bg-lime-300 px-3 py-2 font-mono text-xl font-bold text-lime-950">{r.out.lcd.map((l) => l.padEnd(16)).join('\n')}</pre>
            )}
            {r.out.serial.length > 0 && (
              <div className="rounded-xl bg-slate-950 p-3 font-mono text-lg text-emerald-300">
                <p className="text-xs text-slate-500">🖥️ Serial Monitor</p>
                {r.out.serial.slice(-6).map((l, i) => (
                  <p key={i} className="whitespace-pre-wrap">
                    {l || ' '}
                  </p>
                ))}
              </div>
            )}
            {vars.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {vars.map((v, i) => (
                  <span key={i} className="rounded-lg bg-amber-100 px-3 py-1 font-mono text-lg font-bold text-amber-950">
                    📦 {v.name} = {v.value}
                  </span>
                ))}
              </div>
            )}
            {!error && r.say && <p className="text-lg font-bold text-slate-600">💬 {r.say}</p>}
          </>
        )}
      </div>
    </div>
  )
}
