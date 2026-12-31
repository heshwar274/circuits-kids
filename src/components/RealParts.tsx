import { EASY_START } from '../extras'
import { useRef } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { Frame } from './worldKit'
import { useVisibleArea } from './useVisibleArea'
import { clamp01 } from '../worlds'
import type { WorldAction, WorldKind, WorldLive } from '../worlds'

// ======================================================================
// 🏠 The real-life view: the kid's own parts, living in the world.
//
//   · switches, buttons and knobs sit on a wall (indoors) or on a post (outdoors),
//     and work there: tap, hold, turn
//   · sensors that a world doesn't draw get a small module in their real spot
//   · "← your …" labels show which real thing is the part the kid wired
//
// Everything stays inside the part of the picture that is really on screen
// (a narrow board cuts off the sides, a wide one the top).
// ======================================================================

type Pt = [number, number]
type Spot = {
  panel: Pt // where the first switch/button/knob goes; the rest stack below it
  ground?: number // outdoors: the post goes down to this height
  labels: Partial<Record<string, Pt>> // part type → where its label starts (just right of the thing)
  chips?: Partial<Record<string, Pt>> // sensors this world doesn't draw: a small module here
}

const SPOTS: Record<WorldKind, Spot> = {
  farm: { panel: [250, 560], ground: 700, labels: { soil: [450, 690], pump: [1320, 600] } },
  room: {
    panel: [420, 240],
    labels: { led: [850, 110], motor: [1090, 470], buzzer: [610, 110], temp: [1080, 525], display: [910, 285], pir: [960, 40], touch: [990, 545] },
    chips: { touch: [950, 545] },
  },
  kitchen: {
    panel: [1420, 420],
    labels: { flame: [940, 440], gas: [1250, 470], buzzer: [1050, 330], motor: [1270, 240], pump: [670, 90], led: [335, 420] },
    chips: { flame: [900, 440], gas: [1210, 470] },
  },
  house: { panel: [250, 520], ground: 700, labels: { rain: [680, 590], servo: [610, 450] } },
  door: { panel: [460, 400], labels: { reed: [900, 320], keypad: [1010, 470], buzzer: [1110, 300], led: [530, 270], servo: [870, 620] } },
  museum: { panel: [1120, 420], labels: { tilt: [890, 470], buzzer: [850, 110], led: [690, 180] } },
  park: { panel: [560, 560], ground: 760, labels: { irsensor: [900, 570], servo: [910, 490] } },
  greenhouse: { panel: [160, 500], ground: 760, labels: { dht: [1250, 430], motor: [500, 460], buzzer: [1040, 300], display: [960, 450], led: [630, 300] } },
  track: { panel: [250, 580], ground: 880, labels: { accel: [650, 700], display: [1430, 590], buzzer: [1500, 420], led: [460, 560] } },
  factory: { panel: [900, 260], labels: { line: [720, 395], servo: [1210, 360], buzzer: [1500, 260], led: [390, 250] } },
  livingroom: {
    panel: [510, 220],
    labels: { irrecv: [1010, 440], motor: [320, 560], rgb: [1400, 380], led: [1400, 380], buzzer: [960, 560], display: [960, 545], sound: [1010, 520] },
    chips: { irrecv: [970, 440], sound: [970, 520] },
  },
  gate: { panel: [230, 500], ground: 720, labels: { rfid: [630, 560], servo: [1050, 470], display: [560, 355], buzzer: [520, 470] } },
  garden: { panel: [520, 420], ground: 700, labels: { servo: [920, 330] } },
  street: { panel: [930, 520], ground: 720, labels: { ldr: [880, 225], led: [900, 300] }, chips: { ldr: [840, 228] } },
  garage: { panel: [1050, 260], labels: { distance: [1250, 560], led: [1290, 470], buzzer: [1470, 540] } },
  night: { panel: [330, 520], ground: 720, labels: { pir: [910, 370], led: [850, 290], buzzer: [1110, 360] }, chips: { pir: [880, 370] } },
  sea: { panel: [660, 470], ground: 600, labels: { led: [570, 205] } },
}

const NAMES: Record<string, string> = {
  led: 'your LED',
  rgb: 'your RGB LED',
  buzzer: 'your buzzer',
  motor: 'your motor',
  servo: 'your servo',
  display: 'your screen',
  pump: 'your pump',
  temp: 'your temp sensor',
  soil: 'your soil sensor',
  ldr: 'your light sensor',
  distance: 'your distance sensor',
  pir: 'your motion sensor',
  sound: 'your sound sensor',
  touch: 'your touch sensor',
  flame: 'your flame sensor',
  rain: 'your rain sensor',
  reed: 'your magnet switch',
  tilt: 'your tilt sensor',
  irsensor: 'your IR sensor',
  line: 'your line sensor',
  gas: 'your gas sensor',
  joystick: 'your joystick',
  dht: 'your DHT11 sensor',
  accel: 'your step sensor',
  irrecv: 'your IR receiver',
  keypad: 'your keypad',
  rfid: 'your card reader',
}

