// The size of the breadboard, the places of its holes, and which holes are joined inside.
// (Kept free of imports: the store needs it while it starts.)

export const COLS = 15
export const PITCH = 20
export const BB_W = 320
export const BB_H = 292
export const ROW_Y: Record<string, number> = { p: 22, m: 42, a: 76, b: 96, c: 116, d: 136, e: 156, f: 190, g: 210, h: 230, i: 250, j: 270 }
export const ROWS = Object.keys(ROW_Y)
export const colX = (c: number) => c * PITCH

export const breadboardTerminals = () => ROWS.flatMap((r) => Array.from({ length: COLS }, (_, i) => ({ name: `${r}${i + 1}`, dx: colX(i + 1), dy: ROW_Y[r] })))

// the metal strip under a hole: 'p', 'm', 't7' (a–e of number 7) or 'u7' (f–j)
export function stripOf(hole: string): string {
  const row = hole[0]
  if (row === 'p' || row === 'm') return row
  return (row <= 'e' ? 't' : 'u') + hole.slice(1)
}
export const holesOf = (strip: string) =>
  strip === 'p' || strip === 'm' ? Array.from({ length: COLS }, (_, i) => `${strip}${i + 1}`) : [...(strip[0] === 't' ? 'abcde' : 'fghij')].map((r) => r + strip.slice(1))
