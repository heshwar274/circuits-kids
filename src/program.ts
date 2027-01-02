import { MUST_TRY } from './extras'
import { BOARDS, pinCode } from './board'
import type { BoardType } from './board'

// ======================================================================
// Block programs: what the kid builds in the 🧩 Code panel.
// A program has two lists of blocks, like a real Arduino sketch:
// "setup" runs once when the board starts, "loop" runs again and again.
// ======================================================================

// A value slot: a number, a variable, or something read from a pin or the phone.
export type Value =
  | { k: 'num'; n: number }
  | { k: 'var'; name: string }
  | { k: 'analog'; pin: string } // analogRead: 0 … 1023 (Arduino) or 0 … 4095 (ESP32)
  | { k: 'digital'; pin: string } // digitalRead: 1 (HIGH) or 0 (LOW)
  | { k: 'temp'; pin: string } // a TMP36 temperature sensor, in °C
  | { k: 'dist'; trig: string; echo: string } // an HC-SR04 ultrasonic distance sensor, in cm
  | { k: 'random'; min: number; max: number }
  | { k: 'phoneSlider'; name: string } // a slider on the phone, 0 … 100
  | { k: 'time' } // seconds since the board started
  | { k: 'humidity'; pin: string } // a DHT11 on this DATA pin: humidity in %
  | { k: 'dhtTemp'; pin: string } // a DHT11 on this DATA pin: temperature in °C
  | { k: 'irButton'; pin: string } // an IR receiver on this pin: the remote's button (1 … 9), 0 = none
  | { k: 'keypad' } // the code typed on the keypad (on SDA/SCL), 0 = none
  | { k: 'card' } // the card on the card reader (on SDA/SCL), 0 = none
  | { k: 'steps' } // steps counted by the step counter (on SDA/SCL)

export type CmpOp = '<' | '>' | '=' | '≠'
export type Cond =
  | { k: 'cmp'; a: Value; op: CmpOp; b: Value }
  | { k: 'pressed'; pin: string } // a button between this pin and GND is held (INPUT_PULLUP)
  | { k: 'high'; pin: string } // the pin reads HIGH (e.g. a motion sensor sees someone)
  | { k: 'phoneSwitch'; name: string } // a switch on the phone is ON
  | { k: 'phoneHold'; name: string } // a button on the phone is being held

export type MathOp = '+' | '−' | '×' | '÷'

export type Stmt = { id: string } & (
  | { t: 'write'; pin: string; on: boolean }
  | { t: 'pwm'; pin: string; value: Value }
  | { t: 'wait'; secs: Value }
  | { t: 'repeat'; times: Value; body: Stmt[] }
  | { t: 'if'; cond: Cond; body: Stmt[]; else: Stmt[] | null }
  | { t: 'set'; name: string; a: Value; op: MathOp | null; b: Value }
  | { t: 'change'; name: string; by: Value }
  | { t: 'print'; text: string; value: Value | null }
  | { t: 'tone'; pin: string; freq: Value }
  | { t: 'noTone'; pin: string }
  | { t: 'servo'; pin: string; angle: Value }
  | { t: 'lcd'; line: 1 | 2; text: string; value: Value | null }
  | { t: 'lcdClear' }
  | { t: 'phoneShow'; label: string; value: Value }
  | { t: 'phoneNotify'; text: string }
)
export type StmtType = Stmt['t']

export type Program = { setup: Stmt[]; loop: Stmt[] }
export const EMPTY_PROGRAM: Program = { setup: [], loop: [] }

let nextBlockId = 1
export const newId = () => `b${Date.now().toString(36)}${(nextBlockId++).toString(36)}`

// ---------- walking the tree ----------

export function* allStmts(list: Stmt[]): Generator<Stmt> {
  for (const s of list) {
    yield s
    if (s.t === 'repeat') yield* allStmts(s.body)
    if (s.t === 'if') {
      yield* allStmts(s.body)
      if (s.else) yield* allStmts(s.else)
    }
  }
}
const programStmts = (p: Program) => [...allStmts(p.setup), ...allStmts(p.loop)]

