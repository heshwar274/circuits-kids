import { useEffect } from 'react'
import { create } from 'zustand'
import { CLOSED, MAX_MESSAGE, PING_MS, goodTouch } from './phoneRules'
import type { InputKind, PhoneScreen, PhoneTouch, RoomNews } from './phoneRules'

// ======================================================================
// 📱 A real phone controls the ESP32 on this screen, through the internet (worker/phoneRoom.ts).
// The link belongs to the page, not to one mission: the phone stays connected in the next mission.
// ======================================================================

export const phoneSocket = (path: string) => new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/phone/${path}`)

// a link that stays alive: it asks "ping" now and then, and closes when nothing comes back
export function keepAlive(ws: WebSocket, onQuiet: () => void) {
  let heard = Date.now()
  ws.addEventListener('message', () => (heard = Date.now()))
  const timer = window.setInterval(() => {
    if (ws.readyState === WebSocket.OPEN) ws.send('ping')
    // (a hidden page's clock runs slowly: only trust silence of three full rounds)
    if (Date.now() - heard > PING_MS * 3) {
      stop()
      onQuiet()
    }
  }, PING_MS)
  const stop = () => window.clearInterval(timer)
  return stop
}

type Link = { status: 'off' | 'opening' | 'ready' | 'again' | 'busy'; code: string; phoneOn: boolean }
export const usePhoneLink = create<Link>(() => ({ status: 'off', code: '', phoneOn: false }))

const SAVED = 'phone-link' // a reloaded page takes its old code again
const EMPTY: PhoneScreen = { t: 'screen', running: false, switches: [], holds: [], sliders: [], shows: [], notes: [], inputs: { switches: {}, holds: {}, sliders: {} } }
const HOLD_LIMIT = 2000 // the phone repeats a held button; silence means the finger (or the internet) is gone
const SEND_MS = 120

let ws: WebSocket | null = null
let stopPing = () => {}
let tries = 0
let retry: number | undefined
let screen: PhoneScreen = EMPTY
let sent = ''
let sendTimer: number | undefined
let lastSend = 0
let onInput: ((kind: InputKind, name: string, value: boolean | number) => void) | null = null
const held = new Map<string, number>()
let holdTimer: number | undefined

function release(all: boolean) {
  for (const [name, at] of held) {
    if (!all && Date.now() - at < HOLD_LIMIT) continue
    held.delete(name)
    onInput?.('holds', name, false)
  }
  if (!held.size) {
    window.clearInterval(holdTimer)
    holdTimer = undefined
  }
}

function touched(t: PhoneTouch) {
  if (t.kind === 'holds') {
    if (t.value) {
      const again = held.has(t.name)
      held.set(t.name, Date.now())
      holdTimer ??= window.setInterval(() => release(false), 300)
      if (again) return
    } else held.delete(t.name)
  }
  onInput?.(t.kind, t.name, t.value)
}

function send() {
  window.clearTimeout(sendTimer)
  sendTimer = undefined
  if (ws?.readyState !== WebSocket.OPEN || !usePhoneLink.getState().phoneOn) return
  let text = JSON.stringify(screen)
  if (text.length > MAX_MESSAGE) text = JSON.stringify({ ...screen, shows: [] })
  if (text === sent) return
  sent = text
  lastSend = Date.now()
  ws.send(text)
}

function setScreen(next: PhoneScreen) {
  screen = next
  sendTimer ??= window.setTimeout(send, Math.max(0, SEND_MS - (Date.now() - lastSend)))
}

const saved = () => {
  try {
    return JSON.parse(sessionStorage.getItem(SAVED) ?? 'null') as { code: string; key: string } | null
  } catch {
    return null
  }
}

function drop() {
  window.clearTimeout(retry)
  stopPing()
  const old = ws
  ws = null
  old?.close()
  release(true)
}

export function openLink() {
  drop()
  const old = saved()
  usePhoneLink.setState({ status: tries ? 'again' : 'opening', phoneOn: false })
  const mine = phoneSocket(old ? `laptop?code=${old.code}&key=${old.key}` : 'laptop')
  ws = mine
  const again = () => {
    if (ws !== mine) return
    drop()
    usePhoneLink.setState({ status: 'again', phoneOn: false })
    retry = window.setTimeout(openLink, Math.min(10_000, 1000 * 2 ** tries++))
  }
  const stopKeep = keepAlive(mine, again)
  // is the phone still there? (it may have lost its internet without a word)
  const asking = window.setInterval(() => usePhoneLink.getState().phoneOn && mine.readyState === WebSocket.OPEN && mine.send('who'), 30_000)
  stopPing = () => {
    stopKeep()
    window.clearInterval(asking)
  }
  mine.onmessage = (e) => {
    if (ws !== mine || e.data === 'pong') return
    const m = JSON.parse(String(e.data)) as RoomNews | PhoneTouch
    if (m.t === 'code') {
      tries = 0
      sessionStorage.setItem(SAVED, JSON.stringify({ code: m.code, key: m.key }))
      usePhoneLink.setState({ status: 'ready', code: m.code })
    } else if (m.t === 'phone') {
      usePhoneLink.setState({ phoneOn: m.on })
      sent = ''
      if (m.on) send()
      else release(true)
    } else if (m.t === 'in') {
      const t = goodTouch(m, screen)
      if (t) touched(t)
    }
  }
  mine.onclose = (e) => {
    if (ws !== mine) return
    if (e.code === CLOSED.noRoom) {
      sessionStorage.removeItem(SAVED) // the old code is over: ask for a new one
      return again()
    }
    if (e.code !== CLOSED.replaced && e.code !== CLOSED.ended && e.code !== CLOSED.locked && e.code !== CLOSED.tooMany) return again()
    sessionStorage.removeItem(SAVED)
    drop()
    usePhoneLink.setState({ status: e.code === CLOSED.tooMany ? 'busy' : 'off', code: '', phoneOn: false })
  }
}

export function endLink() {
  if (ws?.readyState === WebSocket.OPEN) ws.send('end')
  sessionStorage.removeItem(SAVED)
  tries = 0
  drop()
  usePhoneLink.setState({ status: 'off', code: '', phoneOn: false })
}

const short = (n: number) => Math.round(n * 100) / 100

// the board's page: shows the phone's screen on the real phone, and feels its touches
export function useRealPhone(now: Omit<PhoneScreen, 't' | 'shows'> & { shows: Map<string, number[]> }, touch: typeof onInput) {
  const on = usePhoneLink((s) => s.status !== 'off')
  useEffect(() => {
    if (!on && saved()) openLink() // the page was loaded again
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the board opens
  }, [])
  useEffect(() => {
    if (on) setScreen({ ...now, t: 'screen', shows: [...now.shows].slice(0, 12).map(([label, v]) => [label, v.slice(-20).map(short)]) })
  })
  useEffect(() => {
    onInput = touch
    return () => {
      release(true)
      onInput = null
      setScreen(EMPTY)
    }
  }, [touch])
}
