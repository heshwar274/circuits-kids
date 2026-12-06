import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { BOARDS } from '../board'
import type { BoardType } from '../board'
import {
  cloneStmt,
  insertStmt,
  locate,
  moveStmt,
  newId,
  programToCode,
  removeStmt,
  scanProgram,
  updateStmt,
} from '../program'
import type { CmpOp, Cond, MathOp, Program, Slot, Stmt, StmtType, Value } from '../program'

// ======================================================================
// The 🧩 Code panel: build a program from blocks, see it as real code, and read the Serial Monitor.
// Tap a block on the shelf to add it where the green line is (or drag it into place).
// ======================================================================

type Props = {
  board: BoardType | null // the board on the circuit (null = none yet)
  program: Program
  onChange: (p: Program) => void
  serial: string[]
  running: boolean
  phoneLink: 'wifi' | 'bluetooth'
  onClose: () => void
  onTypeCode?: () => void // switch to ✍️ typing real code
}

type Category = { name: string; emoji: string; color: string; types: StmtType[] }

const STYLE: Record<StmtType, string> = {
  write: 'bg-sky-200 border-sky-400',
  pwm: 'bg-sky-200 border-sky-400',
  wait: 'bg-amber-200 border-amber-400',
  repeat: 'bg-amber-200 border-amber-400',
  if: 'bg-emerald-200 border-emerald-400',
  set: 'bg-orange-200 border-orange-400',
  change: 'bg-orange-200 border-orange-400',
  print: 'bg-slate-200 border-slate-400',
  tone: 'bg-pink-200 border-pink-400',
  noTone: 'bg-pink-200 border-pink-400',
  servo: 'bg-teal-200 border-teal-400',
  lcd: 'bg-lime-200 border-lime-400',
  lcdClear: 'bg-lime-200 border-lime-400',
  phoneShow: 'bg-cyan-200 border-cyan-400',
  phoneNotify: 'bg-cyan-200 border-cyan-400',
}

const CATEGORIES: Category[] = [
  { name: 'Pins', emoji: '💡', color: 'bg-sky-200', types: ['write', 'pwm'] },
  { name: 'Wait & repeat', emoji: '⏱️', color: 'bg-amber-200', types: ['wait', 'repeat'] },
  { name: 'Decide', emoji: '🤔', color: 'bg-emerald-200', types: ['if'] },
  { name: 'Variables', emoji: '📦', color: 'bg-orange-200', types: ['set', 'change'] },
  { name: 'Serial', emoji: '🖥️', color: 'bg-slate-200', types: ['print'] },
  { name: 'Sound', emoji: '🎵', color: 'bg-pink-200', types: ['tone', 'noTone'] },
  { name: 'Servo', emoji: '🦾', color: 'bg-teal-200', types: ['servo'] },
  { name: 'Screen', emoji: '📺', color: 'bg-lime-200', types: ['lcd', 'lcdClear'] },
  { name: 'Phone', emoji: '📱', color: 'bg-cyan-200', types: ['phoneShow', 'phoneNotify'] },
]

const SHELF_LABEL: Record<StmtType, string> = {
  write: 'turn pin ON / OFF',
  pwm: 'set brightness (dim)',
  wait: 'wait … seconds',
  repeat: 'repeat … times',
  if: 'if … then … else',
  set: 'set variable to …',
  change: 'change variable by …',
  print: 'print to Serial Monitor',
  tone: 'play a note',
  noTone: 'stop the sound',
  servo: 'turn servo to angle',
  lcd: 'show text on screen',
  lcdClear: 'clear the screen',
  phoneShow: 'send a value to the phone',
  phoneNotify: 'send a phone alert',
}

