// 🔧 Proves the explore tasks of Chapters 1 and 2 (src/exploreTasks.ts): every task can be done with its worked example,
// is not already done before anything was changed, and the numbers in the explanations are right. Run: npm run test:explore
import './ticked'
import { EXPLORE_TASKS, beginWith, exampleOf, finishedOf } from '../src/exploreTasks'
import type { Look, Play } from '../src/exploreTasks'
import { EXPLORE_IDS } from '../src/exploreIds'
import { CHAPTERS, MAIN_STEPS, PATH } from '../src/path'
import { SECRET_AFTER } from '../src/secret'
import { simulate } from '../src/sim'
import { buildCircuit, RESISTOR_VALUES } from '../src/store'
import type { Part, TerminalRef } from '../src/store'

const SECRET_MISSIONS = Object.values(SECRET_AFTER)
let [failures, checks] = [0, 0]
const check = (ok: boolean, what: string) => {
  checks++
  if (!ok) failures++
  if (!ok) console.log(`✗ ${what}`)
}
const shown: string[] = []

check([...EXPLORE_IDS].sort().join() === Object.keys(EXPLORE_TASKS).sort().join(), 'exploreIds.ts and exploreTasks.ts name different missions')
for (const [id, x] of Object.entries(EXPLORE_TASKS)) {
  const item = PATH.find((p) => p.id === id)
  if (item?.kind !== 'mission' || !item.mission.mustExplore) {
    check(false, `${id}: has no tasks on the path`)
    continue
  }
  const safe = item.mission.requireResistor
  check(x.list.length === item.mission.explore.length, `${id}: ${x.list.length} tasks for ${item.mission.explore.length} ideas`)
  const own = buildCircuit(finishedOf(id))
  const start = { parts: beginWith(x, own.parts), wires: own.wires }
  const look = (parts: Part[], wires: Look['wires'], light: number, probes: TerminalRef[], running = true): Look => ({ parts, wires, light, probes, running, start, safe, sim: simulate(parts, wires, safe, { light }) })
  x.list.forEach((t, no) => {
    const name = `${id} task ${no + 1}`
    // only Start (and the button, the switch or the slider) must not finish it, unless the task is exactly that
    const c = exampleOf(id, no)
    const keys = t.example(finishedOf(id)).parts.map((p) => p.key)
    const ids = (k: string) => c.parts[keys.indexOf(k)].id
    const sizes = item.mission.resistorValues ?? RESISTOR_VALUES
    c.parts.forEach((p) => p.type === 'resistor' && check(sizes.includes(p.ohms ?? 330), `${name}: the student can't pick ${p.ohms} Ω`))
    c.parts.forEach((p) => check(item.mission.parts.includes(p.type), `${name}: there is no ${p.type} on the shelf`))
    const frames = (t.plays ?? [{}]).reduce<{ parts: Part[]; play: Play }[]>((done, play) => {
      const was = done.at(-1)?.parts ?? c.parts
      return [...done, { play, parts: was.map((p) => ({ ...p, ...Object.entries(play.set ?? {}).find(([k]) => ids(k) === p.id)?.[1] })) }]
    }, [])
    const seen = new Set<number>()
    for (const { parts, play } of frames) {
      const probes = (play.probes ?? []).map((e) => ({ partId: ids(e.split('.')[0]), term: e.split('.')[1] }))
      const l = look(parts, c.wires, play.light ?? 0.8, probes, !play.stop)
      const next = t.moments.findIndex((_, i) => !seen.has(i))
      t.moments.forEach((m, i) => (!t.inOrder || i === next) && m.ok(l) && seen.add(i))
      if (probes.length) shown.push(`${name}: meter ${Math.abs((l.sim.voltageAt(probes[0]) ?? 0) - (l.sim.voltageAt(probes[1]) ?? 0)).toFixed(2)} V at light ${l.light}`)
      shown.push(`${name}: lit ${[...l.sim.lit.values()].map((v) => v.toFixed(2))}, sound ${[...l.sim.sounding.values()].map((v) => v.toFixed(2))}, motor ${[...l.sim.motors.values()].map((v) => v.toFixed(2))}, burnt ${l.sim.burnt.size}, total ${l.sim.info?.ohms ?? '-'}${l.sim.shorted ? ' SHORT' : ''}`)
      check(!l.sim.shorted, `${name}: the worked example is a short circuit`)
    }
    check(seen.size === t.moments.length, `${name}: the worked example does not finish it (${seen.size} of ${t.moments.length})`)
    // before any change, with every switch, button and light position
    const free = ['switch task 2', 'lock task 3', 'fast-fan task 3', 'detective task 3', 'dimmer task 2', 'lightmeter task 2', 'streetlight task 1', 'streetlight task 3'].includes(name) // (here nothing has to be rebuilt)
    if (!free)
      for (const on of [false, true])
        for (const light of [0, 0.3, 0.6, 1]) {
          const l = look(start.parts.map((p) => (p.type === 'switch' ? { ...p, closed: on } : p.type === 'button' ? { ...p, pressed: on } : p)), start.wires, light, [])
          check(!t.moments.every((m) => m.ok(l)), `${name}: already done before anything was changed`)
        }
    check(t.todo.length < 170 && t.why.length < 170, `${name}: the text is too long`)
  })
}

// every mission of Chapters 1 and 2 has tasks that must be done
const end = PATH.findIndex((p) => p.id === CHAPTERS[2].from)
for (const p of PATH.slice(0, Math.min(end, MAIN_STEPS))) if (p.kind === 'mission' && !SECRET_MISSIONS.includes(p.id)) check(!!p.mission.mustExplore || !!p.mission.tries, `${p.id}: nothing must be explored`)
// and nowhere else
for (const p of PATH.slice(end)) if (p.kind === 'mission') check(!p.mission.mustExplore, `${p.id}: explore tasks outside Chapters 1 and 2`)

if (process.argv.includes('--show')) console.log(shown.join('\n'))
console.log(failures ? `${failures} of ${checks} checks failed` : `✓ all ${checks} checks of the explore tasks are right`)
process.exit(failures ? 1 : 0)
