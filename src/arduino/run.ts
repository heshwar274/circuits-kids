import { BOARDS } from '../board'
import type { BoardType } from '../board'
import type { Outputs, World } from '../program'
import { metres } from '../moreSensors'
import { constantValue, pinName } from './lang'
import type { Expr, Func, ObjectClass, Sketch, Stmt, VarType } from './lang'

// ======================================================================
// Running typed Arduino code on the pretend board.
// The sketch runs as a generator: it pauses before every line, so the board can run it
// at full speed (until a delay) or one line at a time in 👣 Step mode.
// ======================================================================

type Val = { v: number; int: boolean } | { s: string }
type Cell = { v: number; type: VarType; isConst: boolean; list?: number[] } // list: the places of an array
type Scope = Map<string, Cell>

// what the generator tells the board: "about to run this line", "wait this long", "a loop just ended"
type Pause = { line: number; wait?: number; endLoop?: boolean }

// a "break", "continue" or "return" travelling out of nested statements
type Flow = { flow: 'break' } | { flow: 'continue' } | { flow: 'return'; value: Val | null } | null

export type Runner = {
  board: BoardType
  sketch: Sketch
  out: Outputs
  line: number // the line about to run (or running, during a delay)
  ran: number // the line that just ran (its result is in "say")
  say: string // what the last line did, in kid words
  error: string | null
  errorLine: number
  waitUntil: number
  waitMs: number // how long the current delay is
  startedAt: number
  now: number
  world: World | null
  modes: Map<string, 'out' | 'in' | 'pullup'> // what pinMode said for each pin
  weakPins: Set<string> // written HIGH without pinMode(OUTPUT): only a weak glow
  floatPins: Set<string> // read while joined to nothing (an INPUT without a pull-up): random HIGH/LOW
  serialOn: boolean
  serialMissed: boolean // printed before Serial.begin
  serialOpen: boolean // the last Serial.print had no new line yet
  serialIn: string // typed in the Serial Monitor, not read yet
  globals: Scope
  scopes: Scope[] // local variables of the running function(s)
  lastTrig: string | null // the last pin pulsed HIGH (for pulseIn with an HC-SR04)
  toneEnds: Map<string, number>
  lcdCursor: [number, number]
  objects: Map<string, { cls: ObjectClass; pin?: string; begun?: boolean }>
  gen: Generator<Pause, void, void>
  loops: number // how many times loop() has run
  noteTimes: Map<string, number> // phone alert → when it was last sent
  shownAt: Map<string, number> // phone chart → when it last got a value
  phoneSent: number // values sent to the phone so far
}

const MAX_SERIAL = 40
const fmtNum = (x: Val, decimals?: number) => {
  if ('s' in x) return x.s
  if (x.int) return String(Math.trunc(x.v))
  return x.v.toFixed(decimals ?? 2) // Arduino prints 2 decimals for float numbers
}
const num = (x: Val) => ('s' in x ? 0 : x.v)
const isTrue = (x: Val) => num(x) !== 0
const I = (v: number): Val => ({ v: Math.trunc(v), int: true })
const F = (v: number): Val => ({ v, int: false })

// what a variable of this type can really hold
function fit(type: VarType, v: number) {
  switch (type) {
    case 'float':
      return v
    case 'bool':
      return v !== 0 ? 1 : 0
    case 'byte':
      return ((Math.trunc(v) % 256) + 256) % 256
    default:
      return Math.trunc(v)
  }
}

export function newRunner(sketch: Sketch, board: BoardType, now: number): Runner {
  const r = {
    board,
    sketch,
    out: { drive: new Map(), tones: new Map(), servos: new Map(), lcd: ['', ''], serial: [], phone: new Map(), notes: [] },
    line: 0,
    ran: 0,
    serialOpen: false,
    serialIn: '',
    say: '',
    error: null,
    errorLine: 0,
    waitUntil: 0,
    waitMs: 0,
    startedAt: now,
    now,
    world: null,
    modes: new Map(),
    weakPins: new Set(),
    floatPins: new Set(),
    serialOn: false,
    serialMissed: false,
    globals: new Map(),
    scopes: [],
    lastTrig: null,
    toneEnds: new Map(),
    lcdCursor: [0, 0],
    objects: new Map(),
    loops: 0,
    noteTimes: new Map(),
    shownAt: new Map(),
    phoneSent: 0,
  } as unknown as Runner
  r.gen = main(r)
  return r
}

class RunError extends Error {
  line: number
  constructor(line: number, msg: string) {
    super(msg)
    this.line = line
  }
}

// ---------- the sketch itself ----------

function* main(r: Runner): Generator<Pause, void, void> {
  for (const g of r.sketch.globals) {
    if (g.k === 'object') {
      // a DHT11 or remote is made with its pin: DHT dht(2, DHT11);  KidsRemote remote(11);
      const pin = (g.cls === 'DHT' || g.cls === 'Remote' || g.cls === 'GPS') && g.args[0] ? pinOf(r, yield* expr(r, g.args[0], [r.globals]), g.line) : undefined
      r.objects.set(g.name, { cls: g.cls, pin })
      continue
    }
    yield* stmt(r, g, [r.globals])
  }
  yield* call(r, r.sketch.funcs.get('setup')!, [], r.sketch.funcs.get('setup')!.line)
  const loop = r.sketch.funcs.get('loop')!
  for (;;) {
    yield* call(r, loop, [], loop.line)
    r.loops++
    yield { line: loop.line, endLoop: true }
  }
}

