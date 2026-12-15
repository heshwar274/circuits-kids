import { CONST_WORDS, FLOW_WORDS, FUNC_WORDS, TYPE_WORDS } from './words'

// ---------- colouring the code ----------

const COLORS = {
  comment: 'text-slate-500 italic',
  string: 'text-amber-300',
  number: 'text-fuchsia-300',
  type: 'text-sky-400 font-bold',
  flow: 'text-pink-400 font-bold',
  const: 'text-orange-300 font-bold',
  func: 'text-emerald-300',
  include: 'text-violet-300',
  plain: 'text-slate-100',
  punct: 'text-slate-400',
}

// split one line into coloured pieces (inComment: inside a /* … */ that started on an earlier line)
function colourLine(line: string, inComment: boolean): { parts: { text: string; cls: string }[]; inComment: boolean } {
  const parts: { text: string; cls: string }[] = []
  let i = 0
  const push = (text: string, cls: string) => text && parts.push({ text, cls })
  if (inComment) {
    const end = line.indexOf('*/')
    if (end < 0) return { parts: [{ text: line, cls: COLORS.comment }], inComment: true }
    push(line.slice(0, end + 2), COLORS.comment)
    i = end + 2
  }
  if (/^\s*#/.test(line)) return { parts: [{ text: line, cls: COLORS.include }], inComment: false }
  while (i < line.length) {
    const rest = line.slice(i)
    let m: RegExpMatchArray | null
    if (rest.startsWith('//')) {
      push(rest, COLORS.comment)
      break
    }
    if (rest.startsWith('/*')) {
      const end = rest.indexOf('*/', 2)
      if (end < 0) {
        push(rest, COLORS.comment)
        return { parts, inComment: true }
      }
      push(rest.slice(0, end + 2), COLORS.comment)
      i += end + 2
      continue
    }
    if ((m = rest.match(/^"(?:[^"\\]|\\.)*"?/)) || (m = rest.match(/^'(?:[^'\\]|\\.)*'?/))) {
      push(m[0], COLORS.string)
      i += m[0].length
      continue
    }
    if ((m = rest.match(/^\d+(\.\d+)?/))) {
      push(m[0], COLORS.number)
      i += m[0].length
      continue
    }
    if ((m = rest.match(/^[A-Za-z_]\w*/))) {
      const w = m[0]
      push(w, TYPE_WORDS.has(w) ? COLORS.type : FLOW_WORDS.has(w) ? COLORS.flow : CONST_WORDS.has(w) ? COLORS.const : FUNC_WORDS.has(w) ? COLORS.func : COLORS.plain)
      i += w.length
      continue
    }
    if ((m = rest.match(/^\s+/))) {
      push(m[0], '')
      i += m[0].length
      continue
    }
    push(rest[0], COLORS.punct)
    i++
  }
  return { parts, inComment: false }
}

export function colourCode(code: string) {
  let inComment = false
  return code.split('\n').map((line) => {
    const res = colourLine(line, inComment)
    inComment = res.inComment
    return res.parts
  })
}
