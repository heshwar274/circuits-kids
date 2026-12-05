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

// Plays the buzz while loudness > 0 (and not muted); stops when the board closes.
// freq: the note in Hz (a plain buzzer is 880 Hz; the tone block changes it)
export function useBuzzSound(loudness: number, muted: boolean, freq = 880) {
  const on = loudness > 0 && !muted
  const level = Math.round(loudness * 10) / 10
  useEffect(() => {
    if (on) startTone(level, freq)
    else stopTone()
  }, [on, level, freq])
  useEffect(() => stopTone, [])
}
