import { create } from 'zustand'
import { useCircuit } from './store'
import { PATH } from './path'
import { setCodeLookup } from './progress'

// ======================================================================
// Player accounts: register, log in, and keep each player's stars and code.
// For now everything is kept in this browser (localStorage). The functions are async,
// so a cloud service (Firebase, Supabase…) can replace LocalAccounts later without touching the pages.
// ======================================================================

export type Player = { id: string; username: string; avatar: string }
export type Progress = { completed: string[]; codes: Record<string, string>; libraries?: string[] } // libraries: installed in the player's space

// details asked at sign-up: the email gets the weekly progress report
// (consent: a grown-up agreed to the account and the emails; empty text = skipped)
export type SignUpDetails = {
  email: string
  age: number
  consent: boolean
  grade: string // school class, '' = skipped
  experience: '' | 'never' | 'little' | 'yes' // done circuits before?
  language: string // the weekly email's language
  country: string
  school: string // optional
  trainer: string // optional: the trainer or teacher's name
}
type StoredAccount = Player & Partial<SignUpDetails> & { salt: string; hash: string; createdAt: number; consentAt?: number }

export const GRADES = ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', 'Not in school']
export const EXPERIENCE = [
  { id: 'never', label: '🌱 Never' },
  { id: 'little', label: '🔋 A little' },
  { id: 'yes', label: '⚡ Yes!' },
] as const
export const LANGUAGES = ['English', 'हिन्दी Hindi', 'తెలుగు Telugu', 'தமிழ் Tamil', 'ಕನ್ನಡ Kannada', 'മലയാളം Malayalam', 'मराठी Marathi', 'বাংলা Bengali']
export const COUNTRIES = ['India', 'United States', 'United Kingdom', 'Canada', 'Australia', 'United Arab Emirates', 'Singapore', 'Other']

// the ages a player can pick (17 means "17 or older")
export const AGES = Array.from({ length: 13 }, (_, i) => i + 5)

export const AVATARS = ['🦊', '🐼', '🐯', '🦁', '🐸', '🐙', '🦄', '🐲', '🤖', '👾', '🚀', '⚡', '🦉', '🐬', '🐝', '🌈']

const ACCOUNTS_KEY = 'ck-accounts'
const SESSION_KEY = 'ck-session'
const progressKey = (id: string) => `ck-progress-${id}`

// ---------- rules, with kind messages ----------

export function usernameProblem(name: string): string | null {
  if (name.length < 3) return 'Your name needs at least 3 letters.'
  if (name.length > 16) return 'Your name can have at most 16 letters.'
  if (!/^[A-Za-z0-9_]+$/.test(name)) return 'Use only letters, numbers and _ (no spaces).'
  return null
}
export function emailProblem(email: string): string | null {
  if (!email) return 'Type an email, so we can send your weekly report.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return 'That email does not look right. It should look like name@example.com'
  return null
}
export function ageProblem(age: number): string | null {
  return AGES.includes(age) ? null : 'Pick your age.'
}
export function consentProblem(consent: boolean): string | null {
  return consent ? null : 'Ask a grown-up to read and tick the box that says they agree.'
}
export function passwordProblem(pw: string): string | null {
  if (pw.length < 6) return 'Your password needs at least 6 characters.'
  return null
}

