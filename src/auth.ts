import { create } from 'zustand'
import { READY, canUse } from './access'
import type { Access } from './access'
import { useCircuit } from './store'
import { PATH, trackOfStep } from './path'
import { bookGradeOf } from './schoolBooks'
import { setBoardLookup, setCodeLookup } from './progress'
import { packBoard, packDraft, unpackBoard } from './savedBoard'
import { EMPTY_PROGRAM } from './program'
import { Cloud, courseShown } from './cloud'
import type { Account, Session, Upload } from './cloud'
import { MAX_BOARD } from './rules'
import type { Player, Progress, SignUpDetails } from './rules'

// ======================================================================
// Player accounts: register, log in, and keep each player's stars and code.
// Accounts live in the cloud (worker/ + Cloudflare D1), so a player can log in on any phone or computer.
// A copy of the progress stays on this device: a short internet drop loses nothing, it is sent later.
// Accounts made before the cloud (kept only in this browser) move to the cloud by themselves at login.
// ======================================================================

export * from './rules'
export type { Account } from './cloud'

const SESSION_KEY = 'ck-cloud-session' // the logged-in player (so a page refresh keeps them in)
const GUEST_KEY = 'ck-guest-access' // 🔑 what is open without a code
const ACCOUNT_KEY = 'ck-cloud-account' // their email choice + class (so the school logo shows at once)
const KNOWN_KEY = 'ck-known-players' // players who logged in on this device ("Tap your picture")
const cacheKey = (id: string) => `ck-cloud-progress-${id}`
const sentKey = (id: string) => `ck-cloud-sent-${id}` // finished steps the cloud already has (so unsent stars can be counted after a refresh)
const dirtyKey = (id: string) => `ck-cloud-unsent-${id}` // progress not sent to the cloud yet
// before the cloud: accounts and progress kept only in this browser
const OLD_ACCOUNTS_KEY = 'ck-accounts'
const oldProgressKey = (id: string) => `ck-progress-${id}`
const oldBadgesKey = (id: string) => `ck-badges-seen-${id}`

// ---------- reading and writing this device's storage ----------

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
    // storage full or blocked: the cloud still has it
  }
}
const forget = (key: string) => {
  try {
    localStorage.removeItem(key)
  } catch {
    // nothing to do
  }
}

const empty = (): Progress => ({ completed: [], codes: {}, libraries: [], badgesSeen: [] })

// join two copies of the same player's progress: no star is lost; `mine` wins for code typed on both
function joinProgress(theirs: Progress, mine: Progress): Progress {
  return {
    completed: [...new Set([...theirs.completed, ...mine.completed])],
    codes: { ...theirs.codes, ...mine.codes },
    boards: { ...theirs.boards, ...mine.boards },
    libraries: mine.libraries ?? theirs.libraries ?? [],
    badgesSeen: [...new Set([...(theirs.badgesSeen ?? []), ...(mine.badgesSeen ?? [])])],
    marks: [...new Set([...(theirs.marks ?? []), ...(mine.marks ?? [])])],
    goal: mine.goal ?? theirs.goal,
  }
}

// how many steps count for a student: the main path, the missions of their own class's book, and (when they see it) their Arduino course
const totalSteps = (grade: string | null | undefined, course: boolean) => {
  const tracks = ['main', `book${bookGradeOf(grade)}`, ...(course ? [`course${bookGradeOf(grade)}`] : [])]
  return PATH.filter((_, i) => tracks.includes(trackOfStep(i))).length
}
const titleOf = (id: string) => PATH.find((p) => p.id === id)?.title ?? id

// ---------- accounts from before the cloud ----------

type OldAccount = Player & Partial<SignUpDetails> & { salt: string; hash: string }

