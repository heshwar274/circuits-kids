// The first steps and the 🎯 goals: play and lessons take turns, every goal can be reached, old lists still open the new steps.
// Run: npm run test:start
import './ticked'
import { GOALS, goalState, nextToGoal } from '../src/goals'
import { openSteps } from '../src/openSteps'
import { SENSOR_LESSON_BEFORE } from '../src/lessonsSensors'
import { CAME_WITH, PATH } from '../src/path'
import { simulate } from '../src/sim'
import { DEFAULT_ROOM, buildCircuit } from '../src/store'
import { FINISHED_CIRCUITS } from '../src/finishedCircuits'
import type { Circuit } from '../src/missions'

let bad = 0
const check = (ok: boolean, what: string) => {
  if (!ok) bad++
  console.log(`${ok ? '✓' : '✗'} ${what}`)
}
const first = PATH.slice(0, 12)
check(first.every((p, i) => !i || p.kind !== 'lesson' || first[i - 1].kind !== 'lesson'), 'no two lessons in a row in the first 12 steps')
check(first.every((p) => p.kind !== 'lesson' || (p.lesson.slides.length <= 4 && (p.lesson.quiz?.length ?? 0) <= 3)), 'the first lessons have at most 4 slides and 3 questions')
check(first.every((p) => p.kind !== 'lesson' || p.lesson.slides.some((s) => s.action)), 'every one of them has something to do')

const place = (id: string) => PATH.findIndex((p) => p.id === id)
for (const g of GOALS) {
  check(g.steps.every((id) => place(id) >= 0) && new Set(g.steps).size === g.steps.length, `${g.id}: all steps exist, once`)
  check(PATH[place(g.steps.at(-1)!)].kind === 'mission', `${g.id}: ends with a mission`)
  check(SENSOR_LESSON_BEFORE.every(([s, m]) => !g.steps.includes(m) || (g.steps.includes(`learn-sensor-${s}`) && g.steps.indexOf(`learn-sensor-${s}`) < g.steps.indexOf(m))), `${g.id}: every sensor is taught before it is used`)
  check(g.steps.every((id, i) => !i || PATH[place(id)].kind !== 'lesson' || i < 2 || PATH[place(g.steps[i - 1])].kind !== 'lesson' || PATH[place(g.steps[i - 2])].kind !== 'lesson'), `${g.id}: never three lessons in a row`)
  // walk the whole way by pressing "next"
  const done: string[] = []
  let at = place(goalState(g, done).next!)
  while (at !== undefined && done.length < 50) {
    done.push(PATH[at].id)
    at = nextToGoal(g.id, null, at, done)!
  }
  check(done.join() === g.steps.join() && goalState(g, done).done, `${g.id}: "next" walks all ${g.steps.length} steps`)
  check(nextToGoal(g.id, openSteps(['glow']), place('glow'), []) === undefined, `${g.id}: a class with only some steps open keeps the normal way`)
}
for (const [id, older] of Object.entries(CAME_WITH)) check(place(id) >= 0 && openSteps([older])!.has(id), `an old list with ${older} opens ${id}`)

// the two new missions: broken at the start, working when finished
const run = (c: Circuit | undefined, pressed: boolean) => {
  const { parts, wires } = buildCircuit(c)
  return simulate(parts.map((p) => (p.type === 'button' ? { ...p, pressed } : p)), wires, true, { light: 0.8, room: DEFAULT_ROOM }, new Map())
}
const mission = (id: string) => { const p = PATH[place(id)]; return p.kind === 'mission' ? p.mission : undefined }
check(run(mission('first-alarm')?.circuit, true).sounding.size === 0, 'alarm: silent before the wires')
check(run(FINISHED_CIRCUITS['first-alarm'], true).sounding.size === 1 && run(FINISHED_CIRCUITS['first-alarm'], false).sounding.size === 0, 'alarm: rings only on the mat')
const fan = (volts: number) => { const c = FINISHED_CIRCUITS['fast-fan']; return Math.abs([...run({ ...c, parts: c.parts.map((p) => (p.type === 'battery' ? { ...p, volts } : p)) }, false).motors.values()][0] ?? 0) }
check(run(mission('fast-fan')?.circuit, false).motors.size === 0, 'fan: stands still before the wire')
check(fan(3) > 0 && Math.round(fan(3) * 10) < 10 && Math.round(fan(9) * 10) === 10, `fan: slow with 3 V (${fan(3).toFixed(2)}), fast with 9 V (${fan(9).toFixed(2)})`)
console.log(bad ? `${bad} problems` : 'All good!')
process.exit(bad ? 1 : 0)
