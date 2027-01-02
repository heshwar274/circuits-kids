import { BOARDS } from '../board'
import type { BoardType } from '../board'
import { libraryFor } from '../libraries'

// ======================================================================
// Real Arduino code (the beginner part of C++), read by a friendly checker.
// tokenize → parse → check. Mistakes come back as short, kind messages a kid can act on.
// ======================================================================

// ---------- tokens ----------

type Tok =
  | { t: 'num'; v: number; int: boolean; line: number }
  | { t: 'str'; v: string; line: number }
  | { t: 'id'; v: string; line: number }
  | { t: 'op'; v: string; line: number }
  | { t: 'include'; v: string; line: number }
  | { t: 'define'; v: string; value: string; line: number }
  | { t: 'eof'; v: ''; line: number }

export type CodeError = { line: number; msg: string; library?: string } // library: a library to install
class Oops extends Error {
  line: number
  constructor(line: number, msg: string) {
    super(msg)
    this.line = line
  }
}

const OPS = ['++', '--', '+=', '-=', '*=', '/=', '%=', '==', '!=', '<=', '>=', '&&', '||', '<<', '>>', ...'+-*/%=<>!(){}[];,.&|^~?:']

function tokenize(src: string, comments: number[]): Tok[] {
  const toks: Tok[] = []
  let i = 0
  let line = 1
  while (i < src.length) {
    const c = src[i]
    if (c === '\n') {
      line++
      i++
      continue
    }
    if (/\s/.test(c)) {
      i++
      continue
    }
    if (src.startsWith('//', i)) {
      comments.push(line)
      while (i < src.length && src[i] !== '\n') i++
      continue
    }
    if (src.startsWith('/*', i)) {
      comments.push(line)
      const end = src.indexOf('*/', i + 2)
      if (end < 0) throw new Oops(line, 'This /* comment never ends. Close it with */ .')
      for (let k = i; k < end; k++) if (src[k] === '\n') line++
      i = end + 2
      continue
    }
    if (c === '#') {
      const eol = src.indexOf('\n', i)
      const text = src.slice(i, eol < 0 ? undefined : eol).replace(/\/\/.*$/, '').trim()
      const inc = text.match(/^#include\s*[<"]([\w./]+)[>"]$/)
      const def = text.match(/^#define\s+([A-Za-z_]\w*)\s+(.+)$/)
      if (inc) toks.push({ t: 'include', v: inc[1], line })
      else if (def) toks.push({ t: 'define', v: def[1], value: def[2].replace(/\/\/.*$/, '').trim(), line })
      else throw new Oops(line, 'I only understand #include <Library.h> and #define NAME value lines that start with #.')
      i = eol < 0 ? src.length : eol
      continue
    }
    if (c === '“' || c === '”' || c === '‘' || c === '’')
      throw new Oops(line, 'These are curly quotes (from a word processor). Arduino needs straight quotes: " ')
    if (c === '"') {
      let s = ''
      let k = i + 1
      while (k < src.length && src[k] !== '"') {
        if (src[k] === '\n') throw new Oops(line, 'Text in quotes needs a closing " on the same line.')
        if (src[k] === '\\' && k + 1 < src.length) {
          const e = src[k + 1]
          s += e === 'n' ? '\n' : e === 't' ? '\t' : e
          k += 2
        } else s += src[k++]
      }
      if (k >= src.length) throw new Oops(line, 'Text in quotes needs a closing " .')
      toks.push({ t: 'str', v: s, line })
      i = k + 1
      continue
    }
    if (c === "'") {
      const m = src.slice(i).match(/^'(\\?.)'/)
      if (!m) throw new Oops(line, "A single letter goes in single quotes, like 'A'. For words, use double quotes: \"hello\".")
      toks.push({ t: 'num', v: m[1].replace('\\', '').charCodeAt(0), int: true, line })
      i += m[0].length
      continue
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] ?? ''))) {
      const m = src.slice(i).match(/^(0[xX][0-9a-fA-F]+|0[bB][01]+|\d*\.\d+(?:[eE][-+]?\d+)?|\d+\.?\d*(?:[eE][-+]?\d+)?)([uUlLfF]*)/)!
      const raw = m[1]
      const v = /^0[bB]/.test(raw) ? parseInt(raw.slice(2), 2) : Number(raw)
      toks.push({ t: 'num', v, int: !/[.eE]/.test(raw) || /^0[xX]/.test(raw), line })
      i += m[0].length
      continue
    }
    if (/[A-Za-z_]/.test(c)) {
      const m = src.slice(i).match(/^[A-Za-z_]\w*/)!
      toks.push({ t: 'id', v: m[0], line })
      i += m[0].length
      continue
    }
    const op = OPS.find((o) => src.startsWith(o, i))
    if (!op) throw new Oops(line, `I don't know the symbol "${c}". Is it a typo?`)
    toks.push({ t: 'op', v: op, line })
    i += op.length
  }
  toks.push({ t: 'eof', v: '', line })
  return toks
}

// ---------- the tree ----------

export type Expr =
  | { k: 'num'; v: number; int: boolean; line: number }
  | { k: 'str'; v: string; line: number }
  | { k: 'id'; name: string; line: number }
  | { k: 'bin'; op: string; a: Expr; b: Expr; line: number }
  | { k: 'un'; op: string; a: Expr; line: number }
  | { k: 'cond'; c: Expr; a: Expr; b: Expr; line: number }
  | { k: 'call'; name: string; args: Expr[]; line: number }
  | { k: 'method'; obj: string; name: string; args: Expr[]; line: number }
  | { k: 'item'; name: string; index: Expr; line: number } // one place of a list: notes[2]
  | { k: 'assign'; op: string; name: string; index?: Expr; value: Expr; line: number } // index: a place of a list
  | { k: 'step'; op: '++' | '--'; name: string; index?: Expr; prefix: boolean; line: number }

export type VarType = 'int' | 'long' | 'float' | 'bool' | 'byte' | 'char'
export type Decl = { name: string; type: VarType; init: Expr | null; isConst: boolean; line: number; list?: { size: Expr | null; items: Expr[] } } // list: int notes[3] = {262, 294, 330};

