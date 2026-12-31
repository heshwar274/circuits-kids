// ======================================================================
// 📱 A real phone controls the ESP32 on the laptop's screen.
// One small room per code: it passes messages between one laptop and one phone, and keeps none of them.
// No names, no accounts. The room is empty again 2 minutes after the laptop's page closes.
// ======================================================================

import { DurableObject } from 'cloudflare:workers'
import { CLOSED, CODE, KEY, MAX_MESSAGE, PING_MS } from '../src/phoneRules'
import type { RoomNews } from '../src/phoneRules'
import { PHONE } from '../src/access'
import { mustHave } from './access'
import { whoAsks } from './build'
import { allowTry, ensureSchema, triesUsedUp } from './db'
import type { Env } from './env'
import { Problem, ip, json } from './http'

const LAPTOP_AWAY = 2 * 60_000
const PHONE_QUIET = 3 * PING_MS // a phone that has not answered for so long is gone
const MAX_PER_SECOND = 60
const TEN_MINUTES = 10 * 60_000

type Side = 'laptop' | 'phone'

const tell = (ws: WebSocket, news: RoomNews) => {
  try {
    ws.send(JSON.stringify(news))
  } catch {
    // it has just gone
  }
}
const shut = (ws: WebSocket, code: number) => {
  try {
    ws.close(code)
  } catch {
    // it has just gone
  }
}

// a browser is only told why through an open link, so: open it, then close it with the reason
function refuse(code: number): Response {
  const [client, server] = Object.values(new WebSocketPair())
  server.accept()
  server.close(code)
  return new Response(null, { status: 101, webSocket: client })
}

export class PhoneRoom extends DurableObject<Env> {
  private counts = new Map<WebSocket, { from: number; n: number }>()

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')) // answered without waking the room
  }

  // a new laptop takes this code; false = another laptop has it
  async take(key: string): Promise<boolean> {
    if (await this.ctx.storage.get('key')) return false
    await this.ctx.storage.put('key', key)
    await this.ctx.storage.setAlarm(Date.now() + LAPTOP_AWAY)
    return true
  }

  async open(): Promise<boolean> {
    return !!(await this.ctx.storage.get('key'))
  }

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url)
    const side: Side = url.pathname === '/laptop' ? 'laptop' : 'phone'
    const id = url.searchParams.get('key') ?? ''
    const key = await this.ctx.storage.get<string>('key')
    if (!key || (side === 'laptop' && id !== key)) return refuse(CLOSED.noRoom)

    for (const old of this.ctx.getWebSockets(side)) {
      const same = this.ctx.getTags(old).includes(id)
      if (side === 'phone' && !same && old.readyState === WebSocket.OPEN && !this.quiet(old)) return refuse(CLOSED.busy)
      shut(old, CLOSED.replaced)
    }

    const [client, server] = Object.values(new WebSocketPair())
    this.ctx.acceptWebSocket(server, [side, id])
    server.serializeAttachment({ since: Date.now() })
    if (side === 'laptop') {
      await this.ctx.storage.deleteAlarm()
      tell(server, { t: 'code', code: url.searchParams.get('code') ?? '', key })
    }
    this.introduce()
    return new Response(null, { status: 101, webSocket: client })
  }

  // it has not asked "ping" for a while: a phone that lost its internet, or sleeps
  private quiet(ws: WebSocket) {
    const seen = this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() ?? (ws.deserializeAttachment() as { since: number }).since
    return Date.now() - seen > PHONE_QUIET
  }

  private live(side: Side, not?: WebSocket) {
    return this.ctx.getWebSockets(side).filter((w) => w !== not && w.readyState === WebSocket.OPEN)
  }

  // each side hears whether the other one is there
  private introduce(gone?: WebSocket) {
    const laptops = this.live('laptop', gone)
    const phones = this.live('phone', gone)
    laptops.forEach((w) => tell(w, { t: 'phone', on: phones.length > 0 }))
    phones.forEach((w) => tell(w, { t: 'laptop', on: laptops.length > 0 }))
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer) {
    if (typeof message !== 'string' || message.length > MAX_MESSAGE) return
    const now = Date.now()
    const c = this.counts.get(ws)
    if (!c || now - c.from > 1000) this.counts.set(ws, { from: now, n: 1 })
    else if (++c.n > MAX_PER_SECOND) return
    const fromLaptop = this.ctx.getTags(ws).includes('laptop')
    if (fromLaptop && message === 'end') return this.empty()
    if (fromLaptop && message === 'who') {
      const gone = this.live('phone').filter((w) => this.quiet(w))
      gone.forEach((w) => shut(w, CLOSED.quiet))
      return gone.length ? this.introduce() : undefined
    }
    for (const other of this.live(fromLaptop ? 'phone' : 'laptop')) other.send(message)
  }

  async webSocketClose(ws: WebSocket) {
    await this.left(ws)
  }
  async webSocketError(ws: WebSocket) {
    await this.left(ws)
  }
  private async left(ws: WebSocket) {
    this.counts.delete(ws)
    this.introduce(ws)
    if (!this.live('laptop', ws).length && (await this.open())) await this.ctx.storage.setAlarm(Date.now() + LAPTOP_AWAY)
  }

  async alarm() {
    if (!this.live('laptop').length) await this.empty()
  }
  private async empty() {
    for (const w of this.ctx.getWebSockets()) {
      tell(w, { t: 'ended' }) // (a close from another link's message can get lost: the words arrive)
      shut(w, CLOSED.ended)
    }
    await this.ctx.storage.deleteAlarm()
    await this.ctx.storage.deleteAll()
  }
}

