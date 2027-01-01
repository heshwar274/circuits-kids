import { FINISHED_CIRCUITS } from './finishedCircuits'
import type { Circuit } from './missions'
import { simulate } from './sim'
import type { SimResult } from './sim'
import { buildCircuit } from './store'
import type { LedColor, Part, PartType, TerminalRef, Wire } from './store'

// ======================================================================
// 🔧 Explore tasks: in Chapters 1 and 2 the "Try this!" ideas after a mission are not a choice any more.
// The student does all three on the board, sees why, and then the mission gets its star.
// The app checks each one with the simulator. Every task also has a worked example: 🤖 Volt puts it on the board
// for a student who is stuck, and `npm run test:explore` uses it to prove that the task can be done.
// ======================================================================

// what the board looks like now, and how it was when the task began
export type Look = {
  parts: Part[]
  wires: Wire[]
  sim: SimResult
  running: boolean
  light: number
  probes: TerminalRef[]
  start: { parts: Part[]; wires: Wire[] }
  safe: boolean // the mission's "LEDs need a resistor" (simulate)
}
type Moment = { label: string; ok: (l: Look) => boolean }
// what the student still does after the worked example is on the board (also the test's script)
export type Play = { set?: Record<string, Partial<Part>>; light?: number; probes?: [string, string]; stop?: true }
export type ExploreTask = {
  todo: string
  hint: string // after 20 seconds
  why: string // after they have seen it
  moments: Moment[] // all of them must have been true once
  inOrder?: true
  example: (c: Circuit) => Circuit
  plays?: Play[]
}
export type ExploreTasks = { begin?: { ohms?: number; color?: LedColor }; from?: (c: Circuit) => Circuit; list: ExploreTask[] }

// ---------- changing a finished circuit ----------
const set = (c: Circuit, key: string, patch: Partial<Part>): Circuit => ({ ...c, parts: c.parts.map((p) => (p.key === key ? { ...p, ...patch } : p)) })
const add = (c: Circuit, ...parts: Circuit['parts']): Circuit => ({ ...c, parts: [...c.parts, ...parts] })
const w = (text: string) => text.split(' ').map((x) => ({ from: x.split('>')[0], to: x.split('>')[1] }))
const join = (c: Circuit, wires: string): Circuit => ({ ...c, wires: [...c.wires, ...w(wires)] })
const cut = (c: Circuit, wires: string): Circuit => {
  const gone = wires.split(' ')
  return { ...c, wires: c.wires.filter((x) => !gone.includes(`${x.from}>${x.to}`)) }
}
const drop = (c: Circuit, key: string): Circuit => ({ parts: c.parts.filter((p) => p.key !== key), wires: c.wires.filter((x) => ![x.from, x.to].some((e) => e.startsWith(`${key}.`))) })
// swap two legs: each wire goes to the other leg
const turn = (c: Circuit, key: string, a: string, b: string): Circuit => {
  const other = (e: string) => (e === `${key}.${a}` ? `${key}.${b}` : e === `${key}.${b}` ? `${key}.${a}` : e)
  return { ...c, wires: c.wires.map((x) => ({ from: other(x.from), to: other(x.to) })) }
}

// ---------- looking at the board ----------
const all = (l: Look, type: PartType) => l.parts.filter((p) => p.type === type)
const litLeds = (l: Look) => (l.running ? all(l, 'led').filter((p) => l.sim.lit.has(p.id)) : [])
const shine = (l: Look, id: number) => (l.running ? (l.sim.lit.get(id) ?? 0) : 0)
const lit = (l: Look) => litLeds(l).length > 0
const popped = (l: Look) => l.running && l.sim.burnt.size > 0
const rings = (l: Look) => l.running && l.sim.sounding.size > 0
const spinning = (l: Look) => (l.running ? all(l, 'motor').filter((p) => l.sim.motors.has(p.id)) : [])
const volts = (l: Look, v: number) => all(l, 'battery').length > 0 && all(l, 'battery').every((p) => (p.volts ?? 9) === v)
const ohm = (l: Look, r: number) => all(l, 'resistor').length > 0 && all(l, 'resistor').every((p) => (p.ohms ?? 330) === r)
const same = (l: Look, a: TerminalRef, b: TerminalRef) => l.sim.nodeOf(a) === l.sim.nodeOf(b)
// what would happen with other parts
const tryWith = (l: Look, change: (p: Part) => Part, light = l.light) => simulate(l.parts.map(change), l.wires, l.safe, { light })
const closing = (l: Look, closed: boolean[]) => {
  const ids = all(l, 'switch').map((p) => p.id)
  return tryWith(l, (p) => (p.type === 'switch' ? { ...p, closed: closed[ids.indexOf(p.id)] } : p))
}
// does the LED's current really go through a resistor?
const usesResistor = (l: Look) => tryWith(l, (p) => (p.type === 'resistor' ? { ...p, ohms: 1e9 } : p)).lit.size === 0
// the meter's two probes stand on these two legs
const measures = (l: Look, a: [PartType, string], b: [PartType, string]) => {
  if (!l.running || l.probes.length !== 2) return false
  const on = ([type, term]: [PartType, string], probe: TerminalRef) => all(l, type).some((p) => same(l, { partId: p.id, term }, probe))
  const [x, y] = l.probes
  return !same(l, x, y) && ((on(a, x) && on(b, y)) || (on(a, y) && on(b, x)))
}
const across = (l: Look, type: PartType, a: string, b: string) =>
  l.running && l.probes.length === 2 && all(l, type).some((p) => {
    const [x, y] = [{ partId: p.id, term: a }, { partId: p.id, term: b }]
    return !same(l, x, y) && ((same(l, x, l.probes[0]) && same(l, y, l.probes[1])) || (same(l, x, l.probes[1]) && same(l, y, l.probes[0])))
  })