export type Stmt =
  | { k: 'decl'; decls: Decl[]; line: number }
  | { k: 'object'; cls: ObjectClass; name: string; args: Expr[]; line: number }
  | { k: 'expr'; e: Expr; line: number }
  | { k: 'block'; body: Stmt[]; line: number; end: number }
  | { k: 'if'; cond: Expr; then: Stmt; else: Stmt | null; line: number }
  | { k: 'for'; init: Stmt | null; cond: Expr | null; step: Expr | null; body: Stmt; line: number }
  | { k: 'while'; cond: Expr; body: Stmt; line: number }
  | { k: 'do'; cond: Expr; body: Stmt; line: number }
  | { k: 'return'; e: Expr | null; line: number }
  | { k: 'break'; line: number }
  | { k: 'continue'; line: number }

export type Func = { name: string; ret: VarType | 'void'; params: { name: string; type: VarType }[]; body: Stmt & { k: 'block' }; line: number }
export type ObjectClass = 'Servo' | 'LCD' | 'DHT' | 'Remote' | 'Keypad' | 'Card' | 'Steps' | 'Phone' | 'Compass' | 'GPS' | 'Net' | 'Friend'

export type Sketch = {
  globals: Stmt[] // variable and object declarations, in order
  funcs: Map<string, Func>
  defines: Map<string, number>
}

// type words, and what they become
const TYPES: Record<string, VarType | 'void'> = {
  int: 'int',
  long: 'long',
  short: 'int',
  word: 'int',
  float: 'float',
  double: 'float',
  bool: 'bool',
  boolean: 'bool',
  byte: 'byte',
  char: 'char',
  void: 'void',
  uint8_t: 'byte',
  int16_t: 'int',
  uint16_t: 'int',
  int32_t: 'long',
  uint32_t: 'long',
}
const CLASSES: Record<string, ObjectClass> = {
  Servo: 'Servo',
  LiquidCrystal_I2C: 'LCD',
  DHT: 'DHT',
  KidsRemote: 'Remote',
  KidsKeypad: 'Keypad',
  KidsCardReader: 'Card',
  KidsSteps: 'Steps',
  KidsPhone: 'Phone',
  QMC5883LCompass: 'Compass',
  KidsGPS: 'GPS',
  KidsInternet: 'Net',
  KidsFriend: 'Friend',
}
// the word you type for each kind of object
export const CLASS_WORD: Record<ObjectClass, string> = Object.fromEntries(Object.entries(CLASSES).map(([w, c]) => [c, w])) as Record<ObjectClass, string>
// what each kind of object needs: its #include, and what goes in its brackets when it is made
const CLASS_NEEDS: Record<ObjectClass, { include: RegExp; includeText: string; args: number[]; example: string }> = {
  Servo: { include: /servo\.h$/i, includeText: '#include <Servo.h>', args: [0], example: 'Servo arm;' },
  LCD: { include: /liquidcrystal_i2c/i, includeText: '#include <LiquidCrystal_I2C.h>', args: [0, 1, 2, 3], example: 'LiquidCrystal_I2C lcd(0x27, 16, 2);' },
  DHT: { include: /^dht\.h$/i, includeText: '#include <DHT.h>', args: [2], example: 'DHT dht(2, DHT11);' },
  Remote: { include: /kidsremote/i, includeText: '#include "KidsRemote.h"', args: [1], example: 'KidsRemote remote(11);' },
  Keypad: { include: /kidskeypad/i, includeText: '#include "KidsKeypad.h"', args: [0], example: 'KidsKeypad keypad;' },
  Card: { include: /kidscardreader/i, includeText: '#include "KidsCardReader.h"', args: [0], example: 'KidsCardReader reader;' },
  Steps: { include: /kidssteps/i, includeText: '#include "KidsSteps.h"', args: [0], example: 'KidsSteps steps;' },
  Phone: { include: /kidsphone/i, includeText: '#include "KidsPhone.h"', args: [0], example: 'KidsPhone phone;' },
  Compass: { include: /qmc5883lcompass/i, includeText: '#include <QMC5883LCompass.h>', args: [0], example: 'QMC5883LCompass compass;' },
  GPS: { include: /kidsgps/i, includeText: '#include "KidsGPS.h"', args: [1], example: 'KidsGPS gps(4);' },
  Net: { include: /kidsinternet/i, includeText: '#include "KidsInternet.h"', args: [0], example: 'KidsInternet net;' },
  Friend: { include: /kidsfriend/i, includeText: '#include "KidsFriend.h"', args: [0], example: 'KidsFriend other;' },
}

// ---------- parser ----------

class Parser {
  toks: Tok[]
  p = 0
  func_: { name: string; line: number } | null = null // the function being read (to explain a missing } )
  constructor(toks: Tok[]) {
    this.toks = toks
  }
  get tok() {
    return this.toks[this.p]
  }
  get prev() {
    return this.toks[Math.max(0, this.p - 1)]
  }
  peek(n = 1) {
    return this.toks[Math.min(this.toks.length - 1, this.p + n)]
  }
  is(v: string) {
    return (this.tok.t === 'op' || this.tok.t === 'id') && this.tok.v === v
  }
  eat(v: string) {
    if (this.is(v)) {
      this.p++
      return true
    }
    return false
  }
  // "expect this symbol", with a helpful message when it's missing
  need(v: string, why?: string) {
    if (this.eat(v)) return
    const line = v === ';' || v === ')' ? this.prev.line : this.tok.line
    if (v === ';') throw new Oops(line, why ?? 'Every instruction ends with a ; (like a full stop). Add ; at the end of this line.')
    if (v === ')') throw new Oops(line, why ?? 'A ( was opened but never closed. Add the missing ) .')
    if (v === '(') throw new Oops(line, why ?? `Add ( after "${this.prev.v}".`)
    if (v === '{') throw new Oops(line, why ?? 'Add a { here to start the group of instructions.')
    throw new Oops(line, why ?? `I expected "${v}" here.`)
  }
  name(what: string) {
    const t = this.tok
    if (t.t !== 'id') throw new Oops(t.line, `I expected ${what} here.`)
    this.p++
    return t.v
  }
  typeWord(): { type: VarType | 'void'; isConst: boolean } | null {
    const start = this.p
    let isConst = false
    while (this.tok.t === 'id' && ['const', 'static', 'volatile', 'unsigned', 'signed'].includes(this.tok.v)) {
      if (this.tok.v === 'const') isConst = true
      this.p++
    }
    const t = this.tok
    if (t.t === 'id' && TYPES[t.v]) {
      this.p++
      if (t.v === 'long' && this.is('long')) this.p++
      return { type: TYPES[t.v], isConst }
    }
    // "unsigned x" on its own means unsigned int
    if (this.p > start && this.toks[this.p - 1].v === 'unsigned') return { type: 'int', isConst }
    this.p = start
    return null
  }
  // a word that looks like a type with the wrong capitals, e.g. "Void" or "Int"
  wrongCase() {
    const t = this.tok
    if (t.t !== 'id') return
    const lower = t.v.toLowerCase()
    if (TYPES[lower] && lower !== t.v && this.peek().t === 'id')
      throw new Oops(t.line, `Arduino words care about capital letters: write "${lower}", not "${t.v}".`)
    if (t.v === 'String' || t.v === 'string')
      throw new Oops(t.line, 'Text variables (String) are not in Circuit Kids yet. Use numbers in variables, and put text straight into Serial.print("...").')
  }

