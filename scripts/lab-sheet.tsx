// 🔬 A picture sheet of the school-book experiments: each scene at the start and after every step of its test.
// Run: npm run lab:sheet -- b6 (writes lab-sheet.html into node_modules/.cache/lab-sheet)
import { writeFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { BOOK_MISSIONS } from '../src/book'
import { OPEN, firstState, stepLab } from '../src/lab/types'

const only = process.argv.slice(2)
const cells: string[] = []
for (const b of BOOK_MISSIONS) {
  const lab = b.mission.lab
  if (!lab || (only.length && !only.some((w) => b.mission.id.includes(w)))) continue
  let s = firstState(lab)
  const shot = (running: boolean) => {
    const e = lab.wire(s)
    const on = running && (e.volts !== undefined ? e.volts > 1.8 : e.ohms < OPEN)
    const v = { running, on, amps: on ? 0.02 : 0 }
    return `<div>${renderToStaticMarkup(<svg viewBox="0 0 400 240" width={300}>{lab.draw(s, v)}</svg>)}<p>${lab.say(s, v)}</p></div>`
  }
  const row = [shot(false)]
  for (const a of b.play.slice(1)) {
    s = { ...s, guess: 0, ...a.lab }
    for (let t = 0; t < (a.secs ?? 1); t += 0.05) {
      const e = lab.wire(s)
      const on = e.volts !== undefined ? e.volts > 1.8 : e.ohms < OPEN
      s = stepLab(lab, s, 0.05, { on, amps: on ? 0.02 : 0 })
    }
    row.push(shot(true))
  }
  cells.push(`<h3>${b.mission.id}: ${b.mission.title}</h3><div class="row">${row.slice(0, 5).join('')}</div>`)
}
writeFileSync('node_modules/.cache/lab-sheet/lab-sheet.html', `<meta charset="utf-8"><style>body{font:700 11px sans-serif;margin:8px;width:1540px}h3{margin:6px 0 2px}.row{display:flex;gap:6px}.row div{width:300px}svg{border:1px solid #999;display:block}p{margin:2px 0;height:28px}</style>${cells.join('')}`)
console.log(`${cells.length} experiments drawn`)
