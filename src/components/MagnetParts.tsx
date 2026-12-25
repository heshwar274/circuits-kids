import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import type { ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { fieldLines, needleAngle } from '../magnets'
import type { Point, Pole } from '../magnets'
import { INK } from './sceneGeometry'

// Small drawing pieces shared by the magnet scenes. Red = north, blue = south, everywhere.

const NORTH = '#dc2626'
const SOUTH = '#2563eb'

// drag: things are dragged in this picture, so a finger on it must not scroll the page
export const Svg = ({ children, label, drag = false }: { children: ReactNode; label: string; drag?: boolean }) => (
  <svg style={drag ? { touchAction: 'none' } : undefined} viewBox="0 0 300 170" role="img" aria-label={label} className="mx-auto h-56 w-full max-w-md select-none">
    {children}
  </svg>
)

export const Label = ({ x, y, children, size = 12, fill = '#334155' }: { x: number; y: number; children: ReactNode; size?: number; fill?: string }) => (
  <text x={x} y={y} fontSize={size} fontWeight="bold" textAnchor="middle" fill={fill}>
    {children}
  </text>
)

// angle: where the N end points (0 = right)
export function Bar({ x, y, angle = 0, length = 70, width = 24 }: { x: number; y: number; angle?: number; length?: number; width?: number }) {
  const half = length / 2
  const letter = (at: number, text: string) => (
    <text x={at} y={0} fontSize="14" fontWeight="bold" textAnchor="middle" dominantBaseline="central" fill="white" transform={`rotate(${-angle} ${at} 0)`}>
      {text}
    </text>
  )
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <rect x={-half} y={-width / 2} width={half} height={width} fill={SOUTH} />
      <rect x={0} y={-width / 2} width={half} height={width} fill={NORTH} />
      <rect x={-half} y={-width / 2} width={length} height={width} rx="3" fill="none" stroke={INK} strokeWidth="2.5" />
      {letter(-half / 2, 'S')}
      {letter(half / 2, 'N')}
    </g>
  )
}

export function Compass({ x, y, angle, r = 9 }: { x: number; y: number; angle: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="white" stroke="#94a3b8" strokeWidth={r / 7} />
      <g transform={`rotate(${angle})`}>
        <polygon points={`${r * 0.8},0 0,${r * 0.3} 0,${-r * 0.3}`} fill={NORTH} />
        <polygon points={`${-r * 0.8},0 0,${r * 0.3} 0,${-r * 0.3}`} fill={SOUTH} />
      </g>
    </g>
  )
}

const inView = ([x, y]: Point) => x > 6 && x < 294 && y > 6 && y < 164

export function FieldLines({ poles, perPole = 14, color = '#7c3aed' }: { poles: Pole[]; perPole?: number; color?: string }) {
  const lines = useMemo(() => fieldLines(poles, perPole), [poles, perPole])
  return (
    <g opacity="0.75">
      {lines.map((line, i) => {
        // one arrow in the middle of the part we can see
        const seen = line.filter(inView)
        const at = line.indexOf(seen[Math.floor(seen.length / 2)])
        const [a, b] = [line[at], line[at + 1]]
        return (
          <g key={i}>
            <polyline points={line.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')} fill="none" stroke={color} strokeWidth="1.5" />
            {a && b && <polygon points="5,0 -4,4 -4,-4" fill={color} transform={`translate(${a[0]} ${a[1]}) rotate(${(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI})`} />}
          </g>
        )
      })}
    </g>
  )
}

const GRID: Point[] = [17, 51, 85, 119, 153].flatMap((y) => [20, 57, 94, 131, 169, 206, 243, 280].map((x): Point => [x, y]))

export function CompassGrid({ poles, hide }: { poles: Pole[]; hide: (x: number, y: number) => boolean }) {
  return (
    <>
      {GRID.filter(([x, y]) => !hide(x, y)).map(([x, y]) => (
        <Compass key={`${x},${y}`} x={x} y={y} angle={needleAngle(poles, x, y)} />
      ))}
    </>
  )
}

export function Lamp({ x, y, level, r = 13 }: { x: number; y: number; level: number; r?: number }) {
  const on = Math.max(0, Math.min(1, level))
  const lit = on > 0.05
  return (
    <g>
      <circle cx={x} cy={y} r={r * 2} fill="#fde047" opacity={on * 0.6} />
      <circle cx={x} cy={y} r={r} fill={lit ? '#fef08a' : '#e2e8f0'} stroke={INK} strokeWidth="2.5" />
      <path d={`M ${x - r / 2} ${y + r / 3} l ${r / 4} ${-r / 1.5} l ${r / 4} ${r / 1.5} l ${r / 4} ${-r / 1.5} l ${r / 4} ${r / 1.5}`} fill="none" stroke={lit ? '#ea580c' : '#94a3b8'} strokeWidth="2" />
    </g>
  )
}

type SliderProps = { label: string; value: number; min: number; max: number; step?: number; glow?: boolean; onChange: (v: number) => void }
export function Slider({ label, value, min, max, step = 1, glow = false, onChange }: SliderProps) {
  return (
    <label className={`mx-auto mt-2 flex w-full max-w-sm items-center gap-3 rounded-full px-4 py-2 text-sm font-extrabold text-sky-800 ${glow ? 'bg-amber-100 ring-4 ring-amber-400' : 'bg-sky-50'}`}>
      <span className="shrink-0">{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full min-w-0 cursor-pointer accent-sky-600" />
    </label>
  )
}

export const Row = ({ children }: { children: ReactNode }) => <div className="mt-2 flex flex-wrap items-center justify-center gap-2">{children}</div>

// One loop for all moving pictures of the page. All steps of a frame are drawn together, and at once (flushSync): the next
// frame must never count on with old values, or a slow computer could jump over a round of a game.
const movers = new Set<(dt: number) => void>()
let lastFrame = 0
function frame(t: number) {
  if (!movers.size) return void (lastFrame = 0)
  const dt = Math.max(0, Math.min(0.05, (t - lastFrame) / 1000))
  lastFrame = t
  requestAnimationFrame(frame)
  flushSync(() => { for (const step of [...movers]) step(dt) })
}

// runs `step` on every picture frame; dt = seconds since the last one
// eslint-disable-next-line react-refresh/only-export-components
export function useFrames(step: (dt: number) => void) {
  const latest = useRef(step)
  useLayoutEffect(() => {
    latest.current = step
  })
  useEffect(() => {
    const mover = (dt: number) => latest.current(dt)
    movers.add(mover)
    if (!lastFrame) {
      lastFrame = performance.now()
      requestAnimationFrame(frame)
    }
    return () => void movers.delete(mover)
  }, [])
}
