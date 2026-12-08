import type { LedColor, PartType } from './store'

// ======================================================================
// 💡 "Help me": one correct way to wire every mission.
//
// A plan names the parts it needs (roles) and lists the legs that must be joined (nets).
// Nets that share a leg are merged automatically, so helpers can be combined freely.
// Leg names: "role.term" (e.g. "bat.pos", "tr.base"), and for the board "B.<pin>":
//   B.PWR = the board's power pin (5V or 3V3), B.GND = either GND pin,
//   B.any:D13 = any digital pin will do (D13 is suggested), B.pwm:D9 = any ~ pin (D9 suggested).
// The help compares connections, not places on the board: any tidy layout with the
// same connections counts. Swappable legs (resistor ends, switch sides…) may be either way round.
// ======================================================================

export type Role = { type: PartType; ohms?: number; color?: LedColor }
export type Stage = {
  from: number // used from this step on (the first stage starts at 0)
  wiring: number // the step that proves this wiring works: once it passes, help moves on
  roles: Record<string, Role>
  nets: string[][]
}
export type Guide = Stage[]

type Plan = { roles: Record<string, Role>; nets: string[][] }
const plan = (...parts: Plan[]): Plan => ({
  roles: Object.assign({}, ...parts.map((p) => p.roles)),
  nets: parts.flatMap((p) => p.nets),
})
const stage = (from: number, wiring: number, ...parts: Plan[]): Stage => ({ from, wiring, ...plan(...parts) })
const one = (wiring: number, ...parts: Plan[]): Guide => [stage(0, wiring, ...parts)]

// ---------- building blocks ----------
const bat: Plan = { roles: { bat: { type: 'battery' } }, nets: [] }
const uno: Plan = { roles: { B: { type: 'arduino' } }, nets: [] }
const esp: Plan = { roles: { B: { type: 'esp32' } }, nets: [] }

// pin → resistor → LED → GND
const ledOn = (pin: string, led = 'led', r = 'r', color?: LedColor, ohms?: number): Plan => ({
  roles: { [led]: { type: 'led', color }, [r]: { type: 'resistor', ohms } },
  nets: [[`B.${pin}`, `${r}.a`], [`${r}.b`, `${led}.anode`], [`${led}.cathode`, 'B.GND']],
})
// a 3-pin module: VCC, GND and its signal pin
const module3 = (role: string, type: PartType, pin: string, out = 'out'): Plan => ({
  roles: { [role]: { type } },
  nets: [[`${role}.vcc`, 'B.PWR'], [`${role}.gnd`, 'B.GND'], [`${role}.${out}`, `B.${pin}`]],
})
// I²C: VCC, GND, SDA → A4, SCL → A5 (Arduino)
const i2c = (role: string, type: PartType): Plan => ({
  roles: { [role]: { type } },
  nets: [[`${role}.vcc`, 'B.PWR'], [`${role}.gnd`, 'B.GND'], [`${role}.sda`, 'B.A4'], [`${role}.scl`, 'B.A5']],
})
const servo = (pin = 'D9'): Plan => module3('servo', 'servo', pin, 'sig')
const buzzerOn = (pin: string): Plan => ({ roles: { bz: { type: 'buzzer' } }, nets: [['bz.pos', `B.${pin}`], ['bz.neg', 'B.GND']] })
// a light divider into an analog pin: power → light sensor → pin → resistor → GND
const lightInto = (pin: string, r: string): Plan => ({
  roles: { ldr: { type: 'ldr' }, [r]: { type: 'resistor', ohms: 10000 } },
  nets: [['B.PWR', 'ldr.a'], ['ldr.b', `B.${pin}`, `${r}.a`], [`${r}.b`, 'B.GND']],
})
// battery + → LED → resistor → battery − (the safe LED loop)
const safeLoop: Plan = plan(bat, {
  roles: { led: { type: 'led' }, r: { type: 'resistor' } },
  nets: [['bat.pos', 'led.anode'], ['led.cathode', 'r.a'], ['r.b', 'bat.neg']],
})

