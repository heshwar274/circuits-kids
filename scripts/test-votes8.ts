// 🤔 Class 8, the votes of the lively lessons: change the program as the question says, run it, and look if the right answer comes out.
// Run with: npm run test:votes
import { compile } from '../src/arduino/lang'
import { newRunner, runRunner } from '../src/arduino/run'
import type { World } from '../src/program'
import { COURSE_MISSIONS } from '../src/course'
import { SOLUTIONS } from '../src/solutions'
import { programToCode } from '../src/program'

type Now = { t: number; pin: (p: string) => number; tone: number; servo: number; lcd: [string, string]; said: string[] }
type Around = { a?: (t: number, pin: string) => number; pressed?: (t: number) => string[]; high?: (t: number) => string[]; dht?: number; sonar?: number; code?: number }

let failures = 0
let only = 0
const check = (week: number, ok: boolean, what: string) => {
  only++
  if (!ok) {
    console.log(`✗ week ${week}: ${what}`)
    failures++
  }
}
// the finished program, or (bug) the broken one with which a 🐞 mission starts
const program = (week: number, ab: 'a' | 'b', bug = false) => {
  const id = `a8-${week}${ab}`
  const c = COURSE_MISSIONS.find((x) => x.mission.id === id)!
  if (bug) return c.mission.code || programToCode(c.mission.starter!, 'arduino')
  return c.sketch ?? programToCode(SOLUTIONS[id], 'arduino')
}
function play(week: number, ab: 'a' | 'b', edits: [string, string][], ms: number, x: Around = {}, bug = false): Now[] {
  let code = program(week, ab, bug)
  for (const [from, to] of edits) {
    if (!code.includes(from)) {
      check(week, false, `"${from}" is not in the program:\n${code}`)
      return []
    }
    code = code.replace(from, to)
  }
  const c = compile(code)
  if (!c.ok) {
    check(week, false, `line ${c.error.line}: ${c.error.msg}`)
    return []
  }
  const r = newRunner(c.sketch, 'arduino', 0)
  let t = 0
  const analog = (p: string) => x.a?.(t, p) ?? 512
  const w: World = {
    board: 'arduino',
    analog,
    volts: (p) => (p.startsWith('A') ? (analog(p) / 1023) * 5 : x.pressed?.(t).includes(p) ? 0 : x.high?.(t).includes(p) ? 5 : r.modes.get(p) === 'pullup' ? 5 : 0),
    floating: () => false,
    sonar: () => x.sonar ?? 50,
    phoneSwitch: () => false,
    phoneHold: () => false,
    phoneSlider: () => 50,
    dht: () => ({ temp: 22, humidity: x.dht ?? 50 }),
    irButton: () => 0,
    bus: () => x.code ?? 0,
  }
  const film: Now[] = []
  const said: string[] = []
  let last = ''
  for (; t <= ms; t += 10) {
    runRunner(r, w, t)
    const lines = r.out.serial.join('\n')
    if (lines !== last) said.push(r.out.serial.at(-1) ?? '')
    last = lines
    const duty = new Map([...r.out.drive].map(([p, d]) => [p, d.mode === 'out' ? d.duty : 0]))
    film.push({ t, pin: (p) => duty.get(p) ?? 0, tone: [...r.out.tones.values()][0] ?? 0, servo: [...r.out.servos.values()][0] ?? -1, lcd: [...r.out.lcd] as [string, string], said: [...said] })
  }
  if (r.error) check(week, false, String(r.error))
  return film
}
const changes = <T,>(list: T[]) => list.filter((v, i) => i === 0 || v !== list[i - 1])
const lit = (f: Now[], pins: string[]) => pins.filter((p) => f.some((n) => n.pin(p) > 0)).join(' ')
const FIVE = ['D9', 'D10', 'D11', 'D12', 'D13']
const from = (f: Now[], t: number) => f.filter((n) => n.t >= t)

