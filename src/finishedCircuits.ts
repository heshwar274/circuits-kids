import type { Circuit } from './missions'

// Made by scripts/make-finished.ts (npm run make:finished). Do not change by hand.
export const FINISHED_CIRCUITS: Record<string, Circuit> = {
  glow: {
    parts: [
      { key: 'bat', type: 'battery', x: -30, y: 249, volts: 9 },
      { key: 'led', type: 'led', x: 40, y: 40, color: 'red' },
    ],
    wires: [
      { from: 'led.anode', to: 'bat.pos', bends: [{ x: 60, y: 223 },{ x: 164, y: 223 }] },
      { from: 'bat.neg', to: 'led.cathode', bends: [{ x: -24, y: 207 },{ x: 80, y: 207 }] },
    ],
  },
  protect: {
    parts: [
      { key: 'bat', type: 'battery', x: 35, y: 249, volts: 9 },
      { key: 'r', type: 'resistor', x: 40, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 170, y: 40, color: 'red' },
    ],
    wires: [
      { from: 'led.anode', to: 'bat.pos', bends: [{ x: 190, y: 223 },{ x: 229, y: 223 }] },
      { from: 'r.b', to: 'led.cathode', bends: [{ x: 134, y: 207 },{ x: 210, y: 207 }] },
      { from: 'bat.neg', to: 'r.a', bends: [{ x: 41, y: 207 },{ x: 46, y: 207 }] },
    ],
  },
  series: {
    parts: [
      { key: 'bat', type: 'battery', x: 100, y: 249, volts: 9 },
      { key: 'r2', type: 'resistor', x: 40, y: 123, ohms: 220 },
      { key: 'r1', type: 'resistor', x: 170, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 300, y: 40, color: 'red' },
    ],
    wires: [
      { from: 'bat.pos', to: 'led.anode', bends: [{ x: 294, y: 207 },{ x: 320, y: 207 }] },
      { from: 'r1.b', to: 'led.cathode', bends: [{ x: 264, y: 223 },{ x: 340, y: 223 }] },
      { from: 'r2.b', to: 'r1.a', bends: [{ x: 134, y: 207 },{ x: 176, y: 207 }] },
      { from: 'r2.a', to: 'bat.neg', bends: [{ x: 46, y: 207 },{ x: 106, y: 207 }] },
    ],
  },
  parallel: {
    parts: [
      { key: 'bat', type: 'battery', x: 100, y: 249, volts: 9 },
      { key: 'r2', type: 'resistor', x: 40, y: 123, ohms: 1000 },
      { key: 'r', type: 'resistor', x: 170, y: 123, ohms: 1000 },
      { key: 'led', type: 'led', x: 300, y: 40, color: 'red' },
    ],
    wires: [
      { from: 'bat.pos', to: 'led.anode', bends: [{ x: 294, y: 207 },{ x: 320, y: 207 }] },
      { from: 'r2.b', to: 'r.b', bends: [{ x: 134, y: 223 },{ x: 264, y: 223 }] },
      { from: 'r.b', to: 'led.cathode', bends: [{ x: 264, y: 223 },{ x: 340, y: 223 }] },
      { from: 'r2.a', to: 'bat.neg', bends: [{ x: 46, y: 207 },{ x: 106, y: 207 }] },
      { from: 'bat.neg', to: 'r.a', bends: [{ x: 106, y: 207 },{ x: 176, y: 207 }] },
    ],
  },
  ohm: {
    parts: [
      { key: 'bat', type: 'battery', x: 35, y: 249, volts: 9 },
      { key: 'r', type: 'resistor', x: 40, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 170, y: 40, color: 'red' },
    ],
    wires: [
      { from: 'led.anode', to: 'bat.pos', bends: [{ x: 190, y: 223 },{ x: 229, y: 223 }] },
      { from: 'r.b', to: 'led.cathode', bends: [{ x: 134, y: 207 },{ x: 210, y: 207 }] },
      { from: 'bat.neg', to: 'r.a', bends: [{ x: 41, y: 207 },{ x: 46, y: 207 }] },
    ],
  },
  switch: {
    parts: [
      { key: 'bat', type: 'battery', x: 100, y: 249, volts: 9 },
      { key: 'sw', type: 'switch', x: 40, y: 119, closed: false },
      { key: 'r', type: 'resistor', x: 170, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 300, y: 40, color: 'red' },
    ],
    wires: [
      { from: 'bat.pos', to: 'led.anode', bends: [{ x: 294, y: 223 },{ x: 320, y: 223 }] },
      { from: 'r.b', to: 'led.cathode', bends: [{ x: 264, y: 207 },{ x: 340, y: 207 }] },
      { from: 'sw.b', to: 'r.a', bends: [{ x: 134, y: 207 },{ x: 176, y: 207 }] },
      { from: 'sw.a', to: 'bat.neg', bends: [{ x: 46, y: 207 },{ x: 106, y: 207 }] },
    ],
  },
  lock: {
    parts: [
      { key: 'bat', type: 'battery', x: 165, y: 249, volts: 9 },
      { key: 'sw2', type: 'switch', x: 40, y: 119, closed: false },
      { key: 'sw1', type: 'switch', x: 170, y: 119, closed: false },
      { key: 'r', type: 'resistor', x: 300, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 430, y: 40, color: 'red' },
    ],
    wires: [
      { from: 'bat.pos', to: 'led.anode', bends: [{ x: 359, y: 207 },{ x: 450, y: 207 }] },
      { from: 'r.b', to: 'led.cathode', bends: [{ x: 394, y: 223 },{ x: 470, y: 223 }] },
      { from: 'sw1.b', to: 'r.a', bends: [{ x: 264, y: 207 },{ x: 306, y: 207 }] },
      { from: 'sw2.b', to: 'sw1.a', bends: [{ x: 134, y: 207 },{ x: 176, y: 207 }] },
      { from: 'sw2.a', to: 'bat.neg', bends: [{ x: 46, y: 223 },{ x: 171, y: 223 }] },
    ],
  },
  detective: {
    parts: [
      { key: 'bat', type: 'battery', x: 35, y: 249, volts: 9 },
      { key: 'r', type: 'resistor', x: 40, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 170, y: 40, color: 'red' },
    ],
    wires: [
      { from: 'led.anode', to: 'bat.pos', bends: [{ x: 190, y: 223 },{ x: 229, y: 223 }] },
      { from: 'r.b', to: 'led.cathode', bends: [{ x: 134, y: 207 },{ x: 210, y: 207 }] },
      { from: 'bat.neg', to: 'r.a', bends: [{ x: 41, y: 207 },{ x: 46, y: 207 }] },
    ],
  },
  dimmer: {
    parts: [
      { key: 'bat', type: 'battery', x: 100, y: 249, volts: 9 },
      { key: 'r', type: 'resistor', x: 40, y: 123, ohms: 330 },
      { key: 'pot', type: 'pot', x: 170, y: 105, ohms: 10000, knob: 0.5 },
      { key: 'led', type: 'led', x: 300, y: 40, color: 'red' },
    ],
    wires: [
      { from: 'bat.pos', to: 'led.anode', bends: [{ x: 294, y: 207 },{ x: 320, y: 207 }] },
      { from: 'pot.b', to: 'led.cathode', bends: [{ x: 264, y: 223 },{ x: 340, y: 223 }] },
      { from: 'r.b', to: 'pot.w', bends: [{ x: 134, y: 207 },{ x: 220, y: 207 }] },
      { from: 'r.a', to: 'bat.neg', bends: [{ x: 46, y: 207 },{ x: 106, y: 207 }] },
    ],
  },
  lightmeter: {
    parts: [
      { key: 'bat', type: 'battery', x: 35, y: 249, volts: 9 },
      { key: 'ldr', type: 'ldr', x: 40, y: 123 },
      { key: 'led', type: 'led', x: 170, y: 40, color: 'red' },
    ],
    wires: [
      { from: 'led.anode', to: 'bat.pos', bends: [{ x: 190, y: 223 },{ x: 229, y: 223 }] },
      { from: 'ldr.b', to: 'led.cathode', bends: [{ x: 134, y: 207 },{ x: 210, y: 207 }] },
      { from: 'bat.neg', to: 'ldr.a', bends: [{ x: 41, y: 207 },{ x: 46, y: 207 }] },
    ],
  },
  rainbow: {
    parts: [
      { key: 'bat', type: 'battery', x: 255, y: 265, volts: 9 },
      { key: 'l3', type: 'led', x: 40, y: 40, color: 'blue' },
      { key: 'r3', type: 'resistor', x: 130, y: 123, ohms: 330 },
      { key: 'l1', type: 'led', x: 260, y: 40, color: 'red' },
      { key: 'r1', type: 'resistor', x: 350, y: 123, ohms: 330 },
      { key: 'r2', type: 'resistor', x: 480, y: 123, ohms: 330 },
      { key: 'l2', type: 'led', x: 610, y: 40, color: 'green' },
    ],
    wires: [
      { from: 'l3.anode', to: 'l1.anode', bends: [{ x: 60, y: 239 },{ x: 280, y: 239 }] },
      { from: 'l1.anode', to: 'bat.pos', bends: [{ x: 280, y: 239 },{ x: 449, y: 239 }] },
      { from: 'bat.pos', to: 'l2.anode', bends: [{ x: 449, y: 239 },{ x: 630, y: 239 }] },
      { from: 'l1.cathode', to: 'r1.a', bends: [{ x: 300, y: 207 },{ x: 356, y: 207 }] },
      { from: 'r2.b', to: 'l2.cathode', bends: [{ x: 574, y: 207 },{ x: 650, y: 207 }] },
      { from: 'l3.cathode', to: 'r3.a', bends: [{ x: 80, y: 207 },{ x: 136, y: 207 }] },
      { from: 'r3.b', to: 'bat.neg', bends: [{ x: 224, y: 223 },{ x: 261, y: 223 }] },
      { from: 'bat.neg', to: 'r1.b', bends: [{ x: 261, y: 223 },{ x: 444, y: 223 }] },
      { from: 'r1.b', to: 'r2.a', bends: [{ x: 444, y: 223 },{ x: 486, y: 223 }] },
    ],
  },
  doorbell: {
    parts: [
      { key: 'bat', type: 'battery', x: 50, y: 214, volts: 9 },
      { key: 'bz', type: 'buzzer', x: 40, y: 40 },
      { key: 'btn', type: 'button', x: 160, y: 80, pressed: false },
    ],
    wires: [
      { from: 'bat.pos', to: 'btn.b', bends: [{ x: 244, y: 172 },{ x: 254, y: 172 }] },
      { from: 'bz.pos', to: 'btn.a', bends: [{ x: 72, y: 172 },{ x: 166, y: 172 }] },
      { from: 'bat.neg', to: 'bz.neg', bends: [{ x: 56, y: 188 },{ x: 98, y: 188 }] },
    ],
  },
  fan: {
    parts: [
      { key: 'bat', type: 'battery', x: 55, y: 188, volts: 9 },
      { key: 'm', type: 'motor', x: 40, y: 40 },
      { key: 'sw', type: 'switch', x: 170, y: 74, closed: false },
    ],
    wires: [
      { from: 'bat.pos', to: 'sw.b', bends: [{ x: 249, y: 162 },{ x: 264, y: 162 }] },
      { from: 'm.b', to: 'sw.a', bends: [{ x: 110, y: 162 },{ x: 176, y: 162 }] },
      { from: 'bat.neg', to: 'm.a', bends: [{ x: 61, y: 162 },{ x: 70, y: 162 }] },
    ],
  },
  superswitch: {
    parts: [
      { key: 'bat', type: 'battery', x: 55, y: 214, volts: 9 },
      { key: 'tr', type: 'transistor', x: 40, y: 40 },
      { key: 'm', type: 'motor', x: 140, y: 50 },
      { key: 'btn', type: 'button', x: 270, y: 80, pressed: false },
      { key: 'r', type: 'resistor', x: 400, y: 88, ohms: 1000 },
    ],
    wires: [
      { from: 'm.b', to: 'bat.pos', bends: [{ x: 210, y: 172 },{ x: 249, y: 172 }] },
      { from: 'bat.pos', to: 'btn.a', bends: [{ x: 249, y: 172 },{ x: 276, y: 172 }] },
      { from: 'tr.c', to: 'm.a', bends: [{ x: 95, y: 172 },{ x: 170, y: 172 }] },
      { from: 'tr.e', to: 'bat.neg', bends: [{ x: 55, y: 172 },{ x: 61, y: 172 }] },
      { from: 'btn.b', to: 'r.a', bends: [{ x: 364, y: 172 },{ x: 406, y: 172 }] },
      { from: 'tr.base', to: 'r.b', bends: [{ x: 75, y: 188 },{ x: 494, y: 188 }] },
    ],
  },
  streetlight: {
    parts: [
      { key: 'bat', type: 'battery', x: 200, y: 249, volts: 9 },
      { key: 'ldr', type: 'ldr', x: 40, y: 123 },
      { key: 'tr', type: 'transistor', x: 170, y: 75 },
      { key: 'rt', type: 'resistor', x: 270, y: 123, ohms: 47000 },
      { key: 'rl', type: 'resistor', x: 400, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 530, y: 40, color: 'red' },
    ],
    wires: [
      { from: 'rt.b', to: 'bat.pos', bends: [{ x: 364, y: 207 },{ x: 394, y: 207 }] },
      { from: 'bat.pos', to: 'rl.a', bends: [{ x: 394, y: 207 },{ x: 406, y: 207 }] },
      { from: 'ldr.b', to: 'tr.base', bends: [{ x: 134, y: 207 },{ x: 205, y: 207 }] },
      { from: 'tr.base', to: 'rt.a', bends: [{ x: 205, y: 207 },{ x: 276, y: 207 }] },
      { from: 'ldr.a', to: 'tr.e', bends: [{ x: 46, y: 223 },{ x: 185, y: 223 }] },
      { from: 'tr.e', to: 'bat.neg', bends: [{ x: 185, y: 223 },{ x: 206, y: 223 }] },
      { from: 'rl.b', to: 'led.anode', bends: [{ x: 494, y: 207 },{ x: 550, y: 207 }] },
      { from: 'tr.c', to: 'led.cathode', bends: [{ x: 225, y: 223 },{ x: 570, y: 223 }] },
    ],
  },
  'first-sketch': {
    parts: [
      { key: 'B', type: 'arduino', x: -135, y: 88 },
    ],
    wires: [

    ],
  },
  'code-light': {
    parts: [
      { key: 'B', type: 'arduino', x: -25, y: 249 },
      { key: 'r', type: 'resistor', x: 40, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 170, y: 40, color: 'red' },
    ],
    wires: [
      { from: 'B.D13', to: 'r.a', bends: [{ x: 25, y: 207 },{ x: 46, y: 207 }] },
      { from: 'r.b', to: 'led.anode', bends: [{ x: 134, y: 207 },{ x: 190, y: 207 }] },
      { from: 'B.GND2', to: 'led.cathode', bends: [{ x: 3, y: 223 },{ x: 210, y: 223 }] },
    ],
  },
  'code-blink': {
    parts: [
      { key: 'B', type: 'arduino', x: -25, y: 249 },
      { key: 'r', type: 'resistor', x: 40, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 170, y: 40, color: 'red' },
    ],
    wires: [
      { from: 'B.D13', to: 'r.a', bends: [{ x: 25, y: 207 },{ x: 46, y: 207 }] },
      { from: 'r.b', to: 'led.anode', bends: [{ x: 134, y: 207 },{ x: 190, y: 207 }] },
      { from: 'B.GND2', to: 'led.cathode', bends: [{ x: 3, y: 223 },{ x: 210, y: 223 }] },
    ],
  },
  'code-variable': {
    parts: [
      { key: 'B', type: 'arduino', x: -25, y: 249 },
      { key: 'r', type: 'resistor', x: 40, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 170, y: 40, color: 'red' },
    ],
    wires: [
      { from: 'B.D13', to: 'r.a', bends: [{ x: 25, y: 207 },{ x: 46, y: 207 }] },
      { from: 'r.b', to: 'led.anode', bends: [{ x: 134, y: 207 },{ x: 190, y: 207 }] },
      { from: 'B.GND2', to: 'led.cathode', bends: [{ x: 3, y: 223 },{ x: 210, y: 223 }] },
    ],
  },
  'code-upside': {
    parts: [
      { key: 'B', type: 'arduino', x: 40, y: 249 },
      { key: 'r', type: 'resistor', x: 40, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 170, y: 40, color: 'red' },
      { key: 'btn', type: 'button', x: 260, y: 115, pressed: false },
    ],
    wires: [
      { from: 'r.a', to: 'B.D13', bends: [{ x: 46, y: 207 },{ x: 90, y: 207 }] },
      { from: 'r.b', to: 'led.anode', bends: [{ x: 134, y: 207 },{ x: 190, y: 207 }] },
      { from: 'B.D2', to: 'btn.b', bends: [{ x: 332, y: 207 },{ x: 354, y: 207 }] },
      { from: 'B.GND2', to: 'led.cathode', bends: [{ x: 68, y: 223 },{ x: 210, y: 223 }] },
      { from: 'led.cathode', to: 'btn.a', bends: [{ x: 210, y: 223 },{ x: 266, y: 223 }] },
    ],
  },
  'code-button': {
    parts: [
      { key: 'B', type: 'arduino', x: 40, y: 249 },
      { key: 'r', type: 'resistor', x: 40, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 170, y: 40, color: 'red' },
      { key: 'btn', type: 'button', x: 260, y: 115, pressed: false },
    ],
    wires: [
      { from: 'r.a', to: 'B.D13', bends: [{ x: 46, y: 207 },{ x: 90, y: 207 }] },
      { from: 'r.b', to: 'led.anode', bends: [{ x: 134, y: 207 },{ x: 190, y: 207 }] },
      { from: 'B.D2', to: 'btn.b', bends: [{ x: 332, y: 207 },{ x: 354, y: 207 }] },
      { from: 'B.GND2', to: 'led.cathode', bends: [{ x: 68, y: 223 },{ x: 210, y: 223 }] },
      { from: 'led.cathode', to: 'btn.a', bends: [{ x: 210, y: 223 },{ x: 266, y: 223 }] },
    ],
  },
  'code-night': {
    parts: [
      { key: 'B', type: 'arduino', x: 120, y: 265 },
      { key: 'ldr', type: 'ldr', x: 40, y: 123 },
      { key: 'r', type: 'resistor', x: 170, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 300, y: 40, color: 'red' },
      { key: 'r2', type: 'resistor', x: 390, y: 123, ohms: 10000 },
    ],
    wires: [
      { from: 'B.D13', to: 'r.a', bends: [{ x: 170, y: 207 },{ x: 176, y: 207 }] },
      { from: 'r.b', to: 'led.anode', bends: [{ x: 264, y: 207 },{ x: 320, y: 207 }] },
      { from: 'ldr.a', to: 'B.5V', bends: [{ x: 46, y: 207 },{ x: 102, y: 207 },{ x: 102, y: 449 },{ x: 203, y: 449 }] },
      { from: 'ldr.b', to: 'B.A0', bends: [{ x: 134, y: 239 },{ x: 458, y: 239 },{ x: 458, y: 449 },{ x: 247, y: 449 }] },
      { from: 'B.A0', to: 'r2.b', bends: [{ x: 247, y: 449 },{ x: 458, y: 449 },{ x: 458, y: 239 },{ x: 484, y: 239 }] },
      { from: 'B.GND2', to: 'led.cathode', bends: [{ x: 148, y: 223 },{ x: 340, y: 223 }] },
      { from: 'led.cathode', to: 'r2.a', bends: [{ x: 340, y: 223 },{ x: 396, y: 223 }] },
    ],
  },
  'code-countdown': {
    parts: [
      { key: 'B', type: 'arduino', x: -25, y: 249 },
      { key: 'r', type: 'resistor', x: 40, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 170, y: 40, color: 'red' },
    ],
    wires: [
      { from: 'B.D13', to: 'r.a', bends: [{ x: 25, y: 207 },{ x: 46, y: 207 }] },
      { from: 'r.b', to: 'led.anode', bends: [{ x: 134, y: 207 },{ x: 190, y: 207 }] },
      { from: 'B.GND2', to: 'led.cathode', bends: [{ x: 3, y: 223 },{ x: 210, y: 223 }] },
    ],
  },
  'code-sos': {
    parts: [
      { key: 'B', type: 'arduino', x: -25, y: 249 },
      { key: 'r', type: 'resistor', x: 40, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 170, y: 40, color: 'red' },
    ],
    wires: [
      { from: 'B.D13', to: 'r.a', bends: [{ x: 25, y: 207 },{ x: 46, y: 207 }] },
      { from: 'r.b', to: 'led.anode', bends: [{ x: 134, y: 207 },{ x: 190, y: 207 }] },
      { from: 'B.GND2', to: 'led.cathode', bends: [{ x: 3, y: 223 },{ x: 210, y: 223 }] },
    ],
  },
  'code-hello': {
    parts: [
      { key: 'B', type: 'arduino', x: -135, y: 88 },
    ],
    wires: [

    ],
  },
  'code-knob': {
    parts: [
      { key: 'B', type: 'arduino', x: -70, y: 184 },
      { key: 'pot', type: 'pot', x: 40, y: 40, ohms: 10000, knob: 0.5 },
    ],
    wires: [
      { from: 'B.5V', to: 'pot.a', bends: [{ x: 13, y: 368 },{ x: -88, y: 368 },{ x: -88, y: 142 },{ x: 46, y: 142 }] },
      { from: 'B.GND2', to: 'pot.b', bends: [{ x: -42, y: 158 },{ x: 134, y: 158 }] },
      { from: 'pot.w', to: 'B.A0', bends: [{ x: 90, y: 142 },{ x: 268, y: 142 },{ x: 268, y: 368 },{ x: 57, y: 368 }] },
    ],
  },
  blink: {
    parts: [
      { key: 'B', type: 'arduino', x: -25, y: 249 },
      { key: 'r', type: 'resistor', x: 40, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 170, y: 40, color: 'red' },
    ],
    wires: [
      { from: 'B.D13', to: 'r.a', bends: [{ x: 25, y: 207 },{ x: 46, y: 207 }] },
      { from: 'r.b', to: 'led.anode', bends: [{ x: 134, y: 207 },{ x: 190, y: 207 }] },
      { from: 'B.GND2', to: 'led.cathode', bends: [{ x: 3, y: 223 },{ x: 210, y: 223 }] },
    ],
  },
  traffic: {
    parts: [
      { key: 'B', type: 'arduino', x: 195, y: 265 },
      { key: 'r1', type: 'resistor', x: 40, y: 123, ohms: 330 },
      { key: 'red', type: 'led', x: 170, y: 40, color: 'red' },
      { key: 'r2', type: 'resistor', x: 260, y: 123, ohms: 330 },
      { key: 'yellow', type: 'led', x: 390, y: 40, color: 'yellow' },
      { key: 'r3', type: 'resistor', x: 480, y: 123, ohms: 330 },
      { key: 'green', type: 'led', x: 610, y: 40, color: 'green' },
    ],
    wires: [
      { from: 'r1.a', to: 'B.D12', bends: [{ x: 46, y: 239 },{ x: 267, y: 239 }] },
      { from: 'r1.b', to: 'red.anode', bends: [{ x: 134, y: 207 },{ x: 190, y: 207 }] },
      { from: 'r2.a', to: 'B.D11', bends: [{ x: 266, y: 207 },{ x: 289, y: 207 }] },
      { from: 'r2.b', to: 'yellow.anode', bends: [{ x: 354, y: 207 },{ x: 410, y: 207 }] },
      { from: 'B.D10', to: 'r3.a', bends: [{ x: 311, y: 239 },{ x: 486, y: 239 }] },
      { from: 'r3.b', to: 'green.anode', bends: [{ x: 574, y: 207 },{ x: 630, y: 207 }] },
      { from: 'red.cathode', to: 'B.GND2', bends: [{ x: 210, y: 223 },{ x: 223, y: 223 }] },
      { from: 'B.GND2', to: 'yellow.cathode', bends: [{ x: 223, y: 223 },{ x: 430, y: 223 }] },
      { from: 'yellow.cathode', to: 'green.cathode', bends: [{ x: 430, y: 223 },{ x: 650, y: 223 }] },
    ],
  },
  sos: {
    parts: [
      { key: 'B', type: 'arduino', x: -25, y: 249 },
      { key: 'r', type: 'resistor', x: 40, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 170, y: 40, color: 'red' },
    ],
    wires: [
      { from: 'B.D13', to: 'r.a', bends: [{ x: 25, y: 207 },{ x: 46, y: 207 }] },
      { from: 'r.b', to: 'led.anode', bends: [{ x: 134, y: 207 },{ x: 190, y: 207 }] },
      { from: 'B.GND2', to: 'led.cathode', bends: [{ x: 3, y: 223 },{ x: 210, y: 223 }] },
    ],
  },
  buttonlamp: {
    parts: [
      { key: 'B', type: 'arduino', x: 40, y: 249 },
      { key: 'r', type: 'resistor', x: 40, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 170, y: 40, color: 'red' },
      { key: 'btn', type: 'button', x: 260, y: 115, pressed: false },
    ],
    wires: [
      { from: 'r.a', to: 'B.D13', bends: [{ x: 46, y: 207 },{ x: 90, y: 207 }] },
      { from: 'r.b', to: 'led.anode', bends: [{ x: 134, y: 207 },{ x: 190, y: 207 }] },
      { from: 'B.D2', to: 'btn.b', bends: [{ x: 332, y: 207 },{ x: 354, y: 207 }] },
      { from: 'B.GND2', to: 'led.cathode', bends: [{ x: 68, y: 223 },{ x: 210, y: 223 }] },
      { from: 'led.cathode', to: 'btn.a', bends: [{ x: 210, y: 223 },{ x: 266, y: 223 }] },
    ],
  },
  knob: {
    parts: [
      { key: 'B', type: 'arduino', x: -70, y: 184 },
      { key: 'pot', type: 'pot', x: 40, y: 40, ohms: 10000, knob: 0.5 },
    ],
    wires: [
      { from: 'B.5V', to: 'pot.a', bends: [{ x: 13, y: 368 },{ x: -88, y: 368 },{ x: -88, y: 142 },{ x: 46, y: 142 }] },
      { from: 'B.GND2', to: 'pot.b', bends: [{ x: -42, y: 158 },{ x: 134, y: 158 }] },
      { from: 'pot.w', to: 'B.A0', bends: [{ x: 90, y: 142 },{ x: 268, y: 142 },{ x: 268, y: 368 },{ x: 57, y: 368 }] },
    ],
  },
  smoothdim: {
    parts: [
      { key: 'B', type: 'arduino', x: -25, y: 249 },
      { key: 'led', type: 'led', x: 40, y: 40, color: 'red' },
      { key: 'r', type: 'resistor', x: 130, y: 123, ohms: 330 },
    ],
    wires: [
      { from: 'B.D9', to: 'r.b', bends: [{ x: 113, y: 223 },{ x: 224, y: 223 }] },
      { from: 'led.anode', to: 'r.a', bends: [{ x: 60, y: 207 },{ x: 136, y: 207 }] },
      { from: 'B.GND2', to: 'led.cathode', bends: [{ x: 3, y: 223 },{ x: 80, y: 223 }] },
    ],
  },
  nightlight: {
    parts: [
      { key: 'B', type: 'arduino', x: 120, y: 265 },
      { key: 'ldr', type: 'ldr', x: 40, y: 123 },
      { key: 'r', type: 'resistor', x: 170, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 300, y: 40, color: 'red' },
      { key: 'r2', type: 'resistor', x: 390, y: 123, ohms: 10000 },
    ],
    wires: [
      { from: 'B.D13', to: 'r.a', bends: [{ x: 170, y: 207 },{ x: 176, y: 207 }] },
      { from: 'r.b', to: 'led.anode', bends: [{ x: 264, y: 207 },{ x: 320, y: 207 }] },
      { from: 'ldr.a', to: 'B.5V', bends: [{ x: 46, y: 207 },{ x: 102, y: 207 },{ x: 102, y: 449 },{ x: 203, y: 449 }] },
      { from: 'ldr.b', to: 'B.A0', bends: [{ x: 134, y: 239 },{ x: 458, y: 239 },{ x: 458, y: 449 },{ x: 247, y: 449 }] },
      { from: 'B.A0', to: 'r2.b', bends: [{ x: 247, y: 449 },{ x: 458, y: 449 },{ x: 458, y: 239 },{ x: 484, y: 239 }] },
      { from: 'B.GND2', to: 'led.cathode', bends: [{ x: 148, y: 223 },{ x: 340, y: 223 }] },
      { from: 'led.cathode', to: 'r2.a', bends: [{ x: 340, y: 223 },{ x: 396, y: 223 }] },
    ],
  },
  tune: {
    parts: [
      { key: 'B', type: 'arduino', x: -75, y: 214 },
      { key: 'bz', type: 'buzzer', x: 40, y: 40 },
    ],
    wires: [
      { from: 'bz.pos', to: 'B.D8', bends: [{ x: 72, y: 188 },{ x: 85, y: 188 }] },
      { from: 'B.GND2', to: 'bz.neg', bends: [{ x: -47, y: 172 },{ x: 98, y: 172 }] },
    ],
  },
  hotalarm: {
    parts: [
      { key: 'B', type: 'arduino', x: -5, y: 230 },
      { key: 't', type: 'temp', x: 40, y: 60 },
      { key: 'bz', type: 'buzzer', x: 180, y: 40 },
    ],
    wires: [
      { from: 'B.5V', to: 't.vcc', bends: [{ x: 78, y: 414 },{ x: -23, y: 414 },{ x: -23, y: 172 },{ x: 65, y: 172 }] },
      { from: 't.out', to: 'B.A0', bends: [{ x: 125, y: 172 },{ x: 333, y: 172 },{ x: 333, y: 414 },{ x: 122, y: 414 }] },
      { from: 'B.D8', to: 'bz.pos', bends: [{ x: 155, y: 204 },{ x: 212, y: 204 }] },
      { from: 'B.GND2', to: 't.gnd', bends: [{ x: 23, y: 188 },{ x: 95, y: 188 }] },
      { from: 't.gnd', to: 'bz.neg', bends: [{ x: 95, y: 188 },{ x: 238, y: 188 }] },
    ],
  },
  parking: {
    parts: [
      { key: 'B', type: 'arduino', x: 10, y: 230 },
      { key: 'd', type: 'distance', x: 40, y: 60 },
      { key: 'bz', type: 'buzzer', x: 210, y: 40 },
    ],
    wires: [
      { from: 'B.5V', to: 'd.vcc', bends: [{ x: 93, y: 414 },{ x: -8, y: 414 },{ x: -8, y: 172 },{ x: 65, y: 172 }] },
      { from: 'd.trig', to: 'B.D9', bends: [{ x: 95, y: 204 },{ x: 148, y: 204 }] },
      { from: 'd.echo', to: 'B.D10', bends: [{ x: 125, y: 172 },{ x: 126, y: 172 }] },
      { from: 'B.D8', to: 'bz.pos', bends: [{ x: 170, y: 172 },{ x: 242, y: 172 }] },
      { from: 'B.GND2', to: 'd.gnd', bends: [{ x: 38, y: 188 },{ x: 155, y: 188 }] },
      { from: 'd.gnd', to: 'bz.neg', bends: [{ x: 155, y: 188 },{ x: 268, y: 188 }] },
    ],
  },
  burglar: {
    parts: [
      { key: 'B', type: 'arduino', x: -5, y: 230 },
      { key: 'pir', type: 'pir', x: 40, y: 60 },
      { key: 'bz', type: 'buzzer', x: 180, y: 40 },
    ],
    wires: [
      { from: 'B.5V', to: 'pir.vcc', bends: [{ x: 78, y: 414 },{ x: -23, y: 414 },{ x: -23, y: 172 },{ x: 65, y: 172 }] },
      { from: 'pir.out', to: 'B.D7', bends: [{ x: 125, y: 188 },{ x: 177, y: 188 }] },
      { from: 'B.D8', to: 'bz.pos', bends: [{ x: 155, y: 172 },{ x: 212, y: 172 }] },
      { from: 'B.GND2', to: 'pir.gnd', bends: [{ x: 23, y: 204 },{ x: 95, y: 204 }] },
      { from: 'pir.gnd', to: 'bz.neg', bends: [{ x: 95, y: 204 },{ x: 238, y: 204 }] },
    ],
  },
  wave: {
    parts: [
      { key: 'B', type: 'arduino', x: 65, y: 188 },
      { key: 'servo', type: 'servo', x: 40, y: 40 },
    ],
    wires: [
      { from: 'B.5V', to: 'servo.vcc', bends: [{ x: 148, y: 372 },{ x: 47, y: 372 },{ x: 47, y: 162 },{ x: 70, y: 162 }] },
      { from: 'B.GND2', to: 'servo.gnd', bends: [{ x: 93, y: 162 },{ x: 100, y: 162 }] },
      { from: 'servo.sig', to: 'B.D9', bends: [{ x: 130, y: 162 },{ x: 203, y: 162 }] },
    ],
  },
  moodlamp: {
    parts: [
      { key: 'B', type: 'arduino', x: 125, y: 302 },
      { key: 'r1', type: 'resistor', x: 40, y: 128, ohms: 330 },
      { key: 'rgb', type: 'rgb', x: 170, y: 40 },
      { key: 'r3', type: 'resistor', x: 300, y: 128, ohms: 330 },
      { key: 'r2', type: 'resistor', x: 430, y: 128, ohms: 330 },
    ],
    wires: [
      { from: 'r1.a', to: 'B.D9', bends: [{ x: 46, y: 244 },{ x: 263, y: 244 }] },
      { from: 'r1.b', to: 'rgb.r', bends: [{ x: 134, y: 212 },{ x: 190, y: 212 }] },
      { from: 'B.D10', to: 'r2.b', bends: [{ x: 241, y: 276 },{ x: 524, y: 276 }] },
      { from: 'rgb.g', to: 'r2.a', bends: [{ x: 230, y: 228 },{ x: 436, y: 228 }] },
      { from: 'B.D11', to: 'r3.b', bends: [{ x: 219, y: 260 },{ x: 394, y: 260 }] },
      { from: 'rgb.b', to: 'r3.a', bends: [{ x: 250, y: 212 },{ x: 306, y: 212 }] },
      { from: 'B.GND2', to: 'rgb.gnd', bends: [{ x: 153, y: 228 },{ x: 210, y: 228 }] },
    ],
  },
  message: {
    parts: [
      { key: 'B', type: 'arduino', x: -20, y: 204 },
      { key: 'screen', type: 'display', x: 40, y: 40 },
    ],
    wires: [
      { from: 'B.5V', to: 'screen.vcc', bends: [{ x: 63, y: 388 },{ x: -38, y: 388 },{ x: -38, y: 162 },{ x: 80, y: 162 }] },
      { from: 'B.GND2', to: 'screen.gnd', bends: [{ x: 8, y: 178 },{ x: 120, y: 178 }] },
      { from: 'screen.sda', to: 'B.A4', bends: [{ x: 160, y: 178 },{ x: 334, y: 178 },{ x: 334, y: 404 },{ x: 195, y: 404 }] },
      { from: 'screen.scl', to: 'B.A5', bends: [{ x: 200, y: 162 },{ x: 318, y: 162 },{ x: 318, y: 388 },{ x: 217, y: 388 }] },
    ],
  },
  clap: {
    parts: [
      { key: 'B', type: 'arduino', x: 45, y: 265 },
      { key: 'mic', type: 'sound', x: 40, y: 95 },
      { key: 'r', type: 'resistor', x: 180, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 310, y: 40, color: 'red' },
    ],
    wires: [
      { from: 'B.5V', to: 'mic.vcc', bends: [{ x: 128, y: 449 },{ x: 27, y: 449 },{ x: 27, y: 207 },{ x: 65, y: 207 }] },
      { from: 'mic.out', to: 'B.D7', bends: [{ x: 125, y: 207 },{ x: 227, y: 207 }] },
      { from: 'B.D13', to: 'r.a', bends: [{ x: 95, y: 239 },{ x: 186, y: 239 }] },
      { from: 'r.b', to: 'led.anode', bends: [{ x: 274, y: 207 },{ x: 330, y: 207 }] },
      { from: 'B.GND2', to: 'mic.gnd', bends: [{ x: 73, y: 223 },{ x: 95, y: 223 }] },
      { from: 'mic.gnd', to: 'led.cathode', bends: [{ x: 95, y: 223 },{ x: 350, y: 223 }] },
    ],
  },
  plant: {
    parts: [
      { key: 'B', type: 'arduino', x: 83, y: 220 },
      { key: 'soil', type: 'soil', x: 40, y: 50 },
      { key: 'relay', type: 'relay', x: 180, y: 40 },
      { key: 'pump', type: 'pump', x: 386, y: 50 },
      { key: 'bat', type: 'battery', x: 516, y: 80, volts: 9 },
    ],
    wires: [
      { from: 'soil.out', to: 'B.A0', bends: [{ x: 125, y: 194 },{ x: 421, y: 194 },{ x: 421, y: 404 },{ x: 210, y: 404 }] },
      { from: 'soil.vcc', to: 'B.5V', bends: [{ x: 65, y: 404 },{ x: 166, y: 404 }] },
      { from: 'B.5V', to: 'relay.vcc', bends: [{ x: 166, y: 404 },{ x: 65, y: 404 },{ x: 65, y: 162 },{ x: 195, y: 162 }] },
      { from: 'soil.gnd', to: 'B.GND2', bends: [{ x: 95, y: 178 },{ x: 111, y: 178 }] },
      { from: 'B.GND2', to: 'relay.gnd', bends: [{ x: 111, y: 178 },{ x: 220, y: 178 }] },
      { from: 'relay.in', to: 'B.D7', bends: [{ x: 245, y: 162 },{ x: 265, y: 162 }] },
      { from: 'relay.com', to: 'bat.pos', bends: [{ x: 275, y: 14 },{ x: 350, y: 14 },{ x: 350, y: 178 },{ x: 710, y: 178 }] },
      { from: 'relay.no', to: 'pump.a', bends: [{ x: 305, y: 30 },{ x: 334, y: 30 },{ x: 334, y: 162 },{ x: 416, y: 162 }] },
      { from: 'pump.b', to: 'bat.neg', bends: [{ x: 456, y: 162 },{ x: 522, y: 162 }] },
    ],
  },
  touchlamp: {
    parts: [
      { key: 'B', type: 'arduino', x: 55, y: 265 },
      { key: 'touch', type: 'touch', x: 40, y: 95 },
      { key: 'r', type: 'resistor', x: 180, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 310, y: 40, color: 'red' },
    ],
    wires: [
      { from: 'B.5V', to: 'touch.vcc', bends: [{ x: 138, y: 449 },{ x: 37, y: 449 },{ x: 37, y: 207 },{ x: 65, y: 207 }] },
      { from: 'touch.out', to: 'B.D2', bends: [{ x: 125, y: 239 },{ x: 347, y: 239 }] },
      { from: 'B.D13', to: 'r.a', bends: [{ x: 105, y: 207 },{ x: 186, y: 207 }] },
      { from: 'r.b', to: 'led.anode', bends: [{ x: 274, y: 207 },{ x: 330, y: 207 }] },
      { from: 'B.GND2', to: 'touch.gnd', bends: [{ x: 83, y: 223 },{ x: 95, y: 223 }] },
      { from: 'touch.gnd', to: 'led.cathode', bends: [{ x: 95, y: 223 },{ x: 350, y: 223 }] },
    ],
  },
  firealarm: {
    parts: [
      { key: 'B', type: 'arduino', x: -5, y: 230 },
      { key: 'flame', type: 'flame', x: 40, y: 60 },
      { key: 'bz', type: 'buzzer', x: 180, y: 40 },
    ],
    wires: [
      { from: 'B.5V', to: 'flame.vcc', bends: [{ x: 78, y: 414 },{ x: -23, y: 414 },{ x: -23, y: 172 },{ x: 65, y: 172 }] },
      { from: 'flame.out', to: 'B.D2', bends: [{ x: 125, y: 172 },{ x: 287, y: 172 }] },
      { from: 'B.D8', to: 'bz.pos', bends: [{ x: 155, y: 204 },{ x: 212, y: 204 }] },
      { from: 'B.GND2', to: 'flame.gnd', bends: [{ x: 23, y: 188 },{ x: 95, y: 188 }] },
      { from: 'flame.gnd', to: 'bz.neg', bends: [{ x: 95, y: 188 },{ x: 238, y: 188 }] },
    ],
  },
  autowindow: {
    parts: [
      { key: 'B', type: 'arduino', x: 10, y: 220 },
      { key: 'servo', type: 'servo', x: 40, y: 40 },
      { key: 'rain', type: 'rain', x: 190, y: 50 },
    ],
    wires: [
      { from: 'rain.out', to: 'B.D2', bends: [{ x: 275, y: 162 },{ x: 302, y: 162 }] },
      { from: 'B.5V', to: 'servo.vcc', bends: [{ x: 93, y: 404 },{ x: -8, y: 404 },{ x: -8, y: 162 },{ x: 70, y: 162 }] },
      { from: 'servo.vcc', to: 'rain.vcc', bends: [{ x: 70, y: 162 },{ x: 215, y: 162 }] },
      { from: 'B.GND2', to: 'servo.gnd', bends: [{ x: 38, y: 178 },{ x: 100, y: 178 }] },
      { from: 'servo.gnd', to: 'rain.gnd', bends: [{ x: 100, y: 178 },{ x: 245, y: 178 }] },
      { from: 'servo.sig', to: 'B.D9', bends: [{ x: 130, y: 194 },{ x: 148, y: 194 }] },
    ],
  },
  dooralarm: {
    parts: [
      { key: 'B', type: 'arduino', x: -5, y: 230 },
      { key: 'reed', type: 'reed', x: 40, y: 60 },
      { key: 'bz', type: 'buzzer', x: 180, y: 40 },
    ],
    wires: [
      { from: 'B.5V', to: 'reed.vcc', bends: [{ x: 78, y: 414 },{ x: -23, y: 414 },{ x: -23, y: 172 },{ x: 65, y: 172 }] },
      { from: 'reed.out', to: 'B.D2', bends: [{ x: 125, y: 172 },{ x: 287, y: 172 }] },
      { from: 'B.D8', to: 'bz.pos', bends: [{ x: 155, y: 188 },{ x: 212, y: 188 }] },
      { from: 'B.GND2', to: 'reed.gnd', bends: [{ x: 23, y: 204 },{ x: 95, y: 204 }] },
      { from: 'reed.gnd', to: 'bz.neg', bends: [{ x: 95, y: 204 },{ x: 238, y: 204 }] },
    ],
  },
  treasure: {
    parts: [
      { key: 'B', type: 'arduino', x: -5, y: 230 },
      { key: 'tilt', type: 'tilt', x: 40, y: 60 },
      { key: 'bz', type: 'buzzer', x: 180, y: 40 },
    ],
    wires: [
      { from: 'B.5V', to: 'tilt.vcc', bends: [{ x: 78, y: 414 },{ x: -23, y: 414 },{ x: -23, y: 172 },{ x: 65, y: 172 }] },
      { from: 'tilt.out', to: 'B.D2', bends: [{ x: 125, y: 172 },{ x: 287, y: 172 }] },
      { from: 'B.D8', to: 'bz.pos', bends: [{ x: 155, y: 204 },{ x: 212, y: 204 }] },
      { from: 'B.GND2', to: 'tilt.gnd', bends: [{ x: 23, y: 188 },{ x: 95, y: 188 }] },
      { from: 'tilt.gnd', to: 'bz.neg', bends: [{ x: 95, y: 188 },{ x: 238, y: 188 }] },
    ],
  },
  dustbin: {
    parts: [
      { key: 'B', type: 'arduino', x: 10, y: 220 },
      { key: 'servo', type: 'servo', x: 40, y: 40 },
      { key: 'ir', type: 'irsensor', x: 190, y: 50 },
    ],
    wires: [
      { from: 'ir.out', to: 'B.D2', bends: [{ x: 275, y: 162 },{ x: 302, y: 162 }] },
      { from: 'B.5V', to: 'servo.vcc', bends: [{ x: 93, y: 404 },{ x: -8, y: 404 },{ x: -8, y: 162 },{ x: 70, y: 162 }] },
      { from: 'servo.vcc', to: 'ir.vcc', bends: [{ x: 70, y: 162 },{ x: 215, y: 162 }] },
      { from: 'B.GND2', to: 'servo.gnd', bends: [{ x: 38, y: 194 },{ x: 100, y: 194 }] },
      { from: 'servo.gnd', to: 'ir.gnd', bends: [{ x: 100, y: 194 },{ x: 245, y: 194 }] },
      { from: 'servo.sig', to: 'B.D9', bends: [{ x: 130, y: 178 },{ x: 148, y: 178 }] },
    ],
  },
  gasalarm: {
    parts: [
      { key: 'B', type: 'arduino', x: -5, y: 230 },
      { key: 'gas', type: 'gas', x: 40, y: 60 },
      { key: 'bz', type: 'buzzer', x: 180, y: 40 },
    ],
    wires: [
      { from: 'B.5V', to: 'gas.vcc', bends: [{ x: 78, y: 414 },{ x: -23, y: 414 },{ x: -23, y: 172 },{ x: 65, y: 172 }] },
      { from: 'gas.out', to: 'B.A0', bends: [{ x: 125, y: 172 },{ x: 333, y: 172 },{ x: 333, y: 414 },{ x: 122, y: 414 }] },
      { from: 'B.D8', to: 'bz.pos', bends: [{ x: 155, y: 188 },{ x: 212, y: 188 }] },
      { from: 'B.GND2', to: 'gas.gnd', bends: [{ x: 23, y: 204 },{ x: 95, y: 204 }] },
      { from: 'gas.gnd', to: 'bz.neg', bends: [{ x: 95, y: 204 },{ x: 238, y: 204 }] },
    ],
  },
  greenhouse: {
    parts: [
      { key: 'B', type: 'arduino', x: 165, y: 281 },
      { key: 'r', type: 'resistor', x: 40, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 170, y: 40, color: 'red' },
      { key: 'dht', type: 'dht', x: 260, y: 95 },
      { key: 'screen', type: 'display', x: 400, y: 85 },
    ],
    wires: [
      { from: 'dht.out', to: 'B.D2', bends: [{ x: 345, y: 207 },{ x: 457, y: 207 }] },
      { from: 'B.5V', to: 'dht.vcc', bends: [{ x: 248, y: 465 },{ x: 147, y: 465 },{ x: 147, y: 223 },{ x: 285, y: 223 }] },
      { from: 'dht.vcc', to: 'screen.vcc', bends: [{ x: 285, y: 223 },{ x: 440, y: 223 }] },
      { from: 'B.A4', to: 'screen.sda', bends: [{ x: 380, y: 481 },{ x: 519, y: 481 },{ x: 519, y: 207 },{ x: 520, y: 207 }] },
      { from: 'B.A5', to: 'screen.scl', bends: [{ x: 402, y: 465 },{ x: 503, y: 465 },{ x: 503, y: 223 },{ x: 560, y: 223 }] },
      { from: 'r.a', to: 'B.D13', bends: [{ x: 46, y: 255 },{ x: 215, y: 255 }] },
      { from: 'r.b', to: 'led.anode', bends: [{ x: 134, y: 207 },{ x: 190, y: 207 }] },
      { from: 'B.GND2', to: 'led.cathode', bends: [{ x: 193, y: 239 },{ x: 210, y: 239 }] },
      { from: 'led.cathode', to: 'dht.gnd', bends: [{ x: 210, y: 239 },{ x: 315, y: 239 }] },
      { from: 'dht.gnd', to: 'screen.gnd', bends: [{ x: 315, y: 239 },{ x: 480, y: 239 }] },
    ],
  },
  camera: {
    parts: [
      { key: 'B', type: 'arduino', x: 55, y: 220 },
      { key: 'servo', type: 'servo', x: 40, y: 40 },
      { key: 'joy', type: 'joystick', x: 190, y: 50 },
    ],
    wires: [
      { from: 'joy.vrx', to: 'B.A0', bends: [{ x: 255, y: 162 },{ x: 393, y: 162 },{ x: 393, y: 404 },{ x: 182, y: 404 }] },
      { from: 'B.5V', to: 'servo.vcc', bends: [{ x: 138, y: 404 },{ x: 37, y: 404 },{ x: 37, y: 178 },{ x: 70, y: 178 }] },
      { from: 'servo.vcc', to: 'joy.vcc', bends: [{ x: 70, y: 178 },{ x: 230, y: 178 }] },
      { from: 'B.GND2', to: 'servo.gnd', bends: [{ x: 83, y: 162 },{ x: 100, y: 162 }] },
      { from: 'servo.gnd', to: 'joy.gnd', bends: [{ x: 100, y: 162 },{ x: 205, y: 162 }] },
      { from: 'servo.sig', to: 'B.D9', bends: [{ x: 130, y: 194 },{ x: 193, y: 194 }] },
    ],
  },
  stepcounter: {
    parts: [
      { key: 'B', type: 'arduino', x: 65, y: 236 },
      { key: 'screen', type: 'display', x: 40, y: 40 },
      { key: 'steps', type: 'accel', x: 270, y: 50 },
    ],
    wires: [
      { from: 'B.5V', to: 'screen.vcc', bends: [{ x: 148, y: 420 },{ x: 47, y: 420 },{ x: 47, y: 178 },{ x: 80, y: 178 }] },
      { from: 'screen.vcc', to: 'steps.vcc', bends: [{ x: 80, y: 178 },{ x: 295, y: 178 }] },
      { from: 'B.GND2', to: 'screen.gnd', bends: [{ x: 93, y: 194 },{ x: 120, y: 194 }] },
      { from: 'screen.gnd', to: 'steps.gnd', bends: [{ x: 120, y: 194 },{ x: 325, y: 194 }] },
      { from: 'screen.sda', to: 'steps.sda', bends: [{ x: 160, y: 162 },{ x: 355, y: 162 }] },
      { from: 'steps.sda', to: 'B.A4', bends: [{ x: 355, y: 162 },{ x: 419, y: 162 },{ x: 419, y: 436 },{ x: 280, y: 436 }] },
      { from: 'screen.scl', to: 'steps.scl', bends: [{ x: 200, y: 210 },{ x: 385, y: 210 }] },
      { from: 'steps.scl', to: 'B.A5', bends: [{ x: 385, y: 210 },{ x: 403, y: 210 },{ x: 403, y: 420 },{ x: 302, y: 420 }] },
    ],
  },
  sorter: {
    parts: [
      { key: 'B', type: 'arduino', x: 10, y: 220 },
      { key: 'servo', type: 'servo', x: 40, y: 40 },
      { key: 'line', type: 'line', x: 190, y: 50 },
    ],
    wires: [
      { from: 'line.out', to: 'B.D2', bends: [{ x: 275, y: 162 },{ x: 302, y: 162 }] },
      { from: 'B.5V', to: 'servo.vcc', bends: [{ x: 93, y: 404 },{ x: -8, y: 404 },{ x: -8, y: 162 },{ x: 70, y: 162 }] },
      { from: 'servo.vcc', to: 'line.vcc', bends: [{ x: 70, y: 162 },{ x: 215, y: 162 }] },
      { from: 'B.GND2', to: 'servo.gnd', bends: [{ x: 38, y: 178 },{ x: 100, y: 178 }] },
      { from: 'servo.gnd', to: 'line.gnd', bends: [{ x: 100, y: 178 },{ x: 245, y: 178 }] },
      { from: 'servo.sig', to: 'B.D9', bends: [{ x: 130, y: 194 },{ x: 148, y: 194 }] },
    ],
  },
  tvremote: {
    parts: [
      { key: 'B', type: 'arduino', x: 45, y: 265 },
      { key: 'ir', type: 'irrecv', x: 40, y: 95 },
      { key: 'r', type: 'resistor', x: 180, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 310, y: 40, color: 'red' },
    ],
    wires: [
      { from: 'B.5V', to: 'ir.vcc', bends: [{ x: 128, y: 449 },{ x: 27, y: 449 },{ x: 27, y: 207 },{ x: 65, y: 207 }] },
      { from: 'ir.out', to: 'B.D11', bends: [{ x: 125, y: 207 },{ x: 139, y: 207 }] },
      { from: 'B.D13', to: 'r.a', bends: [{ x: 95, y: 239 },{ x: 186, y: 239 }] },
      { from: 'r.b', to: 'led.anode', bends: [{ x: 274, y: 207 },{ x: 330, y: 207 }] },
      { from: 'B.GND2', to: 'ir.gnd', bends: [{ x: 73, y: 223 },{ x: 95, y: 223 }] },
      { from: 'ir.gnd', to: 'led.cathode', bends: [{ x: 95, y: 223 },{ x: 350, y: 223 }] },
    ],
  },
  doorlock: {
    parts: [
      { key: 'B', type: 'arduino', x: 25, y: 220 },
      { key: 'servo', type: 'servo', x: 40, y: 40 },
      { key: 'keys', type: 'keypad', x: 190, y: 50 },
    ],
    wires: [
      { from: 'keys.sda', to: 'B.A4', bends: [{ x: 275, y: 178 },{ x: 379, y: 178 },{ x: 379, y: 420 },{ x: 240, y: 420 }] },
      { from: 'keys.scl', to: 'B.A5', bends: [{ x: 305, y: 162 },{ x: 363, y: 162 },{ x: 363, y: 404 },{ x: 262, y: 404 }] },
      { from: 'B.5V', to: 'servo.vcc', bends: [{ x: 108, y: 404 },{ x: 7, y: 404 },{ x: 7, y: 178 },{ x: 70, y: 178 }] },
      { from: 'servo.vcc', to: 'keys.vcc', bends: [{ x: 70, y: 178 },{ x: 215, y: 178 }] },
      { from: 'B.GND2', to: 'servo.gnd', bends: [{ x: 53, y: 194 },{ x: 100, y: 194 }] },
      { from: 'servo.gnd', to: 'keys.gnd', bends: [{ x: 100, y: 194 },{ x: 245, y: 194 }] },
      { from: 'servo.sig', to: 'B.D9', bends: [{ x: 130, y: 162 },{ x: 163, y: 162 }] },
    ],
  },
  schoolgate: {
    parts: [
      { key: 'B', type: 'arduino', x: 90, y: 236 },
      { key: 'servo', type: 'servo', x: 40, y: 40 },
      { key: 'screen', type: 'display', x: 190, y: 40 },
      { key: 'card', type: 'rfid', x: 420, y: 50 },
    ],
    wires: [
      { from: 'servo.sig', to: 'B.D9', bends: [{ x: 130, y: 194 },{ x: 228, y: 194 }] },
      { from: 'servo.vcc', to: 'B.5V', bends: [{ x: 70, y: 162 },{ x: 72, y: 162 },{ x: 72, y: 420 },{ x: 173, y: 420 }] },
      { from: 'B.5V', to: 'screen.vcc', bends: [{ x: 173, y: 420 },{ x: 72, y: 420 },{ x: 72, y: 162 },{ x: 230, y: 162 }] },
      { from: 'screen.vcc', to: 'card.vcc', bends: [{ x: 230, y: 162 },{ x: 445, y: 162 }] },
      { from: 'servo.gnd', to: 'B.GND2', bends: [{ x: 100, y: 178 },{ x: 118, y: 178 }] },
      { from: 'B.GND2', to: 'screen.gnd', bends: [{ x: 118, y: 178 },{ x: 270, y: 178 }] },
      { from: 'screen.gnd', to: 'card.gnd', bends: [{ x: 270, y: 178 },{ x: 475, y: 178 }] },
      { from: 'screen.sda', to: 'B.A4', bends: [{ x: 310, y: 194 },{ x: 444, y: 194 },{ x: 444, y: 436 },{ x: 305, y: 436 }] },
      { from: 'B.A4', to: 'card.sda', bends: [{ x: 305, y: 436 },{ x: 444, y: 436 },{ x: 444, y: 194 },{ x: 505, y: 194 }] },
      { from: 'screen.scl', to: 'B.A5', bends: [{ x: 350, y: 210 },{ x: 428, y: 210 },{ x: 428, y: 420 },{ x: 327, y: 420 }] },
      { from: 'B.A5', to: 'card.scl', bends: [{ x: 327, y: 420 },{ x: 428, y: 420 },{ x: 428, y: 210 },{ x: 535, y: 210 }] },
    ],
  },
  smartroom: {
    parts: [
      { key: 'B', type: 'arduino', x: 280, y: 281 },
      { key: 'r', type: 'resistor', x: 40, y: 123, ohms: 330 },
      { key: 'led', type: 'led', x: 170, y: 40, color: 'red' },
      { key: 'pir', type: 'pir', x: 260, y: 95 },
      { key: 't', type: 'temp', x: 400, y: 95 },
      { key: 'rb', type: 'resistor', x: 540, y: 123, ohms: 1000 },
      { key: 'tr', type: 'transistor', x: 670, y: 75 },
      { key: 'bat', type: 'battery', x: 770, y: 125, volts: 9 },
      { key: 'm', type: 'motor', x: 1000, y: 85 },
    ],
    wires: [
      { from: 'pir.out', to: 'B.D7', bends: [{ x: 345, y: 255 },{ x: 462, y: 255 }] },
      { from: 'B.5V', to: 'pir.vcc', bends: [{ x: 363, y: 465 },{ x: 262, y: 465 },{ x: 262, y: 207 },{ x: 285, y: 207 }] },
      { from: 'pir.vcc', to: 't.vcc', bends: [{ x: 285, y: 207 },{ x: 425, y: 207 }] },
      { from: 't.out', to: 'B.A0', bends: [{ x: 485, y: 255 },{ x: 618, y: 255 },{ x: 618, y: 465 },{ x: 407, y: 465 }] },
      { from: 'r.a', to: 'B.D13', bends: [{ x: 46, y: 239 },{ x: 330, y: 239 }] },
      { from: 'r.b', to: 'led.anode', bends: [{ x: 134, y: 207 },{ x: 190, y: 207 }] },
      { from: 'bat.pos', to: 'm.a', bends: [{ x: 964, y: 207 },{ x: 1030, y: 207 }] },
      { from: 'tr.c', to: 'm.b', bends: [{ x: 725, y: 239 },{ x: 1070, y: 239 }] },
      { from: 'led.cathode', to: 'B.GND2', bends: [{ x: 210, y: 223 },{ x: 308, y: 223 }] },
      { from: 'B.GND2', to: 'pir.gnd', bends: [{ x: 308, y: 223 },{ x: 315, y: 223 }] },
      { from: 'pir.gnd', to: 't.gnd', bends: [{ x: 315, y: 223 },{ x: 455, y: 223 }] },
      { from: 't.gnd', to: 'tr.e', bends: [{ x: 455, y: 223 },{ x: 685, y: 223 }] },
      { from: 'tr.e', to: 'bat.neg', bends: [{ x: 685, y: 223 },{ x: 776, y: 223 }] },
      { from: 'B.D9', to: 'rb.a', bends: [{ x: 418, y: 239 },{ x: 546, y: 239 }] },
      { from: 'rb.b', to: 'tr.base', bends: [{ x: 634, y: 207 },{ x: 705, y: 207 }] },
    ],
  },
  robotcar: {
    parts: [
      { key: 'B', type: 'arduino', x: -25, y: 266 },
      { key: 'car', type: 'car', x: 40, y: 40 },
    ],
    wires: [
      { from: 'B.5V', to: 'car.vcc', bends: [{ x: 58, y: 450 },{ x: -43, y: 450 },{ x: -43, y: 192 },{ x: 60, y: 192 }] },
      { from: 'B.GND2', to: 'car.gnd', bends: [{ x: 3, y: 208 },{ x: 86, y: 208 }] },
      { from: 'car.left', to: 'B.D5', bends: [{ x: 112, y: 208 },{ x: 201, y: 208 }] },
      { from: 'car.right', to: 'B.D6', bends: [{ x: 138, y: 192 },{ x: 179, y: 192 }] },
      { from: 'B.D9', to: 'car.trig', bends: [{ x: 113, y: 240 },{ x: 164, y: 240 }] },
      { from: 'B.D10', to: 'car.echo', bends: [{ x: 91, y: 224 },{ x: 190, y: 224 }] },
    ],
  },
  weather: {
    parts: [
      { key: 'B', type: 'arduino', x: 105, y: 252 },
      { key: 'screen', type: 'display', x: 40, y: 40 },
      { key: 'ldr', type: 'ldr', x: 270, y: 78 },
      { key: 'r', type: 'resistor', x: 400, y: 78, ohms: 10000 },
      { key: 't', type: 'temp', x: 530, y: 50 },
    ],
    wires: [
      { from: 'B.A0', to: 't.out', bends: [{ x: 232, y: 484 },{ x: 491, y: 484 },{ x: 491, y: 210 },{ x: 615, y: 210 }] },
      { from: 'screen.sda', to: 'B.A4', bends: [{ x: 160, y: 210 },{ x: 459, y: 210 },{ x: 459, y: 452 },{ x: 320, y: 452 }] },
      { from: 'screen.scl', to: 'B.A5', bends: [{ x: 200, y: 226 },{ x: 443, y: 226 },{ x: 443, y: 436 },{ x: 342, y: 436 }] },
      { from: 'screen.vcc', to: 'B.5V', bends: [{ x: 80, y: 178 },{ x: 87, y: 178 },{ x: 87, y: 436 },{ x: 188, y: 436 }] },
      { from: 'B.5V', to: 'ldr.a', bends: [{ x: 188, y: 436 },{ x: 87, y: 436 },{ x: 87, y: 178 },{ x: 276, y: 178 }] },
      { from: 'ldr.a', to: 't.vcc', bends: [{ x: 276, y: 178 },{ x: 555, y: 178 }] },
      { from: 'ldr.b', to: 'r.a', bends: [{ x: 364, y: 162 },{ x: 406, y: 162 }] },
      { from: 'r.a', to: 'B.A1', bends: [{ x: 406, y: 162 },{ x: 475, y: 162 },{ x: 475, y: 468 },{ x: 254, y: 468 }] },
      { from: 'screen.gnd', to: 'B.GND2', bends: [{ x: 120, y: 194 },{ x: 133, y: 194 }] },
      { from: 'B.GND2', to: 'r.b', bends: [{ x: 133, y: 194 },{ x: 494, y: 194 }] },
      { from: 'r.b', to: 't.gnd', bends: [{ x: 494, y: 194 },{ x: 585, y: 194 }] },
    ],
  },
  phonelight: {
    parts: [
      { key: 'B', type: 'esp32', x: 5, y: 249 },
      { key: 'led', type: 'led', x: 40, y: 40, color: 'red' },
      { key: 'r', type: 'resistor', x: 130, y: 123, ohms: 330 },
    ],
    wires: [
      { from: 'B.D2', to: 'r.b', bends: [{ x: 212, y: 207 },{ x: 224, y: 207 }] },
      { from: 'led.anode', to: 'r.a', bends: [{ x: 60, y: 207 },{ x: 136, y: 207 }] },
      { from: 'B.GND2', to: 'led.cathode', bends: [{ x: 36, y: 223 },{ x: 80, y: 223 }] },
    ],
  },
  dashboard: {
    parts: [
      { key: 'B', type: 'esp32', x: -35, y: 194 },
      { key: 't', type: 'temp', x: 40, y: 40 },
    ],
    wires: [
      { from: 'B.3V3', to: 't.vcc', bends: [{ x: -4, y: 358 },{ x: -53, y: 358 },{ x: -53, y: 152 },{ x: 65, y: 152 }] },
      { from: 'B.GND2', to: 't.gnd', bends: [{ x: -4, y: 168 },{ x: 95, y: 168 }] },
      { from: 't.out', to: 'B.D34', bends: [{ x: 125, y: 152 },{ x: 243, y: 152 },{ x: 243, y: 358 },{ x: 194, y: 358 }] },
    ],
  },
  smartplant: {
    parts: [
      { key: 'B', type: 'esp32', x: -35, y: 194 },
      { key: 'soil', type: 'soil', x: 40, y: 40 },
    ],
    wires: [
      { from: 'B.3V3', to: 'soil.vcc', bends: [{ x: -4, y: 358 },{ x: -53, y: 358 },{ x: -53, y: 152 },{ x: 65, y: 152 }] },
      { from: 'B.GND2', to: 'soil.gnd', bends: [{ x: -4, y: 168 },{ x: 95, y: 168 }] },
      { from: 'soil.out', to: 'B.D34', bends: [{ x: 125, y: 152 },{ x: 243, y: 152 },{ x: 243, y: 358 },{ x: 194, y: 358 }] },
    ],
  },
  btrobot: {
    parts: [
      { key: 'B', type: 'esp32', x: -5, y: 234 },
      { key: 'car', type: 'car', x: 40, y: 40 },
    ],
    wires: [
      { from: 'B.3V3', to: 'car.vcc', bends: [{ x: 26, y: 398 },{ x: -23, y: 398 },{ x: -23, y: 192 },{ x: 60, y: 192 }] },
      { from: 'B.GND2', to: 'car.gnd', bends: [{ x: 26, y: 208 },{ x: 86, y: 208 }] },
      { from: 'car.left', to: 'B.D25', bends: [{ x: 112, y: 208 },{ x: 273, y: 208 },{ x: 273, y: 398 },{ x: 136, y: 398 }] },
      { from: 'car.right', to: 'B.D26', bends: [{ x: 138, y: 192 },{ x: 289, y: 192 },{ x: 289, y: 414 },{ x: 114, y: 414 }] },
    ],
  },
}
