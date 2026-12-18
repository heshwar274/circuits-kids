// ======================================================================
// ✍️ How a student wrote the code of a mission: every edit, and who made it.
// Pure text work, used by the game (recording), the server (checking) and the teacher's page (replay).
// ======================================================================

// k = the student typed it · v = Volt typed it · p = pasted · b = made from the student's own blocks · s = there at the start
export type Who = 'k' | 'v' | 'p' | 'b' | 's'
// [seconds since the start, place, letters taken away, letters put in, who]
export type Edit = [number, number, number, string, Who]
// hint = a hint was opened (text: 2 or 3; 3 = the whole answer) · typed = Volt typed this line
// right / wrong = an answer to Volt's question (text: what was asked) · done = mission complete
export type HowEvent = [number, 'hint' | 'typed' | 'right' | 'wrong' | 'done', string]

export type How = {
  v: 1
  at: number // when the student began
  lang: 'blocks' | 'code'
  ghost: boolean // the mission shows faint letters to type over
  secs: number // time spent on it (long breaks are not counted)
  base: string // the code before the first edit kept here
  baseWho: string // who wrote `base`, like "s40k12"
  edits: Edit[]
  events: HowEvent[]
  done: boolean
}

export type HowSum = {
  at: number
  lang: 'blocks' | 'code'
  ghost: boolean
  secs: number
  done: boolean
  letters: Record<Who, number> // letters in the last code (spaces not counted)
  answer: boolean // looked at the whole answer
  hint: boolean // opened hint 2
  typed: number // lines Volt typed
  right: number
  wrong: number
}

export const MAX_HOW = 20_000 // the longest record kept (letters)
export const TYPE_FOR_ME = 2 // how often Volt types a line in one mission

export const newHow = (base: string, lang: How['lang'], ghost: boolean, at: number): How => ({
  v: 1, at, lang, ghost, secs: 0, base, baseWho: base ? `s${base.length}` : '', edits: [], events: [], done: false,
})

// ---------- who wrote which letter ----------

export const packWho = (w: string) => w.replace(/(.)\1*/g, (run) => run[0] + run.length)
export const unpackWho = (p: string) => p.replace(/([kvpbs])(\d+)/g, (_, w: string, n: string) => w.repeat(Math.min(60_000, Number(n))))

export type Page = { text: string; who: string } // who: one letter for every letter of the text

export const firstPage = (h: How): Page => ({ text: h.base, who: unpackWho(h.baseWho).slice(0, h.base.length).padEnd(h.base.length, 's') })
export const applyEdit = (p: Page, [, pos, del, ins, who]: Edit): Page => ({
  text: p.text.slice(0, pos) + ins + p.text.slice(pos + del),
  who: p.who.slice(0, pos) + who.repeat(ins.length) + p.who.slice(pos + del),
})
export const lastPage = (h: How) => h.edits.reduce(applyEdit, firstPage(h))

// the smallest change from one text to the next
export function change(from: string, to: string): { pos: number; del: number; ins: string } | null {
  if (from === to) return null
  let a = 0
  const max = Math.min(from.length, to.length)
  while (a < max && from[a] === to[a]) a++
  let b = 0
  while (b < max - a && from[from.length - 1 - b] === to[to.length - 1 - b]) b++
  return { pos: a, del: from.length - a - b, ins: to.slice(a, to.length - b) }
}

// add one change. Letters typed one after the other become one edit, so the record stays small.
export function addEdit(h: How, c: { pos: number; del: number; ins: string }, who: Who, quick: boolean): How {
  const last = h.edits.at(-1)
  if (last && quick && last[4] === who && who === 'k') {
    const end = last[1] + last[3].length
    let ins: string | null = null
    if (!c.del && c.pos === end && last[3].length < 24) ins = last[3] + c.ins
    else if (!c.ins && c.pos >= last[1] && c.pos + c.del === end) ins = last[3].slice(0, c.pos - last[1])
    if (ins !== null) {
      const rest = h.edits.slice(0, -1)
      return { ...h, edits: ins || last[2] ? [...rest, [last[0], last[1], last[2], ins, who]] : rest }
    }
  }
  return { ...h, edits: [...h.edits, [h.secs, c.pos, c.del, c.ins, who]] }
}