function stmtValues(s: Stmt): Value[] {
  switch (s.t) {
    case 'pwm':
      return [s.value]
    case 'wait':
      return [s.secs]
    case 'repeat':
      return [s.times]
    case 'if':
      return condValues(s.cond)
    case 'set':
      return s.op ? [s.a, s.b] : [s.a]
    case 'change':
      return [s.by]
    case 'print':
    case 'lcd':
      return s.value ? [s.value] : []
    case 'tone':
      return [s.freq]
    case 'servo':
      return [s.angle]
    case 'phoneShow':
      return [s.value]
    default:
      return []
  }
}
const condValues = (c: Cond): Value[] => (c.k === 'cmp' ? [c.a, c.b] : [])

// Everything the program uses, for the code view, the phone and mission checks.
export function scanProgram(p: Program) {
  const stmts = programStmts(p)
  const values = stmts.flatMap(stmtValues)
  const conds = stmts.flatMap((s) => (s.t === 'if' ? [s.cond] : []))
  const vars = new Set<string>()
  stmts.forEach((s) => (s.t === 'set' || s.t === 'change') && vars.add(s.name))
  values.forEach((v) => v.k === 'var' && vars.add(v.name))
  const outputs = new Set<string>() // pins written to
  const pullups = new Set<string>() // pins with a button to GND
  const inputs = new Set<string>() // pins read as digital inputs
  stmts.forEach((s) => {
    if (s.t === 'write' || s.t === 'pwm' || s.t === 'tone' || s.t === 'noTone') outputs.add(s.pin)
  })
  conds.forEach((c) => {
    if (c.k === 'pressed') pullups.add(c.pin)
    if (c.k === 'high') inputs.add(c.pin)
  })
  values.forEach((v) => v.k === 'digital' && inputs.add(v.pin))
  const sonars = new Map<string, string>() // trig pin → echo pin
  values.forEach((v) => v.k === 'dist' && sonars.set(v.trig, v.echo))
  const servos = new Set(stmts.flatMap((s) => (s.t === 'servo' ? [s.pin] : [])))
  const phoneSwitches = new Set(conds.flatMap((c) => (c.k === 'phoneSwitch' ? [c.name] : [])))
  const phoneHolds = new Set(conds.flatMap((c) => (c.k === 'phoneHold' ? [c.name] : [])))
  const phoneSliders = new Set(values.flatMap((v) => (v.k === 'phoneSlider' ? [v.name] : [])))
  const phoneShows = new Set(stmts.flatMap((s) => (s.t === 'phoneShow' ? [s.label] : [])))
  // sensors with their own library (DHT11, IR remote, keypad, card reader, step counter)
  const dhtPin = values.find((v) => v.k === 'humidity' || v.k === 'dhtTemp')
  const irPin = values.find((v) => v.k === 'irButton')
  const special = new Set(values.flatMap((v) => (['humidity', 'dhtTemp', 'irButton', 'keypad', 'card', 'steps'].includes(v.k) ? [v.k] : [])))
  const types = new Set<string>(stmts.map((s) => s.t))
  values.forEach((v) => types.add(`v:${v.k}`))
  conds.forEach((c) => types.add(`c:${c.k}`))
  return {
    types, // e.g. 'write', 'wait', 'v:analog', 'c:pressed'
    vars: [...vars],
    outputs,
    pullups,
    inputs,
    servos,
    sonars,
    usesSerial: stmts.some((s) => s.t === 'print'),
    usesLcd: stmts.some((s) => s.t === 'lcd' || s.t === 'lcdClear'),
    usesPhone: phoneSwitches.size + phoneHolds.size + phoneSliders.size + phoneShows.size > 0 || types.has('phoneNotify'),
    phoneSwitches: [...phoneSwitches],
    phoneHolds: [...phoneHolds],
    phoneSliders: [...phoneSliders],
    phoneShows: [...phoneShows],
    count: stmts.length,
    dhtPin: dhtPin && 'pin' in dhtPin ? dhtPin.pin : null,
    irPin: irPin && 'pin' in irPin ? irPin.pin : null,
    usesSpecial: special.size > 0,
    special,
  }
}

// ---------- editing the tree (always returns a new program) ----------

