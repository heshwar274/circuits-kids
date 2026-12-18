import { useAuth } from './auth'
import { Cloud } from './cloud'
import { addEdit, change, joinHow, lastPage, newHow, shrink, voltLines } from './howText'
import type { How, HowEvent, Who } from './howText'
import { PATH } from './path'
import { programToCode } from './program'
import { useCircuit } from './store'

// ======================================================================
// ✍️ Watches how the code of a mission is written, for the student's teacher (and for "Volt types only 2 lines").
// It stops when the mission is complete. A teacher's demo is never recorded; a guest's record is never sent.
// ======================================================================

type S = ReturnType<typeof useCircuit.getState>
type Kept = { how: How; joined: boolean } // joined: what the cloud already had is in it

const keptKey = (player: string) => `ck-how-${player}` // records not sent yet
const readKept = (player: string): Record<string, Kept> => {
  try {
    return JSON.parse(localStorage.getItem(keptKey(player)) ?? '{}') as Record<string, Kept>
  } catch {
    return {}
  }
}
function keep(player: string, id: string, kept: Kept | null) {
  const all = readKept(player)
  if (kept) all[id] = kept
  else delete all[id]
  try {
    if (Object.keys(all).length) localStorage.setItem(keptKey(player), JSON.stringify(all))
    else localStorage.removeItem(keptKey(player))
  } catch {
    // storage full: it is still sent to the cloud
  }
}

let now: (Kept & { id: string; player: string | null; text: string; lastAt: number; unsent: boolean }) | null = null
let writer: Who = 's' // who makes the next change (the game itself, unless somebody says so)

// do something to the code as the student, as Volt, or as a paste
export function writeAs(who: Who, fn: () => void) {
  writer = who
  try {
    fn()
  } finally {
    writer = 's'
  }
}

const missionOf = (s: S) => {
  const item = PATH[s.step]
  return item?.kind === 'mission' ? item.mission : null
}
const textOf = (s: S) => (s.lang === 'code' ? s.code : programToCode(s.program, 'arduino', missionOf(s)?.phone ?? 'wifi'))

// seconds since the last thing that happened; a long break counts as one minute
function tick() {
  if (!now) return false
  const gap = (Date.now() - now.lastAt) / 1000
  now.lastAt += Math.round(Math.min(gap, 1e9)) * 1000
  now.how = { ...now.how, secs: now.how.secs + Math.round(Math.min(60, Math.max(0, gap))) }
  return gap < 3
}

function note(event: HowEvent[1], text = '') {
  if (!now) return
  tick()
  now.how = { ...now.how, events: [...now.how.events, [now.how.secs, event, text.slice(0, 120)] as HowEvent].slice(-60) }
  touched()
}
export const noteHint = (level: number) => note('hint', String(level))
export const noteTyped = (line: string) => note('typed', line)
export const noteAnswer = (right: boolean, asked: string) => note(right ? 'right' : 'wrong', asked)

// how many lines Volt already typed in this mission
export const linesByVolt = () => (now ? voltLines(now.how) : 0)

// ---------- copy and paste inside the student's own code is not "pasted" ----------

let copied = { text: '', who: 'k' as Who }
export function noteCopy(from: number, to: number) {
  if (!now) return
  const p = lastPage(now.how)
  const who = p.who.slice(from, to)
  copied = { text: p.text.slice(from, to), who: who.includes('p') ? 'p' : who.includes('v') ? 'v' : 'k' }
}
export const whoPasted = (text: string): Who => (copied.text && text.replace(/\r/g, '') === copied.text ? copied.who : 'p')

// ---------- a mission opens and closes ----------

function open(s: S) {
  const item = PATH[s.step]
  now = null
  if (s.demo || s.screen !== 'play' || item?.kind !== 'mission' || s.completed.includes(item.id)) return
  const player = useAuth.getState().player?.id ?? null
  const text = textOf(s)
  const kept = player ? readKept(player)[item.id] : undefined
  const fresh = newHow(text, s.lang, item.mission.steps.some((x) => x.type !== undefined), Date.now())
  now = { id: item.id, player, text, lastAt: Date.now(), unsent: !!kept, how: kept ? joinHow(kept.how, fresh) : fresh, joined: !player || !!kept?.joined }
  if (!now.joined) void join(now)
}

// what the student already did here on another visit or device comes first
async function join(me: NonNullable<typeof now>): Promise<boolean> {
  const res = await Cloud.how(me.id)
  if (!res.ok || me.joined) return me.joined
  if (res.data.how) me.how = joinHow(res.data.how, me.how)
  me.joined = true
  return true
}

let timer: ReturnType<typeof setTimeout> | undefined
function touched() {
  if (!now?.player) return
  now.unsent = true
  keep(now.player, now.id, { how: now.how, joined: now.joined })
  timer ??= setTimeout(() => void send(), 20_000)
}

async function send() {
  clearTimeout(timer)
  timer = undefined
  const me = now
  if (!me?.player || !me.unsent) return
  if (!me.joined && !(await join(me))) return // (offline: it stays on this device and is sent on a later visit)
  if (useAuth.getState().player?.id !== me.player) return
  const how = me.how
  me.unsent = false
  const res = await Cloud.saveHow(me.id, how)
  if (res.ok) {
    if (me.how === how) keep(me.player, me.id, null)
  } else me.unsent = true
}

// records left from an earlier visit (no internet then)
async function sendLeft() {
  const player = useAuth.getState().player?.id
  if (!player) return
  for (const [id, kept] of Object.entries(readKept(player))) {
    if (now?.id === id || useAuth.getState().player?.id !== player) continue
    if (!kept.joined) {
      const res = await Cloud.how(id)
      if (!res.ok) return
      if (res.data.how) kept.how = joinHow(res.data.how, kept.how)
      kept.joined = true
    }
    const res = await Cloud.saveHow(id, kept.how)
    if (res.ok || res.status === 400) keep(player, id, null)
    else return
  }
}

useCircuit.subscribe((s, prev) => {
  if (s.step !== prev.step || s.screen !== prev.screen || s.demo !== prev.demo) {
    if (now) void send()
    open(s)
    return
  }
  if (!now) return
  if (s.code !== prev.code || s.program !== prev.program || s.lang !== prev.lang) {
    const text = textOf(s)
    const c = change(now.text, text)
    if (c) {
      const who: Who = s.lang !== prev.lang ? (s.lang === 'code' ? 'b' : 's') : writer
      const quick = tick()
      now.how = shrink({ ...addEdit(now.how, c, who, quick), lang: s.lang })
      now.text = text
      touched()
    } else if (s.lang !== prev.lang) now.how = { ...now.how, lang: s.lang }
  }
  if (s.completed !== prev.completed && s.completed.includes(now.id)) {
    note('done')
    now.how = { ...now.how, done: true }
    touched()
    void send()
    now = null // the rest is play: the teacher sees how the mission was solved
  }
})

if (typeof window !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void send()
  })
  window.addEventListener('online', () => void sendLeft())
  useAuth.subscribe((a, b) => {
    if (a.player?.id !== b.player?.id && a.player) void sendLeft()
  })
  open(useCircuit.getState())
  setTimeout(() => void sendLeft(), 5000)
}
