// ======================================================================
// Passwords, login tokens and signed links (Web Crypto, built into Workers).
// ======================================================================

const enc = new TextEncoder()
const hex = (buf: ArrayBuffer | Uint8Array) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')

export function randomToken(bytes = 32): string {
  return hex(crypto.getRandomValues(new Uint8Array(bytes)))
}

export function randomId(): string {
  return randomToken(9)
}

export async function sha256(text: string): Promise<string> {
  return hex(await crypto.subtle.digest('SHA-256', enc.encode(text)))
}

// equal-time compare, so the time taken gives nothing away
export function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

// PBKDF2 (Workers allow at most 100 000 rounds). Stored as "pbkdf2$rounds$salt$hash".
const ROUNDS = 100_000

async function pbkdf2(password: string, salt: string, rounds: number): Promise<string> {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: rounds }, key, 256)
  return hex(bits)
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomToken(16)
  return `pbkdf2$${ROUNDS}$${salt}$${await pbkdf2(password, salt, ROUNDS)}`
}

export async function checkPassword(password: string, stored: string): Promise<boolean> {
  const [kind, rounds, salt, hash] = stored.split('$')
  if (kind !== 'pbkdf2' || !salt || !hash) return false
  return sameText(await pbkdf2(password, salt, Number(rounds)), hash)
}

// a short signature for links in emails (e.g. "stop the weekly email")
export async function sign(secret: string, text: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(text))).slice(0, 32)
}