type Vis = { x0: number; x1: number; y0: number }

// "← your switch": fades after a few seconds; slides left if there is no room on the right
function YourLabel({ x, y, text, vis }: { x: number; y: number; text: string; vis: Vis }) {
  const w = text.length * 13 + 40
  if (y < vis.y0 + 90) return null // its thing is cut off the top (or under the world's name bar)
  const left = Math.max(vis.x0 + 10, Math.min(x, vis.x1 - w - 10))
  return (
    <g pointerEvents="none" className="your-label">
      <rect x={left} y={y - 22} width={w} height="40" rx="20" fill="#4f46e5" stroke="white" strokeWidth="4" />
      <text x={left + w / 2} y={y + 6} fontSize="22" fontWeight="900" textAnchor="middle" fill="white">
        {text}
      </text>
    </g>
  )
}

// where a pointer is, in the world's 1600 × 900 picture
function worldPoint(e: ReactPointerEvent<SVGElement>) {
  const svg = e.currentTarget.ownerSVGElement!
  const pt = svg.createSVGPoint()
  pt.x = e.clientX
  pt.y = e.clientY
  return pt.matrixTransform(svg.getScreenCTM()!.inverse())
}

const GENTLE = 'transform 0.35s ease-out, fill 0.35s'

// a light switch: tap to flip (the rocker slides over)
function WallSwitch({ x, y, closed, onFlip }: { x: number; y: number; closed: boolean; onFlip: () => void }) {
  return (
    <g transform={`translate(${x} ${y}) scale(0.8)`} style={{ cursor: 'pointer' }} onPointerDown={(e) => { e.stopPropagation(); onFlip() }}>
      <title>Tap to flip the switch</title>
      <rect x="-36" y="-46" width="72" height="92" rx="12" fill="#f8fafc" stroke="#475569" strokeWidth="5" />
      <rect x="-18" y="-30" width="36" height="60" rx="8" fill="#e2e8f0" stroke="#64748b" strokeWidth="3" />
      <g style={{ transform: `translateY(${closed ? 25 : 0}px)`, transition: GENTLE }}>
        <rect x="-15" y="-27" width="30" height="29" rx="6" stroke="#334155" strokeWidth="3" style={{ fill: closed ? '#22c55e' : '#94a3b8', transition: GENTLE }} />
        <text x="0" y="-7" fontSize="13" fontWeight="900" textAnchor="middle" fill="white">{closed ? 'ON' : 'OFF'}</text>
      </g>
    </g>
  )
}

