// 🔑 Only what is ticked opens: no lesson may come along by itself. Run: npm run test:ticks
import { bookKey } from '../src/access'
import { chapterItems } from '../src/badges'
import { courseShown } from '../src/cloud'
import { COURSES } from '../src/course'
import { BASICS } from '../src/course/quick'
import { accessSteps, allAccess, allBook, allCourses, lessonAccess, studentSteps } from '../src/openSteps'
import { CHAPTERS } from '../src/path'
import { CHAPTER_1 } from '../src/rules'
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
// ---------- 🤖 the Arduino courses ----------
{
  const c8 = COURSES.find((c) => c.grade === 8)!
  const week = (n: number) => c8.weeks[n - 1].ids
  const base = { visible: [CHAPTER_1] as string[], grade: 'Class 8', done: [] as string[] }
  const has = (steps: Set<string>, ids: string[]) => ids.every((id) => steps.has(id))
  const none = (steps: Set<string>, ids: string[]) => ids.every((id) => !steps.has(id))
  const cls = (course: number) => ({ email: '', weeklyEmail: false, class: { code: '', name: '', school: '', teacher: '', logo: null, visible: null, course } })
  const all = [...allAccess(), ...allCourses()]
  check(none(studentSteps({ ...base, teacherWeek: 5 }), week(1)), 'course: “Everything” does not open it, also when the teacher chose weeks')
  check(!courseShown({ ...cls(5), access: null }) && !courseShown(null, null), 'course: “Everything” does not show it on Home')
  check(courseShown({ ...cls(1), access: all }) && !courseShown({ ...cls(0), access: all }), 'course: in a class it shows only when the teacher opened it')
  const two = studentSteps({ ...base, teacherWeek: 2, access: all })
  check(has(two, [...week(1), ...week(2)]) && none(two, week(3)), 'course: open up to the week the teacher chose')
  check(has(two, BASICS.steps), 'course: its basics can be started')
  check(none(two, COURSES.find((c) => c.grade === 7)!.weeks[0].ids), 'course: only the course of the own class')
  const capped = studentSteps({ ...base, teacherWeek: 9, access: [...allAccess(), 'course:8:1'] })
  check(has(capped, week(1)) && none(capped, week(2)), 'course: never further than the owner opened')
  const home = (done: string[]) => studentSteps({ ...base, visible: null, teacherWeek: null, done, access: all })
  check(has(home([]), week(1)) && none(home([]), week(2)) && has(home(week(1)), week(2)), 'course at home: a finished week opens the next one')
  check(!allAccess().some((k) => k.startsWith('course:')), 'course: not ticked by itself when the owner chooses one by one')
}

console.log(failures ? `\n${failures} check(s) FAILED` : '\nAll checks passed')
process.exit(failures ? 1 : 0)