  sketch(): Sketch {
    const globals: Stmt[] = []
    const funcs = new Map<string, Func>()
    const defines = new Map<string, number>()
    while (this.tok.t !== 'eof') {
      const t = this.tok
      if (t.t === 'include') {
        this.p++
        continue
      }
      if (t.t === 'define') {
        const n = Number(t.value.replace(/[uUlLfF]+$/, ''))
        if (!Number.isFinite(n)) throw new Oops(t.line, `#define ${t.v} needs a number after it, like #define ${t.v} 13`)
        defines.set(t.v, n)
        this.p++
        continue
      }
      if (t.t === 'id' && CLASSES[t.v]) {
        globals.push(this.objectDecl())
        continue
      }
      if (t.t === 'id' && (t.v === 'IRrecv' || t.v === 'IrReceiver'))
        throw new Oops(t.line, 'For the IR remote, use the Circuit Kids helper:  #include "KidsRemote.h"  then  KidsRemote remote(11);  and  remote.button()  gives the button (1 … 9).')
      this.wrongCase()
      const ty = this.typeWord()
      if (!ty) {
        if (this.is('}')) throw new Oops(t.line, 'There is an extra } here. Every } must close a { .')
        if (t.t === 'id' && this.peek().t === 'op' && this.peek().v === '(')
          throw new Oops(t.line, `"${t.v}(...)" is an instruction, and instructions must go inside the { } of setup() or loop().`)
        throw new Oops(t.line, 'Outside setup() and loop() you can only make variables (like int ledPin = 13;) or new functions.')
      }
      const line = this.tok.line
      const nm = this.name('a name')
      if (this.is('(')) {
        const f = this.func(nm, ty.type, line)
        if (f) {
          if (funcs.has(nm)) throw new Oops(line, `There are two functions called ${nm}. Each name can only be used once.`)
          funcs.set(nm, f)
        }
        continue
      }
      if (ty.type === 'void') throw new Oops(line, `"void" is only for functions, like void ${nm}() { }. A variable needs a type like int.`)
      globals.push(this.declRest(ty.type, ty.isConst, nm, line))
    }
    return { globals, funcs, defines }
  }

  func(name: string, ret: VarType | 'void', line: number): Func | null {
    this.need('(')
    const params: Func['params'] = []
    if (!this.is(')') && !(this.is('void') && this.peek().v === ')')) {
      do {
        this.wrongCase()
        const ty = this.typeWord()
        if (!ty || ty.type === 'void') throw new Oops(this.tok.line, 'Each thing a function takes needs a type, like (int speed).')
        params.push({ type: ty.type, name: this.name('a name') })
      } while (this.eat(','))
    } else this.eat('void')
    this.need(')')
    if (this.eat(';')) return null // just announcing it (a prototype)
    if (!this.is('{')) throw new Oops(this.prev.line, `After ${name}() comes a { to start its instructions.`)
    this.func_ = { name, line }
    const body = this.block()
    this.func_ = null
    return { name, ret, params, body, line }
  }

  objectDecl(): Stmt {
    const line = this.tok.line
    const cls = CLASSES[this.tok.v]
    this.p++
    const name = this.name('a name for it')
    const args: Expr[] = []
    if (this.eat('(')) {
      if (!this.is(')')) do args.push(this.expr()); while (this.eat(','))
      this.need(')')
    }
    this.need(';')
    return { k: 'object', cls, name, args, line }
  }

  declRest(type: VarType, isConst: boolean, first: string, line: number): Stmt {
    const decls: Decl[] = []
    let nm = first
    let ln = line
    for (;;) {
      if (this.eat('[')) {
        // a list (array): int notes[] = {262, 294, 330};  or  int readings[5];
        const size = this.is(']') ? null : this.expr()
        this.need(']', 'A [ was opened but never closed. Add the missing ] .')
        if (this.is('[')) throw new Oops(this.tok.line, 'Lists inside lists ([ ][ ]) are not in Circuit Kids yet. Use two lists.')
        const items: Expr[] = []
        if (this.eat('=')) {
          this.need('{', `The things in a list go between { }, like int ${nm}[] = {1, 2, 3};`)
          while (!this.is('}')) {
            items.push(this.expr())
            if (!this.eat(',')) break
          }
          this.need('}', 'The list needs a } at the end (and a , between two things).')
        } else if (!size) throw new Oops(ln, `How long is the list? Write int ${nm}[5];  or  int ${nm}[] = {1, 2, 3};`)
        decls.push({ name: nm, type, init: null, isConst, line: ln, list: { size, items } })
        if (!this.eat(',')) break
        ln = this.tok.line
        nm = this.name('a name')
        continue
      }
      const init = this.eat('=') ? this.expr() : null
      if (isConst && !init) throw new Oops(ln, `const ${nm} needs a value: const int ${nm} = 13;`)
      decls.push({ name: nm, type, init, isConst, line: ln })
      if (!this.eat(',')) break
      ln = this.tok.line
      nm = this.name('a name')
    }
    this.need(';')
    return { k: 'decl', decls, line }
  }

