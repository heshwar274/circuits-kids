// 📱 What the laptop, the server and a real phone agree on (src/phoneLink.ts, src/components/PhonePage.tsx, worker/phoneRoom.ts).

export const CODE = /^\d{6}$/ // the code on the laptop's screen
export const KEY = /^[a-f0-9]{32}$/ // the laptop's and the phone's own secret, to come back after a short break
export const MAX_MESSAGE = 8000
export const PING_MS = 15_000

// why the server closed the link (WebSocket close codes)
export const CLOSED = {
  ended: 4000, // the laptop ended it, or its page has been closed for a while
  replaced: 4001, // the same laptop or phone came in again, in a newer page
  quiet: 4002, // the phone did not answer for a while: it may come in again
  locked: 4003, // 🔑 the owner has not opened this for them
  noRoom: 4004, // no laptop shows this code
  busy: 4009, // another phone is using this code
  tooMany: 4029,
} as const

export type InputKind = 'switches' | 'holds' | 'sliders'

// laptop → phone: everything the phone shows
export type PhoneScreen = {
  t: 'screen'
  running: boolean
  switches: string[]
  holds: string[]
  sliders: string[]
  shows: [string, number[]][]
  notes: string[]
  inputs: { switches: Record<string, boolean>; holds: Record<string, boolean>; sliders: Record<string, number> }
}
// phone → laptop: a finger moved something
export type PhoneTouch = { t: 'in'; kind: InputKind; name: string; value: boolean | number }

// server → laptop: the code to show, and whether a phone is there. Server → phone: whether the laptop is there, or that it is over
export type RoomNews = { t: 'code'; code: string; key: string } | { t: 'phone'; on: boolean } | { t: 'laptop'; on: boolean } | { t: 'ended' }

// the phone may only touch controls the program really has, with values that fit
export function goodTouch(m: unknown, screen: Pick<PhoneScreen, InputKind>): PhoneTouch | null {
  const x = m as Partial<PhoneTouch> | null
  if (!x || typeof x !== 'object' || x.t !== 'in' || typeof x.name !== 'string') return null
  if (x.kind !== 'switches' && x.kind !== 'holds' && x.kind !== 'sliders') return null
  if (!screen[x.kind].includes(x.name)) return null
  if (x.kind !== 'sliders') return typeof x.value === 'boolean' ? { t: 'in', kind: x.kind, name: x.name, value: x.value } : null
  if (typeof x.value !== 'number' || !Number.isFinite(x.value)) return null
  return { t: 'in', kind: x.kind, name: x.name, value: Math.max(0, Math.min(100, Math.round(x.value))) }
}