export const GUIDES: Record<string, Guide> = {
  // ---------- chapter 1: electricity basics ----------
  glow: one(2, bat, { roles: { led: { type: 'led' } }, nets: [['bat.pos', 'led.anode'], ['led.cathode', 'bat.neg']] }),
  protect: one(1, safeLoop),
  series: one(
    1,
    bat,
    { roles: { led: { type: 'led' }, r1: { type: 'resistor' }, r2: { type: 'resistor' } }, nets: [['bat.pos', 'led.anode'], ['led.cathode', 'r1.a'], ['r1.b', 'r2.a'], ['r2.b', 'bat.neg']] },
  ),
  parallel: [
    stage(0, 0, safeLoop),
    stage(2, 2, bat, {
      roles: { led: { type: 'led' }, r: { type: 'resistor' }, r2: { type: 'resistor' } },
      nets: [['bat.pos', 'led.anode'], ['led.cathode', 'r.a', 'r2.a'], ['r.b', 'r2.b', 'bat.neg']],
    }),
  ],
  ohm: one(1, safeLoop),
  switch: one(1, bat, {
    roles: { led: { type: 'led' }, r: { type: 'resistor' }, sw: { type: 'switch' } },
    nets: [['bat.pos', 'led.anode'], ['led.cathode', 'r.a'], ['r.b', 'sw.a'], ['sw.b', 'bat.neg']],
  }),
  lock: [
    stage(0, 1, bat, {
      roles: { led: { type: 'led' }, r: { type: 'resistor' }, sw1: { type: 'switch' }, sw2: { type: 'switch' } },
      nets: [['bat.pos', 'led.anode'], ['led.cathode', 'r.a'], ['r.b', 'sw1.a'], ['sw1.b', 'sw2.a'], ['sw2.b', 'bat.neg']],
    }),
    stage(2, 2, bat, {
      roles: { led: { type: 'led' }, r: { type: 'resistor' }, sw1: { type: 'switch' }, sw2: { type: 'switch' } },
      nets: [['bat.pos', 'led.anode'], ['led.cathode', 'r.a'], ['r.b', 'sw1.a', 'sw2.a'], ['sw1.b', 'sw2.b', 'bat.neg']],
    }),
  ],
  detective: one(0, safeLoop),
  dimmer: one(2, bat, {
    roles: { led: { type: 'led' }, pot: { type: 'pot' }, r: { type: 'resistor' } },
    nets: [['bat.pos', 'led.anode'], ['led.cathode', 'pot.a'], ['pot.w', 'r.a'], ['r.b', 'bat.neg']],
  }),
  lightmeter: one(1, bat, { roles: { led: { type: 'led' }, ldr: { type: 'ldr' } }, nets: [['bat.pos', 'led.anode'], ['led.cathode', 'ldr.a'], ['ldr.b', 'bat.neg']] }),
  rainbow: one(2, bat, {
    roles: {
      l1: { type: 'led', color: 'red' }, l2: { type: 'led', color: 'green' }, l3: { type: 'led', color: 'blue' },
      r1: { type: 'resistor' }, r2: { type: 'resistor' }, r3: { type: 'resistor' },
    },
    nets: [['bat.pos', 'l1.anode', 'l2.anode', 'l3.anode'], ['l1.cathode', 'r1.a'], ['l2.cathode', 'r2.a'], ['l3.cathode', 'r3.a'], ['r1.b', 'r2.b', 'r3.b', 'bat.neg']],
  }),

  // ---------- chapter 2: more parts ----------
  doorbell: one(1, bat, { roles: { btn: { type: 'button' }, bz: { type: 'buzzer' } }, nets: [['bat.pos', 'btn.a'], ['btn.b', 'bz.pos'], ['bz.neg', 'bat.neg']] }),
  fan: one(1, bat, { roles: { sw: { type: 'switch' }, m: { type: 'motor' } }, nets: [['bat.pos', 'sw.a'], ['sw.b', 'm.a'], ['m.b', 'bat.neg']] }),
  superswitch: one(1, bat, {
    roles: { m: { type: 'motor' }, tr: { type: 'transistor' }, btn: { type: 'button' }, r: { type: 'resistor', ohms: 1000 } },
    nets: [['bat.pos', 'm.a', 'btn.a'], ['m.b', 'tr.c'], ['tr.e', 'bat.neg'], ['btn.b', 'r.a'], ['r.b', 'tr.base']],
  }),
  streetlight: one(2, bat, {
    roles: { rt: { type: 'resistor', ohms: 47000 }, ldr: { type: 'ldr' }, tr: { type: 'transistor' }, rl: { type: 'resistor', ohms: 330 }, led: { type: 'led' } },
    nets: [['bat.pos', 'rt.a', 'rl.a'], ['rt.b', 'ldr.a', 'tr.base'], ['ldr.b', 'tr.e', 'bat.neg'], ['rl.b', 'led.anode'], ['led.cathode', 'tr.c']],
  }),

  // ---------- chapter 3: first sketches (typed code) ----------
  'first-sketch': one(0, uno),
  'code-light': one(0, uno, ledOn('D13')),
  'bug-pinmode': one(0, uno, ledOn('D13')),
  'code-blink': one(0, uno, ledOn('D13')),
  'bug-blink': one(0, uno, ledOn('D13')),
  'code-variable': one(0, uno, ledOn('D13')),
  'bug-name': one(0, uno, ledOn('D13')),
  'code-upside': one(1, uno, ledOn('D13'), { roles: { btn: { type: 'button' } }, nets: [['btn.a', 'B.D2'], ['btn.b', 'B.GND']] }),
  'bug-ghost': one(0, uno, ledOn('D13'), { roles: { btn: { type: 'button' } }, nets: [['btn.a', 'B.D2'], ['btn.b', 'B.GND']] }),
  'code-button': one(0, uno, ledOn('D13'), { roles: { btn: { type: 'button' } }, nets: [['btn.a', 'B.D2'], ['btn.b', 'B.GND']] }),
  'code-night': one(1, uno, ledOn('D13', 'led', 'r', undefined, 330), lightInto('A0', 'r2')),
  'bug-equals': one(0, uno, ledOn('D13'), { roles: { btn: { type: 'button' } }, nets: [['btn.a', 'B.D2'], ['btn.b', 'B.GND']] }),
  'code-countdown': one(0, uno, ledOn('D13')),
  'code-sos': one(0, uno, ledOn('D13')),
  'bug-forever': one(0, uno, ledOn('D13')),
  'code-hello': one(0, uno),
  'code-knob': one(0, uno, { roles: { pot: { type: 'pot' } }, nets: [['pot.a', 'B.PWR'], ['pot.b', 'B.GND'], ['pot.w', 'B.A0']] }),
  'bug-serial': one(0, uno),

  // ---------- chapter 4: Arduino with blocks ----------
  blink: one(1, uno, ledOn('D13')),
  traffic: one(1, uno, ledOn('any:D12', 'red', 'r1', 'red'), ledOn('any:D11', 'yellow', 'r2', 'yellow'), ledOn('any:D10', 'green', 'r3', 'green')),
  sos: one(0, uno, ledOn('any:D13')),
  buttonlamp: one(1, uno, ledOn('D13'), { roles: { btn: { type: 'button' } }, nets: [['btn.a', 'B.D2'], ['btn.b', 'B.GND']] }),
  knob: one(0, uno, { roles: { pot: { type: 'pot' } }, nets: [['pot.a', 'B.PWR'], ['pot.b', 'B.GND'], ['pot.w', 'B.A0']] }),
  smoothdim: one(0, uno, ledOn('pwm:D9')),
  nightlight: one(1, uno, ledOn('D13', 'led', 'r', undefined, 330), lightInto('A0', 'r2')),
  tune: one(0, uno, buzzerOn('D8')),

  // ---------- chapter 5: sensors ----------
  hotalarm: one(1, uno, module3('t', 'temp', 'A0'), buzzerOn('any:D8')),
  parking: one(1, uno, { roles: { d: { type: 'distance' } }, nets: [['d.vcc', 'B.PWR'], ['d.gnd', 'B.GND'], ['d.trig', 'B.D9'], ['d.echo', 'B.D10']] }, buzzerOn('D8')),
  burglar: one(1, uno, module3('pir', 'pir', 'D7'), buzzerOn('any:D8')),
  wave: one(0, uno, servo()),
  moodlamp: one(0, uno, {
    roles: { rgb: { type: 'rgb' }, r1: { type: 'resistor' }, r2: { type: 'resistor' }, r3: { type: 'resistor' } },
    nets: [['B.D9', 'r1.a'], ['r1.b', 'rgb.r'], ['B.D10', 'r2.a'], ['r2.b', 'rgb.g'], ['B.D11', 'r3.a'], ['r3.b', 'rgb.b'], ['rgb.gnd', 'B.GND']],
  }),
  message: one(2, uno, i2c('screen', 'display')),
  clap: one(1, uno, module3('mic', 'sound', 'D7'), ledOn('D13')),
  plant: one(1, uno, module3('soil', 'soil', 'A0'), bat, {
    roles: { relay: { type: 'relay' }, pump: { type: 'pump' } },
    nets: [['relay.vcc', 'B.PWR'], ['relay.gnd', 'B.GND'], ['relay.in', 'B.D7'], ['bat.pos', 'relay.com'], ['relay.no', 'pump.a'], ['pump.b', 'bat.neg']],
  }),

  // ---------- chapter 6: sensors in real life ----------
  touchlamp: one(1, uno, module3('touch', 'touch', 'D2'), ledOn('D13')),
  firealarm: one(1, uno, module3('flame', 'flame', 'D2'), buzzerOn('D8')),
  autowindow: one(1, uno, module3('rain', 'rain', 'D2'), servo()),
  dooralarm: one(1, uno, module3('reed', 'reed', 'D2'), buzzerOn('D8')),
  treasure: one(1, uno, module3('tilt', 'tilt', 'D2'), buzzerOn('any:D8')),
  dustbin: one(1, uno, module3('ir', 'irsensor', 'D2'), servo()),
  gasalarm: one(1, uno, module3('gas', 'gas', 'A0'), buzzerOn('D8')),
  greenhouse: [stage(0, 1, uno, module3('dht', 'dht', 'D2'), i2c('screen', 'display')), stage(3, 3, uno, module3('dht', 'dht', 'D2'), i2c('screen', 'display'), ledOn('D13'))],
  camera: one(1, uno, { roles: { joy: { type: 'joystick' } }, nets: [['joy.gnd', 'B.GND'], ['joy.vcc', 'B.PWR'], ['joy.vrx', 'B.A0']] }, servo()),
  stepcounter: one(1, uno, i2c('steps', 'accel'), i2c('screen', 'display')),
  sorter: one(1, uno, module3('line', 'line', 'D2'), servo()),
  tvremote: one(1, uno, module3('ir', 'irrecv', 'D11'), ledOn('D13')),
  doorlock: one(1, uno, i2c('keys', 'keypad'), servo()),
  schoolgate: one(1, uno, i2c('card', 'rfid'), servo(), i2c('screen', 'display')),

  // ---------- big projects and the ESP32 ----------
  smartroom: one(1, uno, module3('pir', 'pir', 'D7'), module3('t', 'temp', 'A0'), ledOn('D13', 'led', 'r', undefined, 330), bat, {
    roles: { m: { type: 'motor' }, tr: { type: 'transistor' }, rb: { type: 'resistor', ohms: 1000 } },
    nets: [['bat.pos', 'm.a'], ['m.b', 'tr.c'], ['tr.e', 'bat.neg', 'B.GND'], ['B.D9', 'rb.a'], ['rb.b', 'tr.base']],
  }),
  robotcar: one(0, uno, {
    roles: { car: { type: 'car' } },
    nets: [['car.vcc', 'B.PWR'], ['car.gnd', 'B.GND'], ['car.left', 'B.D5'], ['car.right', 'B.D6'], ['car.trig', 'B.D9'], ['car.echo', 'B.D10']],
  }),
  weather: [stage(0, 0, uno, module3('t', 'temp', 'A0'), i2c('screen', 'display')), stage(1, 1, uno, module3('t', 'temp', 'A0'), i2c('screen', 'display'), lightInto('A1', 'r'))],
  phonelight: one(0, esp, ledOn('D2')),
  dashboard: one(0, esp, module3('t', 'temp', 'D34')),
  smartplant: one(0, esp, module3('soil', 'soil', 'D34')),
  btrobot: one(0, esp, { roles: { car: { type: 'car' } }, nets: [['car.vcc', 'B.PWR'], ['car.gnd', 'B.GND'], ['car.left', 'B.D25'], ['car.right', 'B.D26']] }),
}

// the plan for the step the kid is on
export function guideStage(missionId: string, step: number): Stage | undefined {
  const g = GUIDES[missionId]
  if (!g) return undefined
  return [...g].reverse().find((s) => s.from <= step) ?? g[0]
}