  block(): Stmt & { k: 'block' } {
    const line = this.tok.line
    this.need('{')
    const body: Stmt[] = []
    while (!this.is('}')) {
      if (this.tok.t === 'eof') throw new Oops(line, 'The { on this line has no } to close it. Every { needs a matching }.')
      body.push(this.stmt())
    }
    const end = this.tok.line
    this.p++
    return { k: 'block', body, line, end }
  }

  stmt(): Stmt {
    const t = this.tok
    const line = t.line
    if (this.is('{')) return this.block()
    if (this.is(';')) {
      this.p++
      return { k: 'block', body: [], line, end: line }
    }
    if (this.eat('if')) {
      this.need('(', 'After if comes the question in brackets, like if (x > 5)')
      const cond = this.expr()
      this.need(')')
      if (this.is(';')) throw new Oops(line, 'Careful: there is a ; right after if (...). Remove it, or the if does nothing.')
      const then = this.stmt()
      const els = this.eat('else') ? this.stmt() : null
      return { k: 'if', cond, then, else: els, line }
    }
    if (this.is('else')) throw new Oops(line, 'This else has no if before it. else must come straight after the } of an if.')
    if (this.eat('for')) {
      this.need('(', 'A for loop looks like: for (int i = 0; i < 3; i++) { }')
      let init: Stmt | null = null
      if (!this.is(';')) {
        const ty = this.typeWord()
        if (ty && ty.type !== 'void') {
          const l = this.tok.line
          init = this.declRest(ty.type, ty.isConst, this.name('a name'), l)
        } else {
          init = { k: 'expr', e: this.expr(), line }
          this.need(';', 'A for loop has 3 parts with ; between them: (start; keep going while; step)')
        }
      } else this.p++
      const cond = this.is(';') ? null : this.expr()
      this.need(';', 'A for loop has 3 parts with ; between them: (start; keep going while; step)')
      const step = this.is(')') ? null : this.expr()
      this.need(')')
      return { k: 'for', init, cond, step, body: this.stmt(), line }
    }
    if (this.eat('while')) {
      this.need('(', 'After while comes the question in brackets, like while (x < 10)')
      const cond = this.expr()
      this.need(')')
      return { k: 'while', cond, body: this.stmt(), line }
    }
    if (this.eat('do')) {
      const body = this.stmt()
      this.need('while', 'A do { } loop ends with while (question);')
      this.need('(')
      const cond = this.expr()
      this.need(')')
      this.need(';')
      return { k: 'do', cond, body, line }
    }
    if (this.eat('return')) {
      const e = this.is(';') ? null : this.expr()
      this.need(';')
      return { k: 'return', e, line }
    }
    if (this.eat('break')) {
      this.need(';')
      return { k: 'break', line }
    }
    if (this.eat('continue')) {
      this.need(';')
      return { k: 'continue', line }
    }
    if (t.t === 'id' && CLASSES[t.v]) return this.objectDecl()
    this.wrongCase()
    const ty = this.typeWord()
    if (ty) {
      // "void loop() {" inside setup: almost always a forgotten } at the end of setup
      const f = this.func_
      const missing = f ? `The { of ${f.name}() on line ${f.line} is never closed. Add a } before line ${line}.` : ''
      if (ty.type === 'void') throw new Oops(line, missing || 'A new function (void name() { }) must be made outside setup() and loop(), not inside.')
      const l = this.tok.line
      const nm = this.name('a name for the variable')
      if (this.is('(')) throw new Oops(l, missing || 'A new function must be made outside setup() and loop(), not inside another function.')
      return this.declRest(ty.type, ty.isConst, nm, l)
    }
    const e = this.expr()
    this.need(';')
    return { k: 'expr', e, line }
  }

  // ---- expressions, lowest priority first ----
  expr(): Expr {
    return this.assign()
  }
  assign(): Expr {
    const left = this.ternary()
    const t = this.tok
    if (t.t === 'op' && ['=', '+=', '-=', '*=', '/=', '%='].includes(t.v)) {
      if (left.k !== 'id' && left.k !== 'item') throw new Oops(t.line, 'Only a variable can go on the left of = . The value goes on the right.')
      this.p++
      return { k: 'assign', op: t.v, name: left.name, index: left.k === 'item' ? left.index : undefined, value: this.assign(), line: t.line }
    }
    return left
  }
  ternary(): Expr {
    const c = this.binary(0)
    if (this.eat('?')) {
      const a = this.expr()
      this.need(':')
      return { k: 'cond', c, a, b: this.ternary(), line: c.line }
    }
    return c
  }
  static LEVELS = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>='], ['<<', '>>'], ['+', '-'], ['*', '/', '%']]
  binary(level: number): Expr {
    if (level >= Parser.LEVELS.length) return this.unary()
    let a = this.binary(level + 1)
    for (;;) {
      const t = this.tok
      if (t.t !== 'op' || !Parser.LEVELS[level].includes(t.v)) return a
      this.p++
      a = { k: 'bin', op: t.v, a, b: this.binary(level + 1), line: t.line }
    }
  }
  unary(): Expr {
    const t = this.tok
    if (t.t === 'op' && (t.v === '++' || t.v === '--')) {
      this.p++
      const target = this.unary()
      if (target.k !== 'id' && target.k !== 'item') throw new Oops(t.line, `${t.v} only works on a variable, like ${t.v}count`)
      return { k: 'step', op: t.v, name: target.name, index: target.k === 'item' ? target.index : undefined, prefix: true, line: t.line }
    }
    if (t.t === 'op' && ['!', '-', '+', '~'].includes(t.v)) {
      this.p++
      return { k: 'un', op: t.v, a: this.unary(), line: t.line }
    }
    return this.postfix()
  }
  postfix(): Expr {
    let e = this.primary()
    for (;;) {
      const t = this.tok
      if (t.t === 'op' && (t.v === '++' || t.v === '--')) {
        if (e.k !== 'id' && e.k !== 'item') throw new Oops(t.line, `${t.v} only works on a variable, like count${t.v}`)
        this.p++
        e = { k: 'step', op: t.v, name: e.name, index: e.k === 'item' ? e.index : undefined, prefix: false, line: t.line }
        continue
      }
      return e
    }
  }
  args(): Expr[] {
    const args: Expr[] = []
    this.need('(')
    if (!this.is(')')) do args.push(this.expr()); while (this.eat(','))
    this.need(')', 'A ( was opened but never closed. Add the missing ) .')
    return args
  }
  primary(): Expr {
    const t = this.tok
    if (t.t === 'num') {
      this.p++
      return { k: 'num', v: t.v, int: t.int, line: t.line }
    }
    if (t.t === 'str') {
      this.p++
      return { k: 'str', v: t.v, line: t.line }
    }
    if (t.t === 'id') {
      this.p++
      if (this.is('.')) {
        this.p++
        const name = this.name('what to do, like Serial.println')
        if (!this.is('(')) throw new Oops(t.line, `${t.v}.${name} needs brackets: ${t.v}.${name}( )`)
        return { k: 'method', obj: t.v, name, args: this.args(), line: t.line }
      }
      if (this.is('(')) return { k: 'call', name: t.v, args: this.args(), line: t.line }
      if (this.eat('[')) {
        const index = this.expr()
        this.need(']', 'A [ was opened but never closed. Add the missing ] .')
        return { k: 'item', name: t.v, index, line: t.line }
      }
      return { k: 'id', name: t.v, line: t.line }
    }
    if (this.eat('(')) {
      const e = this.expr()
      this.need(')')
      return e
    }
    if (t.t === 'eof') throw new Oops(t.line, 'The code stops in the middle. Is something missing at the end?')
    if (t.v === ';') throw new Oops(t.line, 'Something is missing before this ; .')
    throw new Oops(t.line, `I didn't expect "${t.v}" here.`)
  }
}

