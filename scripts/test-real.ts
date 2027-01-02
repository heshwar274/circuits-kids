// Checks "⬆ Upload to a real Arduino" without one:
//  1. uploading into a pretend Uno, also when things go wrong;
//  2. every Arduino mission's code is accepted by the real Arduino tools.
// Run: npm run dev:compiler (in one window), then: npm run test:real   (add a word to check only missions with that id)
import './ticked'
import { compile } from '../src/arduino/lang'
import { newRunner, runRunner, sendSerial } from '../src/arduino/run'
import { finishedMission } from '../src/finished'
import { LIBRARIES } from '../src/libraries'
import { PATH } from '../src/path'
import { programToCode } from '../src/program'
import type { World } from '../src/program'
import { FlashError, flashUno, readHex } from '../src/real/flash'
import { pretendUno } from './pretendUno'

let failures = 0
const check = (ok: boolean, what: string) => {
  if (!ok) failures++
  console.log(`${ok ? '✓' : '✗'} ${what}`)
}
const word = process.argv[2]

// ---------- 1. the pretend Uno ----------
if (!word) {
  const program = new Uint8Array(1000).map((_, i) => (i * 37 + (i >> 3)) & 255)
  const same = (m: Uint8Array) => program.every((x, i) => m[i] === x) && m[1023] === 0xff
  for (const speed of [115200, 57600]) {
    const uno = pretendUno(speed)
    const seen: string[] = []
    await flashUno(uno, program, (part, done) => seen.push(`${part}${done}`))
    check(same(uno.memory) && seen.at(-1) === 'testing1' && !uno.readable, `a program arrives whole at ${speed}, and the cable is free again`)
  }
  for (const [trouble, why] of [['silent', 'no-answer'], ['mega', 'wrong-chip'], ['forgets', 'not-saved']] as const) {
    const uno = pretendUno()
    uno.trouble = trouble
    const e = await flashUno(uno, program, () => {}).catch((x) => x)
    check(e instanceof FlashError && e.why === why && !uno.readable, `${trouble}: the problem is "${why}", and the cable is free again`)
  }
  const pulled = pretendUno()
  const e = await flashUno(pulled, program, (p, d) => p === 'sending' && d > 0.4 && pulled.unplug()).catch((x) => x)
  check(e instanceof Error, 'cable pulled out in the middle: it stops, no hanging')
  const big = await flashUno(pretendUno(), new Uint8Array(32300), () => {}).catch((x) => x)
  check(big instanceof FlashError && big.why === 'too-big', 'a program that is too big is not sent')
  let bad = false
  try {
    readHex(':0400000001020304F3\n')
  } catch {
    bad = true
  }
  check(bad, 'a damaged file is refused')

  // the on-screen board reads typed messages too
  const c = compile("void setup() {\n  Serial.begin(9600);\n}\nvoid loop() {\n  if (Serial.available() > 0) {\n    int n = Serial.parseInt();\n    char c = Serial.read();\n    Serial.println(n + 1);\n    if (c == 'a') {\n      Serial.println(\"yes\");\n    }\n  }\n}")
  if (!c.ok) check(false, c.error.msg)
  else {
    const r = newRunner(c.sketch, 'arduino', 0)
    const world = { board: 'arduino' } as World
    runRunner(r, world, 50)
    sendSerial(r, '41a')
    for (let t = 100; t < 400; t += 50) runRunner(r, world, t)
    check(r.out.serial.join() === '42,yes', `typed messages reach the on-screen board (${r.out.serial.join()})`)
  }
}

// ---------- 2. every mission's code ----------
const helpers = LIBRARIES.filter((l) => l.helper).flatMap((l) => l.headers).concat('QMC5883LCompass.h') // (the compass library is not on our compiler yet)
const codes = new Map<string, string[]>()
const onlyScreen: string[] = []
for (const item of PATH) {
  if (!('mission' in item) || (word && !item.id.includes(word))) continue
  const done = finishedMission(item.mission)
  if (!done || !done.circuit.parts.some((p) => p.type === 'arduino')) continue
  for (const src of [done.code, done.program && programToCode(done.program, 'arduino')]) {
    if (!src) continue
    if (helpers.some((h) => src.includes(h))) onlyScreen.push(item.id)
    else codes.set(src, [...(codes.get(src) ?? []), item.id])
  }
}
console.log(`${codes.size} different programs; only on the screen: ${[...new Set(onlyScreen)].join(', ') || 'none'}`)
const list = [...codes]
let good = 0
await Promise.all(
  [0, 1, 2].map(async () => { // (the compiler itself decides how many at once: AT_ONCE)
    for (let next = list.shift(); next; next = list.shift()) {
      const [code, ids] = next
      const r = await (await fetch('http://127.0.0.1:8790/compile', { method: 'POST', body: JSON.stringify({ code }) })).json()
      if (!r.ok) check(false, `${ids.join(', ')}: line ${r.line}: ${r.msg}\n${code}`)
      else if (!readHex(r.hex).length) check(false, `${ids.join(', ')}: empty program`)
      else good++
    }
  }),
)
check(good === codes.size, `${good} of ${codes.size} programs are ready for a real Uno`)
console.log(failures ? `\n${failures} PROBLEMS` : '\nAll good!')
process.exit(failures ? 1 : 0)