function* call(r: Runner, f: Func, args: Val[], line: number): Generator<Pause, Val | null, void> {
  if (r.scopes.length > 60) throw new RunError(line, `${f.name} keeps calling itself and never stops. The board ran out of memory!`)
  const scope: Scope = new Map()
  f.params.forEach((p, i) => scope.set(p.name, { v: fit(p.type, num(args[i])), type: p.type, isConst: false }))
  const saved = r.scopes
  r.scopes = [scope]
  try {
    const res = yield* stmt(r, f.body, [r.globals, scope])
    if (res && res.flow === 'return') {
      if (!res.value) return null
      const v = num(res.value)
      return f.ret === 'float' ? F(v) : f.ret === 'void' ? null : I(fit(f.ret, v))
    }
    return null
  } finally {
    r.scopes = saved
  }
}

function lookup(scopes: Scope[], name: string): Cell | undefined {
  for (let i = scopes.length - 1; i >= 0; i--) {
    const c = scopes[i].get(name)
    if (c) return c
  }
}

function* block(r: Runner, body: Stmt[], scopes: Scope[]): Generator<Pause, Flow, void> {
  const inner = [...scopes, new Map()]
  r.scopes = [...r.scopes, inner[inner.length - 1]]
  try {
    for (const s of body) {
      const res = yield* stmt(r, s, inner)
      if (res) return res
    }
    return null
  } finally {
    r.scopes = r.scopes.slice(0, -1)
  }
}

function* stmt(r: Runner, s: Stmt, scopes: Scope[]): Generator<Pause, Flow, void> {
  switch (s.k) {
    case 'block':
      return yield* block(r, s.body, scopes)
    case 'decl': {
      for (const d of s.decls) {
        yield { line: d.line }
        if (d.list) {
          const items: number[] = []
          for (const x of d.list.items) items.push(fit(d.type, num(yield* expr(r, x, scopes))))
          const size = d.list.size ? Math.trunc(num(yield* expr(r, d.list.size, scopes))) : items.length
          if (size < 1 || size > 500) throw new RunError(d.line, `The list ${d.name} must have 1 to 500 places.`)
          if (items.length > size) throw new RunError(d.line, `The list ${d.name} has ${size} places, but there are ${items.length} things in it.`)
          while (items.length < size) items.push(0)
          scopes[scopes.length - 1].set(d.name, { v: 0, type: d.type, isConst: d.isConst, list: items })
          r.say = `A list called ${d.name} with ${size} places: ${d.name}[0] to ${d.name}[${size - 1}].`
          continue
        }
        const v = d.init ? num(yield* expr(r, d.init, scopes)) : 0
        scopes[scopes.length - 1].set(d.name, { v: fit(d.type, v), type: d.type, isConst: d.isConst })
        r.say = `A box called ${d.name} now holds ${fit(d.type, v)}.`
      }
      return null
    }
    case 'object':
      return null
    case 'expr':
      yield { line: s.line }
      yield* expr(r, s.e, scopes, true)
      return null
    case 'if': {
      yield { line: s.line }
      const ok = isTrue(yield* expr(r, s.cond, scopes))
      r.say = ok ? 'The question is TRUE, so the instructions inside { } run.' : s.else ? 'The question is FALSE, so the else part runs.' : 'The question is FALSE, so the { } part is skipped.'
      if (ok) return yield* stmt(r, s.then, scopes)
      if (s.else) return yield* stmt(r, s.else, scopes)
      return null
    }
    case 'for': {
      const inner = [...scopes, new Map()]
      r.scopes = [...r.scopes, inner[inner.length - 1]]
      try {
        if (s.init) yield* stmt(r, s.init, inner)
        for (;;) {
          yield { line: s.line }
          if (s.cond) {
            const go = isTrue(yield* expr(r, s.cond, inner))
            r.say = go ? 'Keep going: the loop runs again.' : 'The loop is finished.'
            if (!go) return null
          }
          const res = yield* stmt(r, s.body, inner)
          if (res?.flow === 'break') return null
          if (res?.flow === 'return') return res
          if (s.step) yield* expr(r, s.step, inner)
        }
      } finally {
        r.scopes = r.scopes.slice(0, -1)
      }
    }
    case 'while':
    case 'do': {
      let first = s.k === 'do'
      for (;;) {
        if (!first) {
          yield { line: s.line }
          const go = isTrue(yield* expr(r, s.cond, scopes))
          r.say = go ? 'The question is still TRUE: go round again.' : 'The question is FALSE now: the loop stops.'
          if (!go) return null
        }
        first = false
        const res = yield* stmt(r, s.body, scopes)
        if (res?.flow === 'break') return null
        if (res?.flow === 'return') return res
      }
    }
    case 'return': {
      yield { line: s.line }
      const value = s.e ? yield* expr(r, s.e, scopes) : null
      r.say = value ? `Give back the answer: ${fmtNum(value)}.` : 'Go back to where this function was called.'
      return { flow: 'return', value }
    }
    case 'break':
      yield { line: s.line }
      r.say = 'break: jump out of the loop.'
      return { flow: 'break' }
    case 'continue':
      yield { line: s.line }
      r.say = 'continue: skip to the next round of the loop.'
      return { flow: 'continue' }
  }
}