// where a block can go: the setup or loop list, or inside a repeat/if (body or else)
export type Slot = { parent: 'setup' | 'loop' | string; part: 'body' | 'else' }

const mapLists = (list: Stmt[], fn: (list: Stmt[], owner: Slot) => Stmt[], owner: Slot): Stmt[] =>
  fn(
    list.map((s) => {
      if (s.t === 'repeat') return { ...s, body: mapLists(s.body, fn, { parent: s.id, part: 'body' }) }
      if (s.t === 'if')
        return {
          ...s,
          body: mapLists(s.body, fn, { parent: s.id, part: 'body' }),
          else: s.else ? mapLists(s.else, fn, { parent: s.id, part: 'else' }) : null,
        }
      return s
    }),
    owner
  )
const mapProgram = (p: Program, fn: (list: Stmt[], owner: Slot) => Stmt[]): Program => ({
  setup: mapLists(p.setup, fn, { parent: 'setup', part: 'body' }),
  loop: mapLists(p.loop, fn, { parent: 'loop', part: 'body' }),
})
const sameSlot = (a: Slot, b: Slot) => a.parent === b.parent && a.part === b.part

export function findStmt(p: Program, id: string): Stmt | undefined {
  return programStmts(p).find((s) => s.id === id)
}

// which list (and position) a block is in
export function locate(p: Program, id: string): { slot: Slot; index: number } | null {
  let found: { slot: Slot; index: number } | null = null
  mapProgram(p, (list, owner) => {
    const i = list.findIndex((s) => s.id === id)
    if (i >= 0) found = { slot: owner, index: i }
    return list
  })
  return found
}

export function insertStmt(p: Program, slot: Slot, index: number, stmt: Stmt): Program {
  return mapProgram(p, (list, owner) => {
    if (!sameSlot(owner, slot)) return list
    const copy = [...list]
    copy.splice(Math.max(0, Math.min(index, copy.length)), 0, stmt)
    return copy
  })
}

export function removeStmt(p: Program, id: string): Program {
  return mapProgram(p, (list) => list.filter((s) => s.id !== id))
}

export function updateStmt(p: Program, id: string, patch: Partial<Stmt>): Program {
  return mapProgram(p, (list) => list.map((s) => (s.id === id ? ({ ...s, ...patch } as Stmt) : s)))
}

export function moveStmt(p: Program, id: string, slot: Slot, index: number): Program {
  const stmt = findStmt(p, id)
  if (!stmt) return p
  // can't drop a block inside itself
  if (stmt.t === 'repeat' || stmt.t === 'if') {
    const inner = new Set([...allStmts(stmt.t === 'repeat' ? stmt.body : [...stmt.body, ...(stmt.else ?? [])])].map((s) => s.id))
    if (slot.parent === id || inner.has(slot.parent)) return p
  }
  const from = locate(p, id)
  let at = index
  if (from && sameSlot(from.slot, slot) && from.index < index) at -= 1
  return insertStmt(removeStmt(p, id), slot, at, stmt)
}

// a fresh copy of a block with new ids (for templates)
export function cloneStmt(s: Stmt): Stmt {
  const id = newId()
  if (s.t === 'repeat') return { ...s, id, body: s.body.map(cloneStmt) }
  if (s.t === 'if') return { ...s, id, body: s.body.map(cloneStmt), else: s.else ? s.else.map(cloneStmt) : null }
  return { ...s, id }
}

// build a program from a compact description (for missions' starter code)
type Draft = Stmt extends infer S ? (S extends Stmt ? Omit<S, 'id' | 'body' | 'else'> & { body?: Draft[]; else?: Draft[] | null } : never) : never
export function makeProgram(setup: Draft[], loop: Draft[]): Program {
  const build = (d: Draft): Stmt => {
    const s = { ...d, id: newId() } as Stmt & { body?: Stmt[]; else?: Stmt[] | null }
    if (d.t === 'repeat' || d.t === 'if') s.body = (d.body ?? []).map(build)
    if (d.t === 'if') s.else = d.else ? d.else.map(build) : null
    return s as Stmt
  }
  return { setup: setup.map(build), loop: loop.map(build) }
}

