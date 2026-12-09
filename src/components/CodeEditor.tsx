import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { BoardType } from '../board'
import { BOARDS } from '../board'
import { compile } from '../arduino/lang'
import type { CodeError } from '../arduino/lang'
import { CONST_WORDS, FLOW_WORDS, FUNC_WORDS, TYPE_WORDS, WORD_GROUPS, WORDS, suggestions } from '../arduino/words'
import type { Word } from '../arduino/words'
import type { CodeView } from '../runtime'
import { useCircuit } from '../store'
import { explainLine } from '../arduino/explain'
import { ghostStart, matchTrace, nextTarget, wrongTip } from '../arduino/trace'
import LibraryManager from './LibraryManager'
import PanelHeader from './PanelHeader'

// ======================================================================
// ✍️ The typed-code editor: write real Arduino code, check it, upload it, and step through it.
// ======================================================================

const PAD = 8 // padding inside the editor (px)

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

function colourCode(code: string) {
  let inComment = false
  return code.split('\n').map((line) => {
    const res = colourLine(line, inComment)
    inComment = res.inComment
    return res.parts
  })
}

// A read-only, coloured piece of code (for lessons and the word book).
// "active" lights up one line (1-based); "dim" fades all the others.
export function CodeBlock({ code, active, done, size = 'sm', dim = false }: { code: string; active?: number; done?: number[]; size?: 'sm' | 'lg'; dim?: boolean }) {
  const lines = colourCode(code)
  return (
    <pre className={`overflow-x-auto rounded-xl bg-slate-900 py-2 font-mono ${size === 'lg' ? 'text-[15px] leading-7' : 'text-xs leading-5'}`}>
      {lines.map((parts, i) => {
        const n = i + 1
        const on = active === n
        return (
          <div
            key={i}
            className={`flex px-2 transition-colors duration-300 ${on ? 'bg-yellow-400/25' : done?.includes(n) ? 'bg-emerald-400/10' : ''} ${
              dim && !on ? 'opacity-40' : ''
            }`}
          >
            <span className="mr-3 w-5 shrink-0 select-none text-right text-slate-600">{on ? '➜' : n}</span>
            <span className="whitespace-pre">
              {parts.length ? parts.map((p, j) => <span key={j} className={p.cls}>{p.text}</span>) : ' '}
            </span>
          </div>
        )
      })}
    </pre>
  )
}

// ---------- the editor ----------

type Props = {
  board: BoardType | null
  code: string
  onChange: (code: string) => void
  view: CodeView
  running: boolean
  onRun: (on: boolean) => void // ⬆ Upload starts the board, ⏹ Stop stops it
  serial: string[]
  stepping: boolean
  onStepping: (on: boolean) => void
  onStep: () => void
  onSwitch?: () => void // back to blocks (Free Build and block missions only)
  onClose: () => void
  trace?: Trace | null // 👻 the mission step's lines to type over
}

// 👻 trace typing: the lines of this step, the lines of the steps before it, and how much ghost to show
export type Trace = { lines: string[]; before: string[]; mode: 'full' | 'start' }

type Tab = 'code' | 'serial' | 'words' | 'libs'

const FONT_MIN = 11
const FONT_MAX = 19
const GUTTER = 36 // the line numbers (px)

// ⌨️ the symbol buttons: what they show, and what they are called
const SYMBOLS = [
  [';', 'semicolon: the full stop of code'],
  ['{ }', 'curly brackets: a group of instructions'],
  ['( )', 'round brackets'],
  ['" "', 'quotes: for words'],
  [',', 'comma'],
  ['==', 'is equal to?'],
  ['<', 'smaller than'],
  ['>', 'bigger than'],
  ['⏎', 'new line (Enter)'],
] as const