// the old (browser-only) password scramble, to check the password before moving the account
async function oldHash(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`)
  if (globalThis.crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data)
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
  }
  let h = 2166136261
  data.forEach((b) => (h = Math.imul(h ^ b, 16777619)))
  return `f${(h >>> 0).toString(16)}`
}

const oldAccounts = () => read<OldAccount[]>(OLD_ACCOUNTS_KEY, [])
const findOld = (username: string) => oldAccounts().find((a) => a.username.toLowerCase() === username.trim().toLowerCase())

function oldProgressOf(a: OldAccount): Progress {
  const p = read<Progress>(oldProgressKey(a.id), empty())
  return { ...p, badgesSeen: [...new Set([...(p.badgesSeen ?? []), ...read<string[]>(oldBadgesKey(a.id), [])])] }
}

// try to move a browser-only account to the cloud (only when its password is right)
async function moveOldAccount(a: OldAccount, password: string): Promise<{ session?: Session; error?: string }> {
  if ((await oldHash(password, a.salt)) !== a.hash) return { error: 'That password is not right. Try again!' }
  const progress = oldProgressOf(a)
  const upload: Upload = { progress, titles: Object.fromEntries(progress.completed.map((id) => [id, titleOf(id)])), total: totalSteps(a.grade, true) }
  const details: Partial<SignUpDetails> = {
    email: a.email ?? '',
    age: a.age,
    consent: a.consent,
    grade: a.grade,
    experience: a.experience,
    language: a.language,
    country: a.country,
    school: a.school,
    trainer: a.trainer,
  }
  const res = await Cloud.register(a.username, a.avatar, password, details, upload)
  if (!res.ok)
    return {
      error:
        res.code === 'taken'
          ? `Another player now has the name ${a.username}. Make a new account with a different name. (Your stars from before stay saved on this device.)`
          : res.error,
    }
  // moved: this device does not need its own copy any more
  write(OLD_ACCOUNTS_KEY, oldAccounts().filter((x) => x.id !== a.id))
  forget(oldBadgesKey(a.id))
  // (the old progress copy is kept a little longer, just in case)
  return { session: res.data }
}

// ---------- players remembered on this device ----------

function remember(p: Player) {
  const known = read<Player[]>(KNOWN_KEY, []).filter((k) => k.id !== p.id && k.username.toLowerCase() !== p.username.toLowerCase())
  write(KNOWN_KEY, [p, ...known].slice(0, 12))
}

export const KnownPlayers = {
  // for the "Tap your picture" list: cloud players seen here, plus accounts still waiting to move
  list(): Player[] {
    const known = read<Player[]>(KNOWN_KEY, [])
    const waiting = oldAccounts()
      .filter((a) => !known.some((k) => k.username.toLowerCase() === a.username.toLowerCase()))
      .map((a) => ({ id: a.id, username: a.username, avatar: a.avatar }))
    return [...known, ...waiting]
  },
  forget(id: string) {
    write(KNOWN_KEY, read<Player[]>(KNOWN_KEY, []).filter((k) => k.id !== id))
  },
}

// ======================================================================
// Who is playing right now
// ======================================================================

// more to send before a logout (gameSync.ts)
export const beforeLogout: (() => Promise<void>)[] = []

type AuthState = {
  status: 'out' | 'in' | 'guest'
  player: Player | null
  account: Account | null // email + weekly email choice (null until the cloud answers)
  outWhy: 'other-device' | null // why this device was logged out (shown at the front door)
  marks: string[] // 🚀 what the skip tests of the Quick start left behind (course/quick.ts)
  syncing: 'saved' | 'saving' | 'waiting' // waiting = no internet: progress is kept on this device for now
  unsentStars: number // finished without internet, not in the cloud yet
  sendBeforeLogout: () => Promise<boolean> // true = everything is in the cloud
  register: (username: string, avatar: string, password: string, details: SignUpDetails) => Promise<string | null> // null = it worked
  login: (username: string, password: string) => Promise<string | null>
  resetWithCode: (username: string, code: string, password: string) => Promise<string | null>
  playAsGuest: () => void
  logout: () => void // (sendBeforeLogout first; what is still unsent waits here for the next login)
  guestAccess: Access | undefined // 🔑 what the owner opened for people without a code; undefined = not known yet
  setGuestAccess: (a: Access) => void
  setAccount: (a: Account) => void
  accountDeleted: () => void
}

let progress: Progress = empty()
let applying = false // true while the store is filled from saved progress (that is not a change to save)

function fillBoard(p: Progress, alsoGoHome: boolean) {
  applying = true
  useCircuit.setState({
    completed: p.completed.filter((id) => PATH.some((x) => x.id === id)),
    libraries: p.libraries ?? [],
    goal: p.goal ?? null,
    ...(alsoGoHome ? { screen: 'home' as const, step: -1 } : {}),
  })
  useAuth.setState({ marks: p.marks ?? [] })
  applying = false
}

// the saved session survives a page refresh (checked with the cloud just after the page opens)
const restored = read<Player | null>(SESSION_KEY, null)
if (restored) progress = read<Progress>(cacheKey(restored.id), empty())

export const useAuth = create<AuthState>((set, get) => {
  // a player is now logged in: keep the session, join with anything unsent on this device, fill the board
  function begin(s: Session) {
    const unsent = read<boolean>(dirtyKey(s.player.id), false)
    const local = read<Progress | null>(cacheKey(s.player.id), null)
    progress = unsent && local ? joinProgress(s.progress, local) : s.progress
    nowSent(s.player.id, s.progress.completed)
    write(SESSION_KEY, s.player)
    write(cacheKey(s.player.id), progress)
    remember(s.player)
    fillBoard(progress, true)
    write(ACCOUNT_KEY, s.account)
    set({ status: 'in', player: s.player, account: s.account, syncing: 'saved', outWhy: null, unsentStars: countUnsent() })
    if (unsent) scheduleSave(0)
  }

  return {
    status: restored ? 'in' : 'out',
    player: restored,
    account: restored ? read<Account | null>(ACCOUNT_KEY, null) : null,
    outWhy: null,
    marks: progress.marks ?? [],
    syncing: restored && read<boolean>(dirtyKey(restored.id), false) ? 'waiting' : 'saved',
    unsentStars: restored ? unsentOf(progress.completed, read<string[]>(sentKey(restored.id), progress.completed)) : 0,

    register: async (username, avatar, password, details) => {
      const tidy = (t: string) => t.trim().replace(/\s+/g, ' ').slice(0, 60)
      const res = await Cloud.register(username.trim(), avatar, password, {
        ...details,
        email: details.email.trim().toLowerCase(),
        school: tidy(details.school),
        trainer: tidy(details.trainer),
      })
      if (!res.ok) return res.error
      begin(res.data)
      return null
    },

    login: async (username, password) => {
      if (get().player) await flushSave()
      const res = await Cloud.login(username.trim(), password)
      if (res.ok) {
        begin(res.data)
        return null
      }
      // not in the cloud yet, but saved on this device from before? move it now
      const old = res.code === 'no-player' ? findOld(username) : undefined
      if (old) {
        const moved = await moveOldAccount(old, password)
        if (moved.error) return moved.error
        begin(moved.session!)
        return null
      }
      return res.error
    },

    resetWithCode: async (username, code, password) => {
      const res = await Cloud.reset(username.trim(), code.trim(), password)
      if (!res.ok) return res.error
      begin(res.data)
      return null
    },

    // (forget the player first, so their saved stars are never overwritten by the empty board)
    playAsGuest: () => {
      progress = empty()
      set({ status: 'guest', player: null, account: null })
      fillBoard(progress, true)
    },

    sendBeforeLogout: async () => {
      const id = get().player?.id
      if (!id) return true
      await Promise.race([Promise.all([flushSave(), ...beforeLogout.map((send) => send())]), new Promise((done) => setTimeout(done, 6000))]) // (very slow internet: ask instead of waiting on)
      return !read<boolean>(dirtyKey(id), false) && !read<string[]>(`module2-unsent:${id}`, []).length // (📖 chapter results: gameSync.ts)
    },

    logout: () => {
      void Cloud.logout()
      signOutHere()
    },

    guestAccess: read<Access | undefined>(GUEST_KEY, undefined),
    setGuestAccess: (guestAccess) => {
      write(GUEST_KEY, guestAccess)
      set({ guestAccess })
    },

    setAccount: (account) => {
      write(ACCOUNT_KEY, account)
      set({ account })
    },

    // the account is gone from the cloud: forget it on this device too
    accountDeleted: () => {
      const p = get().player
      if (p) {
        forget(cacheKey(p.id))
        forget(dirtyKey(p.id))
        forget(sentKey(p.id))
        Object.keys(localStorage).filter((k) => k.startsWith('module2') && k.endsWith(`:${p.id}`)).forEach(forget) // 📖 chapter results
        KnownPlayers.forget(p.id)
      }
      signOutHere()
    },
  }
})

// back to the front door on this device (anything unsent stays here and is sent after the next login)
function signOutHere(why: AuthState['outWhy'] = null) {
  keepBoard() // (the circuit just built is kept with the unsent work)
  clearTimeout(saveTimer)
  forget(SESSION_KEY)
  forget(ACCOUNT_KEY)
  progress = empty()
  useAuth.setState({ status: 'out', player: null, account: null, syncing: 'saved', outWhy: why, unsentStars: 0 })
  fillBoard(progress, true)
}

// ---------- saving to the cloud ----------

let saveTimer: ReturnType<typeof setTimeout> | undefined
let sentCompleted = new Set<string>(restored ? read<string[]>(sentKey(restored.id), progress.completed) : []) // finished steps the cloud already knows
function nowSent(id: string, completed: string[]) {
  sentCompleted = new Set(completed)
  write(sentKey(id), completed)
}
function unsentOf(completed: string[], sent: Iterable<string>) {
  const known = new Set(sent)
  return completed.filter((id) => !known.has(id)).length
}
const countUnsent = () => unsentOf(progress.completed, sentCompleted)
let saving: Promise<void> | null = null

function scheduleSave(delay = 1500) {
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => void flushSave(), delay)
}

async function flushSave(): Promise<void> {
  keepBoard()
  clearTimeout(saveTimer)
  const player = useAuth.getState().player
  if (!player || !read<boolean>(dirtyKey(player.id), false)) return
  if (saving) await saving // one save at a time
  saving = (async () => {
    useAuth.setState({ syncing: 'saving' })
    const titles = Object.fromEntries(progress.completed.filter((id) => !sentCompleted.has(id)).map((id) => [id, titleOf(id)]))
    const sent = progress
    const res = await Cloud.save({ progress: sent, titles, total: totalSteps(useAuth.getState().account?.grade, courseShown(useAuth.getState().account)) })
    if (useAuth.getState().player?.id !== player.id) return // logged out meanwhile
    if (res.ok) {
      nowSent(player.id, res.data.progress.completed)
      // stars finished on another device appear here too
      if (progress === sent) {
        progress = joinProgress(res.data.progress, progress)
        write(cacheKey(player.id), progress)
        forget(dirtyKey(player.id))
        if (progress.completed.length !== useCircuit.getState().completed.length || (progress.marks ?? []).length !== useAuth.getState().marks.length) fillBoard(progress, false)
      }
      useAuth.setState({ syncing: progress === sent ? 'saved' : 'saving', unsentStars: countUnsent() })
    } else if (res.status === 401) {
      // logged out on the server (e.g. password changed elsewhere): keep the copy, ask to log in again
      signOutHere(whyOut(res.code))
    } else {
      useAuth.setState({ syncing: 'waiting', unsentStars: countUnsent() })
      scheduleSave(30_000) // try again in a while
    }
  })()
  try {
    await saving
  } finally {
    saving = null
  }
}

// ✨ before a new version opens: keep the board and send what is waiting
export const saveNow = () => flushSave()

const whyOut = (code: string) => (code === 'other-device' ? 'other-device' : null)

// 📱 one device at a time: every 30 seconds (and when the page comes back) ask if this device is still the one.
// Logged in somewhere else? Out here, with what is not sent yet kept for this student's next login here.
async function stillHere() {
  const player = useAuth.getState().player
  if (!player || document.visibilityState !== 'visible') return
  const res = await Cloud.alive()
  if (!res.ok && res.status === 401 && useAuth.getState().player?.id === player.id) signOutHere(whyOut(res.code))
}
if (typeof window !== 'undefined') {
  setInterval(() => void stillHere(), 30_000)
  document.addEventListener('visibilitychange', () => void stillHere())
}

// back online, or the page is being hidden/closed: send what is waiting
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => void flushSave())
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void flushSave()
  })
}

function changed() {
  const player = useAuth.getState().player
  if (!player) return
  write(cacheKey(player.id), progress)
  write(dirtyKey(player.id), true)
  scheduleSave()
}

// ---------- badges already celebrated (saved with the progress) ----------

export const BadgesSeen = {
  get: (): string[] => progress.badgesSeen ?? [],
  add(name: string) {
    if (progress.badgesSeen?.includes(name)) return
    progress = { ...progress, badgesSeen: [...(progress.badgesSeen ?? []), name] }
    changed()
  },
}

// 🚀 marks of the skip tests (a guest keeps them until the page is closed)
export function addMarks(marks: string[]) {
  progress = { ...progress, marks: [...new Set([...(progress.marks ?? []), ...marks])] }
  useAuth.setState({ marks: progress.marks })
  changed()
}

// ---------- keep saving while a logged-in player plays ----------

if (restored) {
  fillBoard(progress, false)
  // check the session with the cloud and pick up stars from other devices
  void Cloud.me().then((res) => {
    const st = useAuth.getState()
    if (st.player?.id !== restored.id) return
    if (res.ok) {
      const unsent = read<boolean>(dirtyKey(restored.id), false)
      progress = unsent ? joinProgress(res.data.progress, progress) : res.data.progress
      nowSent(restored.id, res.data.progress.completed)
      write(cacheKey(restored.id), progress)
      remember(res.data.player)
      write(SESSION_KEY, res.data.player)
      fillBoard(progress, false)
      write(ACCOUNT_KEY, res.data.account)
      useAuth.setState({ player: res.data.player, account: res.data.account })
      if (unsent) scheduleSave(0)
    } else if (res.status === 401) {
      signOutHere(whyOut(res.code)) // the login ran out: log in again (the unsent copy is kept and sent after login)
    }
    // no internet: keep playing with this device's copy
  })
}

// the owner or the teacher may open more lessons while a student is playing: look again when they come to Home or Lessons
let accountAt = 0
export async function refreshAccount() {
  const player = useAuth.getState().player
  if (!player || Date.now() - accountAt < 20_000) return
  accountAt = Date.now()
  const res = await Cloud.me()
  if (!res.ok || useAuth.getState().player?.id !== player.id) return
  useAuth.getState().setAccount(res.data.account)
  // 🚀 the teacher may have let this student skip a Quick start week
  if (res.data.progress.marks?.some((m) => !progress.marks?.includes(m))) {
    progress = { ...progress, marks: [...new Set([...(progress.marks ?? []), ...res.data.progress.marks])] }
    write(cacheKey(player.id), progress)
    useAuth.setState({ marks: progress.marks })
  }
}

// the key a mission's code is saved under
const missionKey = (step: number) => (step === -1 ? 'free' : PATH[step]?.id ?? 'free')

// (guests too: their work is kept until the page is closed)
setCodeLookup((key) => progress.codes[key])
setBoardLookup((key) => {
  keepBoard()
  return progress.boards?.[key]
})

// ---------- 💾 the circuit of each mission, saved a moment after the last change ----------

type BoardState = ReturnType<typeof useCircuit.getState>
let boardWaiting: BoardState | null = null
let boardTimer: ReturnType<typeof setTimeout> | undefined

// ⌨️ “Code already written”: the ready code is not the player's work, so what they wrote themselves stays as it was
const readyCode = () => {
  const { status, account, guestAccess } = useAuth.getState()
  return canUse((status === 'in' ? account?.access : guestAccess) ?? null, READY)
}
const ownBlocks = (step: number, saved: string | undefined) => {
  const old = unpackBoard(saved)
  const item = PATH[step]
  const typed = item?.kind === 'mission' && item.mission.code !== undefined
  return { program: old?.program ?? EMPTY_PROGRAM, lang: old?.lang ?? (typed ? ('code' as const) : ('blocks' as const)) }
}

function keepBoard() {
  clearTimeout(boardTimer)
  const s = boardWaiting
  boardWaiting = null
  const key = s && missionKey(s.step)
  if (!key) return
  const text = s.step === -1 ? packDraft(s) : packBoard(readyCode() ? { ...s, ...ownBlocks(s.step, progress.boards?.[key]) } : s)
  if (text === (progress.boards?.[key] ?? '') || text.length > MAX_BOARD) return
  progress = { ...progress, boards: { ...progress.boards, [key]: text } }
  changed()
}

useCircuit.subscribe((state, prev) => {
  if (applying || state.demo || prev.demo || useAuth.getState().status === 'out') return // (a teacher's demo is never saved)
  if (state.step !== prev.step || state.screen !== 'play') keepBoard() // leaving a mission: keep it right away
  else if (prev.screen === 'play' && (state.step === -1 || PATH[state.step]?.kind === 'mission') && (state.build !== prev.build || state.parts !== prev.parts || state.wires !== prev.wires || state.program !== prev.program || state.lang !== prev.lang)) {
    boardWaiting = state
    clearTimeout(boardTimer)
    boardTimer = setTimeout(keepBoard, 800)
  }
  let dirty = false
  if (state.completed !== prev.completed) {
    progress = { ...progress, completed: [...new Set([...progress.completed, ...state.completed])] }
    dirty = true
  }
  if (state.goal !== prev.goal) {
    progress = { ...progress, goal: state.goal ?? undefined }
    dirty = true
  }
  if (state.libraries !== prev.libraries && !(readyCode() && (state.step !== prev.step || state.screen !== prev.screen))) {
    progress = { ...progress, libraries: state.libraries }
    dirty = true
  }
  // typed code is saved per mission, a moment after the typing stops
  if (state.code !== prev.code && state.screen === 'play' && state.step === prev.step && !(readyCode() && state.step !== -1)) {
    progress = { ...progress, codes: { ...progress.codes, [missionKey(state.step)]: state.code } }
    dirty = true
  }
  if (dirty) changed()
})
