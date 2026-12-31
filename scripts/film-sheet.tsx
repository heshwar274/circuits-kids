// 🎬 Picture sheets of the recap films (src/teach/films), and a check of their words and labels.
// Run: npm run test:films            checks all films
//      npm run test:films -- c8-ch2  also writes node_modules/.cache/film-sheet/c8-ch2.html: each scene in the middle and at the end
import { writeFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { modulesOf } from '../src/modules'
import { PATH } from '../src/path'
import { bookInfo } from '../src/modules/subjects'
import { FILM_IDS, filmOf } from '../src/teach/films'

const only = process.argv.slice(2)
const wrong: string[] = []
let scenes = 0
const ids = FILM_IDS.filter((id) => !only.length || only.includes(id))
for (const id of ids) {
  const film = (await filmOf(id)()).default
  const bad = (what: string) => wrong.push(`${id}: ${what}`)
  const grade = Number(id.match(/^c(\d+)-/)?.[1])
  if (!modulesOf(grade).some((m) => m.id === id)) bad('no such chapter')
  const titles = bookInfo(id)?.topics ?? []
  if (film.topics.length !== 5) bad(`${film.topics.length} topics`)
  film.topics.forEach((x, i) => { if (x.title !== titles[i]) bad(`topic ${i + 1} is “${x.title}”, in the game “${titles[i]}”`); if (!x.scenes[x.face]) bad(`${x.title}: no scene for the map`); if (x.scenes.length < 3) bad(`${x.title}: only ${x.scenes.length} scenes`) })
  if (film.crack.map((c) => c[0]).join() !== '0,1,2,3,4') bad('one question for each topic, in order')
  film.crack.forEach((c) => { if (new Set(c.slice(2, 5)).size !== 3) bad(`equal answers: ${c[1]}`) })
  const words = film.topics.flatMap((x) => x.scenes).reduce((n, s) => n + s.say.split(/\s+/).length, 0)
  const more = film.beyond ?? []
  if (film.beyond && (more.length !== 5 || more.some((b) => b.scenes.length < 2 || !b.job || !/\?|Draw/.test(b.think) || b.scenes.some((s) => !s.source[1].startsWith('https://'))))) bad('beyond the book: 5 topics, 2 scenes each, job, question and source')
  if (film.build && !PATH.some((p) => p.id === film.build!.mission)) bad(`no mission ${film.build.mission}`)
  const cells: string[] = []
  const parts = [...film.topics, ...more.map((b, i) => ({ ...b, title: `beyond ${i + 1}` })), ...(film.build ? [{ scenes: [film.build.scene] }] : [])]
  for (const [i, x] of parts.entries()) for (const [k, s] of x.scenes.entries()) {
    scenes++
    if (s.say.split(/\s+/).length > 60) bad(`${s.name}: too much to say`)
    const at = (t: number) => renderToStaticMarkup(<svg viewBox="0 0 460 250" width={322}>{s.draw(t)}</svg>)
    for (let t = 0; t <= s.secs + 8; t += 0.5) {
      const html = at(t)
      if (/NaN|undefined|Infinity/.test(html)) { bad(`${s.name}: broken picture at ${t} s`); break }
      // a label must stay inside the picture (its white plate: x and width)
      if (t === Math.round(s.secs) + 1) for (const r of html.matchAll(/<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)" height="[\d.]+" rx="[\d.]+" fill="[^"]+" stroke="#94a3b8" stroke-width="1.5"/g)) if (+r[1] < -1 || +r[1] + +r[3] > 461 || +r[2] < -1 || +r[2] > 240) bad(`${s.name}: a label leaves the picture (${html.slice(r.index! + r[0].length).match(/>([^<>]+)<\/text>/)?.[1]})`)
    }
    if (only.includes(id)) cells.push(`<div>${at(s.secs * 0.45)}</div><div>${at(s.secs + 1)}<p>${i + 1}.${k + 1} ${s.name}</p></div>`)
  }
  if (only.includes(id)) writeFileSync(`node_modules/.cache/film-sheet/${id}.html`, `<meta charset="utf-8"><style>body{font:700 12px sans-serif;margin:4px;width:1310px;display:flex;flex-wrap:wrap;align-content:flex-start;gap:4px}div{width:322px}p{margin:0}svg{display:block;font-family:Nunito,sans-serif}</style>${cells.join('')}`)
  console.log(`${id}: ${film.topics.reduce((n, x) => n + x.scenes.length, 0)} scenes, ${words} words to say (about ${Math.round(words / 110)} minutes without the talk with the class)`)
}
wrong.forEach((w) => console.log(`✗ ${w}`))
console.log(wrong.length ? `${wrong.length} things to repair` : `${ids.length} films, ${scenes} scenes. All fine ✔`)
process.exit(wrong.length ? 1 : 0)