// a fresh block of each kind, with sensible pins for this board
function template(t: StmtType, board: BoardType, vars: string[]): Stmt {
  const b = BOARDS[board]
  const pin = board === 'esp32' ? 'D2' : 'D13'
  const pwm = board === 'esp32' ? 'D2' : 'D9'
  const analog = b.analog[0]
  const id = newId()
  const n = (x: number): Value => ({ k: 'num', n: x })
  const v = vars[0] ?? 'count'
  switch (t) {
    case 'write':
      return { id, t, pin, on: true }
    case 'pwm':
      return { id, t, pin: pwm, value: n(128) }
    case 'wait':
      return { id, t, secs: n(1) }
    case 'repeat':
      return { id, t, times: n(3), body: [] }
    case 'if':
      return { id, t, cond: { k: 'cmp', a: { k: 'analog', pin: analog }, op: '>', b: n(500) }, body: [], else: [] }
    case 'set':
      return { id, t, name: v, a: n(0), op: null, b: n(1) }
    case 'change':
      return { id, t, name: v, by: n(1) }
    case 'print':
      return { id, t, text: 'Hello!', value: null }
    case 'tone':
      return { id, t, pin: board === 'esp32' ? 'D25' : 'D8', freq: n(440) }
    case 'noTone':
      return { id, t, pin: board === 'esp32' ? 'D25' : 'D8' }
    case 'servo':
      return { id, t, pin: board === 'esp32' ? 'D18' : 'D9', angle: n(90) }
    case 'lcd':
      return { id, t, line: 1, text: 'Hello!', value: null }
    case 'lcdClear':
      return { id, t }
    case 'phoneShow':
      return { id, t, label: 'Temperature', value: { k: 'temp', pin: analog } }
    case 'phoneNotify':
      return { id, t, text: 'Water me! 🌱' }
  }
}

// ---------- small form controls ----------
const field = 'rounded-md border border-black/10 bg-white/90 px-1 py-0.5 text-xs font-bold text-slate-700'

function PinSelect({ value, pins, onChange }: { value: string; pins: string[]; onChange: (p: string) => void }) {
  const list = pins.includes(value) ? pins : [value, ...pins]
  return (
    <select className={field} value={value} onChange={(e) => onChange(e.target.value)}>
      {list.map((p) => (
        <option key={p} value={p}>
          {p.startsWith('D') ? p.slice(1) : p}
        </option>
      ))}
    </select>
  )
}

function NumInput({ value, onChange, w = 'w-14' }: { value: number; onChange: (n: number) => void; w?: string }) {
  const [text, setText] = useState(String(value))
  // when the value changes from outside, show it (React's "adjust state while rendering" pattern)
  const [shown, setShown] = useState(value)
  if (shown !== value) {
    setShown(value)
    setText(String(value))
  }
  return (
    <input
      className={`${field} ${w}`}
      type="number"
      value={text}
      onChange={(e) => {
        setText(e.target.value)
        const n = Number(e.target.value)
        if (e.target.value !== '' && Number.isFinite(n)) onChange(n)
      }}
    />
  )
}

function TextInput({ value, onChange, w = 'w-24' }: { value: string; onChange: (t: string) => void; w?: string }) {
  return <input className={`${field} ${w}`} value={value} maxLength={24} onChange={(e) => onChange(e.target.value)} />
}

type Ctx = { board: BoardType; vars: string[] }

const VALUE_KINDS: { k: Value['k']; label: string; esp?: boolean }[] = [
  { k: 'num', label: 'number' },
  { k: 'var', label: 'variable' },
  { k: 'analog', label: 'read analog pin' },
  { k: 'digital', label: 'read digital pin' },
  { k: 'temp', label: 'temperature °C' },
  { k: 'dist', label: 'distance cm' },
  { k: 'random', label: 'random number' },
  { k: 'time', label: 'seconds running' },
  { k: 'phoneSlider', label: 'phone slider', esp: true },
  { k: 'humidity', label: '💧 humidity % (DHT11)' },
  { k: 'dhtTemp', label: '🌡️ DHT temperature °C' },
  { k: 'irButton', label: '📺 remote button' },
  { k: 'keypad', label: '🔢 keypad code' },
  { k: 'card', label: '💳 card number' },
  { k: 'steps', label: '👟 steps counted' },
]

