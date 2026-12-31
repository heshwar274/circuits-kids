// Checks every teaching session: all missions and lessons are covered once, and every program really runs.
// Run: npm run test:teach. In parts side by side: node …/test-teach.js 1/3 (each part takes every 3rd session and mission; part 1 also does the rest)
import { compile } from '../src/arduino/lang'
import { newRunner, runRunner } from '../src/arduino/run'
import type { Runner } from '../src/arduino/run'
import { BOARDS } from '../src/board'
import { CHAPTERS, PATH } from '../src/path'
import { BADGES, chapterItems, hasBadge } from '../src/badges'
import { finishedMission } from '../src/finished'
import { GUIDES } from '../src/guides'
import { LIBRARIES } from '../src/libraries'
import { nextHelp } from '../src/nextWire'
import { simulate } from '../src/sim'
import { canPlug, plugsOf, snapToHoles } from '../src/breadboard'
import { stripOf } from '../src/breadboardShape'
import { DEFAULT_ROOM, TERMINALS, buildCircuit } from '../src/store'
import type { Part, PartType } from '../src/store'
import { BASICS, UNITS, isQuickTest, quickUnits, quizMarks, unitState } from '../src/course/quick'
import { barMagnet, clipsLifted, fieldAt, fieldLines } from '../src/magnets'
import type { World } from '../src/program'
import { BOOKS, needsBoard } from '../src/schoolBooks'
import { SESSIONS, canRun, demoCode, lessonMinutes, pagesOf, prepareMonth } from '../src/teach'

let failures = 0
const [PART, PARTS] = (process.argv[2] ?? '1/1').split('/').map(Number)
const mine = (_: unknown, i: number) => i % PARTS === PART - 1
const check = (ok: boolean, what: string) => {
  if (!ok) {
    console.log(`✗ ${what}`)
    failures++
  }
}

// run a program for some pretend seconds; `pressed` pins are held down
function run(code: string, board: 'arduino' | 'esp32', ms: number, opts: { analog?: number; pressed?: string[]; floating?: boolean; tick?: number } = {}) {
  const c = compile(code)
  if (!c.ok) return { error: `line ${c.error.line}: ${c.error.msg}`, r: null, seen: [] as string[] }
  const r: Runner = newRunner(c.sketch, board, 0)
  const held = (p: string) => !!opts.pressed?.includes(p)
  const w: World = {
    board,
    analog: () => opts.analog ?? 512,
    volts: (p) => (p.startsWith('A') ? ((opts.analog ?? 512) / BOARDS[board].adcMax) * 5 : r.modes.get(p) === 'pullup' ? (held(p) ? 0 : 5) : held(p) ? 5 : 0),
    floating: (p) => !!opts.floating && r.modes.get(p) === 'in' && !held(p),
    sonar: () => 50,
    phoneSwitch: () => false,
    phoneHold: () => false,
    phoneSlider: () => 50,
    dht: () => ({ temp: 22, humidity: 50 }),
    irButton: () => 0,
    bus: () => 0,
  }
  const seen: string[] = [] // each new state of the output pins
  for (let t = 0; t <= ms; t += opts.tick ?? 10) {
    runRunner(r, w, t)
    const now = [...r.out.drive].map(([p, d]) => `${p}:${d.mode === 'out' ? d.duty : 'weak'}`).join(' ')
    if (seen[seen.length - 1] !== now) seen.push(now)
  }
  return { error: r.error, r, seen }
}

// ---------- My school book: 2 to 5 missions per chapter, with and without an Arduino, and every ready one exists ----------
for (const b of BOOKS)
  b.chapters.forEach((c, i) => {
    const where = `Class ${b.grade} chapter ${c.no}`
    check(c.no === i + 1, `${where}: chapter numbers must go 1, 2, 3…`)
    for (const x of c.items) if ('id' in x) check(PATH.some((p) => p.id === x.id), `${where}: "${x.id}" is not in path.ts`)
    const missions = c.items.filter((x) => 'soon' in x || PATH.find((p) => p.id === x.id)?.kind === 'mission')
    check(missions.length >= 2 && missions.length <= 5, `${where}: needs 2 to 5 missions (found ${missions.length})`)
    const kinds = missions.flatMap((x) => ('id' in x ? [needsBoard(x.id)] : []))
    check(kinds.includes(false), `${where}: needs a mission without an Arduino`)
    check(kinds.includes(true), `${where}: needs a mission with an Arduino`)
    check(new Set(c.items.map((x) => ('id' in x ? x.id : x.soon))).size === c.items.length, `${where}: a mission is there twice`)
  })

