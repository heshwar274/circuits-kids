// ======================================================================
// 🔨 The compiler: turns Arduino code into the numbers a real Uno understands (an Intel HEX file),
// with the same tools as the Arduino IDE (arduino-cli).
//   POST /compile { code }  →  { ok: true, hex, flash, ram }  or  { ok: false, line, msg }
// Only our own server may ask (COMPILER_KEY), and it has checked the code before.
// On this computer: npm run dev starts it.
// ======================================================================
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { CLI, cliArgs, cliEnv } from './tool.mjs'

const PORT = Number(process.env.PORT ?? 8790)
const HOST = process.env.HOST ?? '127.0.0.1'
const KEY = process.env.COMPILER_KEY ?? ''
const MAX_CODE = 60_000
const AT_ONCE = Number(process.env.AT_ONCE ?? 2)
const MAX_WAITING = 40
const TIME_LIMIT = 60_000
const INCLUDES = ['Arduino.h', 'Servo.h', 'LiquidCrystal_I2C.h', 'Wire.h', 'SPI.h', 'DHT.h']

// a # line may only be #define, or #include of a library we have; no machine code and no reading of files
function forbidden(code) {
  // without comments, and without words in quotes (except the name after #include)
  const bare = code.replace(/\/\/.*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, (s, at) =>
    s[0] === '/' ? ' ' : /#\s*include\s*$/.test(code.slice(code.lastIndexOf('\n', at) + 1, at)) ? s : '""',
  )
  if (/\\\s*\n|\?\?=|%:|\bR"|\b(asm|__\w+|_Pragma)\b/.test(bare)) return 'This code uses something that Circuit Kids cannot send to an Arduino.'
  for (const line of bare.split('\n')) {
    if (!line.includes('#')) continue
    const inc = line.match(/^\s*#\s*include\s*[<"]([^>"]+)[>"]\s*$/)
    if (inc && !INCLUDES.includes(inc[1])) return `The library ${inc[1]} cannot be used on a real Arduino yet.`
    if (!inc && !/^\s*#\s*define\s+\w+[^#]*$/.test(line)) return 'Only #include and #define lines may start with #.'
  }
  return null
}

function run(args) {
  return new Promise((done) => {
    const p = spawn(CLI, [...cliArgs, ...args], { env: cliEnv, windowsHide: true })
    let out = ''
    const add = (d) => (out = (out + d).slice(-200_000))
    p.stdout.on('data', add)
    p.stderr.on('data', add)
    const timer = setTimeout(() => {
      out += '\nTIME LIMIT'
      p.kill('SIGKILL')
    }, TIME_LIMIT)
    p.on('error', (e) => (clearTimeout(timer), done({ code: -1, out: String(e) })))
    p.on('close', (code) => (clearTimeout(timer), done({ code, out })))
  })
}

async function compile(code) {
  const dir = await mkdtemp(join(tmpdir(), 'ck-'))
  try {
    const sketch = join(dir, 'sketch')
    await mkdir(sketch)
    await writeFile(join(sketch, 'sketch.ino'), code)
    const { code: exit, out } = await run(['compile', '--fqbn', 'arduino:avr:uno', '--warnings', 'none', '--output-dir', join(dir, 'out'), sketch])
    if (exit === 0) {
      const size = (re) => Number(out.match(re)?.[1] ?? 0)
      return { ok: true, hex: await readFile(join(dir, 'out', 'sketch.ino.hex'), 'utf8'), flash: size(/uses (\d+) bytes/), ram: size(/Global variables use (\d+) bytes/) }
    }
    const e = out.match(/sketch\.ino:(\d+)(?::\d+)?: (?:fatal )?error: (.+)/)
    if (e) return { ok: false, line: Number(e[1]), msg: e[2].trim() }
    if (/too big|Not enough memory|will not fit|overflowed/i.test(out)) return { ok: false, line: 0, msg: 'This program is too big for an Arduino Uno.' }
    console.error(out.slice(-2000))
    return { ok: false, line: 0, msg: 'The code could not be prepared. Try again in a moment.', retry: true }
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {})
  }
}

// a few at a time, the others wait in a row
let busy = 0
const waiting = []
async function turn(job) {
  if (busy >= AT_ONCE) {
    if (waiting.length >= MAX_WAITING) return { ok: false, line: 0, msg: 'Very many people are uploading right now. Try again in a minute.', retry: true }
    await new Promise((go) => waiting.push(go))
  }
  busy++
  try {
    return await job()
  } finally {
    busy--
    waiting.shift()?.()
  }
}

const server = createServer(async (req, res) => {
  const send = (status, data) => res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(data))
  try {
    if (req.method === 'GET' && req.url === '/health') return send(200, { ok: true })
    if (req.method !== 'POST' || req.url !== '/compile') return send(404, { ok: false })
    if (KEY && req.headers['x-compiler-key'] !== KEY) return send(403, { ok: false })
    let body = ''
    for await (const part of req) if ((body += part).length > MAX_CODE * 2) return send(413, { ok: false, line: 0, msg: 'This code is too long.' })
    const { code } = JSON.parse(body)
    if (typeof code !== 'string' || !code.trim() || code.length > MAX_CODE) return send(400, { ok: false, line: 0, msg: 'This code is too long, or empty.' })
    const no = forbidden(code)
    if (no) return send(200, { ok: false, line: 0, msg: no })
    const t = Date.now()
    await warm
    const result = await turn(async () => {
      const first = await compile(code)
      return first.retry ? compile(code) : first // the tools tripped over each other: once more
    })
    console.log(`${result.ok ? `ok ${result.flash} bytes` : `mistake: ${result.msg}`} in ${Date.now() - t} ms`)
    send(200, result)
  } catch (e) {
    console.error(e)
    send(500, { ok: false, line: 0, msg: 'The code could not be prepared. Try again in a moment.', retry: true })
  }
})
// build something small before anyone asks: the first time is slow
const warm = turn(() => compile('void setup() {}\nvoid loop() {}\n')).catch(() => ({ ok: false }))
server.listen(PORT, HOST, async () => console.log((await warm).ok ? `🔨 compiler ready on http://${HOST}:${PORT}` : '🔨 the compiler does not work: run npm run compiler:setup'))