// ======================================================================
// Built-in words: how many things each takes, and an example (for friendly messages)
// ======================================================================

export const FUNCTIONS: Record<string, { args: number[]; example: string; returns: boolean }> = {
  pinMode: { args: [2], example: 'pinMode(13, OUTPUT);', returns: false },
  digitalWrite: { args: [2], example: 'digitalWrite(13, HIGH);', returns: false },
  digitalRead: { args: [1], example: 'digitalRead(2)', returns: true },
  analogRead: { args: [1], example: 'analogRead(A0)', returns: true },
  analogWrite: { args: [2], example: 'analogWrite(9, 128);', returns: false },
  delay: { args: [1], example: 'delay(1000);', returns: false },
  sleepMinutes: { args: [1], example: 'sleepMinutes(30);', returns: false },
  delayMicroseconds: { args: [1], example: 'delayMicroseconds(10);', returns: false },
  millis: { args: [0], example: 'millis()', returns: true },
  micros: { args: [0], example: 'micros()', returns: true },
  tone: { args: [2, 3], example: 'tone(8, 440);', returns: false },
  noTone: { args: [1], example: 'noTone(8);', returns: false },
  random: { args: [1, 2], example: 'random(1, 7)', returns: true },
  randomSeed: { args: [1], example: 'randomSeed(analogRead(A5));', returns: false },
  map: { args: [5], example: 'map(value, 0, 1023, 0, 255)', returns: true },
  constrain: { args: [3], example: 'constrain(x, 0, 255)', returns: true },
  abs: { args: [1], example: 'abs(x)', returns: true },
  min: { args: [2], example: 'min(a, b)', returns: true },
  max: { args: [2], example: 'max(a, b)', returns: true },
  sqrt: { args: [1], example: 'sqrt(x)', returns: true },
  pow: { args: [2], example: 'pow(2, 3)', returns: true },
  pulseIn: { args: [2, 3], example: 'pulseIn(10, HIGH)', returns: true },
}

export const METHODS: Record<string, Record<string, { args: number[]; example: string; returns?: boolean }>> = {
  Serial: {
    begin: { args: [1], example: 'Serial.begin(9600);' },
    print: { args: [1, 2], example: 'Serial.print("Hello");' },
    println: { args: [0, 1, 2], example: 'Serial.println(42);' },
    available: { args: [0], example: 'Serial.available()', returns: true },
    read: { args: [0], example: 'Serial.read()', returns: true },
    parseInt: { args: [0], example: 'Serial.parseInt()', returns: true },
  },
  Servo: {
    attach: { args: [1, 3], example: 'myServo.attach(9);' },
    write: { args: [1], example: 'myServo.write(90);' },
    read: { args: [0], example: 'myServo.read()', returns: true },
  },
  LCD: {
    init: { args: [0], example: 'lcd.init();' },
    begin: { args: [0, 2], example: 'lcd.begin(16, 2);' },
    backlight: { args: [0], example: 'lcd.backlight();' },
    noBacklight: { args: [0], example: 'lcd.noBacklight();' },
    setCursor: { args: [2], example: 'lcd.setCursor(0, 1);' },
    print: { args: [1, 2], example: 'lcd.print("Hi!");' },
    clear: { args: [0], example: 'lcd.clear();' },
  },
  DHT: {
    begin: { args: [0], example: 'dht.begin();' },
    readHumidity: { args: [0], example: 'dht.readHumidity()', returns: true },
    readTemperature: { args: [0], example: 'dht.readTemperature()', returns: true },
  },
  Remote: {
    begin: { args: [0], example: 'remote.begin();' },
    button: { args: [0], example: 'remote.button()', returns: true },
  },
  Keypad: {
    begin: { args: [0], example: 'keypad.begin();' },
    code: { args: [0], example: 'keypad.code()', returns: true },
  },
  Card: {
    begin: { args: [0], example: 'reader.begin();' },
    cardNumber: { args: [0], example: 'reader.cardNumber()', returns: true },
  },
  Steps: {
    begin: { args: [0], example: 'steps.begin();' },
    count: { args: [0], example: 'steps.count()', returns: true },
  },
  Compass: {
    init: { args: [0], example: 'compass.init();' },
    read: { args: [0], example: 'compass.read();' },
    getAzimuth: { args: [0], example: 'compass.getAzimuth()', returns: true },
  },
  GPS: {
    begin: { args: [0], example: 'gps.begin();' },
    ready: { args: [0], example: 'gps.ready()', returns: true },
    lat: { args: [0], example: 'gps.lat()', returns: true },
    lng: { args: [0], example: 'gps.lng()', returns: true },
    speed: { args: [0], example: 'gps.speed()', returns: true },
    metresTo: { args: [2], example: 'gps.metresTo(17.3850, 78.4867)', returns: true },
  },
  Net: {
    begin: { args: [0], example: 'net.begin();' },
    hour: { args: [0], example: 'net.hour()', returns: true },
    minute: { args: [0], example: 'net.minute()', returns: true },
    temperature: { args: [1], example: 'net.temperature("Delhi")', returns: true },
    rain: { args: [1], example: 'net.rain("Mumbai")', returns: true },
  },
  Friend: {
    begin: { args: [0], example: 'other.begin();' },
    send: { args: [1], example: 'other.send(1);' },
    got: { args: [0], example: 'other.got()', returns: true },
    signal: { args: [0], example: 'other.signal()', returns: true },
  },
  Phone: {
    begin: { args: [1], example: 'phone.begin("my-esp32");' },
    switchOn: { args: [1], example: 'phone.switchOn("Light")', returns: true },
    held: { args: [1], example: 'phone.held("Forward")', returns: true },
    slider: { args: [1], example: 'phone.slider("Speed")', returns: true },
    show: { args: [2], example: 'phone.show("Temperature", 25);' },
    notify: { args: [1], example: 'phone.notify("Water me!");' },
  },
  WiFi: {
    begin: { args: [1, 2], example: 'WiFi.begin("MyHomeWiFi", "password");' },
    RSSI: { args: [0], example: 'WiFi.RSSI()', returns: true },
  },
}

