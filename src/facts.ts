import { CLOSED, OPEN } from './lab/types'
import type { Electric } from './lab/types'
import { canPlug, plugsOf } from './breadboard'
import { TERMINALS } from './store'
import type { Part, Room, Wire } from './store'
import { simulate } from './sim'
import type { BoardDrive, Environment, SimResult } from './sim'
import { BOARDS, isBoard } from './board'
import type { BoardType } from './board'
import { scanProgram } from './program'
import type { Outputs, Program } from './program'
import type { CarState, CodeView, PhoneInputs } from './runtime'
import type { Compiled } from './arduino/lang'

// ======================================================================
// "Facts": short words for what is true on the board right now (e.g. 'lit:red', 'hot', 'ledWired').
// Missions check them, and every fact seen during a mission is remembered as a flag.
// ======================================================================

type Input = {
  parts: Part[]
  wires: Wire[]
  sim: SimResult
  running: boolean
  requireResistor: boolean
  env: Environment
  room: Room
  light: number
  program: Program
  lang: 'blocks' | 'code'
  code: CodeView // the typed sketch (when lang is 'code')
  typed: { src: string; result: Compiled } | null // the code as it is in the editor right now, checked
  out: Outputs
  car: CarState
  phone: PhoneInputs
  servoAngles: Map<number, number> // servo id → angle it is showing
  displayOn: boolean // a screen is wired, powered and showing text
}

// every output-capable pin of the first board turned fully ON: is something wired to light up?
export function allPinsHigh(parts: Part[]): BoardDrive {
  const board = parts.find((p) => isBoard(p.type))
  const drive: BoardDrive = new Map()
  if (board) BOARDS[board.type as BoardType].digital.forEach((pin) => drive.set(pin, { mode: 'out', duty: 1 }))
  return drive
}

