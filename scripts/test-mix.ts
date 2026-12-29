// 🔀 The right answers must never follow the order of the options (src/mix.ts). npm run test:mix
import { readdirSync, readFileSync } from 'node:fs'
import { guessable, mixOrder, places } from '../src/mix'
import { parseSfx, sfxOf } from '../src/modules/game/sfx'
import type { Part, Step } from '../src/modules/game/ModernParts'

let bad = 0
const check = (ok: boolean, what: string) => { if (!ok) { bad++; console.log('✘', what) } }

// 1. the rule itself, with rows like in the chapters
const rows = [[3], [2, 2], [3, 3], [2, 2, 2], [3, 3, 3], [4, 4, 4, 4], [2, 2, 2, 2], [3, 3, 3, 3, 3], [2, 3, 2, 3], [4, 4]]
for (const sizes of rows) {
  const count = Array.from({ length: Math.max(...sizes) }, () => 0)
  for (let seed = 0; seed < 4000; seed++) {
    const at = places(sizes, seed * 7841)
    check(!guessable(at, sizes) && at.every((p, i) => p < sizes[i]), `row ${sizes}: ${at}`)
    count[at[0]]++
    sizes.forEach((size, n) => {
      const names = Array.from({ length: size }, (_, i) => `option ${i}`)
      const order = mixOrder(names, n % size, seed * 7841, { n, sizes })
      check(order.indexOf(n % size) === at[n] && new Set(order).size === size, `order ${order} of question ${n}`)
    })
  }
  check(count.slice(0, sizes[0]).every((c) => c > (4000 / sizes[0]) * 0.8), `row ${sizes}: the first answer stands at ${count}`)
}
check(mixOrder(['The left one', 'The right one'], 1, 5).join() === '0,1', 'left and right keep their places')
check(mixOrder(['At a right angle', 'Along it'], 0, 5).length === 2, 'two options')

// 2. every question of a chapter uses the rule: a card that is judged against `right` must have `ask`
const files = (readdirSync('src/modules', { recursive: true }) as string[]).filter((f) => f.endsWith('.tsx'))
let cards = 0
for (const f of files) {
  readFileSync(`src/modules/${f}`, 'utf8').split('\n').forEach((line, i) => {
    if (!line.includes('<Cards')) return
    cards++
    const judged = /right|thud|onPick=\{r\.pick\}|onPick=\{pick\}/.test(line.slice(line.lastIndexOf('onPick=')))
    if (judged && !/ask=|r\.cards\(/.test(line)) console.log('  look by hand:', f, i + 1)
  })
}
console.log(`${rows.length} kinds of rows, ${cards} places with cards`)

// 3. 🔔 every sound that is named exists (src/modules/game/sfx.ts)
let sounds = 0
for (const f of files) for (const [, , line] of readFileSync(`src/modules/${f}`, 'utf8').matchAll(/\bsfx(: |\()'([^']*)'/g)) {
  sounds++
  try { line.split('|').forEach(parseSfx) } catch (e) { check(false, `${f}: ${(e as Error).message}`) }
}
// 4. 👀 after something was done, nothing jumps away: the picture stays and `see` says what was seen. And one sound for each spot or card
const games = import.meta.glob('../src/modules/class*/*/*.tsx', { eager: true })
let seen = 0, made = 0
for (const [f, m] of Object.entries(games)) {
  for (const x of Object.values(m as object)) {
    const spec = (x as { spec?: { levels: { steps: Step[] }[] } })?.spec
    spec?.levels.forEach((l, i) => l.steps.forEach((s, j) => s.parts.forEach((p: Part, k) => {
      const where = `${f} ${i + 1}.${j + 1}.${k + 1}`
      if (['tap', 'try', 'pump', 'run', 'drag'].includes(p.kind) && k < s.parts.length - 1) { seen++; check('see' in p && !!p.see, `${where}: goes on without saying what was seen`) }
      // 🔧 build and test: every result that is needed can be reached, every sound exists, and it says what was seen
      if (p.kind === 'make') {
        made++
        check(k === s.parts.length - 1 || !!p.see, `${where}: goes on without saying what was seen`)
        const picks = p.slots.reduce<string[][]>((all, q) => all.flatMap((a) => q.items.map((x) => [...a, x.id])), [[]])
        const got = picks.map((x) => p.result(x))
        check(p.need.length > 1 && p.need.every((id) => got.some((r) => r.id === id)), `${where}: a needed result cannot be reached`)
        got.forEach((r) => { check(!!r.tell && !!r.short, `${where}: a result says nothing`); try { parseSfx(r.sfx ?? '') } catch (e) { check(false, `${where}: ${(e as Error).message}`) } })
      }
      const many = p.kind === 'tap' ? p.spots.length : p.kind === 'try' ? p.items.length : 0
      if (many && p.sfx?.includes('|')) check(p.sfx.split('|').length === many && sfxOf(p.sfx, many - 1) !== undefined, `${where}: ${many} places, but ${p.sfx}`)
    })))
  }
}
console.log(`${sounds} places with real sounds, ${seen} pictures that wait for the student, ${made} things to build and test`)
console.log(bad ? `${bad} problems` : 'All checks passed')
process.exitCode = bad ? 1 : 0
