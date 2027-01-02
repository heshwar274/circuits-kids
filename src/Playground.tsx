import { canPlug, holeAt, joinedLegs, plugsOf, snapToHoles } from './breadboard'
import { COLS, ROWS, ROW_Y, colX, stripOf } from './breadboardShape'
import Breadboard from './components/Breadboard'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Battery from './components/Battery'
import LED from './components/LED'
import Resistor from './components/Resistor'
import Switch from './components/Switch'
import Potentiometer from './components/Potentiometer'
import LDR from './components/LDR'
import PushButton from './components/PushButton'
import Buzzer from './components/Buzzer'
import { useBuzzSound, useMuted } from './sound'
import { Board, Display, Electromagnet, Motor, Pump, Relay, RgbLed, RobotCar, OwnSensor, SensorModule, Servo, Transistor } from './components/MoreParts'
import CodePanel from './components/CodePanel'
import { CarArena, Phone } from './components/Gadgets'
import RealPhone from './components/RealPhone'
import { useRealPhone } from './phoneLink'
import { WorldBackdrop, WorldProps } from './components/Worlds'
import CodeHelp from './components/CodeHelp'
import type { HelpStep } from './components/CodeHelp'
import { isQuickTest } from './course/quick'
import { VoltAsks } from './components/VoltAsks'
import { blockQuestion, codeQuestion, lineQuestion } from './codeQuestion'
import type { Question } from './codeQuestion'
import { noteAnswer, noteHint, writeAs } from './howWritten'
import { useAuth } from './auth'
import { NewSensorPart } from './components/NewSensors'
import { Shade3dDefs } from './components/shade3d'
import { useBoardView } from './useBoardView'
import { usePhone, useTouchScreen, useShortScreen } from './useScreen'
import { libraryById } from './libraries'
import LabPanel from './components/LabPanel'
import LabPart, { LabModule } from './components/LabPart'
import UseFilm from './components/UseFilm'
import { filmSeen, keepFilmSeen, filmFor } from './uses'
import { labAmps } from './lab/types'
import { useLabClock } from './lab/useLab'
import { labPartType } from './lab/types'
import SensorControls from './components/SensorControls'
import { NEW_SENSORS, SENSOR_INFO, isNewSensor, lampLight } from './sensors'
import { SOLUTIONS } from './solutions'
import { describeProgram, missingBlocks } from './codeHelp'
import { MISSION_WORLDS, REAL_LIFE_WORLDS, WORLD_INFO, worldForParts, worldTip } from './worlds'
import type { WorldAction, WorldKind, WorldLive } from './worlds'
import { useRuntime, carDistance } from './runtime'
import { BOARDS, isBoard, pinLabel } from './board'
import type { BoardType } from './board'
import { programToCode, scanProgram } from './program'
import CodeEditor from './components/CodeEditor'
import { compile, usesPhone } from './arduino/lang'
import { allPinsHigh, computeFacts } from './facts'
import { GUIDES, guideStage } from './guides'
import { nextHelp } from './nextWire'
import HandPath from './components/HandPath'
import { wireColors } from './wireColors'
import { cleanWire } from './cleanWire'
import type { HelpAction } from './nextWire'
import Mascot from './components/Mascot'
import Lesson from './components/Lesson'
import { TryGuess, TrySeen, TryTask } from './components/MustTry'
import { isDone, keepTries, triesDone, turnLeds, watchTime } from './mustTry'
import { EXPLORE_TASKS, beginWith, exampleOf } from './exploreTasks'
import type { Look } from './exploreTasks'
import { ExploreBox, ExploreWhy } from './components/ExploreTasks'
import {
  useCircuit,
  TERMINALS,
  terminalPoint,
  partBox,
  PART_SIZES,
  LED_COLORS,
  RESISTOR_VALUES,
  BATTERY_VOLTS,
  formatOhms,
} from './store'
import { unchangedBuild } from './builds'
import { KINDS, outPart } from './mySensors'
import { addMySensor, loadSensors, useMySensors } from './sensorStore'
import FreeBuildBar from './components/MyBuilds'
import { PART_NAMES, SHELF_ALL } from './shelf'
import type { ShelfCat } from './shelf'
import type { Part, PartType, TerminalRef, LedColor, Wire } from './store'
import { EMPTY_SKETCH } from './store'
import { simulate, MAX_SAFE_CURRENT, ldrOhms } from './sim'
import type { Environment } from './sim'
import { CHAPTERS, PATH, isBookStep, nextLabel, trackOfStep } from './path'
import { isOpen, nextOpenStep, useAccess, useNextSteps } from './openSteps'
import { PARTS_ON } from './extras'
import { MORE_PARTS } from './moreSensors'
import { LAB, USES, PHONE, READY, canUse } from './access'
import { hasReadyCode, isBugHunt, putCodeBack } from './readyCode'
import { goalOf, goalState, goalWords, nextToGoal } from './goals'
import type { Mission, Status } from './missions'

// the tabs of the Free Build shelf
// on a touch screen a wire can have this many corners: one more tap on the empty board takes the wire away
const TOUCH_CORNERS = 3
const SHELF_CATS: { id: ShelfCat; name: string; emoji: string }[] = [
  { id: 'basics', name: 'Basics', emoji: '🔋' },
  { id: 'light', name: 'Light & sound', emoji: '💡' },
  { id: 'move', name: 'Movement', emoji: '🌀' },
  { id: 'control', name: 'Switching', emoji: '🧲' },
  { id: 'sensors', name: 'Sensors', emoji: '🌡️' },
  { id: 'boards', name: 'Boards', emoji: '🟦' },
]

// the real circuit symbol of an NPN transistor: base on the left, collector up, emitter down with its arrow
function TransistorIcon() {
  return (
    <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
      <circle cx="17" cy="16" r="13" fill="white" stroke="#1f2937" strokeWidth="2" />
      <line x1="2" y1="16" x2="12" y2="16" stroke="#1f2937" strokeWidth="2.2" />
      <line x1="12" y1="8" x2="12" y2="24" stroke="#1f2937" strokeWidth="3" />
      <line x1="12" y1="12" x2="22" y2="5" stroke="#1f2937" strokeWidth="2.2" />
      <line x1="22" y1="5" x2="22" y2="1" stroke="#1f2937" strokeWidth="2.2" />
      <line x1="12" y1="20" x2="22" y2="27" stroke="#1f2937" strokeWidth="2.2" />
      <line x1="22" y1="27" x2="22" y2="31" stroke="#1f2937" strokeWidth="2.2" />
      <polygon points="22,27 15.5,25.6 18.6,21.2" fill="#1f2937" />
    </svg>
  )
}


// A short "fingerprint" of what every LED and buzzer is doing, to tell whether a change makes a difference.
const ledOutcome = (parts: Part[], wires: Wire[], requireResistor: boolean, env: Environment) => {
  const r = simulate(parts, wires, requireResistor, env)
  return parts
    .filter((p) => p.type === 'led' || p.type === 'buzzer')
    .map((p) =>
      p.type === 'buzzer'
        ? r.sounding.has(p.id) ? 'Z' : '-'
        : r.burnt.has(p.id) ? 'B' : (r.lit.get(p.id) ?? 0).toFixed(1)
    )
    .join(',')
}
const anyLitWith = (parts: Part[], wires: Wire[], requireResistor: boolean, env: Environment) =>
  simulate(parts, wires, requireResistor, env).lit.size > 0

// which two terminals to measure across, to "measure" a part with the meter
const MEASURE_ENDS: Partial<Record<PartType, [TerminalRef['term'], TerminalRef['term']]>> = {
  battery: ['pos', 'neg'],
  led: ['anode', 'cathode'],
  resistor: ['a', 'b'],
  ldr: ['a', 'b'],
  switch: ['a', 'b'],
  button: ['a', 'b'],
  buzzer: ['pos', 'neg'],
  motor: ['a', 'b'],
  pump: ['a', 'b'],
  emagnet: ['a', 'b'],
  transistor: ['c', 'e'],
}

// size of the grab box (and selection outline) for each part
const SIZES = PART_SIZES

const LED_COLOR_LIST = Object.keys(LED_COLORS) as LedColor[]
// what the inspector says about each newer part
const PART_HELP: Partial<Record<PartType, { title: string; text: string }>> = {
  mysensor: { title: '🧪 Your own sensor', text: 'VCC to {power}, GND to GND, OUT to A0. Read its number with analogRead.' },
  ...Object.fromEntries(NEW_SENSORS.map((t) => [t, { title: `${SENSOR_INFO[t].emoji} ${SENSOR_INFO[t].name}`, text: SENSOR_INFO[t].help }])),
  motor: { title: '🌀 Motor', text: 'Turns electricity into spinning. It needs lots of current (more than a board pin can give), so use a battery, a transistor or a relay. Swap its wires to spin the other way.' },
  transistor: { title: 'Transistor (NPN)', text: 'A tiny current into B (through a resistor!) lets a big current flow from C to E. Put the motor or LED between + and C, and connect E to −.' },
  breadboard: { title: '🔳 Breadboard', text: 'Push the legs of your parts into the holes. The 5 holes above one number are joined inside, and so are the 5 below. The long lines are joined all the way. Tap a hole to see its group.' },
  arduino: { title: '🟦 Arduino Uno', text: 'A tiny computer. Pins with ~ can dim. 5V and GND give power to sensors. Pin 13 also has a little built-in light, L.' },
  esp32: { title: '⬛ ESP32', text: 'Like an Arduino, but with WiFi and Bluetooth. Its pins give 3.3 V, not 5 V. Use the 3V3 pin to power sensors. Analog pins: 32 to 35.' },
  temp: { title: '🌡️ Temperature sensor (TMP36)', text: 'VCC to {power}, GND to GND, OUT to an analog pin. The "temperature °C" value block turns its voltage into degrees. Change the room temperature in the corner.' },
  distance: { title: '📏 Ultrasonic distance sensor (HC-SR04)', text: 'VCC to {power}, GND to GND, TRIG and ECHO to two digital pins. It sends a squeak too high to hear and times the echo. Use the "distance cm" value block with the same pins. Move your hand with the slider in the corner.' },
  pir: { title: '🚶 Motion sensor (PIR)', text: 'VCC to {power}, GND to GND, OUT to a digital pin. OUT goes HIGH when someone moves. Use "Walk past" in the corner.' },
  sound: { title: '👂 Sound sensor', text: 'VCC to {power}, GND to GND, OUT to a pin. OUT goes HIGH on a loud sound. Press 👏 Clap in the corner.' },
  soil: { title: '🌱 Soil moisture sensor', text: 'VCC to {power}, GND to GND, OUT to an analog pin. Wet soil gives a big number, dry soil a small one.' },
  servo: { title: '🦾 Servo motor', text: 'A motor that turns to an exact angle (0° to 180°). VCC to {power}, GND to GND, SIG to a pin. Use the "turn servo" block.' },
  rgb: { title: '🌈 RGB LED', text: 'Three LEDs in one: red, green and blue. The long leg (−) goes to GND. Each colour leg needs its own resistor and pin. Mix them to make any colour!' },
  display: { title: '📺 Screen (16×2 LCD)', text: 'VCC to {power}, GND to GND. SDA and SCL must go to the board’s SDA and SCL pins (Uno: A4 and A5, ESP32: 21 and 22).' },
  relay: { title: '🧲 Relay', text: 'A switch worked by a tiny magnet. VCC to {power}, GND to GND, IN to a pin. When IN is HIGH, COM and NO join up, and a separate battery can run a pump or motor.' },
  pump: { title: '💧 Water pump', text: 'A motor that pushes water. It needs lots of current: run it from a battery through a relay.' },
  emagnet: { title: '🧲 Electromagnet', text: 'A coil of wire around an iron nail. It is a magnet only while current flows. It needs lots of current: use a battery with a button or a relay, never a board pin.' },
  car: { title: '🚗 Robot car kit', text: 'Has its own batteries for the wheels. VCC to {power}, GND to GND. LEFT and RIGHT set each wheel’s speed (use dimming pins). TRIG and ECHO are its front distance sensor: read it with "distance cm".' },
}

// parts that need power from VCC and GND to work
const SENSOR_PARTS: PartType[] = ['temp', 'distance', 'pir', 'sound', 'soil']
const MODULE_PARTS: PartType[] = ['mysensor', 'temp', 'distance', 'pir', 'sound', 'soil', 'servo', 'display', 'relay', 'car', 'labmod', 'labmod2', 'labmod3', ...NEW_SENSORS]
const SNAP_DISTANCE = 24
const isLabPart = (t: PartType) => t === 'lab' || t === 'labcell' || t === 'labmod' || t === 'labmod2' || t === 'labmod3'

// a wire laid along the points the kid tapped: straight lines with softly rounded corners
type Pt = { x: number; y: number }
const CORNER = 12
const wirePath = (pts: Pt[]) => {
  let d = `M ${pts[0].x} ${pts[0].y}`
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]]
    const l1 = Math.hypot(b.x - a.x, b.y - a.y)
    const l2 = Math.hypot(c.x - b.x, c.y - b.y)
    const r = Math.min(CORNER, l1 / 2, l2 / 2)
    if (r < 0.5) {
      d += ` L ${b.x} ${b.y}`
      continue
    }
    const p1 = { x: b.x + ((a.x - b.x) / l1) * r, y: b.y + ((a.y - b.y) / l1) * r }
    const p2 = { x: b.x + ((c.x - b.x) / l2) * r, y: b.y + ((c.y - b.y) / l2) * r }
    d += ` L ${p1.x} ${p1.y} Q ${b.x} ${b.y} ${p2.x} ${p2.y}`
  }
  const last = pts[pts.length - 1]
  return d + ` L ${last.x} ${last.y}`
}

const key = (r: TerminalRef) => `${r.partId}:${r.term}`
const CODE_MIN = 440 // the code area can grow wider than this, never narrower

const formatMilliamps = (amps: number) =>
  amps === Infinity ? 'huge! (no resistor)' : `${(amps * 1000).toFixed(1)} mA`

// a small round choice button used in the inspector
const chipClass = (active: boolean) =>
  `rounded-full border-2 px-3 py-1 text-sm font-extrabold transition ${
    active
      ? 'border-sky-500 bg-sky-100 text-sky-700'
      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
  }`

// the name of a dot, shown while a wire is laid to it ('' = it has no special side)
const DOT_NAMES: Record<string, string> = { pos: '+', neg: '−', anode: '+ long leg', cathode: '− short leg', vcc: 'VCC (+)', gnd: 'GND (−)', GND: 'GND (−)', GND2: 'GND (−)', '5V': '5V (+)', '3V3': '3.3V (+)' }
function dotName(type: PartType, term: string) {
  if (type === 'breadboard') return term[0] === 'p' ? '+ line' : term[0] === 'm' ? '− line' : term
  if (DOT_NAMES[term]) return DOT_NAMES[term]
  if (!isBoard(type)) return ''
  const label = pinLabel(type, term)
  return /^[~\d]/.test(label) ? `pin ${label}` : label
}

// ---------- keeping parts out from under the floating boxes ----------
type Rect = { x: number; y: number; w: number; h: number }

const overlapArea = (a: Rect, b: Rect) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
  Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))

const grow = (r: Rect, by: number): Rect => ({ x: r.x - by, y: r.y - by, w: r.w + by * 2, h: r.h + by * 2 })

// the free spot closest to `near`, or to the middle of the board (not under a box, not on another part)
function freeSpot(size: { w: number; h: number }, W: number, H: number, zones: Rect[], others: Rect[], near?: { x: number; y: number }) {
  const cx = near?.x ?? W / 2 - size.w / 2
  const cy = near?.y ?? H / 2 - size.h / 2
  for (const avoidParts of [true, false]) {
    let best: { x: number; y: number } | null = null
    let bestD = Infinity
    for (let y = 10; y + size.h <= H - 10; y += 20) {
      for (let x = 10; x + size.w <= W - 10; x += 20) {
        const r = { x, y, w: size.w, h: size.h }
        if (zones.some((z) => overlapArea(r, z) > 0)) continue
        if (avoidParts && others.some((o) => overlapArea(grow(r, 14), o) > 0)) continue
        const d = (x - cx) ** 2 + (y - cy) ** 2
        if (d < bestD) {
          bestD = d
          best = { x, y }
        }
      }
    }
    if (best) return best
  }
  return { x: Math.max(10, cx), y: Math.max(10, cy) }
}

// slide a part smoothly to a new spot (its wires follow along)
const gliding = new Set<number>()
function glide(id: number, x0: number, y0: number, x1: number, y1: number) {
  gliding.add(id)
  const keepMark = unchangedBuild() // (the game moves this part, not the student: no unsaved change)
  const start = performance.now()
  const frame = (t: number) => {
    const k = Math.min(1, (t - start) / 450)
    const e = 1 - (1 - k) ** 3
    useCircuit.getState().movePart(id, x0 + (x1 - x0) * e, y0 + (y1 - y0) * e)
    if (k < 1) requestAnimationFrame(frame)
    else {
      gliding.delete(id)
      if (keepMark && !gliding.size) keepMark()
    }
  }
  requestAnimationFrame(frame)
}

// turn a part a quarter turn clockwise, smoothly (its wires follow the terminals)
const spinning = new Set<number>()
function spin(id: number, onDone?: () => void) {
  const part = useCircuit.getState().parts.find((p) => p.id === id)
  if (!part || spinning.has(id)) return
  spinning.add(id)
  const from = part.rotation ?? 0
  const start = performance.now()
  const frame = (t: number) => {
    const k = Math.min(1, (t - start) / 220)
    const e = 1 - (1 - k) ** 3
    useCircuit.getState().updatePart(id, { rotation: k < 1 ? from + 90 * e : (from + 90) % 360 })
    if (k < 1) requestAnimationFrame(frame)
    else {
      spinning.delete(id)
      onDone?.()
    }
  }
  requestAnimationFrame(frame)
}

// little twinkling stars around a glowing LED
function Sparkles({ x, y }: { x: number; y: number }) {
  const spots = [
    [-36, -30],
    [38, -22],
    [-32, 32],
    [36, 36],
  ]
  return (
    <g pointerEvents="none">
      {spots.map(([dx, dy], i) => (
        <text key={i} x={x + dx} y={y + dy} fontSize="15" textAnchor="middle" fill="#fde047">
          ✦
          <animate attributeName="opacity" values="0;1;0" dur="1.6s" begin={`${i * 0.4}s`} repeatCount="indefinite" />
        </text>
      ))}
    </g>
  )
}

// a labelled slider box for the tools corner
function RoomSlider(props: {
  label: string
  min: number
  max: number
  step: number
  value: number
  onChange: (v: number) => void
  accent: string
  border: string
}) {
  return (
    <div className={`rounded-2xl border-4 p-3 shadow-lg ${props.border}`}>
      <p className="text-sm font-extrabold text-slate-700">{props.label}</p>
      <input
        type="range"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
        className={`mt-1 w-full cursor-pointer ${props.accent}`}
      />
    </div>
  )
}

// a round icon button for the top bar
const roundButton =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-lg shadow hover:bg-slate-100'

// the ➕ ➖ 🔍 buttons on the board
const zoomButton =
  'flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-white/90 text-lg shadow-md hover:bg-white active:scale-95'

// the small ones beside the parts (computers)
const smallZoom =
  'flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-white/90 text-sm shadow hover:bg-white active:scale-95'

