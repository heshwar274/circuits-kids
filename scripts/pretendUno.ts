// A pretend Uno on a pretend USB cable, for tests: it follows the rules of the real bootloader
// (answers only for a second after a restart) and then "runs" a program that prints.
import type { UsbPort } from '../src/real/port'

export type Pretend = UsbPort & { memory: Uint8Array; speed: number; trouble: null | 'silent' | 'busy' | 'mega' | 'forgets'; unplug: () => void; heard: string; prints: string[] }

export function pretendUno(bootSpeed = 115200, ids = { usbVendorId: 0x1a86, usbProductId: 0x7523 }): Pretend {
  let out: ReadableStreamDefaultController<Uint8Array> | null = null
  let dtr = true
  let boot = false
  let timer: ReturnType<typeof setTimeout> | undefined
  let printer: ReturnType<typeof setInterval> | undefined
  let inbox: number[] = []
  let address = 0
  const say = (...b: number[]) => out?.enqueue(new Uint8Array(b))
  const runProgram = () => {
    boot = false
    clearInterval(printer)
    let i = 0
    printer = setInterval(() => out && i < uno.prints.length && say(...new TextEncoder().encode(uno.prints[i++] + '\r\n')), 60)
  }
  const restart = () => {
    clearInterval(printer)
    inbox = []
    boot = uno.trouble !== 'silent'
    clearTimeout(timer)
    timer = setTimeout(runProgram, 1000)
  }
  const obey = () => {
    for (;;) {
      const c = inbox[0]
      const size = c === 0x64 ? 4 + ((inbox[1] << 8) | inbox[2]) + 1 : c === 0x55 ? 4 : c === 0x74 ? 5 : 2
      if (!inbox.length || inbox.length < size || Number.isNaN(size)) return
      const cmd = inbox.splice(0, size)
      if (cmd[size - 1] !== 0x20) return runProgram()
      clearTimeout(timer)
      timer = setTimeout(runProgram, 1000)
      let answer: number[] = []
      if (c === 0x75) answer = uno.trouble === 'mega' ? [0x1e, 0x98, 0x01] : [0x1e, 0x95, 0x0f]
      if (c === 0x55) address = (cmd[1] | (cmd[2] << 8)) * 2
      if (c === 0x64) cmd.slice(4, -1).forEach((x, i) => (uno.memory[address + i] = uno.trouble === 'forgets' && i === 5 ? x ^ 1 : x))
      if (c === 0x74) answer = [...uno.memory.slice(address, address + ((cmd[1] << 8) | cmd[2]))]
      const reply = [0x14, ...answer, 0x10]
      say(...reply.slice(0, 3)) // answers come in pieces, like on a real cable
      if (reply.length > 3) setTimeout(() => say(...reply.slice(3)), 1)
      if (c === 0x51) setTimeout(runProgram, 20)
    }
  }
  const uno: Pretend = {
    memory: new Uint8Array(32768).fill(0xff),
    speed: 0,
    trouble: null,
    heard: '',
    prints: [],
    readable: null,
    writable: null,
    connected: true,
    getInfo: () => ids,
    async open({ baudRate }) {
      if (uno.trouble === 'busy' || uno.readable) throw new Error('Failed to open serial port.')
      uno.speed = baudRate
      uno.readable = new ReadableStream<Uint8Array>({ start: (c) => void (out = c), cancel: () => void (out = null) })
      uno.writable = new WritableStream<Uint8Array>({
        write(b) {
          if (!boot) uno.heard += new TextDecoder().decode(b)
          else if (uno.speed === bootSpeed) {
            inbox.push(...b)
            obey()
          }
        },
      })
    },
    async close() {
      uno.readable = uno.writable = out = null
    },
    async setSignals({ dataTerminalReady: on }) {
      if (on && !dtr) restart()
      dtr = !!on
    },
    unplug() {
      const c = out
      uno.readable = uno.writable = out = null
      uno.connected = false
      c?.error(new Error('The device has been lost.'))
    },
  }
  return uno
}