// ======================================================================
// Showing the blocks as real Arduino code (C++)
// ======================================================================

const num = (n: number) => (Number.isInteger(n) ? String(n) : String(Number(n.toFixed(3))))

function valueCode(v: Value, board: BoardType): string {
  const b = BOARDS[board]
  switch (v.k) {
    case 'num':
      return num(v.n)
    case 'var':
      return v.name
    case 'analog':
      return `analogRead(${pinCode(v.pin)})`
    case 'digital':
      return `digitalRead(${pinCode(v.pin)})`
    case 'temp':
      return `((analogRead(${pinCode(v.pin)}) * ${b.logicV} / ${b.adcMax}.0 - 0.5) * 100)`
    case 'dist':
      return `readDistanceCm(${pinCode(v.trig)}, ${pinCode(v.echo)})`
    case 'random':
      return `random(${num(v.min)}, ${num(v.max + 1)})`
    case 'phoneSlider':
      return `phone.slider("${v.name}")`
    case 'time':
      return '(millis() / 1000)'
    case 'humidity':
      return 'dht.readHumidity()'
    case 'dhtTemp':
      return 'dht.readTemperature()'
    case 'irButton':
      return 'remote.button()'
    case 'keypad':
      return 'keypad.code()'
    case 'card':
      return 'reader.cardNumber()'
    case 'steps':
      return 'steps.count()'
  }
}

const OP_CODE: Record<CmpOp, string> = { '<': '<', '>': '>', '=': '==', '≠': '!=' }
const MATH_CODE: Record<MathOp, string> = { '+': '+', '−': '-', '×': '*', '÷': '/' }

function condCode(c: Cond, board: BoardType): string {
  switch (c.k) {
    case 'cmp':
      return `${valueCode(c.a, board)} ${OP_CODE[c.op]} ${valueCode(c.b, board)}`
    case 'pressed':
      return `digitalRead(${pinCode(c.pin)}) == LOW`
    case 'high':
      return `digitalRead(${pinCode(c.pin)}) == HIGH`
    case 'phoneSwitch':
      return `phone.switchOn("${c.name}")`
    case 'phoneHold':
      return `phone.held("${c.name}")`
  }
}

const quote = (t: string) => `"${t.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`

function stmtCode(s: Stmt, board: BoardType, pad: string): string[] {
  const v = (x: Value) => valueCode(x, board)
  const inner = (list: Stmt[]) => list.flatMap((x) => stmtCode(x, board, pad + '  '))
  switch (s.t) {
    case 'write':
      return [`${pad}digitalWrite(${pinCode(s.pin)}, ${s.on ? 'HIGH' : 'LOW'});`]
    case 'pwm':
      return [`${pad}analogWrite(${pinCode(s.pin)}, ${v(s.value)});`]
    case 'wait':
      return [`${pad}delay(${s.secs.k === 'num' ? num(s.secs.n * 1000) : `${v(s.secs)} * 1000`});`]
    case 'repeat':
      return [`${pad}for (int i = 0; i < ${v(s.times)}; i++) {`, ...inner(s.body), `${pad}}`]
    case 'if': {
      const lines = [`${pad}if (${condCode(s.cond, board)}) {`, ...inner(s.body)]
      if (s.else) lines.push(`${pad}} else {`, ...inner(s.else))
      lines.push(`${pad}}`)
      return lines
    }
    case 'set':
      return [`${pad}${s.name} = ${v(s.a)}${s.op ? ` ${MATH_CODE[s.op]} ${v(s.b)}` : ''};`]
    case 'change':
      return [`${pad}${s.name} = ${s.name} + ${v(s.by)};`]
    case 'print':
      if (!s.value) return [`${pad}Serial.println(${quote(s.text)});`]
      return [
        ...(s.text ? [`${pad}Serial.print(${quote(s.text + ' ')});`] : []),
        `${pad}Serial.println(${v(s.value)});`,
      ]
    case 'tone':
      return [`${pad}tone(${pinCode(s.pin)}, ${v(s.freq)});`]
    case 'noTone':
      return [`${pad}noTone(${pinCode(s.pin)});`]
    case 'servo':
      return [`${pad}servo${pinCode(s.pin)}.write(${v(s.angle)});`]
    case 'lcd':
      return [
        `${pad}lcd.setCursor(0, ${s.line - 1});`,
        // (spaces wipe what is left of a longer text that stood on this line before)
        `${pad}lcd.print(${quote(s.value ? s.text + ' ' : sharedLines.has(s.line) ? s.text.padEnd(16) : s.text)});`,
        ...(s.value ? [`${pad}lcd.print(${v(s.value)});`, `${pad}lcd.print("   ");`] : []),
      ]
    case 'lcdClear':
      return [`${pad}lcd.clear();`]
    case 'phoneShow':
      return [`${pad}phone.show(${quote(s.label)}, ${v(s.value)});`]
    case 'phoneNotify':
      return [`${pad}phone.notify(${quote(s.text)});`]
  }
}

