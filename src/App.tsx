import { useEffect, useRef, useState } from 'react'
import Battery from './components/Battery'
import LED from './components/LED'
import Resistor from './components/Resistor'
import Mascot from './components/Mascot'
import Lesson from './components/Lesson'
import { useCircuit, TERMINALS, terminalPoint } from './store'
import type { PartType, TerminalRef } from './store'
import { simulate } from './sim'
import { MISSIONS } from './missions'
import type { Status } from './missions'

const SHELF_ALL: { type: PartType; name: string; emoji: string; color: string }[] = [
  { type: 'battery', name: 'Battery', emoji: '🔋', color: 'bg-amber-300 hover:bg-amber-200' },
  { type: 'led', name: 'LED', emoji: '💡', color: 'bg-rose-300 hover:bg-rose-200' },
  { type: 'resistor', name: 'Resistor', emoji: '〰️', color: 'bg-lime-300 hover:bg-lime-200' },
]

// size of the invisible grab box for each part
const SIZES: Record<PartType, { w: number; h: number }> = {
  battery: { w: 200, h: 60 },
  led: { w: 60, h: 145 },
  resistor: { w: 100, h: 40 },
}

const SNAP_DISTANCE = 24

// a curvy hanging wire between two points
const wirePath = (x1: number, y1: number, x2: number, y2: number) =>
  `M ${x1} ${y1} C ${x1} ${y1 + 70}, ${x2} ${y2 + 70}, ${x2} ${y2}`

const key = (r: TerminalRef) => `${r.partId}:${r.term}`

function App() {
  const parts = useCircuit((s) => s.parts)
  const wires = useCircuit((s) => s.wires)
  const historyCount = useCircuit((s) => s.history.length)
  const running = useCircuit((s) => s.running)
  const mission = useCircuit((s) => s.mission)
  const showLesson = useCircuit((s) => s.showLesson)
  const addPart = useCircuit((s) => s.addPart)
  const movePart = useCircuit((s) => s.movePart)
  const addWire = useCircuit((s) => s.addWire)
  const removeLast = useCircuit((s) => s.removeLast)
  const setRunning = useCircuit((s) => s.setRunning)
  const openLesson = useCircuit((s) => s.openLesson)
  const nextMission = useCircuit((s) => s.nextMission)

  const svgRef = useRef<SVGSVGElement>(null)
  // remembers which part is being dragged and where we grabbed it
  const drag = useRef<{ id: number; dx: number; dy: number } | null>(null)
  // a wire the kid is currently dragging out of a terminal
  const [pending, setPending] = useState<{ from: TerminalRef; x: number; y: number } | null>(null)

  // ---------- which mission are we on? (past the last one = free build) ----------
  const current = MISSIONS[mission]
  const sandbox = !current
  const shelf = SHELF_ALL.filter((s) => sandbox || current.parts.includes(s.type))

  // ---------- run the simulator ----------
  const sim = simulate(parts, wires, sandbox ? true : current.requireResistor)
  const isLit = (id: number) => running && sim.lit.has(id)
  const isBurnt = (id: number) => running && sim.burnt.has(id)
  const anyLit = running && sim.lit.size > 0
  const anyBurnt = running && sim.burnt.size > 0

  const status: Status = {
    hasBattery: parts.some((p) => p.type === 'battery'),
    hasLed: parts.some((p) => p.type === 'led'),
    hasResistor: parts.some((p) => p.type === 'resistor'),
    wired: sim.lit.size > 0,
    lit: anyLit,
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
  let message = 'Free Build! Add parts, make wires, and press Start. Invent anything!'
  if (current) {
    const next = steps.find((s) => !s.done)
    message = next ? next.hint : 'Yay! Mission complete! 🎉'
  }
  if (sim.shorted)
    message =
      'Oops! A wire joins battery + and − directly. That is a short circuit! Send the electricity through the LED instead.'
  if (sim.backwards)
    message = 'Oops! The LED is backwards. Connect battery + to the LED long leg (+)!'
  if (anyBurnt)
    message = 'POP! Too much electricity burnt the LED! Press Stop, then add a resistor to protect it.'
  if (sandbox && anyLit) message = 'Your circuit works! 💡 What will you invent next?'
  if (missionDone && !anyBurnt) message = 'Yay! Mission complete! 🎉'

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

  // ---------- dragging parts ----------
  const startDrag = (
    e: React.PointerEvent<SVGGElement>,
    id: number,
    px: number,
    py: number
  ) => {
    e.preventDefault()
    e.stopPropagation()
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

  return (
    <div className="flex h-screen flex-col bg-sky-100">
      {/* top: logo + mission card */}
      <header className="flex items-center gap-4 px-5 py-3">
        <h1 className="text-2xl font-extrabold text-sky-700">Circuit Kids ⚡</h1>

        <div className="ml-auto w-full max-w-2xl rounded-3xl border-4 border-yellow-300 bg-yellow-50 px-5 py-3 shadow">
          {current ? (
            <>
              <p className="text-lg font-extrabold text-amber-700">
                ⭐ Mission {mission + 1} of {MISSIONS.length}: {current.title}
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
            <p className="text-lg font-extrabold text-amber-700">
              🎨 Free Build: make any circuit you like!
            </p>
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
          <rect width="100%" height="100%" fill="url(#grid)" />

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
              {/* invisible grab area, so the whole part is easy to pick up */}
              <rect
                x={p.x}
                y={p.y}
                width={SIZES[p.type].w}
                height={SIZES[p.type].h}
                fill="transparent"
              />
              {p.type === 'battery' && <Battery x={p.x} y={p.y} />}
              {p.type === 'resistor' && <Resistor x={p.x} y={p.y} />}
              {p.type === 'led' && (
                <LED x={p.x} y={p.y} on={isLit(p.id)} burnt={isBurnt(p.id)} />
              )}
            </g>
          ))}

          {/* finished wires */}
          {wires.map((w) => {
            const a = pointOf(w.from)
            const b = pointOf(w.to)
            const d = wirePath(a.x, a.y, b.x, b.y)
            return (
              <g key={w.id} style={{ pointerEvents: 'none' }}>
                <path d={d} fill="none" stroke="#1f2937" strokeWidth="9" strokeLinecap="round" />
                <path d={d} fill="none" stroke="#22c55e" strokeWidth="5" strokeLinecap="round" />
                {anyLit && (
                  <path
                    d={d}
                    fill="none"
                    stroke="#fde047"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray="2 22"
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
          doneLabel={mission === MISSIONS.length - 1 ? 'Start Free Build 🎨' : 'Next mission ➜'}
          onDone={nextMission}
        />
      )}
    </div>
  )
}

export default App