// a round push button: on only while you hold it (it sinks in)
function WallButton({ x, y, pressed, onPress }: { x: number; y: number; pressed: boolean; onPress: (down: boolean) => void }) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(0.8)`}
      style={{ cursor: 'pointer' }}
      onPointerDown={(e) => {
        e.stopPropagation()
        e.currentTarget.setPointerCapture(e.pointerId)
        onPress(true)
      }}
      onPointerUp={() => onPress(false)}
      onPointerCancel={() => onPress(false)}
    >
      <title>Hold to press the button</title>
      <rect x="-36" y="-40" width="72" height="80" rx="12" fill="#f8fafc" stroke="#475569" strokeWidth="5" />
      <circle cx="0" cy="0" r="24" fill="#cbd5e1" stroke="#475569" strokeWidth="4" />
      <circle
        cx="0"
        cy="0"
        r="18"
        stroke="#7f1d1d"
        strokeWidth="3"
        style={{ fill: pressed ? '#b91c1c' : '#ef4444', transform: pressed ? 'translateY(2px) scale(0.88)' : 'translateY(-2px)', transition: 'transform 0.12s, fill 0.12s' }}
      />
    </g>
  )
}

// a knob: drag round to turn (0 … 1, like the potentiometer)
function WallKnob({ x, y, knob, onTurn }: { x: number; y: number; knob: number; onTurn: (k: number) => void }) {
  const angle = -135 + knob * 270
  const turn = (e: ReactPointerEvent<SVGGElement>) => {
    const p = worldPoint(e)
    const a = (Math.atan2(p.x - x, -(p.y - y)) * 180) / Math.PI // 0 = straight up
    onTurn(clamp01((Math.max(-135, Math.min(135, a)) + 135) / 270))
  }
  return (
    <g
      transform={`translate(${x} ${y}) scale(0.8)`}
      style={{ cursor: 'grab' }}
      onPointerDown={(e) => {
        e.stopPropagation()
        e.currentTarget.setPointerCapture(e.pointerId)
        turn(e)
      }}
      onPointerMove={(e) => e.buttons && turn(e)}
    >
      <title>Drag round to turn the knob</title>
      <rect x="-36" y="-44" width="72" height="88" rx="12" fill="#f8fafc" stroke="#475569" strokeWidth="5" />
      <circle cx="0" cy="0" r="26" fill="#1e293b" stroke="#0f172a" strokeWidth="4" />
      <line x1="0" y1="0" x2="0" y2="-20" stroke="#fde047" strokeWidth="6" strokeLinecap="round" style={{ transform: `rotate(${angle}deg)`, transformOrigin: '0px 0px', transition: 'transform 0.2s ease-out' }} />
      <text x="0" y="40" fontSize="12" fontWeight="900" textAnchor="middle" fill="#475569">{Math.round(knob * 100)}%</text>
    </g>
  )
}

// a small blue sensor module, for sensors a world doesn't draw itself
function Chip({ x, y, on }: { x: number; y: number; on: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none">
      <rect x="-26" y="-18" width="52" height="36" rx="6" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="4" />
      <circle cx="-8" cy="0" r="9" fill="#111827" />
      <circle cx="14" cy="-6" r="4" style={{ fill: on ? '#ef4444' : '#7f1d1d', transition: 'fill 0.6s' }} />
    </g>
  )
}

export default function RealParts({ kind, live, onAct }: { kind: WorldKind; live: WorldLive; onAct: (a: WorldAction) => void }) {
  const here = useRef<SVGGElement>(null)
  const vis = useVisibleArea(here)
  const spot = SPOTS[kind]
  const has = (t: string) => live.types.includes(t)

  // the panel moves in (and down, below the world's name bar) to stay on screen
  const px = Math.min(Math.max(spot.panel[0], vis.x0 + 50), vis.x1 - 50)
  const top = Math.max(spot.panel[1], vis.y0 + 130)
  const controls = [
    ...live.switches.map((c) => ({ kind: 'switch' as const, ...c })),
    // (the house at night without a motion sensor: the first button lies under the door mat, see Worlds3)
    ...live.buttons.slice(EASY_START && kind === 'night' && !has('pir') ? 1 : 0).map((c) => ({ kind: 'button' as const, ...c })),
    ...live.pots.map((c) => ({ kind: 'pot' as const, ...c })),
  ].slice(0, 3)
  const last = top + (controls.length - 1) * 88
  const CONTROL_NAMES = { switch: 'your switch', button: 'your button', pot: 'your knob' }

  const labelled = Object.entries(spot.labels).filter(([t]) => has(t))
  // an LED and an RGB LED can share a spot: label only one
  const shown = labelled.filter(([t], i) => !(t === 'led' && labelled.some(([u], j) => u === 'rgb' && j !== i)))

  return (
    <Frame interactive>
      <g ref={here}>
        {/* sensor modules this world doesn't draw */}
        {Object.entries(spot.chips ?? {}).map(([t, p]) => has(t) && p && <Chip key={t} x={p[0]} y={p[1]} on={live.running} />)}

        {/* outdoors: a post holds the switches */}
        {controls.length > 0 && spot.ground && (
          <g pointerEvents="none">
            <rect x={px - 7} y={top} width="14" height={Math.max(0, spot.ground - top)} fill="#475569" />
            <rect x={px - 44} y={top - 50} width="88" height={last - top + 100} rx="14" fill="#64748b" stroke="#334155" strokeWidth="5" />
          </g>
        )}

        {controls.map((c, i) => {
          const y = top + i * 88
          return (
            <g key={c.id}>
              {c.kind === 'switch' && <WallSwitch x={px} y={y} closed={c.closed} onFlip={() => onAct({ part: c.id, patch: { closed: !c.closed } })} />}
              {c.kind === 'button' && <WallButton x={px} y={y} pressed={c.pressed} onPress={(down) => onAct({ part: c.id, patch: { pressed: down } })} />}
              {c.kind === 'pot' && <WallKnob x={px} y={y} knob={c.knob} onTurn={(knob) => onAct({ part: c.id, patch: { knob } })} />}
              <YourLabel x={px + 46} y={y} text={`← ${CONTROL_NAMES[c.kind]}`} vis={vis} />
            </g>
          )
        })}

        {shown.map(([t, p]) => p && <YourLabel key={t} x={p[0]} y={p[1]} text={`← ${t === 'led' && live.ledCount >= 2 ? 'your LEDs' : NAMES[t] ?? 'your part'}`} vis={vis} />)}
      </g>
    </Frame>
  )
}