// screen lines that more than one block writes to
let sharedLines = new Set<number>()

export function programToCode(p: Program, board: BoardType, phoneLink: 'wifi' | 'bluetooth' = 'wifi'): string {
  const info = scanProgram(p)
  const used = programStmts(p).flatMap((s) => (s.t === 'lcd' ? [s.line] : []))
  sharedLines = new Set(used.filter((l, i) => used.indexOf(l) !== i))
  const lines: string[] = [`// Made with Circuit Kids blocks for the ${BOARDS[board].name}`]
  if (info.servos.size) lines.push(board === 'esp32' ? '#include <ESP32Servo.h>' : '#include <Servo.h>')
  if (info.usesLcd) lines.push('#include <LiquidCrystal_I2C.h>')
  if (info.usesPhone) {
    lines.push(phoneLink === 'wifi' ? '#include <WiFi.h>' : '#include <BluetoothSerial.h>')
    lines.push('#include "KidsPhone.h" // Circuit Kids phone app helper (simulated here)')
  }
  if (info.dhtPin) lines.push('#include <DHT.h>')
  if (info.irPin) lines.push('#include "KidsRemote.h" // Circuit Kids IR remote helper (simulated here)')
  if (info.special.has('keypad')) lines.push('#include "KidsKeypad.h" // Circuit Kids keypad helper (simulated here)')
  if (info.special.has('card')) lines.push('#include "KidsCardReader.h" // Circuit Kids card reader helper (simulated here)')
  if (info.special.has('steps')) lines.push('#include "KidsSteps.h" // Circuit Kids step counter helper (simulated here)')
  lines.push('')
  if (info.dhtPin) lines.push(`DHT dht(${pinCode(info.dhtPin)}, DHT11);`)
  if (info.irPin) lines.push(`KidsRemote remote(${pinCode(info.irPin)});`)
  if (info.special.has('keypad')) lines.push('KidsKeypad keypad;')
  if (info.special.has('card')) lines.push('KidsCardReader reader;')
  if (info.special.has('steps')) lines.push('KidsSteps steps;')
  // a variable that only ever holds whole numbers is an int, the others are float
  const decimal = new Set<string>()
  const whole = (v: Value): boolean => (v.k === 'num' ? Number.isInteger(v.n) : v.k === 'var' ? !decimal.has(v.name) : v.k !== 'temp' && v.k !== 'dhtTemp' && v.k !== 'humidity')
  for (let before = -1; before !== decimal.size; ) {
    before = decimal.size
    programStmts(p).forEach((s) => {
      if (s.t === 'change' && !whole(s.by)) decimal.add(s.name)
      if (s.t === 'set' && (s.op === '÷' || !whole(s.a) || (s.op && !whole(s.b)))) decimal.add(s.name)
    })
  }
  info.vars.forEach((name) => lines.push(`${decimal.has(name) ? 'float' : 'int'} ${name} = 0;`))
  info.servos.forEach((pin) => lines.push(`Servo servo${pinCode(pin)};`))
  if (info.usesLcd) lines.push('LiquidCrystal_I2C lcd(0x27, 16, 2);')
  if (info.usesPhone) lines.push('KidsPhone phone;')
  if (info.vars.length || info.servos.size || info.usesLcd || info.usesPhone || info.usesSpecial) lines.push('')
  if (info.sonars.size)
    lines.push(
      '// HC-SR04: send a 10 µs ping, then time the echo (sound takes 58 µs per cm, there and back)',
      'long readDistanceCm(int trig, int echo) {',
      '  digitalWrite(trig, LOW);',
      '  delayMicroseconds(2);',
      '  digitalWrite(trig, HIGH);',
      '  delayMicroseconds(10);',
      '  digitalWrite(trig, LOW);',
      '  return pulseIn(echo, HIGH, 30000) / 58;',
      '}',
      ''
    )

  lines.push('void setup() {')
  info.outputs.forEach((pin) => lines.push(`  pinMode(${pinCode(pin)}, OUTPUT);`))
  info.pullups.forEach((pin) => lines.push(`  pinMode(${pinCode(pin)}, INPUT_PULLUP);`))
  info.inputs.forEach((pin) => !info.pullups.has(pin) && lines.push(`  pinMode(${pinCode(pin)}, INPUT);`))
  info.sonars.forEach((echo, trig) => lines.push(`  pinMode(${pinCode(trig)}, OUTPUT);`, `  pinMode(${pinCode(echo)}, INPUT);`))
  info.servos.forEach((pin) => lines.push(`  servo${pinCode(pin)}.attach(${pinCode(pin)});`))
  if (info.usesSerial) lines.push(`  Serial.begin(${board === 'esp32' ? 115200 : 9600});`)
  if (info.dhtPin) lines.push('  dht.begin();')
  if (info.irPin) lines.push('  remote.begin();')
  if (info.special.has('keypad')) lines.push('  keypad.begin();')
  if (info.special.has('card')) lines.push('  reader.begin();')
  if (info.special.has('steps')) lines.push('  steps.begin();')
  if (info.usesLcd) lines.push('  lcd.init();', '  lcd.backlight();')
  if (info.usesPhone)
    lines.push(phoneLink === 'wifi' ? '  WiFi.begin("MyHomeWiFi", "password");' : '  // Bluetooth name the phone will see', `  phone.begin("${phoneLink === 'wifi' ? 'my-esp32' : 'ESP32-robot'}");`)
  p.setup.forEach((s) => lines.push(...stmtCode(s, board, '  ')))
  lines.push('}', '', 'void loop() {')
  p.loop.forEach((s) => lines.push(...stmtCode(s, board, '  ')))
  lines.push('}')
  return lines.join('\n')
}

