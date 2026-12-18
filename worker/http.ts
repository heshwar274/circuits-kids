// ======================================================================
// Small helpers shared by every part of the server.
// ======================================================================

export const DAY = 24 * 60 * 60 * 1000
// today's number, counted in India's time (for "logins on another device today")
export const today = (now = Date.now()) => Math.floor((now + 5.5 * 3600_000) / 86_400_000)

export const SESSION_DAYS = 60
export const MAX_PROGRESS_BYTES = 900_000

// an error with a message kind enough to show a child (or a teacher)
export class Problem extends Error {
  status: number
  code: string
  constructor(message: string, status = 400, code = '') {
    super(message)
    this.status = status
    this.code = code
  }
}

export const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } })

export async function readBody<T>(req: Request): Promise<T> {
  const text = await req.text()
  if (text.length > MAX_PROGRESS_BYTES + 20_000) throw new Problem('That is too much to save at once.', 413)
  try {
    return (text ? JSON.parse(text) : {}) as T
  } catch {
    throw new Problem('Something went wrong sending that. Try again.')
  }
}

export const str = (v: unknown, max = 60) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, max) : '')
export const oneOf = <T extends string>(v: unknown, list: readonly T[]): T | '' => (list.includes(v as T) ? (v as T) : '')
export const ip = (req: Request) => req.headers.get('CF-Connecting-IP') ?? 'local'

// login cookies: ck_session (players) and ck_teacher (teachers)
export function cookieToken(req: Request, name: string): string | null {
  const m = (req.headers.get('Cookie') ?? '').match(new RegExp(`(?:^|;\\s*)${name}=([a-f0-9]{64})`))
  return m ? m[1] : null
}

export function sessionCookie(req: Request, name: string, token: string | null): string {
  const secure = new URL(req.url).protocol === 'https:' ? '; Secure' : ''
  return token
    ? `${name}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}${secure}`
    : `${name}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`
}

// a password that is easy to read out or send in a message: word + word + number
export function friendlyPassword(): string {
  const words = ['spark', 'volt', 'robot', 'laser', 'magnet', 'rocket', 'buzzer', 'switch', 'motor', 'circuit', 'diode', 'sensor', 'pixel', 'radar']
  const r = crypto.getRandomValues(new Uint16Array(3))
  return `${words[r[0] % words.length]}-${words[r[1] % words.length]}-${100 + (r[2] % 900)}`
}