// which way a motor turned when the task began (with every switch on)
const wayBefore = (l: Look) => [...simulate(l.start.parts.map((p) => (p.type === 'switch' ? { ...p, closed: true } : p)), l.start.wires, l.safe, { light: l.light }).motors.values()].map(Math.sign)[0]
// the resistors in the order the current meets them
const order = (parts: Part[], sim: SimResult) =>
  parts
    .filter((p) => p.type === 'resistor')
    .map((p) => ({ ohms: p.ohms ?? 330, v: (sim.voltageAt({ partId: p.id, term: 'a' }) ?? 0) + (sim.voltageAt({ partId: p.id, term: 'b' }) ?? 0) }))
    .sort((a, b) => b.v - a.v)
    .map((x) => x.ohms)
// what the two legs of the switch are joined to
const neighbours = (parts: Part[], sim: SimResult) => {
  const sw = parts.find((p) => p.type === 'switch')
  if (!sw) return ''
  const LEGS: Partial<Record<PartType, string[]>> = { battery: ['pos', 'neg'], led: ['anode', 'cathode'], resistor: ['a', 'b'] }
  const at = (term: string) =>
    parts
      .flatMap((p) => (LEGS[p.type] ?? []).filter((t) => sim.nodeOf({ partId: p.id, term: t }) === sim.nodeOf({ partId: sw.id, term })).map((t) => (p.type === 'resistor' ? 'resistor' : `${p.type}.${t}`)))
      .sort()
      .join('+')
  return [at('a'), at('b')].sort().join(' | ')
}
const topResistor = (l: Look) => {
  const bat = all(l, 'battery')[0]
  const tr = all(l, 'transistor')[0]
  if (!bat || !tr) return undefined
  const plus = { partId: bat.id, term: 'pos' }
  const base = { partId: tr.id, term: 'base' }
  return all(l, 'resistor').find((p) => (['a', 'b'] as const).some((t) => same(l, { partId: p.id, term: t }, plus) && same(l, { partId: p.id, term: t === 'a' ? 'b' : 'a' }, base)))
}

const PRESS: Play = { set: { btn: { pressed: true } } }
const spin = (v: number): Moment => ({ label: `${v} V`, ok: (l) => volts(l, v) && spinning(l).length > 0 })
const tried = (r: number, then: 'lit' | 'pop'): Moment => ({ label: `${r} Ω`, ok: (l) => ohm(l, r) && (then === 'pop' ? popped(l) : lit(l)) })

// used in two missions each
const turnFan = (example: ExploreTask['example']): ExploreTask => ({
  todo: 'Swap the two wires on the motor. Which way does the fan spin now? Press Start and look.',
  hint: 'Tap a wire to take it away. The wire from the left leg goes to the right leg, and the other one to the left leg.',
  why: 'The fan spins the other way. The current now goes through the motor the other way round.',
  moments: [{ label: 'It spins the other way', ok: (l) => spinning(l).some((p) => Math.sign(l.sim.motors.get(p.id) ?? 0) === -(wayBefore(l) ?? 0)) }],
  example,
})
const turnBuzzer: ExploreTask = {
  todo: 'Turn the buzzer around: swap its two wires. Press Start and hold the button.',
  hint: 'Tap a wire to take it away. The wire from the + leg goes to the − leg, and the other one to the + leg.',
  why: 'It is quiet. A buzzer is a one-way street, just like an LED: the current must go in at its + leg.',
  moments: [{ label: 'It stays quiet', ok: (l) => l.running && !rings(l) && l.sim.buzzerBackwards && all(l, 'button').some((p) => p.pressed) }],
  example: (c) => turn(c, 'bz', 'pos', 'neg'),
  plays: [PRESS],
}
const quietBuzzer = (name: string): ExploreTask => ({
  todo: `Tap the battery and pick 3 V. Press Start and hold the button. Is the ${name} quieter?`,
  hint: 'Tap the battery on the board. A box opens with 3 V, 6 V and 9 V.',
  why: 'Yes, it is quieter. 3 volts push less current through the buzzer than 9 volts.',
  moments: [{ label: 'It rings with 3 V', ok: (l) => volts(l, 3) && rings(l) }],
  example: (c) => set(c, 'bat', { volts: 3 }),
  plays: [PRESS],
})

