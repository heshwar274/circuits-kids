// smooth 0 → 1 between two times (for moving things in a clip)
export const ease = (t: number, from: number, to: number) => {
  const k = Math.max(0, Math.min(1, (t - from) / (to - from)))
  return k * k * (3 - 2 * k)
}
// how far along: 0 → 1 between two times, straight
export const lin = (t: number, from: number, to: number) => Math.max(0, Math.min(1, (t - from) / (to - from)))
// from a to b, k = 0 … 1
export const mix = (a: number, b: number, k: number) => a + (b - a) * Math.max(0, Math.min(1, k))
// a number from 0 to 1 that looks like chance but is always the same for the same i (and k): for scattered things in pictures
export const rnd = (i: number, k = 1) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) }
// how wide a line of text of this size is, with some room left and right (for pills and speech bubbles)
export const wide = (text: unknown, size: number) => (typeof text === 'string' ? text.length * size * 0.545 + 20 : 0)