// ---------- expressions ----------

// which place of a list: it must exist (a real board reads nonsense there; we say what is wrong)
function* placeOf(r: Runner, name: string, c: Cell, index: Expr, line: number, scopes: Scope[]): Generator<Pause, number, void> {
  const n = Math.trunc(num(yield* expr(r, index, scopes)))
  const size = c.list!.length
  if (n < 0 || n >= size) throw new RunError(line, `${name} has ${size} places: ${name}[0] to ${name}[${size - 1}]. There is no ${name}[${n}]. (Counting starts at 0!)`)
  return n
}

function* expr(r: Runner, e: Expr, scopes: Scope[], top = false): Generator<Pause, Val, void> {
  switch (e.k) {
    case 'num':
      return e.int ? I(e.v) : F(e.v)
    case 'str':
      return { s: e.v }
    case 'id': {
      const c = lookup(scopes, e.name)
      if (c) return c.type === 'float' ? F(c.v) : I(c.v)
      const d = r.sketch.defines.get(e.name)
      if (d !== undefined) return Number.isInteger(d) ? I(d) : F(d)
      return I(constantValue(e.name, r.board) ?? 0)
    }
    case 'item': {
      const c = lookup(scopes, e.name)!
      const v = c.list![yield* placeOf(r, e.name, c, e.index, e.line, scopes)]
      return c.type === 'float' ? F(v) : I(v)
    }
    case 'un': {
      const a = yield* expr(r, e.a, scopes)
      if (e.op === '!') return I(isTrue(a) ? 0 : 1)
      if (e.op === '-') return 's' in a ? I(0) : { v: -a.v, int: a.int }
      if (e.op === '~') return I(~num(a))
      return a
    }
    case 'cond':
      return isTrue(yield* expr(r, e.c, scopes)) ? yield* expr(r, e.a, scopes) : yield* expr(r, e.b, scopes)
    case 'bin': {
      if (e.op === '&&') return I(isTrue(yield* expr(r, e.a, scopes)) && isTrue(yield* expr(r, e.b, scopes)) ? 1 : 0)
      if (e.op === '||') return I(isTrue(yield* expr(r, e.a, scopes)) || isTrue(yield* expr(r, e.b, scopes)) ? 1 : 0)
      const a = yield* expr(r, e.a, scopes)
      const b = yield* expr(r, e.b, scopes)
      const both = !('s' in a) && !('s' in b) && a.int && b.int
      const x = num(a)
      const y = num(b)
      const out = (v: number) => (both ? I(v) : F(v))
      switch (e.op) {
        case '+':
          return out(x + y)
        case '-':
          return out(x - y)
        case '*':
          return out(x * y)
        case '/':
          if (y === 0) throw new RunError(e.line, 'Oops: dividing by 0! Nobody can share things into 0 groups.')
          return both ? I(Math.trunc(x / y)) : F(x / y) // whole numbers divide without the leftover, like 7 / 2 = 3
        case '%':
          if (y === 0) throw new RunError(e.line, 'Oops: % 0 means dividing by 0!')
          return out(x % y)
        case '==':
          return I(x === y ? 1 : 0)
        case '!=':
          return I(x !== y ? 1 : 0)
        case '<':
          return I(x < y ? 1 : 0)
        case '>':
          return I(x > y ? 1 : 0)
        case '<=':
          return I(x <= y ? 1 : 0)
        case '>=':
          return I(x >= y ? 1 : 0)
        case '&':
          return I(x & y)
        case '|':
          return I(x | y)
        case '^':
          return I(x ^ y)
        case '<<':
          return I(x << y)
        case '>>':
          return I(x >> y)
      }
      return I(0)
    }
    case 'assign':
    case 'step': {
      const c = lookup(scopes, e.name)!
      if (c.isConst) throw new RunError(e.line, `${e.name} is a const: its value can never change.`)
      const place = e.index ? yield* placeOf(r, e.name, c, e.index, e.line, scopes) : -1
      const old = place < 0 ? c.v : c.list![place]
      let now: number
      if (e.k === 'step') now = fit(c.type, old + (e.op === '++' ? 1 : -1))
      else {
        const v = num(yield* expr(r, e.value, scopes))
        const both = c.type !== 'float'
        const res =
          e.op === '='
            ? v
            : e.op === '+='
              ? old + v
              : e.op === '-='
                ? old - v
                : e.op === '*='
                  ? old * v
                  : e.op === '/='
                    ? v === 0
                      ? old
                      : both
                        ? Math.trunc(old / v)
                        : old / v
                    : v === 0
                      ? old
                      : old % v
        now = fit(c.type, res)
      }
      if (place < 0) c.v = now
      else c.list![place] = now
      if (top) r.say = `${e.name}${place < 0 ? '' : `[${place}]`} is now ${c.type === 'float' ? now.toFixed(2) : now}.`
      const val = c.type === 'float' ? F(now) : I(now)
      return e.k === 'step' && !e.prefix ? (c.type === 'float' ? F(old) : I(old)) : val
    }
    case 'call': {
      const own = r.sketch.funcs.get(e.name)
      const args: Val[] = []
      for (const a of e.args) args.push(yield* expr(r, a, scopes))
      if (own) {
        r.say = `Jump into ${e.name}() and run its instructions.`
        const v = yield* call(r, own, args, e.line)
        return v ?? I(0)
      }
      return yield* builtin(r, e.name, args, e.line)
    }
    case 'method': {
      const args: Val[] = []
      for (const a of e.args) args.push(yield* expr(r, a, scopes))
      return method(r, e.obj, e.name, args, e.line)
    }
  }
}