// too long to keep? the oldest edits become part of the start (who wrote them is kept)
export function shrink(h: How): How {
  while (h.edits.length && JSON.stringify(h).length > MAX_HOW) {
    const n = Math.ceil(h.edits.length / 3)
    const p = h.edits.slice(0, n).reduce(applyEdit, firstPage(h))
    h = { ...h, base: p.text, baseWho: packWho(p.who), edits: h.edits.slice(n) }
  }
  return h
}

// the student began on another visit or device and goes on here
export function joinHow(old: How, now: How): How {
  const late = <T extends [number, ...unknown[]]>(list: T[]) => list.map((x) => [x[0] + old.secs, ...x.slice(1)] as T)
  const bridge = change(lastPage(old).text, now.base) // (nothing, when the code is as they left it)
  return shrink({
    ...old,
    lang: now.lang,
    ghost: old.ghost || now.ghost,
    secs: old.secs + now.secs,
    done: old.done || now.done,
    edits: [...old.edits, ...(bridge ? [[old.secs, bridge.pos, bridge.del, bridge.ins, 's'] as Edit] : []), ...late(now.edits)],
    events: [...old.events, ...late(now.events)].slice(-60),
  })
}

export const voltLines = (h: How) => h.events.filter((e) => e[1] === 'typed').length

// ---------- the short story for the teacher's list ----------

export function sumHow(h: How): HowSum {
  const p = lastPage(h)
  const letters: HowSum['letters'] = { k: 0, v: 0, p: 0, b: 0, s: 0 }
  for (let i = 0; i < p.text.length; i++) if (/\S/.test(p.text[i])) letters[p.who[i] as Who]++
  const n = (kind: HowEvent[1]) => h.events.filter((e) => e[1] === kind).length
  return {
    at: h.at, lang: h.lang, ghost: h.ghost, secs: h.secs, done: h.done, letters,
    answer: h.events.some((e) => e[1] === 'hint' && e[2] === '3'),
    hint: h.events.some((e) => e[1] === 'hint' && e[2] === '2'),
    typed: n('typed'), right: n('right'), wrong: n('wrong'),
  }
}

export type HowLevel = 'alone' | 'help' | 'pasted'
export const howLevel = (s: HowSum): HowLevel => (s.letters.p >= 20 ? 'pasted' : s.answer || s.typed > 0 ? 'help' : 'alone')
export const LEVELS: Record<HowLevel, { icon: string; label: string; look: string }> = {
  alone: { icon: '🌟', label: 'Did it alone', look: 'bg-emerald-100 text-emerald-900' },
  help: { icon: '💡', label: "Used Volt's help", look: 'bg-amber-100 text-amber-900' },
  pasted: { icon: '📋', label: 'Pasted code', look: 'bg-rose-100 text-rose-900' },
}

// ---------- checking what arrives at the server ----------

export function cleanHow(raw: unknown): How | null {
  const h = raw as How
  const n = (v: unknown, max = 1e9): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max
  if (!h || typeof h !== 'object' || h.v !== 1 || typeof h.base !== 'string' || typeof h.baseWho !== 'string' || !/^([kvpbs]\d{1,5})*$/.test(h.baseWho)) return null
  if (!Array.isArray(h.edits) || !Array.isArray(h.events) || !n(h.secs) || !n(h.at, 1e14)) return null
  const edits = h.edits.every((e) => Array.isArray(e) && e.length === 5 && n(e[0]) && n(e[1]) && n(e[2]) && typeof e[3] === 'string' && typeof e[4] === 'string' && /^[kvpbs]$/.test(e[4]))
  const events = h.events.length <= 60 && h.events.every((e) => Array.isArray(e) && e.length === 3 && n(e[0]) && ['hint', 'typed', 'right', 'wrong', 'done'].includes(e[1]) && typeof e[2] === 'string')
  if (!edits || !events) return null
  const out: How = { v: 1, at: h.at, lang: h.lang === 'blocks' ? 'blocks' : 'code', ghost: !!h.ghost, secs: h.secs, base: h.base, baseWho: h.baseWho, edits: h.edits, events: h.events, done: !!h.done }
  return JSON.stringify(out).length <= MAX_HOW + 200 ? out : null
}
