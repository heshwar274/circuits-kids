// 🗣️ Collects every sentence the app can say → voice/lines.json, the most used first. `npm run voice` runs it,
// then voice/record.mjs records what is missing.
// Lessons and teacher sessions are data, so they are simply read. The games build their lines inside components,
// so their source is searched: a text counts when it stands where a spoken line stands (todo, hint, rule, …).
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import ts from 'typescript'
import { CODE as CODE_COLORS } from '../src/components/sceneGeometry'
import { MAIN_STEPS, PATH } from '../src/path'
import type { LessonData } from '../src/missions'
import type { Game } from '../src/modules/GameMission'
import { modulesOf } from '../src/modules'
import { whyLine } from '../src/modules/score'
import type { Slip } from '../src/modules/score'
import { SESSIONS, pagesOf } from '../src/teach'
import { LESSON_LINES, recordingName, speakable, splitSentences, spokenRule, spokenStars, spokenSum } from '../src/voiceLines'

const lines = new Map<string, string>() // the recording's name → the words
const report: string[] = []
const add = (text: string | undefined) => {
  for (const s of splitSentences(text ?? '')) if (/[a-z0-9]/i.test(speakable(s))) lines.set(recordingName(s), speakable(s))
}
let before = 0
const part = (name: string) => {
  report.push(`${name}: ${lines.size - before}`)
  before = lines.size
}

// ---------- 1. the source of the games and the lesson pictures ----------

const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(`${dir}/${f.name}`) : /\.tsx?$/.test(f.name) ? [`${dir}/${f.name}`] : []))
const sources = new Map(files('src').map((p) => [p, ts.createSourceFile(p, readFileSync(p, 'utf8'), ts.ScriptTarget.Latest, true, p.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)]))
const unknown: string[] = []

const MANY = 150
const union = (a: (string[] | null)[]) => (a.some(Boolean) ? [...new Set(a.flatMap((x) => x ?? []))] : null)
const nameOf = (n: ts.PropertyName | ts.BindingName) => (ts.isIdentifier(n) || ts.isStringLiteral(n) ? n.text : '')

// everything a name can hold in this file: const x = …, and { x: … }
function valuesOf(file: ts.SourceFile, name: string, kind: 'const' | 'prop'): ts.Expression[] {
  const out: ts.Expression[] = []
  const walk = (n: ts.Node) => {
    if (kind === 'const' && ts.isVariableDeclaration(n) && nameOf(n.name as ts.BindingName) === name && n.initializer) out.push(n.initializer)
    if (kind === 'prop' && ts.isPropertyAssignment(n) && nameOf(n.name) === name) out.push(n.initializer)
    ts.forEachChild(n, walk)
  }
  walk(file)
  return out
}

// all texts an expression can become; null = not known
function texts(e: ts.Expression, depth = 0): string[] | null {
  if (depth > 6) return null
  const go = (x: ts.Expression) => texts(x, depth + 1)
  const file = e.getSourceFile()
  if (ts.isStringLiteralLike(e) || ts.isNumericLiteral(e)) return [e.text]
  if (ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isNonNullExpression(e) || ts.isSatisfiesExpression(e)) return go(e.expression)
  if (ts.isConditionalExpression(e)) return union([go(e.whenTrue), go(e.whenFalse)])
  if (ts.isTemplateExpression(e)) {
    let all: string[] | null = [e.head.text]
    for (const span of e.templateSpans) {
      const inner = go(span.expression)
      if (!inner || !all || inner.length * all.length > MANY) return null
      all = all.flatMap((a) => inner.map((b) => a + b + span.literal.text))
    }
    return all
  }
  if (ts.isBinaryExpression(e)) {
    const op = e.operatorToken.kind
    if (op === ts.SyntaxKind.BarBarToken || op === ts.SyntaxKind.QuestionQuestionToken) return union([go(e.left), go(e.right)])
    if (op === ts.SyntaxKind.AmpersandAmpersandToken) return go(e.right)
    // "bed ${n + 1}": a counter
    if (op === ts.SyntaxKind.PlusToken && ts.isNumericLiteral(e.right) && !ts.isStringLiteralLike(e.left)) return Array.from({ length: 10 }, (_, i) => String(i + 1))
    if (op === ts.SyntaxKind.PlusToken) {
      const [a, b] = [go(e.left), go(e.right)]
      return a && b && a.length * b.length <= MANY ? a.flatMap((x) => b.map((y) => x + y)) : null
    }
    return null
  }
  if (ts.isIdentifier(e)) return union(valuesOf(file, e.text, 'const').map(go))
  if (ts.isPropertyAccessExpression(e)) {
    if (e.name.text === 'length') {
      const list = ts.isIdentifier(e.expression) ? valuesOf(file, e.expression.text, 'const').find(ts.isArrayLiteralExpression) : undefined
      return list ? [String(list.elements.length)] : null
    }
    return union(valuesOf(file, e.name.text, 'prop').map(go))
  }
  if (ts.isElementAccessExpression(e)) {
    const from = ts.isIdentifier(e.expression) ? valuesOf(file, e.expression.text, 'const') : [e.expression]
    return union(from.map((x) => {
      const y = ts.isAsExpression(x) || ts.isParenthesizedExpression(x) ? x.expression : x
      if (ts.isArrayLiteralExpression(y)) return union(y.elements.map(go))
      if (ts.isObjectLiteralExpression(y)) return union(y.properties.map((p) => (ts.isPropertyAssignment(p) ? go(p.initializer) : null)))
      return null
    }))
  }
  if (ts.isCallExpression(e) && ts.isPropertyAccessExpression(e.expression) && e.expression.name.text === 'toLowerCase') return go(e.expression.expression)?.map((s) => s.toLowerCase()) ?? null
  return null
}

