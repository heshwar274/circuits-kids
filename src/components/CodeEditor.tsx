import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import type { BoardType } from '../board'
import { BOARDS } from '../board'
import { compile } from '../arduino/lang'
import type { CodeError } from '../arduino/lang'
import { CONST_WORDS, FLOW_WORDS, FUNC_WORDS, TYPE_WORDS, WORD_GROUPS, WORDS, suggestions } from '../arduino/words'
import type { Word } from '../arduino/words'
import type { CodeView } from '../runtime'
import { useCircuit } from '../store'
import LibraryManager from './LibraryManager'

// ======================================================================
// ✍️ The typed-code editor: write real Arduino code, check it, upload it, and step through it.
// ======================================================================

const LH = 20 // line height (px)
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
  serial: string[]
  stepping: boolean
  onStepping: (on: boolean) => void
  onStep: () => void
  onSwitch?: () => void // back to blocks (Free Build and block missions only)
  onClose: () => void
}

type Tab = 'code' | 'serial' | 'words' | 'libs'

export default function CodeEditor({ board, code, onChange, view, running, serial, stepping, onStepping, onStep, onSwitch, onClose }: Props) {
  const [tab, setTab] = useState<Tab>('code')
  const [libWanted, setLibWanted] = useState<string | null>(null) // a library the code asked for
  const area = useRef<HTMLTextAreaElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const caret = useRef<number | null>(null) // where to put the cursor after our own edits
  const [cursor, setCursor] = useState(0)
  const [focused, setFocused] = useState(false)
  const [verified, setVerified] = useState<{ code: string; error: CodeError | null; warnings: CodeError[] } | null>(null)
  const [group, setGroup] = useState<Word['group']>('Shape')
  const serialEnd = useRef<HTMLDivElement>(null)

  const lines = useMemo(() => colourCode(code), [code])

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

  const edit = (next: string, at: number) => {
    if (running) return // 🔒 the code is locked while the board runs it
    caret.current = at
    setCursor(at)
    onChange(next)
  }

  // the word being typed just before the cursor, and what it could become
  const before = code.slice(0, cursor)
  const typing = before.match(/[#A-Za-z_][\w.]*$/)?.[0] ?? ''
  const ideas = tab === 'code' && focused && !running ? suggestions(typing) : []

  const complete = (insert: string) => {
    const start = cursor - typing.length
    const indent = before.slice(before.lastIndexOf('\n') + 1).match(/^\s*/)![0]
    const text = insert.replace(/\n/g, '\n' + indent)
    let at = start + text.length
    if (text.includes('()')) at = start + text.indexOf('()') + 1
    else if (text.includes(`\n${indent}  \n`)) at = start + text.indexOf(`\n${indent}  \n`) + indent.length + 3
    edit(code.slice(0, start) + text + code.slice(cursor), at)
    area.current?.focus()
  }

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (running) return
    const t = e.currentTarget
    const s = t.selectionStart
    const end = t.selectionEnd
    const lineStart = code.lastIndexOf('\n', s - 1) + 1
    const indent = code.slice(lineStart, s).match(/^\s*/)![0]
    if (e.key === 'Tab') {
      e.preventDefault()
      if (ideas.length && !e.shiftKey) return complete(ideas[0].insert)
      edit(code.slice(0, s) + '  ' + code.slice(end), s + 2)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const prevChar = code.slice(lineStart, s).trimEnd().slice(-1)
      const more = prevChar === '{' ? '  ' : ''
      // typing Enter between { and } opens a nice empty line
      if (prevChar === '{' && code[end] === '}') {
        const ins = '\n' + indent + more + '\n' + indent
        return edit(code.slice(0, s) + ins + code.slice(end), s + 1 + indent.length + more.length)
      }
      const ins = '\n' + indent + more
      edit(code.slice(0, s) + ins + code.slice(end), s + ins.length)
    } else if (e.key === '}' && /^\s+$/.test(code.slice(lineStart, s)) && indent.length >= 2) {
      e.preventDefault()
      const ins = indent.slice(2) + '}'
      edit(code.slice(0, lineStart) + ins + code.slice(end), lineStart + ins.length)
    }
  }

  const verify = () => {
    const c = compile(code, useCircuit.getState().libraries)
    setVerified(c.ok ? { code, error: null, warnings: c.warnings } : { code, error: c.error, warnings: [] })
  }
  const check = verified?.code === code ? verified : null

  // 🐞 check the code by itself, a moment after the typing stops
  useEffect(() => {
    if (running) return
    const t = setTimeout(() => {
      const c = compile(code, useCircuit.getState().libraries)
      setVerified(c.ok ? { code, error: null, warnings: c.warnings } : { code, error: c.error, warnings: [] })
    }, 600)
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
  const err = blankPage && !running ? null : (view.error ?? view.runError ?? keptErr ?? check?.error ?? null)
  const showRun = running && !view.error
  const activeLine = showRun && view.line > 0 ? view.line : 0
  const warnings = (running ? view.warnings : check?.warnings) ?? []

  const def = board ? BOARDS[board] : null

  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-3xl border-4 border-indigo-300 bg-indigo-50 shadow-lg">
      {/* tabs */}
      <div className="flex items-center gap-1 border-b-2 border-indigo-200 bg-indigo-100 px-2 py-1.5">
        {onSwitch && (
          <button
            onClick={onSwitch}
            disabled={running}
            title={running ? 'Press ⏹ Stop first' : 'Build with blocks instead'}
            className="rounded-full px-2 py-1 text-sm font-extrabold text-indigo-700 hover:bg-indigo-200 disabled:opacity-40"
          >
            🧩 Blocks
          </button>
        )}
        {(
          [
            ['code', '📄 Code'],
            ['serial', '🖥️ Serial'],
            ['words', '📖 Words'],
            ['libs', '📚 Libraries'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`rounded-full px-2 py-1 text-sm font-extrabold ${tab === k ? 'bg-indigo-500 text-white' : 'text-indigo-700 hover:bg-indigo-200'}`}
          >
            {label}
          </button>
        ))}
        <span className={`ml-auto text-xs font-extrabold ${running ? 'text-green-600' : 'text-slate-500'}`}>{running ? '● running' : '○ stopped'}</span>
        <button onClick={onClose} title="Hide the code" className="ml-1 rounded-full px-2 font-extrabold text-slate-500 hover:bg-indigo-200">
          ✕
        </button>
      </div>

      {!board && <p className="bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">Add an Arduino or ESP32 to the board, wire it up, then press ▶ Start to run your code.</p>}

      {tab === 'code' && (
        <>
          {/* the toolbar, like the Arduino IDE: ✓ verify, ➜ upload, plus 👣 step */}
          <div className="flex flex-wrap items-center gap-1.5 border-b-2 border-indigo-200 px-2 py-1.5">
            <button
              onClick={verify}
              title="Check my code for mistakes"
              className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-emerald-700 shadow-sm hover:bg-emerald-50"
            >
              ✓ Check
            </button>
            <button
              onClick={() => onStepping(!stepping)}
              title="Run one line at a time"
              className={`rounded-full px-3 py-1 text-xs font-extrabold shadow-sm ${stepping ? 'bg-yellow-300 text-slate-900' : 'bg-white text-amber-700 hover:bg-amber-50'}`}
            >
              👣 Step mode {stepping ? 'ON' : 'off'}
            </button>
            {stepping && (
              <button
                onClick={onStep}
                disabled={!running || !!err}
                className="rounded-full bg-amber-500 px-3 py-1 text-xs font-extrabold text-white shadow hover:bg-amber-400 disabled:opacity-40"
              >
                Next line ➜
              </button>
            )}
          </div>

          {/* the code itself: coloured layer behind a see-through text box */}
          <div className="relative min-h-0 flex-1 overflow-hidden bg-slate-900">
            <div ref={layer} className={`pointer-events-none absolute inset-0 overflow-hidden ${running ? 'opacity-80' : ''}`}>
              <div style={{ paddingTop: PAD, paddingBottom: PAD }} className="font-mono text-[13px]">
                {lines.map((parts, i) => {
                  const n = i + 1
                  const isErr = err?.line === n
                  const isRun = activeLine === n
                  const isWarn = warnings.some((w) => w.line === n)
                  return (
                    <div
                      key={i}
                      style={{ height: LH, lineHeight: `${LH}px` }}
                      className={`flex ${isErr ? 'bg-rose-500/40 shadow-[inset_3px_0_0_#f43f5e]' : isRun ? (view.waitMs ? 'bg-sky-400/25' : 'bg-yellow-400/30') : isWarn ? 'bg-amber-400/15' : ''}`}
                    >
                      <span className={`w-9 shrink-0 select-none pr-2 text-right ${isErr ? 'text-rose-300' : isRun ? 'text-yellow-300' : 'text-slate-600'}`}>
                        {isErr ? '🐞' : isRun ? '➜' : n}
                      </span>
                      <span className={`whitespace-pre ${isErr ? 'underline decoration-rose-400 decoration-wavy underline-offset-4' : ''}`}>
                        {parts.map((p, j) => (
                          <span key={j} className={p.cls}>
                            {p.text}
                          </span>
                        ))}
                      </span>
                      {isErr && <span className="ml-3 shrink-0 whitespace-pre font-sans text-[11px] font-extrabold text-rose-300">◀ 🐞 fix me</span>}
                    </div>
                  )
                })}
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
                setCursor(e.target.selectionStart)
                onChange(e.target.value)
              }}
              onKeyDown={onKey}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onKeyUp={(e) => setCursor(e.currentTarget.selectionStart)}
              onClick={(e) => setCursor(e.currentTarget.selectionStart)}
              onScroll={(e) => {
                if (layer.current) {
                  layer.current.scrollTop = e.currentTarget.scrollTop
                  layer.current.scrollLeft = e.currentTarget.scrollLeft
                }
              }}
              style={{ lineHeight: `${LH}px`, paddingTop: PAD, paddingBottom: PAD, paddingLeft: 36 }}
              className={`absolute inset-0 h-full w-full resize-none overflow-auto whitespace-pre bg-transparent font-mono text-[13px] text-transparent outline-none selection:bg-sky-500/40 ${
                running ? 'cursor-default caret-transparent' : 'caret-yellow-300'
              }`}
            />
            {running && (
              <div className="pointer-events-none absolute right-2 top-2 rounded-full bg-slate-700/90 px-3 py-1 text-[11px] font-extrabold text-slate-100 shadow">
                🔒 Press ⏹ Stop to change your code
              </div>
            )}
          </div>

          {/* typing suggestions */}
          {ideas.length > 0 && (
            <div className="flex flex-wrap items-center gap-1 border-t-2 border-indigo-200 bg-white px-2 py-1">
              <span className="text-[11px] font-bold text-slate-400">Tab ↹</span>
              {ideas.map((s) => (
                <button
                  key={s.word}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    complete(s.insert)
                  }}
                  title={s.meaning}
                  className="rounded-lg bg-emerald-100 px-2 py-0.5 font-mono text-xs font-bold text-emerald-800 hover:bg-emerald-200"
                >
                  {s.word}
                </button>
              ))}
            </div>
          )}

          {/* what is happening: mistakes, the line that just ran, the variables */}
          <div className="max-h-44 overflow-y-auto border-t-2 border-indigo-200 px-2 py-1.5 text-xs">
            {err ? (
              <Bubble tone="red" title={`🐞 Mistake on line ${err.line}`}>
                <span className="block">💡 How to fix it: {err.msg}</span>
                {(() => {
                  const fix = fixFor(err, code)
                  return fix ? (
                    <span className="mt-1 block">
                      Try this:{' '}
                      <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[12px] text-emerald-700">{fix}</code>
                    </span>
                  ) : null
                })()}
                {!running && (
                  <button onClick={() => goToLine(err.line)} className="mt-1 mr-1 rounded-full bg-rose-500 px-3 py-1 text-xs font-extrabold text-white shadow hover:bg-rose-600">
                    ➜ Go to line {err.line}
                  </button>
                )}
                {err.library && (
                  <button
                    onClick={() => {
                      setLibWanted(err.library ?? null)
                      setTab('libs')
                    }}
                    className="mt-1 block rounded-full bg-indigo-500 px-3 py-1 text-xs font-extrabold text-white shadow hover:bg-indigo-600"
                  >
                    📚 Open Libraries
                  </button>
                )}
                {running && <span className="block pt-1 text-rose-500">The board stopped. Press ⏹ Stop, fix the red line, then press ▶ Start again.</span>}
              </Bubble>
            ) : blankPage && !running ? (
              <Bubble tone="green" title="✍️ Your page is ready!">Start typing. Every sketch begins with  void setup() {'{ }'}  and  void loop() {'{ }'}</Bubble>
            ) : check && !running ? (
              <Bubble tone="green" title="✓ No mistakes found!">Press ▶ Start to send it to the board.</Bubble>
            ) : showRun && view.say ? (
              <Bubble tone={stepping ? 'yellow' : 'slate'} title={view.ran > 0 ? `Line ${view.ran}` : 'Ready'}>
                {view.say}
              </Bubble>
            ) : showRun && stepping ? (
              <Bubble tone="yellow" title="👣 Step mode">Tap “Next line ➜” to run the code one line at a time.</Bubble>
            ) : !running ? (
              <p className="font-bold text-slate-500">Write your code, tap ✓ Check, then press ▶ Start to upload it to the board.</p>
            ) : null}
            {!err &&
              warnings.map((w) => (
                <Bubble key={w.line + w.msg} tone="yellow" title={`⚠️ Line ${w.line}`}>
                  {w.msg}
                </Bubble>
              ))}
            {showRun && view.weakPins.length > 0 && (
              <Bubble tone="yellow" title="💡 Very dim?">
                Pin {view.weakPins[0].replace(/^D/, '')} is not an OUTPUT, so it only gives a trickle. Add pinMode({view.weakPins[0].replace(/^D/, '')}, OUTPUT); in setup().
              </Bubble>
            )}
            {showRun && view.vars.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-1">
                <span className="font-bold text-slate-500">📦</span>
                {view.vars.map((v) => (
                  <span key={v.name + v.local} className={`rounded-lg px-1.5 py-0.5 font-mono font-bold ${v.local ? 'bg-violet-100 text-violet-800' : 'bg-orange-100 text-orange-800'}`}>
                    {v.name} = {v.value}
                  </span>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {tab === 'serial' && (
        <div className="min-h-0 flex-1 overflow-y-auto bg-slate-900 p-3 font-mono text-sm text-green-300">
          <p className="mb-2 font-sans text-xs font-bold text-slate-400">Serial Monitor: what your board prints with Serial.print and Serial.println. {running ? '' : 'Press ▶ Start to run.'}</p>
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

function Bubble({ tone, title, children }: { tone: 'red' | 'green' | 'blue' | 'yellow' | 'slate'; title: string; children: ReactNode }) {
  const c = {
    red: 'bg-rose-100 text-rose-800 border-rose-300',
    green: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    blue: 'bg-sky-100 text-sky-800 border-sky-300',
    yellow: 'bg-amber-100 text-amber-900 border-amber-300',
    slate: 'bg-white text-slate-700 border-slate-200',
  }[tone]
  return (
    <div className={`mb-1 rounded-xl border-2 px-2 py-1 font-bold ${c}`}>
      <span className="mr-1 font-extrabold">{title}:</span>
      {children}
    </div>
  )
}