export function computeFacts(i: Input): string[] {
  const { parts, sim, running, room } = i
  const f: string[] = []
  const types = new Set(parts.map((p) => p.type))
  types.forEach((t) => f.push(`has:${t}`))
  if (running) f.push('running')
  // 🔳 which kinds of parts sit in the breadboard, with every leg, on at least two different strips
  if (types.has('breadboard')) {
    const plugs = plugsOf(parts)
    const inIt = (p: Part) => TERMINALS[p.type].every((t) => plugs.some((x) => x.leg.partId === p.id && x.leg.term === t.name)) && new Set(TERMINALS[p.type].map((t) => sim.nodeOf({ partId: p.id, term: t.name }))).size > 1
    types.forEach((t) => canPlug(t) && parts.every((p) => p.type !== t || inIt(p)) && f.push(`plugged:${t}`))
    if (parts.some((l) => l.type === 'led' && parts.some((r) => r.type === 'resistor' && ['a', 'b'].some((t) => ['anode', 'cathode'].some((u) => sim.nodeOf({ partId: r.id, term: t }) === sim.nodeOf({ partId: l.id, term: u }))))))
      f.push('ledMeetsResistor')
  }

  // With a board, an output only counts when the CODE turns it on. Anything that is also on
  // with every pin silent (no code at all) is wired straight to power, so it doesn't count.
  const hasBoard = parts.some((p) => isBoard(p.type))
  const idle = hasBoard && running ? simulate(parts, i.wires, i.requireResistor, i.env, new Map()) : null
  const byCode = (idleSet: { has: (id: number) => boolean }, id: number) => !idle || !idleSet.has(id)
  if (idle && (idle.lit.size || idle.sounding.size || idle.motors.size || idle.relaysOn.size || idle.rgb.size)) f.push('alwaysOn')

  // lights
  const leds = parts.filter((p) => p.type === 'led')
  const litLeds = running ? leds.filter((p) => sim.lit.has(p.id) && byCode(idle?.lit ?? new Set(), p.id)) : []
  if (litLeds.length) f.push('lit')
  const litColours = new Set(litLeds.map((p) => p.color ?? 'red'))
  litColours.forEach((c) => f.push(`lit:${c}`))
  if (litColours.size === 1) f.push(`litOnly:${[...litColours][0]}`)
  if (running && litLeds.some((p) => (sim.lit.get(p.id) ?? 0) <= 0.5)) f.push('softLit')
  if (running && litLeds.some((p) => (sim.lit.get(p.id) ?? 0) >= 0.8)) f.push('brightLit')
  if (running && litLeds.some((p) => (sim.lit.get(p.id) ?? 0) <= 0.2)) f.push('veryDim')
  if (running && litLeds.some((p) => (sim.lit.get(p.id) ?? 0) >= 0.35)) f.push('glowing')
  if (running && sim.burnt.size) f.push('burnt')
  const codeRgb = [...sim.rgb].filter(([id]) => byCode(idle?.rgb ?? new Set(), id))
  if (running && codeRgb.length) {
    f.push('rgbLit')
    codeRgb.forEach(([, [r, g, b]]) => {
      const max = Math.max(r, g, b)
      const bit = (x: number) => (x > max * 0.5 ? 1 : 0)
      f.push(`rgb:${bit(r)}${bit(g)}${bit(b)}`) // which colours are mixed, e.g. rgb:110 = red + green = yellow
    })
  }

  // movement and sound
  const turning = (type: string) => parts.some((p) => p.type === type && sim.motors.has(p.id) && byCode(idle?.motors ?? new Set(), p.id))
  const buzzing = [...sim.sounding.keys()].some((id) => byCode(idle?.sounding ?? new Set(), id))
  if (running && turning('motor')) f.push('spin')
  if (running && turning('pump')) f.push('pumping')
  // how many motors turn right now (a robot with two wheels): spinCount:2
  const wheels = running ? parts.filter((p) => p.type === 'motor' && sim.motors.has(p.id) && byCode(idle?.motors ?? new Set(), p.id)).length : 0
  if (wheels) f.push(`spinCount:${wheels}`)
  if (running && turning('emagnet')) f.push('magnetOn')
  if (!hasBoard && types.has('emagnet')) {
    const test = simulate(parts.map((p) => ({ ...p, pressed: true, closed: true })), i.wires, i.requireResistor, i.env)
    if (parts.some((p) => p.type === 'emagnet' && test.motors.has(p.id))) f.push('magnetWired')
  }
  // 🕵️ an LED used as a sensor, with a resistor from leg to leg
  const eye = parts.find((p) => p.type === 'labcell')
  if (eye && parts.some((p) => p.type === 'resistor' && ['a,b', 'b,a'].some((w) => w.split(',').every((t, k) => sim.nodeOf({ partId: p.id, term: t }) === sim.nodeOf({ partId: eye.id, term: ['pos', 'neg'][k] }))) && sim.nodeOf({ partId: eye.id, term: 'pos' }) !== sim.nodeOf({ partId: eye.id, term: 'neg' }))) f.push('eyeWired')
  // 🕵️ battery + → the experiment part → a resistor → battery −: a divider to measure at
  const [cell, world] = [parts.find((p) => p.type === 'battery'), parts.find((p) => p.type === 'lab')]
  if (cell && world) {
    const at = (p: { id: number }, term: string) => sim.nodeOf({ partId: p.id, term })
    const other = (p: { id: number }, node: string) => (at(p, 'a') === node ? at(p, 'b') : at(p, 'b') === node ? at(p, 'a') : null)
    const mid = other(world, at(cell, 'pos'))
    if (mid && mid !== at(cell, 'pos') && mid !== at(cell, 'neg') && parts.some((p) => p.type === 'resistor' && other(p, mid) === at(cell, 'neg'))) f.push('labDivider')
  }
  // 🔬 the experiment part: with it closed the circuit works, with a gap it does not
  if (types.has('lab') || types.has('labcell')) {
    const works = (lab: Electric) => {
      const r = simulate(parts, i.wires, i.requireResistor, { ...i.env, lab })
      return r.lit.size + r.sounding.size + r.motors.size > 0
    }
    if (types.has('lab') ? works({ ohms: CLOSED }) && !works({ ohms: OPEN }) : works({ ohms: 60, volts: 3 }) || works({ ohms: 10, volts: 6 })) f.push('labWired')
    if (running && sim.lit.size + sim.sounding.size + sim.motors.size > 0) f.push('labOn')
  }
  if (litLeds.length) f.push(`litCount:${litLeds.length}`)
  if (running && turning('motor')) f.push(`speed:${Math.round(10 * Math.max(...parts.filter((p) => p.type === 'motor').map((p) => Math.abs(sim.motors.get(p.id) ?? 0))))}`)
  if (running && sim.transistorsOn.size) f.push('transistorOn')
  // the light divider: a light sensor and a resistor meet at a transistor's B leg
  const transistors = parts.filter((p) => p.type === 'transistor')
  if (transistors.length && types.has('ldr')) {
    const at = (partId: number, term: string) => sim.nodeOf({ partId, term })
    const touches = (type: string, node: string) => parts.some((p) => p.type === type && [at(p.id, 'a'), at(p.id, 'b')].includes(node))
    if (transistors.some((t) => touches('ldr', at(t.id, 'base')) && touches('resistor', at(t.id, 'base')))) f.push('ldrDivider')
    // a real street light: an LED is ON in the dark and OFF in the sun
    const lit = (light: number) => simulate(parts, i.wires, i.requireResistor, { ...i.env, light }).lit.size > 0
    if (lit(0.05) && !lit(1)) f.push('nightSwitch')
  }
  if (running && [...sim.relaysOn].some((id) => byCode(idle?.relaysOn ?? new Set(), id))) f.push('relayOn')
  if (running && buzzing) f.push('sound')
  if (running && i.out.tones.size && buzzing) i.out.tones.forEach((hz) => f.push(`tone:${hz}`))
  if (parts.some((p) => p.type === 'button' && p.pressed)) f.push('pressed')

  // the board and its code
  const board = parts.find((p) => isBoard(p.type))
  if (board) {
    if (i.lang === 'blocks') {
      const info = scanProgram(i.program)
      info.types.forEach((t) => f.push(`code:${t}`))
      if (info.count > 0) f.push('code')
      if (running && info.count > 0) f.push('codeRunning')
    } else {
      codeFacts(i.code, running).forEach((x) => f.push(x))
      if (i.typed) typedFacts(i.typed.src, i.typed.result).forEach((x) => f.push(x))
    }
    // "what if every pin were ON?" tells us what is wired to the pins
    const test = simulate(parts, i.wires, i.requireResistor, i.env, allPinsHigh(parts))
    if (test.lit.size > 0 || test.burnt.size > 0) f.push('ledOnPin')
    if (test.lit.size > 0 && test.burnt.size === 0) f.push('ledWired')
    if (parts.filter((p) => p.type === 'led').length >= 3 && parts.filter((p) => p.type === 'led').every((p) => test.lit.has(p.id)))
      f.push('allLedsWired')
    if (test.burnt.size === 0 && leds.every((p) => test.lit.has(p.id))) f.push(`ledsWired:${leds.length}`)
    if (test.rgb.size > 0 && test.rgbBurnt.size === 0) f.push('rgbWired')
    if (test.sounding.size > 0) f.push('buzzerWired')
    if (parts.some((p) => (p.type === 'motor' || p.type === 'pump' || p.type === 'emagnet') && test.motors.has(p.id))) f.push('motorWired')
    f.push(`motorsWired:${parts.filter((p) => p.type === 'motor' && test.motors.has(p.id)).length}`)
    if (test.relaysOn.size > 0) f.push('relayWired')
    if (sim.overloadedPins.length) f.push('pinOverload')

    // which board pin a part's leg is wired to
    const def = BOARDS[board.type as BoardType]
    const node = (partId: number, term: string) => sim.nodeOf({ partId, term })
    const pinOf = (partId: number, term: string) =>
      [...def.top, ...def.bottom].find((pin) => node(board.id, pin) === node(partId, term))
    const isGnd = (pin?: string) => pin === 'GND' || pin === 'GND2'
    const switchPins = new Set(
      parts
        .filter((p) => p.type === 'switch')
        .map((p) => [pinOf(p.id, 'a'), pinOf(p.id, 'b')])
        .map(([a, b]) => (isGnd(a) ? b : isGnd(b) ? a : undefined))
        .filter((pin) => pin && def.digital.includes(pin)),
    )
    if (switchPins.size) f.push(`switchesToPin:${switchPins.size}`)
    const buttonPins = new Set<string>()
    parts.forEach((p) => {
      if (p.type === 'button') {
        const [a, b] = [pinOf(p.id, 'a'), pinOf(p.id, 'b')]
        const pin = isGnd(a) && b && def.digital.includes(b) ? b : isGnd(b) && a && def.digital.includes(a) ? a : ''
        if (pin) {
          f.push('buttonToPin')
          buttonPins.add(pin)
          f.push(`buttonsToPin:${buttonPins.size}`)
          if (p.pressed) f.push(`press:${pin}`) // which button is held down
        }
      }
      if (p.type === 'pot') {
        const ends = [pinOf(p.id, 'a'), pinOf(p.id, 'b')]
        const mid = pinOf(p.id, 'w')
        if (mid && def.analog.includes(mid) && ends.includes(def.power) && ends.some(isGnd)) f.push('potToAnalog')
      }
      if (p.type === 'ldr' && [pinOf(p.id, 'a'), pinOf(p.id, 'b')].some((pin) => pin && def.analog.includes(pin))) f.push('ldrToAnalog')
    })
  }
  // modules with power
  parts.forEach((p) => sim.powered.has(p.id) && f.push(`powered:${p.type}`))
  if (i.displayOn) f.push('screenText')
  // what the screen shows: each number and word, e.g. lcdNum:12, lcdWord:riya
  if (i.displayOn) {
    const shown = i.out.lcd.join(' ')
    shown.match(/-?\d+(\.\d+)?/g)?.forEach((n) => f.push(`lcdNum:${Number(n)}`))
    shown.match(/[a-z]+/gi)?.forEach((w) => f.push(`lcdWord:${w.toLowerCase()}`))
    // in which box (0 … 15) the first sign of each line stands, for little figures that move
    i.out.lcd.forEach((line, n) => /\S/.test(line) && f.push(`lcdAt${n + 1}:${line.search(/\S/)}`, `lcdLen${n + 1}:${line.trim().length}`))
  }
  i.servoAngles.forEach((a) => f.push(`servo:${Math.round(a / 10) * 10}`))

  // serial monitor: did the numbers change a lot? (e.g. turning a knob)
  const nums = i.out.serial.map((l) => Number(l.split(' ').pop())).filter((n) => Number.isFinite(n))
  if (i.out.serial.length) f.push('serialPrinted')
  if (nums.length > 1 && Math.max(...nums) - Math.min(...nums) >= 300) f.push('serialRange')
  // the last line: its number (up to 300) and its words, e.g. said:25, saidWord:open
  const lastLine = i.out.serial[i.out.serial.length - 1] ?? ''
  const lastNum = lastLine.match(/-?\d+(\.\d+)?(?=\D*$)/)
  if (lastNum && Math.abs(Number(lastNum[0])) <= 300) f.push(`said:${Math.round(Number(lastNum[0]))}`)
  if (lastNum && Math.abs(Number(lastNum[0])) > 300) f.push(`big:${Math.round(Number(lastNum[0]) / 10) * 10}`) // … a big one, to the next ten
  lastLine.match(/[a-z]+/gi)?.forEach((w) => f.push(`saidWord:${w.toLowerCase()}`))
  // counting up: the last three numbers printed each go up by one
  const last = nums.slice(-3)
  if (last.length === 3 && last[1] === last[0] + 1 && last[2] === last[1] + 1) f.push('serialCounting')
  if (i.out.serial.some((l) => /hello/i.test(l))) f.push('serialHello')

  // the room
  if (room.temp >= 30) f.push('hot')
  if (room.temp <= 25) f.push('cool')
  if (room.distance <= 20) f.push('close')
  if (room.distance >= 60) f.push('far')
  if (room.motion) f.push('motion')
  if (room.sound >= 0.5) f.push('clap')
  if (room.moisture < 0.3) f.push('dry')
  if (room.moisture > 0.6) f.push('wet')
  // the "Sensors in real life" world
  if (room.touch) f.push('touched')
  if (room.flame > 0.3) f.push('fire')
  if (room.rain > 0.2) f.push('raining')
  if (room.doorOpen) f.push('doorOpen')
  if (room.tilted) f.push('tilted')
  if (room.obstacle) f.push('obstacle')
  if (room.onLine) f.push('onLine')
  if (room.gas > 0.5) f.push('gasHigh')
  if (room.gas < 0.2) f.push('gasLow')
  if (room.humidity >= 70) f.push('humid')
  if (room.joyX < -0.5) f.push('joyLeft')
  if (room.joyX > 0.5) f.push('joyRight')
  if (Math.abs(room.joyX) < 0.2) f.push('joyMiddle')
  if (room.walking) f.push('walking')
  if (room.steps >= 10) f.push('steps10')
  f.push(`stepsNow:${room.steps}`, `humidityNow:${Math.round(room.humidity)}`)
  if (room.irButton) f.push(`irButton:${room.irButton}`)
  if (room.keypadCode) f.push(`keypad:${room.keypadCode}`)
  if (room.card) f.push(`card:${room.card}`)
  // the same as numbers, for missions that compare what is measured with what the code shows
  f.push(`tempNow:${Math.round(room.temp)}`, `distNow:${Math.round(room.distance)}`, `lightNow:${Math.round(i.light * 10)}`)
  f.push(`gasNow:${Math.round(room.gas * 10)}`, `magnetNow:${Math.round(room.magnet * 10)}`, `soilNow:${Math.round(room.moisture * 10)}`, `material:${room.material}`)
  f.push(`switchesOn:${parts.filter((p) => p.type === 'switch' && p.closed).length}`)
  parts.forEach((p) => p.type === 'pot' && f.push(`knobNow:${Math.round((p.knob ?? 0.5) * 10)}`))
  if (i.light <= 0.35) f.push('dark')
  if (i.light >= 0.7) f.push('bright')

  // the phone
  if (i.out.phone.size) f.push('phoneData')
  if ([...i.out.phone.values()].some((v) => v.length >= 5)) f.push('phoneData5')
  // what the phone shows now (phoneNow:heat:22) and which alerts came (note:water)
  i.out.phone.forEach((v, label) => f.push(`phoneNow:${label.toLowerCase()}:${Math.round(v[v.length - 1])}`))
  if (i.out.notes.length) f.push(`notes:${i.out.notes.length}`) // how many alerts came
  i.out.notes.forEach((text) => f.push(`note:${text.toLowerCase().match(/[a-z]+/)?.[0]}`))
  if (i.out.notes.length) f.push('notified')
  if (Object.values(i.phone.switches).some(Boolean)) f.push('phoneSwitchOn')
  Object.entries(i.phone.holds).forEach(([name, held]) => held && f.push(`phoneHold:${name}`))

  // the robot car
  const car = i.car
  if (car.travelled > 60) f.push('carMoved')
  if (car.turned > 1.2) f.push('carTurned')
  if (car.crashed) f.push('carCrash')
  if (car.travelled > 250 && car.turned > 1.5 && !car.crashed) f.push('carAvoided')
  return f
}