export const EXPLORE_TASKS: Record<string, ExploreTasks> = {
  // ---------- Chapter 1 ----------
  glow: {
    list: [
      {
        todo: 'Tap the LED and pick a new colour. Then press Start.',
        hint: 'Tap the LED on the board. A box opens with all the colours.',
        why: 'A new colour, but the same loop. The colour comes from the material inside the LED.',
        moments: [{ label: 'A new colour glows', ok: (l) => litLeds(l).some((p) => !l.start.parts.some((q) => q.type === 'led' && (q.color ?? 'red') === (p.color ?? 'red'))) }],
        example: (c) => set(c, 'led', { color: 'green' }),
      },
      {
        todo: 'Swap the two wires on the LED. Then press Start. Does it glow?',
        hint: 'Tap a wire to take it away. The wire from the long leg goes to the short leg, and the other one to the long leg.',
        why: 'It stays dark. An LED is a one-way street: the current can only go in at the long leg.',
        moments: [{ label: 'The LED is backwards and dark', ok: (l) => l.running && !lit(l) && l.sim.backwards }],
        example: (c) => turn(c, 'led', 'anode', 'cathode'),
      },
      {
        todo: 'Add a second LED. Make both of them glow.',
        hint: 'Join the long legs of both LEDs, and join their short legs. Then press Start.',
        why: 'Both glow, because each LED is part of a full loop.',
        moments: [{ label: 'Two LEDs glow', ok: (l) => litLeds(l).length >= 2 }],
        example: (c) => join(add(c, { key: 'led2', type: 'led', x: 150, y: 40, color: 'green' }), 'led2.anode>led.anode led2.cathode>led.cathode'),
      },
    ],
  },
  'first-alarm': {
    list: [
      quietBuzzer('alarm'),
      {
        todo: 'Take one wire away. Press Start and hold the button. Can the burglar walk in now?',
        hint: 'Tap a wire, then take it away. Then press Start and hold the button.',
        why: 'Yes! The loop has a gap, so no electricity flows and the alarm stays quiet.',
        moments: [{ label: 'A wire is gone and it is quiet', ok: (l) => l.running && !rings(l) && l.wires.length < l.start.wires.length && all(l, 'button').some((p) => p.pressed) }],
        example: (c) => cut(c, 'bat.neg>bz.neg'),
        plays: [PRESS],
      },
      turnBuzzer,
    ],
  },
  protect: {
    begin: { ohms: 330, color: 'red' },
    list: [
      {
        todo: 'Tap the resistor and pick 100 Ω. Press Start. What happens to the LED?',
        hint: 'Tap the resistor on the board. A box opens with all the sizes. 100 Ω is the smallest one.',
        why: 'It pops! A small resistor lets too much current through, and the LED gets too hot.',
        moments: [tried(100, 'pop')],
        example: (c) => set(c, 'r', { ohms: 100 }),
      },
      {
        todo: 'Now pick 10 kΩ and press Start. Can you still see the LED glow?',
        hint: 'Tap the resistor on the board. 10 kΩ is the biggest size in the box.',
        why: 'No, it looks dark. A very big resistor lets almost no current through.',
        moments: [{ label: 'Dark with 10 kΩ', ok: (l) => l.running && ohm(l, 10000) && !lit(l) && !popped(l) && l.sim.dim.size > 0 }],
        example: (c) => set(c, 'r', { ohms: 10000 }),
      },
      {
        todo: 'Take the resistor out and close the gap with a wire. Press Start. What happens to the LED?',
        hint: 'Delete the resistor. Then draw a wire from the short leg of the LED to battery −.',
        why: 'It pops! Now nothing slows the current, so far too much rushes through the LED.',
        moments: [{ label: 'Pop without a resistor', ok: (l) => popped(l) && tryWith(l, (p) => (p.type === 'resistor' ? { ...p, ohms: 1e9 } : p)).burnt.size > 0 }],
        example: (c) => join(drop(c, 'r'), 'led.cathode>bat.neg'),
      },
    ],
  },
  'fast-fan': {
    list: [
      turnFan((c) => turn(c, 'm', 'a', 'b')),
      {
        todo: 'Add a second motor. Make both of them spin.',
        hint: 'Wire the new motor to the same two spots as the first one. Then press Start.',
        why: 'Side by side, each fan gets the full push and spins fast. One after the other, they share the push and spin slower.',
        moments: [{ label: 'Two motors spin', ok: (l) => spinning(l).length >= 2 }],
        example: (c) => join(add(c, { key: 'm2', type: 'motor', x: 200, y: 40 }), 'm2.a>m.a m2.b>m.b'),
      },
      {
        todo: 'Try every battery: 9 V, 6 V and 3 V. Press Start each time. Which is the weakest one that still turns the fan?',
        hint: 'Tap the battery on the board and pick the next one. Then press Start.',
        why: 'Even 3 V turns the fan, but slowly. More volts push harder, so the fan spins faster.',
        moments: [spin(9), spin(6), spin(3)],
        example: (c) => c,
        plays: [{}, { set: { bat: { volts: 6 } } }, { set: { bat: { volts: 3 } } }],
      },
    ],
  },
  ohm: {
    begin: { ohms: 330, color: 'red' },
    list: [
      {
        todo: 'Which resistor is the brightest safe one? Try 470 Ω, 330 Ω and 220 Ω. Press Start each time.',
        hint: 'Tap the resistor on the board and pick the next size. Then press Start.',
        why: '330 Ω is the brightest safe one. 220 Ω lets too much current through, and the LED pops.',
        moments: [tried(470, 'lit'), tried(330, 'lit'), tried(220, 'pop')],
        example: (c) => c,
        plays: [{}, { set: { r: { ohms: 470 } } }, { set: { r: { ohms: 220 } } }],
      },
      {
        todo: "Pick a 6 V battery. Press Start and read the Ohm's law card.",
        hint: 'Tap the battery on the board and pick 6 V. Then press Start.',
        why: 'The card shows less current, about 12 mA. With 9 V it was about 21 mA. Fewer volts push less.',
        moments: [{ label: 'It runs with 6 V', ok: (l) => volts(l, 6) && ohm(l, 330) && lit(l) }],
        example: (c) => set(c, 'bat', { volts: 6 }),
      },
      {
        todo: 'Find the resistor that makes the LED only just glow.',
        hint: 'Use the 9 V battery. Try the big ones: 2.2 kΩ, 4.7 kΩ and 10 kΩ.',
        why: 'It is 4.7 kΩ. With 10 kΩ the current is so small that you see no light.',
        moments: [{ label: 'It only just glows', ok: (l) => volts(l, 9) && ohm(l, 4700) && lit(l) }],
        example: (c) => set(c, 'r', { ohms: 4700 }),
      },
    ],
  },
  series: {
    list: [
      {
        todo: 'Add a third resistor in the row. Press Start. Is the LED dimmer?',
        hint: 'Take one wire away and put the new resistor into the gap. Use a small one, like 330 Ω.',
        why: 'Yes, it is dimmer. In a row the resistances add up, so less current flows.',
        moments: [{ label: 'Three in a row', ok: (l) => lit(l) && l.sim.info?.layout === 'series' && all(l, 'resistor').length >= 3 && l.sim.info.ohms > all({ ...l, parts: l.start.parts }, 'resistor').reduce((n, p) => n + (p.ohms ?? 330), 0) + 50 }],
        example: (c) => join(cut(add(c, { key: 'r3', type: 'resistor', x: -90, y: 123, ohms: 330 }), 'r2.a>bat.neg'), 'r2.a>r3.b r3.a>bat.neg'),
      },
      {
        todo: 'Make exactly 800 Ω with resistors in a row. Then press Start.',
        hint: 'Two resistors can do it. One of them is 330 Ω. What is missing up to 800?',
        why: '330 Ω + 470 Ω = 800 Ω. In a row you just add them.',
        moments: [{ label: '800 Ω', ok: (l) => lit(l) && l.sim.info?.layout === 'series' && Math.abs(l.sim.info.ohms - 800) < 3 }],
        example: (c) => set(c, 'r2', { ohms: 470 }),
      },
      {
        todo: 'Swap the order of the resistors. Press Start. Does the light change?',
        hint: 'You can also tap each resistor and give it the size of the other one.',
        why: 'Nothing changes. The total is the same, so the same current flows.',
        moments: [
          {
            label: 'The order is swapped',
            ok: (l) => {
              const was = order(l.start.parts, simulate(l.start.parts, l.start.wires, l.safe, { light: l.light }))
              const now = order(l.parts, l.sim)
              return lit(l) && l.sim.info?.layout === 'series' && was.join() !== now.join() && [...was].sort().join() === [...now].sort().join()
            },
          },
        ],
        example: (c) => set(set(c, 'r1', { ohms: 220 }), 'r2', { ohms: 330 }),
      },
    ],
  },
  parallel: {
    begin: { color: 'red' },
    list: [
      {
        todo: 'Add a third lane: one more 1 kΩ resistor side by side. Press Start and read the total on the card.',
        hint: 'Wire both ends of the new resistor to the same two spots as the others.',
        why: 'The total is now only about 333 Ω. More lanes make it easier for the current.',
        moments: [{ label: 'Three lanes', ok: (l) => lit(l) && l.sim.info?.layout === 'parallel' && Math.abs(l.sim.info.ohms - 333) < 5 }],
        example: (c) => join(add(c, { key: 'r3', type: 'resistor', x: -90, y: 123, ohms: 1000 }), 'r3.a>r2.a r3.b>r2.b'),
      },
      {
        todo: 'Take one wire off one lane. Press Start. Does the LED go out?',
        hint: 'Tap a wire that joins one resistor to the other, and take it away.',
        why: 'It keeps glowing, only softer. The other lane is still a full loop.',
        moments: [{ label: 'One lane is open', ok: (l) => lit(l) && l.wires.length < l.start.wires.length && (l.sim.info?.ohms ?? 0) > 990 }],
        example: (c) => cut(c, 'r2.b>r.b'),
      },
      {
        todo: 'How many lanes are too many? Add more 1 kΩ lanes and press Start each time, until the LED pops.',
        hint: 'Add a third lane and press Start. Then add a fourth lane and press Start.',
        why: 'Three lanes are safe. With four lanes the total is only 250 Ω. Too much current flows, and the LED pops.',
        moments: [{ label: 'Too many lanes: pop!', ok: (l) => popped(l) && all(l, 'resistor').length >= 4 }],
        example: (c) =>
          join(
            add(c, { key: 'r3', type: 'resistor', x: -90, y: 123, ohms: 1000 }, { key: 'r4', type: 'resistor', x: -90, y: 190, ohms: 1000 }),
            'r3.a>r2.a r3.b>r2.b r4.a>r3.a r4.b>r3.b',
          ),
      },
    ],
  },
  switch: {
    list: [
      {
        todo: 'Move the switch to a different spot in the loop. Press Start and turn it ON. Does it still work?',
        hint: 'Put it between battery + and the long leg of the LED. Close the old gap with a wire.',
        why: 'Yes, it works anywhere. A gap at any place stops the whole loop.',
        moments: [
          {
            label: 'It works in the new spot',
            ok: (l) =>
              lit(l) && l.parts.some((p) => p.type === 'switch' && p.closed) && closing(l, all(l, 'switch').map(() => false)).lit.size === 0 &&
              neighbours(l.parts, l.sim) !== neighbours(l.start.parts, simulate(l.start.parts, l.start.wires, l.safe, { light: l.light })),
          },
        ],
        example: (c) => join(cut(c, 'bat.pos>led.anode sw.b>r.a sw.a>bat.neg'), 'bat.pos>sw.a sw.b>led.anode r.a>bat.neg'),
        plays: [{ set: { sw: { closed: true } } }],
      },
      {
        todo: 'Turn the switch ON. Now press Stop, and then Start again. Does the switch remember?',
        hint: 'Three things: switch ON while it runs, then Stop, then Start.',
        why: 'Yes! The switch stays where you left it. It needs no electricity to remember.',
        inOrder: true,
        moments: [
          { label: 'The LED is ON', ok: (l) => lit(l) },
          { label: 'Stop', ok: (l) => !l.running },
          { label: 'Start: it is ON again', ok: (l) => lit(l) },
        ],
        example: (c) => set(c, 'sw', { closed: true }),
        plays: [{}, { stop: true }, {}],
      },
      {
        todo: 'Add a second LED that is always on, even when the switch is OFF.',
        hint: 'Give the new LED its own resistor. Wire the two straight to battery + and −, without the switch.',
        why: 'The second LED has its own loop. The switch is not in that loop, so it cannot stop it.',
        moments: [
          {
            label: 'Switch OFF, and one LED still glows',
            ok: (l) => l.running && !popped(l) && all(l, 'switch').every((p) => !p.closed) && lit(l) && closing(l, all(l, 'switch').map(() => true)).lit.size > litLeds(l).length,
          },
        ],
        example: (c) => join(add(c, { key: 'led2', type: 'led', x: 430, y: 40, color: 'green' }, { key: 'r2', type: 'resistor', x: 430, y: 249, ohms: 330 }), 'led2.anode>led.anode led2.cathode>r2.b r2.a>bat.neg'),
      },
    ],
  },
  lock: {
    // (the mission ends with the OR lock: two switches side by side)
    from: (c) => join(cut(c, 'sw2.b>sw1.a'), 'sw2.b>sw1.b sw1.a>sw2.a'),
    list: [
      {
        todo: 'Put three switches in a row. Press Start. How many must be ON now?',
        hint: 'Make one loop: every switch comes after the other. Then turn all of them ON.',
        why: 'All three must be ON. In a row, one open switch stops everything.',
        moments: [
          {
            label: 'Three in a row, all ON',
            ok: (l) => lit(l) && all(l, 'switch').length === 3 && [0, 1, 2].every((i) => closing(l, [0, 1, 2].map((k) => k !== i)).lit.size === 0),
          },
        ],
        example: (c) =>
          join(cut(add(c, { key: 'sw3', type: 'switch', x: -90, y: 119, closed: false }), 'sw2.b>sw1.b sw1.a>sw2.a sw2.a>bat.neg'), 'sw2.b>sw1.a sw3.b>sw2.a sw3.a>bat.neg'),
        plays: [{ set: { sw1: { closed: true }, sw2: { closed: true }, sw3: { closed: true } } }],
      },
      {
        todo: 'Build a lock with switches A, B and C. It opens when A and B are both ON. It also opens when only C is ON.',
        hint: 'Put A and B in a row. Then wire C side by side with that whole row. Press Start and open the lock.',
        why: 'There are two ways through: one through A and B, and one through C. One full way is enough.',
        moments: [
          {
            label: 'The lock opens both ways',
            ok: (l) =>
              lit(l) && all(l, 'switch').length === 3 &&
              [0, 1, 2].some((c) => [0, 1, 2, 3, 4, 5, 6, 7].every((n) => {
                const on = [0, 1, 2].map((i) => !!(n & (1 << i)))
                return closing(l, on).lit.size > 0 === (on[c] || on.every((x, i) => i === c || x))
              })),
          },
        ],
        example: (c) => join(cut(add(c, { key: 'sw3', type: 'switch', x: 40, y: 30, closed: false }), 'sw2.b>sw1.b sw1.a>sw2.a'), 'sw2.b>sw1.a sw3.a>sw2.a sw3.b>sw1.b'),
        plays: [{ set: { sw3: { closed: true } } }],
      },
      {
        todo: 'Your OR lock is back: two switches side by side. Turn all switches OFF and press Start. Is the LED off?',
        hint: 'Tap each switch until its lever is up. Then press Start.',
        why: 'Yes, it is off. An OR lock needs at least one switch that is ON.',
        moments: [
          {
            label: 'All OFF, and it is dark',
            ok: (l) => l.running && !lit(l) && all(l, 'switch').length >= 2 && all(l, 'switch').every((p, _, s) => !p.closed && closing(l, s.map((q) => q.id === p.id)).lit.size > 0),
          },
        ],
        example: (c) => c,
      },
    ],
  },
  detective: {
    begin: { ohms: 330, color: 'red' },
    list: [
      {
        todo: 'Change the resistor to 1 kΩ and press Start. Measure the LED, then the resistor. Do they still add up to 9 V?',
        hint: 'Tap 📟 Meter. Touch both legs of the LED. Then touch both ends of the resistor.',
        why: 'Yes: about 2 V + 7 V = 9 V. All parts in a loop always share the whole battery.',
        moments: [
          { label: 'LED measured', ok: (l) => ohm(l, 1000) && lit(l) && across(l, 'led', 'anode', 'cathode') },
          { label: 'Resistor measured', ok: (l) => ohm(l, 1000) && lit(l) && across(l, 'resistor', 'a', 'b') },
        ],
        example: (c) => set(c, 'r', { ohms: 1000 }),
        plays: [{ probes: ['led.anode', 'led.cathode'] }, { probes: ['r.a', 'r.b'] }],
      },
      {
        todo: 'Make the LED blue and press Start. How many volts does it use? Measure it.',
        hint: 'Tap the LED and pick blue. Then tap 📟 Meter and touch both legs of the LED.',
        why: 'A blue LED uses about 3 V. A red one uses only about 2 V.',
        moments: [{ label: 'Blue LED measured', ok: (l) => litLeds(l).some((p) => p.color === 'blue') && across(l, 'led', 'anode', 'cathode') }],
        example: (c) => set(c, 'led', { color: 'blue' }),
        plays: [{ probes: ['led.anode', 'led.cathode'] }],
      },
      {
        todo: 'Press Start. Measure from battery + to the short leg of the LED. What do you get?',
        hint: 'Tap 📟 Meter. Put one probe on battery + and the other one on the short leg of the LED.',
        why: 'The meter shows what all the parts between its two probes use together. If only the LED is between them, that is about 2 V.',
        moments: [{ label: 'Measured', ok: (l) => lit(l) && measures(l, ['battery', 'pos'], ['led', 'cathode']) }],
        example: (c) => c,
        plays: [{ probes: ['bat.pos', 'led.cathode'] }],
      },
    ],
  },
  dimmer: {
    begin: { color: 'red' },
    list: [
      {
        todo: 'Take the safety resistor out and close the gap with a wire. Press Start. Turn the knob slowly until the LED pops.',
        hint: 'Delete the resistor. Wire the knob straight to the battery. Then move the slider of the knob to one end.',
        why: 'Near the end the knob has almost no resistance left. Nothing slows the current, so the LED pops.',
        moments: [{ label: 'Pop!', ok: (l) => popped(l) }],
        example: (c) => join(drop(c, 'r'), 'pot.w>bat.neg'),
        plays: [{ set: { pot: { knob: 1 } } }],
      },
      {
        todo: 'Measure the voltage across the LED. Turn the knob to one end, then to the other end. Does the number change a lot?',
        hint: 'Tap 📟 Meter and touch both legs of the LED. Press Start. Then tap the knob and move its slider.',
        why: 'The number hardly changes: the LED always uses about 2 V. The knob changes the current, and that makes it bright or dim.',
        moments: [
          { label: 'Measured at one end', ok: (l) => across(l, 'led', 'anode', 'cathode') && all(l, 'pot').some((p) => (p.knob ?? 0.5) <= 0.2) },
          { label: 'Measured at the other end', ok: (l) => across(l, 'led', 'anode', 'cathode') && all(l, 'pot').some((p) => (p.knob ?? 0.5) >= 0.8) },
        ],
        example: (c) => c,
        plays: [{ set: { pot: { knob: 0.1 } }, probes: ['led.anode', 'led.cathode'] }, { set: { pot: { knob: 0.9 } }, probes: ['led.anode', 'led.cathode'] }],
      },
      {
        todo: 'Move the wire from the MIDDLE leg of the knob to its free END leg. Press Start. Turn the knob to both ends. Can it still dim the LED?',
        hint: 'The two outside legs of the knob are in the loop now, and nothing is on the middle leg. Then move the slider.',
        why: 'No, the knob does nothing now. Between the two end legs there is always the whole 10 kΩ, so the LED stays dark.',
        moments: ([['Knob at one end', (k: number) => k <= 0.2], ['Knob at the other end', (k: number) => k >= 0.8]] as const).map(([label, there]) => ({
          label,
          ok: (l: Look) =>
            l.running && !popped(l) &&
            all(l, 'pot').some((p) => {
              const used = (t: string) => l.wires.some((x) => [x.from, x.to].some((e) => e.partId === p.id && e.term === t))
              const r = all(l, 'resistor')[0]
              if (!r) return false
              const amps = (k: number) => {
                const s = tryWith(l, (q) => (q.id === p.id ? { ...q, knob: k } : q))
                return Math.abs((s.voltageAt({ partId: r.id, term: 'a' }) ?? 0) - (s.voltageAt({ partId: r.id, term: 'b' }) ?? 0)) / (r.ohms ?? 330)
              }
              return there(p.knob ?? 0.5) && used('a') && used('b') && !used('w') && amps(0.1) > 0.0003 && Math.abs(amps(0.1) - amps(0.9)) < 0.00005
            }),
        })),
        example: (c) => turn(c, 'pot', 'w', 'a'),
        plays: [{ set: { pot: { knob: 0.1 } } }, { set: { pot: { knob: 0.9 } } }],
      },
    ],
  },
  lightmeter: {
    begin: { color: 'red' },
    list: [
      {
        todo: 'Add a resistor in a row with the light sensor. Make it full sun and press Start. Does the LED still glow?',
        hint: 'Take one wire of the sensor away and put a 330 Ω resistor into the gap. Slide ☀️ all the way.',
        why: 'Yes, but softer. The resistor and the sensor add up, so less current flows.',
        moments: [{ label: 'It glows in full sun', ok: (l) => lit(l) && l.light >= 0.9 && usesResistor(l) }],
        example: (c) => join(cut(add(c, { key: 'r', type: 'resistor', x: -90, y: 123, ohms: 330 }), 'bat.neg>ldr.a'), 'ldr.a>r.b r.a>bat.neg'),
        plays: [{ light: 1 }],
      },
      {
        todo: 'Measure the voltage across the light sensor: first in the sun, then in the dark.',
        hint: 'Tap 📟 Meter and touch both ends of the sensor. Press Start. Then move the ☀️ slider.',
        why: 'A surprise: about 7 V both times! The LED uses about 2 V, and the sensor gets the rest. The light changes the current.',
        moments: [
          { label: 'In the sun', ok: (l) => across(l, 'ldr', 'a', 'b') && l.light >= 0.8 },
          { label: 'In the dark', ok: (l) => across(l, 'ldr', 'a', 'b') && l.light <= 0.2 },
        ],
        example: (c) => c,
        plays: [{ light: 1, probes: ['ldr.a', 'ldr.b'] }, { light: 0.05, probes: ['ldr.a', 'ldr.b'] }],
      },
      {
        todo: 'Make the LED blue. Start in the dark, then slowly add sun until it glows.',
        hint: 'Tap the LED and pick blue. Press Start. Slide to the moon 🌑 first, then slowly to the sun ☀️.',
        why: 'Blue needs a little more sun than red. A blue LED uses about 3 V, a red one only about 2 V.',
        inOrder: true,
        moments: [
          { label: 'Blue and dark', ok: (l) => l.running && l.light <= 0.3 && !lit(l) && all(l, 'led').some((p) => p.color === 'blue') },
          { label: 'Blue glows', ok: (l) => litLeds(l).some((p) => p.color === 'blue') },
        ],
        example: (c) => set(c, 'led', { color: 'blue' }),
        plays: [{ light: 0.05 }, { light: 0.6 }],
      },
    ],
  },
  rainbow: {
    begin: { ohms: 330 },
    list: [
      {
        todo: 'Make five colours glow at once!',
        hint: 'Red, yellow, green, blue and white. Each LED needs its own resistor and its own lane.',
        why: 'Every lane gets the full 9 V, so a new lane does not make the others softer.',
        moments: [{ label: 'Five colours glow', ok: (l) => !popped(l) && new Set(litLeds(l).map((p) => p.color ?? 'red')).size >= 5 }],
        example: (c) =>
          join(
            add(
              c,
              { key: 'l4', type: 'led', x: -180, y: 40, color: 'yellow' },
              { key: 'r4', type: 'resistor', x: -90, y: 123, ohms: 330 },
              { key: 'r5', type: 'resistor', x: 700, y: 123, ohms: 330 },
              { key: 'l5', type: 'led', x: 830, y: 40, color: 'white' },
            ),
            'l4.anode>l3.anode l4.cathode>r4.a r4.b>r3.b l5.anode>l2.anode l5.cathode>r5.b r5.a>r2.a',
          ),
      },
      {
        todo: 'Let all three LEDs share one resistor: join their short legs. Take the other resistors away. Press Start. What goes wrong?',
        hint: 'All long legs go to battery +. All short legs go to the same end of one resistor. Its other end goes to battery −.',
        why: 'The LED that needs the fewest volts takes the current, and the others stay dark. That is why each LED gets its own resistor.',
        moments: [
          {
            label: 'They share one resistor',
            ok: (l) => {
              const leds = all(l, 'led')
              return lit(l) && !popped(l) && leds.length >= 3 && usesResistor(l) && leds.every((p) => same(l, { partId: p.id, term: 'cathode' }, { partId: leds[0].id, term: 'cathode' }) && same(l, { partId: p.id, term: 'anode' }, { partId: leds[0].id, term: 'anode' }))
            },
          },
        ],
        example: (c) => join(drop(drop(c, 'r2'), 'r3'), 'l3.cathode>l1.cathode l2.cathode>l1.cathode'),
      },
      {
        todo: 'With the same resistor, blue is a little softer than red. Make blue brighter than red: pick another resistor for the red LED.',
        hint: 'You need a red and a blue LED. Tap the resistor of the red LED and pick 470 Ω. Then press Start.',
        why: 'A bigger resistor lets less current through the red LED. So you can choose how bright each LED is.',
        moments: [
          {
            label: 'Blue is brighter than red',
            ok: (l) => {
              const best = (c: LedColor) => Math.max(0, ...litLeds(l).filter((p) => (p.color ?? 'red') === c).map((p) => shine(l, p.id)))
              return !popped(l) && best('red') > 0 && best('blue') > best('red')
            },
          },
        ],
        example: (c) => set(c, 'r1', { ohms: 470 }),
      },
    ],
  },
  // ---------- Chapter 2 ----------
  doorbell: {
    list: [
      {
        todo: 'Put an LED in the loop, after the buzzer. Press Start and hold the button: the bell flashes a light too!',
        hint: 'Take away the wire between buzzer − and battery −. Buzzer − goes to the long leg, the short leg goes to battery −.',
        why: 'One loop, so the same current goes through the buzzer and the LED. Both work together.',
        moments: [{ label: 'It rings and glows', ok: (l) => rings(l) && lit(l) }],
        example: (c) => join(cut(add(c, { key: 'led', type: 'led', x: -70, y: 40, color: 'red' }), 'bat.neg>bz.neg'), 'bz.neg>led.anode led.cathode>bat.neg'),
        plays: [PRESS],
      },
      turnBuzzer,
      quietBuzzer('bell'),
    ],
  },
  fan: {
    list: [
      turnFan((c) => set(turn(c, 'm', 'a', 'b'), 'sw', { closed: true })),
      {
        todo: 'Tap the battery and pick 3 V. Press Start and turn the switch ON. Is the fan slower?',
        hint: 'Tap the battery on the board. A box opens with 3 V, 6 V and 9 V.',
        why: 'Yes, it is slower. 3 volts push less current through the motor than 9 volts.',
        moments: [{ label: 'It spins with 3 V', ok: spin(3).ok }],
        example: (c) => set(set(c, 'bat', { volts: 3 }), 'sw', { closed: true }),
      },
      {
        todo: 'Add a second motor. Run both fans from one switch.',
        hint: 'Wire the new motor to the same two spots as the first one. Press Start and turn the switch ON.',
        why: 'All the current goes through the one switch first, so it can stop both fans.',
        moments: [{ label: 'One switch, two fans', ok: (l) => spinning(l).length >= 2 && all(l, 'switch').some((p) => tryWith(l, (q) => (q.id === p.id ? { ...q, closed: false } : q)).motors.size === 0) }],
        example: (c) => set(join(add(c, { key: 'm2', type: 'motor', x: -110, y: 40 }), 'm2.a>m.a m2.b>m.b'), 'sw', { closed: true }),
      },
    ],
  },
  superswitch: {
    begin: { ohms: 1000 },
    list: [
      {
        todo: 'Take the resistor away and wire the button straight to the B leg. Press Start and hold the button. What does Volt say?',
        hint: 'Delete the resistor. Then draw a wire from the button to the B leg of the transistor.',
        why: 'Too much current goes into the B leg. A real transistor would get hot and break. The resistor protects it.',
        moments: [{ label: 'Too much current into B', ok: (l) => l.running && l.sim.baseTooMuch && tryWith(l, (p) => (p.type === 'resistor' ? { ...p, ohms: 1e9 } : p)).baseTooMuch }],
        example: (c) => join(drop(c, 'r'), 'btn.b>tr.base'),
        plays: [PRESS],
      },
      {
        todo: 'Change the resistor to 10 kΩ. Press Start and hold the button. Does the motor still spin?',
        hint: 'Tap the resistor on the board and pick 10 kΩ.',
        why: 'Yes! A tiny current into the B leg is enough to switch the big motor current.',
        moments: [{ label: 'It spins with 10 kΩ', ok: (l) => ohm(l, 10000) && spinning(l).length > 0 }],
        example: (c) => set(c, 'r', { ohms: 10000 }),
        plays: [PRESS],
      },
      {
        todo: 'Change the resistor to 100 Ω. Press Start and hold the button. What does Volt say about the B leg?',
        hint: 'Tap the resistor on the board and pick 100 Ω.',
        why: '100 Ω is too small: too much current goes into the B leg. 1 kΩ to 10 kΩ is safe.',
        moments: [{ label: '100 Ω is too small', ok: (l) => l.running && ohm(l, 100) && l.sim.baseTooMuch && !tryWith(l, (p) => (p.type === 'resistor' ? { ...p, ohms: 1e9 } : p)).baseTooMuch }],
        example: (c) => set(c, 'r', { ohms: 100 }),
        plays: [PRESS],
      },
    ],
  },
  streetlight: {
    list: [
      {
        todo: 'Measure the middle point: from the B leg to battery −. First make it sunny, then dark. When is it about 0.7 V?',
        hint: 'Tap 📟 Meter. One probe on the B leg, one on battery −. Press Start. Then move the ☀️ slider.',
        why: 'In the sun it is almost 0 V. In the dark it rises to about 0.7 V, and that switches the transistor ON.',
        moments: [
          { label: 'In the sun', ok: (l) => l.light >= 0.8 && measures(l, ['transistor', 'base'], ['battery', 'neg']) },
          { label: 'In the dark', ok: (l) => l.light <= 0.3 && measures(l, ['transistor', 'base'], ['battery', 'neg']) },
        ],
        example: (c) => c,
        plays: [{ light: 1, probes: ['tr.base', 'bat.neg'] }, { light: 0.05, probes: ['tr.base', 'bat.neg'] }],
      },
      {
        todo: 'Change the top resistor from 47 kΩ to 10 kΩ. Press Start. Begin in full sun and slowly make it darker, until the lamp comes on.',
        hint: 'The top resistor is the one between battery + and the B leg. Tap it and pick 10 kΩ. Then move the ☀️ slider.',
        why: 'The lamp comes on earlier, while it is still quite bright. A smaller top resistor lifts the middle point sooner.',
        inOrder: true,
        moments: [
          { label: 'Full sun: lamp off', ok: (l) => l.running && !lit(l) && l.light >= 0.9 && topResistor(l)?.ohms === 10000 },
          { label: 'Darker: lamp on', ok: (l) => lit(l) && topResistor(l)?.ohms === 10000 },
        ],
        example: (c) => set(c, 'rt', { ohms: 10000 }),
        plays: [{ light: 1 }, { light: 0.6 }],
      },
      {
        todo: 'Find the exact moment: slide the sun slowly, and stop right when the lamp comes on.',
        hint: 'Press Start and begin in full sun. Move the slider a tiny bit at a time. Stop as soon as the lamp glows.',
        why: 'At that moment the middle point reaches about 0.7 V. A real street light does the same every evening.',
        moments: [{ label: 'Stopped at the right moment', ok: (l) => lit(l) && tryWith(l, (p) => p, Math.min(1, l.light + 0.08)).lit.size === 0 }],
        example: (c) => c,
        plays: [{ light: 0.5 }],
      },
    ],
  },
}

// the circuit at the start of every task: 9 V, and the sizes its text talks about
export function beginWith(t: ExploreTasks, parts: Part[]): Part[] {
  const { ohms, color } = t.begin ?? {}
  return parts.map((p) => (p.type === 'battery' ? { ...p, volts: 9 } : p.type === 'resistor' && ohms ? { ...p, ohms } : p.type === 'led' && color ? { ...p, color } : p.type === 'button' ? { ...p, pressed: false } : p))
}

// 🤖 the worked example, ready on the board
export const finishedOf = (id: string): Circuit => {
  const c = FINISHED_CIRCUITS[id]
  return EXPLORE_TASKS[id].from?.(c) ?? c
}
export const exampleOf = (id: string, no: number) => buildCircuit(EXPLORE_TASKS[id].list[no].example(finishedOf(id)))