// ======================================================================
// Running the blocks (the pretend microcontroller)
// ======================================================================

// What the program can ask the outside world (the circuit and the phone).
export type World = {
  board: BoardType
  analog: (pin: string) => number // 0 … adcMax
  volts: (pin: string) => number // the pin's voltage
  sonar: (trig: string, echo: string) => number // an HC-SR04 on these pins: distance in cm (0 = no echo)
  phoneSwitch: (name: string) => boolean
  phoneHold: (name: string) => boolean
  phoneSlider: (name: string) => number
  dht: (pin: string) => { temp: number; humidity: number } | null // a powered DHT11 whose DATA goes to this pin
  rssi?: number // the strength of the Wi-Fi (ESP32)
  irButton: (pin: string) => number // a powered IR receiver on this pin: the button pressed, 0 = none
  bus: (kind: 'keypad' | 'card' | 'steps') => number // a powered keypad / card reader / step counter on SDA+SCL
  pulse?: (pin: string) => number // a powered water flow sensor on this pin: how long one pulse is (µs)
  compass?: () => number | null
  gps?: (pin: string) => { lat: number; lng: number; speed: number } | null
  net?: () => { minutes: number; cities: Record<string, [temp: number, rain: number]> }
  friend?: () => { got: number; signal: number }
  floating?: (pin: string) => boolean // the pin is joined to nothing that holds it HIGH or LOW
}