// Facts about typed code. Each Arduino word also counts as the matching block, so block missions can be done in code too.
const AS_BLOCK: Record<string, string[]> = {
  digitalWrite: ['code:write'],
  analogWrite: ['code:pwm'],
  delay: ['code:wait'],
  for: ['code:repeat'],
  if: ['code:if'],
  'Serial.println': ['code:print'],
  'Serial.print': ['code:print'],
  analogRead: ['code:v:analog'],
  digitalRead: ['code:c:pressed', 'code:c:high', 'code:v:digital'],
  pulseIn: ['code:v:dist'],
  tone: ['code:tone'],
  noTone: ['code:noTone'],
  'Servo.write': ['code:servo'],
  'LCD.print': ['code:lcd'],
  'LCD.clear': ['code:lcdClear'],
  'DHT.readHumidity': ['code:v:humidity'],
  'DHT.readTemperature': ['code:v:dhtTemp'],
  'Remote.button': ['code:v:irButton'],
  'Keypad.code': ['code:v:keypad'],
  'Card.cardNumber': ['code:v:card'],
  'Steps.count': ['code:v:steps'],
  'Phone.switchOn': ['code:c:phoneSwitch'],
  'Phone.held': ['code:c:phoneHold'],
  'Phone.slider': ['code:v:phoneSlider'],
  'Phone.show': ['code:phoneShow'],
  'Phone.notify': ['code:phoneNotify'],
  random: ['code:v:random'],
  millis: ['code:v:time'],
}
function codeFacts(v: CodeView, running: boolean): string[] {
  const f: string[] = []
  const info = v.info
  if (!running || !info) return f
  if (v.error) return ['codeError']
  info.words.forEach((w) => {
    f.push(`kw:${w}`)
    AS_BLOCK[w]?.forEach((b) => f.push(b))
  })
  info.setupWords.forEach((w) => f.push(`kwSetup:${w}`))
  info.loopWords.forEach((w) => f.push(`kwLoop:${w}`))
  if (info.words.has('int') || info.words.has('float') || info.words.has('long')) f.push('code:set')
  if (info.varInDelay) f.push('varInDelay')
  if (info.comments) f.push('hasComment')
  if (info.globals.length) f.push('globalVar')
  if (info.statements > 0) f.push('code')
  if (v.runError) f.push('runError')
  else f.push('codeOk')
  if (info.statements > 0 && !v.runError) f.push('codeRunning')
  if (v.weakPins.length) f.push('weakPin')
  if (v.floatPins.length) f.push('floatingPin')
  if (v.inLoop) f.push('inLoop')
  if (v.serialMissed) f.push('serialMissed')
  return f
}

