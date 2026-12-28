// 🎸 The sounds of real instruments, made by the browser (no sound files). force 0…1 changes only how LOUD a note is, never how high:
// that is what the students must hear (amplitude and frequency). Silent when the sound is muted.

let shared: AudioContext | null = null
function open() {
  if (localStorage.getItem('sound-muted') === 'yes') return null
  try {
    shared ??= new AudioContext()
    if (shared.state === 'suspended') void shared.resume()
    return shared
  } catch {
    return null // no sound on this device: the pictures still show it
  }
}
type Part = [times: number, vol: number, len: number] // of the lowest tone: how many times as fast, how loud, how many seconds
function ring(f: number, parts: Part[], vol: number, wait = 0) {
  const ctx = open()
  if (!ctx || vol <= 0) return
  const at = ctx.currentTime + 0.01 + wait
  for (const [times, v, len] of parts) {
    const [o, g] = [ctx.createOscillator(), ctx.createGain()]
    o.frequency.value = f * times
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(v * vol, at + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, at + len)
    o.connect(g).connect(ctx.destination)
    o.start(at)
    o.stop(at + len + 0.02)
  }
}
// a short rush of noise: the touch of a hand, a clap, breath
function noise(tone: number, len: number, vol: number, wait = 0, rise = 0.002) {
  const ctx = open()
  if (!ctx || vol <= 0) return
  const at = ctx.currentTime + 0.01 + wait
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const [s, b, g] = [ctx.createBufferSource(), ctx.createBiquadFilter(), ctx.createGain()]
  s.buffer = buffer
  b.type = 'bandpass'
  b.frequency.value = tone
  g.gain.setValueAtTime(0, at)
  g.gain.linearRampToValueAtTime(vol, at + rise)
  g.gain.exponentialRampToValueAtTime(0.0001, at + len)
  s.connect(b).connect(g).connect(ctx.destination)
  s.start(at)
}
// the small right drum of the tabla: its black patch makes the overtones fit together, so it sings
export const dayan = (force = 0.7) => { ring(294, [[1, 1, 0.9], [2, 0.6, 0.6], [3, 0.4, 0.45], [4, 0.2, 0.3]], 0.17 * force); noise(2400, 0.03, 0.25 * force) }
// the big left drum, deep
export const bayan = (force = 0.7) => { ring(98, [[1, 1, 0.8], [2, 0.6, 0.5], [3, 0.3, 0.35]], 0.26 * force); noise(500, 0.05, 0.3 * force) }
// a plucked string (Karplus-Strong): a rush of noise runs round and round, f times a second, and gets softer
export function pluck(f: number, force = 0.7, wait = 0) {
  const ctx = open()
  if (!ctx) return
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 2), ctx.sampleRate)
  const data = buffer.getChannelData(0)
  const n = Math.max(2, Math.round(ctx.sampleRate / f - 0.5))
  for (let i = 0; i < data.length; i++) data[i] = i < n ? Math.random() * 2 - 1 : 0.498 * (data[i - n] + (i > n ? data[i - n - 1] : 0))
  const [s, g] = [ctx.createBufferSource(), ctx.createGain()]
  s.buffer = buffer
  const at = ctx.currentTime + 0.01 + wait
  g.gain.setValueAtTime(0.3 * force, at)
  g.gain.setValueAtTime(0.3 * force, at + 1.4)
  g.gain.linearRampToValueAtTime(0, at + 2)
  s.connect(g).connect(ctx.destination)
  s.start(at)
}
// a tone that is held, as long as the breath lasts
function hold(f: number, parts: [times: number, vol: number][], len: number, vol: number, wait = 0) {
  const ctx = open()
  if (!ctx) return
  const at = ctx.currentTime + 0.01 + wait
  for (const [times, v] of parts) {
    const [o, g] = [ctx.createOscillator(), ctx.createGain()]
    o.frequency.value = f * times
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(v * vol, at + 0.09)
    g.gain.setValueAtTime(v * vol, at + len - 0.25)
    g.gain.linearRampToValueAtTime(0, at + len)
    o.connect(g).connect(ctx.destination)
    o.start(at)
    o.stop(at + len + 0.02)
  }
}
export const flute = (force = 0.7) => { hold(587, [[1, 1], [2, 0.18], [3, 0.06]], 1.3, 0.13 * force); noise(1800, 1.2, 0.05 * force, 0, 0.1) }
export const sing = (f: number, wait = 0) => hold(f, [[1, 1], [2, 0.5], [3, 0.3], [4, 0.15]], 1.2, 0.09, wait)
export const bell = (force = 0.7) => ring(740, [[0.5, 0.3, 3], [1, 1, 2.6], [1.19, 0.5, 2], [1.5, 0.35, 1.6], [2, 0.6, 1.3], [2.74, 0.3, 0.8]], 0.12 * force)
// an electric bell that gets quieter while it rings: from, to = 0…1
export const electricBell = (from: number, to: number) => { for (let i = 0; i < 14; i++) ring(980, [[1, 1, 0.22], [2.4, 0.5, 0.14], [3.9, 0.25, 0.08]], 0.1 * (from + ((to - from) * i) / 13), i * 0.09) }
// a clap and its echo after the real time: `metres` there and back
export const clapEcho = (metres: number) => { noise(1300, 0.07, 0.7); noise(1300, 0.09, 0.35, (2 * metres) / 340) }