type Kind = 'say' | 'rule' | 'watch' | 'maybe' | null
const SAID = new Set(['todo', 'hint', 'means', 'crewTodo', 'clipTodo', 'text', 'why', 'tip', 'wrong', 'message', 'oops', 'done', 'prompt', 'thenSay'])
const SEEN = new Set([ // shown, never said
  'saw', 'say', 'did', 'story', 'intro', 'reply', 'idea', 'note', 'label', 'name', 'title', 'q', 'ask', 'options', 'result', 'emoji', 'answer', 'question', 'explain', 'card', 'chart', 'cases', 'sum',
  'life', 'places', 'spot', 'concept', 'short', 'learnt', 'real', 'last', 'next', 'tell', 'start', 'won', 'sheet', 'topics', 'test', 'className', 'fill', 'stroke', 'id', 'unit', 'expert',
])
const BUILD = new Set(['own', 'bench', 'explore', 'wires', 'pick', 'sort', 'order'])
const CALLS_SAY = new Set(['miss', 'onTry', 'say'])

// where does this text stand?
function kindOf(e: ts.Node): Kind {
  let child: ts.Node = e
  let inList = -1 // its place in the nearest list
  let outer = -1 // and the place of that list in the next one
  for (let n = e.parent; n; child = n, n = n.parent) {
    if (ts.isJsxText(n) || ts.isImportDeclaration(n) || ts.isTypeNode(n) || ts.isCaseClause(n)) return null
    if (ts.isBinaryExpression(n) && /^[=!]==?$/.test(n.operatorToken.getText())) return null
    if (ts.isConditionalExpression(n) && n.condition === child) return null
    if (ts.isElementAccessExpression(n) && n.argumentExpression === child) return null
    if (ts.isArrayLiteralExpression(n)) {
      if (inList < 0) inList = n.elements.indexOf(child as ts.Expression)
      else outer = n.elements.indexOf(child as ts.Expression)
    }
    if (ts.isJsxAttribute(n)) {
      const name = n.name.getText()
      const tag = n.parent.parent.tagName.getText()
      if (tag === 'DonePopup') return ['title', 'concept', 'short', 'learnt', 'real'].includes(name) ? 'say' : null
      if (name === 'rule') return inList === 1 ? null : inList === 0 ? 'rule' : 'say'
      return SAID.has(name) ? 'say' : null
    }
    if (ts.isJsxExpression(n) && !ts.isJsxAttribute(n.parent)) return null
    if (ts.isPropertyAssignment(n)) {
      const name = nameOf(n.name)
      if (name === 'rule') return inList < 0 || inList === 0 ? 'rule' : inList === 1 ? null : 'say'
      if (name === 'clip') return outer < 0 ? (inList === 0 ? 'watch' : null) : 'say'
      if (name === 'crew') return outer < 0 && inList === 0 ? 'say' : null
      if (name === 'ask') return outer < 0 && inList <= 0 ? 'say' : null
      if (SEEN.has(name)) return null
      if (SAID.has(name)) return 'say'
    }
    if (ts.isCallExpression(n)) {
      const f = ts.isPropertyAccessExpression(n.expression) ? n.expression.name.text : n.expression.getText()
      const place = n.arguments.indexOf(child as ts.Expression)
      if (BUILD.has(f)) {
        if (place < 2) return 'say'
        if (place === 2) return inList === 0 ? 'rule' : inList === 2 ? 'say' : null
        if (f === 'own' || f === 'pick') return null
        if (f === 'sort') return inList === 3 ? 'say' : null
        if (f === 'order') return inList === 2 ? 'say' : null
        return 'maybe'
      }
      if (CALLS_SAY.has(f)) return 'say'
      if (['split', 'join', 'replace', 'includes', 'getElementById', 'querySelector', 'useId', 'test', 'Error'].includes(f)) return null
    }
  }
  return 'maybe'
}