// What the program has told the outside world.
export type Outputs = {
  drive: Map<string, { mode: 'out'; duty: number } | { mode: 'pullup' }> // pin → what it does
  tones: Map<string, number> // pin → frequency (Hz)
  servos: Map<string, number> // pin → angle (0 … 180)
  lcd: [string, string]
  serial: string[] // the last lines printed
  phone: Map<string, number[]> // label → recent values sent to the phone
  notes: string[] // notifications sent to the phone
  wakes?: number // 😴 how often the ESP32 woke up from sleepMinutes(), and how many minutes it slept
  slept?: number
  sent?: number // the last number sent to the other ESP32
}

type Frame = { list: Stmt[]; i: number; left?: number; repeat?: Stmt }

export type Machine = {
  program: Program
  phase: 'setup' | 'loop'
  stack: Frame[]
  vars: Map<string, number>
  waitUntil: number
  startedAt: number
  out: Outputs
  noteTimes: Map<string, number> // when each phone alert was last sent
  waited: boolean // this round of the loop had a wait in it
  error: string | null
}

export function newMachine(program: Program, now: number): Machine {
  const info = scanProgram(program)
  const drive: Outputs['drive'] = new Map()
  info.pullups.forEach((pin) => drive.set(pin, { mode: 'pullup' }))
  return {
    program,
    phase: 'setup',
    stack: [{ list: program.setup, i: 0 }],
    vars: new Map(info.vars.map((v) => [v, 0])),
    waitUntil: 0,
    startedAt: now,
    out: { drive, tones: new Map(), servos: new Map(), lcd: ['', ''], serial: [], phone: new Map(), notes: [] },
    noteTimes: new Map(),
    waited: false,
    error: null,
  }
}

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1))

function evalValue(m: Machine, v: Value, w: World, now: number): number {
  const b = BOARDS[w.board]
  switch (v.k) {
    case 'num':
      return v.n
    case 'var':
      return m.vars.get(v.name) ?? 0
    case 'analog':
      return w.analog(v.pin)
    case 'digital':
      return w.volts(v.pin) > b.logicV / 2 ? 1 : 0
    case 'temp':
      return Math.round(((w.analog(v.pin) * b.logicV) / b.adcMax - 0.5) * 1000) / 10
    case 'dist':
      return Math.round(w.sonar(v.trig, v.echo))
    case 'random':
      return Math.floor(v.min + Math.random() * (v.max - v.min + 1))
    case 'phoneSlider':
      return w.phoneSlider(v.name)
    case 'time':
      return Math.floor((now - m.startedAt) / 1000)
    case 'humidity':
      return w.dht(v.pin)?.humidity ?? 0
    case 'dhtTemp':
      return w.dht(v.pin)?.temp ?? 0
    case 'irButton':
      return w.irButton(v.pin)
    case 'keypad':
    case 'card':
    case 'steps':
      return w.bus(v.k)
  }
}

function evalCond(m: Machine, c: Cond, w: World, now: number): boolean {
  const b = BOARDS[w.board]
  switch (c.k) {
    case 'cmp': {
      const a = evalValue(m, c.a, w, now)
      const bb = evalValue(m, c.b, w, now)
      if (c.op === '<') return a < bb
      if (c.op === '>') return a > bb
      if (c.op === '=') return Math.abs(a - bb) < 1e-9
      return Math.abs(a - bb) >= 1e-9
    }
    case 'pressed':
      return w.volts(c.pin) < b.logicV / 2
    case 'high':
      return w.volts(c.pin) > b.logicV / 2
    case 'phoneSwitch':
      return w.phoneSwitch(c.name)
    case 'phoneHold':
      return w.phoneHold(c.name)
  }
}

const MAX_SERIAL = 40