// What has been typed so far (true even before Start), so steps can follow the typing.
function typedFacts(src: string, c: Compiled): string[] {
  const f: string[] = []
  if (/void\s+setup\s*\(\s*\)\s*\{/.test(src)) f.push('typedSetup')
  if (/void\s+loop\s*\(\s*\)\s*\{/.test(src)) f.push('typedLoop')
  if (/\/\/\s*\S/.test(src)) f.push('typedComment')
  if (!c.ok) return [...f, 'typedError']
  f.push('typedOk')
  c.info.words.forEach((w) => {
    f.push(`typed:${w}`)
    AS_BLOCK[w]?.forEach((b) => f.push(b)) // typed code counts as the matching blocks, even before Start
  })
  if (c.info.statements > 0) f.push('code')
  if (c.info.words.has('int') || c.info.words.has('float') || c.info.words.has('long')) f.push('code:set')
  c.info.setupWords.forEach((w) => f.push(`typedSetup:${w}`))
  c.info.loopWords.forEach((w) => f.push(`typedLoop:${w}`))
  if (c.info.varInDelay) f.push('typedVarInDelay')
  // line-by-line typing steps: ON and OFF lines, how many waits, how many boxes, a box used as the pin
  const plain = src.replace(/\/\/.*$/gm, '')
  for (const m of plain.matchAll(/digitalWrite\s*\(\s*\w+\s*,\s*(HIGH|LOW)\s*\)\s*;/g)) f.push(`typedWrite:${m[1]}`)
  if ((plain.match(/digitalWrite\s*\(\s*\w+\s*,\s*HIGH\s*\)\s*;/g) ?? []).length >= 2) f.push('typedHigh2')
  const delays = (plain.match(/delay\s*\([^)]*\)\s*;/g) ?? []).length
  for (let k = 1; k <= delays; k++) f.push(`typedDelay${k}`)
  for (let k = 1; k <= c.info.globals.length; k++) f.push(`typedGlobals${k}`)
  if (/pinMode\s*\(\s*[A-Za-z_]\w*\s*,/.test(plain) && !/pinMode\s*\(\s*(LED_BUILTIN|A\d)\s*,/.test(plain)) f.push('typedPinVar')
  if (c.info.globals.length) f.push('typedGlobal')
  // listening and deciding: INPUT_PULLUP, two pin jobs, comparing with == LOW, how many for loops
  if (/pinMode\s*\(\s*\w+\s*,\s*INPUT_PULLUP\s*\)/.test(plain)) f.push('typedPullup')
  if ((plain.match(/pinMode\s*\([^)]*\)\s*;/g) ?? []).length >= 2) f.push('typedPinModes2')
  if (/==\s*LOW\b|\bLOW\s*==/.test(plain)) f.push('typedIsLow')
  if (/<\s*\d+/.test(plain) && c.info.words.has('if')) f.push('typedLessThan')
  const fors = (plain.match(/\bfor\s*\(/g) ?? []).length
  for (let k = 1; k <= fors; k++) f.push(`typedFor${k}`)
  const prints = (plain.match(/Serial\.println?\s*\(/g) ?? []).length
  for (let k = 1; k <= prints; k++) f.push(`typedPrint${k}`)
  // a TMP36 temperature reading in typed code: analogRead, then the "− 0.5 volts, × 100" maths
  if (c.info.words.has('analogRead') && /-\s*0?\.5\b|-\s*500\b/.test(src) && /\*\s*100\b|\/\s*10\b/.test(src)) f.push('code:v:temp')
  return f
}

// how many different values of a remembered kind (e.g. 'tone:') were seen
export const countFlags = (flags: string[], prefix: string) => flags.filter((x) => x.startsWith(prefix)).length
