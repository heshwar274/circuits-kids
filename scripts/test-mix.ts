// 🔀 The right answers must never follow the order of the options (src/mix.ts). npm run test:mix
import { readdirSync, readFileSync } from 'node:fs'
import { guessable, mixOrder, places } from '../src/mix'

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
console.log(bad ? `${bad} problems` : 'All checks passed')
process.exitCode = bad ? 1 : 0