const CODE = /\b(flex|rounded|text-|bg-|px-|translate|rotate|rgb|scale\()|^[MLHVQ#]?[-\d.]|^M\S* /
function search(path: string, only: boolean) {
  const walk = (n: ts.Node) => {
    if (ts.isStringLiteralLike(n) || ts.isTemplateExpression(n)) {
      const raw = n.getText().slice(1, -1)
      const kind = /[a-z]{2}/i.test(raw.replace(/\$\{[^}]*\}/g, '')) && !(CODE.test(raw) && !/[a-z]{3,} [a-z]{2,} /i.test(raw)) ? kindOf(n) : null
      const sure = kind === 'say' || kind === 'rule' || kind === 'watch'
      if (sure || (kind === 'maybe' && !only && / .* /.test(raw) && /[.!?]$/.test(raw))) {
        const all = texts(n as ts.Expression)
        if (all) for (const t of all) add(kind === 'rule' ? spokenRule(t) : kind === 'watch' ? `Watch: ${t}` : t)
        else {
          if (sure) unknown.push(`${path}: ${raw}`)
          // the sentences without a gap are still certain
          for (const s of splitSentences(raw)) if (!s.includes('${') && !s.includes('}') && /^[A-Z“"].*[.!?]$/.test(s)) add(s)
        }
      }
      if (ts.isStringLiteralLike(n)) return
    }
    ts.forEachChild(n, walk)
  }
  walk(sources.get(path)!)
}

// ---------- 2. everything, the most used first ----------

// `npm run voice:lines -- 6-1` puts one chapter game first (Class 6, Chapter 1)
const [firstGrade, firstNo] = (process.argv[2] ?? '').split('-').map(Number)
const first = firstGrade ? modulesOf(firstGrade).find((m) => m.no === firstNo) : undefined
const HOME: Record<string, string> = { '6-1': 'science', '6-2': 'living', '6-3': 'food', '6-4': 'magnets/train', '6-5': 'motion', '6-6': 'materials', '6-7': 'heat', '6-8': 'water', '6-9': 'separate', '6-10': 'creatures', '6-11': 'treasures', '6-12': 'space', '7-1': 'class7/egg', '7-2': 'class7/spy', '7-3': 'class7/torch', '7-4': 'class7/metal', '7-5': 'class7/circus', '7-6': 'class7/growing', '7-7': 'class7/himalaya', '7-8': 'class7/train', '7-9': 'class7/tiny', '7-10': 'class7/leaf', '7-11': 'class7/shadow', '7-12': 'class7/orbit', '8-1': 'class8/puri', '8-2': 'class8/germs', '8-3': 'class8/health', '8-4': 'class8/power', '8-5': 'class8/forces', '8-6': 'class8/storm', '8-7': 'class8/particles', '8-8': 'class8/atoms', '8-9': 'class8/lake', '8-10': 'class8/light', '8-11': 'class8/moon', '8-12': 'class8/forest', '8-13': 'class8/planet', '9-1': 'class9/model', '9-2': 'class9/cell', '9-3': 'class9/tissue', '9-4': 'class9/moto', '9-5': 'class9/mix', '9-6': 'class9/push', '9-7': 'class9/lift', '9-8': 'class9/atom', '9-9': 'class9/bond', '9-10': 'class9/sound', '9-11': 'class9/seed', '9-12': 'class9/zoo', '9-13': 'class9/earth', '10-1': 'class10/boom', '10-2': 'class10/litmus', '10-3': 'class10/forge', '10-4': 'class10/chain', '10-5': 'class10/engine', '10-6': 'class10/signal', '10-7': 'class10/nursery', '10-8': 'class10/gene', '10-9': 'class10/mirror', '10-10': 'class10/eye', '10-11': 'class10/spark', '10-12': 'class10/coil', '10-13': 'class10/web' } // the folder of its source
if (first) {
  for (let i = 1; i <= 3; i++) add(spokenStars(i))
  for (let i = 1; i <= 6; i++) add(`Level ${i} won!`)
  add('Mission complete!')
  for (let miss = 0; miss <= 3; miss++) for (let help = 0; help <= 1; help++) add(whyLine([...Array<Slip>(miss).fill({ kind: 'miss', text: '' }), ...Array<Slip>(help).fill({ kind: 'help', text: '' })]))
  const folder = HOME[`${firstGrade}-${firstNo}`]
  if (folder) for (const p of files(`src/modules/${folder}`)) search(p, false)
  const game = first.mission && ((await first.mission.load()).default as { game?: Game }).game
  if (game) for (const x of [...game.levels, game.finale]) add(spokenSum(x.sum))
  part(`First: ${first.title}`)
}
add(LESSON_LINES.wrong)
add(LESSON_LINES.again)
add('Yes!')
const lessonsOf = (o: unknown, depth = 0): LessonData[] => {
  if (!o || typeof o !== 'object' || depth > 5) return []
  return Array.isArray((o as LessonData).slides) ? [o as LessonData] : Object.values(o).flatMap((v) => lessonsOf(v, depth + 1))
}
const lesson = (l: LessonData) => {
  for (const s of l.slides) [s.text, s.action?.prompt, s.action?.hint, s.action?.done].forEach(add)
  const quiz = l.quiz ?? []
  for (const q of quiz) [q.question, LESSON_LINES.right(q.explain)].forEach(add)
  for (let n = 1; n <= quiz.length; n++) add(LESSON_LINES.complete(n, quiz.length))
}
PATH.slice(0, MAIN_STEPS).flatMap((p) => lessonsOf(p)).forEach(lesson)
for (const [p, f] of sources) if (p.startsWith('src/components/') && /onTry\(/.test(f.text)) search(p, true)
// (these are put together from lists)
for (const place of ['above the gap', 'below the gap', 'in a long line']) add(`These holes are joined. Now tap one ${place}.`)
CODE_COLORS.forEach((c, i) => add(`That is ${c.name}, which means ${i}. We are looking for 4!`))
for (const [name, volts] of [['battery', '9.0'], ['LED', '2.0'], ['resistor', '7.0']]) add(`The ${name} has ${volts} volts. Now measure the others!`)
part('Main lessons')

for (let i = 1; i <= 3; i++) add(spokenStars(i))
for (let miss = 0; miss <= 12; miss++)
  for (let help = 0; help <= 4; help++) add(whyLine([...Array<Slip>(miss).fill({ kind: 'miss', text: '' }), ...Array<Slip>(help).fill({ kind: 'help', text: '' })]))
for (let i = 1; i <= 8; i++) add(`Level ${i} won!`)
add('Mission complete!')
for (const p of files('src/modules/game')) search(p, false)
part('Words of all games')

const OLD6 = /^src\/modules\/(creatures|food|heat|living|magnets|materials|motion|science|separate|space|treasures|water)\//
for (const grade of [6, 7, 8, 9, 10]) {
  for (const m of modulesOf(grade)) {
    for (const t of m.topics) add(t.explain.map((e) => `${e.title}. ${e.text}`).join(' '))
    const game = m.mission && ((await m.mission.load()).default as { game?: Game }).game
    if (game) for (const x of [...game.levels, game.finale]) add(spokenSum(x.sum))
  }
  for (const p of sources.keys()) if (grade === 6 ? OLD6.test(p) : p.startsWith(`src/modules/class${grade}/`)) search(p, false)
  part(`Games of Class ${grade}`)
}
PATH.slice(MAIN_STEPS).flatMap((p) => lessonsOf(p)).forEach(lesson)
part('Lessons of the courses and school books')
for (const s of SESSIONS) for (const p of pagesOf(s)) p.beats.forEach(add)
part('Teach by teacher (▶ Play)')

const letters = [...lines.values()].reduce((n, s) => n + s.length, 0)
mkdirSync('voice', { recursive: true })
writeFileSync('voice/lines.json', JSON.stringify([...lines], null, 0).replaceAll('],[', '],\n['))
writeFileSync('voice/unknown.txt', unknown.join('\n'))
console.log(`${report.join('\n')}\n= ${lines.size} sentences, about ${(letters / 14 / 3600).toFixed(1)} hours of speech\n${unknown.length} lines are put together while playing and could not be worked out fully: voice/unknown.txt`)
