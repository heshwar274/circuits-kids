import { useEffect, useRef, useState } from 'react'
import Battery from './components/Battery'
import LED from './components/LED'
import Resistor from './components/Resistor'
import Mascot from './components/Mascot'
import Lesson from './components/Lesson'
import {
  useCircuit,
  TERMINALS,
  terminalPoint,
  LED_COLORS,
  RESISTOR_VALUES,
  BATTERY_VOLTS,
  formatOhms,
} from './store'
import type { PartType, TerminalRef, LedColor } from './store'
import { simulate, MAX_SAFE_CURRENT } from './sim'
import { MISSIONS } from './missions'
import type { Mission, Status } from './missions'

const SHELF_ALL: { type: PartType; name: string; emoji: string; color: string }[] = [
  { type: 'battery', name: 'Battery', emoji: '🔋', color: 'bg-amber-300 hover:bg-amber-200' },
  { type: 'led', name: 'LED', emoji: '💡', color: 'bg-rose-300 hover:bg-rose-200' },
  { type: 'resistor', name: 'Resistor', emoji: '〰️', color: 'bg-lime-300 hover:bg-lime-200' },
]

// size of the grab box (and selection outline) for each part
const SIZES: Record<PartType, { w: number; h: number }> = {
  battery: { w: 200, h: 60 },
  led: { w: 60, h: 145 },
  resistor: { w: 100, h: 62 },
}

const LED_COLOR_LIST = Object.keys(LED_COLORS) as LedColor[]
const SNAP_DISTANCE = 24

// a curvy hanging wire between two points
const wirePath = (x1: number, y1: number, x2: number, y2: number) =>
  `M ${x1} ${y1} C ${x1} ${y1 + 70}, ${x2} ${y2 + 70}, ${x2} ${y2}`

const key = (r: TerminalRef) => `${r.partId}:${r.term}`

const formatMilliamps = (amps: number) =>
  amps === Infinity ? 'huge! (no resistor)' : `${(amps * 1000).toFixed(1)} mA`

// a small round choice button used in the inspector
const chipClass = (active: boolean) =>
  `rounded-full border-2 px-3 py-1 text-sm font-extrabold transition ${
    active
      ? 'border-sky-500 bg-sky-100 text-sky-700'
      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
  }`