// ---------- every step is in exactly one session, in its own chapter ----------
const all = SESSIONS.flatMap((s) => s.steps)
for (const p of PATH.filter((x) => !isQuickTest(x.id))) check(all.filter((id) => id === p.id).length === 1, `${p.id} must be in exactly one session (found ${all.filter((id) => id === p.id).length})`)
for (const s of SESSIONS) {
  const ids = chapterItems(s.chapter).map((p) => p.id)
  for (const id of s.steps) check(ids.includes(id), `${s.title}: "${id}" is not in ${CHAPTERS[s.chapter].title}`)
  check(new Set(s.ideas.map((i) => i.title)).size === s.ideas.length && s.ideas.length >= 2, `${s.title}: needs 2 or more different ideas`)
  check(s.asks.length >= 2 && !!s.high.text, `${s.title}: needs questions and a high-end example`)
}

// ---------- 🚀 Quick start: the skip tests ----------
check(Object.keys(UNITS).length === 7 && quickUnits(6).length === 0 && quickUnits(10).length === 5, 'Quick start: 2 weeks for Class 7, 3 for 8, 4 for 9, 5 for 10')
for (const u of [BASICS, ...Object.values(UNITS)]) {
  check(u.quiz.length === 12 && new Set(u.quiz.map((q) => q.q + (q.code ?? ''))).size === 12, `${u.id}: needs 12 different questions`)
  check(PATH.some((p) => p.id === u.test) && u.steps.every((id) => PATH.some((p) => p.id === id)), `${u.id}: a mission is missing`)
  for (const q of u.quiz) {
    check(new Set(q.options).size === 3, `${u.id}: "${q.q}" has an answer twice`)
    check(!!u.steps[q.m - 1], `${u.id}: "${q.q}" belongs to no mission`)
  }
  for (let m = 1; m <= 3; m++) check(u.quiz.filter((q) => q.m === m).length >= 3, `${u.id}: too few questions for mission ${m}`)
  // the way through: a try that fails, one mission, a new try, the build
  const first = quizMarks(u, [0, 1], [])
  check(first.includes(`${u.id}-try1`) && !first.includes(`${u.id}-quiz`), `${u.id}: 3 of 5 right is not enough`)
  check(unitState(u, [], []).canTry && !unitState(u, [], first).canTry && unitState(u, [u.steps[0]], first).canTry, `${u.id}: a new try comes after one mission`)
  const second = [...first, ...quizMarks(u, [2], first)]
  check(second.includes(`${u.id}-quiz`) && unitState(u, [], second).way === null, `${u.id}: the quiz alone does not skip`)
  check(unitState(u, [u.test], []).way === null && unitState(u, [u.test], second).way === 'tested', `${u.id}: quiz and build together skip`)
  check(unitState(u, u.steps, []).way === 'learned' && unitState(u, [], [`${u.id}-skip`]).way === 'teacher', `${u.id}: missions done, or the teacher`)
}

// ---------- 🎪 lively lessons ----------
const lively = SESSIONS.filter((s) => s.lively)
for (const g of ['a6-', 'a8-']) {
  const mine = lively.filter((s) => s.id.startsWith(g))
  check(mine.length === 32, `all 32 weeks of ${g} are lively lessons (${mine.length})`)
  const spread = [0, 1, 2].map((n) => mine.filter((s) => s.lively!.vote.answer === n).length)
  check(spread.every((n) => n >= 8), `${g}: the right answers are spread over A, B and C (${spread.join(', ')})`)
}
check(lively.length === 64, `lively lessons are only in Classes 6 and 8 (${lively.length})`)
let met = new Set<string>()
for (const s of lively) {
  if (s.id === 'a8-1a') met = new Set(['battery', 'pump']) // another class starts from zero; it knows a battery from its science book, and a pump is a motor for water
  const v = s.lively!
  const pages = pagesOf(s)
  v.meet?.forEach((p) => {
    check(!met.has(p), `${s.title}: ${p} was met before`)
    met.add(p)
  })
  for (const item of s.items)
    if (item.kind === 'mission') for (const p of item.mission.parts) check(met.has(p) || (p === 'resistor' && /^a[68]-1a$/.test(s.id)), // (week 1: the card of the LED tells why it needs a resistor; its own card comes in week 2)
      `${s.title}: the class uses ${p} and has not met it`)
  check(new Set(v.vote.options).size === 3 && !!v.vote.options[v.vote.answer], `${s.title}: the vote needs 3 different answers`)
  check(v.act.steps.length >= 3 && v.table.steps.length >= 3 && !!v.table.safe, `${s.title}: something is missing`)
  check(!v.table.show || PATH.some((p) => p.id === v.table.show), `${s.title}: the mission to show is missing`)
  const minutes = lessonMinutes(s)
  check(minutes >= 35 && minutes <= 50, `${s.title}: ${minutes} minutes do not fit one lesson`)
  check(pages.every((p) => p.kind === 'lesson' || p.kind === 'mission' || p.kind === 'finish' || p.beats.length > 0), `${s.title}: a page has nothing to say`)
  check(prepareMonth([s]).weeks.length === 1, `${s.title}: is not on the page to print`)
}

