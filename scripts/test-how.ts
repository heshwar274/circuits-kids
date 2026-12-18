// Checks the record of how code is written (src/howText.ts) and Volt's questions, for every mission with an answer.
// Run: npm run test:how
import { blockQuestion, codeQuestion } from '../src/codeQuestion'
import { describeProgram } from '../src/codeHelp'
import { MAX_HOW, addEdit, change, cleanHow, howLevel, joinHow, lastPage, newHow, packWho, shrink, sumHow, unpackWho } from '../src/howText'
import type { How, Who } from '../src/howText'
import { programToCode } from '../src/program'
import { SOLUTIONS } from '../src/solutions'

let bad = 0
const check = (ok: boolean, what: string) => {
  console.log(`${ok ? '✓' : '✗'} ${what}`)
  if (!ok) bad++
}
const go = (h: How, text: string, who: Who, quick = true) => {
  const c = change(lastPage(h).text, text)
  return c ? addEdit({ ...h, secs: h.secs + 1 }, c, who, quick) : h
}

let h = newHow('void setup() {\n}', 'code', false, 1)
for (const t of ['d', 'de', 'del', 'delq', 'del', 'dela', 'delay(5);']) h = go(h, `void setup() {\n${t}}`, 'k')
check(h.edits.length === 1 && lastPage(h).text === 'void setup() {\ndelay(5);}', 'letters typed one after the other are one edit')
h = go(h, `void setup() {\ndelay(5);\ntone(8, 440);}`, 'v')
h = go(h, `void setup() {\ndelay(5);\ntone(8, 440);\nnoTone(8); // pasted from somewhere}`, 'p')
const s = sumHow(h)
check(s.letters.k === 9 && s.letters.v === 12 && s.letters.p > 20 && howLevel(s) === 'pasted', 'letters are counted for who wrote them')
check(unpackWho(packWho(lastPage(h).who)) === lastPage(h).who, 'who wrote what packs and unpacks')
check(JSON.stringify(cleanHow(JSON.parse(JSON.stringify(h)))) === JSON.stringify(h), 'a good record passes the server check unchanged')
for (const x of [null, 5, {}, { ...h, edits: [[0, 0, 0, '<b>', 'x']] }, { ...h, baseWho: 'k1x' }, { ...h, events: [[0, 'other', '']] }, { ...h, base: 'a'.repeat(30_000) }]) check(cleanHow(x) === null, `a strange record is refused (${JSON.stringify(x)?.slice(0, 30)})`)

// a long, random life: the last text and its writers must always be right, also after making it smaller and joining visits
let text = h.base
let who = 's'.repeat(text.length)
let r = newHow(text, 'code', false, 1)
for (let i = 0; i < 4000; i++) {
  const w = (['k', 'k', 'k', 'v', 'p'] as Who[])[Math.floor(Math.random() * 5)]
  const pos = Math.floor(Math.random() * (text.length + 1))
  const del = Math.random() < 0.45 ? Math.min(text.length - pos, Math.floor(Math.random() * 12)) : 0
  const ins = Math.random() < 0.8 ? 'abcxyz;\n'.slice(0, 1 + Math.floor(Math.random() * 8)) : ''
  const next = text.slice(0, pos) + ins + text.slice(pos + del)
  const c = change(text, next)
  if (!c) continue
  who = who.slice(0, c.pos) + w.repeat(c.ins.length) + who.slice(c.pos + c.del)
  text = next
  r = shrink(addEdit({ ...r, secs: r.secs + 1 }, c, w, Math.random() < 0.7))
  if (i % 900 === 899) {
    r = joinHow(r, newHow(text, 'code', false, 2)) // left, and came back
  }
}
check(lastPage(r).text === text && lastPage(r).who === who, '4000 random changes: the text and its writers are right')
check(JSON.stringify(r).length <= MAX_HOW && cleanHow(r) !== null, `and the record stays small (${JSON.stringify(r).length} letters)`)
const moved = joinHow(newHow('abc', 'code', false, 1), newHow('abXc', 'code', false, 2))
check(lastPage(moved).text === 'abXc' && lastPage(moved).who === 'sssk'.replace('k', 's'), 'code changed between two visits is bridged')

// Volt's questions
let code = 0
let blocks = 0
const without: string[] = []
for (const [id, program] of Object.entries(SOLUTIONS)) {
  if (!program) continue
  const lines = describeProgram(program)
  for (let i = 0; i < 20; i++) {
    const q = codeQuestion(programToCode(program, 'arduino', 'wifi'))
    const b = blockQuestion(lines)
    for (const x of [q, b]) {
      if (!x) continue
      if (x.options.length !== 3 || new Set(x.options).size !== 3 || x.options.filter((o) => o === x.right).length !== 1) { bad++; console.log('✗', id, x) }
      if (i === 0 && x === q) code++
      if (i === 0 && x === b) blocks++
    }
    if (!q && !i) without.push(`${id} (code)`)
    if (!b && !i) without.push(`${id} (blocks)`)
  }
}
check(code > 0 && blocks > 0, `questions: ${code} missions by code, ${blocks} by blocks`)
console.log('  no question for:', without.join(', ') || 'none')
for (const id of Object.keys(SOLUTIONS).slice(0, 60).filter((_, i) => i % 12 === 0)) console.log(' ', id, JSON.stringify(codeQuestion(programToCode(SOLUTIONS[id]!, 'arduino', 'wifi'))))

console.log(bad ? `\n${bad} check(s) FAILED` : '\nAll checks passed')
process.exit(bad ? 1 : 0)
