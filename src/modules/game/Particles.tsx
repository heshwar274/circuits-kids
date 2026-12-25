import { range, spot } from './tools'

// 🔵 Particles for the clips and scenes
// n particles that wander inside a box. speed 0 = they only stay
export const Swarm = ({ n, x, y, w, h, t, speed = 1, r = 5, fill, seed = 1 }: { n: number; x: number; y: number; w: number; h: number; t: number; speed?: number; r?: number; fill: string; seed?: number }) => (
  <g fill={fill}>
    {range(n).map((i) => {
      // there and back between the walls: a triangle wave, different for each particle
      const fold = (v: number) => Math.abs((((v % 2) + 2) % 2) - 1)
      return <circle key={i} cx={x + r + (w - 2 * r) * fold(spot(i, seed) * 2 + t * speed * (0.25 + 0.35 * spot(i, seed + 5)))} cy={y + r + (h - 2 * r) * fold(spot(i, seed + 9) * 2 + t * speed * (0.25 + 0.35 * spot(i, seed + 3)))} r={r} />
    })}
  </g>
)
// particles in neat rows that shake on their places: a solid
export const Rows = ({ cols, rows, x, y, gap, t, shake = 1, r = 6, fill }: { cols: number; rows: number; x: number; y: number; gap: number; t: number; shake?: number; r?: number; fill: string }) => (
  <g fill={fill}>
    {range(cols * rows).map((i) => <circle key={i} cx={x + (i % cols) * gap + Math.sin(t * 17 + i * 2.1) * shake} cy={y + Math.floor(i / cols) * gap + Math.cos(t * 15 + i * 1.7) * shake} r={r} />)}
  </g>
)
