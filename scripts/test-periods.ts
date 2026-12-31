// Checks the complete lessons of the science book (src/teach/periods). Run: npm run test:periods
import { modulesOf } from '../src/modules'
import { PATH } from '../src/path'
import { checksOf, missionsOf, turned, weekOf } from '../src/components/periodParts'
import { ALL_PERIODS, PARTS } from '../src/teach/periods'
import { BOOKS } from '../src/schoolBooks'
import { EXAMS, EXAM_MARKS } from '../src/teach/exams'

let failures = 0
const check = (ok: boolean, what: string) => {
  if (ok) return
  failures++
  console.log(`✗ ${what}`)
}
check(PARTS.reduce((n, p) => n + p.minutes, 0) === 40, 'a period has 40 minutes')
let count = 0
const places = [0, 0, 0]
const ids = new Set(PATH.map((p) => p.id))
for (const grade of [7, 8]) {
  for (const m of modulesOf(grade)) {
    const periods = ALL_PERIODS[m.id]
    check(periods?.length === m.mission?.levels, `${m.id}: one period for each level`)
    const game = (await m.mission!.load()).default.game
    periods?.forEach((p, i) => {
      count++
      const at = `${m.id} period ${i + 1}`
      check(!!game.levels[i], `${at}: its level`)
      check(checksOf(m, i).length >= 2, `${at}: questions`)
      check(missionsOf(p).length === (p.missions?.length ?? 0), `${at}: unknown mission in ${p.missions}`)
      check(!p.code || weekOf(p, grade).length === 2, `${at}: course week ${p.code?.[0]}`)
      check(new Set(p.guess[1]).size === 3 && !!p.guess[1][p.guess[2]], `${at}: guess`)
      const t = turned(p.guess[0], p.guess[1], p.guess[2])
      check(t.options[t.answer] === p.guess[1][p.guess[2]], `${at}: turned answer`)
      places[t.answer]++
      for (const q of checksOf(m, i)) {
        const x = turned(q.question, q.options, q.answer)
        check(x.options[x.answer] === q.options[q.answer], `${at}: turned ${q.question}`)
      }
      check(p.now[3].startsWith('https://'), `${at}: source`)
      const all = [p.goal, ...p.see, p.guess[0], ...p.guess[1], p.guess[3], p.say, p.stuck, ...p.trap, ...p.act, ...p.now, p.easy, p.hard, p.home, p.code?.[1] ?? 'x']
      check(all.every((s) => typeof s === 'string' && s.trim() === s && s.length > 0), `${at}: empty text`)
      // the higher standard from Class 8 on: board, worksheet with answers, and another way for a class that did not get it
      if (grade >= 8) {
        check((p.board?.length ?? 0) >= 3 && p.board!.every((b) => b.length <= 190), `${at}: board (${p.board?.find((b) => b.length > 190)})`)
        check(p.sheet?.easy.length === 2 && p.sheet.normal.length === 2 && p.sheet.hard.length >= 1, `${at}: worksheet`)
        check([...(p.sheet?.easy ?? []), ...(p.sheet?.normal ?? []), ...(p.sheet?.hard ?? [])].every(([q, a]) => q.length > 8 && a.length > 0), `${at}: a question or an answer is missing`)
        check(p.again?.length === 3, `${at}: teach again`)
      }
      check(!/[.!?]$/.test(p.goal), `${at}: the goal is part of a sentence`)
    })
    // every built mission of the book chapter is used in its lessons
    const used = new Set(periods?.flatMap((p) => p.missions ?? []))
    for (const x of BOOKS.find((b) => b.grade === grade)!.chapters.find((c) => c.no === m.no)!.items) if ('id' in x && ids.has(x.id)) check(used.has(x.id), `${m.id}: ${x.id} is in no lesson`)
  }
}
// ---------- 📝 the exam paper of each chapter: 25 marks, and every mark has its reason ----------
const seen = new Set<string>()
for (const m of modulesOf(8)) {
  const x = EXAMS[m.id]
  check(!!x, `${m.id}: exam paper`)
  if (!x) continue
  check(x.reason.length === 2 && x.short.length === 3 && x.short.every((q) => q.marks.length === 2) && x.medium.marks.length === 3 && x.case.asks.length === 4 && x.long.marks.length === 5, `${m.id}: the marks of the exam paper`)
  check(5 + 2 + 6 + 3 + 4 + 5 === EXAM_MARKS && m.test.length >= 5, `${m.id}: ${EXAM_MARKS} marks`)
  for (const q of [...x.short, x.medium, x.long]) {
    check(!seen.has(q.q), `${m.id}: "${q.q}" is there twice`)
    seen.add(q.q)
  }
}
console.log(`${count} lessons, right answers at A/B/C: ${places.join('/')}. ${failures ? `${failures} problems` : 'All fine ✔'}`)
process.exit(failures ? 1 : 0)