export const CONSTANTS = ['HIGH', 'LOW', 'OUTPUT', 'INPUT', 'INPUT_PULLUP', 'true', 'false', 'LED_BUILTIN', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'DEC', 'HEX', 'BIN', 'DHT11', 'DHT22']
const KEYWORDS = ['if', 'else', 'for', 'while', 'do', 'return', 'break', 'continue', 'const', 'unsigned', ...Object.keys(TYPES)]

// how alike two words are (number of single-letter edits)
function distance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}
// "did you mean …?"
function suggest(word: string, known: string[]) {
  const same = known.find((k) => k.toLowerCase() === word.toLowerCase())
  if (same) return ` Capital letters matter in code: did you mean "${same}"?`
  let best = ''
  let bestD = 3
  known.forEach((k) => {
    const d = distance(word.toLowerCase(), k.toLowerCase())
    if (d < bestD && d <= Math.max(1, Math.floor(k.length / 3))) {
      best = k
      bestD = d
    }
  })
  return best ? ` Did you mean "${best}"?` : ''
}

// ======================================================================
// Checking: does every name exist, does each function get the right things?
// Also notes which words the sketch uses, for missions and hints.
// ======================================================================

export type PhoneUse = { switches: string[]; holds: string[]; sliders: string[]; shows: string[]; notifies: boolean }
export const usesPhone = (p: PhoneUse) => p.switches.length + p.holds.length + p.sliders.length + p.shows.length > 0 || p.notifies

export type CodeInfo = {
  words: Set<string> // e.g. 'pinMode', 'Serial.println', 'if', 'for', 'int', '++', 'comment', 'myFunction'
  setupWords: Set<string> // words used inside setup()
  loopWords: Set<string> // words used inside loop()
  libraries: string[]
  comments: number
  globals: string[] // variables made outside the functions
  userFuncs: string[] // functions besides setup and loop
  varInDelay: boolean // delay(someVariable)
  statements: number // instructions inside setup and loop
  usesLcd: boolean
  classes: ObjectClass[] // the kinds of objects made (Servo, DHT…)
  phone: PhoneUse // the controls and charts the code asks the phone for
}

export type Compiled =
  | { ok: true; sketch: Sketch; info: CodeInfo; warnings: CodeError[] }
  | { ok: false; error: CodeError; info: CodeInfo | null }

