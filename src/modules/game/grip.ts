// Where the hands of a person are who reaches forward (see Reach). lean = degrees, + = forward.
export const FRONT = 41, HIGH = 64 // the front hand of a person of size 1: this far ahead, this high above the ground
export const gripAt = (x: number, y: number, s = 1, lean = 0, flip = false): [number, number] => {
  const r = (lean * Math.PI) / 180, c = Math.cos(r), n = Math.sin(r)
  return [x + (flip ? -1 : 1) * s * (FRONT * c + HIGH * n), y + s * (FRONT * n - HIGH * c)]
}
// where a person must stand so that the front hand is at X
export const standAt = (X: number, s = 1, lean = 0, flip = false) => 2 * X - gripAt(X, 0, s, lean, flip)[0]
// the front hand when the arm is turned by `turn` degrees (as in Buddy's armTurn)
export const handAt = (x: number, y: number, s: number, turn: number, lean = 0, flip = false): [number, number] => {
  const a = (turn * Math.PI) / 180, px = 13 + 7 * Math.cos(a) - 27 * Math.sin(a), py = -64 + 7 * Math.sin(a) + 27 * Math.cos(a), r = (lean * Math.PI) / 180
  return [x + (flip ? -1 : 1) * s * (px * Math.cos(r) - py * Math.sin(r)), y + s * (px * Math.sin(r) + py * Math.cos(r))]
}
// the hand behind the back of a person who walks and tows something (see Tow)
export const towAt = (x: number, y: number, s = 1, lean = 10): [number, number] => {
  const r = (lean * Math.PI) / 180
  return [x + s * (-40 * Math.cos(r) + 57 * Math.sin(r)), y + s * (-40 * Math.sin(r) - 57 * Math.cos(r))]
}
