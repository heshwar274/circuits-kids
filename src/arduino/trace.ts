// ======================================================================
// 👻 Trace typing: the next line of the mission shows as faint "ghost" letters,
// and the kid types over them. Spaces don't matter; letters, capitals and symbols do.
// ======================================================================

const squash = (s: string) => s.replace(/\/\/.*$/, '').replace(/\s+/g, '')
const CLOSERS = new Set([')', '}', ']', '"'])

export type TraceMatch = {
  matched: number // how much of the target (index into it) is typed correctly
  done: boolean // the whole target is typed
  wrong: { got: string; want: string } | null // the first letter that doesn't fit
}

// compare what is typed on a line with the target line, skipping spaces in both
export function matchTrace(typed: string, target: string): TraceMatch {
  let i = 0 // in typed
  let j = 0 // in target
  const t = typed.replace(/\/\/.*$/, '')
  while (i < t.length && j < target.length) {
    if (/\s/.test(t[i])) {
      i++
      continue
    }
    if (/\s/.test(target[j])) {
      j++
      continue
    }
    if (t[i] !== target[j]) return { matched: j, done: false, wrong: { got: t[i], want: target[j] } }
    i++
    j++
  }
  while (j < target.length && /\s/.test(target[j])) j++
  // extra letters after a finished target: fine if they are closing brackets the editor added
  const extra = t.slice(i).replace(/\s/g, '')
  if (j >= target.length && extra && ![...extra].every((c) => CLOSERS.has(c))) return { matched: j, done: false, wrong: { got: extra[0], want: '(nothing more)' } }
  return { matched: j, done: j >= target.length, wrong: null }
}

// a line with spaces, comments and the closing } the editor adds taken away (so "void setup() {}" = "void setup() {")
const norm = (s: string) => {
  const q = squash(s)
  const t = q.replace(/\}+$/, '')
  return t || q
}

// the first target line not typed yet. "before" = lines typed in earlier steps, so a line that
// comes twice (like delay(1000); in a blink) must be in the code twice.
export function nextTarget(code: string, lines: string[], before: string[] = []): { line: string; index: number } | null {
  const have = new Map<string, number>()
  code.split('\n').forEach((l) => {
    const k = norm(l)
    if (k) have.set(k, (have.get(k) ?? 0) + 1)
  })
  const need = new Map<string, number>()
  before.forEach((l) => need.set(norm(l), (need.get(norm(l)) ?? 0) + 1))
  for (let k = 0; k < lines.length; k++) {
    const want = norm(lines[k])
    need.set(want, (need.get(want) ?? 0) + 1)
    if ((have.get(want) ?? 0) < need.get(want)!) return { line: lines[k], index: k }
  }
  return null
}

// a kind tip about the wrong letter
export function wrongTip({ got, want }: { got: string; want: string }): string {
  if (want === '(nothing more)') return `This line is finished! Take away “${got}” and what comes after it.`
  if (got.toLowerCase() === want.toLowerCase() && got !== want)
    return want === want.toUpperCase() ? `Look: a BIG ${want.toUpperCase()} here (hold ⇧ Shift).` : `Look: a small ${want.toLowerCase()} here.`
  const names: Record<string, string> = { ';': 'a semicolon ;', '(': 'an open bracket (', ')': 'a close bracket )', '{': 'a curly bracket {', '}': 'a curly bracket }', '"': 'quotes "', ',': 'a comma ,', '=': 'an equals sign =', '<': 'a smaller-than sign <', '>': 'a bigger-than sign >', '+': 'a plus +', '.': 'a dot .' }
  return `Oops! Here comes ${names[want] ?? `“${want}”`}, not “${got}”.`
}

// "start" mode: only the first word is shown as a ghost (e.g. "digitalWrite(")
export function ghostStart(target: string): number {
  const m = target.match(/^\s*[#A-Za-z_][\w.]*\s*\(?/)
  return m ? m[0].length : Math.min(3, target.length)
}