// ---------- the board's built-in instructions ----------

function pinOf(r: Runner, v: Val, line: number, analog = false) {
  const n = num(v)
  const name = pinName(n, r.board, analog)
  if (!name) throw new RunError(line, `Pin ${n} doesn't exist on the ${BOARDS[r.board].name}. Look at the board to see which pins it has.`)
  return name
}
const show = (pin: string) => pin.replace(/^D/, '')

function* builtin(r: Runner, name: string, a: Val[], line: number): Generator<Pause, Val, void> {
  const w = r.world!
  const def = BOARDS[r.board]
  switch (name) {
    case 'pinMode': {
      const pin = pinOf(r, a[0], line)
      const mode = num(a[1])
      r.modes.set(pin, mode === 1 ? 'out' : mode === 2 ? 'pullup' : 'in')
      r.weakPins.delete(pin)
      if (mode !== 0) r.floatPins.delete(pin)
      if (mode === 2) r.out.drive.set(pin, { mode: 'pullup' })
      else if (mode === 0) r.out.drive.delete(pin)
      else if (r.out.drive.get(pin)?.mode !== 'out') r.out.drive.set(pin, { mode: 'out', duty: 0 })
      r.say =
        mode === 1
          ? `Pin ${show(pin)} is now an OUTPUT: it can send power out.`
          : mode === 2
            ? `Pin ${show(pin)} is now an INPUT_PULLUP: it listens, and stays HIGH until a button joins it to GND.`
            : `Pin ${show(pin)} is now an INPUT: it listens.`
      return I(0)
    }
    case 'digitalWrite': {
      const pin = pinOf(r, a[0], line)
      const high = isTrue(a[1])
      r.out.tones.delete(pin)
      if (r.modes.get(pin) === 'out') {
        r.out.drive.set(pin, { mode: 'out', duty: high ? 1 : 0 })
        r.weakPins.delete(pin)
        r.say = high ? `Pin ${show(pin)} turns ON: it gives ${def.logicV} volts.` : `Pin ${show(pin)} turns OFF: 0 volts.`
      } else {
        // a real Arduino does this too: HIGH on a pin that isn't an OUTPUT only turns on a weak pull-up
        if (high) {
          r.out.drive.set(pin, { mode: 'pullup' })
          r.weakPins.add(pin)
        } else {
          r.out.drive.delete(pin)
          r.weakPins.delete(pin)
        }
        r.say = `Pin ${show(pin)} was never made an OUTPUT, so it can only give a tiny trickle. Add pinMode(${show(pin)}, OUTPUT); in setup().`
      }
      if (high) r.lastTrig = pin
      return I(0)
    }
    case 'digitalRead': {
      const pin = pinOf(r, a[0], line)
      const mode = r.modes.get(pin)
      // a plain INPUT joined to nothing "floats": like a real board, it reads HIGH or LOW at random
      if (mode !== 'pullup' && mode !== 'out' && w.floating?.(pin)) {
        r.floatPins.add(pin)
        const tick = Math.floor(r.now / 170)
        const v = ((Math.sin(tick * 12.9898 + pin.length * 78.233) * 43758.5453) % 1 + 1) % 1 > 0.5 ? 1 : 0
        r.say = `Pin ${show(pin)} is joined to nothing right now, so it "floats" and reads ${v ? 'HIGH' : 'LOW'} at random. Use INPUT_PULLUP!`
        return I(v)
      }
      const v = w.volts(pin) > def.logicV / 2 ? 1 : 0
      r.say = `Pin ${show(pin)} reads ${v ? 'HIGH (1)' : 'LOW (0)'}.`
      return I(v)
    }
    case 'analogRead': {
      const pin = pinOf(r, a[0], line, true)
      if (!def.analog.includes(pin)) throw new RunError(line, `Pin ${show(pin)} can't measure voltages. Use an analog pin: ${def.analog.map(show).join(', ')}.`)
      const v = w.analog(pin)
      r.say = `Pin ${show(pin)} measures ${v} (out of ${def.adcMax}).`
      return I(v)
    }
    case 'analogWrite': {
      const pin = pinOf(r, a[0], line)
      const asked = Math.round(num(a[1]))
      // like the real chip: pins 3, 5, 6 and 11 of the Uno keep only one byte, so 256 is 0 again. Pins 9 and 10 have a bigger counter: above 255 they stay fully on
      const small = r.board === 'arduino' && ['D3', 'D5', 'D6', 'D11'].includes(pin)
      const raw = asked > 255 && small ? asked & 255 : Math.max(0, Math.min(255, asked))
      const duty = def.pwm.includes(pin) ? raw / 255 : raw >= 128 ? 1 : 0
      r.modes.set(pin, 'out') // analogWrite makes the pin an OUTPUT by itself
      r.weakPins.delete(pin)
      r.out.drive.set(pin, { mode: 'out', duty })
      r.say = def.pwm.includes(pin)
        ? `${asked !== raw && small ? `${asked} is too big for one byte, so it becomes ${raw}. ` : ''}Pin ${show(pin)} flickers ON ${Math.round((raw / 255) * 100)}% of the time.`
        : `Pin ${show(pin)} has no ~, so it can only be fully ON or OFF: it is ${duty ? 'ON' : 'OFF'}.`
      return I(0)
    }
    case 'delay':
    case 'delayMicroseconds': {
      const ms = Math.max(0, name === 'delay' ? num(a[0]) : num(a[0]) / 1000)
      r.say = name === 'delay' ? `Wait ${ms >= 1000 ? `${+(ms / 1000).toFixed(2)} second${ms === 1000 ? '' : 's'}` : `${Math.round(ms)} milliseconds`}. Nothing changes while the board waits.` : 'Wait a tiny moment.'
      if (ms >= 1) yield { line, wait: ms }
      return I(0)
    }
    case 'sleepMinutes': {
      if (r.board !== 'esp32') throw new RunError(line, 'sleepMinutes() is for the ESP32. On an Arduino use delay().')
      const min = Math.max(0, num(a[0]))
      r.say = `The board sleeps for ${min} minutes and uses nearly no battery. (Here 1 hour passes in 1 second.)`
      r.out.wakes = (r.out.wakes ?? 0) + 1
      r.out.slept = (r.out.slept ?? 0) + min
      yield { line, wait: Math.max(20, (min / 60) * 1000) }
      return I(0)
    }
    case 'millis':
      return I(r.now - r.startedAt)
    case 'micros':
      return I((r.now - r.startedAt) * 1000)
    case 'tone': {
      const pin = pinOf(r, a[0], line)
      const f = Math.max(31, Math.min(5000, Math.round(num(a[1]))))
      r.modes.set(pin, 'out')
      r.out.tones.set(pin, f)
      r.out.drive.set(pin, { mode: 'out', duty: 0.5 })
      if (a[2]) r.toneEnds.set(pin, r.now + num(a[2]))
      else r.toneEnds.delete(pin)
      r.say = `Pin ${show(pin)} plays a note: ${f} wobbles every second.`
      return I(0)
    }
    case 'noTone': {
      const pin = pinOf(r, a[0], line)
      r.out.tones.delete(pin)
      r.out.drive.set(pin, { mode: 'out', duty: 0 })
      r.toneEnds.delete(pin)
      r.say = `Pin ${show(pin)} stops the sound.`
      return I(0)
    }
    case 'random': {
      const [lo, hi] = a.length === 2 ? [num(a[0]), num(a[1])] : [0, num(a[0])]
      const v = hi <= lo ? lo : Math.floor(lo + Math.random() * (hi - lo))
      r.say = `A random number: ${v}.`
      return I(v)
    }
    case 'randomSeed':
      return I(0)
    case 'map': {
      const [x, inLo, inHi, outLo, outHi] = a.map(num)
      if (inHi === inLo) return I(outLo)
      return I(Math.trunc(((x - inLo) * (outHi - outLo)) / (inHi - inLo) + outLo))
    }
    case 'constrain':
      return { v: Math.min(num(a[2]), Math.max(num(a[1]), num(a[0]))), int: a.every((x) => !('s' in x) && x.int) }
    case 'abs':
      return 's' in a[0] ? I(0) : { v: Math.abs(a[0].v), int: a[0].int }
    case 'min':
      return { v: Math.min(num(a[0]), num(a[1])), int: a.every((x) => !('s' in x) && x.int) }
    case 'max':
      return { v: Math.max(num(a[0]), num(a[1])), int: a.every((x) => !('s' in x) && x.int) }
    case 'sqrt':
      return F(Math.sqrt(Math.max(0, num(a[0]))))
    case 'pow':
      return F(Math.pow(num(a[0]), num(a[1])))
    case 'pulseIn': {
      const echo = pinOf(r, a[0], line)
      const turn = w.pulse?.(echo) ?? 0 // 🚰 the little wheel of a water flow sensor
      if (turn) {
        r.say = `One pulse took ${turn} microseconds.`
        return I(turn)
      }
      const cm = r.lastTrig ? w.sonar(r.lastTrig, echo) : 0
      r.say = cm ? `The echo came back after ${Math.round(cm * 58)} microseconds.` : 'No echo came back (is the sensor wired and powered?).'
      return I(Math.round(cm * 58))
    }
  }
  return I(0)
}

