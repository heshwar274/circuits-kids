// ======================================================================
// 🔌 The real Arduino on the USB cable: is it there, ⬆ Upload, and its Serial Monitor.
// ======================================================================

import { create } from 'zustand'
import { Cloud } from '../cloud'
import { EMPTY_HEX } from './empty'
import { FlashError, flashUno, readHex } from './flash'
import type { FlashProblem } from './flash'
import { Line } from './port'
import type { UsbPort, UsbPorts } from './port'

// phones and tablets can't do this yet: the buttons are not shown there
const ON_PHONE = /Android|iPhone|iPad/i.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
const usb = (navigator as unknown as { serial?: UsbPorts }).serial

// the makers of the USB chips found on Arduino boards: Arduino (two numbers), CH340, FTDI, CP210x
const MAKERS = [0x2341, 0x2a03, 0x1a86, 0x0403, 0x10c4]
// Arduino boards that need a different kind of program
const OTHERS: Record<number, string> = {
  0x0010: 'Mega',
  0x0042: 'Mega',
  0x0036: 'Leonardo',
  0x8036: 'Leonardo',
  0x0037: 'Micro',
  0x8037: 'Micro',
  0x0058: 'Nano Every',
  0x0069: 'Uno R4 Minima',
  0x0369: 'Uno R4 Minima',
  0x1002: 'Uno R4 WiFi',
  0x006d: 'Uno R4 WiFi',
}
const UNOS = [0x0001, 0x0043, 0x0243]

type Board = { name: string; wrong: boolean }
function nameOf(p: UsbPort): Board {
  const { usbVendorId: maker, usbProductId: id = 0 } = p.getInfo()
  if (maker === 0x2341 || maker === 0x2a03) {
    if (OTHERS[id]) return { name: `Arduino ${OTHERS[id]}`, wrong: true }
    if (UNOS.includes(id)) return { name: 'Arduino Uno', wrong: false }
  }
  return { name: 'Arduino', wrong: false } // a copy: the upload finds out if it is really an Uno
}

const WHY: Record<FlashProblem, string> = {
  'no-answer':
    'The Arduino did not answer. Take any wires out of pins 0 and 1, unplug the USB cable and plug it in again, then press ⬆ Upload. Only an Arduino Uno works for now.',
  'wrong-chip': 'This board is not an Arduino Uno. Only the Uno works for now.',
  lost: 'The sending stopped in the middle. Check the cable, then press ⬆ Upload again.',
  'not-saved': 'The code did not arrive correctly. Press ⬆ Upload again.',
  'too-big': 'This program is too big for this board.',
}
const BUSY_PORT = 'Another program is using your Arduino. Close the Arduino IDE and other Circuit Kids tabs, then try again.'
const PULLED_OUT = 'The cable was pulled out. Plug it in again.'

const MAX_LINES = 500
const MAX_WIDTH = 500

// the last uploaded program (kept, so ▶ Start works after the page is opened again too)
type Sent = { hex: string; speed: number; talks: boolean; listens: boolean; stopped: boolean }
const SENT_KEY = 'uno-sent'
function lastSent(): Sent | null {
  try {
    const s = JSON.parse(localStorage.getItem(SENT_KEY) ?? 'null') as Sent | null
    return s && typeof s.hex === 'string' ? s : null
  } catch {
    return null
  }
}

export type RealUno = {
  can: 'yes' | 'browser' | 'no' // can this browser talk to a board? 'browser' = another browser could; 'no' = nothing is shown
  board: Board | null // null = none connected
  busy: null | 'preparing' | 'sending' | 'testing'
  job: 'upload' | 'stop' | 'start' // what it is busy with
  done: number // 0 … 1 of this part
  note: { good: boolean; text: string; help?: boolean } | null
  reading: boolean // the real Serial Monitor is open
  lines: string[]
  sent: Sent | null // the last uploaded program
  show: 'screen' | 'real' // whose messages the Serial tab shows
}

export const useUno = create<RealUno>(() => ({
  can: 'no', // until the server says it can prepare code for an Uno
  board: null,
  busy: null,
  job: 'upload',
  done: 0,
  note: null,
  reading: false,
  lines: [],
  sent: lastSent(),
  show: 'screen',
}))
const set = useUno.setState
const get = useUno.getState

function keep(sent: Sent) {
  set({ sent })
  try {
    localStorage.setItem(SENT_KEY, JSON.stringify(sent))
  } catch {
    // no room: it is remembered until the page closes
  }
}

let port: UsbPort | null = null
let monitor: Line | null = null

// which of the boards the user allowed is plugged in?
async function detect() {
  if (!usb) return
  const here = (await usb.getPorts()).filter((p) => p.connected !== false)
  port = port && here.includes(port) ? port : (here.find((p) => !nameOf(p).wrong) ?? here[0] ?? null)
  set({ board: port ? nameOf(port) : null })
}
async function begin() {
  if (ON_PHONE) return
  const server = await Cloud.health()
  if (!server.ok || !server.data.uno) return
  set({ can: usb ? 'yes' : 'browser' })
  if (!usb) return
  const look = () => void detect().catch(() => {})
  look()
  usb.addEventListener('connect', () => {
    set({ note: null })
    look()
  })
  usb.addEventListener('disconnect', look)
}
void begin()