// Run the program until it has to wait (or has done a whole loop). Returns true if any output changed.
export function stepMachine(m: Machine, w: World, now: number): boolean {
  if (m.error) return false
  let changed = false
  let ops = 0
  const b = BOARDS[w.board]
  const val = (v: Value) => evalValue(m, v, w, now)

  while (ops++ < 400) {
    if (now < m.waitUntil) return changed
    const frame = m.stack[m.stack.length - 1]
    if (!frame) {
      // finished setup → start the loop; finished a loop → start it again: at once, like a real board
      // (a loop without any wait: next tick, or it would never end)
      const wasLoop = m.phase === 'loop'
      m.phase = 'loop'
      m.stack = [{ list: m.program.loop, i: 0 }]
      if ((wasLoop && !(MUST_TRY && m.waited)) || m.program.loop.length === 0) return changed
      m.waited = false
      continue
    }
    if (frame.i >= frame.list.length) {
      // end of a list: repeat it again, or go back out
      if (frame.repeat && frame.left !== undefined && frame.left > 1) {
        frame.left -= 1
        frame.i = 0
      } else m.stack.pop()
      continue
    }
    const s = frame.list[frame.i++]
    switch (s.t) {
      case 'write': {
        m.out.drive.set(s.pin, { mode: 'out', duty: s.on ? 1 : 0 })
        m.out.tones.delete(s.pin)
        changed = true
        break
      }
      case 'pwm': {
        const raw = Math.max(0, Math.min(255, Math.round(val(s.value))))
        // pins without ~ can only be fully ON or OFF, like a real Uno
        const duty = b.pwm.includes(s.pin) ? raw / 255 : raw >= 128 ? 1 : 0
        m.out.drive.set(s.pin, { mode: 'out', duty })
        changed = true
        break
      }
      case 'wait':
        // count from when the last wait ended (not from this tick), so many short waits add up to the right time
        m.waited = true
        m.waitUntil = (now - m.waitUntil < 100 ? m.waitUntil : now) + Math.max(0.01, val(s.secs)) * 1000
        return changed
      case 'repeat': {
        const times = Math.floor(val(s.times))
        if (times > 0 && s.body.length) m.stack.push({ list: s.body, i: 0, left: times, repeat: s })
        break
      }
      case 'if': {
        const list = evalCond(m, s.cond, w, now) ? s.body : s.else
        if (list && list.length) m.stack.push({ list, i: 0 })
        break
      }
      case 'set': {
        const a = val(s.a)
        let r = a
        if (s.op) {
          const bb = val(s.b)
          r = s.op === '+' ? a + bb : s.op === '−' ? a - bb : s.op === '×' ? a * bb : bb === 0 ? 0 : a / bb
        }
        m.vars.set(s.name, r)
        break
      }
      case 'change':
        m.vars.set(s.name, (m.vars.get(s.name) ?? 0) + val(s.by))
        break
      case 'print': {
        const line = s.value ? `${s.text ? s.text + ' ' : ''}${fmt(val(s.value))}` : s.text
        m.out.serial = [...m.out.serial.slice(-(MAX_SERIAL - 1)), line]
        changed = true
        break
      }
      case 'tone': {
        const f = Math.max(31, Math.min(5000, Math.round(val(s.freq))))
        m.out.tones.set(s.pin, f)
        m.out.drive.set(s.pin, { mode: 'out', duty: 0.5 }) // a square wave: on half the time
        changed = true
        break
      }
      case 'noTone':
        m.out.tones.delete(s.pin)
        m.out.drive.set(s.pin, { mode: 'out', duty: 0 })
        changed = true
        break
      case 'servo':
        m.out.servos.set(s.pin, Math.max(0, Math.min(180, Math.round(val(s.angle)))))
        changed = true
        break
      case 'lcd': {
        const text = (s.text + (s.value ? ' ' + fmt(val(s.value)) : '')).slice(0, 16)
        const lcd: [string, string] = [...m.out.lcd]
        lcd[s.line - 1] = text
        m.out.lcd = lcd
        changed = true
        break
      }
      case 'lcdClear':
        m.out.lcd = ['', '']
        changed = true
        break
      case 'phoneShow': {
        const list = m.out.phone.get(s.label) ?? []
        const next = new Map(m.out.phone)
        next.set(s.label, [...list.slice(-29), val(s.value)])
        m.out.phone = next
        changed = true
        break
      }
      case 'phoneNotify': {
        // the same alert at most once every 5 seconds, so the phone isn't flooded
        const last = m.noteTimes.get(s.text) ?? -Infinity
        if (now - last < 5000) break
        m.noteTimes.set(s.text, now)
        m.out.notes = [...m.out.notes.slice(-4), s.text]
        changed = true
        break
      }
    }
  }
  return changed
}