// a message typed in the Serial Monitor (lost if the line is not open, like on a real board)
export function sendSerial(r: Runner, text: string) {
  if (r.serialOn) r.serialIn = (r.serialIn + text).slice(0, 64)
}

function addSerial(r: Runner, text: string, newline: boolean) {
  if (!r.serialOn) {
    r.serialMissed = true
    r.say = 'Nothing appears: the Serial Monitor needs Serial.begin(9600); in setup() first.'
    return
  }
  const lines = [...r.out.serial]
  if (r.serialOpen && lines.length) lines[lines.length - 1] += text
  else lines.push(text)
  r.serialOpen = !newline
  r.out.serial = lines.slice(-MAX_SERIAL)
  r.say = `The Serial Monitor shows: ${text || '(a new line)'}`
}

function lcdWrite(r: Runner, text: string) {
  const [col, row] = r.lcdCursor
  const lcd: [string, string] = [...r.out.lcd]
  const line = lcd[row].padEnd(16, ' ')
  lcd[row] = (line.slice(0, col) + text + line.slice(col + text.length)).slice(0, 16).trimEnd()
  r.out.lcd = lcd
  r.lcdCursor = [Math.min(16, col + text.length), row]
}

function method(r: Runner, obj: string, name: string, a: Val[], line: number): Val {
  if (obj === 'Serial') {
    if (name === 'begin') {
      r.serialOn = true
      r.say = `The Serial Monitor is ready, talking at ${num(a[0])} signals a second.`
      return I(0)
    }
    if (name === 'available') {
      const n = r.serialOn ? r.serialIn.length : 0
      r.say = n ? `${n} typed letter${n === 1 ? ' is' : 's are'} waiting to be read.` : 'No message is waiting.'
      return I(n)
    }
    if (name === 'read') {
      const c = r.serialIn
      r.serialIn = c.slice(1)
      r.say = c ? `The board read the letter “${c[0]}” (number ${c.charCodeAt(0)}).` : 'There was no letter to read, so the answer is -1.'
      return I(c ? c.charCodeAt(0) & 255 : -1)
    }
    if (name === 'parseInt') {
      const m = r.serialIn.match(/-?\d+/)
      r.serialIn = m ? r.serialIn.slice(m.index! + m[0].length) : ''
      r.say = m ? `The board read the number ${Number(m[0])}.` : 'There was no number to read, so the answer is 0.'
      return I(m ? Number(m[0]) : 0)
    }
    // Serial.print(x, HEX) / Serial.print(x, BIN) for whole numbers, or Serial.print(x, 3) for 3 decimals
    const first = a[0]
    const extra = a[1] && !('s' in a[1]) ? num(a[1]) : undefined
    let text = first ? fmtNum(first) : ''
    if (first && !('s' in first) && extra !== undefined)
      text = first.int ? Math.trunc(first.v).toString(extra === 16 || extra === 2 ? extra : 10).toUpperCase() : first.v.toFixed(extra)
    addSerial(r, text, name === 'println')
    return I(0)
  }
  if (obj === 'WiFi') {
    noWireless(r, line)
    if (name === 'RSSI') {
      const v = r.world!.rssi ?? -50
      r.say = `The Wi-Fi arrives with a strength of ${v}. Nearer to 0 is stronger.`
      return I(v)
    }
    r.say = `The board joins the Wi-Fi called ${fmtNum(a[0])}.`
    return I(0)
  }
  const o = r.objects.get(obj)!
  if (o.cls === 'Phone') return phoneMethod(r, o, obj, name, a, line)
  if (o.cls !== 'Servo' && o.cls !== 'LCD') return sensorMethod(r, o, obj, name, a, line)
  if (o.cls === 'Servo') {
    if (name === 'attach') {
      o.pin = pinOf(r, a[0], line)
      r.say = `The servo listens on pin ${show(o.pin)}.`
      return I(0)
    }
    if (name === 'read') return I(o.pin ? r.out.servos.get(o.pin) ?? 90 : 90)
    if (!o.pin) throw new RunError(line, `Tell the servo its pin first: ${obj}.attach(9); in setup().`)
    const angle = Math.max(0, Math.min(180, Math.round(num(a[0]))))
    r.out.servos.set(o.pin, angle)
    r.say = `The servo arm turns to ${angle}°.`
    return I(0)
  }
  // the LCD screen
  switch (name) {
    case 'clear':
      r.out.lcd = ['', '']
      r.lcdCursor = [0, 0]
      r.say = 'The screen is wiped clean.'
      break
    case 'setCursor':
      r.lcdCursor = [Math.max(0, Math.min(15, num(a[0]))), num(a[1]) ? 1 : 0]
      r.say = `The next letters go on line ${num(a[1]) ? 2 : 1}, box ${num(a[0]) + 1}.`
      break
    case 'print': {
      const text = fmtNum(a[0], a[1] && !('s' in a[1]) ? num(a[1]) : undefined)
      lcdWrite(r, text)
      r.say = `The screen shows: ${text}`
      break
    }
    default:
      r.say = name === 'backlight' ? 'The screen light turns on.' : 'The screen is ready.'
  }
  return I(0)
}