// ---------- every program runs ----------
let programs = 0
const shown: string[] = []
for (const s of SESSIONS.filter(mine)) {
  for (const d of s.demos) {
    const code = demoCode(d)
    const board = d.board ?? s.board
    if (!canRun(code)) {
      shown.push(`${s.title}: ${d.title}`)
      check(board === 'esp32', `${s.title}: "${d.title}" does not compile: ${run(code, board, 0).error}`)
      continue
    }
    programs++
    const res = run(code, board, 12_000, { tick: 50 })
    check(!res.error, `${s.title}: "${d.title}": ${res.error}`)
  }
  if (s.bug) {
    programs++
    check(!run(s.bug.fixed, s.board, 5000, { tick: 50 }).error, `${s.title}: the fixed program must run`)
    check(s.bug.code !== s.bug.fixed, `${s.title}: bug and fix are the same`)
  }
}

// ---------- the coding demos and bugs do what the teacher says they do ----------
if (PART === 1) {
const coding = SESSIONS.filter((s) => s.chapter === 2 && s.demos.length > 0) // (the breadboard session has no code)
const serial = (code: string, ms = 5000, opts = {}) => run(code, 'arduino', ms, opts).r?.out.serial ?? []
const lamp = (code: string, ms: number, opts = {}) => run(code, 'arduino', ms, opts).seen
const demo = (n: number, d = 0) => demoCode(coding[n].demos[d])
const bug = (n: number) => coding[n].bug!

check(serial(demo(0)).filter((l) => l === 'I am awake!').length === 1 && serial(demo(0)).length > 3, '1: awake once, working many times')
check(!compile(bug(0).code).ok, '1: the missing ; is found by Check')
check(lamp(bug(1).code, 100).at(-1)!.includes('D13:weak'), '2: the bug light is weak')
check(lamp(bug(1).fixed, 100).at(-1)!.includes('D13:1'), '2: the fixed light is bright')
check(lamp(demo(2), 3000).length > 8, '3: the heartbeat blinks')
check(lamp(demo(2, 1), 3000).length >= 5, '3: the millis blink blinks')
check(lamp(bug(2).code, 4000).every((x) => !x.includes('D13:1')), '3: the bug light is never seen on')
check(serial(demo(3, 1), 4000).join().includes('255,0,1'), '4: a byte goes from 255 to 0')
check(!compile(bug(3).code).ok, '4: the wrong name is found by Check')
check(serial(demo(4), 500, { pressed: ['D2'] }).length === 1, '5: one long press counts once')
check(new Set(lamp(bug(4).code, 5000, { floating: true })).size > 1, '5: the ghost flickers')
check(new Set(lamp(bug(4).fixed, 5000, { floating: true }).slice(-1)).size === 1 && lamp(bug(4).fixed, 5000, { floating: true }).length <= 3, '5: fixed, it is steady')
const two = (pressed: string[]) => lamp(demo(5), 100, { pressed }).at(-1)!
check(two(['D2', 'D3']).includes('D13:1') && two(['D2']).includes('D12:1') && two(['D2']).includes('D13:0') && !two([]).includes(':1'), '6: two hands, one hand, no hand')
for (const pressed of [[], ['D2']]) check(lamp(bug(5).code, 100, { pressed }).at(-1)!.includes('D13:0'), '6: the bug lamp never lights')
check(lamp(bug(5).fixed, 100, { pressed: ['D2'] }).at(-1)!.includes('D13:1'), '6: fixed, pressing lights the lamp')
check(lamp(demo(6), 100, { analog: 200 }).at(-1)!.includes('D13:1') && lamp(demo(6), 100, { analog: 600 }).at(-1)!.includes('D13:0'), '7: dark = on, bright = off')
check(lamp(bug(6).code, 100, { analog: 600 }).at(-1)!.includes('D13:1'), '7: the bug lamp shines in the day')
check(serial(demo(7), 9000).join() === '10,9,8,7,6,5,4,3,2,1,Lift-off!', `8: countdown (${serial(demo(7), 9000).join()})`)
check(serial(bug(7).code).join() === '1,2,3,4' && serial(bug(7).fixed).join() === '1,2,3,4,5', '8: off by one')
check(lamp(demo(8), 9000).filter((x) => x.includes('D13:1')).length >= 9, '9: SOS has nine flashes')
check(serial(demo(9), 3500).some((l) => /^Report 2: sensor = 512, time = \d+ s$/.test(l)), `10: a full report line (${serial(demo(9), 3500).join('|')})`)
check(serial(bug(9).code).join() === 'Your score is score' && serial(bug(9).fixed).join() === 'Your score is 7', '10: quotes')
check(serial(demo(10), 500).at(-1) === '127', `11: the middle of the knob is 127 (${serial(demo(10), 500).at(-1)})`)
check(serial(bug(10).code).every((l) => l === '0' || l === '1') && serial(bug(10).fixed).at(-1) === '512', '11: digitalRead gives only 0 or 1')

// ---------- 🧲 magnets ----------
const bike = demoCode(coding[9].demos[1])
check(serial(bike, 2000).length === 0, 'bike: no magnet, no turn')
check(serial(bike, 2000, { pressed: ['D2'] }).filter((l) => l.startsWith('Speed: ')).length === 1, 'bike: one magnet pass is one turn')
const bar = barMagnet(0, 0, 0, 60) // N on the right
check(fieldAt(bar, 60, 0)[0] > 0 && fieldAt(bar, -60, 0)[0] > 0 && fieldAt(bar, 0, 40)[0] < 0, 'the field leaves N, enters S, and runs back beside the magnet')
const size = (x: number) => Math.hypot(...fieldAt(bar, x, 0))
check(Math.abs(size(600) / size(1200) - 8) < 0.2, `twice as far is about 8 times weaker (${(size(600) / size(1200)).toFixed(2)})`)
check(fieldLines(bar).every((l) => Math.hypot(l.at(-1)![0] + 30, l.at(-1)![1]) < 6), 'field lines from N end at S')
check(clipsLifted(10, 1) < 8 && clipsLifted(50, 3) >= 8, 'the crane starts too weak and can lift 8 clips')
for (let i = 0; i < CHAPTERS.length; i++)
  if (!CHAPTERS[i].grade) check(chapterItems(i).some((p) => p.kind === 'lesson' && p.lesson.slides.some((x) => x.title.startsWith('🧲 Magnet moment'))), `${CHAPTERS[i].title} needs a Magnet moment`)
const old = PATH.filter((p) => !['learn-magnets', 'learn-electromagnets', 'learn-generators'].includes(p.id)).map((p) => p.id)
check(hasBadge(1, old, [BADGES[1].name]) && !hasBadge(1, old), 'a badge earned before the magnet lessons stays')

const minutes = coding.map((s) => `${s.no}. ${s.title}: ${pagesOf(s).reduce((n, p) => n + p.minutes, 0)} min`)
console.log(minutes.join('\n'))
}

