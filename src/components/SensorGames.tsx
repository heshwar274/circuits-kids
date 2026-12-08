import { useState } from 'react'
import type { InteractProps } from './InteractiveScenes'
import { SENSOR_GAMES } from '../sensorGames'
import type { Control } from '../sensorGames'

// 🎮 the sensor game shown in each sensor lesson (the games themselves are in src/sensorGames.ts)

const startValue = (c: Control) => (c.kind === 'slider' ? c.start : c.kind === 'choices' ? -1 : 0)

// ---------- the game itself ----------
export function SensorGameScene({ id, waiting, onDone }: InteractProps & { id: string }) {
  const g = SENSOR_GAMES[id]
  const [values, setValues] = useState<number[]>(() => (g ? g.controls.map(startValue) : []))
  const [seen, setSeen] = useState<string[]>(() => (g ? [g.zone(g.controls.map(startValue))] : []))
  const [won, setWon] = useState(false)
  if (!g) return null

  const change = (i: number, x: number) => {
    const next = values.map((v, j) => (j === i ? x : v))
    setValues(next)
    const zone = g.zone(next)
    const all = seen.includes(zone) ? seen : [...seen, zone]
    setSeen(all)
    const done = Array.isArray(g.need) ? g.need.every((z) => all.includes(z)) : all.filter((z) => z !== '-1' && z !== 'off' && z !== 'middle').length >= g.need
    if (done && !won) {
      setWon(true)
      onDone()
    }
  }

  const world = g.world(values)
  const reading = g.read(values)
  const level = Math.max(0, Math.min(1, g.level(values)))
  const glow = `rgba(250, 204, 21, ${0.25 + level * 0.75})`
  const signal = g.pins[g.pins.length - 1]

  return (
    <div className="mx-auto w-full max-w-xl select-none">
      <svg viewBox="0 0 360 150" className="mx-auto h-44 w-full">
        {/* the world */}
        <rect x="4" y="10" width="104" height="120" rx="14" fill={world.bg ?? '#f8fafc'} stroke="#cbd5e1" strokeWidth="2" />
        {world.swatch && <circle cx="56" cy="62" r="34" fill={world.swatch} opacity="0.85" />}
        <text x="56" y="76" fontSize={36 * (world.scale ?? 1)} textAnchor="middle">
          {world.emoji}
        </text>
        <foreignObject x="6" y="104" width="100" height="26">
          <div className="text-center text-[10px] font-extrabold leading-tight text-slate-600">{world.label}</div>
        </foreignObject>
        {/* what the sensor feels */}
        <path d="M 112 70 L 130 70" stroke="#94a3b8" strokeWidth="3" strokeDasharray="4 3" />
        <polygon points="130,64 138,70 130,76" fill="#94a3b8" />
        {/* the sensor module */}
        <rect x="140" y="26" width="84" height="80" rx="10" fill={g.color} stroke="#475569" strokeWidth="2" />
        <text x="182" y="62" fontSize="26" textAnchor="middle">
          {g.emoji}
        </text>
        <foreignObject x="142" y="66" width="80" height="26">
          <div className="text-center text-[8.5px] font-extrabold leading-tight text-slate-700">{g.name}</div>
        </foreignObject>
        {g.pins.map((p, i) => {
          const x = 148 + (68 / Math.max(1, g.pins.length - 1)) * i
          const isSig = p === signal
          return (
            <g key={p}>
              <line x1={x} y1="106" x2={x} y2="118" stroke={isSig ? glow : '#475569'} strokeWidth="3" />
              <text x={x} y="128" fontSize="7" fontWeight="bold" fill="#334155" textAnchor="middle">
                {p}
              </text>
            </g>
          )
        })}
        {/* the signal wire to the board */}
        <path d="M 216 118 Q 230 140 246 112" stroke={glow} strokeWidth="5" fill="none" strokeLinecap="round" />
        {/* what the board reads */}
        <rect x="244" y="34" width="112" height="78" rx="10" fill="#0f766e" stroke="#115e59" strokeWidth="2" />
        <text x="300" y="52" fontSize="9" fontWeight="bold" fontFamily="monospace" fill="#ccfbf1" textAnchor="middle">
          {reading.code}
        </text>
        <text x="300" y="78" fontSize={reading.value.length > 10 ? 12 : 17} fontWeight="bold" fontFamily="monospace" fill={reading.high === false ? '#94a3b8' : '#fde047'} textAnchor="middle">
          {reading.value}
        </text>
        {reading.volts && (
          <text x="300" y="100" fontSize="10" fontWeight="bold" fill="#99f6e4" textAnchor="middle">
            {reading.volts}
          </text>
        )}
      </svg>

      {/* the formula, with today’s numbers */}
      <p className="mx-auto mt-1 w-fit max-w-full rounded-xl border-2 border-amber-300 bg-amber-50 px-3 py-1 text-center font-mono text-xs font-bold text-amber-900">{g.formula(values)}</p>

      {/* what the kid can change */}
      <div className={`mt-2 grid gap-2 rounded-2xl p-2 ${waiting && !won ? 'bg-yellow-100 ring-4 ring-yellow-300' : 'bg-slate-50'}`}>
        {g.controls.map((c, i) =>
          c.kind === 'slider' ? (
            <label key={i} className="flex items-center gap-2 text-sm font-extrabold text-slate-700">
              <span className="w-36 shrink-0">{c.label}</span>
              <input type="range" min={c.min} max={c.max} step={c.step ?? 1} value={values[i]} onChange={(e) => change(i, Number(e.target.value))} className="flex-1 accent-sky-500" />
              <span className="w-14 text-right font-mono">
                {values[i]}
                {c.unit}
              </span>
            </label>
          ) : c.kind === 'toggle' ? (
            <div key={i} className="flex justify-center gap-2">
              {[c.off, c.on].map((label, k) => (
                <button key={label} onClick={() => change(i, k)} className={`rounded-full px-4 py-1.5 text-sm font-extrabold shadow ${values[i] === k ? 'bg-sky-500 text-white' : 'bg-white text-sky-700 hover:bg-sky-50'}`}>
                  {label}
                </button>
              ))}
            </div>
          ) : c.kind === 'tap' ? (
            <div key={i} className="flex justify-center">
              <button onClick={() => change(i, values[i] + 1)} className="rounded-full bg-emerald-500 px-5 py-2 font-extrabold text-white shadow hover:bg-emerald-400 active:scale-95">
                {c.label}
              </button>
            </div>
          ) : (
            <div key={i} className={`mx-auto grid gap-2 ${c.options.length > 4 ? 'grid-cols-3' : 'grid-flow-col'}`}>
              {c.options.map((label, k) => (
                <button key={label} onClick={() => change(i, k)} className={`rounded-xl px-3 py-1.5 text-sm font-extrabold shadow ${values[i] === k ? 'bg-sky-500 text-white' : 'bg-white text-sky-700 hover:bg-sky-50'}`}>
                  {label}
                </button>
              ))}
            </div>
          ),
        )}
      </div>
      {won && <p className="mt-1 text-center text-sm font-extrabold text-green-600">🎉 You got it! Keep playing, or go on.</p>}
    </div>
  )
}