// an Arduino Uno has no Wi-Fi or Bluetooth inside
function noWireless(r: Runner, line: number) {
  if (r.board !== 'esp32') throw new RunError(line, `The ${BOARDS[r.board].name} has no Wi-Fi or Bluetooth inside, so it can't talk to a phone. Use an ESP32.`)
}

// 📱 the phone: does the same as the phone blocks (stepMachine in program.ts)
function phoneMethod(r: Runner, o: { begun?: boolean }, obj: string, name: string, a: Val[], line: number): Val {
  noWireless(r, line)
  const w = r.world!
  const text = fmtNum(a[0])
  if (name === 'begin') {
    o.begun = true
    r.say = `The phone can now find the board. Its name is ${text}.`
    return I(0)
  }
  if (!o.begun) throw new RunError(line, `Start it first: put  ${obj}.begin("my-esp32");  in setup().`)
  switch (name) {
    case 'switchOn': {
      const on = w.phoneSwitch(text)
      r.say = `The switch ${text} on the phone is ${on ? 'ON' : 'OFF'}.`
      return I(on ? 1 : 0)
    }
    case 'held': {
      const held = w.phoneHold(text)
      r.say = held ? `The button ${text} on the phone is held down.` : `Nobody holds the button ${text} on the phone.`
      return I(held ? 1 : 0)
    }
    case 'slider': {
      const v = w.phoneSlider(text)
      r.say = `The slider ${text} on the phone is at ${v}.`
      return I(v)
    }
    case 'show': {
      // sent again in the same moment (a loop without a delay): the newest value counts
      const list = r.out.phone.get(text) ?? []
      const keep = r.shownAt.get(text) === r.now ? list.slice(0, -1) : list.slice(-29)
      r.out.phone = new Map(r.out.phone).set(text, [...keep, num(a[1])])
      r.shownAt.set(text, r.now)
      r.phoneSent++
      r.say = `Sent to the phone: ${text} = ${fmtNum(a[1])}.`
      return I(0)
    }
    default: {
      // the same alert at most once every 5 seconds, so the phone isn't flooded
      if (r.now - (r.noteTimes.get(text) ?? -Infinity) >= 5000) {
        r.noteTimes.set(text, r.now)
        r.out.notes = [...r.out.notes.slice(-4), text]
        r.phoneSent++
      }
      r.say = `Alert on the phone: ${text}`
      return I(0)
    }
  }
}

