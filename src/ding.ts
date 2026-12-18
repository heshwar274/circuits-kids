// ✨ a soft two-note ding when a line is typed right (quiet, and silent when the sound is muted)
export function ding() {
  if (localStorage.getItem('sound-muted') === 'yes') return
  try {
    const ctx = new AudioContext()
    ;[880, 1320].forEach((freq, i) => {
      const at = ctx.currentTime + i * 0.09
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'sine'
      o.frequency.value = freq
      g.gain.setValueAtTime(0, at)
      g.gain.linearRampToValueAtTime(0.05, at + 0.01)
      g.gain.exponentialRampToValueAtTime(0.001, at + 0.35)
      o.connect(g).connect(ctx.destination)
      o.start(at)
      o.stop(at + 0.4)
    })
    setTimeout(() => void ctx.close(), 800)
  } catch {
    // no sound: the ✨ still shows
  }
}