const hex = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('')
const newCode = () => String(100_000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900_000))

// GET /api/phone/laptop (a new code) · /api/phone/laptop?code&key (come back) · /api/phone/join?code&key (the phone)
export async function phoneLink(req: Request, env: Env): Promise<Response> {
  const url = new URL(req.url)
  if (req.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return json({ error: 'Not found.' }, 404)
  if (req.headers.get('Origin') !== url.origin) return json({ error: 'Not allowed.' }, 403)
  if (!env.PHONE) return json({ error: 'Not found.' }, 404)
  const rooms = env.PHONE
  const room = (code: string) => rooms.get(rooms.idFromName(code))
  const enter = (side: Side, code: string, key: string) => room(code).fetch(new Request(`http://room/${side}?code=${code}&key=${key}`, { headers: req.headers }))

  await ensureSchema(env.DB)
  let code = url.searchParams.get('code') ?? ''
  let key = url.searchParams.get('key') ?? ''

  if (url.pathname === '/api/phone/laptop' && !code) {
    // 🔑 only where the owner ticked it (a guest has the "No code" list). The phone itself needs only the laptop's code
    try {
      if (!(await whoAsks(req, env, PHONE))) await mustHave(env, { class_code: null, access_code: null }, PHONE)
    } catch (e) {
      if (e instanceof Problem) return refuse(CLOSED.locked)
      throw e
    }
    // a whole school can share one internet address
    if (!(await allowTry(env.DB, `phone-new:${ip(req)}`, 400, TEN_MINUTES))) return refuse(CLOSED.tooMany)
    key = hex()
    for (let i = 0; i < 6; i++) {
      code = newCode()
      if (await room(code).take(key)) return enter('laptop', code, key)
    }
    return refuse(CLOSED.tooMany)
  }
  if (!CODE.test(code) || !KEY.test(key)) return refuse(CLOSED.noRoom)
  if (url.pathname === '/api/phone/laptop') return enter('laptop', code, key)
  if (url.pathname !== '/api/phone/join') return json({ error: 'Not found.' }, 404)

  // wrong codes are counted, so nobody can try them all
  const guesses = `phone-guess:${ip(req)}`
  if (await triesUsedUp(env.DB, guesses, 100, TEN_MINUTES)) return refuse(CLOSED.tooMany)
  if (await room(code).open()) return enter('phone', code, key)
  await allowTry(env.DB, guesses, 100, TEN_MINUTES)
  return refuse(CLOSED.noRoom)
}
