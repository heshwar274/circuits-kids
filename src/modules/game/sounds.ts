// 🔊 short sounds, quiet, and silent when the sound is muted
function play(notes: { f: number; at: number; len: number; type: OscillatorType; vol: number }[]) {
  if (localStorage.getItem('sound-muted') === 'yes') return
  try {
    const ctx = new AudioContext()
    for (const n of notes) {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      const at = ctx.currentTime + n.at
      o.type = n.type
      o.frequency.value = n.f
      g.gain.setValueAtTime(0, at)
      g.gain.linearRampToValueAtTime(n.vol, at + 0.01)
      g.gain.exponentialRampToValueAtTime(0.001, at + n.len)
      o.connect(g).connect(ctx.destination)
      o.start(at)
      o.stop(at + n.len + 0.05)
    }
    setTimeout(() => void ctx.close(), 1500)
  } catch {
    // no sound on this device: the pictures still show it
  }
}
export const thud = () => play([{ f: 70, at: 0, len: 0.35, type: 'square', vol: 0.06 }, { f: 45, at: 0.02, len: 0.4, type: 'sine', vol: 0.1 }])
export const scrape = () => play([0, 0.08, 0.16, 0.24].map((at, i) => ({ f: 300 + i * 70, at, len: 0.12, type: 'sawtooth' as const, vol: 0.025 })))
export const cheer = () => play([523, 659, 784, 1047].map((f, i) => ({ f, at: i * 0.11, len: 0.3, type: 'triangle' as const, vol: 0.05 })))
export const beep = () => play([{ f: 880, at: 0, len: 0.12, type: 'sine', vol: 0.05 }, { f: 1175, at: 0.14, len: 0.16, type: 'sine', vol: 0.05 }])
export const click = () => play([{ f: 1200, at: 0, len: 0.05, type: 'square', vol: 0.02 }])