// the sensors with their own library: DHT11, IR remote, keypad, card reader, step counter
function sensorMethod(r: Runner, o: { cls: ObjectClass; pin?: string; begun?: boolean }, obj: string, name: string, a: Val[], line: number): Val {
  if (o.cls === 'Net' || o.cls === 'Friend') noWireless(r, line)
  if (name === 'begin' || name === 'init') {
    o.begun = true
    r.say = { DHT: 'The DHT11 wakes up and starts measuring.', Remote: 'The IR receiver starts listening for the remote.', Keypad: 'The keypad is ready for a code.', Card: 'The card reader is ready.', Steps: 'The step counter starts counting.', Compass: 'The compass wakes up.', GPS: 'The GPS starts listening for satellites.', Net: 'The board asks the internet for the time and the weather.', Friend: 'The board listens for another ESP32.' }[o.cls as 'DHT'] ?? 'Ready.'
    return I(0)
  }
  if (!o.begun) throw new RunError(line, `Start it first: put  ${obj}.${o.cls === 'Compass' ? 'init' : 'begin'}();  in setup().`)
  const w = r.world!
  switch (o.cls) {
    case 'Compass': {
      const d = w.compass?.() ?? null
      if (d === null) r.say = 'No answer from the compass. Check its power, and SDA → A4, SCL → A5.'
      else r.say = name === 'read' ? 'The compass measures the magnetism of the Earth.' : `The compass points to ${d}°. (0 north, 90 east, 180 south, 270 west)`
      return I(d ?? 0)
    }
    case 'GPS': {
      const g = w.gps?.(o.pin!) ?? null
      if (name === 'ready') {
        r.say = g ? 'The GPS hears enough satellites.' : `The GPS has no place yet. It needs the sky, power, and TX → pin ${show(o.pin!)}.`
        return I(g ? 1 : 0)
      }
      if (!g) {
        r.say = 'The GPS has no place yet, so it gives 0. Ask gps.ready() first.'
        return F(0)
      }
      if (name === 'metresTo') {
        const m = metres(g.lat, g.lng, num(a[0]), num(a[1]))
        r.say = `That place is ${Math.round(m)} metres away.`
        return F(m)
      }
      const v = name === 'lat' ? g.lat : name === 'lng' ? g.lng : g.speed
      r.say = name === 'speed' ? `The GPS says ${v.toFixed(1)} km/h.` : `${name === 'lat' ? 'North' : 'East'}: ${v.toFixed(4)} degrees.`
      return F(v)
    }
    case 'Net': {
      const n = w.net?.() ?? { minutes: 0, cities: {} }
      if (name === 'hour' || name === 'minute') {
        const v = name === 'hour' ? Math.floor(n.minutes / 60) % 24 : Math.floor(n.minutes % 60)
        r.say = `The internet says: the ${name} is ${v}.`
        return I(v)
      }
      const city = fmtNum(a[0])
      const found = Object.entries(n.cities).find(([c]) => c.toLowerCase() === city.toLowerCase())
      if (!found) throw new RunError(line, `The weather service does not know "${city}". It knows: ${Object.keys(n.cities).join(', ')}.`)
      const v = found[1][name === 'rain' ? 1 : 0]
      r.say = name === 'rain' ? `Chance of rain in ${found[0]}: ${v}%.` : `It is ${v} °C in ${found[0]}.`
      return I(v)
    }
    case 'Friend': {
      if (name === 'send') {
        r.out.sent = Math.round(num(a[0]))
        r.say = `The number ${r.out.sent} flies to the other ESP32.`
        return I(0)
      }
      const f = w.friend?.() ?? { got: 0, signal: -100 }
      r.say = name === 'signal' ? `The other ESP32 is heard with ${Math.round(f.signal)}. Nearer to 0 is stronger.` : `The last number from the other ESP32: ${f.got}.`
      return I(Math.round(name === 'signal' ? f.signal : f.got))
    }
    case 'DHT': {
      const d = w.dht(o.pin!)
      if (!d) {
        r.say = `No answer from the DHT11 (nan). Check its power, and DATA → pin ${show(o.pin!)}.`
        return F(NaN)
      }
      const v = name === 'readHumidity' ? d.humidity : d.temp
      r.say = name === 'readHumidity' ? `The DHT11 says the air is ${v}% wet.` : `The DHT11 says it is ${v} °C.`
      return F(v)
    }
    case 'Remote': {
      const b = w.irButton(o.pin!)
      r.say = b ? `The remote's button ${b} was pressed!` : 'No remote button is pressed (0).'
      return I(b)
    }
    case 'Keypad': {
      const c = w.bus('keypad')
      r.say = c ? `Someone typed the code ${c}.` : 'No code typed yet (0).'
      return I(c)
    }
    case 'Card': {
      const c = w.bus('card')
      r.say = c ? `Card number ${c} is on the reader.` : 'No card on the reader (0).'
      return I(c)
    }
    default: {
      const s = w.bus('steps')
      r.say = `${s} steps counted so far.`
      return I(s)
    }
  }
}

