import { useEffect, useState } from 'react'

// The buzzer's beep, made by the browser (no sound files needed).
// The tone starts when a buzzer sounds and stops when it goes quiet.

let ctx: AudioContext | null = null
let osc: OscillatorNode | null = null
let gain: GainNode | null = null

const MAX_VOLUME = 0.06 // gentle: kids, parents and teachers all have ears

function startTone(loudness: number, freq: number) {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    const volume = MAX_VOLUME * Math.min(1, Math.max(0.3, loudness))
    if (osc && gain) {
      gain.gain.setTargetAtTime(volume, ctx.currentTime, 0.02)
      osc.frequency.setTargetAtTime(freq, ctx.currentTime, 0.01)
      return
    }
    osc = ctx.createOscillator()
    gain = ctx.createGain()
    osc.type = 'square'
    osc.frequency.value = freq
    gain.gain.value = 0
    gain.gain.setTargetAtTime(volume, ctx.currentTime, 0.01)
    osc.connect(gain).connect(ctx.destination)
    osc.start()
  } catch {
    // no sound available: the buzzer still shows its waves
  }
}

function stopTone() {
  if (!ctx || !osc || !gain) return
  const o = osc
  gain.gain.setTargetAtTime(0, ctx.currentTime, 0.02)
  o.stop(ctx.currentTime + 0.15)
  osc = null
  gain = null
}

const MUTE_KEY = 'sound-muted'

// Mute switch, remembered between visits.
export function useMuted() {
  const [muted, setMuted] = useState(() => localStorage.getItem(MUTE_KEY) === 'yes')
  const toggle = () => {
    localStorage.setItem(MUTE_KEY, muted ? 'no' : 'yes')
    setMuted(!muted)
  }
  return [muted, toggle] as const
}

// ---------- the calling bell: ding… dong… ----------

// one bell strike: a soft sine with a little shimmer on top, fading away like real metal
function strike(at: number, freq: number, volume: number) {
  if (!ctx) return
  for (const [mult, share] of [
    [1, 1],
    [2.76, 0.25], // bells ring with uneven overtones: that's what makes them sound like bells
    [5.4, 0.08],
  ]) {
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'sine'
    o.frequency.value = freq * mult
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(volume * share, at + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, at + 1.4)
    o.connect(g).connect(ctx.destination)
    o.start(at)
    o.stop(at + 1.5)
  }
}

// one short bell: a message on the phone, or a phone that has just connected
export function ring() {
  if (localStorage.getItem(MUTE_KEY) === 'yes') return
  wakeSound()
  if (ctx) strike(ctx.currentTime + 0.02, 784, MAX_VOLUME * 2.5)
}
// phones only play sound after a finger has touched the page
export function wakeSound() {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
  } catch {
    // no sound available
  }
}

let chimeTimer: number | undefined

function startChime(loudness: number) {
  if (chimeTimer !== undefined) return // already ringing
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    const volume = MAX_VOLUME * 2.5 * Math.min(1, Math.max(0.3, loudness)) // sine is softer than square
    const dingDong = () => {
      const t = ctx!.currentTime + 0.02
      strike(t, 659, volume) // ding (E)
      strike(t + 0.55, 523, volume) // dong (C)
    }
    dingDong()
    chimeTimer = window.setInterval(dingDong, 1800) // keep ringing while the button is held
  } catch {
    // no sound available: the bell still shows its waves
  }
}

function stopChime() {
  window.clearInterval(chimeTimer)
  chimeTimer = undefined // the last dong is allowed to fade out by itself
}

// Plays the buzz while loudness > 0 (and not muted); stops when the board closes.
// freq: the note in Hz (a plain buzzer is 880 Hz; the tone block changes it)
// chime: sound like a calling bell (ding… dong…) instead of a buzzer beep
export function useBuzzSound(loudness: number, muted: boolean, freq = 880, chime = false) {
  const on = loudness > 0 && !muted
  const level = Math.round(loudness * 10) / 10
  useEffect(() => {
    if (on && chime) {
      stopTone()
      startChime(level)
    } else if (on) {
      stopChime()
      startTone(level, freq)
    } else {
      stopTone()
      stopChime()
    }
  }, [on, level, freq, chime])
  useEffect(
    () => () => {
      stopTone()
      stopChime()
    },
    [],
  )
}
