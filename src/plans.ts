import type { LedColor, PartType } from './store'

// The building blocks of the wiring plans in guides.ts and book/*.ts.
// Leg names are explained in guides.ts.

export type Role = { type: PartType; ohms?: number; color?: LedColor }
export type Stage = {
  from: number // used from this step on (the first stage starts at 0)
  wiring: number // the step that proves this wiring works: once it passes, help moves on
  roles: Record<string, Role>
  nets: string[][]
}
export type Guide = Stage[]

export type Plan = { roles: Record<string, Role>; nets: string[][] }
export const plan = (...parts: Plan[]): Plan => ({
  roles: Object.assign({}, ...parts.map((p) => p.roles)),
  nets: parts.flatMap((p) => p.nets),
})
export const stage = (from: number, wiring: number, ...parts: Plan[]): Stage => ({ from, wiring, ...plan(...parts) })
export const one = (wiring: number, ...parts: Plan[]): Guide => [stage(0, wiring, ...parts)]

// ---------- building blocks ----------
export const bat: Plan = { roles: { bat: { type: 'battery' } }, nets: [] }
export const onBreadboard: Plan = { roles: { bb: { type: 'breadboard' } }, nets: [] } // the parts go into its holes (PLUG_PLAN in breadboard.ts)
export const uno: Plan = { roles: { B: { type: 'arduino' } }, nets: [] }
export const esp: Plan = { roles: { B: { type: 'esp32' } }, nets: [] }

// pin → resistor → LED → GND
export const ledOn = (pin: string, led = 'led', r = 'r', color?: LedColor, ohms?: number): Plan => ({
  roles: { [led]: { type: 'led', color }, [r]: { type: 'resistor', ohms } },
  nets: [[`B.${pin}`, `${r}.a`], [`${r}.b`, `${led}.anode`], [`${led}.cathode`, 'B.GND']],
})
// a 3-pin module: VCC, GND and its signal pin
export const module3 = (role: string, type: PartType, pin: string, out = 'out'): Plan => ({
  roles: { [role]: { type } },
  nets: [[`${role}.vcc`, 'B.PWR'], [`${role}.gnd`, 'B.GND'], [`${role}.${out}`, `B.${pin}`]],
})
// I²C: VCC, GND, SDA → A4, SCL → A5 (Arduino)
export const i2c = (role: string, type: PartType): Plan => ({
  roles: { [role]: { type } },
  nets: [[`${role}.vcc`, 'B.PWR'], [`${role}.gnd`, 'B.GND'], [`${role}.sda`, 'B.A4'], [`${role}.scl`, 'B.A5']],
})
export const servo = (pin = 'D9'): Plan => module3('servo', 'servo', pin, 'sig')
export const buzzerOn = (pin: string): Plan => ({ roles: { bz: { type: 'buzzer' } }, nets: [['bz.pos', `B.${pin}`], ['bz.neg', 'B.GND']] })
// a light divider into an analog pin: power → light sensor → pin → resistor → GND
export const lightInto = (pin: string, r: string): Plan => ({
  roles: { ldr: { type: 'ldr' }, [r]: { type: 'resistor', ohms: 10000 } },
  nets: [['B.PWR', 'ldr.a'], ['ldr.b', `B.${pin}`, `${r}.a`], [`${r}.b`, 'B.GND']],
})
// battery + → LED → resistor → battery − (the safe LED loop)
export const safeLoop: Plan = plan(bat, {
  roles: { led: { type: 'led' }, r: { type: 'resistor' } },
  nets: [['bat.pos', 'led.anode'], ['led.cathode', 'r.a'], ['r.b', 'bat.neg']],
})
