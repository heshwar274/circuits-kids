// ======================================================================
// Talking to the Circuit Kids server (worker/index.ts). Every call answers
// { ok: true, data } or { ok: false, error, code } with a message kind enough to show a child.
// ======================================================================

import type { Player, Progress, SignUpDetails } from './rules'

export type Account = { email: string; weeklyEmail: boolean }
export type Session = { player: Player; progress: Progress; account: Account }
export type Answer<T> = { ok: true; data: T } | { ok: false; error: string; code: string; status: number }

const OFFLINE = "Can't reach Circuit Kids right now. Check the internet and try again."

async function call<T>(method: string, path: string, body?: unknown, keepalive = false): Promise<Answer<T>> {
  let res: Response
  try {
    res = await fetch(`/api/${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'same-origin',
      keepalive,
    })
  } catch {
    return { ok: false, error: OFFLINE, code: 'offline', status: 0 }
  }
  let data: unknown = null
  try {
    data = await res.json()
  } catch {
    // not JSON (e.g. the server is missing): handled below
  }
  if (res.ok && data) return { ok: true, data: data as T }
  const err = (data ?? {}) as { error?: string; code?: string }
  return { ok: false, error: err.error ?? OFFLINE, code: err.code ?? (res.status >= 500 || !data ? 'offline' : ''), status: res.status }
}

export type Upload = { progress: Progress; titles: Record<string, string>; total: number }

export const Cloud = {
  register: (username: string, avatar: string, password: string, details: Partial<SignUpDetails>, moved?: Upload) =>
    call<Session>('POST', 'register', { username, avatar, password, details, ...(moved ? { moved: true, ...moved } : {}) }),
  login: (username: string, password: string) => call<Session>('POST', 'login', { username, password }),
  logout: () => call<{ ok: true }>('POST', 'logout', {}),
  me: () => call<Session>('GET', 'me'),
  // keepalive: still sent when the page is closing (only small bodies are allowed)
  save: (upload: Upload) => {
    const size = JSON.stringify(upload).length
    return call<{ progress: Progress }>('PUT', 'progress', upload, size < 60_000)
  },
  changePassword: (old: string, password: string) => call<{ ok: true }>('POST', 'account/password', { old, password }),
  setEmail: (change: Partial<Account>) => call<{ account: Account }>('POST', 'account/email', change),
  deleteAccount: (password: string) => call<{ ok: true }>('POST', 'account/delete', { password }),
  forgot: (username: string) => call<{ mail: boolean }>('POST', 'forgot', { username }),
  reset: (username: string, code: string, password: string) => call<Session>('POST', 'reset', { username, code, password }),
}

// ---------- admin page ----------

export type AdminPlayer = {
  id: string
  username: string
  avatar: string
  email: string | null
  age: number | null
  grade: string | null
  experience: string | null
  language: string | null
  country: string | null
  school: string | null
  trainer: string | null
  weekly_email: number
  created_at: number
  last_seen_at: number
  moved_from_device: number
  consent_at: number | null
  done: number
  total: number
  done_this_week: number
}

async function adminCall<T>(key: string, method: string, path: string, body?: unknown): Promise<Answer<T>> {
  try {
    const res = await fetch(`/api/admin/${path}`, {
      method,
      headers: { 'X-Admin-Key': key, ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    const data = await res.json().catch(() => null)
    if (res.ok && data) return { ok: true, data: data as T }
    const err = (data ?? {}) as { error?: string; code?: string }
    return { ok: false, error: err.error ?? OFFLINE, code: err.code ?? '', status: res.status }
  } catch {
    return { ok: false, error: OFFLINE, code: 'offline', status: 0 }
  }
}

export const Admin = {
  players: (key: string) => adminCall<{ players: AdminPlayer[]; mail: boolean; now: number }>(key, 'GET', 'players'),
  resetPassword: (key: string, id: string) => adminCall<{ password: string }>(key, 'POST', 'reset-password', { id }),
  remove: (key: string, id: string) => adminCall<{ ok: true }>(key, 'POST', 'delete', { id }),
  sendWeekly: (key: string) => adminCall<{ players: number; sent: number }>(key, 'POST', 'send-weekly', {}),
}
