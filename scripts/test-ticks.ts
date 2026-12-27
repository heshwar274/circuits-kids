// 🔑 Only what is ticked opens: no lesson may come along by itself. Run: npm run test:ticks
import { bookKey } from '../src/access'
import { chapterItems } from '../src/badges'
import { accessSteps, allBook, lessonAccess } from '../src/openSteps'
import { CHAPTERS } from '../src/path'
import { BOOKS } from '../src/schoolBooks'

let failures = 0
const check = (ok: boolean, what: string) => {
  console.log(`${ok ? '✓' : '✗'} ${what}`)
  if (!ok) failures++
}
const ids = (chapter: number) => chapterItems(chapter).map((p) => p.id)
const main = CHAPTERS.flatMap((c, i) => (c.grade ? [] : [i]))
const opened = (steps: Set<string> | null) => main.map((i) => ids(i).filter((id) => !steps || steps.has(id)).length)

const two = opened(lessonAccess([...ids(0), ...ids(1), bookKey(7, 3)]))
check(two[0] === ids(0).length && two[1] === ids(1).length, 'Chapters 1 and 2 ticked: both are open')
check(two.slice(2).every((n) => n === 0), 'with an NCERT chapter ticked too, nothing of Chapters 3 to 8 is open')
check(opened(lessonAccess(allBook())).every((n) => n === 0), 'only the NCERT books ticked: no lesson opens by itself')
for (const b of BOOKS) for (const c of b.chapters) for (const i of c.items) if ('id' in i && !accessSteps([bookKey(b.grade, c.no)])!.has(i.id) ) check(false, `Class ${b.grade}, chapter ${c.no}: ${i.id} opens with its chapter`)
check(!accessSteps(allBook())!.has('learn-breadboard') && !accessSteps(allBook())!.has('first-breadboard'), 'the breadboard lessons cannot be started when only the books are ticked')
check(opened(lessonAccess(null)).every((n, i) => n === ids(main[i]).length), '“Everything” still opens everything')
console.log(failures ? `\n${failures} check(s) FAILED` : '\nAll checks passed')
process.exit(failures ? 1 : 0)
