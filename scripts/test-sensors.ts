// 🧪 Invented sensors: the rule for who sees the lab, every design a student can make, and the sensor in a circuit with an Arduino.
// Run: npm run test:sensors
import { CHAPTERS, PATH } from '../src/path'
import { packBoard, unpackBoard } from '../src/savedBoard'
import { CHAPTER_5, HELPERS, KINDS, MIN_ROOM, SENSOR_KINDS, apart, cleanDesign, feels, mayInvent, numberOf, sensorHint, stuffOf, works } from '../src/mySensors'
import type { Design } from '../src/mySensors'
import { simulate } from '../src/sim'
import { DEFAULT_ROOM, buildCircuit } from '../src/store'
import { vapid } from '../worker/remind'

let bad = 0
const check = (ok: boolean, what: string) => {
  if (!ok) bad++
  console.log(`${ok ? '✓' : '✗'} ${what}`)
}
const at = (id: string) => PATH.findIndex((p) => p.id === id)
const real = PATH.slice(at(CHAPTERS[4].from), at(CHAPTERS[5].from)).map((p) => p.id)
check(real.join() === CHAPTER_5.join(), `the Chapter 5 list is right${real.join() === CHAPTER_5.join() ? '' : `: ${JSON.stringify(real)}`}`)
const half = Math.floor(real.length / 2) // (rounded down: a lesson added later must not close the lab for anybody)
check(!mayInvent([]) && !mayInvent(real.slice(0, half - 1)) && mayInvent(real.slice(-half)), 'the lab opens at half of Chapter 5, not before')

const all: Design[] = SENSOR_KINDS.flatMap((k) => KINDS[k].stuff.flatMap((s) => [0, 1, 2].flatMap((p) => HELPERS.map((r) => ({ k, m: s.id, p, r, t: 0 })))))
const middle = (d: Design) => ({ ...d, t: Math.round((numberOf(d, 0) + numberOf(d, 1)) / 2) })
check(all.every((d) => !works(middle(d)) || (stuffOf(d)!.good && feels(d))), 'only a feeler that feels something can become a sensor')
for (const k of SENSOR_KINDS) {
  const mine = all.filter((d) => d.k === k && feels(d))
  const setups = [...new Set(mine.map((d) => `${d.m}-${d.p}`))]
  check(setups.length >= 4 && setups.every((s) => mine.some((d) => `${d.m}-${d.p}` === s && works(middle(d)))), `${k}: every feeler that works has a helper resistor that works`)
  check(mine.some((d) => apart(d) < 250), `${k}: some helper resistors do not work (there is something to find out)`)
  check(mine.filter((d) => works(middle(d))).every((d) => numberOf(d, 1) - numberOf(d, 0) >= 2 * MIN_ROOM), `${k}: there is room for the line`)
}
check(all.every((d) => (['stuff', 'helper', 'line'] as const).every((s) => sensorHint(d, s).length > 5)), 'there is a hint for everything')
// following the hint "bigger" or "smaller" gets there
check(
  all.filter(feels).every((d) => {
    let r = HELPERS.indexOf(d.r)
    for (let i = 0; i < 6; i++) {
      const now = { ...d, r: HELPERS[r] }
      if (works(middle(now))) return true
      r += sensorHint(now, 'helper').includes('bigger') ? 1 : -1
      if (!HELPERS[r]) return false
    }
    return false
  }),
  'the hints about the helper resistor lead to one that works',
)
check([null, {}, { k: 'touch', m: 'gold', p: 0, r: 1e6, t: 5 }, { k: 'touch', m: 'foil', p: 0, r: 5, t: 5 }, { k: 'x', m: 'foil', p: 0, r: 1e6, t: 5 }, { k: 'touch', m: 'foil', p: 0, r: 1e6, t: 5.5 }].every((d) => cleanDesign(d) === null), 'strange designs are refused')

// in a circuit
const design = { k: 'touch' as const, m: 'foil', p: 0, r: 1e6, t: 300, name: 'Cookie guard', emoji: '🍪' }
const circuit = (sense: number, power = true) => {
  const c = buildCircuit({ parts: [{ key: 'uno', type: 'arduino', x: 0, y: 0 }, { key: 's', type: 'mysensor', x: 500, y: 0 }], wires: [...(power ? [{ from: 's.vcc', to: 'uno.5V' }] : []), { from: 's.gnd', to: 'uno.GND' }, { from: 's.out', to: 'uno.A0' }] })
  c.parts[1] = { ...c.parts[1], design, sense }
  return c
}
const volts = (sense: number, power = true) => {
  const c = circuit(sense, power)
  const sim = simulate(c.parts, c.wires, 0.8, { room: DEFAULT_ROOM })
  return { v: (sim.voltageAt({ partId: 1, term: 'A0' }) ?? 0) - (sim.voltageAt({ partId: 1, term: 'GND' }) ?? 0), on: sim.powered.has(2) }
}
const near = (v: number, n: number) => Math.abs((v / 5) * 1023 - n) < 15
check(volts(0).on && near(volts(0).v, numberOf(design, 0)) && near(volts(1).v, numberOf(design, 1)), 'on an Arduino it gives the numbers from the lab')
check(!volts(1, false).on, 'without the 5V wire it does not work')
const c = circuit(1)
const saved = packBoard({ ...c, history: [], program: { setup: [], loop: [] }, lang: 'code' } as never)
const again = unpackBoard(saved)
check(again?.parts.find((p) => p.type === 'mysensor')?.design?.name === 'Cookie guard' && again.wires.length === 3, 'a saved circuit keeps the sensor')
check(!unpackBoard(saved.replace('"foil"', '"gold"')), 'a saved circuit with a strange sensor is refused, not half opened')

// the notification's signature: checked with the public key inside it, like the push service does
const pair = (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])) as CryptoKeyPair
const jwk = (await crypto.subtle.exportKey('jwk', pair.privateKey)) as { x: string; y: string; d: string }
const [, t, k] = /^vapid t=(\S+), k=(\S+)$/.exec(await vapid(jwk, 'https://fcm.googleapis.com', 'https://example.com'))!
const raw = (s: string) => new Uint8Array(Buffer.from(s, 'base64url'))
const pub = await crypto.subtle.importKey('raw', raw(k), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify'])
const [h, p, sig] = t.split('.')
check(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, raw(sig), new TextEncoder().encode(`${h}.${p}`)), 'the notification is signed right')
check(JSON.parse(Buffer.from(p, 'base64url').toString()).aud === 'https://fcm.googleapis.com', '... and made for the right push service')

console.log(bad ? `\n${bad} problem(s)` : '\nAll good!')
process.exit(bad ? 1 : 0)