console.log(`${SESSIONS.length} sessions, ${programs} programs run in this part.`)
console.log(`Shown only, not run (they need a phone): ${shown.join('; ') || 'none'}`)
// ✨ the teacher's finished demos: every mission has its circuit (wired like the plan) and its code
for (const p of PATH.filter(mine)) {
  if (p.kind !== 'mission') continue
  const done = finishedMission(p.mission)
  check(!!done, `${p.id}: no finished circuit (run npm run make:finished)`)
  if (!done) continue
  const { parts, wires } = buildCircuit(done.circuit)
  const sim = simulate(parts, wires, true, { light: 0.8, room: DEFAULT_ROOM }, new Map())
  check(!!GUIDES[p.id]?.some((g) => nextHelp(g, parts, wires, sim.nodeOf, true).kind === 'done'), `${p.id}: the finished circuit does not match its plan`)
  if (parts.some((q) => q.type === 'arduino' || q.type === 'esp32')) check(!!done.program || !!done.code, `${p.id}: no finished code`)
  if (done.code) check(compile(done.code, LIBRARIES.map((l) => l.id)).ok, `${p.id}: the finished code has a mistake`)
}

// ---------- 🔳 the breadboard: let go anywhere over the holes, and every leg gets its own hole and strip ----------
for (const type of Object.keys(TERMINALS) as PartType[]) {
  if (!canPlug(type)) continue
  const bb: Part = { id: 1, type: 'breadboard', x: 400, y: 300 }
  let joined = 0
  let tried = 0
  for (let x = 420; x < 600; x += 7)
    for (let y = 370; y < 560; y += 7) {
      // the first leg is let go at x, y
      const t = TERMINALS[type][0]
      const part: Part = { id: 2, type, x: x - t.dx, y: y - t.dy }
      const spot = snapToHoles(part, [bb])
      if (!spot) continue
      tried++
      const plugs = plugsOf([bb, { ...part, ...spot }])
      if (plugs.length !== TERMINALS[type].length) check(false, `${type}: let go at ${x},${y}, only ${plugs.length} legs are in`)
      if (new Set(plugs.map((p) => stripOf(p.hole.term))).size < plugs.length) joined++
    }
  check(tried > 50 && joined === 0, `${type}: fits ${tried} times, ${joined} times with two legs on one strip`)
}

console.log(failures ? `\n${failures} check(s) FAILED` : '\nAll checks passed')
process.exit(failures ? 1 : 0)
