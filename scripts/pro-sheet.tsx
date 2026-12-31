// 🚀 Checks "Beyond the book, like a pro" (src/teach/pro) and writes picture sheets.
// npm run test:pro            words, pictures, labels of all chapters
// npm run test:pro -- c6-ch1  also writes node_modules/.cache/pro-sheet/c6-ch1.html
// npm run test:pro -- facts   compares the facts with their Wikipedia articles (internet)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { modulesOf } from '../src/modules'
import { bookInfo } from '../src/modules/subjects'
import { proOf } from '../src/teach/pro'
import { CAREERS } from '../src/teach/pro/careers'

const args = process.argv.slice(2)
const facts = args.includes('facts')
const only = args.filter((x) => x !== 'facts')
const DIR = 'node_modules/.cache/pro-sheet'
const WIKI = 'node_modules/.cache/pro-wiki' // not inside DIR: every build empties it
mkdirSync(DIR, { recursive: true })
mkdirSync(WIKI, { recursive: true })
const wrong: string[] = []
const all = [6, 7, 8, 9, 10].flatMap((g) => modulesOf(g).map((m) => m.id))
const missing = all.filter((id) => !proOf(id))
const names = new Map<string, string>()
const jobs = new Map<string, number>()
const wikis: { id: string; wiki: string; proof: string[] }[] = []
let n = 0
type Rect = { x: number; y: number; w: number; h: number; s: string }
// Windows 10 on school computers cannot show emoji from 2020 on
const NEW = /[\u{1F90C}\u{1F972}\u{1F977}\u{1F978}\u{1F9A3}\u{1F9A4}\u{1F9AB}-\u{1F9AD}\u{1F9CB}\u{1F9CC}\u{1F6D6}\u{1F6D7}\u{1F6DC}-\u{1F6DF}\u{1F6FB}\u{1F6FC}\u{1FA74}-\u{1FA77}\u{1FA7B}\u{1FA7C}\u{1FA83}-\u{1FA89}\u{1FA96}-\u{1FAFF}]/gu
const labels = (html: string): Rect[] => [...html.matchAll(/<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="[\d.]+" fill="[^"]+" stroke="#94a3b8" stroke-width="1.5"[^>]*>(?:<\/rect>)?<text[^>]*>([^<]*)/g)].map((r) => ({ x: +r[1], y: +r[2], w: +r[3], h: +r[4], s: r[5] }))
for (const id of all.filter((x) => proOf(x) && (!only.length || only.includes(x)))) {
  const pro = (await proOf(id)()).default
  const topics = bookInfo(id)!.topics
  const bad = (what: string) => wrong.push(`${id}: ${what}`)
  if (pro.length !== 5) bad(`${pro.length} technologies`)
  const cells: string[] = []
  pro.forEach((x, i) => {
    n++
    const say = (what: string) => bad(`${i + 1} ${x.name}: ${what}`)
    if (names.has(x.name)) say(`also in ${names.get(x.name)}`)
    names.set(x.name, id)
    jobs.set(x.job, (jobs.get(x.job) ?? 0) + 1)
    wikis.push({ id: `${id} ${i + 1}`, wiki: x.wiki, proof: x.proof })
    if (x.how.length !== 4 || x.uses.length !== 4 || !x.think.includes('?') || x.proof.length < 2) say('4 steps, 4 uses, a question, 2 proofs')
    x.how.forEach(([a, b]) => { if (a.length > 40) say(`title too long: ${a}`); if (b.split(/\s+/).length > 42) say(`too much to say: ${a}`) })
    if (x.num[0].length > 16 || x.hard.split(/\s+/).length > 45) say('number or problem too long')
    const at = (t: number, k: number[]) => renderToStaticMarkup(<svg viewBox="0 0 460 250" width={322}>{x.draw(t, k)}</svg>)
    for (const [t, k] of [[0, [0, 0, 0, 0]], [0.4, [0.5, 0, 0, 0]], [3, [1, 0, 0, 0]], [5, [1, 0.4, 0, 0]], [7, [1, 1, 0.6, 0]], [9, [1, 1, 1, 0.3]], [11.3, [1, 1, 1, 1]], [40, [1, 1, 1, 1]], [300, [1, 1, 1, 1]]] as [number, number[]][]) if (/NaN|undefined|Infinity/.test(at(t, k))) { say(`broken picture at ${t}`); break }
    const late = `${x.e}${x.uses.join('')}${at(12, [1, 1, 1, 1])}`.match(NEW)
    if (late) say(`too new for Windows 10: ${[...new Set(late)].join(' ')}`)
    const plates = labels(at(12, [1, 1, 1, 1]))
    plates.forEach((a, j) => {
      if (a.x < -1 || a.x + a.w > 461 || a.y < -1 || a.y + a.h > 251) say(`a label leaves the picture: ${a.s}`)
      plates.slice(j + 1).forEach((b) => { const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x); const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); if (w > 3 && h > 3) say(`labels on each other: “${a.s}” and “${b.s}”`) })
    })
    if (only.includes(id)) cells.push(`<div>${at(14.3, [1, 1, 1, 1])}<p>${id} ${i + 1} ${x.name} · ${topics[i]}</p></div>`)
  })
  if (only.includes(id)) writeFileSync(`${DIR}/${id}.html`, `<meta charset="utf-8"><style>body{font:700 11px sans-serif;margin:4px;width:1640px;display:flex;flex-wrap:wrap;align-content:flex-start;gap:4px}div{width:322px}p{margin:0}svg{display:block;font-family:Nunito,sans-serif}</style>${cells.join('')}`)
}
if (facts) {
  const plain = (s: string) => s.toLowerCase().replace(/[  ]/g, ' ').replace(/[–−]/g, '-')
  const todo = [...new Set(wikis.map((x) => x.wiki))].filter((w) => !existsSync(`${WIKI}/${w.replace(/\W/g, '_')}.txt`))
  for (let i = 0; i < todo.length; i++) { // one by one: Wikipedia does not like many questions at once
    await Promise.all(todo.slice(i, i + 1).map(async (w) => {
      for (let tries = 0; tries < 5; tries++) {
        const res = await fetch(`https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&redirects=1&format=json&titles=${encodeURIComponent(w)}`, { headers: { 'User-Agent': 'fact-check-script/1.0' } })
        if (res.ok) { const p = Object.values((await res.json()).query.pages)[0] as { extract?: string }; writeFileSync(`${WIKI}/${w.replace(/\W/g, '_')}.txt`, p.extract ?? ''); return }
        await new Promise((r) => setTimeout(r, 1000 * (Number(res.headers.get('retry-after')) || 5) + 1000 * tries))
      }
      wrong.push(`no answer for ${w}`)
    }))
    await new Promise((r) => setTimeout(r, 700))
  }
  for (const x of wikis) {
    const f = `${WIKI}/${x.wiki.replace(/\W/g, '_')}.txt`
    const text = existsSync(f) ? plain(readFileSync(f, 'utf8')) : ''
    if (text.length < 1500) { wrong.push(`${x.id}: no good article “${x.wiki}” (${text.length})`); continue }
    const no = x.proof.filter((p) => !text.includes(plain(p)))
    if (no.length) wrong.push(`${x.id} “${x.wiki}” does not say: ${no.join(' | ')}`)
  }
}
wrong.forEach((w) => console.log(`✗ ${w}`))
if (!only.length) console.log(`missing chapters: ${missing.length}${missing.length ? ` (${missing.join(' ')})` : ''} · jobs never used: ${Object.keys(CAREERS).filter((j) => !jobs.has(j)).join(' ') || 'none'}`)
console.log(wrong.length ? `${wrong.length} things to repair` : `${n} technologies. All fine ✔`)
process.exit(wrong.length ? 1 : 0)
