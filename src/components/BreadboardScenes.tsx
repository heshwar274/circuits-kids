import { useState } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { holeAt, snapToHoles, stripOf } from '../breadboard'
import { ROW_Y, colX } from '../breadboardShape'
import { terminalPoint } from '../store'
import type { Part } from '../store'
import Breadboard from './Breadboard'
import HandPath from './HandPath'
import type { InteractProps } from './InteractiveScenes'
import LED from './LED'
import Resistor from './Resistor'

// 🔳 Scenes of the breadboard lesson. They use the same drawing and the same rules as the real board.

const BOARD: Part = { id: 1, type: 'breadboard', x: 10, y: 60 }
const hole = (name: string) => ({ x: BOARD.x + colX(Number(name.slice(1))), y: BOARD.y + ROW_Y[name[0]] })
// a part whose leg sits in a hole
const put = (part: Part, leg: string, name: string): Part => {
  const at = terminalPoint(part, leg)
  const to = hole(name)
  const moved = { ...part, x: part.x + to.x - at.x, y: part.y + to.y - at.y }
  return { ...moved, ...(snapToHoles(moved, [BOARD]) ?? {}) }
}
const R: Part = put({ id: 2, type: 'resistor', x: 0, y: 0 }, 'a', 'd3')
const LED_HOME: Part = put({ id: 3, type: 'led', x: 0, y: 0 }, 'anode', 'b7')

function Picture({ label, box = '0 50 340 310', children, onPointerDown, onPointerMove, onPointerUp }: { label: string; box?: string; children: ReactNode; onPointerDown?: (p: DOMPoint, e: ReactPointerEvent<SVGSVGElement>) => void; onPointerMove?: (p: DOMPoint) => void; onPointerUp?: () => void }) {
  const at = (e: ReactPointerEvent<SVGSVGElement>) => new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse())
  return (
    <svg
      viewBox={box}
      role="img"
      aria-label={label}
      className="mx-auto h-72 w-full max-w-md select-none sm:h-80"
      style={onPointerMove ? { touchAction: 'none' } : undefined}
      onPointerDown={onPointerDown && ((e) => onPointerDown(at(e), e))}
      onPointerMove={onPointerMove && ((e) => onPointerMove(at(e)))}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {children}
    </svg>
  )
}
const Leg = ({ part, leg }: { part: Part; leg: string }) => {
  const at = terminalPoint(part, leg)
  const h = holeAt(BOARD, at.x, at.y)
  return h ? <path d={`M ${at.x} ${at.y} L ${hole(h).x} ${hole(h).y}`} stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" /> : null
}

export function BbLookScene() {
  return (
    <Picture label="A breadboard with a resistor and an LED" box="0 0 340 360">
      <Breadboard x={BOARD.x} y={BOARD.y} glow="t3 t7 t8" />
      <Resistor x={R.x} y={R.y} />
      <Leg part={R} leg="a" />
      <Leg part={R} leg="b" />
      <LED x={LED_HOME.x} y={LED_HOME.y} color="red" brightness={0.8} />
      <Leg part={LED_HOME} leg="cathode" />
    </Picture>
  )
}

export function BbInsideScene({ waiting, onDone, onTry }: InteractProps) {
  const [glow, setGlow] = useState('')
  const [seen, setSeen] = useState<string[]>([])
  const KIND: Record<string, string> = { t: 'above the gap', u: 'below the gap', p: 'in a long line', m: 'in a long line' }
  return (
    <Picture
      label="A breadboard: tap a hole to see which holes are joined"
      onPointerDown={(p) => {
        const h = holeAt(BOARD, p.x, p.y, 18)
        if (!h) return
        const strip = stripOf(h)
        setGlow(strip)
        const all = [...new Set([...seen, KIND[strip[0]]])]
        setSeen(all)
        if (all.length === 3 && seen.length < 3) onDone()
        else if (all.length < 3) onTry(`These holes are joined. Now tap one ${Object.values(KIND).find((k) => !all.includes(k))}.`)
      }}
    >
      <Breadboard x={BOARD.x} y={BOARD.y} glow={glow} />
      {waiting && !glow && (
        <text x={hole('c5').x} y={hole('c5').y + 30} fontSize="30" textAnchor="middle" className="animate-bounce" pointerEvents="none">
          👆
        </text>
      )}
    </Picture>
  )
}

