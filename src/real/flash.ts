// ======================================================================
// Putting a program into an Arduino Uno over the USB cable.
// The Uno waits about a second after a restart for a new program (its "bootloader"), and
// understands a small language called STK500: the same one the Arduino IDE speaks to it.
// ======================================================================

import { Line, pause } from './port'
import type { UsbPort } from './port'

export type FlashProblem = 'no-answer' | 'wrong-chip' | 'lost' | 'not-saved' | 'too-big'
export class FlashError extends Error {
  why: FlashProblem
  constructor(why: FlashProblem) {
    super(why)
    this.why = why
  }
}

const OK = 0x10
const IN_SYNC = 0x14
const END = 0x20
const PAGE = 128 // the Uno's memory is written in blocks of 128 bytes
const SPEEDS = [
  { baud: 115200, room: 32256, tries: 3 }, // Uno, and newer Nanos
  { baud: 57600, room: 30720, tries: 2 }, // older Nanos (the same chip)
]

// an Intel HEX file → the bytes to write, starting at address 0
export function readHex(hex: string): Uint8Array {
  const out: number[] = []
  let base = 0
  for (const raw of hex.split('\n')) {
    const row = raw.trim()
    if (!row) continue
    const b = row.slice(1).match(/../g)?.map((x) => parseInt(x, 16)) ?? []
    if (row[0] !== ':' || b.length !== b[0] + 5 || (b.reduce((a, x) => a + x, 0) & 255) !== 0) throw new Error('bad hex file')
    const [n, hi, lo, type] = b
    const data = b.slice(4, 4 + n)
    if (type === 1) break
    if (type === 2) base = ((data[0] << 8) | data[1]) << 4
    else if (type === 4) base = ((data[0] << 8) | data[1]) << 16
    else if (type === 0) {
      const at = base + ((hi << 8) | lo)
      while (out.length < at) out.push(0xff)
      data.forEach((x, i) => (out[at + i] = x))
    }
  }
  return new Uint8Array(out)
}

// questions and answers with the bootloader
class Talk {
  private line: Line
  private got: number[] = []
  private wake: () => void = () => {}
  constructor(line: Line) {
    this.line = line
    line.onData = (d) => {
      for (const x of d) this.got.push(x)
      this.wake()
    }
  }

  // wait until the answer is complete, or the time is up
  private async until(ready: () => boolean, ms: number) {
    const end = Date.now() + ms
    while (!ready()) {
      const left = end - Date.now()
      if (left <= 0) return false
      await new Promise<void>((r) => {
        const t = setTimeout(r, left)
        this.wake = () => {
          clearTimeout(t)
          r()
        }
      })
    }
    return true
  }

  async hello(): Promise<boolean> {
    const heard = () => this.got.some((x, i) => x === IN_SYNC && this.got[i + 1] === OK)
    this.got = []
    for (let i = 0; i < 8; i++) {
      await this.line.write([0x30, END])
      if (await this.until(heard, 120)) {
        await pause(60) // late answers to the earlier hellos
        return true
      }
    }
    return false
  }

  async ask(cmd: number[], answer = 0): Promise<number[]> {
    this.got = []
    await this.line.write(cmd)
    if (!(await this.until(() => this.got.length >= answer + 2, 1500))) throw new FlashError('lost')
    if (this.got[0] !== IN_SYNC || this.got[answer + 1] !== OK) throw new FlashError('lost')
    return this.got.slice(1, answer + 1)
  }
}

// progress: 0 … 1 while writing, then 0 … 1 while reading it back to be sure
export async function flashUno(port: UsbPort, program: Uint8Array, progress: (part: 'sending' | 'testing', done: number) => void) {
  for (const { baud, room, tries } of SPEEDS) {
    const line = await Line.open(port, baud)
    try {
      const uno = new Talk(line)
      let awake = false
      for (let t = 0; t < tries && !awake; t++) {
        await line.restart()
        awake = await uno.hello()
      }
      if (!awake) continue

      // the chip's own name: 1E 95 xx = ATmega328
      const chip = await uno.ask([0x75, END], 3)
      if (chip[0] !== 0x1e || chip[1] !== 0x95 || ![0x0f, 0x14, 0x16].includes(chip[2])) throw new FlashError('wrong-chip')
      if (program.length > room) throw new FlashError('too-big')

      await uno.ask([0x50, END])
      const blocks = Math.ceil(program.length / PAGE)
      const block = (i: number) => Array.from({ length: PAGE }, (_, k) => program[i * PAGE + k] ?? 0xff)
      const goTo = (i: number) => {
        const word = (i * PAGE) / 2
        return uno.ask([0x55, word & 255, word >> 8, END])
      }
      for (let i = 0; i < blocks; i++) {
        await goTo(i)
        await uno.ask([0x64, 0, PAGE, 0x46, ...block(i), END])
        progress('sending', (i + 1) / blocks)
      }
      for (let i = 0; i < blocks; i++) {
        await goTo(i)
        const back = await uno.ask([0x74, 0, PAGE, 0x46, END], PAGE)
        if (block(i).some((x, k) => x !== back[k])) throw new FlashError('not-saved')
        progress('testing', (i + 1) / blocks)
      }
      await uno.ask([0x51, END]) // done: the Uno starts the new program
      return
    } finally {
      await line.close()
    }
  }
  throw new FlashError('no-answer')
}
