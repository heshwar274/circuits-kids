import { ARENA, OBSTACLES, carDistance } from '../runtime'
import type { CarState, PhoneInputs } from '../runtime'

// The pretend phone (talks to the ESP32) and the robot car's little arena.

// ---------- 📱 the phone ----------
type PhoneProps = {
  link: 'wifi' | 'bluetooth'
  connected: boolean // an ESP32 is running a program that uses the phone
  switches: string[]
  holds: string[]
  sliders: string[]
  shows: Map<string, number[]>
  notes: string[]
  inputs: PhoneInputs
  onInput: (kind: keyof PhoneInputs, name: string, value: boolean | number) => void
}

// a tiny line chart of the last values
function Spark({ values }: { values: number[] }) {
  if (values.length < 2) return null
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 100},${28 - ((v - min) / span) * 24}`).join(' ')
  return (
    <svg viewBox="0 0 100 30" className="h-7 w-full">
      <polyline points={pts} fill="none" stroke="#0891b2" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  )
}

const ARROWS: Record<string, string> = { Forward: '⬆️', Back: '⬇️', Left: '⬅️', Right: '➡️' }

export function Phone({ link, connected, ...controls }: PhoneProps) {
  return (
    <div className="rounded-[1.6rem] border-4 border-slate-800 bg-slate-800 p-1.5 shadow-xl">
      <div className="rounded-[1.2rem] bg-white p-2">
        <div className="flex items-center justify-between text-[10px] font-extrabold text-slate-500">
          <span>📱 Kids Phone</span>
          <span className={connected ? 'text-green-600' : 'text-slate-400'}>
            {link === 'wifi' ? '📶 WiFi' : '🔵 Bluetooth'} {connected ? '· connected' : '· waiting'}
          </span>
        </div>
        <PhoneControls {...controls} empty={'Use the 📱 blocks, or type phone.switchOn("Light"), and the controls appear here.'} />
      </div>
    </div>
  )
}

// what the phone shows; big = on a real phone (src/components/PhonePage.tsx)
export function PhoneControls({ switches, holds, sliders, shows, notes, inputs, onInput, empty, big }: Omit<PhoneProps, 'link' | 'connected'> & { empty: string; big?: boolean }) {
  const nothing = switches.length + holds.length + sliders.length + shows.size + notes.length === 0
  return (
    <>
      {notes.length > 0 && (
        <div className={`rounded-lg bg-amber-100 font-extrabold text-amber-800 ${big ? 'mt-3 px-3 py-3 text-lg' : 'mt-1 px-2 py-1 text-xs'}`}>🔔 {notes[notes.length - 1]}</div>
      )}
      {nothing && <p className={`font-bold text-slate-500 ${big ? 'my-auto text-center text-lg' : 'mt-2 text-xs'}`}>{empty}</p>}
      <div className={`flex flex-col ${big ? 'mt-3 gap-3' : 'mt-1 gap-1.5'}`}>
        {switches.map((name) => (
          <label key={name} className={`flex items-center justify-between rounded-lg bg-slate-100 font-extrabold text-slate-700 ${big ? 'px-4 py-4 text-xl' : 'px-2 py-1 text-sm'}`}>
            {name}
            <button
              role="switch"
              aria-checked={!!inputs.switches[name]}
              aria-label={name}
              onClick={() => onInput('switches', name, !inputs.switches[name])}
              className={`shrink-0 rounded-full transition ${big ? 'h-11 w-20 p-1' : 'h-6 w-11 p-0.5'} ${inputs.switches[name] ? 'bg-green-500' : 'bg-slate-300'}`}
            >
              <span className={`block rounded-full bg-white shadow transition ${big ? 'h-9 w-9' : 'h-5 w-5'} ${inputs.switches[name] ? (big ? 'translate-x-9' : 'translate-x-5') : ''}`} />
            </button>
          </label>
        ))}
        {sliders.map((name) => (
          <label key={name} className={`rounded-lg bg-slate-100 font-extrabold text-slate-700 ${big ? 'px-4 py-3 text-xl' : 'px-2 py-1 text-xs'}`}>
            {name}: {inputs.sliders[name] ?? 50}
            <input
              type="range"
              min={0}
              max={100}
              value={inputs.sliders[name] ?? 50}
              onChange={(e) => onInput('sliders', name, Number(e.target.value))}
              className={`w-full accent-cyan-500 ${big ? 'h-12' : ''}`}
            />
          </label>
        ))}
        {holds.length > 0 && (
          <div className={`flex flex-wrap justify-center ${big ? 'gap-3' : 'gap-1.5'}`}>
            {holds.map((name) => (
              <button
                key={name}
                onPointerDown={() => onInput('holds', name, true)}
                onPointerUp={() => onInput('holds', name, false)}
                onPointerLeave={() => inputs.holds[name] && onInput('holds', name, false)}
                onPointerCancel={() => onInput('holds', name, false)}
                onContextMenu={(e) => e.preventDefault()} // a long press on a phone must not open a menu
                className={`select-none font-extrabold shadow ${big ? 'min-w-[45%] rounded-2xl px-4 py-7 text-xl' : 'rounded-xl px-3 py-2 text-sm'} ${
                  inputs.holds[name] ? 'bg-cyan-500 text-white' : 'bg-cyan-100 text-cyan-800'
                }`}
                style={{ touchAction: 'none', WebkitTouchCallout: 'none' }}
              >
                {ARROWS[name] ?? '🔘'} {name}
              </button>
            ))}
          </div>
        )}
        {[...shows].map(([label, values]) => (
          <div key={label} className={`rounded-lg bg-cyan-50 ${big ? 'px-4 py-3' : 'px-2 py-1'}`}>
            <div className={`flex items-center justify-between font-extrabold text-cyan-800 ${big ? 'text-xl' : 'text-xs'}`}>
              <span>{label}</span>
              <span className={big ? 'text-3xl' : 'text-base'}>{Number.isInteger(values[values.length - 1]) ? values[values.length - 1] : values[values.length - 1]?.toFixed(1)}</span>
            </div>
            <Spark values={values} />
          </div>
        ))}
      </div>
    </>
  )
}

// ---------- 🚗 the robot car's arena ----------
export function CarArena({ car, powered, onReset }: { car: CarState; powered: boolean; onReset: () => void }) {
  const d = carDistance(car)
  const beamX = car.x + Math.cos(car.heading) * (11 + d)
  const beamY = car.y + Math.sin(car.heading) * (11 + d)
  return (
    <div className="rounded-2xl border-4 border-orange-300 bg-orange-50 p-2 shadow-lg">
      <div className="flex items-center justify-between text-xs font-extrabold text-orange-700">
        <span>🚗 Robot car · sees {d} cm</span>
        <button onClick={onReset} className="rounded-full bg-white px-2 py-0.5 text-orange-700 shadow hover:bg-orange-100">
          ↺ Reset
        </button>
      </div>
      <svg viewBox={`0 0 ${ARENA.w} ${ARENA.h}`} className="mt-1 w-full rounded-lg bg-white">
        <rect x="1" y="1" width={ARENA.w - 2} height={ARENA.h - 2} fill="#fff7ed" stroke="#9a3412" strokeWidth="3" />
        {OBSTACLES.map((o, i) => (
          <rect key={i} x={o.x} y={o.y} width={o.w} height={o.h} rx="4" fill="#a8a29e" stroke="#57534e" strokeWidth="2" />
        ))}
        {powered && <line x1={car.x} y1={car.y} x2={beamX} y2={beamY} stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="4 3" />}
        <g transform={`translate(${car.x} ${car.y}) rotate(${(car.heading * 180) / Math.PI})`}>
          <rect x="-11" y="-9" width="22" height="18" rx="4" fill={car.crashed ? '#ef4444' : '#f97316'} stroke="#7c2d12" strokeWidth="2" />
          <rect x="-8" y="-12" width="9" height="4" rx="1" fill="#1f2937" />
          <rect x="-8" y="8" width="9" height="4" rx="1" fill="#1f2937" />
          <circle cx="8" cy="-4" r="2" fill="white" />
          <circle cx="8" cy="4" r="2" fill="white" />
        </g>
      </svg>
      <p className="mt-1 text-[11px] font-bold text-slate-600">
        {car.crashed ? '💥 Crash! Press Reset and make it turn before the wall.' : powered ? 'LEFT and RIGHT pins set each wheel’s speed.' : 'Connect VCC and GND to power the car.'}
      </p>
    </div>
  )
}