// the red ✕ in the right corner of a box on the board
function CloseX({ onClick, label, className }: { onClick: () => void; label: string; className: string }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white close-x bg-rose-600 text-sm font-extrabold leading-none text-white shadow hover:bg-rose-500 active:scale-95 ${className}`}
    >
      ✕
    </button>
  )
}

// 🧪 a teacher shows this mission to the class (MissionDemo.tsx)
type DemoProps = { title?: string; finished: boolean; exitLabel: string; onExit: () => void }

export default function Playground({ demo }: { demo?: DemoProps }) {
  const parts = useCircuit((s) => s.parts)
  const wires = useCircuit((s) => s.wires)
  const historyCount = useCircuit((s) => s.history.length)
  const running = useCircuit((s) => s.running)
  const step = useCircuit((s) => s.step)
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
  const latched = useCircuit((s) => s.missionLatched)
  const tested = useCircuit((s) => s.tested)
  const latchMission = useCircuit((s) => s.latchMission)
  const popup = useCircuit((s) => s.completePopup)
  const setPopup = useCircuit((s) => s.setCompletePopup)
  const startStep = useCircuit((s) => s.startStep)
  const leaveMission = useCircuit((s) => s.exitToMenu)
  const exitToMenu = demo ? demo.onExit : leaveMission
  const sun = useCircuit((s) => s.light)
  const setLight = useCircuit((s) => s.setLight)
  const meterOn = useCircuit((s) => s.meterOn)
  const toggleMeter = useCircuit((s) => s.toggleMeter)
  const probes = useCircuit((s) => s.probes)
  const addProbe = useCircuit((s) => s.addProbe)
  const flags = useCircuit((s) => s.flags)
  const addFlags = useCircuit((s) => s.addFlags)
  const buildName = useCircuit((s) => s.build?.name) // 🎨 the saved Free Build on the board

  const svgRef = useRef<SVGSVGElement>(null)
  // remembers which part is being dragged and where we grabbed it
  // turn: grabbed a potentiometer by its knob, so dragging turns it instead of moving the part
  const drag = useRef<{ id: number; dx: number; dy: number; sx: number; sy: number; moved: boolean; riders: number[]; turn?: { cx: number; cy: number; rot: number } } | null>(null)
  // a wire the kid is currently dragging out of a terminal
  // drag: the finger is still down (let go away from a dot = a corner, then keep tapping)
  const [pending, setPending] = useState<{ from: TerminalRef; x: number; y: number; bends: Pt[]; drag: boolean; sx: number; sy: number } | null>(null)
  const [wireDropped, setWireDropped] = useState(false) // a wire was just taken away after too many taps: Volt says so for a moment
  useEffect(() => {
    if (!wireDropped) return
    const t = setTimeout(() => setWireDropped(false), 5000)
    return () => clearTimeout(t)
  }, [wireDropped])

  // ---------- which mission are we on? (-1 = free build) ----------
  const item = PATH[step]
  const current: Mission | undefined = item?.kind === 'mission' ? item.mission : undefined
  const sandbox = !current
  const words = current?.words ?? {} // what the sensors' controls are called in this mission
  const requireResistor = current ? current.requireResistor : true
  const [shelfCat, setShelfCat] = useState<ShelfCat>('basics')
  const ownSensors = useMySensors((s) => s.list)
  const filmsOpen = canUse(useAccess(), USES)
  const labOpen = canUse(useAccess(), LAB) // 🔑 only where the owner ticked it
  useEffect(() => {
    if (sandbox && labOpen) void loadSensors()
  }, [sandbox, labOpen])
  const partName = (t: PartType) => (isLabPart(t) ? current?.lab?.part.name ?? PART_NAMES[t] : PART_NAMES[t])
  const shelfAll = [
    ...SHELF_ALL.filter((s) => (current ? current.parts.includes(s.type) : PARTS_ON || !(MORE_PARTS as readonly string[]).includes(s.type)) || (!!current && (s.type === 'breadboard' && current.parts.some(isBoard) && current.parts.some(canPlug)))), // (a breadboard may be used with every board)
    // 🔬 the experiment part stands on the shelf of its own mission only
    ...(current?.lab && !current.lab.noPart ? [{ type: labPartType(current.lab), name: current.lab.part.name, emoji: current.lab.part.emoji, color: 'bg-sky-300 hover:bg-sky-200', cat: 'basics' as ShelfCat }] : []),
  ]
  // Free Build has every part, so it shows one category at a time
  const shelf = current ? shelfAll : shelfAll.filter((s) => s.cat === shelfCat)
  const open = useNextSteps() // the missions and lessons this student's teacher opened
  const goalId = useCircuit((s) => s.goal)
  const goalStep = nextToGoal(goalId, open, step, completed) // 🎯 on the way to what the kid wants to build
  const nextStepIndex = goalStep ?? PATH.findIndex((p, i) => isOpen(open, p.id) && !completed.includes(p.id) && trackOfStep(i) === trackOfStep(step))
  const followingStep = goalStep ?? nextOpenStep(open, step)
  const goal = goalStep === undefined || demo ? undefined : goalOf(goalId)
  const toGoal = goal && goalState(goal, completed).missionsLeft

  // ---------- ☑️ many parts at once: drag a box on the empty board, or Shift/Ctrl-click parts ----------
  const [picked, setPicked] = useState<number[]>([])
  const [box, setBox] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(null)

  // ---------- 🔍 zoom and move around the board (pinch, mouse wheel, ➕ ➖ 🔍, ✋ move mode) ----------
  const [moveMode, setMoveMode] = useState(false)
  const boardView = useBoardView(
    svgRef,
    () => {
      // a second finger came down: whatever the first finger was doing stops
      drag.current = null
      setBox(null)
      setPending((p) => (p?.drag ? null : p))
    },
    moveMode,
  )
  // 👆 touch screens: the first time, a tip says how to move around the board
  const [moveTip, setMoveTip] = useState(() => {
    try {
      return window.matchMedia('(pointer: coarse)').matches && !localStorage.getItem('move-tip-seen')
    } catch {
      return false
    }
  })
  const closeMoveTip = () => {
    setMoveTip(false)
    try {
      localStorage.setItem('move-tip-seen', '1')
    } catch {
      // private browsing: the tip just shows again next time
    }
  }
  const { view, viewRef, fit } = boardView
  const voltRef = useRef<HTMLDivElement>(null)
  // 🔳 phones: no room beside a breadboard. So nothing moves away, but after adding or plugging in a part
  // the whole circuit is shown above Volt's box (not at other moments: the player may have zoomed in).
  const fitHoles = useCallback((now: boolean) => {
    const all = useCircuit.getState().parts
    const svg = svgRef.current
    if (!svg || !all.some((p) => p.type === 'breadboard')) return false
    if (now) {
      const r = svg.getBoundingClientRect()
      const free = (voltRef.current?.getBoundingClientRect().top ?? r.bottom) - r.top
      fit(all.map(partBox), 12, { width: r.width - 48, height: Math.max(free, r.height * 0.5) })
    }
    return true
  }, [fit])
  const tf = `translate(${view.x} ${view.y}) scale(${view.s})` // board units → screen

  // ---------- 📱 phones: upright (narrow) or sideways (short) ----------
  const phone = usePhone()
  const touch = useTouchScreen()
  // a finger needs dots of the same size on the glass, also when the board is zoomed out
  const dotSize = touch ? Math.min(26, Math.max(10, 16 / view.s)) : 10
  const short = useShortScreen()
  const compact = phone || short
  const [menuOpen, setMenuOpen] = useState(false) // ⚙️ sound / theme / full screen, on phones
  const [toolsOpen, setToolsOpen] = useState(false) // 🧰 the tools corner, folded away on upright phones
  const [codeTall, setCodeTall] = useState(false) // the code sheet: half the screen, or nearly all of it
  const deletePicked = useCallback(() => {
    const gone = new Set(picked)
    useCircuit.setState((st) => {
      const wiresLeft = st.wires.filter((w) => !gone.has(w.from.partId) && !gone.has(w.to.partId))
      const keptWires = new Set(wiresLeft.map((w) => w.id))
      return {
        parts: st.parts.filter((p) => !gone.has(p.id)),
        wires: wiresLeft,
        history: st.history.filter((h) => (h.kind === 'part' ? !gone.has(h.id) : keptWires.has(h.id))),
        selected: null,
      }
    })
    setPicked([])
  }, [picked])

  // ---------- Delete key removes the selected part or wire ----------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (showLesson) return
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        if (picked.length) deletePicked()
        else removeSelected()
      }
      if (e.key === 'Escape') {
        select(null)
        setPicked([])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showLesson, removeSelected, select, picked, deletePicked])

  // ---------- run the simulator (Ohm's law lives in sim.ts) ----------
  const room = useCircuit((s) => s.room)
  const light = current?.lamp ? lampLight(room.distance) : sun // how bright it is at the light sensor
  const setRoom = useCircuit((s) => s.setRoom)
  const program = useCircuit((s) => s.program)
  const setProgram = useCircuit((s) => s.setProgram)
  const code = useCircuit((s) => s.code)
  const setCode = useCircuit((s) => s.setCode)
  const lang = useCircuit((s) => s.lang)
  const setLang = useCircuit((s) => s.setLang)
  // 🔬 the experiment of this mission
  const lab = current?.lab
  const labState = useCircuit((s) => s.lab)
  const setLab = useCircuit((s) => s.setLab)
  const labWire = lab?.wire(labState)
  const runtime = useRuntime({ running, program, code, lang, requireResistor, env: { light, room, lab: labWire }, heater: !!current?.heater })
  // the code in the editor, checked as it is typed (for mission steps)
  const libraries = useCircuit((s) => s.libraries)
  const typed = useMemo(() => (lang === 'code' ? { src: code, result: compile(code, libraries) } : null), [lang, code, libraries])
  const env: Environment = { light, room, lab: labWire, carDistance: carDistance(runtime.car) }
  const sim = simulate(parts, wires, requireResistor, env, runtime.drive)
  const labPart = lab && parts.find((p) => isLabPart(p.type))
  const labVolts = (term: string) => (labPart ? sim.voltageAt({ partId: labPart.id, term }) : null)
  const labPower = {
    on: running && sim.lit.size + sim.sounding.size + sim.motors.size > 0,
    amps: running && lab && !lab.module && labWire && labPart ? labAmps(labWire, labVolts(lab.cell ? 'pos' : 'a'), labVolts(lab.cell ? 'neg' : 'b')) : 0,
    sent: runtime.out.sent,
    wakes: runtime.out.wakes,
    slept: runtime.out.slept,
  }
  useLabClock(lab, running, labPower)
  const boardPart = parts.find((p) => isBoard(p.type))
  const boardType = boardPart?.type as BoardType | undefined
  const phoneLink = current?.phone ?? 'wifi'
  // what the program needs: from the blocks, or from the typed code (the phone's controls appear as they are typed)
  const blockInfo = scanProgram(program)
  const phoneUse = typed?.result.ok ? typed.result.info.phone : null
  const typedPhone = { usesPhone: !!phoneUse && usesPhone(phoneUse), phoneSwitches: phoneUse?.switches ?? [], phoneHolds: phoneUse?.holds ?? [], phoneSliders: phoneUse?.sliders ?? [], phoneShows: phoneUse?.shows ?? [] }
  const programInfo = lang === 'blocks' ? blockInfo : { ...blockInfo, ...typedPhone, usesLcd: !!runtime.view.info?.usesLcd, count: runtime.view.info?.statements ?? 0 }
  // 📱 the same phone, on a real phone
  const hasPhone = boardType === 'esp32' && programInfo.usesPhone
  const qrHere = compact && (!!current?.phone || hasPhone) // the round 📱 QR button on the board of a phone
  const qrTablet = canUse(useAccess(), PHONE) && touch && !compact && !!current?.phone // a tablet: the QR button beside the board, also from the start
  useRealPhone(
    {
      running: running && hasPhone,
      switches: hasPhone ? programInfo.phoneSwitches : [],
      holds: hasPhone ? programInfo.phoneHolds : [],
      sliders: hasPhone ? programInfo.phoneSliders : [],
      shows: runtime.out.phone,
      notes: runtime.out.notes,
      inputs: runtime.phone,
    },
    runtime.setPhoneInput,
  )
  // which board pin (if any) a terminal is wired to
  const pinAt = (ref: TerminalRef) => {
    if (!boardPart) return undefined
    const node = sim.nodeOf(ref)
    return TERMINALS[boardPart.type].find((t) => sim.nodeOf({ partId: boardPart.id, term: t.name }) === node)?.name
  }
  // what a servo shows: the angle its SIG pin was told (if powered)
  const servoAngles = new Map<number, number>()
  parts.forEach((p) => {
    if (p.type !== 'servo' || !sim.powered.has(p.id)) return
    const pin = pinAt({ partId: p.id, term: 'sig' })
    servoAngles.set(p.id, pin ? runtime.out.servos.get(pin) ?? 90 : 90)
  })
  // a screen shows text when powered and its SDA/SCL go to the board's SDA/SCL pins
  const displayStatus = (p: Part): 'off' | 'nodata' | 'on' => {
    if (!running || !sim.powered.has(p.id)) return 'off'
    if (!boardType) return 'nodata'
    const ok = pinAt({ partId: p.id, term: 'sda' }) === BOARDS[boardType].sda && pinAt({ partId: p.id, term: 'scl' }) === BOARDS[boardType].scl
    return ok ? 'on' : 'nodata'
  }
  const displayOn = parts.some((p) => p.type === 'display' && displayStatus(p) === 'on' && runtime.out.lcd.some((l) => l.trim()))
  // what a sensor module "feels" right now, shown on it while powered
  const sensorReading = (type: PartType) =>
    ({
      temp: `${Math.round(room.temp)} °C`,
      distance: `${Math.round(room.distance)} cm`,
      pir: room.motion ? 'someone!' : 'nobody',
      sound: room.sound >= 0.5 ? 'LOUD!' : 'quiet',
      soil: `${Math.round(room.moisture * 100)}% wet`,
    })[type as string]
  // 0 … 1: how strongly a sensor senses right now (drives its animation)
  const sensorLevel = (type: PartType) =>
    ({
      temp: Math.max(0, Math.min(1, room.temp / 45)),
      distance: 1 - Math.min(200, room.distance) / 200,
      pir: room.motion ? 1 : 0,
      sound: room.sound,
      soil: room.moisture,
    })[type as string] ?? 0
  // the robot car's wheel speeds, from its LEFT/RIGHT voltages
  const carWheel = (id: number, term: 'left' | 'right') => {
    const v = (t: string) => sim.voltageAt({ partId: id, term: t }) ?? 0
    const supply = Math.max(0.1, v('vcc') - v('gnd'))
    return Math.max(0, Math.min(1, (v(term) - v('gnd')) / supply))
  }
  const pinHigh = (pin: string) => {
    const d = runtime.drive.get(pin)
    return running && d?.mode === 'out' ? d.duty : 0
  }
  const brightnessOf = (id: number) => (running ? sim.lit.get(id) ?? 0 : 0)
  const isBurnt = (id: number) => running && sim.burnt.has(id)
  const anyLit = running && sim.lit.size > 0
  const anyBurnt = running && sim.burnt.size > 0
  const anyDim = running && sim.dim.size > 0
  const maxBrightness = running ? Math.max(0, ...sim.lit.values()) : 0
  const loudnessOf = (id: number) => (running ? sim.sounding.get(id) ?? 0 : 0)
  const anySounding = running && sim.sounding.size > 0
  const anyQuiet = running && sim.quiet.size > 0
  const flowing = anyLit || anySounding || (running && (sim.motors.size > 0 || sim.rgb.size > 0)) // electricity is visibly doing something
  const [muted, toggleMute] = useMuted()

  const leds = parts.filter((p) => p.type === 'led')
  const switches = parts.filter((p) => p.type === 'switch')
  const pots = parts.filter((p) => p.type === 'pot')
  const hasLdr = parts.some((p) => p.type === 'ldr')
  const buttons = parts.filter((p) => p.type === 'button')
  const hasBuzzer = parts.some((p) => p.type === 'buzzer')
  const allButtons = (pressed: boolean) => parts.map((p) => (p.type === 'button' ? { ...p, pressed } : p))
  // with every button held down, would a buzzer be in a complete loop? (the doorbell is wired)
  const bellReady = hasBuzzer && buttons.length > 0 && simulate(allButtons(true), wires, requireResistor, env).sounding.size > 0
  // a buzzer sounds now, and letting go of the buttons would stop it
  const buttonRings =
    anySounding && buttons.some((b) => b.pressed) && simulate(allButtons(false), wires, requireResistor, env).sounding.size === 0

  // "what if" checks: flip a switch, turn a knob or change the light, and see if the LEDs change
  const nowOutcome = running ? ledOutcome(parts, wires, requireResistor, env) : ''
  const withPart = (id: number, change: Partial<Part>) => parts.map((p) => (p.id === id ? { ...p, ...change } : p))
  const switchControls =
    running &&
    switches.some((sw) => ledOutcome(withPart(sw.id, { closed: !sw.closed }), wires, requireResistor, env) !== nowOutcome)
  let andLock = false
  let orLock = false
  if (running && switches.length >= 2) {
    const [a, b] = switches
    const litIf = (ca: boolean, cb: boolean) =>
      anyLitWith(
        parts.map((p) => (p.id === a.id ? { ...p, closed: ca } : p.id === b.id ? { ...p, closed: cb } : p)),
        wires,
        requireResistor,
        env
      )
    const [tt, tf, ft, ff] = [litIf(true, true), litIf(true, false), litIf(false, true), litIf(false, false)]
    andLock = tt && !tf && !ft && !ff
    orLock = tt && tf && ft && !ff
  }
  const potControls =
    running &&
    pots.some(
      (pot) =>
        ledOutcome(withPart(pot.id, { knob: 0.02 }), wires, requireResistor, env) !==
        ledOutcome(withPart(pot.id, { knob: 0.98 }), wires, requireResistor, env)
    )
  const potSafe =
    pots.length > 0 &&
    [0, 1].every(
      (k) =>
        simulate(
          parts.map((p) => (p.type === 'pot' ? { ...p, knob: k } : p)),
          wires,
          requireResistor,
          env
        ).burnt.size === 0
    )
  const ldrControls =
    running &&
    hasLdr &&
    ledOutcome(parts, wires, requireResistor, { light: 1 }) !== ledOutcome(parts, wires, requireResistor, { light: 0.05 })
  const litColorSet = new Set(leds.filter((p) => brightnessOf(p.id) > 0).map((p) => p.color ?? 'red'))
  const allColorSet = new Set(leds.map((p) => p.color ?? 'red'))

  // ---------- the meter ----------
  const reading =
    running && probes.length === 2
      ? (() => {
          const v1 = sim.voltageAt(probes[0])
          const v2 = sim.voltageAt(probes[1])
          return v1 === null || v2 === null ? null : v1 - v2
        })()
      : null
  // which part (if any) the two probes are measuring across
  const measuredPart =
    probes.length === 2
      ? parts.find((p) => {
          const ends = MEASURE_ENDS[p.type]
          if (!ends) return false
          const want = ends.map((t) => sim.nodeOf({ partId: p.id, term: t }))
          const got = probes.map((r) => sim.nodeOf(r))
          return want[0] !== want[1] && got.includes(want[0]) && got.includes(want[1])
        })
      : undefined

  // ---------- things done during this mission (remembered in the store) ----------
  const maxNow = running ? Math.max(0, ...sim.lit.values()) : 0
  const newFlags: string[] = []
  if (current) {
    if (switchControls && anyLit) newFlags.push('switchOn')
    if (switchControls && !anyLit && flags.includes('switchOn')) newFlags.push('switchOff')
    if (andLock && anyLit) newFlags.push('and')
    if (orLock && anyLit) newFlags.push('or')
    if (potControls && anyLit && maxNow <= 0.5) newFlags.push('potDim')
    if (potControls && anyLit && maxNow > 0.8 && flags.includes('potDim')) newFlags.push('potBright')
    if (ldrControls && anyLit && light >= 0.7) newFlags.push('ldrBright')
    if (ldrControls && light <= 0.35 && (!anyLit || maxNow <= 0.5) && flags.includes('ldrBright')) newFlags.push('ldrDark')
    if (allColorSet.size >= 3) newFlags.push('threeColours')
    if (buttonRings) newFlags.push('rang')
    if (reading !== null && lab?.meter) {
      // 🕵️ both probes where this experiment is measured
      const want = lab.meter.map((leg) => {
        const [type, term] = leg.split('.')
        const p = parts.find((x) => x.type === type)
        const node = (t: string) => p && sim.nodeOf({ partId: p.id, term: t })
        // (the experiment part may be wired either way round: measure at the leg that is not joined to the battery's +)
        const plus = parts.find((x) => x.type === 'battery')
        return type === 'lab' && plus && node(term) === sim.nodeOf({ partId: plus.id, term: 'pos' }) ? node(term === 'a' ? 'b' : 'a') : node(term)
      })
      const got = probes.map((r) => sim.nodeOf(r))
      if (want[0] !== want[1] && want.every((n) => n && got.includes(n))) newFlags.push('metered')
    }
    if (reading !== null && measuredPart) newFlags.push(`meas:${measuredPart.type}`)
  }
  const facts = computeFacts({
    parts,
    wires,
    sim,
    running,
    requireResistor,
    env,
    room,
    light,
    program,
    lang,
    code: runtime.view,
    typed,
    out: runtime.out,
    car: runtime.car,
    phone: runtime.phone,
    servoAngles,
    displayOn,
  })

  // ---------- 🔌 every part really in use ----------
  // A mission's parts must all be wired into the circuit, and a button or switch must really
  // control something. Otherwise a step could pass with a part just lying on the board
  // (e.g. the motor spinning while a loose, unwired button is pressed).
  const plugs = plugsOf(parts) // 🔳 the legs in the breadboard
  const strips = (id: number) => new Set(plugs.filter((x) => x.leg.partId === id).map((x) => stripOf(x.hole.term)))
  const wiringProblem = ((): { text: string; parts: number[] } | null => {
    if (!current) return null
    const ends = joinedLegs(parts, wires)
    // the first breadboard mission: pushing a part in comes before joining it
    const practice = current.id === 'first-breadboard'
    const LEG_WORDS: Record<string, string> = { pos: '+', neg: '−', anode: 'long (+)', cathode: 'short (−)', a: 'left', b: 'right', w: 'middle', e: 'E', base: 'B', c: 'C' }
    const CHECKED: PartType[] = ['battery', 'led', 'resistor', 'switch', 'button', 'buzzer', 'motor', 'pump', 'emagnet', 'ldr', 'transistor', 'pot', 'lab', 'labcell']
    for (const p of parts) {
      if (!CHECKED.includes(p.type) || !current.parts.includes(p.type)) continue
      const name = partName(p.type)
      const legs = TERMINALS[p.type].map((t) => t.name)
      const wired = legs.filter((t) => ends.has(key({ partId: p.id, term: t })))
      const need = p.type === 'pot' ? 2 : legs.length // a knob may use just two of its legs
      if (wired.length < need && !practice) {
        const open = legs.filter((t) => !wired.includes(t)).map((t) => LEG_WORDS[t] ?? t)
        return {
          parts: [p.id],
          text: wired.length
            ? `Your ${name} is not fully connected: its ${open.join(' and ')} leg${open.length > 1 ? 's have' : ' has'} no wire. Every part must be part of the path, or the circuit is not finished!`
            : `Your ${name} is on the board but not connected to anything. Wire it into the circuit (or delete it if you don't need it).`,
        }
      }
      if (wired.length >= need && new Set(wired.map((t) => sim.nodeOf({ partId: p.id, term: t }))).size < 2)
        return { parts: [p.id], text: plugs.some((x) => x.leg.partId === p.id) && strips(p.id).size < legs.length ? `Both legs of your ${name} are in the same group of 5 holes. The metal strip joins them, so electricity skips the ${name}. Pull it out and give each leg its own number.` : `All the legs of your ${name} are joined to the same spot, so electricity just skips past it. Move one wire so the current has to go THROUGH the ${name}.` }
    }
    // a button or switch must change something when you use it (with a board, the code decides instead)
    if (boardPart) return null
    const outputs = (r: ReturnType<typeof simulate>) => [...r.lit.keys(), ...r.sounding.keys(), ...r.motors.keys(), ...r.relaysOn, ...r.transistorsOn].sort().join(',')
    const tryWith = (patch: (p: Part) => Part) => outputs(simulate(parts.map(patch), wires, requireResistor, { ...env, lab: undefined }, runtime.drive))
    for (const [type, field] of [['button', 'pressed'], ['switch', 'closed']] as const) {
      const mine = parts.filter((p) => p.type === type)
      if (!mine.length || !current.parts.includes(type)) continue
      const off = tryWith((p) => (p.type === type ? { ...p, [field]: false } : p))
      const on = tryWith((p) => (p.type === type ? { ...p, [field]: true } : p))
      if (off === on)
        return {
          parts: mine.map((p) => p.id),
          text: `Your ${partName(type)} is wired, but ${type === 'button' ? 'pressing' : 'flipping'} it changes nothing. Put it IN the path the electricity must take, so it can stop and start the current.`,
        }
    }
    return null
  })()

  const status: Status = {
    hasBattery: parts.some((p) => p.type === 'battery'),
    hasLed: leds.length > 0,
    hasResistor: parts.some((p) => p.type === 'resistor'),
    wired: sim.wired,
    lit: anyLit,
    softGlow: anyLit && maxBrightness <= 0.5,
    resistorCount: parts.filter((p) => p.type === 'resistor').length,
    totalOhms: sim.info?.ohms ?? 0,
    series: sim.info?.layout === 'series',
    parallel: sim.info?.layout === 'parallel',
    switchCount: switches.length,
    hasPot: pots.length > 0,
    hasLdr,
    switchControls,
    andLock,
    orLock,
    potControls,
    potSafe,
    ldrControls,
    light,
    ledCount: leds.length,
    litColors: litColorSet.size,
    allLitBright: leds.length > 0 && leds.every((p) => brightnessOf(p.id) >= 0.5) && !anyBurnt,
    running,
    buttonCount: buttons.length,
    hasBuzzer,
    buzzing: anySounding,
    bellReady,
    flags,
    lab: lab && labState,
    facts,
  }

  // remember every fact seen during a mission, and the mission's own special moments
  // (not while a part is left out: those moments would not be real)
  if (current && !wiringProblem) {
    newFlags.push(...facts)
    Object.entries(current.watch ?? {}).forEach(([name, when]) => when(status) && newFlags.push(name))
  }
  const flagKey = newFlags.join(',')
  useEffect(() => {
    if (flagKey) addFlags(flagKey.split(','))
  }, [flagKey, addFlags])

  // count blinks: each time a board's LED turns on while running
  const ledOnNow = running && !!boardPart && (anyLit || sim.rgb.size > 0)
  useEffect(() => {
    if (!ledOnNow) return
    const st = useCircuit.getState()
    st.addFlags([`blink:${st.flags.filter((f) => f.startsWith('blink:')).length + 1}`])
  }, [ledOnNow])

  // ---------- finishing a mission ----------
  // Once every step is done the mission stays complete ("latched", kept in the store),
  // even if the kid takes the circuit apart while exploring. The lesson only opens when they ask.
  const [ideaIndex, setIdeaIndex] = useState(0) // which "try this!" idea Volt is showing

  // only "add the parts" steps may tick while a part is still left out of the circuit
  const rawDone = current ? current.steps.map((s) => s.check(status)) : []
  const needsWiring = (i: number) => i > 0 && !current?.steps[i].label.startsWith('Add ')
  // say so when it matters: a step would pass, or the circuit is running and working without that part
  const heldBack = !latched && !!wiringProblem && (rawDone.some((ok, i) => ok && needsWiring(i)) || (running && flowing))
  const steps = current ? current.steps.map((s, i) => ({ ...s, done: latched || (rawDone[i] && (!needsWiring(i) || !wiringProblem)) })) : []
  const doneCount = steps.filter((s) => s.done).length
  const allStepsDone = steps.length > 0 && doneCount === steps.length
  const missionDone = latched
  // a mission with a board is only finished once its code has really run: the code must be started after the last change
  const usesBoard = !!current && (current.code !== undefined || !!current.starter || current.parts.some((p) => p in BOARDS))
  const untested = !latched && allStepsDone && usesBoard && !tested

  useEffect(() => {
    if (!allStepsDone || latched || untested) return
    const timer = setTimeout(latchMission, 500)
    return () => clearTimeout(timer)
  }, [allStepsDone, latched, untested, latchMission])

  // give them a few seconds to enjoy it before asking what next
  useEffect(() => {
    if (!latched || popup !== 'waiting') return
    const timer = setTimeout(() => setPopup('open'), 3000)
    return () => clearTimeout(timer)
  }, [latched, popup, setPopup])

  const watchLesson = () => {
    setPopup('closed')
    openLesson()
  }
  const keepExploring = () => {
    setPopup('closed')
    setIdeaIndex(0)
  }
  const ideas = current?.explore ?? []

  // ---------- 🔬 must-try experiments: guess, do it, see why (mustTry.ts) ----------
  const tries = current?.tries
  const completeStep = useCircuit((s) => s.completeStep)
  const playerId = useAuth((s) => s.player?.id ?? 'guest')
  const [tryNo, setTryNo] = useState(() => (current?.tries && !demo ? triesDone(playerId, current.id) : 0))
  const [tryStage, setTryStage] = useState<'guess' | 'do' | 'seen' | null>(null)
  const [guess, setGuess] = useState(0)
  const [taskStart, setTaskStart] = useState<Look['start'] | null>(null) // the circuit at the start of an explore task
  const before = useRef<Pick<ReturnType<typeof useCircuit.getState>, 'parts' | 'wires' | 'history' | 'program' | 'code' | 'lang'> | null>(null)
  const triesLeft = !!tries && tryNo < tries.list.length
  // a teacher's demo and a mission finished earlier may go on without them
  // 🔧 Chapters 1 and 2: the explore ideas are tasks that must be done (exploreTasks.ts)
  const tasks = current?.mustExplore ? EXPLORE_TASKS[current.id] : undefined
  const tasksKey = `${current?.id}:explore`
  const [taskNo, setTaskNo] = useState(() => (current?.mustExplore && !demo ? triesDone(playerId, `${current.id}:explore`) : 0))
  const [taskStage, setTaskStage] = useState<'do' | 'seen' | null>(null)
  const [taskSeen, setTaskSeen] = useState<number[]>([])
  const taskNow = tasks && taskStage ? tasks.list[taskNo] : undefined
  const mustExplore = !!tasks && taskNo < tasks.list.length && !demo && !completed.includes(current!.id)
  const mustTry = (triesLeft && !demo && !completed.includes(current!.id)) || mustExplore
  const tryNow = tries && tryStage ? tries.list[tryNo] : undefined
  const exploring = missionDone && popup === 'closed' && !tryNow && !taskNow
  // 🎬 where is it used? One video after the mission, before anything else. The first time it comes by itself
  const ready = canUse(useAccess(), READY) && !demo && hasReadyCode(current) // ⌨️ this login has the code already written
  const useFilm = filmsOpen ? filmFor(current?.id) : undefined
  const [filmOn, setFilmOn] = useState(false)
  const [filmOver, setFilmOver] = useState(false)
  const filmDue = !!useFilm && !demo && !filmOver && missionDone && popup === 'open' && !showLesson && !mustTry && !filmSeen(playerId, current!.id)
  const endFilm = (seen: boolean) => {
    if (seen) keepFilmSeen(playerId, current!.id)
    setFilmOver(true)
    setFilmOn(false)
  }

  // how long the last flash and the last dark time were
  const [beat, setBeat] = useState({ on: 0, off: 0 })
  const flank = useRef(0)
  useEffect(() => {
    const at = performance.now()
    const secs = (at - flank.current) / 1000
    flank.current = at
    const timer = setTimeout(() => setBeat((b) => (ledOnNow ? { ...b, off: secs } : { ...b, on: secs })), 0)
    return () => clearTimeout(timer)
  }, [ledOnNow])

  const trySeen = (() => {
    if (!tryNow || tryStage !== 'do' || !running) return false
    // the push on the LED goes the wrong way: − at its long leg
    const push = simulate(parts, wires, requireResistor, env, boardPart ? allPinsHigh(parts) : undefined)
    const turned = leds.length > 0 && leds.every((p) => (push.voltageAt({ partId: p.id, term: 'cathode' }) ?? 0) - (push.voltageAt({ partId: p.id, term: 'anode' }) ?? 0) > 1)
    const typedInfo = (f: string) => facts.includes(f)
    return isDone(tryNow, {
      parts,
      running: running && (!boardPart || facts.includes('codeRunning')),
      lit: anyLit,
      burnt: anyBurnt,
      turned,
      hasOff: lang === 'blocks' ? program.loop.some((s) => s.t === 'write' && !s.on) : typedInfo('typedWrite:LOW'),
      waits: lang === 'blocks' ? program.loop.filter((s) => s.t === 'wait').length : typedInfo('typedDelay2') ? 2 : typedInfo('typedDelay1') ? 1 : 0,
      beat,
    })
  })()
  useEffect(() => {
    if (!trySeen || !tryNow) return
    const timer = setTimeout(() => setTryStage('seen'), watchTime(tryNow) * 1000)
    return () => clearTimeout(timer)
  }, [trySeen, tryNow])

  // 🔧 which parts of this explore task are true right now
  const taskOk = (() => {
    if (!taskNow || taskStage !== 'do' || !taskStart) return -1
    const look: Look = { parts, wires, sim, running, light, probes, start: taskStart, safe: requireResistor }
    const open = taskNow.moments.map((_, i) => i).filter((i) => !taskSeen.includes(i))
    return (taskNow.inOrder ? open.slice(0, 1) : open).find((i) => taskNow.moments[i].ok(look)) ?? -1
  })()
  useEffect(() => {
    if (taskOk < 0) return
    const timer = setTimeout(() => setTaskSeen((s) => (s.includes(taskOk) ? s : [...s, taskOk])), 400) // (not while a slider rushes past)
    return () => clearTimeout(timer)
  }, [taskOk])
  const taskDone = !!taskNow && taskStage === 'do' && taskSeen.length === taskNow.moments.length
  useEffect(() => {
    if (!taskDone) return
    const timer = setTimeout(() => setTaskStage('seen'), 2500)
    return () => clearTimeout(timer)
  }, [taskDone])
  const beginTask = (no: number) => {
    setTaskNo(no)
    setTaskSeen([])
    setTaskStage('do')
    setVoltMin(false)
  }
  const startTasks = () => {
    if (!tasks) return
    const s = useCircuit.getState()
    const ready = { parts: beginWith(tasks, s.parts), wires: s.wires }
    before.current = { ...ready, history: s.history, program: s.program, code: s.code, lang: s.lang }
    setTaskStart(ready)
    useCircuit.setState({ parts: ready.parts, running: false, selected: null, probes: [] })
    setPopup('closed')
    beginTask(taskNo)
  }
  const nextTask = () => {
    if (!tasks || !current) return
    if (before.current) useCircuit.setState({ ...before.current, running: false, selected: null, probes: [] })
    const n = taskNo + 1
    keepTries(playerId, tasksKey, n)
    if (n < tasks.list.length) return beginTask(n)
    setTaskNo(n)
    setTaskStage(null)
    completeStep(current.id) // all tasks done: now the mission gets its star
    setPopup('open')
  }
  // 🤖 Volt puts the worked example on the board; the student presses Start and looks
  const showTask = () => {
    if (!current) return
    useCircuit.setState({ ...exampleOf(current.id, taskNo), history: [], running: false, selected: null, probes: [] })
  }

  // the quiz is done too: now the mission gets its star
  const missionId = current?.id
  const finishTries = useCallback(() => {
    if (missionId) completeStep(missionId)
  }, [missionId, completeStep])

  // begin: remember the circuit, and give the experiment the values its question talks about
  const startTries = () => {
    if (!tries) return
    const s = useCircuit.getState()
    const { start } = tries
    const ohms = start.chain.find((l) => typeof l === 'number')
    const ready = s.parts.map((p) => (p.type === 'battery' ? { ...p, volts: start.volts ?? p.volts } : p.type === 'resistor' ? { ...p, ohms: ohms ?? p.ohms } : p.type === 'led' ? { ...p, color: start.color ?? ('red' as const) } : p))
    before.current = { parts: ready, wires: s.wires, history: s.history, program: s.program, code: s.code, lang: s.lang }
    useCircuit.setState({ parts: ready, running: false, selected: null })
    if (tryNo >= tries.list.length) setTryNo(0) // a second round, just for fun
    setPopup('closed')
    setCodeOpen(false)
    setVoltMin(false)
    setTryStage('guess')
  }
  const nextTry = () => {
    if (!tries) return
    if (before.current) useCircuit.setState({ ...before.current, running: false, selected: null })
    const n = tryNo + 1
    if (!demo) keepTries(playerId, current!.id, Math.max(n, triesDone(playerId, current!.id)))
    setTryNo(n)
    setCodeOpen(false)
    setBeat({ on: 0, off: 0 })
    if (n < tries.list.length) return setTryStage('guess')
    setTryStage(null)
    setPopup('open')
  }
  // 🪄 Volt makes the change: from the circuit as it was before
  const doTryForMe = () => {
    if (!tryNow || !before.current) return
    const { volts, ohms, turn, program: blocks } = tryNow.change
    const kept = before.current
    const changed = kept.parts.map((p) => (volts && p.type === 'battery' ? { ...p, volts } : ohms && p.type === 'resistor' ? { ...p, ohms } : p))
    useCircuit.setState({ ...kept, ...(turn ? turnLeds(changed, kept.wires) : { parts: changed }), running: false, selected: null })
    if (blocks) {
      if (kept.lang === 'code') setCode(programToCode(blocks, boardType ?? 'arduino'))
      else setProgram(blocks)
    }
    setTimeout(() => setRunning(true), 300)
  }

  // ---------- the 🧩 Code panel ----------
  const missionHasBoard = !!current?.parts.some((t) => isBoard(t))
  const codeAvailable = sandbox || missionHasBoard || !!boardPart
  // the code starts closed: first build, then open it with 🧩 Code. (An experiment's panel is open at once, except on phones)
  const [codeOpen, setCodeOpen] = useState(() => !!lab && !window.matchMedia('(max-width: 767px), (max-height: 500px)').matches)
  // 🕵️ an experiment with code has both in one panel: 🔬 and 🧩 as two tabs
  const labCode = !!lab && missionHasBoard
  const [labTab, setLabTab] = useState<'lab' | 'code'>('lab')
  const openPanel = (tab: 'lab' | 'code') => {
    setCodeOpen(!(codeOpen && labTab === tab))
    setLabTab(tab)
  }
  // the code area's width: drag its left edge to widen it; the board shrinks to match
  const [codeWidth, setCodeWidth] = useState(() => Math.max(CODE_MIN, Number(localStorage.getItem('code-width')) || CODE_MIN))
  const widthDrag = useRef<{ x: number; w: number } | null>(null)

  // ---------- the room's sensors (sliders in the tools corner) ----------
  const has = (t: PartType) => parts.some((p) => p.type === t)
  const showTools =
    meterOn ||
    hasLdr ||
    ['mysensor', 'temp', 'distance', 'soil', 'pir', 'sound', 'car', ...NEW_SENSORS].some((t) => has(t as PartType)) ||
    (boardType === 'esp32' && (programInfo.usesPhone || !!current?.phone)) ||
    qrTablet
  const [night, setNight] = useState(() => localStorage.getItem('board-theme') !== 'day')

  // ---------- the real-life world behind the board ----------
  // a mission with a soil sensor happens on a farm, one with a temperature sensor in a bedroom
  // each mission happens in its own world; Free Build picks one from the sensors on the board
  const missionWorld = current ? MISSION_WORLDS[current.id] : undefined
  const world: WorldKind | undefined = current ? missionWorld?.kind : worldForParts(parts.map((p) => p.type))
  // at the front door the buzzer is a calling bell: ding… dong…; elsewhere it beeps (or plays the code's note)
  useBuzzSound(
    running ? Math.max(0, ...sim.sounding.values()) : 0,
    muted || filmOn || filmDue, // (quiet: the film speaks)
    runtime.out.tones.size ? [...runtime.out.tones.values()][0] : 880,
    world === 'door' && !runtime.out.tones.size && parts.some((p) => p.type === 'button') && !parts.some((p) => p.type === 'reed' || p.type === 'keypad'),
  )
  const [worldOff, setWorldOff] = useState(false) // 🌍 world switched off by the kid
  const [worldView, setWorldView] = useState(false) // 👀 look at the world: parts fade back
  const [raining, setRaining] = useState(false)
  const rainTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearInterval(rainTimer.current), [])
  const worldAct = (a: WorldAction) => {
    const r = useCircuit.getState().room
    if (typeof a === 'object') {
      if ('part' in a) updatePart(a.part, a.patch)
      else if ('room' in a) setRoom(a.room)
      else setLight(a.light)
      return
    }
    if (a === 'hotter') setRoom({ temp: Math.min(45, Math.round(r.temp) + 5) })
    if (a === 'colder') setRoom({ temp: Math.max(0, Math.round(r.temp) - 5) })
    if (a === 'sun') setRoom({ moisture: Math.max(0, r.moisture - 0.25) })
    if (a === 'rain' && !raining) {
      // rain for 3 seconds, wetting the soil a little at a time
      setRaining(true)
      let ticks = 0
      window.clearInterval(rainTimer.current)
      rainTimer.current = window.setInterval(() => {
        const m = useCircuit.getState().room.moisture
        useCircuit.getState().setRoom({ moisture: Math.min(1, m + 0.03) })
        if (++ticks >= 20) {
          window.clearInterval(rainTimer.current)
          setRaining(false)
        }
      }, 150)
    }
  }
  // the world's main sensor: the first sensor of the mission (or on the board)
  const worldSensor = parts.find((p) => ['soil', 'temp', 'ldr', 'distance', 'pir', 'sound', ...NEW_SENSORS].includes(p.type))
  const ledBright = parts.filter((p) => p.type === 'led').map((p) => brightnessOf(p.id))
  const rgbLevels = running ? [...sim.rgb.values()][0] : undefined
  const servoPart = parts.find((p) => p.type === 'servo')
  const worldLive: WorldLive = {
    night: !!missionWorld?.night, // the 🌙 theme only darkens the workbench a little
    running,
    room,
    light: hasLdr ? light : 1, // day and night only change with a light sensor
    raining,
    sensorOn: running && !!worldSensor && sim.powered.has(worldSensor.id),
    pumping: running && parts.some((p) => p.type === 'pump' && sim.motors.has(p.id)),
    fan: running ? Math.max(0, ...parts.filter((p) => p.type === 'motor').map((p) => Math.abs(sim.motors.get(p.id) ?? 0))) : 0,
    sounding: anySounding,
    toning: anySounding && runtime.out.tones.size > 0,
    lights: parts.filter((p) => p.type === 'led' && brightnessOf(p.id) > 0.05).map((p) => LED_COLORS[p.color ?? 'red'].glow),
    ledCount: ledBright.length,
    lightLevel: Math.max(0, ...ledBright, rgbLevels ? Math.max(...rgbLevels) : 0),
    rgb: rgbLevels && Math.max(...rgbLevels) > 0.05 ? `rgb(${rgbLevels.map((v) => Math.round((v / Math.max(...rgbLevels)) * 255)).join(',')})` : null,
    servo: servoPart && sim.powered.has(servoPart.id) ? servoAngles.get(servoPart.id) ?? 90 : null,
    lcd: displayOn ? runtime.out.lcd : null,
    types: parts.map((p) => p.type),
    switches: parts.filter((p) => p.type === 'switch').map((p) => ({ id: p.id, closed: !!p.closed })),
    buttons: parts.filter((p) => p.type === 'button').map((p) => ({ id: p.id, pressed: !!p.pressed })),
    pots: parts.filter((p) => p.type === 'pot').map((p) => ({ id: p.id, knob: p.knob ?? 0.5 })),
  }
  // the world only comes to life while the circuit runs: building stays calm and still
  const showWorld = !!world && !worldOff && running
  const [worldFading, setWorldFading] = useState(false) // still drawn for a moment after ■ Stop, while it fades out
  // 🏠 real-life view: on ▶ Start the circuit hides and the parts live in the world
  const realLife = showWorld && !!world && REAL_LIFE_WORLDS.includes(world)
  const [showCircuit, setShowCircuit] = useState(false) // 🔧 peek at the circuit again
  const hideCircuit = realLife && !showCircuit && !taskNow // (an explore task is done on the circuit)
  useEffect(() => {
    if (showWorld) {
      const t = window.setTimeout(() => {
        setWorldFading(true)
        setShowCircuit(false) // every ▶ Start opens on the world
      }, 0)
      return () => window.clearTimeout(t)
    }
    const t = window.setTimeout(() => setWorldFading(false), 700)
    return () => window.clearTimeout(t)
  }, [showWorld])
  const drawWorld = showWorld || worldFading
  const lookAtWorld = showWorld && worldView

  // ---------- 💡 code help ----------
  const onMyOwn = !demo && isQuickTest(current?.id) // 🎯 the build of a skip test: no Help me, no hints, no code help
  const solution = current && boardType && !onMyOwn ? SOLUTIONS[current.id] : undefined
  const [helpOpen, setHelpOpen] = useState(false)
  const helpFor = `${current?.id}:${!!demo}`
  const [helpStep, setHelpStep] = useState<HelpStep & { for: string; asked: boolean }>({ for: '', level: 1, at: 0, work: '', asked: false })
  const [question, setQuestion] = useState<Question | null>(null) // 🤔 Volt asks after a big help
  const myWork = lang === 'code' ? code : JSON.stringify(program)
  const inClass = useAuth((s) => !!s.account?.class)
  const openHelp = () => {
    if (helpStep.for !== helpFor) setHelpStep({ for: helpFor, level: 1, at: Date.now(), work: myWork, asked: false })
    setHelpOpen(true)
  }
  const nextHint = () => {
    noteHint(helpStep.level + 1)
    setHelpStep({ ...helpStep, level: helpStep.level + 1, at: Date.now(), work: myWork })
  }
  // the student has read the whole answer: one easy question about it, once
  const closeHelp = () => {
    setHelpOpen(false)
    if (demo || !solution || helpStep.level < 3 || helpStep.asked) return
    setHelpStep({ ...helpStep, asked: true })
    const typedAnswer = programToCode(solution, boardType ?? 'arduino', phoneLink)
    setQuestion(lang === 'code' ? codeQuestion(typedAnswer) : blockQuestion(describeProgram(solution)))
  }
  // what the code must do: the hint of the mission's coding step
  const codeStep = current?.steps.find((s) => /code/i.test(s.label) || /🧩 Code|Code:/.test(s.hint))
  const codeGoal = codeStep?.hint ?? current?.steps.find((s) => !s.check(status))?.hint ?? ''
  const stillNeeds = solution && lang === 'blocks' ? missingBlocks(blockInfo.types, scanProgram(solution).types) : []
  const applyAnswer = () => {
    if (!solution) return
    if (lang === 'code') setCode(programToCode(solution, boardType ?? 'arduino', phoneLink))
    else setProgram(solution)
  }

  // a clap is loud for a moment, then quiet again
  const clap = () => {
    setRoom({ sound: 1 })
    setTimeout(() => useCircuit.getState().setRoom({ sound: 0 }), 600)
  }

  // ---------- Volt's messages ----------
  let message = 'Free Build! Add parts, tap them to change them, and press Start. Invent anything!'
  if (current) {
    const next = steps.find((s) => !s.done)
    message = next ? next.hint : 'Yay! Mission complete! 🎉'
  }
  if (exploring) {
    message =
      ideas.length === 0
        ? 'Play as long as you like! Change things and see what happens.'
        : `💡 Try this: ${ideas[ideaIndex % ideas.length]}`
  }
  // the coding step is next: tell them which blocks they still need
  if (current && solution && codeStep && !missionDone) {
    const next = steps.find((x) => !x.done)
    if (next && next.label === codeStep.label && stillNeeds.length && blockInfo.count > 0)
      message = `${codeStep.hint} Your code still needs: ${stillNeeds.join(', ')}.`
  }
  if (running && boardPart && facts.includes('alwaysOn'))
    message =
      'Something is ON even without any code: it is wired straight to 5V or the battery. Wire it to a numbered pin (like pin 13) instead, so your code decides when it turns on!'
  if (sim.shorted)
    message =
      'Oops! Short circuit! Electricity can rush from battery + to − without going through the LED. Send it through the LED instead.'
  if (sim.backwards)
    message = 'Oops! The LED is backwards. Connect battery + to the LED long leg (+)!'
  if (running && sim.buzzerBackwards)
    message = 'The buzzer is backwards, so it stays quiet! Connect battery + to the buzzer + leg (the red one).'
  if (anyQuiet && !anyDim && !lab)
    message = 'The buzzer is too quiet: it is not getting enough push. Tap the battery and pick more volts.'
  if (anyDim && !lab) {
    const weak = sim.info && sim.info.volts <= sim.info.ledDrop
    message = weak
      ? 'The battery is too weak for this LED colour! Tap the battery and pick more volts.'
      : 'Too little electricity! The resistor is too big, so the LED stays dark. Pick a smaller one.'
  }
  if (anyBurnt)
    message =
      'POP! Too much electricity burnt the LED! Press Stop, then use a bigger resistor (or add one) to protect it.'
  if (sandbox && anyLit) message = 'Your circuit works! 💡 What will you invent next?'
  if (sandbox && anySounding && !anyLit) message = 'Bzzzz! Your buzzer works! 🔔 What will you invent next?'
  if (sandbox && facts.includes('spin') && !anyLit) message = 'Whirr! Your motor is spinning! 🌀 What will you invent next?'
  // board and module troubles
  const powerPin = boardType ? BOARDS[boardType].power : '5V'
  const unpowered = running ? parts.find((p) => MODULE_PARTS.includes(p.type) && !sim.powered.has(p.id)) : undefined
  if (running && boardPart && programInfo.count === 0 && !runtime.view.error)
    message =
      lang === 'code'
        ? 'Your board has nothing to do yet! Press ⏹ Stop, type some instructions inside setup() or loop(), then press ▶ Start.'
        : 'Your board has no code yet! Press 🧩 Code at the bottom and add some blocks.'
  if (running && boardPart && lang === 'code' && runtime.view.error)
    message = runtime.view.error.library
      ? `📚 Your code uses the ${libraryById(runtime.view.error.library)?.name} library, but it isn't installed in your space yet. Open 📚 Libraries in the code panel, install it, then press ▶ Start again.`
      : `🐞 Your code has a mistake on line ${runtime.view.error.line}, so the board can't run it. Read the red note in the code panel, press ⏹ Stop, fix it, then press ▶ Start.`
  if (running && boardPart && lang === 'code' && runtime.view.runError)
    message = `🐞 The board stopped at line ${runtime.view.runError.line}: ${runtime.view.runError.msg}`
  if (running && boardPart && lang === 'code' && !runtime.view.error && runtime.view.weakPins.length && !anyBurnt)
    message = `Hmm, the light is very dim. Pin ${runtime.view.weakPins[0].replace(/^D/, '')} was never made an OUTPUT. Add pinMode(${runtime.view.weakPins[0].replace(/^D/, '')}, OUTPUT); inside setup().`
  if (running && boardPart && lang === 'code' && !runtime.view.error && runtime.view.floatPins.length && !unpowered) {
    const pin = runtime.view.floatPins[0].replace(/^D/, '')
    message = `👻 Pin ${pin} is "floating": nothing holds it HIGH or LOW, so it reads at random. Use pinMode(${pin}, INPUT_PULLUP); and wire the button to GND.`
  }
  if (unpowered)
    message = `The ${partName(unpowered.type)} has no power yet: wire its VCC to the board's ${powerPin} pin and its GND to GND.`
  if (running && sim.baseTooMuch)
    message = "Careful! Too much current into the transistor's B leg. Put a resistor (1 kΩ to 10 kΩ) before the B leg."
  if (running && sim.overloadedPins.length)
    message = `Too much current from pin ${sim.overloadedPins[0].replace(/^D/, '')}! A pin can only give a little (about 20 mA). LEDs need a resistor; motors need a transistor or a relay.`
  if (running && sim.boardShorted) message = `Short circuit! The board's ${powerPin} pin is joined straight to GND. Take that wire away!`
  if (heldBack && wiringProblem) message = `🔌 Almost! ${wiringProblem.text}`
  if (untested) message = '✅ Your code looks right! Now press ▶ Start once to test it on the board.'
  if (missionDone && !exploring && !anyBurnt) message = mustTry ? `Yay, it works! 🎉 Now the ${tasks ? 'explore tasks' : 'experiments'}.` : 'Yay! Mission complete! 🎉'
  if (wireDropped) message = 'I took that wire away. To start again, tap a dot, then tap the dot where the wire should end.'

  if (onMyOwn && !missionDone && !anyBurnt && !sim.shorted && !untested) message = `🎯 Show what you know! Build this without help: ${steps.find((x) => !x.done)?.label ?? ''}`

  // ---------- 💡 hints: right away for a mistake, after 2 minutes for being stuck ----------
  // a mistake: the same order as Volt's messages above (the last one wins), plus the parts to ring
  const ofType = (...t: PartType[]) => parts.filter((p) => t.includes(p.type)).map((p) => p.id)
  let mistakeParts: number[] = []
  if (running && boardPart && facts.includes('alwaysOn')) mistakeParts = [boardPart.id]
  if (sim.shorted) mistakeParts = ofType('battery')
  if (sim.backwards) mistakeParts = ofType('led')
  if (running && sim.buzzerBackwards) mistakeParts = ofType('buzzer')
  if (anyBurnt) mistakeParts = parts.filter((p) => isBurnt(p.id)).map((p) => p.id)
  if (unpowered) mistakeParts = [unpowered.id]
  if (running && sim.baseTooMuch) mistakeParts = ofType('transistor')
  if (running && boardPart && (sim.overloadedPins.length || sim.boardShorted)) mistakeParts = [boardPart.id]
  if (heldBack && wiringProblem) mistakeParts = wiringProblem.parts
  const mistake = mistakeParts.length && !onMyOwn && !tryNow && !taskNow ? message : null
  const [shrugged, setShrugged] = useState<string | null>(null) // the mistake hint the kid closed

  // stuck: no step done for 2 minutes (the clock restarts with every step, and after "Got it")
  const stuckClock = `${step}:${doneCount}:${missionDone}`
  const [stuckAt, setStuckAt] = useState<string | null>(null) // the clock the hint appeared on
  const [hintRound, setHintRound] = useState(0)
  useEffect(() => {
    if (!current || missionDone) return
    const t = window.setTimeout(() => setStuckAt(stuckClock), 120_000)
    return () => window.clearTimeout(t)
  }, [current, missionDone, stuckClock, hintRound])
  const stuck = !!current && !onMyOwn && !missionDone && stuckAt === stuckClock

  // what to say when stuck: a missing part, then the dots with no wire, then the step itself
  const TERM_WORDS: Record<string, string> = { pos: '+ end', neg: '− end', anode: '+ long leg', cathode: '− short leg', a: 'left leg', b: 'right leg', w: 'middle leg' }
  const missingType = current?.parts.find((t) => !isBoard(t) && t !== 'resistor' && !parts.some((p) => p.type === t))
  const wiredTerms = joinedLegs(parts, wires)
  const looseTerms: TerminalRef[] = parts
    .filter((p) => !isBoard(p.type) && p.type !== 'breadboard')
    .flatMap((p) => TERMINALS[p.type].map((t) => ({ partId: p.id, term: t.name })))
    .filter((r) => !wiredTerms.has(key(r)))
  const termWords = (r: TerminalRef) => {
    const part = parts.find((p) => p.id === r.partId)
    return `${part ? partName(part.type) : ''} ${TERM_WORDS[r.term] ?? r.term.toUpperCase()}`.trim()
  }
  const nextStep = steps.find((x) => !x.done)
  const stuckHint = missingType
    ? `Have you added the ${partName(missingType)}? Find it on the shelf at the bottom and tap it.`
    : looseTerms.length
      ? `These dots have no wire yet: ${looseTerms.slice(0, 4).map(termWords).join(', ')}. Tap a ringed dot, then tap the dot it should join. Electricity needs a full loop: from + all the way round to −.`
      : !running
        ? 'Every dot has a wire. Press ▶ Start to try your circuit!'
        : nextStep?.hint ?? ''
  // ---------- 💡 Help me: the next thing to do, from the mission's wiring plan (guides.ts) ----------
  const [helpOn, setHelpOn] = useState(false)
  const openStep = steps.findIndex((x) => !x.done)
  const plan = current && !onMyOwn && !missionDone ? guideStage(current.id, Math.max(0, openStep)) : undefined
  // once the step that proves the wiring has passed, help talks about the next step instead
  const wiringProven = !!plan && !wiringProblem && (rawDone[plan.wiring] || steps.slice(plan.wiring + 1).some((x) => x.done))
  // Mission 1: the hand shows every wire without asking (until "Got it")
  const [handOn, setHandOn] = useState(true)
  const handShows = handOn && current?.id === 'glow'
  const helpAction: HelpAction | null = (() => {
    if (!plan || !(helpOn || stuck || handShows)) return null
    const next = nextHelp(plan, parts, wires, sim.nodeOf, !wiringProven)
    if (!helpOn && !stuck && next.kind !== 'wire' && next.kind !== 'unwire' && next.kind !== 'plug') return null
    // wiring already proven: only a value (resistor size, LED colour) may still need changing
    return wiringProven && next.kind !== 'set' ? { kind: 'done' } : next
  })()
  const legName = (r: TerminalRef) => {
    const part = parts.find((p) => p.id === r.partId)
    if (!part) return ''
    if (part.type === 'breadboard') return r.term[0] === 'p' ? 'red + line' : r.term[0] === 'm' ? 'blue − line' : `breadboard hole ${r.term}`
    if (isBoard(part.type)) {
      const label = pinLabel(part.type, r.term)
      return `${BOARDS[part.type].name} ${/^[~\d]/.test(label) ? `pin ${label}` : label}`
    }
    const twins = parts.filter((p) => p.type === part.type).length > 1
    const name =
      twins && part.type === 'resistor' ? `${formatOhms(part.ohms ?? 0)} resistor` : twins && part.type === 'led' ? `${part.color ?? 'red'} LED` : partName(part.type)
    const LEG: Record<string, string> = { ...TERM_WORDS, e: 'E leg', base: 'B leg', c: 'C leg' }
    return `${name} ${LEG[r.term] ?? r.term.toUpperCase()}`
  }
  const helpText = (() => {
    if (!helpAction) return null
    switch (helpAction.kind) {
      case 'add':
        return `First add ${/^[aeiou]/i.test(partName(helpAction.type)) || helpAction.type === 'led' ? 'an' : 'a'} ${partName(helpAction.type)}: find it on the shelf at the bottom and tap it.`
      case 'wire':
        return `Next wire: join the ${legName(helpAction.from)} to the ${legName(helpAction.to)}. Copy the hand: press the first dot, drag to the second, let go!`
      case 'plug': {
        const part = parts.find((p) => p.id === helpAction.partId)
        return `Push the ${part ? partName(part.type) : 'part'} into the breadboard. Copy the hand: press the part, drag it until its legs sit in the green rings, let go!`
      }
      case 'unwire':
        if (helpAction.wire.id < 0) return `Oops, the ${legName(helpAction.a)} and the ${legName(helpAction.b)} sit in the same group of 5 holes, so they are joined. They should not touch. Pull the ${legName(helpAction.b).split(' ')[0]} out and give its legs other numbers.`
        return `Oops, the ${legName(helpAction.a)} and the ${legName(helpAction.b)} are joined, but they should not touch. Tap the red wire and press 🗑 Delete.`
      case 'set': {
        const part = parts.find((p) => p.id === helpAction.partId)
        return helpAction.ohms !== undefined
          ? `Your wiring is right! Now tap the ${part ? partName(part.type) : 'resistor'} and pick ${formatOhms(helpAction.ohms)}.`
          : `Your wiring is right! Now tap the LED and make it ${helpAction.color}.`
      }
      default:
        if (wiringProven) return nextStep?.hint ?? ''
        return running || boardPart ? `Your wiring is right! ${nextStep?.hint ?? ''}` : 'Your wiring is right! Press ▶ Start to try it.'
    }
  })()
  const fixing = !!mistake && shrugged !== mistake
  const showingHelp = !fixing && !!helpText && (helpOn || stuck || handShows)
  const colors = wireColors(parts, wires)
  const helpWire = showingHelp && helpAction?.kind === 'wire' ? helpAction : null
  const helpPlug = (() => {
    if (!showingHelp || helpAction?.kind !== 'plug') return null
    const part = parts.find((p) => p.id === helpAction.partId)
    return part && { from: part, to: { ...part, x: helpAction.x, y: helpAction.y } }
  })()
  const badWire = showingHelp && helpAction?.kind === 'unwire' ? helpAction : null

  const ringTerms = helpWire ? [helpWire.from, helpWire.to] : badWire ? [badWire.a, badWire.b] : stuck && !mistake && !missingType && !showingHelp ? looseTerms.slice(0, 4) : []
  const hint: { text: string; title: string } | null = fixing
    ? { title: '💡 Hint: let’s fix it', text: mistake }
    : showingHelp
      ? { title: helpOn || handShows ? '💡 Next step' : '💡 Need a hand?', text: wireDropped && !helpOn ? message : helpText! } // a wire was just taken away: say so first
      : stuck && stuckHint
        ? { title: '💡 Need a hand?', text: stuckHint }
        : null
  const ringParts = fixing ? mistakeParts : showingHelp && (helpAction?.kind === 'set' || helpAction?.kind === 'plug') ? [helpAction.partId] : badWire && badWire.wire.id < 0 ? [badWire.b.partId] : []
  const closeHint = () => {
    setHandOn(false)
    if (fixing) setShrugged(mistake)
    else {
      setHelpOn(false)
      setStuckAt(null)
      setHintRound((n) => n + 1) // and ask again in another 2 minutes
    }
  }
  // for the automatic tests (dev only): what Help me would do now
  useEffect(() => {
    if (import.meta.env.DEV) Object.assign(window, { __help: helpAction, __helpText: helpText })
  })
  const askHelp = () => {
    setHelpOn(true)
    setShowCircuit(true) // the line is drawn on the circuit
    if (phone) setTimeout(() => fitHoles(true), 150) // (when its box is there)
  }

  // ---------- Ohm's law card ----------
  const info = sim.info
  const push = info ? Math.max(0, info.volts - info.ledDrop) : 0
  const showOhm = requireResistor && running && info !== null
  // how the total resistance was worked out, e.g. "330Ω + 330Ω = 660Ω"
  const resistanceLine = (() => {
    if (!info) return ''
    if (info.ohms === 0) return 'R = 0 Ω (no resistor!)'
    const values = info.resistorOhms.map(formatOhms)
    if (info.layout === 'series') return `R = ${values.join(' + ')} = ${formatOhms(info.ohms)}`
    if (info.layout === 'parallel') return `R = ${values.join(' ∥ ')} = ${formatOhms(info.ohms)}`
    if (info.layout === 'mixed') return `R total = ${formatOhms(info.ohms)}`
    return `R = ${formatOhms(info.ohms)}`
  })()
  const resistorChoices = current?.resistorValues ?? RESISTOR_VALUES

  // ---------- helpers ----------
  // where a finger or the mouse is, in board units (zoom and scroll taken out)
  const boardPoint = (e: React.PointerEvent) => boardView.toWorld(e.clientX, e.clientY)

  const pointOf = (r: TerminalRef) => {
    const part = parts.find((p) => p.id === r.partId)!
    return terminalPoint(part, r.term)
  }
  useEffect(() => {
    if (import.meta.env.DEV) Object.assign(window, { __pointOf: pointOf }) // (for the automatic tests)
  })

  // the terminal closest to a point (if close enough), ignoring the starting part
  const nearestTerminal = (x: number, y: number, ignorePartId?: number): TerminalRef | null => {
    let best: TerminalRef | null = null
    let bestDist = touch ? Math.min(60, Math.max(SNAP_DISTANCE, 22 / view.s)) : SNAP_DISTANCE
    parts.forEach((p) => {
      if (p.type === 'breadboard') {
        // holes are close together: a smaller reach, smaller still from hole to hole of one breadboard
        const hole = holeAt(p, x, y, p.id === ignorePartId ? 9 : Math.min(bestDist, touch ? 22 : 13))
        if (!hole || (p.id === ignorePartId && pending && stripOf(hole) === stripOf(pending.from.term))) return
        const d = Math.hypot(p.x + colX(Number(hole.slice(1))) - x, p.y + ROW_Y[hole[0]] - y)
        if (d < bestDist) {
          bestDist = d
          best = { partId: p.id, term: hole }
        }
        return
      }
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

  // the info box of the chosen part sits top right, or top left when the part itself is there
  const inspectorRef = useRef<HTMLDivElement>(null)
  const [infoLeft, setInfoLeft] = useState(false)
  const placeInfo = (type: PartType, x: number, y: number) => {
    const svg = svgRef.current
    if (!svg) return
    const W = svg.getBoundingClientRect().width
    const v = viewRef.current
    const { w, h } = SIZES[type]
    const half = Math.max(w, h) / 2 // it may be turned
    const right = (x + w / 2 + half) * v.s + v.x
    const top = (y + h / 2 - half) * v.s + v.y
    setInfoLeft(W > 640 && right > W - 284 && top < (inspectorRef.current?.offsetHeight ?? 260) + 24)
  }

  const [dragging, setDragging] = useState<number | null>(null) // a part with legs is being moved
  const middleOf = (p: Part) => ({ x: p.x + SIZES[p.type].w / 2, y: p.y + SIZES[p.type].h / 2 })

  // ---------- dragging parts (pressing a part also selects it) ----------
  const startDrag = (
    e: React.PointerEvent<SVGGElement>,
    id: number,
    px: number,
    py: number
  ) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.shiftKey || e.ctrlKey || e.metaKey) {
      // Shift/Ctrl-click: add the part to (or take it out of) the group
      const single = useCircuit.getState().selected
      const base = picked.length ? picked : single?.kind === 'part' ? [single.id] : []
      setPicked(base.includes(id) ? base.filter((x) => x !== id) : [...base, id])
      select(null)
      return
    }
    setPicked([])
    select({ kind: 'part', id })
    const pt = boardPoint(e)
    drag.current = { id, dx: pt.x - px, dy: pt.y - py, sx: pt.x, sy: pt.y, moved: false, riders: plugsOf(useCircuit.getState().parts).filter((p) => p.hole.partId === id).map((p) => p.leg.partId).filter((x, i, all) => all.indexOf(x) === i) }
    e.currentTarget.setPointerCapture(e.pointerId)
    // a push button is pressed for as long as it is held
    const part = useCircuit.getState().parts.find((p) => p.id === id)
    if (part) placeInfo(part.type, part.x, part.y)
    // grabbed a potentiometer's knob (not its body or legs)? then dragging turns the knob
    if (part?.type === 'pot') {
      const { w, h } = SIZES.pot
      const rot = part.rotation ?? 0
      const a = (rot * Math.PI) / 180
      const ox = 50 - w / 2 // the knob, from the part's centre (it turns with the part)
      const oy = 30 - h / 2
      const cx = part.x + w / 2 + ox * Math.cos(a) - oy * Math.sin(a)
      const cy = part.y + h / 2 + ox * Math.sin(a) + oy * Math.cos(a)
      if (Math.hypot(pt.x - cx, pt.y - cy) <= 22) drag.current.turn = { cx, cy, rot }
    }
    if (part?.type === 'button') updatePart(id, { pressed: true })
  }

  const releaseButton = (id: number | undefined) => {
    const part = useCircuit.getState().parts.find((p) => p.id === id)
    if (part?.type === 'button' && part.pressed) updatePart(part.id, { pressed: false })
  }

  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return
    const pt = boardPoint(e)
    const turn = drag.current.turn
    if (turn) {
      // the knob points at the finger: −135° (0%) … +135° (100%), measured from the part's "up"
      let deg = (Math.atan2(pt.x - turn.cx, -(pt.y - turn.cy)) * 180) / Math.PI - turn.rot
      deg = ((((deg + 180) % 360) + 360) % 360) - 180
      drag.current.moved = true
      updatePart(drag.current.id, { knob: Math.min(1, Math.max(0, (Math.max(-135, Math.min(135, deg)) + 135) / 270)) })
      return
    }
    if (!drag.current.moved && Math.hypot(pt.x - drag.current.sx, pt.y - drag.current.sy) < 5) return
    if (!drag.current.moved) releaseButton(drag.current.id) // moving it, not pressing it
    drag.current.moved = true
    const part = useCircuit.getState().parts.find((p) => p.id === drag.current?.id)
    const svg = svgRef.current
    if (!part || !svg) return
    // anywhere on the board you can see (also zoomed or moved), but its middle never leaves the screen
    const r = svg.getBoundingClientRect()
    const v = viewRef.current
    const { w, h } = SIZES[part.type]
    const keep = (at: number, size: number, shift: number, screen: number) => Math.max(-shift / v.s, Math.min((screen - shift) / v.s, at + size / 2)) - size / 2
    const x = keep(pt.x - drag.current.dx, w, v.x, r.width)
    const y = keep(pt.y - drag.current.dy, h, v.y, r.height)
    // the parts in a breadboard move with it
    if (part.type === 'breadboard')
      for (const id of drag.current.riders) {
        const rider = useCircuit.getState().parts.find((p) => p.id === id)
        if (rider) movePart(id, rider.x + x - part.x, rider.y + y - part.y)
      }
    movePart(part.id, x, y)
    if (canPlug(part.type) && !dragging) setDragging(part.id)
    placeInfo(part.type, x, y)
  }

  const stopDrag = () => {
    const id = drag.current?.id
    // a quick tap on a switch flips it
    if (drag.current && !drag.current.moved) {
      const part = useCircuit.getState().parts.find((p) => p.id === id)
      if (part?.type === 'switch') updatePart(part.id, { closed: !part.closed })
    }
    releaseButton(id)
    setDragging(null)
    // 🔳 let go over the holes: click into them
    if (drag.current?.moved && !drag.current.turn) {
      const all = useCircuit.getState().parts
      const part = all.find((p) => p.id === id)
      const spot = part && snapToHoles(part, all)
      if (spot) {
        movePart(part.id, spot.x, spot.y)
        if (phone) {
          select(null) // its info box would cover the wires to come
          setTimeout(() => fitHoles(true), 120)
        }
      }
    }
    const turned = !!drag.current?.turn
    drag.current = null
    if (id !== undefined && !turned) setTimeout(() => relocate(id), 30)
  }

  // ---------- laying wires: tap a dot, tap the board for corners, tap another dot to finish ----------
  // the little "tap for a corner" tip only helps while kids are learning to wire (chapters 1 and 2)
  const wireTips = !!current && step >= 0 && step < PATH.findIndex((p) => p.id === CHAPTERS[2].from)
  const finishOrBend = (pt: Pt, finger: boolean) => {
    if (!pending) return
    const target = nearestTerminal(pt.x, pt.y, pending.from.partId)
    if (target) {
      addWire(pending.from, target, pending.bends)
      setPending(null)
      return
    }
    const start = pointOf(pending.from)
    if (Math.hypot(pt.x - start.x, pt.y - start.y) < Math.max(14, dotSize)) return setPending(null) // tapped the start again: cancel
    // a finger has no Esc key: too many taps on the empty board mean "I don't want this wire"
    if (finger && pending.bends.length >= TOUCH_CORNERS) {
      setPending(null)
      return setWireDropped(true)
    }
    setPending({ ...pending, x: pt.x, y: pt.y, bends: [...pending.bends, pt], drag: false })
  }

  const startWire = (e: React.PointerEvent<SVGElement>, dot: TerminalRef) => {
    e.preventDefault()
    e.stopPropagation()
    const pt = boardPoint(e)
    if (pending) return finishOrBend(pt, e.pointerType !== 'mouse') // already laying a wire: this dot finishes it
    const from = (touch && nearestTerminal(pt.x, pt.y)) || dot // big dots can overlap: take the one nearest to the finger
    setWireDropped(false)
    setPending({ from, x: pt.x, y: pt.y, bends: [], drag: true, sx: pt.x, sy: pt.y })
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const moveWire = (e: React.PointerEvent) => {
    if (!pending) return
    const pt = boardPoint(e)
    setPending({ ...pending, x: pt.x, y: pt.y })
  }

  const endWire = (e: React.PointerEvent) => {
    if (!pending?.drag) return
    const pt = boardPoint(e)
    if (Math.hypot(pt.x - pending.sx, pt.y - pending.sy) < (touch ? Math.max(8, 10 / view.s) : 8)) return setPending({ ...pending, drag: false }) // just a tap
    finishOrBend(pt, e.pointerType !== 'mouse')
  }

  // Esc drops the wire being laid
  useEffect(() => {
    if (!pending) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPending(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [pending])

  const nearTarget = pending ? nearestTerminal(pending.x, pending.y, pending.from.partId) : null
  // 🔳 the strips that light up: at the ends of a wire, under a part being moved, and where help points
  const glowOf = (id: number) => {
    const refs = [...(pending ? [pending.from, nearTarget] : []), ...(helpWire ? [helpWire.from, helpWire.to] : [])].map((r) => (r && plugs.find((x) => key(x.leg) === key(r))?.hole) ?? r)
    const under = plugs.filter((x) => x.leg.partId === dragging).map((x) => x.hole)
    return [...new Set([...refs, ...under].flatMap((r) => (r?.partId === id ? [stripOf(r.term)] : [])))].join(' ')
  }

  // ---------- ✨ Clean wire: right-click a finished wire (or the button in its box) ----------
  const [wireMenu, setWireMenu] = useState<{ id: number; x: number; y: number } | null>(null) // x, y: on the screen
  const tidyWire = (id: number) => {
    const wire = wires.find((w) => w.id === id)
    const bends = wire && cleanWire(parts, wires, wire)
    if (wire) useCircuit.getState().bendWire(id, bends ?? [])
    setWireMenu(null)
  }
  useEffect(() => {
    if (!wireMenu) return
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !(e.target as Element | null)?.closest?.('[data-wire-menu]')) setWireMenu(null)
    }
    for (const t of ['pointerdown', 'keydown', 'wheel', 'resize']) window.addEventListener(t, close, true)
    return () => {
      for (const t of ['pointerdown', 'keydown', 'wheel', 'resize']) window.removeEventListener(t, close, true)
    }
  }, [wireMenu])

  // ---------- look & layout: theme, full screen, Volt, step list ----------
  const [focus, setFocus] = useState(false) // full screen: hide the top bar
  const [voltMin, setVoltMin] = useState(!!demo?.finished) // Volt shrunk to a small icon
  const [showSteps, setShowSteps] = useState(false)
  const [sureFresh, setSureFresh] = useState(false) // 🔄 Start again: asks once more first
  const nextStepLabel = steps.find((s) => !s.done)?.label
  // 👻 trace typing: the lines the open step asks for, and the lines of the steps before it
  const traceNow = (() => {
    if (!current || current.code === undefined || openStep < 0) return null
    const list = (t?: string | string[]) => (t === undefined ? [] : Array.isArray(t) ? t : [t])
    const lines = list(current.steps[openStep].type)
    if (!lines.length) return null
    return { lines, before: current.steps.slice(0, openStep).flatMap((x) => list(x.type)), mode: current.trace ?? 'full' }
  })()

  const codeNext = !missionDone && (!!traceNow || (!!codeStep && nextStepLabel === codeStep.label)) // the next step is done in the code: 🧩 Code blinks

  const toggleTheme = () => {
    localStorage.setItem('board-theme', night ? 'day' : 'night')
    setNight(!night)
  }

  const toggleFocus = () => {
    const next = !focus
    setFocus(next)
    if (next) document.documentElement.requestFullscreen?.().catch(() => {})
    else if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
  }

  // pressing Esc leaves the browser's full screen: show the top bar again
  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setFocus(false)
    }
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  // ---------- slide parts out from under Volt and the info boxes ----------
  const ohmRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLDivElement>(null)
  const toolsRef = useRef<HTMLDivElement>(null)
  const zoomRef = useRef<HTMLDivElement>(null) // phones only

  // keepInView: also bring the part back if it is outside the part of the board you can see
  const tidy = !!demo?.finished // a finished demo is drawn neatly: its parts stay where they are
  const relocate = useCallback((onlyId?: number, keepInView = false) => {
    if (tidy || (phone && fitHoles(keepInView))) return
    const svg = svgRef.current
    if (!svg) return
    const board = svg.getBoundingClientRect()
    // work in board units, measured from the top-left corner you can see right now (zoom and scroll taken out)
    const v = viewRef.current
    const ox = -v.x / v.s
    const oy = -v.y / v.s
    const W = board.width / v.s
    const H = board.height / v.s
    const zones: Rect[] = []
    for (const ref of [voltRef, ohmRef, inspectorRef, pillRef, toolsRef, zoomRef]) {
      if (!ref.current) continue
      // computers: the info box closes again, so only a new part keeps away from it
      if (ref === inspectorRef && !phone && !keepInView) continue
      const b = ref.current.getBoundingClientRect()
      zones.push(grow({ x: (b.left - board.left) / v.s, y: (b.top - board.top) / v.s, w: b.width / v.s, h: b.height / v.s }, phone ? 18 : 8)) // a finger needs more room than a mouse
    }
    const all = useCircuit.getState().parts
    const inHoles = new Set(plugsOf(all).flatMap((p) => [p.leg.partId, p.hole.partId])) // 🔳 a used breadboard and its parts stay put
    const placed = new Map<number, Rect>(
      all.map((p) => {
        const r = partBox(p)
        return [p.id, { ...r, x: r.x - ox, y: r.y - oy }]
      }),
    )

    for (const p of all) {
      if (onlyId !== undefined && p.id !== onlyId) continue
      if (inHoles.has(p.id)) continue
      if (gliding.has(p.id) || spinning.has(p.id) || drag.current?.id === p.id) continue
      const r = placed.get(p.id)!
      const outside = keepInView && (r.x < 0 || r.y < 0 || r.x + r.w > W || r.y + r.h > H)
      // only move it if a box hides a real chunk of it, or one of its dots (or it is out of sight)
      const dots = TERMINALS[p.type].map((t) => terminalPoint(p, t.name))
      const hidden = zones.some((z) => overlapArea(r, z) > 0.1 * r.w * r.h || dots.some((d) => d.x - ox > z.x && d.x - ox < z.x + z.w && d.y - oy > z.y && d.y - oy < z.y + z.h))
      if (!outside && !hidden) continue
      const others = [...placed].filter(([id]) => id !== p.id).map(([, rect]) => rect)
      const spot = freeSpot({ w: r.w, h: r.h }, W, H, zones, others, outside ? undefined : r) // hidden by a box: the nearest place beside it
      placed.set(p.id, { ...r, x: spot.x, y: spot.y })
      glide(p.id, p.x, p.y, p.x + spot.x - r.x, p.y + spot.y - r.y)
    }
  }, [viewRef, tidy, phone, fitHoles])

  // a finished demo always shows the whole circuit, as big as it fits (for the projector),
  // also after the code or the window changes size
  const [winSize, setWinSize] = useState('')
  useEffect(() => {
    if (!tidy) return
    const onResize = () => setWinSize(`${window.innerWidth}x${window.innerHeight}`)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [tidy])
  useEffect(() => {
    if (!tidy || (phone && codeOpen)) return
    const timer = setTimeout(() => {
      const st = useCircuit.getState()
      const corners = st.wires.flatMap((w) => (w.bends ?? []).map((b) => ({ ...b, w: 0, h: 0 })))
      if (st.parts.length) fit([...st.parts.map(partBox), ...corners], phone ? 10 : 24, undefined, { max: 1.5, padY: 64 })
    }, 200)
    return () => clearTimeout(timer)
  }, [tidy, phone, codeOpen, codeWidth, focus, winSize, fit])

  // upright phones: when the code sheet opens, fit the circuit into the strip of board still showing
  // above it (so you see your LED blink while you type); when it closes, show the whole board again
  const sheetFitted = useRef(false)
  useEffect(() => {
    if (!phone) return
    const timer = setTimeout(() => {
      const svg = svgRef.current
      if (!svg) return
      const r = svg.getBoundingClientRect()
      const boxes = useCircuit.getState().parts.map(partBox)
      if (!boxes.length) return
      if (codeOpen) {
        const height = window.innerHeight * (codeTall ? 0.08 : 0.38) - r.top
        if (height < 90) return
        fit(boxes, 10, { width: r.width, height })
        sheetFitted.current = true
      } else if (sheetFitted.current) {
        fit(boxes)
        sheetFitted.current = false
      }
    }, 80)
    return () => clearTimeout(timer)
  }, [phone, codeOpen, codeTall, fit])

  // a ready-made circuit too big for this screen (phones): zoom out once so all of it shows
  useEffect(() => {
    const timer = setTimeout(() => {
      const svg = svgRef.current
      if (!svg) return
      const r = svg.getBoundingClientRect()
      const boxes = useCircuit.getState().parts.map(partBox)
      if (!tidy && boxes.some((b) => b.x + b.w > r.width || b.y + b.h > r.height)) fit(boxes)
    }, 150)
    return () => clearTimeout(timer)
  }, [fit, tidy])

  // when Volt's message, the Ohm card or the layout changes, check again
  useEffect(() => {
    const timer = setTimeout(() => relocate(), 350)
    return () => clearTimeout(timer)
  }, [message, hint?.text, running, voltMin, focus, meterOn, hasLdr, showTools, toolsOpen, codeOpen, relocate])

  useEffect(() => {
    const onResize = () => relocate()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [relocate])

  // rotate a part a quarter turn, then make sure no box hides it
  const rotate = (id: number) => spin(id, () => relocate(id))

  // R rotates the selected part
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'r' && e.key !== 'R') return
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      const sel = useCircuit.getState().selected
      if (sel?.kind === 'part' && !useCircuit.getState().showLesson) spin(sel.id, () => relocate(sel.id))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [relocate])

  // add a part from the shelf, then make sure no box hides it
  // (and that it lands where you can see it, even when the board is zoomed or moved)
  const add = (type: PartType) => {
    const id = useCircuit.getState().nextId
    setInfoLeft(false)
    addPart(type)
    setTimeout(() => relocate(id, true), 80)
  }

  // ---------- ➕ ➖ 🔍 ✋: beside the parts, or on the board on phones ----------
  const zoomButtons = (look: string) => (
    <>
      <button onClick={() => boardView.zoomBy(1.25)} title="Zoom in" aria-label="Zoom in" className={look}>➕</button>
      <button onClick={() => boardView.zoomBy(0.8)} title="Zoom out" aria-label="Zoom out" className={look}>➖</button>
      <button onClick={() => fit(parts.map(partBox))} title="Show my whole circuit" aria-label="Show my whole circuit" className={look}>🔍</button>
      <button
        onClick={() => {
          setMoveMode(!moveMode)
          closeMoveTip()
        }}
        title={moveMode ? 'Move mode is on: tap to build again' : 'Move the whole board'}
        aria-label="Move the board"
        aria-pressed={moveMode}
        className={`${look} ${moveMode ? 'bg-amber-200 ring-4 ring-amber-400 hover:bg-amber-200' : ''}`}
      >
        ✋
      </button>
    </>
  )

  // ---------- the selected thing, for the inspector panel ----------
  const selPart = selected?.kind === 'part' ? parts.find((p) => p.id === selected.id) : undefined

  // where the ↻ button sits: just outside the selected part's top-right corner
  const selBox = selPart ? partBox(selPart) : null
  const rotateAt = selBox ? { x: selBox.x + selBox.w + 10, y: selBox.y - 10 } : null

  // night board: a light halo so dark outlines still stand out; bright board: a close dark shadow plus a
  // soft one further down-right, so parts look lifted off the board (light comes from the top-left)
  const partFilter = night
    ? 'drop-shadow(0 0 1.5px rgba(255,255,255,0.9)) drop-shadow(0 0 8px rgba(129,140,248,0.35))'
    : 'drop-shadow(1px 2px 1.5px rgba(15,23,42,0.28)) drop-shadow(5px 9px 7px rgba(15,23,42,0.16))'

  return (
    <div className={`flex flex-col ${demo ? 'h-full' : 'h-dvh'} ${night ? 'bg-[#0b1026]' : 'bg-gradient-to-b from-sky-100 to-indigo-100'}`}>
      {/* top bar: exit, compact mission card, theme + full screen */}
      {!focus && (
        <header className={`relative flex items-center ${compact ? 'gap-2 px-2 py-1.5' : 'gap-3 px-3 py-2'}`}>
          {!demo && (
            <button
              onClick={exitToMenu}
              aria-label="Exit"
              className={`shrink-0 rounded-full bg-white font-extrabold text-slate-600 shadow hover:bg-slate-100 ${phone ? 'h-10 w-10' : 'px-4 py-2'}`}
            >
              🏠{!phone && ' Exit'}
            </button>
          )}
          <h1 className={`hidden shrink-0 text-xl font-extrabold xl:block ${night ? 'text-sky-200' : 'text-sky-700'}`}>
            Circuit Kids ⚡
          </h1>

          <div
            className={`relative mx-auto flex min-w-0 max-w-3xl flex-1 items-center rounded-2xl border-4 border-yellow-300 bg-yellow-50 shadow ${
              phone ? 'gap-2 px-2 py-1' : 'gap-3 px-4 py-1.5'
            }`}
          >
            {current ? (
              <>
                <button
                  onClick={() => setShowSteps(!showSteps)}
                  title="Show all the steps"
                  className={`flex min-w-0 flex-1 items-center text-left ${phone ? 'gap-1.5' : 'gap-3'}`}
                >
                  <span className={`truncate font-extrabold text-amber-700 ${phone ? 'text-sm' : ''}`}>
                    ⭐ {isBookStep(step) ? '' : `${step + 1}. `}{current.title}
                  </span>
                  <span className="hidden min-w-0 truncate text-sm font-bold text-slate-500 lg:inline">
                    {missionDone ? (mustTry ? (tasks ? '🔧 It works! Now the explore tasks' : '🔬 It works! Now the experiments') : '🎉 Mission complete!') : nextStepLabel ? `Next: ${nextStepLabel}` : ''}
                  </span>
                  <span className={`ml-auto h-2.5 w-20 shrink-0 overflow-hidden rounded-full bg-yellow-200 ${phone ? 'hidden' : ''}`}>
                    <span
                      className="block h-full rounded-full bg-green-400 transition-all duration-500"
                      style={{ width: `${(doneCount / steps.length) * 100}%` }}
                    />
                  </span>
                  <span className="ml-auto shrink-0 text-sm font-extrabold text-slate-500">
                    {doneCount}/{steps.length} {showSteps ? '▲' : '▼'}
                  </span>
                </button>
                {missionDone && !mustTry && !tryNow && !taskNow && (
                  <button
                    onClick={watchLesson}
                    className={`shrink-0 rounded-full bg-green-500 font-extrabold text-white shadow hover:bg-green-400 ${phone ? 'px-3 py-1 text-sm' : 'px-4 py-1.5'}`}
                  >
                    {demo ? '🎓 Lesson' : phone ? '🎓 Next ➜' : '🎓 Lesson & next ➜'}
                  </button>
                )}
                {showSteps && (
                  <div
                    className={`z-40 overflow-y-auto rounded-2xl border-4 border-yellow-300 bg-yellow-50 p-3 shadow-xl ${
                      phone ? `fixed inset-x-2 max-h-[60dvh] ${demo ? 'top-28' : 'top-14'}` : 'absolute left-0 right-0 top-full mt-2 max-h-[70dvh]'
                    }`}
                  >
                    {steps.map((s, i) => (
                      <p key={s.label} className="py-0.5 font-bold text-slate-700">
                        {s.done ? '✅' : '⬜'} {i + 1}. {s.label}
                      </p>
                    ))}
                    {!demo && (
                      <div className="mt-2 flex flex-wrap items-center gap-2 border-t-2 border-yellow-200 pt-2 text-sm font-extrabold">
                        {sureFresh ? (
                          <>
                            <span className="text-slate-700">Take away your circuit and code here? Your star stays.</span>
                            <button onClick={() => startStep(step, true)} className="rounded-full bg-rose-500 px-3 py-1 text-white hover:bg-rose-400">
                              Yes, start again
                            </button>
                            <button onClick={() => setSureFresh(false)} className="rounded-full bg-slate-200 px-3 py-1 text-slate-700 hover:bg-slate-300">
                              No
                            </button>
                          </>
                        ) : (
                          <button onClick={() => setSureFresh(true)} className="rounded-full bg-white px-3 py-1 text-amber-800 shadow-sm hover:bg-amber-100">
                            🔄 Start this mission again from zero
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <>
                <p className={`min-w-0 flex-1 truncate font-extrabold text-amber-700 ${phone ? 'text-sm' : ''}`}>
                  {demo?.title ? demo.title : buildName ? `🎨 ${buildName}` : phone ? '🎨 Free Build' : '🎨 Free Build: make any circuit you like!'}
                </p>
                {!demo && <FreeBuildBar small={phone} />}
                {!demo && nextStepIndex !== -1 && (
                  <button
                    onClick={() => startStep(nextStepIndex)}
                    title={nextLabel(nextStepIndex)}
                    aria-label={nextLabel(nextStepIndex)}
                    className={`shrink-0 rounded-full bg-green-500 font-extrabold text-white shadow hover:bg-green-400 ${phone ? 'px-3 py-1 text-sm' : 'px-4 py-1.5'}`}
                  >
                    {phone ? '➜' : nextLabel(nextStepIndex)}
                  </button>
                )}
              </>
            )}
          </div>

          {phone ? (
            // upright phone: sound, theme and full screen fold into one ⚙️ button
            <>
              <button onClick={() => setMenuOpen(!menuOpen)} title="Settings" aria-label="Settings" className={roundButton}>
                ⚙️
              </button>
              {menuOpen && (
                <div className="absolute right-2 top-full z-40 mt-1 flex w-52 flex-col gap-1 rounded-2xl border-4 border-sky-200 bg-white p-2 shadow-xl">
                  {[
                    { label: muted ? '🔇 Sound is off' : '🔊 Sound is on', act: toggleMute },
                    { label: night ? '☀️ Bright board' : '🌙 Night board', act: toggleTheme },
                    { label: '⛶ Full screen', act: toggleFocus },
                  ].map((o) => (
                    <button
                      key={o.label}
                      onClick={() => {
                        o.act()
                        setMenuOpen(false)
                      }}
                      className="rounded-xl px-3 py-2 text-left font-extrabold text-slate-700 hover:bg-sky-50"
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <button onClick={toggleMute} title={muted ? 'Sound on' : 'Mute the buzzer'} className={roundButton}>
                {muted ? '🔇' : '🔊'}
              </button>
              <button onClick={toggleTheme} title={night ? 'Bright board' : 'Night board'} className={roundButton}>
                {night ? '☀️' : '🌙'}
              </button>
              <button onClick={toggleFocus} title="Full screen: more room to build" className={roundButton}>
                ⛶
              </button>
            </>
          )}
        </header>
      )}

      {/* the playground board */}
      <div className={`flex min-h-0 flex-1 ${compact ? 'mx-2 gap-2' : 'mx-3 gap-3'} ${focus ? (compact ? 'mt-2' : 'mt-3') : ''}`}>
      <main
        className={`relative min-h-0 min-w-0 flex-1 overflow-hidden rounded-3xl border-4 shadow-inner ${
          night ? 'border-indigo-400/40' : 'border-sky-300'
        }`}
      >
        <svg
          ref={svgRef}
          className="absolute inset-0 block h-full w-full"
          style={{ touchAction: 'none', cursor: moveMode ? 'move' : undefined }}
          {...boardView.handlers}
        >
          <defs>
            <radialGradient id="board-bg" cx="50%" cy="40%" r="75%">
              <stop offset="0%" stopColor={night ? '#1d2a5c' : '#ffffff'} />
              <stop offset="100%" stopColor={night ? '#0b1026' : '#e0f2fe'} />
            </radialGradient>
            <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform={tf}>
              <circle cx="12" cy="12" r="1.6" fill={night ? '#3a4888' : '#bae6fd'} />
            </pattern>
            <filter id="soft-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
            <Shade3dDefs />
          </defs>
          <rect width="100%" height="100%" fill="url(#board-bg)" />
          {drawWorld && world && (
            // fades in on ▶ Start, out on ■ Stop
            <g className="world-fade-in" style={{ opacity: showWorld ? 1 : 0, transition: 'opacity 0.7s', pointerEvents: 'none' }}>
              <WorldBackdrop kind={world} live={worldLive} />
              {/* a light see-through layer over the world, so the circuit stays easy to see */}
              <rect
                width="100%"
                height="100%"
                fill={night ? '#0b1026' : '#ffffff'}
                opacity={worldView || hideCircuit ? 0 : night ? 0.3 : 0.25}
                style={{ transition: 'opacity 0.4s' }}
              />
            </g>
          )}
          {/* clicking the empty board un-selects */}
          <rect
            width="100%"
            height="100%"
            fill="url(#grid)"
            opacity={lookAtWorld || hideCircuit ? 0 : showWorld ? 0.35 : 1}
            onPointerDown={(e) => {
              select(null)
              setShowSteps(false)
              setPicked([])
              if (hideCircuit) return
              e.currentTarget.setPointerCapture(e.pointerId)
              // a finger on the empty board moves the view; the mouse drags a box to pick many parts
              if (e.pointerType !== 'mouse') return boardView.startPan(e)
              const pt = boardPoint(e)
              setBox({ x0: pt.x, y0: pt.y, x1: pt.x, y1: pt.y })
            }}
            onPointerMove={(e) => {
              if (!box) return
              const pt = boardPoint(e)
              setBox({ ...box, x1: pt.x, y1: pt.y })
            }}
            onPointerUp={() => {
              if (!box) return
              const [l, r, t, b] = [Math.min(box.x0, box.x1), Math.max(box.x0, box.x1), Math.min(box.y0, box.y1), Math.max(box.y0, box.y1)]
              setBox(null)
              if (r - l < 10 && b - t < 10) return // just a tap
              const inside = parts.filter((p) => {
                const q = partBox(p)
                return q.x < r && q.x + q.w > l && q.y < b && q.y + q.h > t
              })
              if (inside.length === 1) select({ kind: 'part', id: inside[0].id })
              else setPicked(inside.map((p) => p.id))
            }}
          />
          {/* the box being dragged, and the parts picked */}
          <g transform={tf}>
          {box && (
            <rect
              x={Math.min(box.x0, box.x1)}
              y={Math.min(box.y0, box.y1)}
              width={Math.abs(box.x1 - box.x0)}
              height={Math.abs(box.y1 - box.y0)}
              fill="rgba(56,189,248,0.12)"
              stroke="#38bdf8"
              strokeWidth="2"
              strokeDasharray="6 4"
              pointerEvents="none"
            />
          )}
          {!hideCircuit &&
            picked.map((id) => {
              const p = parts.find((q) => q.id === id)
              if (!p) return null
              const q = partBox(p)
              return <rect key={`pick-${id}`} x={q.x - 8} y={q.y - 8} width={q.w + 16} height={q.h + 16} rx="12" fill="rgba(56,189,248,0.1)" stroke="#38bdf8" strokeWidth="3" strokeDasharray="8 5" pointerEvents="none" />
            })}

          </g>

          {/* the world's tappable things: sun, rain cloud… */}
          {showWorld && world && (
            <g className="world-fade-in">
              <WorldProps kind={world} live={worldLive} onAct={worldAct} />
            </g>
          )}

          {/* the circuit: parts, wires, dots (hidden in the real-life view) */}
          <g transform={tf} style={{ display: hideCircuit ? 'none' : undefined }}>
          {/* parts */}
          {[...parts].sort((a, b) => Number(b.type === 'breadboard') - Number(a.type === 'breadboard')).map((p) => (
            <g
              key={p.id}
              style={{ cursor: 'grab', filter: partFilter, opacity: lookAtWorld ? 0.3 : 1, transition: 'opacity 0.4s' }}
              onPointerDown={(e) => startDrag(e, p.id, p.x, p.y)}
              onPointerMove={onMove}
              onPointerUp={stopDrag}
              onPointerCancel={stopDrag}
            >
              <g
                transform={`rotate(${p.rotation ?? 0} ${p.x + SIZES[p.type].w / 2} ${p.y + SIZES[p.type].h / 2})`}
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
              {p.type === 'breadboard' && <Breadboard x={p.x} y={p.y} glow={glowOf(p.id)} />}
              {p.type === 'battery' && <Battery x={p.x} y={p.y} volts={p.volts} rotation={p.rotation ?? 0} />}
              {p.type === 'resistor' && <Resistor x={p.x} y={p.y} ohms={p.ohms} rotation={p.rotation ?? 0} />}
              {p.type === 'switch' && <Switch x={p.x} y={p.y} closed={p.closed} rotation={p.rotation ?? 0} />}
              {p.type === 'pot' && <Potentiometer x={p.x} y={p.y} knob={p.knob} rotation={p.rotation ?? 0} />}
              {p.type === 'ldr' && <LDR x={p.x} y={p.y} light={light} rotation={p.rotation ?? 0} />}
              {p.type === 'button' && <PushButton x={p.x} y={p.y} pressed={p.pressed} rotation={p.rotation ?? 0} />}
              {p.type === 'buzzer' && <Buzzer x={p.x} y={p.y} loudness={loudnessOf(p.id)} />}
              {p.type === 'motor' && <Motor x={p.x} y={p.y} speed={running ? sim.motors.get(p.id) ?? 0 : 0} rotation={p.rotation ?? 0} />}
              {p.type === 'pump' && <Pump x={p.x} y={p.y} speed={running ? sim.motors.get(p.id) ?? 0 : 0} />}
              {p.type === 'emagnet' && <Electromagnet x={p.x} y={p.y} on={running && sim.motors.has(p.id)} />}
              {(p.type === 'labmod' || p.type === 'labmod2' || p.type === 'labmod3') && <LabModule x={p.x} y={p.y} lab={lab} powered={running && sim.powered.has(p.id)} rotation={p.rotation ?? 0} />}
              {(p.type === 'lab' || p.type === 'labcell') && <LabPart x={p.x} y={p.y} lab={lab} now={labWire} amps={labPower.amps} rotation={p.rotation ?? 0} />}
              {p.type === 'transistor' && <Transistor x={p.x} y={p.y} on={running && sim.transistorsOn.has(p.id)} rotation={p.rotation ?? 0} />}
              {isBoard(p.type) && (
                <Board
                  x={p.x}
                  y={p.y}
                  type={p.type as BoardType}
                  running={running}
                  pinHigh={p.id === boardPart?.id ? pinHigh : undefined}
                  talking={p.id === boardPart?.id && runtime.out.serial.length > 0}
                  wireless={p.id === boardPart?.id && programInfo.usesPhone}
                  rotation={p.rotation ?? 0}
                />
              )}
              {SENSOR_PARTS.includes(p.type) && (
                <SensorModule
                  x={p.x}
                  y={p.y}
                  type={p.type}
                  powered={running && sim.powered.has(p.id)}
                  reading={sensorReading(p.type)}
                  level={sensorLevel(p.type)}
                  rotation={p.rotation ?? 0}
                />
              )}
              {p.type === 'mysensor' && (
                <OwnSensor x={p.x} y={p.y} design={p.design} powered={running && sim.powered.has(p.id)} reading={p.design && (outPart(p.design, p.sense ?? 0) * 1023 > p.design.t ? 'YES!' : 'no')} rotation={p.rotation ?? 0} />
              )}
              {isNewSensor(p.type) && (
                <NewSensorPart type={p.type} x={p.x} y={p.y} powered={running && sim.powered.has(p.id)} room={room} rotation={p.rotation ?? 0} />
              )}
              {p.type === 'servo' && (
                <Servo x={p.x} y={p.y} angle={servoAngles.get(p.id) ?? 90} powered={running && sim.powered.has(p.id)} rotation={p.rotation ?? 0} />
              )}
              {p.type === 'rgb' && (
                <RgbLed x={p.x} y={p.y} levels={running ? sim.rgb.get(p.id) : undefined} burnt={running && sim.rgbBurnt.has(p.id)} rotation={p.rotation ?? 0} />
              )}
              {p.type === 'display' && <Display x={p.x} y={p.y} lines={runtime.out.lcd} status={displayStatus(p)} rotation={p.rotation ?? 0} />}
              {p.type === 'relay' && (
                <Relay x={p.x} y={p.y} on={running && sim.relaysOn.has(p.id)} powered={running && sim.powered.has(p.id)} rotation={p.rotation ?? 0} />
              )}
              {p.type === 'car' && <RobotCar x={p.x} y={p.y} powered={running && sim.powered.has(p.id)} left={carWheel(p.id, 'left')} right={carWheel(p.id, 'right')} rotation={p.rotation ?? 0} />}
              {p.type === 'led' && (
                <LED
                  x={p.x}
                  y={p.y}
                  color={p.color}
                  brightness={brightnessOf(p.id)}
                  burnt={isBurnt(p.id)}
                  rotation={p.rotation ?? 0}
                />
              )}
              {p.type === 'led' && brightnessOf(p.id) > 0 && <Sparkles x={p.x + 30} y={p.y + 38} />}
              </g>
            </g>
          ))}

          {/* 🔳 the metal legs, from each part to its hole */}
          {plugs.map((x) => {
            const [a, b] = [pointOf(x.leg), pointOf(x.hole)]
            return <path key={key(x.leg)} d={`M ${a.x} ${a.y} L ${b.x} ${b.y} l 0 0.1`} stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" pointerEvents="none" />
          })}

          {/* finished wires (click one to select it) */}
          {wires.map((w, i) => {
            const a = pointOf(w.from)
            const b = pointOf(w.to)
            const d = wirePath([a, ...(w.bends ?? []), b])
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
                {flowing && (
                  <path
                    d={d}
                    fill="none"
                    stroke="#fde047"
                    strokeWidth="16"
                    strokeLinecap="round"
                    opacity={night ? 0.35 : 0.25}
                    filter="url(#soft-glow)"
                    style={{ pointerEvents: 'none' }}
                  />
                )}
                <path
                  d={d}
                  fill="none"
                  stroke={night ? '#cbd5e1' : '#1f2937'}
                  strokeWidth="9"
                  strokeLinecap="round"
                  style={{ pointerEvents: 'none' }}
                />
                <path
                  d={d}
                  fill="none"
                  stroke={colors[i].main}
                  strokeWidth="5"
                  strokeLinecap="round"
                  style={{ pointerEvents: 'none' }}
                />
                {/* a bright line along the middle makes the wire look round, like a real cable */}
                <path
                  d={d}
                  fill="none"
                  stroke={colors[i].shine}
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  opacity="0.85"
                  style={{ pointerEvents: 'none' }}
                />
                {flowing && (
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
                    if (e.button === 0) select({ kind: 'wire', id: w.id })
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault()
                    setWireMenu({ id: w.id, x: Math.min(e.clientX, window.innerWidth - 170), y: Math.min(e.clientY, window.innerHeight - 70) })
                  }}
                />
              </g>
            )
          })}

          {/* 💡 hint rings: the parts or dots the hint is talking about */}
          {ringParts.map((id) => {
            const p = parts.find((q) => q.id === id)
            if (!p) return null
            const b = partBox(p)
            return <rect key={`ring-${id}`} className="hint-pulse" x={b.x - 12} y={b.y - 12} width={b.w + 24} height={b.h + 24} rx="16" fill="none" stroke="#facc15" strokeWidth="6" pointerEvents="none" />
          })}
          {ringTerms.map((r) => {
            const pt = pointOf(r)
            return <circle key={`ring-${key(r)}`} className="hint-pulse" cx={pt.x} cy={pt.y} r="16" fill="rgba(250,204,21,0.25)" stroke="#facc15" strokeWidth="5" pointerEvents="none" />
          })}
          {/* 💡 Help me: the next wire to lay (yellow dashes) or the wrong one to take away (red) */}
          {helpWire && (
            <path
              className="help-dash"
              d={`M ${pointOf(helpWire.from).x} ${pointOf(helpWire.from).y} L ${pointOf(helpWire.to).x} ${pointOf(helpWire.to).y}`}
              fill="none"
              stroke="#facc15"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="14 10"
              pointerEvents="none"
            />
          )}
          {/* 👆 a hand shows how to lay that wire */}
          {helpWire && !pending && <HandPath d={`M ${pointOf(helpWire.from).x} ${pointOf(helpWire.from).y} L ${pointOf(helpWire.to).x} ${pointOf(helpWire.to).y}`} />}
          {/* 🔳 👆 where to push a part in */}
          {helpPlug && !dragging && (
            <>
              {TERMINALS[helpPlug.to.type].map((t) => {
                const pt = terminalPoint(helpPlug.to, t.name)
                return <circle key={t.name} cx={pt.x} cy={pt.y} r="10" fill="none" stroke="#16a34a" strokeWidth="4" pointerEvents="none" />
              })}
              <HandPath d={`M ${middleOf(helpPlug.from).x} ${middleOf(helpPlug.from).y} L ${middleOf(helpPlug.to).x} ${middleOf(helpPlug.to).y}`} />
            </>
          )}
          {badWire && badWire.wire.id >= 0 && (
            <path
              className="hint-pulse"
              d={wirePath([pointOf(badWire.wire.from), ...(badWire.wire.bends ?? []), pointOf(badWire.wire.to)])}
              fill="none"
              stroke="#ef4444"
              strokeWidth="12"
              strokeLinecap="round"
              opacity="0.7"
              pointerEvents="none"
            />
          )}

          {/* the wire being dragged right now */}
          {pending && (
            <path
              d={wirePath([pointOf(pending.from), ...pending.bends, { x: pending.x, y: pending.y }])}
              fill="none"
              stroke="#22c55e"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="10 8"
              style={{ pointerEvents: 'none' }}
            />
          )}

          {/* while a wire is laid: the names of its two ends, like + or GND */}
          {pending &&
            [pending.from, ...(nearTarget ? [nearTarget] : [])].map((r) => {
              const part = parts.find((p) => p.id === r.partId)
              const name = part && dotName(part.type, r.term)
              const pt = pointOf(r)
              return (
                name && (
                  <text key={`name-${key(r)}`} x={pt.x} y={pt.y - 18} fontSize="17" fontWeight="bold" textAnchor="middle" fill={night ? '#fde047' : '#1d4ed8'} stroke={night ? '#0b1026' : '#ffffff'} strokeWidth="4" paintOrder="stroke" pointerEvents="none">
                    {name}
                  </text>
                )
              )
            })}

          {/* rotate button at the top-right corner of the selected part */}
          {selPart && rotateAt && (
            <g
              style={{ cursor: 'pointer' }}
              onPointerDown={(e) => {
                e.stopPropagation()
                rotate(selPart.id)
              }}
            >
              <title>Rotate (or press R)</title>
              <circle cx={rotateAt.x} cy={rotateAt.y} r="16" fill="white" stroke="#3b82f6" strokeWidth="3" />
              <text x={rotateAt.x} y={rotateAt.y + 7} fontSize="20" fontWeight="bold" textAnchor="middle" fill="#2563eb">
                ↻
              </text>
            </g>
          )}

          {/* while a wire is being laid: taps on the board make corners */}
          {pending && !pending.drag && (
            <>
              <rect
                x="-20000"
                y="-20000"
                width="40000"
                height="40000"
                fill="transparent"
                style={{ cursor: 'crosshair' }}
                onPointerMove={moveWire}
                onPointerDown={(e) => {
                  e.stopPropagation()
                  finishOrBend(boardPoint(e), e.pointerType !== 'mouse')
                }}
              />
              {pending.bends.map((b, i) => (
                <circle key={i} cx={b.x} cy={b.y} r="4" fill="#22c55e" pointerEvents="none" />
              ))}
              {wireTips && (
              <text
                x={pending.x + 16}
                y={pending.y - 14}
                fontSize="12"
                fontWeight="bold"
                fill={night ? '#e2e8f0' : '#334155'}
                stroke={night ? '#0b1026' : '#ffffff'}
                strokeWidth="3"
                paintOrder="stroke"
                pointerEvents="none"
              >
                {phone ? 'Tap a dot to finish' : 'Tap for a corner · tap a dot to finish · Esc to cancel'}
              </text>
              )}
            </>
          )}

          {/* terminal hot-spots, on top of everything so they are easy to grab */}
          {parts.map((p) => p.type === 'breadboard' && (
            <path
              key={p.id}
              d={ROWS.flatMap((r) => Array.from({ length: COLS }, (_, i) => `M ${p.x + colX(i + 1) - 7} ${p.y + ROW_Y[r] - 7} h 14 v 14 h -14 z`)).join(' ')}
              fill="transparent"
              style={{ cursor: meterOn ? 'cell' : 'crosshair' }}
              data-holes={p.id}
              onPointerDown={(e) => {
                const pt = boardPoint(e)
                const hole = holeAt(p, pt.x, pt.y)
                if (!hole) return
                const r = { partId: p.id, term: hole }
                if (!meterOn) return startWire(e, r)
                e.stopPropagation()
                addProbe(r)
              }}
              onPointerMove={moveWire}
              onPointerUp={endWire}
              onPointerCancel={() => setPending(null)}
            />
          ))}
          {nearTarget && parts.some((p) => p.id === nearTarget.partId && p.type === 'breadboard') && (
            <circle cx={pointOf(nearTarget).x} cy={pointOf(nearTarget).y} r="9" fill="rgba(34,197,94,0.45)" stroke="#22c55e" strokeWidth="3" pointerEvents="none" />
          )}
          {parts.map((p) =>
            p.type !== 'breadboard' && TERMINALS[p.type].map((t) => {
              const pt = terminalPoint(p, t.name)
              const r = { partId: p.id, term: t.name }
              const isTarget = nearTarget && key(nearTarget) === key(r)
              return (
                <circle
                  key={key(r)}
                  cx={pt.x}
                  cy={pt.y}
                  r={isTarget ? dotSize + 3 : dotSize}
                  fill={isTarget ? 'rgba(34,197,94,0.45)' : 'transparent'}
                  stroke={isTarget ? '#22c55e' : 'none'}
                  strokeWidth="3"
                  className="hover:fill-green-300/50"
                  style={{ cursor: meterOn ? 'cell' : 'crosshair' }}
                  onPointerDown={(e) => {
                    if (!meterOn) return startWire(e, r)
                    e.stopPropagation()
                    addProbe(r)
                  }}
                  onPointerMove={moveWire}
                  onPointerUp={endWire}
                  onPointerCancel={() => setPending(null)}
                />
              )
            })
          )}

          {/* meter probes */}
          {meterOn &&
            probes.map((r, i) => {
              const pt = pointOf(r)
              return (
                <g key={i} pointerEvents="none">
                  <circle cx={pt.x} cy={pt.y} r="12" fill={i === 0 ? '#dc2626' : '#111827'} stroke="white" strokeWidth="3" />
                  <text x={pt.x} y={pt.y + 5} fontSize="14" fontWeight="bold" textAnchor="middle" fill="white">
                    {i === 0 ? '+' : '−'}
                  </text>
                </g>
              )
            })}
          </g>
        </svg>

        {/* phones: the 🔍 zoom buttons and the 🧰 tools button (right side of the board; on computers they are beside the parts) */}
        {compact && !hideCircuit && !(touch && pending) && ( // away while a finger lays a wire: they can cover a dot
          <div
            ref={zoomRef}
            className={`absolute z-10 gap-1.5 ${tidy && !phone ? 'flex top-3' : `top-1/2 -translate-y-1/2 ${short && (phone || qrHere) ? 'grid grid-cols-2' : 'flex flex-col'}`} ${
              !phone && !(tidy && !selected && !picked.length) && (showTools || selected || picked.length > 0) ? 'right-[17.25rem]' : 'right-2'
            }`}
          >
            {zoomButtons(zoomButton)}
            {phone && showTools && (
              <button
                onClick={() => setToolsOpen(!toolsOpen)}
                title="Tools: meter, sun, sensors"
                aria-label="Tools"
                className={`${zoomButton} ${toolsOpen ? 'ring-4 ring-amber-300' : ''}`}
              >
                🧰
              </button>
            )}
            {/* 📱 the QR code, in sight from the moment a phone mission opens, before the ESP32 is on the board */}
            {qrHere && <RealPhone look={zoomButton} built={hasPhone} onConnected={() => setToolsOpen(true)} />}
          </div>
        )}

        {/* in the real-life view the other round buttons are away: the QR code stays */}
        {hideCircuit && qrHere && (
          <div className="absolute right-2 top-1/2 z-10 -translate-y-1/2">
            <RealPhone look={zoomButton} built={hasPhone} onConnected={() => setToolsOpen(true)} />
          </div>
        )}

        {/* 👆 first time on a touch screen: how to move around the board (a bubble next to the ✋ button) */}
        {!hideCircuit && moveTip && !(phone && selected) && !moveMode && !tidy && !(touch && pending) && (
          <button
            onClick={closeMoveTip}
            className={`absolute z-10 rounded-2xl border-amber-300 bg-amber-50 text-left font-bold ${compact ? 'w-44 border-2 p-2 text-xs' : 'w-56 border-4 p-3 text-sm'} text-slate-700 shadow-xl ${
              !compact ? 'bottom-3 left-1/2 -translate-x-1/2' : 'top-1/2 -translate-y-1/2'
            } ${
              !compact ? '' : !phone && (showTools || selected || picked.length > 0) ? 'right-[20.5rem]' : short && (phone || qrHere) ? 'right-[6.75rem]' : 'right-14'
            }`}
          >
            <span className="block font-extrabold text-amber-700">👆 Move around the board</span>
            Use <b>two fingers</b> to move and zoom, or tap <b>✋</b> and drag with one finger.
            <span className="mt-1 block text-xs text-slate-400">Tap to close</span>
          </button>
        )}
        {/* ✋ move mode is on: say so, so a kid knows why parts won't move */}
        {!hideCircuit && moveMode && (
          <button
            onClick={() => setMoveMode(false)}
            className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-amber-400 px-4 py-2 text-sm font-extrabold text-amber-950 shadow-lg"
          >
            ✋ Moving the board · tap to build
          </button>
        )}

        {/* the world's name, tip and buttons (top-left of the board) */}
        {world && (
          <div className={`absolute z-10 flex flex-wrap items-center ${compact ? 'phone-pills left-2 top-2 max-w-[75%] gap-1' : 'left-3 top-3 max-w-[60%] gap-2'}`}>
            {showWorld ? (
              <>
                <span className="rounded-full bg-white/90 px-3 py-1 text-sm font-extrabold text-emerald-700 shadow">
                  {WORLD_INFO[world].name}
                  <span className="ml-2 hidden font-bold text-slate-500 lg:inline">{worldTip(world, parts.map((p) => p.type))}</span>
                </span>
                {realLife ? (
                  <button
                    onClick={() => setShowCircuit(!showCircuit)}
                    className={`rounded-full px-3 py-1 text-sm font-extrabold shadow ${hideCircuit ? 'bg-indigo-500 text-white hover:bg-indigo-600' : 'bg-emerald-500 text-white hover:bg-emerald-600'}`}
                    title={hideCircuit ? 'See the parts and wires again' : 'Go back to the real-life world'}
                  >
                    {hideCircuit ? '🔧 Show my circuit' : `Back to the ${WORLD_INFO[world].name}`}
                  </button>
                ) : (
                  <button
                    onClick={() => setWorldView(!worldView)}
                    className={`rounded-full px-3 py-1 text-sm font-extrabold shadow ${worldView ? 'bg-emerald-500 text-white' : 'bg-white/90 text-slate-600 hover:bg-white'}`}
                    title="Fade the parts and look at the world"
                  >
                    {worldView ? '🔧 Show my circuit' : '👀 Look at the world'}
                  </button>
                )}
              </>
            ) : (
              !running && (
                <span className="rounded-full bg-white/90 px-3 py-1 text-sm font-extrabold text-emerald-700 shadow">
                  {worldOff ? '🌍 The world is switched off.' : current ? `${WORLD_INFO[world].place} Press ▶ Start to see it!` : `Your parts belong in a ${WORLD_INFO[world].name}. Press ▶ Start to see it!`}
                </span>
              )
            )}
            <button
              onClick={() => {
                setWorldOff(!worldOff)
                setWorldView(false)
              }}
              className="rounded-full bg-white/90 px-3 py-1 text-sm font-extrabold text-slate-600 shadow hover:bg-white"
              title={worldOff ? 'Show the world when the circuit runs' : 'Never show the world: plain board'}
            >
              {worldOff ? '🌍 Turn world on' : '⬜ No world'}
            </button>
          </div>
        )}

        {/* darkness when the room light is turned down (only matters for light sensors) */}
        {hasLdr && (
          <div
            className="pointer-events-none absolute inset-0 bg-slate-950 transition-opacity"
            style={{ opacity: (1 - light) * 0.45 }}
          />
        )}

        {/* tools (bottom-right): the meter, the sun slider, the room's sensors, the phone and the car arena */}
        {showTools && (!phone || toolsOpen) && (
          <div
            ref={toolsRef}
            className={
              phone
                ? 'absolute inset-x-2 top-2 z-20 flex max-h-[60%] flex-col gap-2 overflow-y-auto'
                : 'absolute bottom-3 right-3 flex max-h-[calc(100%-1.5rem)] w-60 flex-col gap-2 overflow-y-auto'
            }
          >
            {phone && (
              <button onClick={() => setToolsOpen(false)} className="self-end rounded-full bg-white px-3 py-1 text-sm font-extrabold text-slate-600 shadow">
                ✕ Close tools
              </button>
            )}
            {meterOn && (
              <div className="rounded-2xl border-4 border-yellow-400 bg-yellow-300 p-3 shadow-lg">
                <div className="rounded-lg bg-lime-200 px-3 py-2 text-center font-mono text-3xl font-extrabold text-slate-800">
                  {reading === null ? '--.-- V' : `${reading.toFixed(2)} V`}
                </div>
                <p className="mt-2 text-sm font-bold text-slate-800">
                  {probes.length === 0 && 'Tap a terminal for the 🔴 red probe.'}
                  {probes.length === 1 && 'Now tap another terminal for the ⚫ black probe.'}
                  {probes.length === 2 && !running && 'Press ▶ Start to measure!'}
                  {probes.length === 2 && running && reading !== null &&
                    (measuredPart ? `Across the ${partName(measuredPart.type)}.` : 'Tap again to measure somewhere else.')}
                  {probes.length === 2 && running && reading === null && 'No battery to measure here.'}
                </p>
              </div>
            )}
            {hasLdr && !current?.lamp && (
              <div className="rounded-2xl border-4 border-orange-300 bg-orange-50 p-3 shadow-lg">
                <p className="text-sm font-extrabold text-orange-700">
                  {words.ldr && `${words.ldr.title}: `}
                  {light >= 0.7 ? '☀️ Sunny' : light >= 0.35 ? '⛅ Cloudy' : '🌙 Dark'} · sensor{' '}
                  {formatOhms(ldrOhms(light))}
                </p>
                <label className="mt-1 flex items-center gap-2 text-lg">
                  {words.ldr?.ends?.[0] ?? '🌑'}
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={light}
                    onChange={(e) => setLight(Number(e.target.value))}
                    className="w-full cursor-pointer accent-orange-500"
                  />
                  {words.ldr?.ends?.[1] ?? '☀️'}
                </label>
              </div>
            )}
            {parts.map(
              (p) =>
                p.design && (
                  <RoomSlider
                    key={p.id}
                    label={`${p.design.emoji} ${p.design.name}: ${KINDS[p.design.k].rest} → ${KINDS[p.design.k].active}`}
                    min={0}
                    max={1}
                    step={p.design.k === 'touch' ? 1 : 0.01}
                    value={p.sense ?? 0}
                    onChange={(sense) => updatePart(p.id, { sense })}
                    accent="accent-cyan-700"
                    border="border-cyan-300 bg-cyan-50"
                  />
                ),
            )}
            {!lab?.room && has('temp') && (
              <RoomSlider
                label={`${words.temp?.title ?? '🌡️ Room temperature'}: ${Math.round(room.temp)} °C ${words.temp ? '' : room.temp >= 30 ? '🥵' : room.temp <= 15 ? '🥶' : ''}`}
                min={words.temp?.range?.[0] ?? 0}
                max={words.temp?.range?.[1] ?? 45}
                step={1}
                value={room.temp}
                onChange={(temp) => setRoom({ temp })}
                accent="accent-rose-500"
                border="border-rose-300 bg-rose-50"
              />
            )}
            {!lab?.room && has('distance') && (
              <RoomSlider
                label={`${words.distance?.title ?? '📏 Hand distance'}: ${Math.round(room.distance)} cm`}
                min={2}
                max={200}
                step={1}
                value={room.distance}
                onChange={(distance) => setRoom({ distance })}
                accent="accent-sky-500"
                border="border-sky-300 bg-sky-50"
              />
            )}
            {!lab?.room && has('soil') && (
              <RoomSlider
                label={words.soil ? `${words.soil.title}: ${Math.round(room.moisture * 100)}%` : `🌱 Soil: ${Math.round(room.moisture * 100)}% wet ${room.moisture < 0.3 ? '(dry!)' : ''}`}
                min={0}
                max={1}
                step={0.01}
                value={room.moisture}
                onChange={(moisture) => setRoom({ moisture })}
                accent="accent-yellow-600"
                border="border-yellow-300 bg-yellow-50"
              />
            )}
            {!lab?.room && (has('pir') || has('sound')) && (
              <div className="flex gap-2">
                {has('pir') && (
                  <button
                    onClick={() => setRoom({ motion: !room.motion })}
                    className={`flex-1 rounded-2xl border-4 px-2 py-2 text-sm font-extrabold shadow ${
                      room.motion ? 'border-lime-500 bg-lime-300' : 'border-lime-300 bg-lime-50'
                    }`}
                  >
                    {words.pir ? (room.motion ? words.pir.off : words.pir.on) : `🚶 ${room.motion ? 'Someone is there' : 'Walk past'}`}
                  </button>
                )}
                {has('sound') && (
                  <button
                    onClick={clap}
                    className={`flex-1 rounded-2xl border-4 px-2 py-2 text-sm font-extrabold shadow ${
                      room.sound >= 0.5 ? 'border-purple-500 bg-purple-300' : 'border-purple-300 bg-purple-50'
                    }`}
                  >
                    {words.sound?.on ?? '👏 Clap!'}
                  </button>
                )}
              </div>
            )}
            <SensorControls types={NEW_SENSORS.filter((t) => has(t) && !lab?.room)} words={current?.words} materials={current?.materials} cards={current?.cards} />
            {has('car') && <CarArena car={runtime.car} powered={running && parts.some((p) => p.type === 'car' && sim.powered.has(p.id))} onReset={runtime.resetCar} />}
            {((boardType === 'esp32' && (programInfo.usesPhone || current?.phone)) || qrTablet) && (
              <div>
                <Phone
                  link={phoneLink}
                  connected={running && programInfo.usesPhone}
                  switches={programInfo.phoneSwitches}
                  holds={programInfo.phoneHolds}
                  sliders={programInfo.phoneSliders}
                  shows={runtime.out.phone}
                  notes={runtime.out.notes}
                  inputs={runtime.phone}
                  onInput={runtime.setPhoneInput}
                />
                <RealPhone built={hasPhone} />
              </div>
            )}
          </div>
        )}

        {/* Ohm's law card (top-left while the circuit runs) */}
        {/* full screen: a small mission pill instead of the top bar */}
        {focus && (
          <div
            ref={pillRef}
            className="absolute left-1/2 top-3 z-10 flex -translate-x-1/2 items-center gap-3 rounded-full border-4 border-yellow-300 bg-yellow-50 px-4 py-1 shadow-lg"
          >
            <span className="whitespace-nowrap text-sm font-extrabold text-amber-700">
              {current ? `⭐ ${current.title} · ${doneCount}/${steps.length}` : '🎨 Free Build'}
            </span>
            {missionDone && !mustTry && !tryNow && !taskNow && (
              <button
                onClick={watchLesson}
                className="whitespace-nowrap rounded-full bg-green-500 px-3 py-1 text-sm font-extrabold text-white hover:bg-green-400"
              >
                🎓 Lesson & next ➜
              </button>
            )}
            <button onClick={toggleMute} title={muted ? 'Sound on' : 'Mute the buzzer'}>
              {muted ? '🔇' : '🔊'}
            </button>
            <button onClick={toggleFocus} title="Leave full screen" className="font-extrabold text-slate-500 hover:text-slate-800">
              ✕
            </button>
          </div>
        )}

        {showOhm && info && !hideCircuit && (
          <div ref={ohmRef} className={`pointer-events-none absolute left-3 top-3 rounded-2xl border-4 border-amber-300 bg-amber-50 p-3 text-sm font-bold text-slate-700 shadow ${compact ? 'phone-box w-48' : 'w-64'}`}>
            <p className="text-base font-extrabold text-amber-700">⚡ Ohm's law: I = V ÷ R</p>
            <p className="mt-1">
              Battery {info.volts} V − LED {info.ledDrop.toFixed(1)} V
            </p>
            <p>V left = {push.toFixed(1)} V</p>
            <p>{resistanceLine}</p>
            {info.layout === 'series' && (
              <p className="text-xs text-sky-600">➕ in a row (series): resistances add up</p>
            )}
            {info.layout === 'parallel' && (
              <p className="text-xs text-sky-600">➗ side by side (parallel): total gets smaller</p>
            )}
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
        {picked.length > 0 && !hideCircuit && (
          <div className={`${phone ? 'absolute bottom-2 left-2 right-14 z-20 max-w-sm' : 'absolute right-3 top-3 z-10 w-64'} ${compact ? 'phone-box' : ''} rounded-2xl border-4 border-sky-300 bg-white p-3 shadow-lg`}>
            <CloseX onClick={() => setPicked([])} label="Close this box" className="float-right ml-2" />
            <p className="font-extrabold text-slate-700">☑️ {picked.length} parts selected</p>
            <p className="mt-1 text-xs font-bold text-slate-500">Their wires go too. Shift/Ctrl-click a part to add or remove it.</p>
            <div className="mt-3 flex gap-2">
              <button onClick={() => setPicked([])} className="flex-1 rounded-full bg-slate-100 py-2 font-extrabold text-slate-600 hover:bg-slate-200">
                Cancel
              </button>
              <button onClick={deletePicked} className="flex-1 rounded-full bg-rose-100 py-2 font-extrabold text-rose-600 hover:bg-rose-200">
                🗑️ Delete all
              </button>
            </div>
          </div>
        )}
        {selected && !hideCircuit && (
          <div
            ref={inspectorRef}
            className={`${
              phone ? 'absolute bottom-2 left-2 right-14 z-20 max-w-sm' : `absolute top-3 w-64 ${!infoLeft ? 'right-3' : showOhm && info ? 'left-72' : 'left-3'}`
            } ${compact ? 'phone-box' : ''} max-h-[calc(100%-1rem)] overflow-y-auto rounded-2xl border-4 border-sky-300 bg-white p-3 shadow-lg`}
          >
            {/* tapping the part (or wire) again opens the box again */}
            <CloseX onClick={() => select(null)} label="Close this box" className="sticky top-0 z-10 float-right ml-2" />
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
                {tryStage === 'do' && tryNow?.change.turn && (
                  <button onClick={() => useCircuit.setState(turnLeds(parts, wires))} className="mt-2 w-full rounded-full bg-amber-300 py-2 font-extrabold text-amber-950 hover:bg-amber-200">
                    🔄 Turn around
                  </button>
                )}
              </>
            )}

            {selPart?.type === 'resistor' && (
              <>
                <p className="font-extrabold text-slate-700">〰️ Resistance</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {resistorChoices.map((v) => (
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
                  {resistorChoices.length === 1
                    ? `Only ${formatOhms(resistorChoices[0])} resistors in this mission!`
                    : 'Bigger resistance = less current = softer glow.'}
                </p>
              </>
            )}

            {selPart?.type === 'switch' && (
              <>
                <p className="font-extrabold text-slate-700">🔘 Switch</p>
                <button
                  onClick={() => updatePart(selPart.id, { closed: !selPart.closed })}
                  className={`mt-2 w-full rounded-full py-2 font-extrabold text-white ${
                    selPart.closed ? 'bg-green-500 hover:bg-green-400' : 'bg-rose-500 hover:bg-rose-400'
                  }`}
                >
                  {selPart.closed ? 'ON (closed) · tap to turn OFF' : 'OFF (open) · tap to turn ON'}
                </button>
                <p className="mt-2 text-xs font-bold text-slate-500">Tip: you can also just tap the switch on the board.</p>
              </>
            )}

            {selPart?.type === 'button' && (
              <>
                <p className="font-extrabold text-slate-700">🔴 Push button</p>
                <button
                  onPointerDown={() => updatePart(selPart.id, { pressed: true })}
                  onPointerUp={() => updatePart(selPart.id, { pressed: false })}
                  onPointerLeave={() => updatePart(selPart.id, { pressed: false })}
                  className={`mt-2 w-full select-none rounded-full py-2 font-extrabold text-white ${
                    selPart.pressed ? 'bg-green-500' : 'bg-red-500 hover:bg-red-400'
                  }`}
                >
                  {selPart.pressed ? 'PRESSED · connected!' : 'Hold me down'}
                </button>
                <p className="mt-2 text-xs font-bold text-slate-500">
                  It only connects while you hold it. Let go and it springs back. Tip: hold the button on the board too!
                </p>
              </>
            )}

            {selPart?.type === 'buzzer' && (
              <>
                <p className="font-extrabold text-slate-700">🔔 Buzzer</p>
                <p className="mt-2 text-sm font-bold text-slate-600">
                  {loudnessOf(selPart.id) > 0 ? 'Bzzzz! It is buzzing.' : 'Quiet right now.'}
                </p>
                <p className="mt-1 text-xs font-bold text-slate-500">
                  Like an LED it works one way only: battery + to the red + leg. It needs about 1.5 V to buzz.
                  {muted && ' (Sound is muted: press 🔇 at the top.)'}
                </p>
              </>
            )}

            {selPart && isLabPart(selPart.type) && current?.lab && (
              <p className="font-bold text-slate-600">
                {current.lab.part.emoji} {current.lab.part.help}
              </p>
            )}
            {selPart && PART_HELP[selPart.type] && (
              <>
                <p className="font-extrabold text-slate-700">{PART_HELP[selPart.type]!.title}</p>
                <p className="mt-1 text-xs font-bold text-slate-500">
                  {PART_HELP[selPart.type]!.text.replace('{power}', boardType ? BOARDS[boardType].power : '5V')}
                </p>
                {selPart.type === 'motor' && running && (
                  <p className="mt-1 text-sm font-bold text-slate-600">
                    {sim.motors.has(selPart.id) ? `Spinning at ${Math.round(Math.abs(sim.motors.get(selPart.id)!) * 100)}% speed` : 'Not spinning'}
                  </p>
                )}
                {isBoard(selPart.type) && (
                  <button
                    onClick={() => {
                      setLabTab('code')
                      setLabTab('code')
              setCodeOpen(true)
                    }}
                    className="mt-2 w-full rounded-full bg-indigo-500 py-1.5 text-sm font-extrabold text-white hover:bg-indigo-400"
                  >
                    🧩 Open the code
                  </button>
                )}
              </>
            )}

            {selPart?.type === 'pot' && (
              <>
                <p className="font-extrabold text-slate-700">🎛️ Knob: {Math.round((selPart.knob ?? 0.5) * 100)}%</p>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={selPart.knob ?? 0.5}
                  onChange={(e) => updatePart(selPart.id, { knob: Number(e.target.value) })}
                  className="mt-2 w-full cursor-pointer accent-violet-500"
                />
                <p className="mt-1 text-xs font-bold text-slate-500">
                  Left leg to middle leg: {formatOhms((selPart.ohms ?? 10000) * (selPart.knob ?? 0.5))}
                  <br />
                  Middle leg to right leg: {formatOhms((selPart.ohms ?? 10000) * (1 - (selPart.knob ?? 0.5)))}
                </p>
              </>
            )}

            {selPart?.type === 'ldr' && (
              <>
                <p className="font-extrabold text-slate-700">🌞 Light sensor: {formatOhms(ldrOhms(light))}</p>
                <p className="mt-2 text-xs font-bold text-slate-500">
                  More light = less resistance. Use the sun slider in the corner to change the light.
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
              <p className="font-extrabold text-slate-700">〰️ Wire selected</p>
            )}

            <div className="mt-3 flex gap-2">
              {selPart && (
                <button
                  onClick={() => rotate(selPart.id)}
                  title="Rotate (or press R)"
                  className="flex-1 rounded-full bg-sky-100 py-2 font-extrabold text-sky-700 hover:bg-sky-200"
                >
                  ↻ Rotate
                </button>
              )}
              {selected.kind === 'wire' && (
                <button onClick={() => tidyWire(selected.id)} title="Make this wire neat" className="flex-1 whitespace-nowrap rounded-full bg-sky-100 px-2 py-2 font-extrabold text-sky-700 hover:bg-sky-200">
                  ✨ Clean wire
                </button>
              )}
              <button
                onClick={removeSelected}
                title="Delete (or press the Delete key)"
                className="flex-1 rounded-full bg-rose-100 py-2 font-extrabold text-rose-600 hover:bg-rose-200"
              >
                🗑️ Delete
              </button>
            </div>
            {!compact && <p className="mt-2 text-[11px] font-bold text-slate-400">Tip: drag a box on the empty board to pick many parts at once.</p>}
          </div>
        )}

        {/* Volt + speech bubble (pointer-events-none so it never blocks dragging) */}
        {/* (on an upright phone the part's settings sit here instead, while a part is picked) */}
        {!(phone && (selected || picked.length > 0) && !hideCircuit) && (
        <div ref={voltRef} className="pointer-events-none absolute bottom-3 left-3 flex items-end gap-2">
          <button
            onClick={() => setVoltMin(!voltMin)}
            title={voltMin ? 'Show Volt' : 'Hide Volt (click again to bring him back)'}
            className="pointer-events-auto relative shrink-0 rounded-full transition hover:scale-105"
          >
            <Mascot happy={flowing} small={voltMin || compact} />
            {voltMin && (
              <span className="absolute -right-1 -top-1 rounded-full bg-amber-400 px-1.5 text-xs shadow">💬</span>
            )}
          </button>
          {!voltMin && (
          <div
            className={`relative rounded-2xl rounded-bl-none border-4 font-bold text-slate-700 shadow ${
              compact ? 'phone-box phone-talk mb-3 max-w-[min(20rem,calc(100vw-9.25rem))]' : 'mb-10 max-w-sm px-4 py-2 text-base'
            } ${hint ? 'border-yellow-300 bg-yellow-50' : 'border-sky-300 bg-white'}`}
          >
            {/* Volt stays, small: a click on him brings his box back */}
            <CloseX onClick={() => setVoltMin(true)} label="Close Volt's box (click Volt to open it again)" className="pointer-events-auto absolute -right-3 -top-3" />
            {exploring && (
              <p className="mb-1 text-xs font-extrabold uppercase tracking-wide text-green-600">
                🔧 Explore mode · click “{demo ? '🎓 Lesson' : 'Lesson & next ➜'}” at the top when you're ready
              </p>
            )}
            {taskNow && taskStage === 'do' ? (
              <ExploreBox key={taskNo} t={taskNow} no={taskNo} of={tasks!.list.length} seen={taskSeen} warning={sim.shorted || (running && !taskDone && (sim.baseTooMuch || anyBurnt || anyDim)) ? message : null} onShow={showTask} />
            ) : tryNow && tryStage === 'do' ? (
              <TryTask
                key={tryNo}
                t={tryNow}
                no={tryNo}
                of={tries!.list.length}
                seen={trySeen}
                warning={sim.shorted || (anyBurnt && tryNow.then !== 'pop') || (running && !!runtime.view.error) ? message : null}
                onHelp={doTryForMe}
              />
            ) : hint ? (
              <>
                {/* 💡 a hint: for a mistake (right away) or after 2 minutes stuck */}
                <p className="text-sm font-extrabold text-amber-700">{hint.title}</p>
                {hint.text}
                {(ringParts.length > 0 || ringTerms.length > 0) && (
                  <p className="mt-1 text-xs font-bold text-amber-600">{hideCircuit ? '🔦 Press 🔧 Show my circuit to see the yellow ring.' : '🔦 Look at the yellow ring on the board.'}</p>
                )}
                <button onClick={closeHint} className="pointer-events-auto mt-2 block rounded-full bg-amber-400 px-4 py-1 text-sm font-extrabold text-white shadow hover:bg-amber-500">
                  Got it 👍
                </button>
              </>
            ) : (
              message
            )}
            {(codeNext || (tryStage === 'do' && !!tryNow?.change.program && !running)) && !codeOpen && (
              <button onClick={() => {
                      setLabTab('code')
                      setCodeOpen(true)
                    }} className="pointer-events-auto mr-1 mt-1 rounded-full bg-indigo-500 px-3 py-1 text-sm font-extrabold text-white shadow hover:bg-indigo-400">
                🧩 Open the code
              </button>
            )}
            {current && !onMyOwn && !missionDone && GUIDES[current.id] && !showingHelp && !fixing && (
              <button
                onClick={askHelp}
                className="pointer-events-auto mt-2 mr-2 inline-block rounded-full bg-amber-400 px-3 py-1 text-sm font-extrabold text-white shadow hover:bg-amber-500"
              >
                💡 Help me
              </button>
            )}
            {solution && !missionDone && (
              <button
                onClick={openHelp}
                className="pointer-events-auto mt-2 block rounded-full bg-amber-300 px-3 py-1 text-sm font-extrabold text-amber-900 shadow hover:bg-amber-200"
              >
                💡 Code help
              </button>
            )}
            {exploring && tries && (demo || triesLeft || completed.includes(current!.id)) && (
              <button onClick={startTries} className="pointer-events-auto mr-2 mt-2 block rounded-full bg-green-700 px-3 py-1 text-sm font-extrabold text-white shadow hover:bg-green-600">
                🔬 Experiments
              </button>
            )}
            {exploring && ideas.length > 1 && (
              <button
                onClick={() => setIdeaIndex(ideaIndex + 1)}
                className="pointer-events-auto mt-2 block rounded-full bg-amber-100 px-3 py-1 text-sm font-extrabold text-amber-700 hover:bg-amber-200"
              >
                💡 Another idea ({(ideaIndex % ideas.length) + 1}/{ideas.length})
              </button>
            )}
          </div>
          )}
        </div>
        )}

        {wireMenu && (
          <div data-wire-menu role="menu" style={{ left: wireMenu.x, top: wireMenu.y }} className="fixed z-50 rounded-2xl border-4 border-sky-300 bg-white p-1 shadow-xl">
            <button role="menuitem" onClick={() => tidyWire(wireMenu.id)} className="whitespace-nowrap rounded-xl px-4 py-2 font-extrabold text-sky-700 hover:bg-sky-100">
              ✨ Clean wire
            </button>
          </div>
        )}
        {helpOpen && helpStep.for === helpFor && solution && boardType && (
          <CodeHelp
            goal={codeGoal}
            solution={solution}
            program={program}
            board={boardType}
            lang={lang}
            phoneLink={phoneLink}
            onUse={() => {
              applyAnswer()
              setCodeOpen(true)
            }}
            step={helpStep}
            work={myWork}
            onNext={nextHint}
            teacher={!!demo}
            seen={inClass}
            onClose={closeHelp}
          />
        )}
        {question && (
          <VoltAsks
            q={question}
            onTry={(right) => noteAnswer(right, question.about)}
            onDone={() => setQuestion(null)}
          />
        )}

        {tries && tryStage === 'guess' && (
          <TryGuess
            key={tryNo}
            tries={tries}
            no={tryNo}
            onGuess={(g) => {
              setGuess(g)
              setTryStage('do')
            }}
            onExit={demo ? () => setTryStage(null) : exitToMenu}
          />
        )}
        {tries && tryStage === 'seen' && <TrySeen key={tryNo} tries={tries} no={tryNo} guess={guess} onNext={nextTry} />}

        {taskNow && taskStage === 'seen' && <ExploreWhy key={`why-${taskNo}`} t={taskNow} no={taskNo} of={tasks!.list.length} onNext={nextTask} />}

        {/* 🔧 it works: now the explore tasks */}
        {missionDone && popup === 'open' && !showLesson && mustExplore && (
          <div className="fixed inset-0 z-40 flex overflow-y-auto bg-sky-900/40 p-4">
            <div className="m-auto flex w-full max-w-md flex-col items-center rounded-3xl border-4 border-yellow-300 bg-white p-6 text-center shadow-2xl">
              <Mascot happy />
              <h2 className="mt-2 text-3xl font-extrabold text-sky-700">🎉 It works!</h2>
              <p className="mt-2 text-lg font-bold text-slate-600">
                Now {taskNo ? `${tasks!.list.length - taskNo} more` : tasks!.list.length} explore task{tasks!.list.length - taskNo === 1 ? '' : 's'} on your board. Do {tasks!.list.length - taskNo === 1 ? 'it' : 'them all'} to get your star ⭐
              </p>
              <button onClick={startTasks} autoFocus className="mt-5 rounded-full bg-green-700 px-6 py-3 text-lg font-extrabold text-white shadow hover:bg-green-600">
                🔧 Start the tasks ➜
              </button>
            </div>
          </div>
        )}

        {/* 🔬 it works: now the experiments */}
        {missionDone && popup === 'open' && !showLesson && mustTry && !mustExplore && (
          <div className="fixed inset-0 z-40 flex overflow-y-auto bg-sky-900/40 p-4">
            <div className="m-auto flex w-full max-w-md flex-col items-center rounded-3xl border-4 border-yellow-300 bg-white p-6 text-center shadow-2xl">
              <Mascot happy />
              <h2 className="mt-2 text-3xl font-extrabold text-sky-700">🎉 It works!</h2>
              <p className="mt-2 text-lg font-bold text-slate-600">
                Now be a scientist: {tryNo ? `${tries!.list.length - tryNo} more` : tries!.list.length} small experiment{tries!.list.length - tryNo === 1 ? '' : 's'}. Guess first, then try it!
              </p>
              <button onClick={startTries} autoFocus className="mt-5 rounded-full bg-green-700 px-6 py-3 text-lg font-extrabold text-white shadow hover:bg-green-600">
                🔬 Start the experiments ➜
              </button>
            </div>
          </div>
        )}

        {/* mission complete: keep exploring, or watch the lesson? */}
        {useFilm && (filmOn || filmDue) && <UseFilm load={useFilm} onEnd={endFilm} />}
        {missionDone && popup === 'open' && !showLesson && !mustTry && !filmDue && !filmOn && (
          <div className="fixed inset-0 z-40 flex overflow-y-auto bg-sky-900/40 p-4">
            <div className="m-auto flex w-full max-w-md flex-col items-center rounded-3xl border-4 border-yellow-300 bg-white p-6 text-center shadow-2xl">
              <Mascot happy />
              <h2 className="mt-2 text-3xl font-extrabold text-sky-700">{tries && !demo && !completed.includes(current!.id) ? '🔬 All experiments done!' : tasks && !demo ? '⭐ You did it all!' : '🎉 Mission complete!'}</h2>
              {goal && !!toGoal && <p className="mt-2 rounded-full bg-amber-100 px-4 py-1 text-lg font-extrabold text-amber-900">{goal.emoji} {goalWords(goal, toGoal)}</p>}
              <p className="mt-2 text-lg font-bold text-slate-600">
                {onMyOwn ? 'You built it without any help. That counts for skipping this part!' : demo ? 'Keep showing the circuit, or watch the lesson together?' : tries ? 'Now the short lesson and 5 “What if?” questions. Then the mission is yours!' : tasks ? 'The mission is yours. Now watch the short lesson.' : 'You did it! Do you want to keep playing with your circuit, or watch the lesson and move on?'}
                {ideas.length > 0 && !tries && !tasks && ' Volt has some fun experiments for you to try!'}
              </p>
              {useFilm && (
                <button onClick={() => setFilmOn(true)} className="mt-4 rounded-full bg-violet-100 px-5 py-2 font-extrabold text-violet-800 shadow hover:bg-violet-200">
                  🎬 {demo ? 'Show the film: where is it used?' : 'Watch the film again'}
                </button>
              )}
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {/* (where the explore tasks must be done, there is nothing left to choose) */}
                {(demo || !(tasks || (tries && PATH.findIndex((p) => p.id === current!.id) < PATH.findIndex((p) => p.id === CHAPTERS[2].from)))) && (
                  <button
                    onClick={keepExploring}
                    className="rounded-full bg-sky-100 px-5 py-3 font-extrabold text-sky-700 shadow hover:bg-sky-200"
                  >
                    🔧 Keep exploring
                  </button>
                )}
                <button
                  onClick={onMyOwn ? exitToMenu : watchLesson}
                  className="rounded-full bg-green-500 px-5 py-3 font-extrabold text-white shadow hover:bg-green-400"
                >
                  {onMyOwn ? '⬅ Back to my course' : demo ? '🎓 Watch the lesson' : tries ? '🎓 Lesson & quiz ➜' : '🎓 Watch the lesson & continue ➜'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* the 🧩 Code panel, beside the board */}
      {codeOpen && (
        <aside
          className={
            phone
              ? 'fixed inset-x-0 bottom-0 z-30 flex flex-col gap-1.5 rounded-t-3xl bg-indigo-200/95 p-1.5 shadow-2xl'
              : short
                ? 'fixed inset-y-0 right-0 z-30 flex flex-col gap-1.5 bg-indigo-200/95 p-1.5 shadow-2xl'
                : 'relative shrink-0'
          }
          style={phone ? { height: codeTall ? '92dvh' : '62dvh' } : short ? { width: 'min(60vw, 560px)' } : { width: codeWidth }}
        >
          {/* phones: the code slides over the board; a bar to peek at the board or make it bigger */}
          {compact && (
            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={() => setCodeOpen(false)}
                className="rounded-full bg-white px-3 py-1.5 text-sm font-extrabold text-slate-700 shadow"
              >
                🔌 See the board
              </button>
              {phone && (
                <button
                  onClick={() => setCodeTall(!codeTall)}
                  className="ml-auto rounded-full bg-white px-3 py-1.5 text-sm font-extrabold text-slate-700 shadow"
                >
                  {codeTall ? '▼ Smaller' : '▲ Bigger'}
                </button>
              )}
            </div>
          )}
          {compact ? null : (
          /* drag the left edge to make the code wider (never narrower than the start size) */
          <div
            title="Drag to make the code area wider"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              widthDrag.current = { x: e.clientX, w: codeWidth }
            }}
            onPointerMove={(e) => {
              if (!widthDrag.current) return
              const max = Math.max(CODE_MIN, window.innerWidth - 420) // keep some board visible
              setCodeWidth(Math.min(max, Math.max(CODE_MIN, widthDrag.current.w + widthDrag.current.x - e.clientX)))
            }}
            onPointerUp={() => {
              widthDrag.current = null
              localStorage.setItem('code-width', String(codeWidth))
            }}
            className="group absolute -left-2.5 top-0 z-20 flex h-full w-3 cursor-ew-resize items-center justify-center"
          >
            <span className="h-16 w-1.5 rounded-full bg-indigo-300 transition group-hover:h-24 group-hover:bg-indigo-500" />
          </div>
          )}
          <div className={labCode || ready ? `flex flex-col gap-1.5 ${compact ? 'min-h-0 flex-1' : 'h-full'}` : compact ? 'min-h-0 flex-1' : 'h-full'}>
          {labCode && (
            <div className="flex shrink-0 gap-1.5" role="tablist">
              {([['lab', '🔬 Experiment'], ['code', '🧩 Code']] as const).map(([tab, name]) => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={labTab === tab}
                  onClick={() => setLabTab(tab)}
                  className={`flex-1 rounded-full py-1.5 text-sm font-extrabold shadow transition ${labTab === tab ? 'bg-sky-500 text-white' : 'bg-white text-slate-700 hover:bg-sky-50'} ${tab === 'code' && codeNext && labTab !== 'code' ? 'animate-pulse ring-4 ring-amber-400' : ''}`}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
          {ready && !(lab && labTab !== 'code') && (
            <div className="mb-1.5 flex shrink-0 items-center gap-2 rounded-xl bg-emerald-50 px-3 py-1 text-sm font-extrabold text-emerald-900 ring-1 ring-emerald-300">
              <span className="min-w-0 flex-1">{isBugHunt(current!) ? '🐞 Find the mistake in this code' : '⌨️ The code is ready. Build the circuit!'}</span>
              <button type="button" disabled={running} onClick={putCodeBack} className="shrink-0 rounded-full bg-emerald-600 px-3 py-1 text-white transition active:scale-95 disabled:opacity-40">
                {isBugHunt(current!) ? '✅ Repaired code' : '↺ Put the code back'}
              </button>
            </div>
          )}
          <div className={labCode || ready ? 'min-h-0 flex-1' : 'contents'}>
          {lab && !(labCode && labTab === 'code') ? (
            <LabPanel
              lab={lab}
              s={labState}
              view={{ running, ...labPower }}
              done={missionDone}
              set={setLab}
              code={labCode ? { ready: facts.includes('typedOk') && facts.includes('code'), serial: runtime.out.serial, trouble: runtime.view.error ?? runtime.view.runError, open: () => setLabTab('code') } : undefined}
              onRun={setRunning}
              onClose={() => setCodeOpen(false)}
            />
          ) : lang === 'code' ? (
            <CodeEditor
              board={boardType ?? null}
              code={code}
              onChange={setCode}
              view={runtime.view}
              running={running}
              onRun={(go) => {
                if (go && helpOpen) closeHelp()
                setRunning(go)
                // phones: ▶ from the code shows the board, so you see what your code does
                if (go && labCode && !runtime.stepping) setLabTab('lab')
                else if (go && compact && !runtime.stepping) setCodeOpen(false)
              }}
              trace={traceNow}
              free={!!demo}
              onTyped={(line) => {
                if (!demo) setQuestion(lineQuestion(line, `${code}\n${traceNow?.lines.join('\n') ?? ''}`))
              }}
              serial={runtime.out.serial}
              onSend={runtime.sendSerial}
              stepping={runtime.stepping}
              onStepping={runtime.setStepping}
              onStep={() => {
                runtime.step()
                addFlags(['stepped'])
              }}
              onSwitch={current?.code === undefined ? () => setLang('blocks') : undefined}
              onClose={() => setCodeOpen(false)}
            />
          ) : (
            <CodePanel
              board={boardType ?? null}
              program={program}
              onChange={(p) => writeAs('k', () => setProgram(p))}
              serial={runtime.out.serial}
              running={running}
              phoneLink={phoneLink}
              onClose={() => setCodeOpen(false)}
              onTypeCode={() => {
                // start the typed code from the blocks, so nothing is lost
                if (code === EMPTY_SKETCH && blockInfo.count > 0) setCode(programToCode(program, boardType ?? 'arduino', phoneLink))
                setLang('code')
              }}
            />
          )}
          </div>
          </div>
        </aside>
      )}
      </div>

      {/* bottom toy-shelf */}
      <footer className={`flex items-center justify-between ${compact ? 'gap-2 px-2 py-1.5' : 'gap-3 px-3 py-2'}`}>
        <div className={`flex min-w-0 flex-col ${compact ? 'flex-1 gap-1.5' : 'gap-2'}`}>
        {sandbox && (
          // phones: one row you swipe sideways
          <div className={`flex gap-1.5 ${compact ? 'no-scrollbar flex-nowrap overflow-x-auto' : 'flex-wrap'}`}>
            {SHELF_CATS.map((c) => (
              <button
                key={c.id}
                onClick={() => setShelfCat(c.id)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-sm font-extrabold shadow transition ${
                  shelfCat === c.id ? 'bg-yellow-300 text-slate-900 ring-2 ring-white' : 'bg-white/15 text-sky-100 hover:bg-white/25'
                }`}
              >
                {c.emoji} {c.name}
              </button>
            ))}
            {/* 🧩 next to Boards; on a phone it stays in sight while the row is swiped */}
            <button
              onClick={() => setCodeOpen(!codeOpen)}
              aria-pressed={codeOpen}
              title="Write code for your board"
              className={`shrink-0 whitespace-nowrap rounded-full py-1 text-sm font-extrabold shadow ring-2 ring-inset ring-white transition ${compact ? 'sticky right-0 px-3' : 'px-4'} ${
                codeOpen ? 'bg-indigo-300 text-slate-900' : 'bg-indigo-500 text-white hover:bg-indigo-400'
              }`}
            >
              🧩 Code
            </button>
          </div>
        )}
        <div className={`flex gap-2 ${compact ? 'no-scrollbar flex-nowrap overflow-x-auto py-1' : 'flex-wrap'}`}>
          {/* 🔬 first, so it is in sight on a phone */}
          {lab && (
            <button
              onClick={() => openPanel('lab')}
              className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl border-4 text-slate-800 shadow-lg transition hover:-translate-y-1 active:scale-95 ${
                compact ? 'h-11 px-2.5' : 'h-14 px-4'
              } ${codeOpen && labTab === 'lab' ? 'border-sky-500 bg-sky-300' : 'border-white bg-sky-100 hover:bg-sky-200'}`}
            >
              <span className="text-2xl">🔬</span>
              <span className="font-extrabold">Experiment</span>
            </button>
          )}
          {shelf.map((s) => (
            <button
              key={s.type}
              onClick={() => add(s.type)}
              className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl border-4 border-white text-slate-800 shadow-lg transition hover:-translate-y-1 active:scale-95 ${
                compact ? 'h-11 px-2.5' : shelfAll.length > 4 ? 'h-12 px-3' : 'h-14 px-4'
              } ${s.color}`}
            >
              <span className="text-2xl">{s.type === 'transistor' ? <TransistorIcon /> : s.emoji}</span>
              <span className="font-extrabold">{s.name}</span>
            </button>
          ))}
          {/* 🧪 the sensors this student invented */}
          {sandbox && labOpen && shelfCat === 'sensors' && !demo &&
            ownSensors.map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  setInfoLeft(false)
                  const id = addMySensor(s)
                  setTimeout(() => relocate(id, true), 80)
                }}
                className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl border-4 border-white bg-cyan-200 text-slate-800 shadow-lg transition hover:-translate-y-1 hover:bg-cyan-100 active:scale-95 ${compact ? 'h-11 px-2.5' : 'h-12 px-3'}`}
              >
                <span className="text-2xl">{s.emoji}</span>
                <span className="font-extrabold">{s.name}</span>
              </button>
            ))}
          {codeAvailable && !sandbox && (
            <button
              onClick={() => (labCode ? openPanel('code') : setCodeOpen(!codeOpen))}
              title="Write code for your board with blocks"
              className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl border-4 text-slate-800 shadow-lg transition hover:-translate-y-1 active:scale-95 ${
                compact ? 'h-11 px-2.5' : shelfAll.length > 4 ? 'h-12 px-3' : 'h-14 px-4'
              } ${codeOpen && (!labCode || labTab === 'code') ? 'border-indigo-500 bg-indigo-300' : 'border-white bg-indigo-100 hover:bg-indigo-200'} ${codeNext && !codeOpen ? 'animate-pulse ring-4 ring-amber-400' : ''}`}
            >
              <span className="text-2xl">🧩</span>
              <span className="font-extrabold">Code</span>
            </button>
          )}
          {(sandbox || current?.meter) && (
            <button
              onClick={toggleMeter}
              title="Measure voltage: tap two terminals"
              className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl border-4 text-slate-800 shadow-lg transition hover:-translate-y-1 active:scale-95 ${
                compact ? 'h-11 px-2.5' : shelfAll.length > 4 ? 'h-12 px-3' : 'h-14 px-4'
              } ${meterOn ? 'border-yellow-500 bg-yellow-300' : 'border-white bg-yellow-100 hover:bg-yellow-200'}`}
            >
              <span className="text-2xl">📟</span>
              <span className="font-extrabold">{meterOn ? 'Meter ON' : 'Meter'}</span>
            </button>
          )}
          {!compact && !hideCircuit && (
            <div role="group" aria-label="Zoom and move the board" className="flex shrink-0 items-center gap-1 self-center rounded-full bg-white/15 px-1.5 py-1">
              {zoomButtons(smallZoom)}
            </div>
          )}
        </div>
        </div>

        <div className={`flex shrink-0 items-center ${compact ? 'gap-2' : 'gap-3'}`}>
          <button
            onClick={removeLast}
            disabled={historyCount === 0}
            aria-label="Clear"
            title="Take away the last thing you added"
            className={`rounded-full bg-white font-extrabold text-slate-600 shadow hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 ${
              compact ? 'h-11 w-11' : 'px-4 py-2.5'
            }`}
          >
            🗑️{!compact && ' Clear'}
          </button>
          <button
            onClick={() => {
              if (!running && helpOpen) closeHelp()
              setRunning(!running)
            }}
            className={`rounded-full font-extrabold text-white shadow-lg transition active:scale-95 ${compact ? 'px-5 py-2.5 text-base' : 'px-7 py-3 text-lg'} ${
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
          key={step}
          lesson={current.lesson}
          onNext={demo ? demo.onExit : followingStep !== -1 ? () => startStep(followingStep) : undefined}
          nextLabel={demo ? demo.exitLabel : nextLabel(followingStep)}
          onFreeBuild={demo ? undefined : () => startStep(-1)}
          onExit={exitToMenu}
          onFinish={tries && !demo ? finishTries : undefined}
        />
      )}
    </div>
  )
}