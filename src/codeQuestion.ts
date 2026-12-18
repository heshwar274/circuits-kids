import { explainLine } from './arduino/explain'
import type { HelpLine } from './codeHelp'

// ======================================================================
// 🤔 One easy question after Volt helped a lot: about a line of code, or about the order of the blocks.
// ======================================================================

export type Question = { ask: string; about: string; right: string; options: string[]; why: string }

const shuffle = <T,>(list: T[]): T[] => {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

// three answers: the right one and two that are not
const pickFrom = (right: string, others: string[], stock: string[]) => shuffle([right, ...[...shuffle(others), ...shuffle(stock)].slice(0, 2)])

// words that could be true for more than one line: never an answer to pick
const VAGUE = /^(🔁 Repeat,|🔁 Keep|📚|🤔 Is this true)/
const OTHER_LINES = ['⏳ Wait 7 seconds.', '🔇 Stop the sound.', '👂 Pin 12 listens.', '🔁 Do this 50 times (n counts 0, 1, 2…).']
const OTHER_BLOCKS = ['⏱️ wait 60 seconds', '🔇 stop the sound', '🎵 play a song']

const meaning = (line: string) => {
  const words = explainLine(line)
  return words && !VAGUE.test(words) ? words : null
}

// "What does this line do?" (null = we have no simple words for this line)
export function lineQuestion(line: string, program: string): Question | null {
  const right = meaning(line)
  if (!right) return null
  const others = [...new Set(program.split('\n').map(meaning))].filter((x): x is string => !!x && x !== right)
  return { ask: 'What does this line do?', about: line.replace(/\/\/.*$/, '').trim(), right, options: pickFrom(right, others, OTHER_LINES.filter((x) => x !== right && !others.includes(x))), why: right }
}

// after the whole answer: a question about one of its important lines
export function codeQuestion(program: string): Question | null {
  const lines = [...new Set(program.split('\n').map((l) => l.trim()))].filter((l) => meaning(l))
  const main = lines.filter((l) => !/^(void|pinMode|Serial\.begin|#|\})/.test(l))
  const pick = shuffle(main.length ? main : lines)[0]
  return pick ? lineQuestion(pick, program) : null
}

// "What happens when this is true?" (programs that are mostly one big "if")
function ifQuestion(lines: HelpLine[]): Question | null {
  const blocks = [...new Set(lines.filter((l) => l.kind === 'block').map((l) => l.text))]
  const found = lines.flatMap((l, i) => {
    if (l.kind !== 'branch' || !l.text.startsWith('🤔 if') || lines[i + 1]?.kind !== 'block') return []
    const end = lines.findIndex((x, k) => k > i && x.depth <= l.depth)
    const inside = lines.slice(i + 1, end < 0 ? undefined : end).map((x) => x.text)
    return [{ about: l.text, right: inside[0], others: blocks.filter((x) => !inside.includes(x)) }]
  })
  const q = shuffle(found)[0]
  if (!q) return null
  const options = pickFrom(q.right, q.others, OTHER_BLOCKS.filter((x) => !blocks.includes(x)))
  return { ask: 'What happens when this is true?', about: q.about, right: q.right, options, why: `${q.about} ${q.right}.` }
}

// "What comes next?" for blocks
export function blockQuestion(lines: HelpLine[]): Question | null {
  const blocks = lines.filter((l) => l.kind === 'block').map((l) => l.text)
  const once = (t: string) => blocks.filter((x) => x === t).length === 1
  const pairs = lines.flatMap((l, i) => {
    const next = lines[i + 1]
    return next && l.kind === 'block' && next.kind === 'block' && l.depth === next.depth && once(l.text) && l.text !== next.text ? [[l.text, next.text]] : []
  })
  const pair = shuffle(pairs)[0]
  if (!pair) return ifQuestion(lines)
  const [first, right] = pair
  const others = [...new Set(blocks)].filter((x) => x !== right && x !== first)
  const options = pickFrom(right, others, OTHER_BLOCKS.filter((x) => !blocks.includes(x)))
  return { ask: 'Which block comes just after this one?', about: first, right, options, why: `First “${first}”, then “${right}”.` }
}