function defaultValue(k: Value['k'], ctx: Ctx): Value {
  const b = BOARDS[ctx.board]
  switch (k) {
    case 'num':
      return { k, n: 0 }
    case 'var':
      return { k, name: ctx.vars[0] ?? 'count' }
    case 'analog':
    case 'temp':
      return { k, pin: b.analog[0] }
    case 'dist':
      return ctx.board === 'esp32' ? { k, trig: 'D5', echo: 'D18' } : { k, trig: 'D9', echo: 'D10' }
    case 'digital':
      return { k, pin: b.digital[0] }
    case 'random':
      return { k, min: 1, max: 10 }
    case 'time':
      return { k }
    case 'phoneSlider':
      return { k, name: 'Speed' }
    case 'humidity':
    case 'dhtTemp':
    case 'irButton':
      return { k, pin: ctx.board === 'esp32' ? 'D4' : k === 'irButton' ? 'D11' : 'D2' }
    case 'keypad':
    case 'card':
    case 'steps':
      return { k }
  }
}

function ValueEdit({ value, onChange, ctx }: { value: Value; onChange: (v: Value) => void; ctx: Ctx }) {
  const b = BOARDS[ctx.board]
  return (
    <span className="inline-flex items-center gap-1 rounded-lg bg-white/60 px-1 py-0.5">
      <select className={field} value={value.k} onChange={(e) => onChange(defaultValue(e.target.value as Value['k'], ctx))}>
        {VALUE_KINDS.filter((o) => !o.esp || ctx.board === 'esp32').map((o) => (
          <option key={o.k} value={o.k}>
            {o.label}
          </option>
        ))}
      </select>
      {value.k === 'num' && <NumInput value={value.n} onChange={(n) => onChange({ k: 'num', n })} />}
      {value.k === 'var' && (
        <select className={field} value={value.name} onChange={(e) => onChange({ k: 'var', name: e.target.value })}>
          {[...new Set([value.name, ...ctx.vars])].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      )}
      {(value.k === 'analog' || value.k === 'temp') && (
        <PinSelect value={value.pin} pins={b.analog} onChange={(pin) => onChange({ ...value, pin })} />
      )}
      {value.k === 'dist' && (
        <>
          trig
          <PinSelect value={value.trig} pins={b.digital} onChange={(trig) => onChange({ ...value, trig })} />
          echo
          <PinSelect value={value.echo} pins={b.digital} onChange={(echo) => onChange({ ...value, echo })} />
        </>
      )}
      {value.k === 'digital' && <PinSelect value={value.pin} pins={b.digital} onChange={(pin) => onChange({ k: 'digital', pin })} />}
      {(value.k === 'humidity' || value.k === 'dhtTemp' || value.k === 'irButton') && (
        <>
          on
          <PinSelect value={value.pin} pins={b.digital} onChange={(pin) => onChange({ ...value, pin })} />
        </>
      )}
      {value.k === 'random' && (
        <>
          <NumInput value={value.min} onChange={(min) => onChange({ ...value, min })} w="w-12" />
          to
          <NumInput value={value.max} onChange={(max) => onChange({ ...value, max })} w="w-12" />
        </>
      )}
      {value.k === 'phoneSlider' && <TextInput value={value.name} onChange={(name) => onChange({ k: 'phoneSlider', name })} w="w-20" />}
    </span>
  )
}

const COND_KINDS: { k: Cond['k']; label: string; esp?: boolean }[] = [
  { k: 'cmp', label: 'compare' },
  { k: 'pressed', label: 'button pressed on pin' },
  { k: 'high', label: 'pin is HIGH' },
  { k: 'phoneSwitch', label: 'phone switch is ON', esp: true },
  { k: 'phoneHold', label: 'phone button held', esp: true },
]

function CondEdit({ cond, onChange, ctx }: { cond: Cond; onChange: (c: Cond) => void; ctx: Ctx }) {
  const b = BOARDS[ctx.board]
  const make = (k: Cond['k']): Cond => {
    if (k === 'cmp') return { k, a: defaultValue('analog', ctx), op: '>', b: { k: 'num', n: 500 } }
    if (k === 'pressed') return { k, pin: 'D2' }
    if (k === 'high') return { k, pin: b.digital[1] ?? 'D2' }
    if (k === 'phoneSwitch') return { k, name: 'Light' }
    return { k: 'phoneHold', name: 'Forward' }
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <select className={field} value={cond.k} onChange={(e) => onChange(make(e.target.value as Cond['k']))}>
        {COND_KINDS.filter((o) => !o.esp || ctx.board === 'esp32').map((o) => (
          <option key={o.k} value={o.k}>
            {o.label}
          </option>
        ))}
      </select>
      {cond.k === 'cmp' && (
        <>
          <ValueEdit value={cond.a} onChange={(a) => onChange({ ...cond, a })} ctx={ctx} />
          <select className={field} value={cond.op} onChange={(e) => onChange({ ...cond, op: e.target.value as CmpOp })}>
            {(['<', '>', '=', '≠'] as CmpOp[]).map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
          <ValueEdit value={cond.b} onChange={(bb) => onChange({ ...cond, b: bb })} ctx={ctx} />
        </>
      )}
      {(cond.k === 'pressed' || cond.k === 'high') && (
        <PinSelect value={cond.pin} pins={b.digital} onChange={(pin) => onChange({ ...cond, pin })} />
      )}
      {(cond.k === 'phoneSwitch' || cond.k === 'phoneHold') && (
        <TextInput value={cond.name} onChange={(name) => onChange({ ...cond, name })} w="w-20" />
      )}
    </span>
  )
}

// ---------- the editor ----------
export default function CodePanel({ board, program, onChange, serial, running, phoneLink, onClose, onTypeCode }: Props) {
  const [tab, setTab] = useState<'blocks' | 'code' | 'serial'>('blocks')
  const [cat, setCat] = useState(0)
  const [cursor, setCursor] = useState<{ slot: Slot; index: number } | null>(null)
  const [dragOver, setDragOver] = useState<string | null>(null)
  const b = board ?? 'arduino'
  const info = useMemo(() => scanProgram(program), [program])
  const ctx: Ctx = { board: b, vars: info.vars }
  const cats = CATEGORIES.filter((c) => c.name !== 'Phone' || b === 'esp32')
  const category = cats[Math.min(cat, cats.length - 1)]

  // where tapped blocks go: the chosen spot, or the end of the loop
  const target = cursor ?? { slot: { parent: 'loop', part: 'body' } as Slot, index: program.loop.length }
  const slotKey = (s: Slot, i: number) => `${s.parent}/${s.part}/${i}`

  const add = (t: StmtType) => {
    const stmt = template(t, b, info.vars)
    onChange(insertStmt(program, target.slot, target.index, stmt))
    setCursor({ slot: target.slot, index: target.index + 1 })
  }

  const dropAt = (slot: Slot, index: number, data: string) => {
    setDragOver(null)
    if (data.startsWith('new:')) {
      const stmt = template(data.slice(4) as StmtType, b, info.vars)
      onChange(insertStmt(program, slot, index, stmt))
      setCursor({ slot, index: index + 1 })
    } else if (data.startsWith('move:')) {
      onChange(moveStmt(program, data.slice(5), slot, index))
    }
  }

  const update = (id: string, patch: Partial<Stmt>) => onChange(updateStmt(program, id, patch))
  const remove = (id: string) => {
    onChange(removeStmt(program, id))
    setCursor(null)
  }
  const nudge = (id: string, by: number) => {
    const at = locate(program, id)
    if (!at) return
    onChange(moveStmt(program, id, at.slot, at.index + (by > 0 ? 2 : -1)))
  }
  const duplicate = (s: Stmt) => {
    const at = locate(program, s.id)
    if (at) onChange(insertStmt(program, at.slot, at.index + 1, cloneStmt(s)))
  }

  // a thin gap between blocks: tap it to choose where new blocks go, or drop a block on it
  const renderGap = (slot: Slot, index: number) => {
    const k = slotKey(slot, index)
    const isCursor = cursor ? slotKey(cursor.slot, cursor.index) === k : slotKey(target.slot, target.index) === k
    return (
      <div
        key={`gap-${k}`}
        onClick={() => setCursor({ slot, index })}
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(k)
        }}
        onDragLeave={() => setDragOver((d) => (d === k ? null : d))}
        onDrop={(e) => {
          e.preventDefault()
          dropAt(slot, index, e.dataTransfer.getData('text/plain'))
        }}
        className={`cursor-pointer rounded transition-all ${
          dragOver === k ? 'my-1 h-6 bg-green-300' : isCursor ? 'my-0.5 h-1.5 bg-green-500' : 'h-2 hover:bg-green-200'
        }`}
        title="Tap: new blocks go here"
      />
    )
  }

  const renderList = (list: Stmt[], slot: Slot) => (
    <div>
      {renderGap(slot, 0)}
      {list.map((s, i) => (
        <div key={s.id}>
          {renderBlock(s)}
          {renderGap(slot, i + 1)}
        </div>
      ))}
      {list.length === 0 && (
        <p onClick={() => setCursor({ slot, index: 0 })} className="cursor-pointer px-2 pb-1 text-xs font-bold italic text-slate-500">
          (empty: tap here, then tap a block on the shelf)
        </p>
      )}
    </div>
  )

  const renderBlock = (s: Stmt) => {
    const pins = BOARDS[b].digital
    let body: ReactNode = null
    switch (s.t) {
      case 'write':
        body = (
          <>
            turn pin <PinSelect value={s.pin} pins={pins} onChange={(pin) => update(s.id, { pin })} />
            <button
              onClick={() => update(s.id, { on: !s.on })}
              className={`rounded-md px-2 py-0.5 text-xs font-extrabold text-white ${s.on ? 'bg-green-500' : 'bg-rose-500'}`}
            >
              {s.on ? 'ON' : 'OFF'}
            </button>
          </>
        )
        break
      case 'pwm':
        body = (
          <>
            set brightness of pin <PinSelect value={s.pin} pins={BOARDS[b].pwm} onChange={(pin) => update(s.id, { pin })} /> to
            <ValueEdit value={s.value} onChange={(value) => update(s.id, { value })} ctx={ctx} />
            <span className="text-[10px] text-slate-500">(0–255)</span>
          </>
        )
        break
      case 'wait':
        body = (
          <>
            wait <ValueEdit value={s.secs} onChange={(secs) => update(s.id, { secs })} ctx={ctx} /> seconds
          </>
        )
        break
      case 'repeat':
        body = (
          <>
            repeat <ValueEdit value={s.times} onChange={(times) => update(s.id, { times })} ctx={ctx} /> times
          </>
        )
        break
      case 'if':
        body = (
          <>
            if <CondEdit cond={s.cond} onChange={(cond) => update(s.id, { cond })} ctx={ctx} />
          </>
        )
        break
      case 'set':
        body = (
          <>
            set <TextInput value={s.name} onChange={(name) => update(s.id, { name: name.replace(/[^A-Za-z0-9_]/g, '') || 'x' })} w="w-16" /> to
            <ValueEdit value={s.a} onChange={(a) => update(s.id, { a })} ctx={ctx} />
            <select className={field} value={s.op ?? ''} onChange={(e) => update(s.id, { op: (e.target.value || null) as MathOp | null })}>
              <option value="">·</option>
              {(['+', '−', '×', '÷'] as MathOp[]).map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
            {s.op && <ValueEdit value={s.b} onChange={(bb) => update(s.id, { b: bb })} ctx={ctx} />}
          </>
        )
        break
      case 'change':
        body = (
          <>
            change{' '}
            <select className={field} value={s.name} onChange={(e) => update(s.id, { name: e.target.value })}>
              {[...new Set([s.name, ...info.vars])].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>{' '}
            by <ValueEdit value={s.by} onChange={(by) => update(s.id, { by })} ctx={ctx} />
          </>
        )
        break
      case 'print':
      case 'lcd':
        body = (
          <>
            {s.t === 'print' ? 'print' : 'screen line'}
            {s.t === 'lcd' && (
              <select className={field} value={s.line} onChange={(e) => update(s.id, { line: Number(e.target.value) as 1 | 2 })}>
                <option value={1}>1</option>
                <option value={2}>2</option>
              </select>
            )}
            {s.t === 'lcd' && 'shows'}
            <TextInput value={s.text} onChange={(text) => update(s.id, { text })} />
            {s.value ? (
              <>
                <ValueEdit value={s.value} onChange={(value) => update(s.id, { value })} ctx={ctx} />
                <button onClick={() => update(s.id, { value: null })} className="text-xs font-bold text-slate-500" title="remove the value">
                  −
                </button>
              </>
            ) : (
              <button
                onClick={() => update(s.id, { value: defaultValue('analog', ctx) })}
                className="rounded-md bg-white/70 px-1.5 text-xs font-extrabold text-slate-600"
                title="add a value after the text"
              >
                + value
              </button>
            )}
          </>
        )
        break
      case 'tone':
        body = (
          <>
            play note on pin <PinSelect value={s.pin} pins={pins} onChange={(pin) => update(s.id, { pin })} />
            <ValueEdit value={s.freq} onChange={(freq) => update(s.id, { freq })} ctx={ctx} /> Hz
          </>
        )
        break
      case 'noTone':
        body = (
          <>
            stop the sound on pin <PinSelect value={s.pin} pins={pins} onChange={(pin) => update(s.id, { pin })} />
          </>
        )
        break
      case 'servo':
        body = (
          <>
            turn servo on pin <PinSelect value={s.pin} pins={pins} onChange={(pin) => update(s.id, { pin })} /> to
            <ValueEdit value={s.angle} onChange={(angle) => update(s.id, { angle })} ctx={ctx} />°
          </>
        )
        break
      case 'lcdClear':
        body = <>clear the screen</>
        break
      case 'phoneShow':
        body = (
          <>
            send to phone <TextInput value={s.label} onChange={(label) => update(s.id, { label })} w="w-20" /> =
            <ValueEdit value={s.value} onChange={(value) => update(s.id, { value })} ctx={ctx} />
          </>
        )
        break
      case 'phoneNotify':
        body = (
          <>
            phone alert <TextInput value={s.text} onChange={(text) => update(s.id, { text })} w="w-32" />
          </>
        )
        break
    }
    const container = s.t === 'repeat' || s.t === 'if'
    return (
      <div
        draggable
        onDragStart={(e) => {
          e.stopPropagation()
          e.dataTransfer.setData('text/plain', `move:${s.id}`)
        }}
        className={`rounded-xl border-2 ${STYLE[s.t]} shadow-sm`}
      >
        <div className="flex flex-wrap items-center gap-1 px-2 py-1 text-xs font-extrabold text-slate-800">
          <span className="cursor-grab text-slate-500" title="Drag to move">
            ⠿
          </span>
          {body}
          <span className="ml-auto flex shrink-0 gap-0.5">
            <button onClick={() => nudge(s.id, -1)} title="Move up" className="rounded px-1 hover:bg-white/60">
              ↑
            </button>
            <button onClick={() => nudge(s.id, 1)} title="Move down" className="rounded px-1 hover:bg-white/60">
              ↓
            </button>
            <button onClick={() => duplicate(s)} title="Copy" className="rounded px-1 hover:bg-white/60">
              ⧉
            </button>
            <button onClick={() => remove(s.id)} title="Delete" className="rounded px-1 text-rose-600 hover:bg-white/60">
              ✕
            </button>
          </span>
        </div>
        {container && (
          <div className="mb-1 ml-4 mr-1 rounded-lg border-l-4 border-black/10 bg-white/50 px-1">
            {renderList(s.body, { parent: s.id, part: 'body' })}
          </div>
        )}
        {s.t === 'if' &&
          (s.else ? (
            <>
              <div className="flex items-center gap-2 px-2 text-xs font-extrabold text-slate-800">
                else
                <button onClick={() => update(s.id, { else: null })} className="text-[10px] font-bold text-slate-500">
                  (remove)
                </button>
              </div>
              <div className="mb-1 ml-4 mr-1 rounded-lg border-l-4 border-black/10 bg-white/50 px-1">
                {renderList(s.else, { parent: s.id, part: 'else' })}
              </div>
            </>
          ) : (
            <button onClick={() => update(s.id, { else: [] })} className="mb-1 ml-4 text-[10px] font-extrabold text-emerald-700">
              + else
            </button>
          ))}
      </div>
    )
  }

  const serialEnd = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (tab === 'serial') serialEnd.current?.scrollIntoView({ block: 'end' })
  }, [serial, tab])

  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-3xl border-4 border-indigo-300 bg-indigo-50 shadow-lg">
      <div className="flex items-center gap-1 border-b-2 border-indigo-200 bg-indigo-100 px-2 py-1.5">
        {(
          [
            ['blocks', '🧩 Blocks'],
            ['code', '📄 Code'],
            ['serial', '🖥️ Serial'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`rounded-full px-3 py-1 text-sm font-extrabold ${tab === k ? 'bg-indigo-500 text-white' : 'text-indigo-700 hover:bg-indigo-200'}`}
          >
            {label}
          </button>
        ))}
        {onTypeCode && (
          <button onClick={onTypeCode} title="Type real Arduino code instead" className="rounded-full px-2 py-1 text-xs font-extrabold text-indigo-500 hover:bg-indigo-200">
            ✍️ Type
          </button>
        )}
        <span className={`ml-auto text-xs font-extrabold ${running ? 'text-green-600' : 'text-slate-500'}`}>
          {running ? '● running' : '○ stopped'}
        </span>
        <button onClick={onClose} title="Hide the code" className="ml-1 rounded-full px-2 font-extrabold text-slate-500 hover:bg-indigo-200">
          ✕
        </button>
      </div>

      {!board && (
        <p className="bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
          Add an Arduino or ESP32 to the board, wire it up, then press ▶ Start to run your blocks.
        </p>
      )}

      {tab === 'blocks' && (
        <>
          {/* the block shelf */}
          <div className="border-b-2 border-indigo-200 px-2 py-1.5">
            <div className="flex flex-wrap gap-1">
              {cats.map((c, i) => (
                <button
                  key={c.name}
                  onClick={() => setCat(i)}
                  className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                    category === c ? `${c.color} ring-2 ring-indigo-400` : 'bg-white text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {c.emoji} {c.name}
                </button>
              ))}
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {category.types.map((t) => (
                <button
                  key={t}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', `new:${t}`)}
                  onClick={() => add(t)}
                  className={`rounded-xl border-2 px-2 py-1 text-xs font-extrabold text-slate-800 shadow-sm transition hover:-translate-y-0.5 ${STYLE[t]}`}
                  title="Tap to add at the green line, or drag into place"
                >
                  ＋ {SHELF_LABEL[t]}
                </button>
              ))}
            </div>
          </div>

          {/* the program */}
          <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
            <p className="text-xs font-extrabold uppercase tracking-wide text-indigo-700">▶ when the board starts (once)</p>
            <div className="rounded-xl border-2 border-dashed border-indigo-200 bg-white/60 px-1">
              {renderList(program.setup, { parent: 'setup', part: 'body' })}
            </div>
            <p className="mt-3 text-xs font-extrabold uppercase tracking-wide text-indigo-700">🔁 forever (again and again)</p>
            <div className="rounded-xl border-2 border-dashed border-indigo-200 bg-white/60 px-1">
              {renderList(program.loop, { parent: 'loop', part: 'body' })}
            </div>
            <p className="mt-2 text-[11px] font-bold text-slate-500">
              Tip: tap a gap to move the green line, then tap blocks on the shelf. Drag ⠿ to move a block. Changing blocks while running restarts the program.
            </p>
          </div>
        </>
      )}

      {tab === 'code' && (
        <div className="min-h-0 flex-1 overflow-auto bg-slate-900 p-3">
          <p className="mb-2 text-xs font-bold text-slate-400">
            This is the real Arduino code your blocks make. You could paste it into the Arduino IDE!
          </p>
          <pre className="whitespace-pre font-mono text-xs leading-5 text-green-300">{programToCode(program, b, phoneLink)}</pre>
        </div>
      )}

      {tab === 'serial' && (
        <div className="min-h-0 flex-1 overflow-y-auto bg-slate-900 p-3 font-mono text-sm text-green-300">
          <p className="mb-2 font-sans text-xs font-bold text-slate-400">
            Serial Monitor: what your board prints with the 🖥️ print block. {running ? '' : 'Press ▶ Start to run.'}
          </p>
          {serial.length === 0 ? <p className="text-slate-500">(nothing printed yet)</p> : serial.map((line, i) => <p key={i}>{line}</p>)}
          <div ref={serialEnd} />
        </div>
      )}
    </div>
  )
}
