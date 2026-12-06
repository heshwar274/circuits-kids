import { pinCode } from './board'
import type { Cond, Program, Stmt, Value } from './program'

// ======================================================================
// The 💡 Code help: a block program told in kid words, one line per block.
// ======================================================================

export type HelpLine = { depth: number; text: string; kind: 'heading' | 'block' | 'branch' }

const pin = (p: string) => (p.startsWith('D') ? `pin ${pinCode(p)}` : `pin ${p}`)
const num = (n: number) => (Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2))))

export function valueWords(v: Value): string {
  switch (v.k) {
    case 'num':
      return num(v.n)
    case 'var':
      return v.name
    case 'analog':
      return `read analog ${pin(v.pin)}`
    case 'digital':
      return `read ${pin(v.pin)}`
    case 'temp':
      return `temperature °C on ${pin(v.pin)}`
    case 'dist':
      return `distance cm (trig ${pinCode(v.trig)}, echo ${pinCode(v.echo)})`
    case 'random':
      return `random ${num(v.min)} to ${num(v.max)}`
    case 'phoneSlider':
      return `phone slider "${v.name}"`
    case 'time':
      return 'seconds since start'
    case 'humidity':
      return `humidity % (DHT11 on ${pin(v.pin)})`
    case 'dhtTemp':
      return `DHT temperature °C (on ${pin(v.pin)})`
    case 'irButton':
      return `remote button (IR receiver on ${pin(v.pin)})`
    case 'keypad':
      return 'keypad code'
    case 'card':
      return 'card number'
    case 'steps':
      return 'steps counted'
  }
}

export function condWords(c: Cond): string {
  switch (c.k) {
    case 'cmp':
      return `${valueWords(c.a)} ${c.op} ${valueWords(c.b)}`
    case 'pressed':
      return `button pressed on ${pin(c.pin)}`
    case 'high':
      return `${pin(c.pin)} is HIGH`
    case 'phoneSwitch':
      return `phone switch "${c.name}" is ON`
    case 'phoneHold':
      return `phone button "${c.name}" is held`
  }
}

function stmtLines(s: Stmt, depth: number): HelpLine[] {
  const line = (text: string): HelpLine => ({ depth, text, kind: 'block' })
  const inner = (list: Stmt[]) => list.flatMap((x) => stmtLines(x, depth + 1))
  switch (s.t) {
    case 'write':
      return [line(`💡 turn ${pin(s.pin)} ${s.on ? 'ON' : 'OFF'}`)]
    case 'pwm':
      return [line(`🔆 set brightness of ${pin(s.pin)} to ${valueWords(s.value)}`)]
    case 'wait':
      return [line(`⏱️ wait ${valueWords(s.secs)} second${s.secs.k === 'num' && s.secs.n === 1 ? '' : 's'}`)]
    case 'repeat':
      return [{ depth, text: `🔁 repeat ${valueWords(s.times)} times:`, kind: 'branch' }, ...inner(s.body)]
    case 'if':
      return [
        { depth, text: `🤔 if ${condWords(s.cond)}:`, kind: 'branch' },
        ...inner(s.body),
        ...(s.else ? [{ depth, text: '🤔 else:', kind: 'branch' as const }, ...inner(s.else)] : []),
      ]
    case 'set':
      return [line(`📦 set ${s.name} to ${valueWords(s.a)}${s.op ? ` ${s.op} ${valueWords(s.b)}` : ''}`)]
    case 'change':
      return [line(`📦 change ${s.name} by ${valueWords(s.by)}`)]
    case 'print':
      return [line(`🖥️ print "${s.text}"${s.value ? ` + ${valueWords(s.value)}` : ''}`)]
    case 'tone':
      return [line(`🎵 play note on ${pin(s.pin)} at ${valueWords(s.freq)} Hz`)]
    case 'noTone':
      return [line(`🔇 stop the sound on ${pin(s.pin)}`)]
    case 'servo':
      return [line(`🦾 turn servo on ${pin(s.pin)} to ${valueWords(s.angle)}°`)]
    case 'lcd':
      return [line(`📺 screen line ${s.line} shows "${s.text}"${s.value ? ` + ${valueWords(s.value)}` : ''}`)]
    case 'lcdClear':
      return [line('📺 clear the screen')]
    case 'phoneShow':
      return [line(`📱 send to phone ${s.label} = ${valueWords(s.value)}`)]
    case 'phoneNotify':
      return [line(`📱 phone alert "${s.text}"`)]
  }
}

export function describeProgram(p: Program): HelpLine[] {
  const lines: HelpLine[] = []
  if (p.setup.length) {
    lines.push({ depth: 0, text: '▶ WHEN THE BOARD STARTS (once)', kind: 'heading' })
    p.setup.forEach((s) => lines.push(...stmtLines(s, 1)))
  }
  if (p.loop.length) {
    lines.push({ depth: 0, text: '🔁 FOREVER (again and again)', kind: 'heading' })
    p.loop.forEach((s) => lines.push(...stmtLines(s, 1)))
  }
  return lines
}

// the name of each kind of block, for "your code still needs …"
const TYPE_WORDS: Record<string, string> = {
  write: '💡 turn pin ON/OFF',
  pwm: '🔆 set brightness',
  wait: '⏱️ wait',
  repeat: '🔁 repeat',
  if: '🤔 if … else',
  set: '📦 set variable',
  change: '📦 change variable',
  print: '🖥️ print',
  tone: '🎵 play note',
  noTone: '🔇 stop sound',
  servo: '🦾 turn servo',
  lcd: '📺 screen line shows',
  lcdClear: '📺 clear screen',
  phoneShow: '📱 send to phone',
  phoneNotify: '📱 phone alert',
  'v:analog': 'read analog pin',
  'v:digital': 'read pin',
  'v:temp': 'temperature °C',
  'v:dist': 'distance cm',
  'v:random': 'random number',
  'v:phoneSlider': 'phone slider',
  'v:time': 'seconds since start',
  'v:humidity': 'humidity %',
  'v:dhtTemp': 'DHT temperature °C',
  'v:irButton': 'remote button',
  'v:keypad': 'keypad code',
  'v:card': 'card number',
  'v:steps': 'steps counted',
  'c:pressed': 'button pressed',
  'c:high': 'pin is HIGH',
  'c:phoneSwitch': 'phone switch is ON',
  'c:phoneHold': 'phone button held',
}
export const blockWords = (type: string) => TYPE_WORDS[type] ?? type

// the kinds of block the answer uses that the kid's program does not have yet
export function missingBlocks(have: Set<string>, answer: Set<string>): string[] {
  return [...answer].filter((t) => !have.has(t) && t !== 'v:num' && t !== 'v:var').map(blockWords)
}
