// 🎬 Checks the "Where is this used?" films (src/uses) and writes picture sheets: node_modules/.cache/use-sheet/<mission>.html
// Run: npm run test:uses
import { mkdirSync, writeFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { PATH } from '../src/path'
import { USE_FILM_IDS, filmFor } from '../src/uses'

const DIR = 'node_modules/.cache/use-sheet'
mkdirSync(DIR, { recursive: true })
const wrong: string[] = []
const NEW = /[\u{1F972}\u{1F977}\u{1F978}\u{1F9CA}-\u{1F9CF}\u{1F6D6}\u{1F6D7}\u{1F6DC}-\u{1F6DF}\u{1F6FB}\u{1F6FC}\u{1FA70}-\u{1FAFF}]/u
for (const id of USE_FILM_IDS) {
  const film = (await filmFor(id)!()).default
  const bad = (what: string) => wrong.push(`${id}: ${what}`)
  if (!PATH.some((p) => p.kind === 'mission' && p.id === id)) bad('no such mission')
  if (!film.scenes.some((s) => /car/i.test(s.name)) || !film.scenes.some((s) => /space/i.test(s.name))) bad('a car and space belong into every film')
  if (new Set(film.scenes.map((s) => s.name)).size !== film.scenes.length) bad('two scenes have the same name')
  const cells: string[] = []
  for (const s of film.scenes) {
    if (s.say.split(/\s+/).length > 50) bad(`${s.name}: too many words`)
    const at = (t: number) => renderToStaticMarkup(<svg viewBox="0 0 460 250" width={322}>{s.draw(t)}</svg>)
    for (let t = 0; t <= s.secs + 4; t += 0.25) {
      const html = at(t)
      if (/NaN|undefined|Infinity/.test(html)) { bad(`${s.name}: broken picture at ${t} s`); break }
      if (NEW.test(html)) { bad(`${s.name}: an emoji that old computers do not know`); break }
    }
    // labels may not cover each other at the end
    const tags = [...at(s.secs).matchAll(/<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="[\d.]+" fill="[^"]+" stroke="#94a3b8" stroke-width="1.5"[^>]*>(?:<\/rest>)?/g)].map((r) => r.slice(1, 5).map(Number))
    tags.forEach((a, i) => tags.slice(i + 1).forEach((b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3] && bad(`${s.name}: two labels cover each other`)))
    tags.forEach((a) => (a[0] < 0 || a[0] + a[2] > 460 || a[1] < 0 || a[1] + a[3] > 250) && bad(`${s.name}: a label leaves the picture`))
    cells.push(...[0.3, 0.65, 1].map((k) => `<div>${at(s.secs * k)}<p>${s.name}</p></div>`))
  }
  writeFileSync(`${DIR}/${id}.html`, `<meta charset="utf-8"><style>body{font:700 12px sans-serif;margin:4px;width:984px;display:flex;flex-wrap:wrap;gap:4px}div{width:322px}p{margin:0}svg{display:block;font-family:Nunito,sans-serif}</style>${cells.join('')}`)
  console.log(`${id}: ${film.scenes.length} scenes, ${film.scenes.reduce((n, s) => n + s.say.split(/\s+/).length, 0)} words`)
}
wrong.forEach((w) => console.log(`✗ ${w}`))
console.log(wrong.length ? `${wrong.length} things to repair` : 'All fine ✔')
process.exit(wrong.length ? 1 : 0)