// ======================================================================
// Driving the runner from the board's clock
// ======================================================================

function stopTones(r: Runner, now: number) {
  let changed = false
  r.toneEnds.forEach((end, pin) => {
    if (now >= end) {
      r.out.tones.delete(pin)
      r.out.drive.set(pin, { mode: 'out', duty: 0 })
      r.toneEnds.delete(pin)
      changed = true
    }
  })
  return changed
}

// run one piece; returns the pause, or null when something went wrong
function advance(r: Runner): Pause | null {
  r.ran = r.line
  try {
    const res = r.gen.next()
    if (res.done) return null
    return res.value
  } catch (e) {
    if (e instanceof RunError) {
      r.error = e.message
      r.errorLine = e.line
      r.line = e.line
      return null
    }
    throw e
  }
}

// Run at full speed until a delay (or a whole loop()). Returns true if any output changed.
export function runRunner(r: Runner, w: World, now: number): boolean {
  if (r.error) return false
  r.world = w
  r.now = now
  let changed = stopTones(r, now)
  if (now < r.waitUntil) return changed
  r.waitMs = 0
  const before = outputKey(r)
  // setup() just gave a pin its pull-up: let the circuit feel it before loop() reads the pin
  // (or a button that nobody touches would look pressed for one moment)
  const pullups = () => [...r.out.drive.values()].filter((d) => d.mode === 'pullup').length
  const pulledBefore = pullups()
  const loopLine = r.sketch.funcs.get('loop')?.line ?? 0
  for (let ops = 0; ops < 2000; ops++) {
    const p = advance(r)
    if (!p) break
    r.line = p.line
    if (!p.wait && r.loops === 0 && p.line >= loopLine && pullups() > pulledBefore) break
    if (p.wait) {
      r.waitUntil = (now - r.waitUntil < 100 ? r.waitUntil : now) + p.wait // (from the end of the last delay: no time is lost)
      r.waitMs = p.wait
      break
    }
    // (the end of loop() doesn't pause: like a real board, it starts again straight away)
  }
  changed = changed || before !== outputKey(r)
  return changed || !!r.error
}

// 👣 Step mode: run exactly one line (a delay is skipped, but explained).
export function stepRunner(r: Runner, w: World, now: number): void {
  if (r.error) return
  r.world = w
  r.now = now
  r.waitUntil = 0
  r.waitMs = 0
  for (let i = 0; i < 3; i++) {
    const p = advance(r)
    if (!p) return
    r.line = p.line
    if (p.endLoop) {
      r.say = 'loop() has reached its end, so it starts again from the top!'
      return
    }
    if (p.wait) continue // the delay line's message is already there: move to the next line
    return
  }
}

// a cheap fingerprint of the outputs, to know whether to redraw
function outputKey(r: Runner) {
  const drive = [...r.out.drive].map(([p, d]) => `${p}${d.mode === 'out' ? d.duty : 'u'}`).join()
  return `${drive}|${[...r.out.tones].join()}|${[...r.out.servos].join()}|${r.out.lcd.join('/')}|${r.out.serial.length}:${r.out.serial[r.out.serial.length - 1] ?? ''}|${r.phoneSent}|${r.out.sent}|${r.out.wakes}`
}

// the variables you can see in the 📦 watch, with their values
export function watchVars(r: Runner): { name: string; value: string; local: boolean }[] {
  const list: { name: string; value: string; local: boolean }[] = []
  const one = (c: Cell) => (v: number) => (c.type === 'float' ? v.toFixed(2) : String(v))
  const add = (s: Scope, local: boolean) => s.forEach((c, name) => list.push({ name: c.list ? `${name}[ ]` : name, value: c.list ? `${c.list.slice(0, 12).map(one(c)).join(', ')}${c.list.length > 12 ? ' …' : ''}` : one(c)(c.v), local }))
  add(r.globals, false)
  r.scopes.forEach((s) => add(s, true))
  return list
}