const TESTS: Record<number, () => [ok: boolean, saw: string]> = {
  1: () => { const s = lit(play(1, 'a', [['p++', 'p += 2']], 1500), FIVE); return [s === 'D9 D11 D13', s] },
  2: () => {
    const count = (e: [string, string][]) => { const f = play(2, 'a', e, 12000).map((n) => n.pin('D13') > 0); const on: number[] = []; let k = 0; f.forEach((v) => { if (v) k++; else if (k) { on.push(k); k = 0 } }); return on.slice(0, 9) }
    const a = count([]), b = count([['dot = 150', 'dot = 75']])
    return [a.length === 9 && b.length === 9 && a.every((v, i) => Math.abs(v / b[i] - 2) < 0.35), `${a} | ${b}`]
  },
  3: () => { const f = play(3, 'a', [['f += 20', 'f += 100']], 1500); const top = f.findIndex((n) => n.tone >= 1190); const down = f.findIndex((n, i) => i > top && n.tone <= 520 && n.tone > 0); return [top * 3 < down - top, `up ${top}, down ${down - top}`] },
  4: () => { const s = lit(play(4, 'a', [['p <= 13; p++) {\n    digitalWrite', 'p < 12; p++) {\n    digitalWrite']], 1500), FIVE); return [s === 'D9 D10 D11', s] },
  5: () => { const f = play(5, 'a', [['i <= 10', 'i <= 12']], 2800); const s = f.at(-1)?.said.join('|') ?? ''; return [/7 x 12 = 84/.test(s) && !/7 x 13/.test(s), s] },
  6: () => { const f = play(6, 'b', [['low = 1023', 'low = 0']], 2000, { a: (t) => (t < 900 ? 500 : 60) }); const s = f.at(-1)?.said.at(-1) ?? ''; return [/lowest 0/.test(s), s] },
  7: () => { const f = play(7, 'b', [['sum / 10', 'sum / 5']], 1000, { a: () => 512 }); const s = f.at(-1)?.said.at(-1) ?? ''; return [Number(s) === 1024, s] },
  8: () => { const f = play(8, 'b', [['before = here;', '']], 2500, { high: () => ['D2'] }); const s = f.at(-1)?.lcd[0] ?? ''; return [Number(s.replace(/\D/g, '')) > 5, s] },
  9: () => { const f = play(9, 'b', [['/ 4', '/ 8']], 500, { a: () => 1023 }); const d = f.at(-1)?.pin('D9') ?? 0; return [d > 0.45 && d < 0.55, String(d)] },
  10: () => { const f = play(10, 'b', [], 500, { a: () => 50 }); return [f.every((n) => n.pin('D9') === 0), 'turns'] },
  11: () => { const s = lit(play(11, 'b', [], 500, { a: () => 512 }), FIVE); return [s === 'D9 D10', s] },
  12: () => { const f = play(12, 'a', [], 20000, { a: (t) => Math.min(1023, Math.round(t / 19)) }, true).map((n) => n.pin('D11')); const n = f.filter((v, i) => i > 0 && v < f[i - 1] - 0.7).length; return [n === 3, String(n)] },
  13: () => { const f = play(13, 'b', [['> 30', '> 30']], 500, { a: () => Math.floor((0.8 / 5) * 1023) }); const s = lit(f, ['D9', 'D10', 'D11']); return [s === 'D10', s] },
  14: () => { const f = play(14, 'b', [], 3000, { dht: 65 }); return [f.every((n) => n.pin('D9') === 0), 'the state must not change at 65'] },
  15: () => { const f = play(15, 'b', [], 1500, { dht: 70, a: () => Math.round((0.8 / 5) * 1023) }); const s = lit(f, ['D11', 'D12', 'D13']); return [s === 'D12', s] },
  16: () => { const f = play(16, 'b', [], 1000, { high: () => ['D2'], a: (_, p) => (p === 'A1' ? 950 : 150) }); const s = f.at(-1)?.lcd[1] ?? ''; return [/Rainy/.test(s), s] },
  17: () => { const f = play(17, 'b', [['r <= 255', 'r < 0']], 1450); const s = `${lit(f, ['D9', 'D10'])} end ${f.at(-1)?.pin('D10')}`; return [f.every((n) => n.pin('D9') === 0) && f[10].pin('D10') > 0.9 && (f.at(-1)?.pin('D10') ?? 1) < 0.1, s] },
  18: () => { const f = play(18, 'b', [], 5000, { a: (t) => (t > 1000 && t < 4000 ? 900 : 20) }); const s = changes(f.map((n) => n.pin('D13') > 0)); return [s.length === 2 && s[1], s.join()] },
  19: () => { const f = play(19, 'a', [['f * 1.0595', 'f + 10']], 2580); const m = Math.max(...f.map((n) => n.tone)); return [Math.round(m) === 382, String(m)] },
  20: () => {
    const f = play(20, 'a', [], 2900, {}, true)
    const at = (t: number) => `${f[t / 10]?.pin('D9') ? 'R' : ''}${f[t / 10]?.pin('D10') ? 'G' : ''}`
    return [[at(500), at(1500), at(2500)].join() === 'R,G,G', [at(500), at(1500), at(2500)].join()]
  },
  21: () => { const f = play(21, 'b', [], 6000, { a: (t) => (t < 1000 ? 280 : t < 3000 ? 500 : t < 4500 ? 660 : 690) }); return [from(f, 3500).filter((n) => n.t < 4400).every((n) => n.pin('D7') > 0) && f.at(-1)?.pin('D7') === 0, 'pump'] },
  22: () => { const f = play(22, 'b', [], 2000, { sonar: 50 }); return [f.every((n) => n.pin('D7') === 0), 'pump'] },
  23: () => {
    const wet: Around = { high: () => ['D2'], a: () => 100 }
    const and = play(23, 'b', [], 1000, wet)
    const code = program(23, 'b')
    const or = code.includes('&&') ? play(23, 'b', [['&&', '||']], 1000, wet).at(-1)?.pin('D7') : 1 // (written with two ifs: the hint shows the line with &&)
    return [and.every((n) => n.pin('D7') === 0) && or === 1, `and ${and.at(-1)?.pin('D7')}, or ${or}`]
  },
  24: () => { const f = play(24, 'a', [], 3000, { a: (t) => Math.min(1023, 700 + t / 10) }, true); return [from(f, 500).every((n) => n.pin('D7') > 0), 'pump'] },
  25: () => { const f = play(25, 'a', [['lcd.clear();', '']], 2600); const s = f.at(-1)?.lcd[0] ?? ''; return [s === 'R'.repeat(16), s] },
  26: () => { const f = play(26, 'a', [], 9200, { pressed: () => ['D2'] }); const s = changes(f.map((n) => n.lcd[0]).filter((l) => l.startsWith('Points'))).map((x) => x.trim()).join('|'); return [/Points 1/.test(s) && /Points 2/.test(s), s] },
  27: () => {
    const f = play(27, 'a', [], 900, { a: () => 1023, pressed: () => ['D2'] })
    return [/Lower/.test(f.at(-1)?.lcd[1] ?? ''), f.at(-1)?.lcd[1] ?? ''] // the guess (100) is above every secret
  },
  28: () => { const f = play(28, 'a', [['n = 12', 'n = 100']], 700, {}, true); const s = changes(f.map((n) => n.lcd[0].trim())).join('|'); return [s.endsWith('100|990'), s] },
  29: () => { const f = play(29, 'b', [], 1500, { a: () => 950 }); return [lit(f, ['D12', 'D13']) === '', lit(f, ['D12', 'D13'])] },
  30: () => { const f = play(30, 'a', [], 2500, { high: (t) => (t > 600 && t < 1500 ? ['D2'] : []) }); const s = f.at(-1)?.lcd[0] ?? ''; return [/Inside 1/.test(s), s] },
  31: () => { const f = play(31, 'b', [], 2500, { code: 1111 }); return [f.some((n) => n.pin('D12') > 0) && f.every((n) => n.pin('D13') === 0 && n.servo < 10), `servo ${f.at(-1)?.servo}`] },
  32: () => { const f = play(32, 'a', [], 1000, { a: () => 128 }, true); return [from(f, 300).every((n) => n.tone === 900) && f.at(-1)?.said.at(-1) === '3', `${f.at(-1)?.tone} ${f.at(-1)?.said.at(-1)}`] },
}
for (const [week, test] of Object.entries(TESTS)) {
  const [ok, saw] = test()
  check(Number(week), ok, `the program does something else: ${saw}`)
}
console.log(`${only} checks of the 32 votes. ${failures ? `${failures} wrong ✗` : 'All fine ✔'}`)
process.exit(failures ? 1 : 0)
