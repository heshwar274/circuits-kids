// 🕵️ The secret missions: one in every chapter of Lessons, only with the owner's tick. Run: npm run test:secret
import './ticked'
import { GUIDES } from '../src/guides'
import { NEW_THINGS, SECRETS as KEY } from '../src/access'
import { FINISHED_CIRCUITS } from '../src/finishedCircuits'
import { FINISHED_CODE } from '../src/finished'
import { lessonAccess } from '../src/openSteps'
import { CAME_WITH, CHAPTERS, PATH } from '../src/path'
import { SECRETS, SECRET_AFTER } from '../src/secret'

let bad = 0
const check = (ok: boolean, what: string) => {
  if (!ok) bad++
  console.log(`${ok ? '✓' : '✗'} ${what}`)
}
const main = CHAPTERS.flatMap((c, i) => (c.grade ? [] : [{ i, from: PATH.findIndex((p) => p.id === c.from), to: CHAPTERS[i + 1] ? PATH.findIndex((p) => p.id === CHAPTERS[i + 1].from) : PATH.length }]))
const at = (id: string) => PATH.findIndex((p) => p.id === id)
check(NEW_THINGS.some((n) => n.key === KEY), 'the owner has a tick for them')
check(SECRETS.every((b) => PATH.filter((p) => p.id === b.mission.id).length === 1), 'all are in Lessons, once')
for (const c of main) check(SECRETS.filter((b) => at(b.mission.id) >= c.from && at(b.mission.id) < c.to).length === 1, `chapter ${c.i + 1} has exactly one`)
for (const [older, id] of Object.entries(SECRET_AFTER)) {
  check(at(id) === at(older) + 1 && CAME_WITH[id] === older, `${id} comes right after ${older}, and opens with it`)
  check(!!GUIDES[id] && !!FINISHED_CIRCUITS[id], `${id}: help and finished circuit`)
  const b = SECRETS.find((x) => x.mission.id === id)!
  check(!b.sketch || FINISHED_CODE[id] === b.sketch, `${id}: finished code`)
  const slots = b.mission.lesson.quiz!.every((q) => q.answer === 0 && new Set(q.options).size === 3)
  check(slots, `${id}: every question has 3 different answers`)
}
check(!lessonAccess(['glow'])!.has('secret-cable'), 'without the older mission it stays closed')
console.log(bad ? `${bad} problems` : 'All good!')
process.exit(bad ? 1 : 0)