function check(sk: Sketch, info: CodeInfo, warnings: CodeError[]) {
  const objects = new Map<string, ObjectClass>()
  const varNames = new Set<string>()
  const lists = new Set<string>() // names of lists (arrays)
  const funcs = sk.funcs
  let where: Set<string> | null = null
  const noteWord = (w: string) => {
    info.words.add(w)
    where?.add(w)
  }
  const knownNames = (scopes: Set<string>[]) => [
    ...scopes.flatMap((s) => [...s]),
    ...sk.defines.keys(),
    ...CONSTANTS,
    ...Object.keys(FUNCTIONS),
    ...funcs.keys(),
    ...objects.keys(),
    'Serial',
  ]
  const declared = (scopes: Set<string>[], name: string) => scopes.some((s) => s.has(name)) || sk.defines.has(name)

  function expr(e: Expr, scopes: Set<string>[]) {
    switch (e.k) {
      case 'num':
      case 'str':
        return
      case 'id': {
        if (lists.has(e.name)) throw new Oops(e.line, `${e.name} is a list. Say which place you mean, like ${e.name}[0] for the first one.`)
        if (declared(scopes, e.name) || CONSTANTS.includes(e.name)) return
        if (FUNCTIONS[e.name] || funcs.has(e.name)) throw new Oops(e.line, `${e.name} is a function: it needs brackets, like ${FUNCTIONS[e.name]?.example.replace(';', '') ?? e.name + '()'}`)
        throw new Oops(e.line, `I don't know "${e.name}" yet. Make it first, for example: int ${e.name} = 0;${suggest(e.name, knownNames(scopes))}`)
      }
      case 'item':
        if (!declared(scopes, e.name)) throw new Oops(e.line, `I don't know a list called "${e.name}" yet. Make it first, like int ${e.name}[] = {1, 2, 3};${suggest(e.name, knownNames(scopes))}`)
        if (!lists.has(e.name)) throw new Oops(e.line, `${e.name} is one box, not a list, so it has no [ ].`)
        noteWord('[ ]')
        expr(e.index, scopes)
        return
      case 'bin':
        noteWord(e.op)
        expr(e.a, scopes)
        expr(e.b, scopes)
        return
      case 'un':
        noteWord(e.op)
        expr(e.a, scopes)
        return
      case 'cond':
        expr(e.c, scopes)
        expr(e.a, scopes)
        expr(e.b, scopes)
        return
      case 'assign':
      case 'step': {
        noteWord(e.op)
        if (!declared(scopes, e.name)) {
          if (CONSTANTS.includes(e.name)) throw new Oops(e.line, `${e.name} is a fixed Arduino word; it can't be changed.`)
          throw new Oops(e.line, `I don't know "${e.name}" yet. Make the variable first: int ${e.name} = 0;${suggest(e.name, knownNames(scopes))}`)
        }
        if (e.index && !lists.has(e.name)) throw new Oops(e.line, `${e.name} is one box, not a list, so it has no [ ].`)
        if (!e.index && lists.has(e.name)) throw new Oops(e.line, `${e.name} is a list. Say which place you mean, like ${e.name}[0] for the first one.`)
        if (e.index) {
          noteWord('[ ]')
          expr(e.index, scopes)
        }
        if (e.k === 'assign') expr(e.value, scopes)
        return
      }
      case 'call': {
        const f = FUNCTIONS[e.name]
        const own = funcs.get(e.name)
        if (!f && !own) {
          if (e.name === 'setup' || e.name === 'loop') throw new Oops(e.line, `You don't need to call ${e.name}() yourself: the Arduino does it for you.`)
          throw new Oops(e.line, `I don't know the instruction "${e.name}".${suggest(e.name, [...Object.keys(FUNCTIONS), ...funcs.keys()])}`)
        }
        const counts = f ? f.args : [own!.params.length]
        if (!counts.includes(e.args.length)) {
          const n = counts[0]
          throw new Oops(e.line, f ? `${e.name} needs ${n === 0 ? 'nothing' : n === 1 ? '1 thing' : `${n} things`} in its brackets, like ${f.example}` : `${e.name} needs ${n} thing${n === 1 ? '' : 's'} in its brackets.`)
        }
        noteWord(e.name)
        if (e.name === 'delay' && e.args[0].k !== 'num') info.varInDelay = true
        e.args.forEach((a) => expr(a, scopes))
        return
      }
      case 'method': {
        const cls = e.obj === 'Serial' || e.obj === 'WiFi' ? e.obj : objects.get(e.obj)
        if (!cls) {
          if (e.obj.toLowerCase() === 'serial') throw new Oops(e.line, `Write Serial with a capital S: Serial.${e.name}(...)`)
          if (e.obj.toLowerCase() === 'wifi') throw new Oops(e.line, `Capital letters matter: write WiFi.${e.name}(...)`)
          if (e.obj === 'phone') throw new Oops(e.line, 'Make the phone first, at the top: KidsPhone phone;')
          throw new Oops(e.line, `I don't know "${e.obj}".${suggest(e.obj, ['Serial', ...objects.keys()])} Things like a Servo must be made first, at the top: Servo ${e.obj};`)
        }
        const m = METHODS[cls][e.name]
        if (!m) {
          const can = Object.keys(METHODS[cls])
          throw new Oops(e.line, `${e.obj} can't do "${e.name}".${suggest(e.name, can) || ` It can do: ${can.map((n) => `${e.obj}.${n}()`).join(', ')}.`}`)
        }
        if (!m.args.includes(e.args.length)) throw new Oops(e.line, `${e.obj}.${e.name} needs ${m.args[0]} thing${m.args[0] === 1 ? '' : 's'} in its brackets, like ${m.example}`)
        if (cls === 'WiFi' && !info.libraries.some((l) => /^wifi\.h$/i.test(l))) throw new Oops(e.line, 'To use WiFi, add this at the very top:  #include <WiFi.h>')
        noteWord(`${cls}.${e.name}`)
        if (cls === 'Phone') phoneCall(e)
        e.args.forEach((a) => expr(a, scopes))
        return
      }
    }
  }

  // the phone draws a switch, button, slider or chart for every name in the code, so the name must be written there
  function phoneCall(e: Expr & { k: 'method' }) {
    const first = e.args[0]
    if (first.k !== 'str') throw new Oops(e.line, `Put the ${e.name === 'notify' ? 'message' : 'name'} in quotes " ", like ${METHODS.Phone[e.name].example}`)
    if (e.args[1]?.k === 'str') throw new Oops(e.line, `${e.obj}.show sends a number to the phone, like ${METHODS.Phone.show.example} For words, use ${e.obj}.notify("...");`)
    if (e.name === 'notify') info.phone.notifies = true
    const list = { switchOn: info.phone.switches, held: info.phone.holds, slider: info.phone.sliders, show: info.phone.shows }[e.name]
    if (list && !list.includes(first.v)) list.push(first.v)
  }

  function stmt(s: Stmt, scopes: Set<string>[], inLoop: boolean, func: Func | null) {
    switch (s.k) {
      case 'decl':
        s.decls.forEach((d) => {
          if (d.init) expr(d.init, scopes)
          const top = scopes[scopes.length - 1]
          if (top.has(d.name)) throw new Oops(d.line, `There is already a variable called ${d.name} here. Pick another name, or leave out the type to change it: ${d.name} = …;`)
          if (FUNCTIONS[d.name] || CONSTANTS.includes(d.name) || KEYWORDS.includes(d.name))
            throw new Oops(d.line, `"${d.name}" is already an Arduino word. Give your variable a different name.`)
          if (d.list) {
            if (d.list.size) expr(d.list.size, scopes)
            d.list.items.forEach((x) => expr(x, scopes))
            lists.add(d.name)
            noteWord('array')
          } else lists.delete(d.name)
          top.add(d.name)
          varNames.add(d.name)
          noteWord(d.type)
          if (d.isConst) noteWord('const')
        })
        return
      case 'object':
        if (scopes.length > 1) throw new Oops(s.line, `Make the ${{ LCD: 'screen', Phone: 'phone' }[s.cls as string] ?? 'servo'} at the top of the sketch, outside setup() and loop().`)
        return
      case 'expr':
        expr(s.e, scopes)
        if (where) info.statements++
        return
      case 'block': {
        const inner = [...scopes, new Set<string>()]
        s.body.forEach((b) => stmt(b, inner, inLoop, func))
        return
      }
      case 'if':
        noteWord('if')
        if (s.cond.k === 'assign' && s.cond.op === '=')
          warnings.push({ line: s.line, msg: 'Inside if ( ), = puts a value in a box. To compare two things, use == (two equals signs).' })
        expr(s.cond, scopes)
        info.statements++
        stmt(s.then, scopes, inLoop, func)
        if (s.else) {
          noteWord('else')
          stmt(s.else, scopes, inLoop, func)
        }
        return
      case 'for': {
        noteWord('for')
        info.statements++
        const inner = [...scopes, new Set<string>()]
        if (s.init) stmt(s.init, inner, inLoop, func)
        if (s.cond) expr(s.cond, inner)
        if (s.step) expr(s.step, inner)
        stmt(s.body, inner, true, func)
        return
      }
      case 'while':
      case 'do':
        noteWord(s.k === 'do' ? 'do' : 'while')
        info.statements++
        expr(s.cond, scopes)
        stmt(s.body, scopes, true, func)
        return
      case 'return':
        noteWord('return')
        if (s.e) {
          if (func?.ret === 'void') throw new Oops(s.line, `${func.name} is a void function, so it can't give back a value. Use just return;`)
          expr(s.e, scopes)
        }
        return
      case 'break':
      case 'continue':
        if (!inLoop) throw new Oops(s.line, `${s.k} only works inside a loop (for or while).`)
        noteWord(s.k)
        return
    }
  }

  // globals first, in order
  const globalScope = new Set<string>()
  sk.globals.forEach((g) => {
    if (g.k === 'object') {
      if (objects.has(g.name) || globalScope.has(g.name)) throw new Oops(g.line, `The name ${g.name} is used twice.`)
      objects.set(g.name, g.cls)
      const need = CLASS_NEEDS[g.cls]
      if (!need.args.includes(g.args.length)) throw new Oops(g.line, `Make it like this: ${need.example}`)
      g.args.forEach((a) => expr(a, [globalScope]))
      noteWord(CLASS_WORD[g.cls])
      info.classes.push(g.cls)
      if (g.cls === 'LCD') info.usesLcd = true
      return
    }
    stmt(g, [globalScope], false, null)
    if (g.k === 'decl') g.decls.forEach((d) => info.globals.push(d.name))
  })
  if (!funcs.has('setup'))
    throw new Oops(1, 'Every Arduino sketch needs a setup part:  void setup() { }  (it runs once, when the board starts).' + suggest('setup', [...funcs.keys()]))
  if (!funcs.has('loop'))
    throw new Oops(1, 'Every Arduino sketch needs a loop part:  void loop() { }  (it runs again and again, forever).' + suggest('loop', [...funcs.keys()]))
  funcs.forEach((f) => {
    if ((f.name === 'setup' || f.name === 'loop') && (f.ret !== 'void' || f.params.length))
      throw new Oops(f.line, `It must be exactly void ${f.name}() with empty brackets.`)
    if (f.name !== 'setup' && f.name !== 'loop') {
      info.userFuncs.push(f.name)
      noteWord('function')
    }
    where = f.name === 'setup' ? info.setupWords : f.name === 'loop' ? info.loopWords : null
    const params = new Set(f.params.map((p) => p.name))
    stmt(f.body, [globalScope, params], false, f)
  })
  where = null
}

