import { chapterItems, BADGES } from './badges'
import { howLevel } from './howText'
import type { HowLevel, HowSum } from './howText'
import { classSteps, isOpen } from './openSteps'
import type { OpenSteps } from './openSteps'
import { CHAPTERS, PATH } from './path'
import { BOOKS } from './schoolBooks'
import { DAY } from './staffText'

// ======================================================================
// 📄 What the one-page report of a student says (StudentReport.tsx draws it). Only facts from the student's own work;
// every "going well" and "needs help" carries its reason. No React here.
// ======================================================================

export type Point = { title: string; why: string }
export type BookRow = { id: string; stars: Record<string, number>; best: number | null }
export type ReportIn = {
  name: string
  joined: number
  lastSeen: number
  done: Map<string, number> // step → when (0 = before the account moved to the cloud)
  how: Map<string, HowSum>
  book: BookRow[] | null // null = this school does not have My school book
  open: OpenSteps
  now: number
}

const WEEKS = 8
const TITLE = new Map(PATH.map((p) => [p.id, p.title]))
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
const names = (ids: string[]) => ids.slice(0, 2).map((id) => `“${TITLE.get(id) ?? id}”`).join(' and ') + (ids.length > 2 ? ` and ${ids.length - 2} more` : '')
const dayStart = (t: number) => new Date(t).setHours(0, 0, 0, 0)
const sum = (stars: Record<string, number>) => Object.values(stars).reduce((a, b) => a + b, 0)
const bookName = (id: string) => {
  const [, grade, no] = /^c(\d+)-ch(\d+)$/.exec(id) ?? []
  const ch = BOOKS.find((b) => b.grade === Number(grade))?.chapters.find((c) => c.no === Number(no))
  return ch ? `Class ${grade}, Chapter ${no}: ${ch.title}` : null
}