export default function Playground() {
  const parts = useCircuit((s) => s.parts)
  const wires = useCircuit((s) => s.wires)
  const historyCount = useCircuit((s) => s.history.length)
  const running = useCircuit((s) => s.running)
  const mission = useCircuit((s) => s.mission)
  const completed = useCircuit((s) => s.completed)
  const showLesson = useCircuit((s) => s.showLesson)
  const selected = useCircuit((s) => s.selected)
  const addPart = useCircuit((s) => s.addPart)
  const movePart = useCircuit((s) => s.movePart)
  const updatePart = useCircuit((s) => s.updatePart)
  const addWire = useCircuit((s) => s.addWire)
  const removeLast = useCircuit((s) => s.removeLast)
  const removeSelected = useCircuit((s) => s.removeSelected)
  const select = useCircuit((s) => s.select)
  const setRunning = useCircuit((s) => s.setRunning)
  const openLesson = useCircuit((s) => s.openLesson)
  const startMission = useCircuit((s) => s.startMission)
  const exitToMenu = useCircuit((s) => s.exitToMenu)

  const svgRef = useRef<SVGSVGElement>(null)
  // remembers which part is being dragged and where we grabbed it
  const drag = useRef<{ id: number; dx: number; dy: number } | null>(null)
  // a wire the kid is currently dragging out of a terminal
  const [pending, setPending] = useState<{ from: TerminalRef; x: number; y: number } | null>(null)

  // ---------- which mission are we on? (-1 = free build) ----------
  const current: Mission | undefined = MISSIONS[mission]
  const sandbox = !current
  const requireResistor = current ? current.requireResistor : true
  const shelf = SHELF_ALL.filter((s) => !current || current.parts.includes(s.type))
  const nextMissionIndex = MISSIONS.findIndex((_, i) => !completed.includes(i))

  // ---------- Delete key removes the selected part or wire ----------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (showLesson) return
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        removeSelected()
      }
      if (e.key === 'Escape') select(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showLesson, removeSelected, select])

  // ---------- run the simulator (Ohm's law lives in sim.ts) ----------
  const sim = simulate(parts, wires, requireResistor)
  const brightnessOf = (id: number) => (running ? sim.lit.get(id) ?? 0 : 0)
  const isBurnt = (id: number) => running && sim.burnt.has(id)
  const anyLit = running && sim.lit.size > 0
  const anyBurnt = running && sim.burnt.size > 0
  const anyDim = running && sim.dim.size > 0
  const maxBrightness = running ? Math.max(0, ...sim.lit.values()) : 0

  const leds = parts.filter((p) => p.type === 'led')
  const status: Status = {
    hasBattery: parts.some((p) => p.type === 'battery'),
    hasLed: leds.length > 0,
    hasResistor: parts.some((p) => p.type === 'resistor'),
    wired: sim.wired,
    lit: anyLit,
    softGlow: anyLit && maxBrightness <= 0.5,
    nonRedLed: leds.some((p) => (p.color ?? 'red') !== 'red'),
    litNonRed: leds.some((p) => running && sim.lit.has(p.id) && (p.color ?? 'red') !== 'red'),
  }

  const steps = current ? current.steps.map((s) => ({ ...s, done: s.check(status) })) : []
  const doneCount = steps.filter((s) => s.done).length
  const missionDone = steps.length > 0 && doneCount === steps.length

  // when a mission is finished, wait a moment, then show the animated lesson
  useEffect(() => {
    if (!missionDone || showLesson) return
    const timer = setTimeout(openLesson, 2000)
    return () => clearTimeout(timer)
  }, [missionDone, showLesson, openLesson])

  // ---------- Volt's messages ----------
  let message = 'Free Build! Add parts, tap them to change them, and press Start. Invent anything!'
  if (current) {
    const next = steps.find((s) => !s.done)
    message = next ? next.hint : 'Yay! Mission complete! 🎉'
  }
  if (sim.shorted)
    message =
      'Oops! A wire joins battery + and − directly. That is a short circuit! Send the electricity through the LED instead.'
  if (sim.backwards)
    message = 'Oops! The LED is backwards. Connect battery + to the LED long leg (+)!'
  if (anyDim) {
    const weak = sim.info && sim.info.volts <= sim.info.ledDrop
    message = weak
      ? 'The battery is too weak for this LED colour! Tap the battery and pick more volts.'
      : 'Too little electricity! The resistor is too big, so the LED stays dark. Pick a smaller one.'
  }
  if (anyBurnt)
    message =
      'POP! Too much electricity burnt the LED! Press Stop, then use a bigger resistor (or add one) to protect it.'
  if (sandbox && anyLit) message = 'Your circuit works! 💡 What will you invent next?'
  if (missionDone && !anyBurnt) message = 'Yay! Mission complete! 🎉'

  // ---------- Ohm's law card ----------
  const info = sim.info
  const push = info ? Math.max(0, info.volts - info.ledDrop) : 0
  const showOhm = requireResistor && running && info !== null

  // ---------- helpers ----------
  const boardPoint = (e: React.PointerEvent) => {
    const rect = svgRef.current!.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const pointOf = (r: TerminalRef) => {
    const part = parts.find((p) => p.id === r.partId)!
    return terminalPoint(part, r.term)
  }

  // the terminal closest to a point (if close enough), ignoring the starting part
  const nearestTerminal = (x: number, y: number, ignorePartId: number): TerminalRef | null => {
    let best: TerminalRef | null = null
    let bestDist = SNAP_DISTANCE
    parts.forEach((p) => {
      if (p.id === ignorePartId) return
      TERMINALS[p.type].forEach((t) => {
        const pt = terminalPoint(p, t.name)
        const d = Math.hypot(pt.x - x, pt.y - y)
        if (d < bestDist) {
          bestDist = d
          best = { partId: p.id, term: t.name }
        }
      })
    })
    return best
  }

  // ---------- dragging parts (pressing a part also selects it) ----------
  const startDrag = (
    e: React.PointerEvent<SVGGElement>,
    id: number,
    px: number,
    py: number
  ) => {
    e.preventDefault()
    e.stopPropagation()
    select({ kind: 'part', id })
    const pt = boardPoint(e)
    drag.current = { id, dx: pt.x - px, dy: pt.y - py }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return
    const pt = boardPoint(e)
    movePart(
      drag.current.id,
      Math.max(0, pt.x - drag.current.dx),
      Math.max(0, pt.y - drag.current.dy)
    )
  }

  const stopDrag = () => {
    drag.current = null
  }

  // ---------- dragging wires ----------
  const startWire = (e: React.PointerEvent<SVGCircleElement>, from: TerminalRef) => {
    e.preventDefault()
    e.stopPropagation()
    const pt = boardPoint(e)
    setPending({ from, x: pt.x, y: pt.y })
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const moveWire = (e: React.PointerEvent) => {
    if (!pending) return
    const pt = boardPoint(e)
    setPending({ ...pending, x: pt.x, y: pt.y })
  }

  const endWire = (e: React.PointerEvent) => {
    if (!pending) return
    const pt = boardPoint(e)
    const target = nearestTerminal(pt.x, pt.y, pending.from.partId)
    if (target) addWire(pending.from, target)
    setPending(null)
  }

  const nearTarget = pending ? nearestTerminal(pending.x, pending.y, pending.from.partId) : null

  // ---------- the selected thing, for the inspector panel ----------
  const selPart = selected?.kind === 'part' ? parts.find((p) => p.id === selected.id) : undefined

  return (
    <div className="flex h-screen flex-col bg-sky-100">
      {/* top: exit, logo, mission card */}
      <header className="flex items-center gap-4 px-5 py-3">
        <button
          onClick={exitToMenu}
          className="rounded-full bg-white px-4 py-2 font-extrabold text-slate-600 shadow hover:bg-slate-100"
        >
          🏠 Exit
        </button>
        <h1 className="text-2xl font-extrabold text-sky-700">Circuit Kids ⚡</h1>

        <div className="ml-auto w-full max-w-2xl rounded-3xl border-4 border-yellow-300 bg-yellow-50 px-5 py-3 shadow">
          {current ? (
            <>
              <p className="text-lg font-extrabold text-amber-700">
                ⭐ Mission {mission + 1}: {current.title}
              </p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold text-slate-600">
                {steps.map((s) => (
                  <span key={s.label}>
                    {s.done ? '✅' : '⬜'} {s.label}
                  </span>
                ))}
              </div>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-yellow-200">
                <div
                  className="h-full rounded-full bg-green-400 transition-all duration-500"
                  style={{ width: `${(doneCount / steps.length) * 100}%` }}
                />
              </div>
            </>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <p className="text-lg font-extrabold text-amber-700">
                🎨 Free Build: make any circuit you like!
              </p>
              {nextMissionIndex !== -1 && (
                <button
                  onClick={() => startMission(nextMissionIndex)}
                  className="shrink-0 rounded-full bg-green-500 px-4 py-2 font-extrabold text-white shadow hover:bg-green-400"
                >
                  Next mission ➜
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* the playground board */}
      <main className="relative mx-4 min-h-0 flex-1 overflow-hidden rounded-3xl border-4 border-sky-300 bg-white">
        <svg
          ref={svgRef}
          className="absolute inset-0 block h-full w-full"
          style={{ touchAction: 'none' }}
        >
          <defs>
            <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#e0f2fe" strokeWidth="1.5" />
            </pattern>
          </defs>
          {/* clicking the empty board un-selects */}
          <rect width="100%" height="100%" fill="url(#grid)" onPointerDown={() => select(null)} />

          {/* parts */}
          {parts.map((p) => (
            <g
              key={p.id}
              style={{ cursor: 'grab' }}
              onPointerDown={(e) => startDrag(e, p.id, p.x, p.y)}
              onPointerMove={onMove}
              onPointerUp={stopDrag}
              onPointerCancel={stopDrag}
            >
              {/* selection outline */}
              {selected?.kind === 'part' && selected.id === p.id && (
                <rect
                  x={p.x - 8}
                  y={p.y - 8}
                  width={SIZES[p.type].w + 16}
                  height={SIZES[p.type].h + 16}
                  rx="14"
                  fill="rgba(59,130,246,0.08)"
                  stroke="#3b82f6"
                  strokeWidth="3"
                  strokeDasharray="8 6"
                  style={{ pointerEvents: 'none' }}
                />
              )}

              {/* invisible grab area, so the whole part is easy to pick up */}
              <rect
                x={p.x}
                y={p.y}
                width={SIZES[p.type].w}
                height={SIZES[p.type].h}
                fill="transparent"
              />
              {p.type === 'battery' && <Battery x={p.x} y={p.y} volts={p.volts} />}
              {p.type === 'resistor' && <Resistor x={p.x} y={p.y} ohms={p.ohms} />}
              {p.type === 'led' && (
                <LED
                  x={p.x}
                  y={p.y}
                  color={p.color}
                  brightness={brightnessOf(p.id)}
                  burnt={isBurnt(p.id)}
                />
              )}
            </g>
          ))}

          {/* finished wires (click one to select it) */}
          {wires.map((w) => {
            const a = pointOf(w.from)
            const b = pointOf(w.to)
            const d = wirePath(a.x, a.y, b.x, b.y)
            const isSelected = selected?.kind === 'wire' && selected.id === w.id
            return (
              <g key={w.id}>
                {isSelected && (
                  <path
                    d={d}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="15"
                    strokeLinecap="round"
                    opacity="0.55"
                    style={{ pointerEvents: 'none' }}
                  />
                )}
                <path
                  d={d}
                  fill="none"
                  stroke="#1f2937"
                  strokeWidth="9"
                  strokeLinecap="round"
                  style={{ pointerEvents: 'none' }}
                />
                <path
                  d={d}
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="5"
                  strokeLinecap="round"
                  style={{ pointerEvents: 'none' }}
                />
                {anyLit && (
                  <path
                    d={d}
                    fill="none"
                    stroke="#fde047"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray="2 22"
                    style={{ pointerEvents: 'none' }}
                  >
                    <animate
                      attributeName="stroke-dashoffset"
                      from="0"
                      to="-24"
                      dur="0.5s"
                      repeatCount="indefinite"
                    />
                  </path>
                )}
                {/* wide invisible line that catches clicks */}
                <path
                  d={d}
                  fill="none"
                  stroke="transparent"
                  strokeWidth="20"
                  style={{ pointerEvents: 'stroke', cursor: 'pointer' }}
                  onPointerDown={(e) => {
                    e.stopPropagation()
                    select({ kind: 'wire', id: w.id })
                  }}
                />
              </g>
            )
          })}

          {/* the wire being dragged right now */}
          {pending && (
            <path
              d={wirePath(
                pointOf(pending.from).x,
                pointOf(pending.from).y,
                pending.x,
                pending.y
              )}
              fill="none"
              stroke="#22c55e"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="10 8"
              style={{ pointerEvents: 'none' }}
            />
          )}

          {/* terminal hot-spots, on top of everything so they are easy to grab */}
          {parts.map((p) =>
            TERMINALS[p.type].map((t) => {
              const pt = terminalPoint(p, t.name)
              const r = { partId: p.id, term: t.name }
              const isTarget = nearTarget && key(nearTarget) === key(r)
              return (
                <circle
                  key={key(r)}
                  cx={pt.x}
                  cy={pt.y}
                  r={isTarget ? 13 : 10}
                  fill={isTarget ? 'rgba(34,197,94,0.45)' : 'transparent'}
                  stroke={isTarget ? '#22c55e' : 'none'}
                  strokeWidth="3"
                  className="hover:fill-green-300/50"
                  style={{ cursor: 'crosshair' }}
                  onPointerDown={(e) => startWire(e, r)}
                  onPointerMove={moveWire}
                  onPointerUp={endWire}
                  onPointerCancel={() => setPending(null)}
                />
              )
            })
          )}
        </svg>

        {/* Ohm's law card (top-left while the circuit runs) */}
        {showOhm && info && (
          <div className="pointer-events-none absolute left-3 top-3 w-64 rounded-2xl border-4 border-amber-300 bg-amber-50 p-3 text-sm font-bold text-slate-700 shadow">
            <p className="text-base font-extrabold text-amber-700">⚡ Ohm's law: I = V ÷ R</p>
            <p className="mt-1">
              Battery {info.volts} V − LED {info.ledDrop.toFixed(1)} V
            </p>
            <p>V left = {push.toFixed(1)} V</p>
            <p>R = {info.ohms > 0 ? formatOhms(info.ohms) : '0 Ω (no resistor!)'}</p>
            <p>I = {formatMilliamps(info.current)}</p>
            <p className="mt-1 text-xs text-slate-500">
              LED safe limit: {MAX_SAFE_CURRENT * 1000} mA
            </p>
            <p className="mt-1 font-extrabold">
              {anyBurnt ? '💥 Too much current!' : anyDim ? '🌑 Too little current' : '✅ Safe and glowing'}
            </p>
          </div>
        )}

        {/* inspector (top-right) when something is selected */}
        {selected && (
          <div className="absolute right-3 top-3 w-64 rounded-2xl border-4 border-sky-300 bg-white p-3 shadow-lg">
            {selPart?.type === 'led' && (
              <>
                <p className="font-extrabold text-slate-700">💡 LED colour</p>
                <div className="mt-2 flex gap-2">
                  {LED_COLOR_LIST.map((c) => (
                    <button
                      key={c}
                      title={LED_COLORS[c].label}
                      onClick={() => updatePart(selPart.id, { color: c })}
                      className={`h-9 w-9 rounded-full border-4 transition hover:scale-110 ${
                        (selPart.color ?? 'red') === c ? 'border-sky-500' : 'border-slate-300'
                      }`}
                      style={{ background: LED_COLORS[c].on }}
                    />
                  ))}
                </div>
                <p className="mt-2 text-xs font-bold text-slate-500">
                  {LED_COLORS[selPart.color ?? 'red'].label} uses about{' '}
                  {LED_COLORS[selPart.color ?? 'red'].vf} V
                </p>
              </>
            )}

            {selPart?.type === 'resistor' && (
              <>
                <p className="font-extrabold text-slate-700">〰️ Resistance</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {RESISTOR_VALUES.map((v) => (
                    <button
                      key={v}
                      onClick={() => updatePart(selPart.id, { ohms: v })}
                      className={chipClass((selPart.ohms ?? 330) === v)}
                    >
                      {formatOhms(v)}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs font-bold text-slate-500">
                  Bigger resistance = less current = softer glow.
                </p>
              </>
            )}

            {selPart?.type === 'battery' && (
              <>
                <p className="font-extrabold text-slate-700">🔋 Battery voltage</p>
                <div className="mt-2 flex gap-2">
                  {BATTERY_VOLTS.map((v) => (
                    <button
                      key={v}
                      onClick={() => updatePart(selPart.id, { volts: v })}
                      className={chipClass((selPart.volts ?? 9) === v)}
                    >
                      {v} V
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs font-bold text-slate-500">
                  Bigger voltage = bigger push on the electrons.
                </p>
              </>
            )}

            {selected.kind === 'wire' && (
              <p className="font-extrabold text-slate-700">🟢 Wire selected</p>
            )}

            <button
              onClick={removeSelected}
              className="mt-3 w-full rounded-full bg-rose-100 py-2 font-extrabold text-rose-600 hover:bg-rose-200"
            >
              🗑️ Delete (or press Delete key)
            </button>
          </div>
        )}

        {/* Volt + speech bubble (pointer-events-none so it never blocks dragging) */}
        <div className="pointer-events-none absolute bottom-3 left-3 flex items-end gap-2">
          <Mascot happy={anyLit} />
          <div className="mb-10 max-w-sm rounded-2xl rounded-bl-none border-4 border-sky-300 bg-white px-4 py-2 text-base font-bold text-slate-700 shadow">
            {message}
          </div>
        </div>
      </main>

      {/* bottom toy-shelf */}
      <footer className="flex items-center justify-between gap-4 px-5 py-3">
        <div className="flex gap-4">
          {shelf.map((s) => (
            <button
              key={s.type}
              onClick={() => addPart(s.type)}
              className={`flex h-20 w-24 flex-col items-center justify-center rounded-3xl border-4 border-white text-slate-800 shadow-lg transition hover:-translate-y-1 hover:rotate-2 active:scale-95 ${s.color}`}
            >
              <span className="text-3xl">{s.emoji}</span>
              <span className="text-sm font-extrabold">{s.name}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={removeLast}
            disabled={historyCount === 0}
            className="rounded-full bg-white px-5 py-3 font-extrabold text-slate-600 shadow hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            🗑️ Clear
          </button>
          <button
            onClick={() => setRunning(!running)}
            className={`rounded-full px-8 py-4 text-xl font-extrabold text-white shadow-lg transition active:scale-95 ${
              running ? 'bg-rose-500 hover:bg-rose-400' : 'bg-green-500 hover:bg-green-400'
            }`}
          >
            {running ? '⏹ Stop' : '▶ Start'}
          </button>
        </div>
      </footer>

      {/* animated lesson after each mission */}
      {showLesson && current && (
        <Lesson
          key={mission}
          lesson={current.lesson}
          onNext={mission < MISSIONS.length - 1 ? () => startMission(mission + 1) : undefined}
          onFreeBuild={() => startMission(-1)}
          onExit={exitToMenu}
        />
      )}
    </div>
  )
}