// installed: the ids of the libraries in the player's space (null = don't check, e.g. in lessons)
export function compile(src: string, installed: string[] | null = null): Compiled {
  const comments: number[] = []
  const info: CodeInfo = {
    words: new Set(),
    setupWords: new Set(),
    loopWords: new Set(),
    libraries: [],
    comments: 0,
    globals: [],
    userFuncs: [],
    varInDelay: false,
    statements: 0,
    usesLcd: false,
    classes: [],
    phone: { switches: [], holds: [], sliders: [], shows: [], notifies: false },
  }
  try {
    const toks = tokenize(src, comments)
    info.comments = comments.length
    if (comments.length) info.words.add('comment')
    toks.forEach((t) => t.t === 'include' && info.libraries.push(t.v))
    // every #include must be a library that is built in, or installed in the player's space
    for (const t of toks) {
      if (t.t !== 'include' || /^arduino\.h$/i.test(t.v)) continue
      const lib = libraryFor(t.v)
      if (!lib)
        return { ok: false, error: { line: t.line, msg: `I don't know a library called ${t.v}. Open the 📚 Libraries tab to see the libraries you can install.` }, info }
      if (installed && !lib.builtIn && !installed.includes(lib.id))
        return {
          ok: false,
          error: { line: t.line, msg: `📚 The "${lib.name}" library is not installed in your space yet. Open the 📚 Libraries tab, install it, then try again.`, library: lib.id },
          info,
        }
    }
    if (toks.length === 1) return { ok: false, error: { line: 1, msg: 'The page is empty. Start with  void setup() { }  and  void loop() { }' }, info }
    const sk = new Parser(toks).sketch()
    const warnings: CodeError[] = []
    check(sk, info, warnings)
    for (const cls of info.classes) {
      const need = CLASS_NEEDS[cls]
      if (!info.libraries.some((l) => need.include.test(l)))
        return { ok: false, error: { line: 1, msg: `To use ${CLASS_WORD[cls]}, add this at the very top:  ${need.includeText}` }, info }
    }
    return { ok: true, sketch: sk, info, warnings }
  } catch (e) {
    if (e instanceof Oops) return { ok: false, error: { line: e.line, msg: e.message }, info }
    throw e
  }
}

// ---------- pins: numbers in code ↔ pin names on the board ----------

// the number a pin word stands for (A0 is pin 14 on an Uno)
export function constantValue(name: string, board: BoardType): number | undefined {
  const a = name.match(/^A([0-5])$/)
  if (a) return board === 'arduino' ? 14 + Number(a[1]) : [36, 39, 34, 35, 32, 33][Number(a[1])]
  const fixed: Record<string, number> = { HIGH: 1, LOW: 0, true: 1, false: 0, OUTPUT: 1, INPUT: 0, INPUT_PULLUP: 2, DEC: 10, HEX: 16, BIN: 2, DHT11: 11, DHT22: 22 }
  if (name === 'LED_BUILTIN') return board === 'arduino' ? 13 : 2
  return fixed[name]
}

// the board's name for a pin number, or null if there is no such pin
export function pinName(n: number, board: BoardType, analog = false): string | null {
  const def = BOARDS[board]
  const all = [...def.top, ...def.bottom]
  if (board === 'arduino') {
    if (analog && n >= 0 && n <= 5) return `A${n}` // analogRead(0) means A0
    const name = n >= 14 && n <= 19 ? `A${n - 14}` : `D${n}`
    return all.includes(name) ? name : null
  }
  const name = `D${n}`
  return all.includes(name) ? name : null
}