// ---------- scrambling passwords (so they are never stored as plain text) ----------

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`)
  if (globalThis.crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data)
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
  }
  // (old browsers on plain http have no crypto.subtle: a simple scramble instead)
  let h = 2166136261
  data.forEach((b) => (h = Math.imul(h ^ b, 16777619)))
  return `f${(h >>> 0).toString(16)}`
}
const randomId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

// ---------- the account storage (local for now) ----------

const read = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage full or blocked: nothing we can do
  }
}

const toPlayer = (a: StoredAccount): Player => ({ id: a.id, username: a.username, avatar: a.avatar })
type Result = { ok: true; player: Player } | { ok: false; error: string }

export const LocalAccounts = {
  // players who have used this computer (for the "Who's playing?" picker)
  players(): Player[] {
    return read<StoredAccount[]>(ACCOUNTS_KEY, []).map(toPlayer)
  },
  async register(username: string, avatar: string, password: string, details: SignUpDetails): Promise<Result> {
    const problem = usernameProblem(username) ?? emailProblem(details.email) ?? ageProblem(details.age) ?? consentProblem(details.consent) ?? passwordProblem(password)
    if (problem) return { ok: false, error: problem }
    const accounts = read<StoredAccount[]>(ACCOUNTS_KEY, [])
    if (accounts.some((a) => a.username.toLowerCase() === username.toLowerCase()))
      return { ok: false, error: `Someone is already called ${username}. Try another name!` }
    const salt = randomId()
    const account: StoredAccount = { id: randomId(), username, avatar, ...details, consentAt: Date.now(), salt, hash: await hashPassword(password, salt), createdAt: Date.now() }
    write(ACCOUNTS_KEY, [...accounts, account])
    return { ok: true, player: toPlayer(account) }
  },
  async login(username: string, password: string): Promise<Result> {
    const account = read<StoredAccount[]>(ACCOUNTS_KEY, []).find((a) => a.username.toLowerCase() === username.trim().toLowerCase())
    if (!account) return { ok: false, error: `There is no player called ${username || '…'} on this computer yet. Make a new account!` }
    if ((await hashPassword(password, account.salt)) !== account.hash) return { ok: false, error: 'That password is not right. Try again!' }
    return { ok: true, player: toPlayer(account) }
  },
  load(id: string): Progress {
    return read<Progress>(progressKey(id), { completed: [], codes: {} })
  },
  save(id: string, progress: Progress) {
    write(progressKey(id), progress)
  },
}

// ======================================================================
// Who is playing right now
// ======================================================================

type AuthState = {
  status: 'out' | 'in' | 'guest'
  player: Player | null
  register: (username: string, avatar: string, password: string, details: SignUpDetails) => Promise<string | null> // null = it worked
  login: (username: string, password: string) => Promise<string | null>
  playAsGuest: () => void
  logout: () => void
}

// the saved session survives a page refresh
const restored = (() => {
  const id = read<string | null>(SESSION_KEY, null)
  return id ? LocalAccounts.players().find((p) => p.id === id) ?? null : null
})()

let progress: Progress = restored ? LocalAccounts.load(restored.id) : { completed: [], codes: {} }

// put a player's stars on the board, or clear them
function startSession(player: Player | null) {
  progress = player ? LocalAccounts.load(player.id) : { completed: [], codes: {} }
  useCircuit.setState({ completed: progress.completed.filter((id) => PATH.some((p) => p.id === id)), libraries: progress.libraries ?? [], screen: 'home', step: -1 })
}

export const useAuth = create<AuthState>((set) => ({
  status: restored ? 'in' : 'out',
  player: restored,
  register: async (username, avatar, password, details) => {
    const tidy = (t: string) => t.trim().replace(/\s+/g, ' ').slice(0, 60)
    const res = await LocalAccounts.register(username.trim(), avatar, password, {
      ...details,
      email: details.email.trim().toLowerCase(),
      school: tidy(details.school),
      trainer: tidy(details.trainer),
    })
    if (!res.ok) return res.error
    write(SESSION_KEY, res.player.id)
    startSession(res.player)
    set({ status: 'in', player: res.player })
    return null
  },
  login: async (username, password) => {
    const res = await LocalAccounts.login(username, password)
    if (!res.ok) return res.error
    write(SESSION_KEY, res.player.id)
    startSession(res.player)
    set({ status: 'in', player: res.player })
    return null
  },
  // (forget the player first, so their saved stars are never overwritten by the empty board)
  playAsGuest: () => {
    set({ status: 'guest', player: null })
    startSession(null)
  },
  logout: () => {
    localStorage.removeItem(SESSION_KEY)
    set({ status: 'out', player: null })
    startSession(null)
  },
}))

// ---------- keep saving while a logged-in player plays ----------

if (restored) useCircuit.setState({ completed: progress.completed, libraries: progress.libraries ?? [] })

// the key a mission's code is saved under
const missionKey = (step: number) => (step === -1 ? 'free' : PATH[step]?.id ?? 'free')

setCodeLookup((key) => (useAuth.getState().status === 'in' ? progress.codes[key] : undefined))

let saveTimer: ReturnType<typeof setTimeout> | undefined
useCircuit.subscribe((state, prev) => {
  const player = useAuth.getState().player
  if (!player) return
  let changed = false
  if (state.completed !== prev.completed) {
    progress = { ...progress, completed: state.completed }
    changed = true
  }
  if (state.libraries !== prev.libraries) {
    progress = { ...progress, libraries: state.libraries }
    changed = true
  }
  // typed code is saved per mission, a moment after the typing stops
  if (state.code !== prev.code && state.screen === 'play' && state.step === prev.step) {
    progress = { ...progress, codes: { ...progress.codes, [missionKey(state.step)]: state.code } }
    changed = true
  }
  if (!changed) return
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => LocalAccounts.save(player.id, progress), 400)
})
