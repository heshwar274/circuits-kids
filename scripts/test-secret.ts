// 🕵️ The secret missions, 🧰 the 8 new sensors and 📡 the 10 ESP32 missions: only with the owner's ticks. Run: npm run test:secret
import './ticked'
import { GUIDES } from '../src/guides'
import { ESP, NEW_THINGS, PARTS, SECRETS as KEY } from '../src/access'
import { FINISHED_CIRCUITS } from '../src/finishedCircuits'
import { FINISHED_CODE } from '../src/finished'
import { LIBRARIES } from '../src/libraries'
import { SENSOR_LESSON_BEFORE, SENSOR_LESSONS } from '../src/lessonsSensors'
import { MORE_PARTS, heartWave, metres } from '../src/moreSensors'
import { lessonAccess } from '../src/openSteps'
import { CAME_WITH, CHAPTERS, PATH } from '../src/path'
import { ESP_IDS, EXTRA_MISSIONS, MORE_SECRETS, NEEDS_PARTS, PART_IDS, SECRETS, SECRET_AFTER, SECRET_MORE } from '../src/secret'
import { SENSOR_GAMES } from '../src/sensorGames'

let bad = 0
const check = (ok: boolean, what: string) => {
  if (!ok) bad++
  console.log(`${ok ? '✓' : '✗'} ${what}`)
}
const main = CHAPTERS.flatMap((c, i) => (c.grade ? [] : [{ i, from: PATH.findIndex((p) => p.id === c.from), to: CHAPTERS[i + 1] ? PATH.findIndex((p) => p.id === CHAPTERS[i + 1].from) : PATH.length }]))
const at = (id: string) => PATH.findIndex((p) => p.id === id)
check([KEY, PARTS, ESP].every((k) => NEW_THINGS.some((n) => n.key === k)), 'the owner has a tick for each of the three')
check(EXTRA_MISSIONS.every((b) => PATH.filter((p) => p.id === b.mission.id).length === 1), `all ${EXTRA_MISSIONS.length} are in Lessons, once`)
for (const c of main) {
  const inside = (b: { mission: { id: string } }) => at(b.mission.id) >= c.from && at(b.mission.id) < c.to
  check(SECRETS.filter(inside).length === 1 && MORE_SECRETS.some(inside), `chapter ${c.i + 1} has one old and at least one new surprise mission`)
}
const after: [string, string[]][] = [...Object.entries(SECRET_AFTER).map(([a, b]) => [a, [b]] as [string, string[]]), ...Object.entries(SECRET_MORE)]
check(after.flatMap(([, ids]) => ids).length === SECRETS.length + MORE_SECRETS.length, 'every surprise mission has its place')
for (const [older, ids] of after) for (const id of ids) check(at(id) > at(older) && at(id) <= at(older) + 3 && CAME_WITH[id] === older, `${id} comes right after ${older}, and opens with it`)
for (const b of EXTRA_MISSIONS) {
  const m = b.mission
  const ok = !!GUIDES[m.id] && !!FINISHED_CIRCUITS[m.id] && (!b.sketch || FINISHED_CODE[m.id] === b.sketch)
  check(ok, `${m.id}: help, finished circuit and finished code`)
  check(m.lesson.quiz!.every((q) => q.answer === 0 && new Set(q.options).size === 3) && m.lab!.guess.answer === 0 && new Set(m.lab!.guess.options).size === 3, `${m.id}: every question has 3 different answers`)
  const needs = [...(b.sketch ?? '').matchAll(/#include [<"]([^>"]+)/g)].map((x) => x[1])
  check(needs.every((h) => LIBRARIES.some((l) => l.headers.includes(h))), `${m.id}: its libraries exist`)
  // nobody meets a new sensor without the tick for it
  const parts = m.parts.filter((p) => (MORE_PARTS as readonly string[]).includes(p))
  check(!parts.length || PART_IDS.includes(m.id) || NEEDS_PARTS.includes(m.id), `${m.id}: waits for the new sensors if it needs one`)
  parts.forEach((p) => check(at(`learn-sensor-${p}`) >= 0 && at(`learn-sensor-${p}`) < at(m.id), `${m.id}: the ${p} sensor was taught before`))
}
for (const p of MORE_PARTS) check(!!SENSOR_LESSONS[p] && !!SENSOR_GAMES[p] && SENSOR_LESSON_BEFORE.filter(([l]) => l === p).length === 1, `${p}: a lesson with a game`)
check(ESP_IDS.every((id) => CAME_WITH[id] === 'btrobot') && PART_IDS.every((id) => CAME_WITH[id] === 'schoolgate'), 'the sensor and ESP32 missions open with the lesson before them')
check(!lessonAccess(['glow'])!.has('secret-cable'), 'without the older mission it stays closed')
// the sensors tell the truth
const beats = (bpm: number) => Array.from({ length: 6000 }, (_, i) => heartWave(bpm, i / 100) > 0.63).filter((x, i, a) => x && !a[i - 1]).length
check([54, 72, 132].every((b) => Math.abs(beats(b) - b) <= 1), 'the heart beats as often as it says')
check(Math.abs(metres(17.385, 78.4867, 18.385, 78.4867) - 111195) < 50, 'one degree to the north is 111 km')
console.log(bad ? `${bad} problems` : 'All good!')
process.exit(bad ? 1 : 0)
