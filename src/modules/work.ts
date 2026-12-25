// ======================================================================
// What a student has done in a chapter game. Kept on the device, and for a logged-in student also on the server
// (worker/games.ts), so their teacher can see it. No React here: the server uses this file too.
// ======================================================================

// one mistake or hint that cost a star, in words
export type Slip = { kind: 'miss' | 'help'; text: string }

export type ModuleWork = {
  guess?: number // the big question
  guesses: Record<string, number> // topic → option
  goals: Record<string, number[]> // topic → lab goals reached
  rules: Record<string, number[]> // topic → rule lines that are right
  checks: Record<string, (boolean | null)[]> // topic → question: right the first time? (null = not answered yet)
  best?: number // the latest chapter test (every redo replaces the old result)
  weak?: Record<string, number> // the latest chapter test: topic or level → wrong answers
  mission?: number[] // levels of the chapter mission that are done
  top?: number // the latest top speed (or score) in the mission
  stars?: Record<string, number> // mission level → latest stars (1 to 3)
  why?: Record<string, Slip[]> // mission level → the reasons for the latest stars
  seen?: number[] // levels whose pop-up was seen once (then it waits only 5 s)
  at?: number // when it was changed last
}
export const EMPTY_WORK: ModuleWork = { guesses: {}, goals: {}, rules: {}, checks: {} }

export const isGameId = (id: unknown): id is string => typeof id === 'string' && /^c([6-9]|10)-ch([1-9]|[12]\d)$/.test(id)
export const sumStars = (stars: Record<string, number> | undefined) => Object.values(stars ?? {}).reduce((a, b) => a + b, 0)

// ---------- never trust what comes in: only the known fields, with small numbers and short texts ----------

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const num = (v: unknown, min: number, max: number) => (typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : undefined)
const list = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((x): x is number => Number.isInteger(x) && x >= 0 && x < 100))].slice(0, 100) : [])
function map<T>(v: unknown, each: (x: unknown) => T | undefined): Record<string, T> {
  const out: Record<string, T> = {}
  if (!isObject(v)) return out
  for (const [k, x] of Object.entries(v).slice(0, 40)) {
    const good = /^[\w-]{1,40}$/.test(k) && k !== '__proto__' ? each(x) : undefined
    if (good !== undefined) out[k] = good
  }
  return out
}
const slips = (v: unknown): Slip[] | undefined =>
  Array.isArray(v) ? v.slice(0, 30).flatMap((s) => (isObject(s) && typeof s.text === 'string' ? [{ kind: s.kind === 'help' ? ('help' as const) : ('miss' as const), text: s.text.slice(0, 300) }] : [])) : undefined

export function cleanWork(raw: unknown): ModuleWork | null {
  if (!isObject(raw)) return null
  const work: ModuleWork = {
    guess: num(raw.guess, 0, 20),
    guesses: map(raw.guesses, (x) => num(x, 0, 20)),
    goals: map(raw.goals, (x) => (Array.isArray(x) ? list(x) : undefined)),
    rules: map(raw.rules, (x) => (Array.isArray(x) ? list(x) : undefined)),
    checks: map(raw.checks, (x) => (Array.isArray(x) ? x.slice(0, 20).map((c) => (typeof c === 'boolean' ? c : null)) : undefined)),
    best: num(raw.best, 0, 100),
    weak: raw.weak === undefined ? undefined : map(raw.weak, (x) => num(x, 0, 100)),
    mission: raw.mission === undefined ? undefined : list(raw.mission),
    top: num(raw.top, -1e6, 1e6),
    stars: raw.stars === undefined ? undefined : map(raw.stars, (x) => num(x, 1, 3)),
    why: raw.why === undefined ? undefined : map(raw.why, slips),
    seen: raw.seen === undefined ? undefined : list(raw.seen),
    at: num(raw.at, 0, 1e14),
  }
  return JSON.parse(JSON.stringify(work)) as ModuleWork // (leaves out what is undefined)
}

// Two copies of the same student's work (this device and the server): nothing that was finished is lost,
// and for stars, reasons and the test the newer copy counts, because every redo replaces the old result.
export function joinWork(a: ModuleWork, b: ModuleWork): ModuleWork {
  const [old, now] = (a.at ?? 0) > (b.at ?? 0) ? [b, a] : [a, b]
  const all = (x: number[] | undefined, y: number[] | undefined) => (x || y ? [...new Set([...(x ?? []), ...(y ?? [])])].sort((m, n) => m - n) : undefined)
  const each = (x: Record<string, number[]>, y: Record<string, number[]>) => Object.fromEntries([...new Set([...Object.keys(x), ...Object.keys(y)])].map((k) => [k, all(x[k], y[k]) ?? []]))
  return {
    ...old,
    ...now,
    guesses: { ...old.guesses, ...now.guesses },
    goals: each(old.goals, now.goals),
    rules: each(old.rules, now.rules),
    checks: { ...old.checks, ...now.checks },
    ...(old.stars || now.stars ? { stars: { ...old.stars, ...now.stars } } : {}),
    ...(old.why || now.why ? { why: { ...old.why, ...now.why } } : {}),
    ...(old.mission || now.mission ? { mission: all(old.mission, now.mission) } : {}),
    ...(old.seen || now.seen ? { seen: all(old.seen, now.seen) } : {}),
  }
}

// ---------- what a teacher or a school sees: one student in one chapter ----------

export type GameRow = {
  player_id: string
  id: string // the chapter, like c8-ch1
  stars: Record<string, number>
  best: number | null // the chapter test, of 15
  weak: Record<string, number>
  at: number
  why?: Record<string, Slip[]> // only when one chapter or one student is opened
}
