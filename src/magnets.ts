// ======================================================================
// 🧲 Magnetic fields for the magnet lessons, worked out with real maths.
// A bar magnet is treated as two poles: N pushes the field out, S pulls it in.
// Each pole's field gets weaker with the square of the distance.
// ======================================================================

export type Pole = { x: number; y: number; q: number } // q: + = north, − = south
export type Point = [x: number, y: number]

// angle in degrees: where the N end points (0 = right, 90 = down on the screen)
export function barMagnet(x: number, y: number, angle: number, length: number): Pole[] {
  const a = (angle * Math.PI) / 180
  const dx = (Math.cos(a) * length) / 2
  const dy = (Math.sin(a) * length) / 2
  return [
    { x: x + dx, y: y + dy, q: 1 },
    { x: x - dx, y: y - dy, q: -1 },
  ]
}

export function fieldAt(poles: Pole[], x: number, y: number): Point {
  let fx = 0
  let fy = 0
  for (const p of poles) {
    const dx = x - p.x
    const dy = y - p.y
    const r3 = Math.max(1, dx * dx + dy * dy) ** 1.5
    fx += (p.q * dx) / r3
    fy += (p.q * dy) / r3
  }
  return [fx, fy]
}

// where a compass needle's red end points (degrees)
export function needleAngle(poles: Pole[], x: number, y: number): number {
  const [fx, fy] = fieldAt(poles, x, y)
  return (Math.atan2(fy, fx) * 180) / Math.PI
}

// follow the field from a point until it reaches a south pole (or runs far away)
export function traceLine(poles: Pole[], fromX: number, fromY: number, far = 20000): Point[] {
  let x = fromX
  let y = fromY
  const points: Point[] = [[x, y]]
  const unit = (px: number, py: number): Point => {
    const [fx, fy] = fieldAt(poles, px, py)
    const size = Math.hypot(fx, fy) || 1
    return [fx / size, fy / size]
  }
  for (let i = 0; i < 600; i++) {
    const nearest = Math.min(...poles.map((p) => Math.hypot(p.x - x, p.y - y)))
    const step = Math.max(2, nearest / 8)
    const [ax, ay] = unit(x, y)
    const [bx, by] = unit(x + (ax * step) / 2, y + (ay * step) / 2)
    x += bx * step
    y += by * step
    points.push([x, y])
    if (Math.hypot(x, y) > far || poles.some((p) => p.q < 0 && Math.hypot(p.x - x, p.y - y) < 4)) break
  }
  return points
}

// field lines leaving every north pole, evenly spread round it
export function fieldLines(poles: Pole[], perPole = 14): Point[][] {
  return poles
    .filter((p) => p.q > 0)
    .flatMap((p) =>
      Array.from({ length: perPole }, (_, i) => {
        const a = ((i + 0.5) / perPole) * 2 * Math.PI
        return traceLine(poles, p.x + Math.cos(a) * 4, p.y + Math.sin(a) * 4)
      }),
    )
}

// how many paper clips our electromagnet lifts: more turns and more current (batteries) = stronger
export const clipsLifted = (turns: number, batteries: number) => Math.floor((turns * batteries) / 10)