export default function CodeEditor({ board, code, onChange, view, running, onRun, serial, stepping, onStepping, onStep, onSwitch, onClose, trace = null }: Props) {
  const [tab, setTab] = useState<Tab>('code')
  const [libWanted, setLibWanted] = useState<string | null>(null) // a library the code asked for
  const area = useRef<HTMLTextAreaElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLDivElement>(null) // the code area (to know its size)
  const ruler = useRef<HTMLSpanElement>(null) // measures how wide one letter is
  const caret = useRef<number | null>(null) // where to put the cursor after our own edits
  const [cursor, setCursor] = useState(0)
  const [focused, setFocused] = useState(false)
  const [verified, setVerified] = useState<{ code: string; error: CodeError | null; warnings: CodeError[] } | null>(null)
  const [group, setGroup] = useState<Word['group']>('Shape')
  const [fontSize, setFontSize] = useState(() => Math.min(FONT_MAX, Math.max(FONT_MIN, Number(localStorage.getItem('code-font')) || 13)))
  const [charW, setCharW] = useState(7.8)
  const [scroll, setScroll] = useState({ top: 0, left: 0 })
  const [areaH, setAreaH] = useState(400)
  const [boxesOpen, setBoxesOpen] = useState(false) // the 📦 drawer
  const [pick, setPick] = useState(0) // the highlighted typing suggestion
  const [words, setWords] = useState(() => localStorage.getItem('code-words') !== 'off') // 🗣️ plain words beside each line
  const [sparkle, setSparkle] = useState<{ line: number; key: number } | null>(null) // ✨ a line was typed right
  const [slips, setSlips] = useState<{ line: string; n: number }>({ line: '', n: 0 }) // wrong letters on the ghost line
  const [stuckOn, setStuckOn] = useState('') // the ghost line the kid has been on for a long time
  const serialEnd = useRef<HTMLDivElement>(null)

  const LH = Math.round(fontSize * 1.55) // line height (px)
  const lines = useMemo(() => colourCode(code), [code])
  const meanings = useMemo(() => code.split('\n').map(explainLine), [code])

  // after an edit we made (indent, completion), put the cursor where it belongs
  useLayoutEffect(() => {
    if (caret.current !== null && area.current) {
      area.current.selectionStart = area.current.selectionEnd = caret.current
      caret.current = null
    }
  })
  useLayoutEffect(() => {
    if (tab === 'serial') serialEnd.current?.scrollIntoView({ block: 'end' })
  }, [tab, serial])
  // how wide is one letter at this text size? (for putting the suggestions at the cursor)
  useLayoutEffect(() => {
    if (ruler.current) setCharW(ruler.current.getBoundingClientRect().width / 20)
  }, [fontSize, tab])
  // how tall is the code area?
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setAreaH(el.clientHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [tab])

  const targetLine = trace && !running ? (nextTarget(code, trace.lines, trace.before)?.line ?? '') : ''
  useEffect(() => {
    if (!targetLine) return
    const t = setTimeout(() => setStuckOn(targetLine), 40000)
    return () => clearTimeout(t)
  }, [targetLine])

  const zoom = (d: number) => {
    const next = Math.min(FONT_MAX, Math.max(FONT_MIN, fontSize + d))
    setFontSize(next)
    localStorage.setItem('code-font', String(next))
  }

  // where the next ghost line is in the step (all done = lines.length)
  const progress = (src: string) => (trace ? (nextTarget(src, trace.lines, trace.before)?.index ?? trace.lines.length) : 0)

  // every change goes through here: a line typed right gets a ✨ and a ding, a wrong letter is counted
  const commit = (next: string, at: number, moveCaret: boolean) => {
    if (running) return // 🔒 the code is locked while the board runs it
    if (moveCaret) caret.current = at
    setCursor(at)
    if (trace && progress(next) > progress(code)) {
      setSparkle((x) => ({ line: next.slice(0, at).split('\n').length, key: (x?.key ?? 0) + 1 }))
      ding()
      setTimeout(() => setSparkle(null), 1400)
    } else if (trace) {
      const target = nextTarget(next, trace.lines, trace.before)
      if (target) {
        const ls = next.lastIndexOf('\n', at - 1) + 1
        const le = next.indexOf('\n', at)
        const m = matchTrace(next.slice(ls, le < 0 ? next.length : le), target.line)
        if (m.wrong) setSlips((x) => (x.line === target.line ? { line: x.line, n: x.n + 1 } : { line: target.line, n: 1 }))
      }
    }
    onChange(next)
  }
  const edit = (next: string, at: number) => commit(next, at, true)
  const moveTo = (at: number) => {
    const t = area.current
    if (t) t.selectionStart = t.selectionEnd = at
    setCursor(at)
  }

  // the word being typed just before the cursor, and what it could become
  const before = code.slice(0, cursor)
  const typing = before.match(/[#A-Za-z_][\w.]*$/)?.[0] ?? ''
  const cursorLine = before.split('\n').length
  const lineStartAt = before.lastIndexOf('\n') + 1
  const lineEndAt = code.indexOf('\n', cursor) < 0 ? code.length : code.indexOf('\n', cursor)
  const lineText = code.slice(lineStartAt, lineEndAt)
  const target = trace && !running && tab === 'code' ? nextTarget(code, trace.lines, trace.before) : null
  const tm = target ? matchTrace(lineText, target.line) : null
  // the ghost shows on the cursor's line when it is empty or already starts like the target
  const onGhostLine = !!target && !!tm && focused && (!lineText.trim() || tm.matched > 0 || lineText.trim().length <= 2)
  const ghostEnd = target && trace?.mode === 'start' ? ghostStart(target.line) : target?.line.length ?? 0
  let ghost = onGhostLine && tm && !tm.wrong && !tm.done ? target!.line.slice(tm.matched, Math.max(tm.matched, ghostEnd)) : ''
  if (lineText.endsWith(' ')) ghost = ghost.replace(/^\s+/, '')
  const slipTip = onGhostLine && tm?.wrong ? wrongTip(tm.wrong) : null
  const stuck = !!target && ((slips.line === target.line && slips.n >= 2) || stuckOn === target.line)
  const ideas = tab === 'code' && focused && !running && !onGhostLine ? suggestions(typing).slice(0, 5) : []
  const chosen = Math.min(pick, Math.max(0, ideas.length - 1))

  const complete = (insert: string) => {
    const start = cursor - typing.length
    const indent = before.slice(before.lastIndexOf('\n') + 1).match(/^\s*/)![0]
    const text = insert.replace(/\n/g, '\n' + indent)
    let at = start + text.length
    if (text.includes('()')) at = start + text.indexOf('()') + 1
    else if (text.includes(`\n${indent}  \n`)) at = start + text.indexOf(`\n${indent}  \n`) + indent.length + 3
    setPick(0)
    edit(code.slice(0, start) + text + code.slice(cursor), at)
    area.current?.focus()
  }

  // Enter: keep the indent; after a { go in 2 more and close the { by itself (if it is still open)
  const newLine = (src: string, s: number, end: number): [string, number] => {
    const lineStart = src.lastIndexOf('\n', s - 1) + 1
    const indent = src.slice(lineStart, s).match(/^\s*/)![0]
    const prevChar = src.slice(lineStart, s).trimEnd().slice(-1)
    const more = prevChar === '{' ? '  ' : ''
    const lineEnd = src.indexOf('\n', end) < 0 ? src.length : src.indexOf('\n', end)
    const restEmpty = !src.slice(end, lineEnd).trim()
    const open = (src.match(/\{/g) ?? []).length > (src.match(/\}/g) ?? []).length
    if (prevChar === '{' && (src[end] === '}' || (restEmpty && open))) {
      const ins = '\n' + indent + more + '\n' + indent + (src[end] === '}' ? '' : '}')
      return [src.slice(0, s) + ins + src.slice(end), s + 1 + indent.length + more.length]
    }
    const ins = '\n' + indent + more
    return [src.slice(0, s) + ins + src.slice(end), s + ins.length]
  }

  // put text where the cursor is (the symbol buttons); "back" = how far to step back inside it, e.g. between ( and )
  const insert = (text: string, back = 0) => {
    const t = area.current
    const s = t ? t.selectionStart : cursor
    const end = t ? t.selectionEnd : cursor
    edit(code.slice(0, s) + text + code.slice(end), s + text.length - back)
    t?.focus()
  }
  const insertBlock = () => {
    const t = area.current
    const s = t ? t.selectionStart : cursor
    const end = t ? t.selectionEnd : cursor
    const pad = s > 0 && !/\s/.test(code[s - 1]) ? ' ' : ''
    const src = code.slice(0, s) + pad + '{' + code.slice(end)
    edit(...newLine(src, s + pad.length + 1, s + pad.length + 1))
    t?.focus()
  }
  const pressEnter = () => {
    const t = area.current
    edit(...newLine(code, t ? t.selectionStart : cursor, t ? t.selectionEnd : cursor))
    t?.focus()
  }

  const tapSymbol = (label: (typeof SYMBOLS)[number][0]) => {
    if (label === '{ }') return insertBlock()
    if (label === '⏎') return pressEnter()
    const text = { ';': ';', '( )': '()', '" "': '""', ',': ', ', '==': ' == ', '<': ' < ', '>': ' > ' }[label]
    insert(text, label === '( )' || label === '" "' ? 1 : 0)
  }

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (running) return
    const t = e.currentTarget
    const s = t.selectionStart
    const end = t.selectionEnd
    const lineStart = code.lastIndexOf('\n', s - 1) + 1
    const indent = code.slice(lineStart, s).match(/^\s*/)![0]
    // ↑ ↓ choose a suggestion, Esc hides them
    if (ideas.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault()
      setPick((chosen + (e.key === 'ArrowDown' ? 1 : ideas.length - 1)) % ideas.length)
      return
    }
    if (ideas.length && e.key === 'Escape') {
      e.preventDefault()
      setFocused(false)
      return
    }
    if (e.key === 'Tab') {
      e.preventDefault()
      if (ideas.length && !e.shiftKey) return complete(ideas[chosen].insert)
      edit(code.slice(0, s) + '  ' + code.slice(end), s + 2)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      edit(...newLine(code, s, end))
    } else if ((e.key === ')' || e.key === ']' || e.key === '"') && s === end && code[s] === e.key) {
      // step over the closing bracket (or quote) the editor already added
      e.preventDefault()
      moveTo(s + 1)
    } else if ((e.key === '(' || e.key === '[' || e.key === '"') && s === end && (!code[s] || /[\s)\];,]/.test(code[s]))) {
      // brackets and quotes come in pairs: the closing one appears by itself
      e.preventDefault()
      const close = e.key === '(' ? ')' : e.key === '[' ? ']' : '"'
      edit(code.slice(0, s) + e.key + close + code.slice(end), s + 1)
    } else if (e.key === '}' && /^\s*$/.test(code.slice(lineStart, s)) && s === end && !code.slice(s, code.indexOf('\n', s) < 0 ? code.length : code.indexOf('\n', s)).trim()) {
      // a } on an empty line just above the } the editor added: use that one instead of making a second
      const lineEnd = code.indexOf('\n', s)
      const nextLine = lineEnd < 0 ? null : code.slice(lineEnd + 1, code.indexOf('\n', lineEnd + 1) < 0 ? code.length : code.indexOf('\n', lineEnd + 1))
      if (nextLine !== null && nextLine.trim() === '}') {
        e.preventDefault()
        edit(code.slice(0, lineStart) + code.slice(lineEnd + 1), lineStart + nextLine.indexOf('}') + 1)
      } else if (indent.length >= 2) {
        e.preventDefault()
        const ins = indent.slice(2) + '}'
        edit(code.slice(0, lineStart) + ins + code.slice(end), lineStart + ins.length)
      }
    }
  }

  const typeForMe = () => {
    if (!target) return
    const t = area.current
    const s = t ? t.selectionStart : cursor
    const ls = code.lastIndexOf('\n', s - 1) + 1
    const le = code.indexOf('\n', s) < 0 ? code.length : code.indexOf('\n', s)
    const here = code.slice(ls, le)
    const m = matchTrace(here, target.line)
    const text = target.line.trim()
    let src: string
    let at: number
    if (!here.trim() || m.matched > 0 || here.trim().length <= 2) {
      const ins = here.match(/^\s*/)![0] + text
      src = code.slice(0, ls) + ins + code.slice(le)
      at = ls + ins.length
    } else {
      const ins = '\n' + here.match(/^\s*/)![0] + (here.trim().endsWith('{') ? '  ' : '') + text
      src = code.slice(0, le) + ins + code.slice(le)
      at = le + ins.length
    }
    if (text.endsWith('{')) [src, at] = newLine(src, at, at)
    edit(src, at)
    t?.focus()
  }

  const checkNow = () => {
    const c = compile(code, useCircuit.getState().libraries)
    setVerified(c.ok ? { code, error: null, warnings: c.warnings } : { code, error: c.error, warnings: [] })
    setSettled(code) // a ✓ Check by hand shows a mistake straight away
    return c.ok
  }
  const check = verified?.code === code ? verified : null

  // ⬆ Upload: check the code; with no mistakes, send it to the board (▶ Start)
  const upload = () => {
    if (running) return onRun(false)
    if (checkNow() && board) onRun(true)
  }

  // 🐞 check the code by itself, a moment after the typing stops
  useEffect(() => {
    if (running) return
    const t = setTimeout(() => {
      const c = compile(code, useCircuit.getState().libraries)
      setVerified(c.ok ? { code, error: null, warnings: c.warnings } : { code, error: c.error, warnings: [] })
    }, 600)
    return () => clearTimeout(t)
  }, [code, running])

  // a red mistake only shows after 5 seconds without typing: half-typed lines are not mistakes yet
  const [settled, setSettled] = useState('')
  useEffect(() => {
    if (running) return
    const t = setTimeout(() => setSettled(code), 5000)
    return () => clearTimeout(t)
  }, [code, running])

  // put the cursor on the line with the mistake
  const goToLine = (n: number) => {
    const t = area.current
    if (!t) return
    let at = 0
    for (let i = 1; i < n; i++) at = code.indexOf('\n', at) + 1
    const end = code.indexOf('\n', at)
    t.focus()
    t.selectionStart = t.selectionEnd = end < 0 ? code.length : end
    setCursor(t.selectionStart)
    t.scrollTop = Math.max(0, (n - 3) * LH)
  }

  // a mistake found while running stays on show after ⏹ Stop, until the code is changed
  const [stopErr, setStopErr] = useState<{ code: string; error: CodeError } | null>(null)
  const runErr = view.runError
  if (running && runErr && stopErr?.error !== runErr) setStopErr({ code, error: runErr })
  const keptErr = !running && stopErr?.code === code ? stopErr.error : null

  // which line to light up, and why
  // a page with only comments is a fresh start, not a mistake: no red line, just a friendly tip
  const blankPage = !code.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').trim()
  const rawErr = blankPage && !running ? null : (view.error ?? view.runError ?? keptErr ?? (settled === code ? check?.error : null) ?? null)
  // half-typed ghost lines are not mistakes yet: no red while the kid is still typing them
  const err = rawErr && !running && onGhostLine && !tm?.done && (rawErr.line === cursorLine || rawErr.line === cursorLine + 1) ? null : rawErr
  const showRun = running && !view.error
  const activeLine = showRun && view.line > 0 ? view.line : 0
  const warnings = (running ? view.warnings : check?.warnings) ?? []

  // the note pinned under a line: the mistake, or else the first warning
  const note = err ? { line: err.line, tone: 'red' as const, text: err.msg, fix: fixFor(err, code) } : warnings[0] ? { line: warnings[0].line, tone: 'yellow' as const, text: warnings[0].msg, fix: null } : null
  // hide the note while the kid is typing on the lines it covers
  const noteHidden = !!note && focused && !running && cursorLine > note.line && cursorLine <= note.line + 3
  const roomBelow = note ? LH * 3 : 0

  const def = board ? BOARDS[board] : null
  const boxes = showRun ? view.vars : []
  const drawerOpen = boxes.length > 0 && (boxesOpen || stepping)

  // where the suggestions pop up: just under the word being typed (or above it near the bottom)
  const caretLine = cursorLine - 1
  const caretCol = before.length - before.lastIndexOf('\n') - 1 - typing.length
  const popH = ideas.length * 26 + 22
  const below = PAD + (caretLine + 1) * LH - scroll.top
  const popTop = below + popH > areaH ? below - LH - popH : below
  const popLeft = Math.max(4, GUTTER + caretCol * charW - scroll.left)

  // the slim status bar: the one thing worth reading right now
  const status: { tone: 'red' | 'green' | 'yellow' | 'slate'; text: string } = err
    ? running
      ? { tone: 'red', text: `🐞 The board stopped at line ${err.line}. Press ⏹ Stop, fix the red line, then ⬆ Upload again.` }
      : { tone: 'red', text: `🐞 Line ${err.line} has a mistake. Read the red note under it.` }
    : slipTip
      ? { tone: 'yellow', text: `✋ ${slipTip}` }
      : onGhostLine && ghost
        ? { tone: 'green', text: '👻 Type over the grey letters. Spaces don’t matter, but BIG and small letters do!' }
        : target && !running
          ? { tone: 'slate', text: `👉 Next line: click where it goes (look at Volt’s tip), then type over the grey letters.` }
          : blankPage && !running
            ? { tone: 'green', text: '✍️ Your page is ready! Every sketch begins with  void setup() { }  and  void loop() { }' }
      : showRun && view.floatPins.length
        ? { tone: 'yellow', text: `👻 Pin ${view.floatPins[0].replace(/^D/, '')} is joined to nothing, so it “floats” and reads HIGH or LOW at random. Use pinMode(${view.floatPins[0].replace(/^D/, '')}, INPUT_PULLUP);` }
        : showRun && view.weakPins.length
          ? { tone: 'yellow', text: `💡 Very dim? Pin ${view.weakPins[0].replace(/^D/, '')} is not an OUTPUT. Add pinMode(${view.weakPins[0].replace(/^D/, '')}, OUTPUT); in setup().` }
          : showRun && view.say
            ? { tone: stepping ? 'yellow' : 'slate', text: `${view.ran > 0 ? `Line ${view.ran}: ` : ''}${view.say}` }
            : showRun && stepping
              ? { tone: 'yellow', text: '👣 Tap “Next line ➜” to run the code one line at a time.' }
              : running
                ? { tone: 'slate', text: 'The board is running your code.' }
                : check
                  ? { tone: 'green', text: warnings.length ? '✓ No mistakes, but read the ⚠️ yellow note. Then press ⬆ Upload.' : '✓ No mistakes found! Press ⬆ Upload to send it to the board.' }
                  : { tone: 'slate', text: 'Write your code, tap ✓ Check, then press ⬆ Upload.' }

  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-3xl border-4 border-indigo-300 bg-indigo-50 shadow-lg">
      <PanelHeader
        tabs={[
          { id: 'code' as const, icon: '✍️', label: 'Code' },
          { id: 'serial' as const, icon: '🖥️', label: 'Serial', dot: running && serial.length > 0 },
          { id: 'words' as const, icon: '📖', label: 'Words' },
          { id: 'libs' as const, icon: '📚', label: 'Libraries' },
        ]}
        tab={tab}
        onTab={setTab}
        running={running}
        onClose={onClose}
      >
        {onSwitch && (
          <button
            onClick={onSwitch}
            disabled={running}
            title={running ? 'Press ⏹ Stop first' : 'Build with blocks instead'}
            className="rounded-full px-2 py-1 text-xs font-extrabold text-indigo-700 hover:bg-indigo-200 disabled:opacity-40"
          >
            🧩 Blocks
          </button>
        )}
        {(tab === 'code' || tab === 'serial') && (
          <span className="flex items-center rounded-full bg-white/70">
            <button onClick={() => zoom(-1)} disabled={fontSize <= FONT_MIN} title="Smaller text" className="rounded-l-full px-1.5 py-0.5 text-xs font-extrabold text-indigo-700 hover:bg-indigo-200 disabled:opacity-30">
              A−
            </button>
            <button onClick={() => zoom(1)} disabled={fontSize >= FONT_MAX} title="Bigger text" className="rounded-r-full px-1.5 py-0.5 text-sm font-extrabold text-indigo-700 hover:bg-indigo-200 disabled:opacity-30">
              A+
            </button>
          </span>
        )}
      </PanelHeader>

      {!board && <p className="bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">Add an Arduino or ESP32 to the board, wire it up, then press ⬆ Upload to run your code.</p>}

      {tab === 'code' && (
        <>
          {/* the toolbar, like the Arduino IDE: ✓ verify, ⬆ upload, plus 👣 step */}
          <div className="flex flex-wrap items-center gap-1.5 border-b-2 border-indigo-200 px-2 py-1.5">
            <span className="mr-1 rounded-lg bg-slate-800 px-2 py-1 font-mono text-[11px] font-bold text-slate-200" title="Arduino sketches are saved as .ino files">
              📄 sketch.ino
            </span>
            <button
              onClick={checkNow}
              title="Check my code for mistakes"
              className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-emerald-700 shadow-sm hover:bg-emerald-50"
            >
              ✓ Check
            </button>
            <button
              onClick={upload}
              disabled={!running && !board}
              title={running ? 'Stop the board so you can change the code' : board ? 'Check the code and send it to the board' : 'Add a board first'}
              className={`rounded-full px-3.5 py-1 text-xs font-extrabold text-white shadow transition active:scale-95 disabled:opacity-40 ${
                running ? 'bg-rose-500 hover:bg-rose-400' : 'bg-green-500 hover:bg-green-400'
              }`}
            >
              {running ? '⏹ Stop to edit' : '⬆ Upload'}
            </button>
            <span className="mx-0.5 h-5 w-px bg-indigo-200" />
            <button
              onClick={() => onStepping(!stepping)}
              title="Run one line at a time"
              className={`rounded-full px-3 py-1 text-xs font-extrabold shadow-sm ${stepping ? 'bg-yellow-300 text-slate-900' : 'bg-white text-amber-700 hover:bg-amber-50'}`}
            >
              👣 Step {stepping ? 'ON' : 'off'}
            </button>
            {stepping && (
              <button
                onClick={onStep}
                disabled={!running || !!err}
                title={running ? 'Run the next line' : 'Press ⬆ Upload first'}
                className="rounded-full bg-amber-500 px-3 py-1 text-xs font-extrabold text-white shadow hover:bg-amber-400 disabled:opacity-40"
              >
                Next line ➜
              </button>
            )}
            <button
              onClick={() => {
                localStorage.setItem('code-words', words ? 'off' : 'on')
                setWords(!words)
              }}
              title="Show what each line means, in plain words"
              className={`ml-auto rounded-full px-3 py-1 text-xs font-extrabold shadow-sm ${words ? 'bg-sky-500 text-white' : 'bg-white text-sky-700 hover:bg-sky-50'}`}
            >
              🗣️ {words ? 'Words ON' : 'Words off'}
            </button>
          </div>

          {/* ⌨️ hard-to-find symbols, one tap each */}
          {!running && (
            <div className="flex flex-wrap items-center gap-1 border-b-2 border-indigo-200 bg-indigo-100/60 px-2 py-1">
              {SYMBOLS.map(([label, tip]) => (
                <button
                  key={label}
                  title={tip}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    tapSymbol(label)
                  }}
                  className="min-w-[2.25rem] rounded-lg border-b-4 border-indigo-300 bg-white px-2 py-0.5 font-mono text-sm font-extrabold text-indigo-800 shadow-sm active:translate-y-0.5 active:border-b-2"
                >
                  {label}
                </button>
              ))}
              {target && stuck && (
                <button
                  onMouseDown={(e) => {
                    e.preventDefault()
                    typeForMe()
                  }}
                  title="Volt types this line for you"
                  className="ml-auto animate-pulse rounded-full bg-violet-500 px-3 py-1 text-xs font-extrabold text-white shadow hover:bg-violet-400"
                >
                  ✨ Type it for me
                </button>
              )}
            </div>
          )}

          {/* the code itself: coloured layer behind a see-through text box */}
          <div ref={box} className="relative min-h-0 flex-1 overflow-hidden bg-slate-900" style={{ fontSize }}>
            <span ref={ruler} aria-hidden className="pointer-events-none invisible absolute whitespace-pre font-mono">
              {'MMMMMMMMMMMMMMMMMMMM'}
            </span>
            <div ref={layer} className={`pointer-events-none absolute inset-0 overflow-hidden ${running ? 'opacity-80' : ''}`}>
              <div style={{ paddingTop: PAD, paddingBottom: PAD + roomBelow }} className="relative font-mono">
                {lines.map((parts, i) => {
                  const n = i + 1
                  const isErr = err?.line === n
                  const isRun = activeLine === n
                  const isWarn = !err && warnings.some((w) => w.line === n)
                  return (
                    <div
                      key={i}
                      style={{ height: LH, lineHeight: `${LH}px` }}
                      className={`flex ${isErr ? 'bg-rose-500/40 shadow-[inset_3px_0_0_#f43f5e]' : isRun ? (view.waitMs ? 'bg-sky-400/25' : 'bg-yellow-400/30') : isWarn ? 'bg-amber-400/15 shadow-[inset_3px_0_0_#f59e0b]' : ''}`}
                    >
                      <span style={{ width: GUTTER }} className={`shrink-0 select-none pr-2 text-right ${isErr ? 'text-rose-300' : isRun ? 'text-yellow-300' : 'text-slate-600'}`}>
                        {isErr ? '🐞' : isRun ? '➜' : n}
                      </span>
                      <span className={`whitespace-pre ${isErr ? 'underline decoration-rose-400 decoration-wavy underline-offset-4' : ''}`}>
                        {parts.map((p, j) => (
                          <span key={j} className={p.cls}>
                            {p.text}
                          </span>
                        ))}
                      </span>
                      {words && meanings[i] && !isErr && !(onGhostLine && n === cursorLine) && (
                        <span className="ml-4 shrink-0 whitespace-pre font-sans text-[0.78em] font-bold text-sky-300/70">← {meanings[i]}</span>
                      )}
                      {sparkle?.line === n && (
                        <span key={sparkle.key} className="code-sparkle ml-3 shrink-0 font-sans text-[0.85em] font-extrabold text-yellow-300">
                          ✨ Great!
                        </span>
                      )}
                    </div>
                  )
                })}
                {/* 👻 the ghost letters, right after what is typed on the cursor's line */}
                {ghost && (
                  <span
                    style={{ top: PAD + (cursorLine - 1) * LH, left: GUTTER + lineText.length * charW, height: LH, lineHeight: `${LH}px` }}
                    className="code-ghost absolute whitespace-pre text-slate-300/45"
                  >
                    {ghost}
                    {trace?.mode === 'start' && tm && tm.matched + ghost.length < target!.line.length ? '…' : ''}
                  </span>
                )}
                {slipTip && (
                  <span
                    style={{ top: PAD + cursorLine * LH + 2, left: GUTTER + 4 + scroll.left }}
                    className="absolute z-10 rounded-xl border-2 border-amber-300 bg-amber-50 px-2 py-0.5 font-sans text-xs font-extrabold text-amber-900 shadow-lg"
                  >
                    ✋ {slipTip}
                  </span>
                )}
                {/* the note, pinned right under its line */}
                {note && !noteHidden && (
                  <div
                    style={{ top: PAD + note.line * LH + 2, left: GUTTER + 4 + scroll.left, maxWidth: `min(34rem, calc(100% - ${GUTTER + 16}px))` }}
                    className={`absolute z-10 rounded-xl border-2 px-2 py-1 font-sans text-xs font-bold shadow-lg ${
                      note.tone === 'red' ? 'border-rose-300 bg-rose-50 text-rose-800' : 'border-amber-300 bg-amber-50 text-amber-900'
                    }`}
                  >
                    <span className="mr-1 font-extrabold">{note.tone === 'red' ? '🐞 Fix me:' : '⚠️ Careful:'}</span>
                    {note.text}
                    {note.fix && (
                      <span className="mt-0.5 block">
                        Try this: <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[12px] text-emerald-700">{note.fix}</code>
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
            <textarea
              ref={area}
              value={code}
              readOnly={running}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              wrap="off"
              onChange={(e) => {
                if (running) return
                setPick(0)
                setFocused(true)
                commit(e.target.value, e.target.selectionStart, false)
              }}
              onKeyDown={onKey}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onKeyUp={(e) => setCursor(e.currentTarget.selectionStart)}
              onClick={(e) => setCursor(e.currentTarget.selectionStart)}
              onScroll={(e) => {
                const t = e.currentTarget
                if (layer.current) {
                  layer.current.scrollTop = t.scrollTop
                  layer.current.scrollLeft = t.scrollLeft
                }
                setScroll({ top: t.scrollTop, left: t.scrollLeft })
              }}
              style={{ lineHeight: `${LH}px`, paddingTop: PAD, paddingBottom: PAD + roomBelow, paddingLeft: GUTTER }}
              className={`absolute inset-0 h-full w-full resize-none overflow-auto whitespace-pre bg-transparent font-mono text-transparent outline-none selection:bg-sky-500/40 ${
                running ? 'cursor-default caret-transparent' : 'caret-yellow-300'
              }`}
            />
            {/* typing suggestions, at the cursor */}
            {ideas.length > 0 && (
              <div style={{ top: popTop, left: popLeft }} className="absolute z-20 w-64 max-w-[85%] overflow-hidden rounded-xl border-2 border-emerald-300 bg-white font-sans shadow-xl">
                {ideas.map((s, i) => (
                  <button
                    key={s.word}
                    onMouseDown={(e) => {
                      e.preventDefault()
                      complete(s.insert)
                    }}
                    onMouseEnter={() => setPick(i)}
                    className={`flex w-full items-baseline gap-2 px-2 text-left ${i === chosen ? 'bg-emerald-100' : 'hover:bg-emerald-50'}`}
                    style={{ height: 26 }}
                  >
                    <span className="shrink-0 font-mono text-xs font-bold text-emerald-800">{s.word}</span>
                    <span className="truncate text-[10px] font-bold text-slate-400">{s.meaning}</span>
                  </button>
                ))}
                <p className="bg-emerald-50 px-2 text-[10px] font-bold leading-[22px] text-emerald-700">Tab ↹ to use · ↑ ↓ to choose · Esc to hide</p>
              </div>
            )}
          </div>

          {/* 📦 the boxes (variables), in a fold-out drawer */}
          {drawerOpen && (
            <div className="flex max-h-24 flex-wrap gap-1 overflow-y-auto border-t-2 border-indigo-200 bg-white px-2 py-1 text-xs">
              {boxes.map((v) => (
                <span key={v.name + v.local} className={`rounded-lg px-1.5 py-0.5 font-mono font-bold ${v.local ? 'bg-violet-100 text-violet-800' : 'bg-orange-100 text-orange-800'}`}>
                  {v.name} = {v.value}
                </span>
              ))}
            </div>
          )}

          {/* the slim status bar */}
          <div
            className={`flex min-h-[2rem] items-center gap-2 border-t-2 px-2 py-1 text-xs font-bold ${
              {
                red: 'border-rose-200 bg-rose-100 text-rose-800',
                green: 'border-emerald-200 bg-emerald-50 text-emerald-800',
                yellow: 'border-amber-200 bg-amber-50 text-amber-900',
                slate: 'border-indigo-200 bg-white text-slate-600',
              }[status.tone]
            }`}
          >
            <span className="min-w-0 flex-1 leading-snug">{status.text}</span>
            {err && !running && (
              <button onClick={() => goToLine(err.line)} className="shrink-0 rounded-full bg-rose-500 px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow hover:bg-rose-600">
                ➜ Line {err.line}
              </button>
            )}
            {err?.library && (
              <button
                onClick={() => {
                  setLibWanted(err.library ?? null)
                  setTab('libs')
                }}
                className="shrink-0 rounded-full bg-indigo-500 px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow hover:bg-indigo-600"
              >
                📚 Libraries
              </button>
            )}
            {boxes.length > 0 && !stepping && (
              <button
                onClick={() => setBoxesOpen(!boxesOpen)}
                title="Show the boxes (variables) and what is inside them"
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold shadow-sm ${boxesOpen ? 'bg-orange-400 text-white' : 'bg-orange-100 text-orange-800 hover:bg-orange-200'}`}
              >
                📦 {boxes.length} {boxesOpen ? '▾' : '▸'}
              </button>
            )}
          </div>
        </>
      )}

      {tab === 'serial' && (
        <div className="min-h-0 flex-1 overflow-y-auto bg-slate-900 p-3 font-mono text-green-300" style={{ fontSize: fontSize + 1 }}>
          <p className="mb-2 font-sans text-xs font-bold text-slate-400">Serial Monitor: what your board prints with Serial.print and Serial.println. {running ? '' : 'Press ⬆ Upload to run.'}</p>
          {view.serialMissed && <p className="mb-2 font-sans text-xs font-bold text-amber-300">Nothing shows up? Add Serial.begin(9600); inside setup().</p>}
          {serial.length === 0 ? <p className="text-slate-500">(nothing printed yet)</p> : serial.map((line, i) => <p key={i} className="whitespace-pre">{line}</p>)}
          <div ref={serialEnd} />
        </div>
      )}

      {tab === 'libs' && <LibraryManager board={board} highlight={libWanted} />}

      {tab === 'words' && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex flex-wrap gap-1 border-b-2 border-indigo-200 px-2 py-1.5">
            {WORD_GROUPS.map((g) => (
              <button
                key={g.id}
                onClick={() => setGroup(g.id)}
                className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${group === g.id ? 'bg-indigo-500 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
              >
                {g.emoji} {g.id}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2">
            {WORDS.filter((w) => w.group === group).map((w) => (
              <div key={w.word} className="rounded-2xl bg-white p-2 shadow-sm">
                <p className="font-mono text-sm font-extrabold text-indigo-700">{w.word}</p>
                <p className="mb-1 text-xs font-bold text-slate-600">{w.meaning.replace('5 volts', def ? `${def.logicV} volts` : '5 volts')}</p>
                <CodeBlock code={w.example} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// a corrected copy of the broken line, for the mistakes we can fix for sure
function fixFor(err: CodeError, code: string): string | null {
  const line = code.split('\n')[err.line - 1]?.trim()
  if (!line) return null
  const m = err.msg
  if (m.startsWith('Every instruction ends with a ;') && !line.endsWith(';')) return line.replace(/\s*\/\/.*$/, '') + ';'
  if (m.startsWith('These are curly quotes')) return line.replace(/[“”]/g, '"').replace(/[‘’]/g, "'")
  const caps = m.match(/write "([^"]+)", not "([^"]+)"/)
  if (caps) return line.split(caps[2]).join(caps[1])
  if (m.startsWith('Write Serial with a capital S')) return line.replace(/\bserial\./i, 'Serial.')
  if (m.startsWith('Careful: there is a ; right after if')) return line.replace(/\)\s*;/, ')')
  return null
}

// ✨ a soft two-note ding when a line is typed right (quiet, and silent when the sound is muted)
function ding() {
  if (localStorage.getItem('sound-muted') === 'yes') return
  try {
    const ctx = new AudioContext()
    ;[880, 1320].forEach((freq, i) => {
      const at = ctx.currentTime + i * 0.09
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'sine'
      o.frequency.value = freq
      g.gain.setValueAtTime(0, at)
      g.gain.linearRampToValueAtTime(0.05, at + 0.01)
      g.gain.exponentialRampToValueAtTime(0.001, at + 0.35)
      o.connect(g).connect(ctx.destination)
      o.start(at)
      o.stop(at + 0.4)
    })
    setTimeout(() => void ctx.close(), 800)
  } catch {
    // no sound: the ✨ still shows
  }
}