export function studentReport({ name, joined, lastSeen, done, how, book, open, now }: ReportIn) {
  const finished = PATH.filter((p) => done.has(p.id))
  const missions = finished.filter((p) => p.kind === 'mission').length
  // the Lessons page of this student: what is open, and what was finished while it was open
  const all = classSteps(null).filter((p) => isOpen(open, p.id) || done.has(p.id))
  const doneOfAll = all.filter((p) => done.has(p.id)).length

  const times = [...done.values()].filter((at) => at > 0)
  const days = new Set(times.map(dayStart)).size
  const undated = done.size - times.length

  // the last 8 weeks, each 7 days long; the last one ends today
  const tomorrow = dayStart(now) + DAY
  const weeks = Array.from({ length: WEEKS }, (_, i) => {
    const from = tomorrow - (WEEKS - i) * 7 * DAY
    return { from, n: times.filter((at) => at >= from && at < from + 7 * DAY).length }
  })
  const thisWeek = weeks[WEEKS - 1].n

  const chapters = CHAPTERS.map((ch, i) => {
    const items = chapterItems(i)
    return { title: ch.title.replace(/^Chapter \d+: /, ''), emoji: ch.emoji, done: items.filter((p) => done.has(p.id)).length, of: items.length }
  }).filter((c) => c.done > 0)
  const badges = BADGES.filter((b) => chapterItems(b.chapter).every((p) => done.has(p.id)))

  // ✍️ who wrote the code of the finished missions
  const written = [...how].filter(([, h]) => h.done)
  const by = (level: HowLevel) => written.filter(([, h]) => howLevel(h) === level).map(([id]) => id)
  const code = { of: written.length, alone: by('alone'), help: by('help'), pasted: by('pasted') }
  const right = written.reduce((n, [, h]) => n + h.right, 0)
  const asked = right + written.reduce((n, [, h]) => n + h.wrong, 0)

  const games = (book ?? []).flatMap((r) => {
    const title = bookName(r.id)
    return title ? [{ title, levels: Object.keys(r.stars).length, stars: sum(r.stars), best: r.best }] : []
  })

  // ---------- going well ----------
  const well: Point[] = []
  if (badges.length) well.push({ title: `Finished ${plural(badges.length, 'whole chapter')}`, why: `Badges: ${badges.slice(-3).map((b) => `${b.emoji} ${b.name}`).join(', ')}` })
  if (code.of >= 3 && code.alone.length / code.of >= 0.6) well.push({ title: 'Writes code alone', why: `${code.alone.length} of ${code.of} code missions without pasting and without the answer.` })
  const lately = weeks.slice(-4).filter((w) => w.n > 0).length
  if (lately >= 3) well.push({ title: 'Works regularly', why: `Finished something in ${lately} of the last 4 weeks.` })
  if (asked >= 5 && right / asked >= 0.8) well.push({ title: 'Understands the code', why: `${right} of ${asked} of Volt's questions answered right.` })
  const strong = games.filter((g) => g.levels === 5 && g.stars >= 12).sort((a, b) => b.stars - a.stars)
  if (strong[0]) well.push({ title: 'Strong in science', why: `${strong[0].title}: ${strong[0].stars} of 15 stars.` })

  // ---------- needs help ----------
  const needs: Point[] = []
  const away = Math.floor((now - lastSeen) / DAY)
  if (away >= 14) needs.push({ title: 'Has not played lately', why: `Last played ${away} days ago.` })
  const stuck = [...how].filter(([id, h]) => !h.done && !done.has(id) && h.secs >= 600).sort((a, b) => b[1].secs - a[1].secs)
  if (stuck[0]) needs.push({ title: 'Stuck on a mission', why: `“${TITLE.get(stuck[0][0]) ?? stuck[0][0]}”: ${Math.round(stuck[0][1].secs / 60)} minutes of work, not finished yet.` })
  if (code.pasted.length) needs.push({ title: 'Pasted code', why: `In ${names(code.pasted)}. Ask ${name} to explain it.` })
  const answers = written.filter(([, h]) => h.answer).map(([id]) => id)
  if (answers.length >= 2) needs.push({ title: 'Looked at the whole answer', why: `In ${names(answers)}. Try these once more together.` })
  if (asked >= 5 && right / asked < 0.5) needs.push({ title: 'Not sure about the code', why: `${right} of ${asked} of Volt's questions answered right.` })
  const weak = games.filter((g) => (g.levels === 5 && g.stars <= 7) || (g.best !== null && g.best < 10)).sort((a, b) => a.stars - b.stars)
  if (weak[0]) needs.push({ title: 'Science chapter to repeat', why: `${weak[0].title}: ${weak[0].stars} of 15 stars${weak[0].best === null ? '' : `, test ${weak[0].best} of 15`}.` })

  // ---------- the next step: the first open one after the one finished last ----------
  const latest = [...done].filter(([id]) => all.some((p) => p.id === id)).sort((a, b) => b[1] - a[1])[0]?.[0]
  const from = all.findIndex((p) => p.id === latest)
  const next = all.slice(from + 1).find((p) => !done.has(p.id)) ?? all.find((p) => !done.has(p.id)) ?? null

  const percent = all.length ? Math.round((doneOfAll / all.length) * 100) : 0
  const summary = !done.size
    ? `${name} has not finished a mission yet.`
    : `${name} has finished ${plural(missions, 'mission')} and ${plural(finished.length - missions, 'lesson')}. ${thisWeek ? `${thisWeek} of them in the last 7 days.` : 'Nothing new in the last 7 days.'}`
  return {
    summary, percent, doneOfAll, ofAll: all.length, missions, lessons: finished.length - missions, badges, days, undated, weeks, chapters, code,
    book: book && { chapters: games.length, stars: games.reduce((n, g) => n + g.stars, 0), of: games.length * 15 },
    well: well.slice(0, 4), needs: needs.slice(0, 4), next: next && { title: next.title, kind: next.kind }, joined,
  }
}
export type Report = ReturnType<typeof studentReport>