// 🔌 Connect: the browser shows its own list, and the user picks the board (once)
export async function connect() {
  if (!usb) return
  try {
    port = await usb.requestPort({ filters: MAKERS.map((usbVendorId) => ({ usbVendorId })) })
    set({ board: nameOf(port), note: null })
  } catch {
    set({ note: { good: false, text: 'No Arduino was picked. Is it missing from the list?', help: true } })
  }
}

// ---------- the Serial Monitor ----------

const withoutNotes = (code: string) => code.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, '')
export const usesSerial = (code: string) => /\bSerial\s*\.\s*\w+/.test(withoutNotes(code))
export const readsSerial = (code: string) => /\bSerial\s*\.\s*(read|available|parseInt)\b/.test(withoutNotes(code))
const speedOf = (code: string) => Number(withoutNotes(code).match(/\bSerial\s*\.\s*begin\s*\(\s*(\d+)/)?.[1]) || 9600
const savedSpeed = () => get().sent?.speed ?? 9600

export async function stopReading() {
  const m = monitor
  monitor = null
  set({ reading: false })
  await m?.close()
}

export async function startReading() {
  if (!port || get().busy) return
  await stopReading()
  let line: Line
  try {
    line = await Line.open(port, savedSpeed())
  } catch {
    set({ note: { good: false, text: BUSY_PORT } })
    return
  }
  monitor = line
  const words = new TextDecoder()
  let lines = ['']
  let timer = 0
  const show = () => {
    timer = 0
    if (monitor === line) set({ lines: lines.at(-1) === '' ? lines.slice(0, -1) : lines })
  }
  line.onData = (bytes) => {
    const [first, ...more] = words.decode(bytes, { stream: true }).replaceAll('\r', '').replaceAll('\0', '').split('\n')
    lines = [...lines.slice(0, -1), (lines.at(-1) + first).slice(0, MAX_WIDTH), ...more.map((l) => l.slice(0, MAX_WIDTH))].slice(-MAX_LINES)
    timer ||= window.setTimeout(show, 100)
  }
  line.onLost = () => {
    if (monitor !== line) return
    void stopReading()
    set({ note: { good: false, text: PULLED_OUT } })
  }
  set({ reading: true, lines: [], show: 'real', note: null })
  try {
    await line.restart() // from the beginning, so nothing the board says in setup() is missed
    lines = ['']
    show()
  } catch {
    // this board does not restart over the cable: just read on
  }
}

export async function sendToUno(text: string) {
  await monitor?.write(new TextEncoder().encode(text)).catch(() => set({ note: { good: false, text: 'The message did not reach the Arduino. Check the cable.' } }))
}

// ---------- ⬆ Upload, ⏹ Stop and ▶ Start ----------

// send a prepared program; null = it worked, otherwise what went wrong
async function send(hex: string, job: RealUno['job']): Promise<string | null> {
  await stopReading()
  if (!port) return PULLED_OUT // e.g. while the code was being prepared
  set({ busy: 'sending', job, done: 0, note: null })
  try {
    await flashUno(port, readHex(hex), (busy, done) => set({ busy, done }))
    return null
  } catch (e) {
    if (e instanceof FlashError) return WHY[e.why]
    console.error(e)
    await detect().catch(() => {})
    return port ? BUSY_PORT : PULLED_OUT
  }
}

const fail = (msg: string, line = 0) => {
  set({ busy: null, note: { good: false, text: line ? `Line ${line}: ${msg}` : msg } })
  return { line, msg }
}

// the program is on the board: remember it, and read what it says
async function nowRunning(sent: Sent, text: string) {
  keep(sent)
  set({ busy: null, board: { name: 'Arduino Uno', wrong: false }, lines: [] })
  if (sent.talks) await startReading()
  if (!get().note) set({ note: { good: true, text } })
}

// null = it worked; line 0 = the problem is not in one line of the code
export async function uploadToUno(code: string): Promise<{ line: number; msg: string } | null> {
  if (get().busy || !port) return { line: 0, msg: '' }
  set({ busy: 'preparing', job: 'upload', done: 0, note: null })
  const built = await Cloud.build(code)
  if (!built.ok) return fail(built.error)
  const ready = built.data
  if (!ready.ok) return fail(ready.line ? `The real Arduino does not understand this line (${ready.msg}).` : ready.msg, ready.line)
  const bad = await send(ready.hex, 'upload')
  if (bad) return fail(bad)
  await nowRunning({ hex: ready.hex, speed: speedOf(code), talks: usesSerial(code), listens: readsSerial(code), stopped: false }, 'Your code is running on your Arduino!')
  return null
}

// ⏹ an Uno always runs its last program, so stopping = sending it an empty one
export async function stopUno() {
  if (get().busy || !port) return
  const bad = await send(EMPTY_HEX, 'stop')
  if (bad) return void fail(bad)
  const { sent } = get()
  if (sent) keep({ ...sent, stopped: true })
  set({ busy: null, lines: [], note: { good: true, text: sent ? 'Your Arduino is stopped. Press ▶ Start Arduino to run your code again.' : 'Your Arduino is stopped. Press ⬆ Upload to run your code.' } })
}

// ▶ the last uploaded code once more (already prepared, so it is quick)
export async function startUno(): Promise<boolean> {
  const { sent, busy } = get()
  if (busy || !port || !sent) return false
  const bad = await send(sent.hex, 'start')
  if (bad) return void fail(bad), false
  await nowRunning({ ...sent, stopped: false }, 'Your Arduino is running your last uploaded code again!')
  return sent.talks
}