// drag the LED into the breadboard
function DragLed({ waiting, onDone, onTry, start, good, tip, children }: InteractProps & { start: { x: number; y: number }; good: (holes: (string | null)[]) => boolean; tip: string; children?: ReactNode }) {
  const [led, setLed] = useState<Part>({ ...LED_HOME, ...start })
  const [grab, setGrab] = useState<{ dx: number; dy: number } | null>(null)
  const [done, setDone] = useState(false)
  const holes = (p: Part) => ['anode', 'cathode'].map((t) => holeAt(BOARD, terminalPoint(p, t).x, terminalPoint(p, t).y))
  const legs = holes(led)
  return (
    <Picture
      label="A breadboard and an LED to push in"
      box="0 0 400 360"
      onPointerDown={(p, e) => {
        if (done || p.x < led.x - 10 || p.x > led.x + 70 || p.y < led.y - 5 || p.y > led.y + 155) return
        e.currentTarget.setPointerCapture(e.pointerId)
        setGrab({ dx: p.x - led.x, dy: p.y - led.y })
      }}
      onPointerMove={(p) => grab && setLed({ ...led, x: Math.max(0, Math.min(340, p.x - grab.dx)), y: Math.max(-5, Math.min(215, p.y - grab.dy)) })}
      onPointerUp={() => {
        if (!grab) return
        setGrab(null)
        const spot = snapToHoles(led, [BOARD])
        if (!spot) return onTry('Not in the holes yet. Both legs must sit on black holes.')
        const next = { ...led, ...spot }
        setLed(next)
        if (!good(holes(next))) return onTry(tip)
        setDone(true)
        onDone()
      }}
    >
      <Breadboard x={BOARD.x} y={BOARD.y} glow={legs.flatMap((h) => (h ? [stripOf(h)] : [])).join(' ')} />
      {children}
      {waiting && !done && !grab && ['b7', 'a8'].map((h) => <circle key={h} cx={hole(h).x} cy={hole(h).y} r="9" fill="none" stroke="#16a34a" strokeWidth="3" />)}
      <LED x={led.x} y={led.y} color="red" brightness={0} />
      <Leg part={led} leg="anode" />
      <Leg part={led} leg="cathode" />
      {waiting && !done && !grab && <HandPath d={`M ${led.x + 30} ${led.y + 50} L ${LED_HOME.x + 30} ${LED_HOME.y + 50}`} />}
    </Picture>
  )
}
export const BbPushScene = (p: InteractProps) => <DragLed {...p} start={{ x: 338, y: 100 }} good={() => true} tip="" />
export const BbShareScene = (p: InteractProps) => (
  <DragLed {...p} start={{ x: 338, y: 100 }} good={([long]) => !!long && stripOf(long) === 't7'} tip="The long leg is not above number 7 yet. The resistor ends at number 7.">
    <Resistor x={R.x} y={R.y} />
    <Leg part={R} leg="a" />
    <Leg part={R} leg="b" />
  </DragLed>
)

const STANDING: Part = { id: 4, type: 'resistor', x: hole('c12').x - 50, y: (hole('a12').y + hole('e12').y) / 2 - 31, rotation: 90 }
export function BbMistakeScene({ waiting, onDone, onTry }: InteractProps) {
  const [found, setFound] = useState(false)
  const frame = (x: number, y: number, w: number, h: number, good: boolean) => (
    <rect
      x={x} y={y} width={w} height={h} rx="12"
      fill={found && good ? '#22c55e33' : 'transparent'}
      stroke={found && good ? '#16a34a' : '#f59e0b'}
      strokeWidth="3"
      strokeDasharray={found && good ? undefined : '7 5'}
      style={{ cursor: 'pointer' }}
      className={waiting && !found ? 'animate-pulse' : ''}
      onPointerDown={() => {
        if (found) return
        if (!good) return onTry('Both legs of this one are above number 12. The strip joins them, so the electricity skips the resistor.')
        setFound(true)
        onDone()
      }}
    />
  )
  return (
    <Picture label="Two resistors on a breadboard: one lies across the numbers, one stands on one number">
      <Breadboard x={BOARD.x} y={BOARD.y} glow="t3 t7 t12" />
      <Resistor x={R.x} y={R.y} />
      <Leg part={R} leg="a" />
      <Leg part={R} leg="b" />
      <g transform={`rotate(90 ${STANDING.x + 50} ${STANDING.y + 31})`}>
        <Resistor x={STANDING.x} y={STANDING.y} rotation={90} />
      </g>
      {frame(hole('a3').x - 16, hole('a3').y - 14, 114, 108, true)}
      {frame(hole('a12').x - 26, hole('a12').y - 14, 72, 108, false)}
    </Picture>
  )
}
