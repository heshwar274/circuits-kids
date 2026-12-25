import { create } from 'zustand'
import { beforeLogout, useAuth } from './auth'
import { Cloud } from './cloud'
import { readWork, workKey, writeWork } from './modules/keep'
import { isGameId, joinWork } from './modules/work'

// ======================================================================
// 🎮 Sends the chapter games of a logged-in student to the server, and brings back what they did on another device.
// Without internet the work waits on this device and is sent later. Guests and teachers send nothing.
// ======================================================================

// round: goes up when results came in from the server (then the open pages look again)
export const useGameSync = create<{ round: number }>(() => ({ round: 0 }))

const waitingKey = (player: string) => `module2-unsent:${player}`
const waiting = (player: string): string[] => {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(waitingKey(player)) ?? '[]')
    return Array.isArray(list) ? list.filter(isGameId) : []
  } catch {
    return []
  }
}
const setWaiting = (player: string, ids: string[]) => {
  try {
    if (ids.length) localStorage.setItem(waitingKey(player), JSON.stringify([...new Set(ids)]))
    else localStorage.removeItem(waitingKey(player))
  } catch {
    // no room: it is sent with the next change
  }
}
const now = () => useAuth.getState().player?.id

let timer: ReturnType<typeof setTimeout> | undefined
const later = (ms: number) => {
  clearTimeout(timer)
  timer = setTimeout(() => void send(), ms)
}

export function gameChanged(id: string, player: string) {
  if (player !== now()) return // a guest
  setWaiting(player, [...waiting(player), id])
  later(1500)
}

let sending: Promise<void> | null = null
async function send(): Promise<void> {
  clearTimeout(timer)
  if (sending) await sending
  const player = now()
  if (!player) return
  sending = (async () => {
    for (const id of waiting(player)) {
      const work = readWork(id, player)
      const res = await Cloud.saveGame(id, work)
      if (now() !== player) return
      if (!res.ok && (res.status === 0 || res.status >= 500)) return later(30_000) // no internet: try again in a while
      if (!res.ok && res.status === 401) return // logged out: it is sent after the next login
      if (readWork(id, player).at === work.at) setWaiting(player, waiting(player).filter((x) => x !== id)) // (changed meanwhile: send again)
      else later(500)
    }
  })()
  try {
    await sending
  } finally {
    sending = null
  }
}

// after a login, and when the page opens: join this device and the server
async function fetchGames(player: string) {
  const res = await Cloud.games()
  if (!res.ok || now() !== player) return
  const there = new Map(res.data.games.map((g) => [g.id, g.work]))
  const here = Object.keys(localStorage).flatMap((k) => {
    const [name, id, who] = k.split(':')
    return name === 'module2' && who === player && isGameId(id) ? [id] : []
  })
  const unsent = waiting(player)
  for (const [id, theirs] of there) {
    if (!localStorage.getItem(workKey(id, player))) {
      writeWork(id, player, theirs)
      continue
    }
    const mine = readWork(id, player)
    const all = joinWork(theirs, mine)
    writeWork(id, player, all)
    const count = (w: typeof all) => (w.mission?.length ?? 0) * 1000 + Object.keys(w.stars ?? {}).length
    if ((mine.at ?? 0) > (theirs.at ?? 0) || count(all) > count(theirs)) unsent.push(id)
  }
  unsent.push(...here.filter((id) => !there.has(id))) // done before games were kept on the server
  setWaiting(player, unsent)
  useGameSync.setState((s) => ({ round: s.round + 1 }))
  if (unsent.length) later(0)
}

if (typeof window !== 'undefined') {
  let last: string | undefined
  const look = () => {
    const player = now()
    if (player === last) return
    last = player
    if (player) void fetchGames(player)
  }
  useAuth.subscribe(look)
  look()
  beforeLogout.push(send)
  window.addEventListener('online', () => void send())
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void send()
  })
}
