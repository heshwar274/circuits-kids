// 🔳 Makes a QR code (text up to 106 letters, error level L). Checked with a QR reader (jsQR) for all five sizes.

const DATA = [19, 34, 55, 80, 108] // codewords for the text, sizes 1 to 5
const CHECK = [7, 10, 15, 20, 26] // codewords for mending a dirty picture

// numbers of the QR code's own arithmetic (GF 256)
const EXP: number[] = []
const LOG: number[] = []
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = x
  LOG[x] = i
  x = x & 128 ? (x << 1) ^ 0x11d : x << 1
}
const times = (a: number, b: number) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0)

function checkWords(data: number[], count: number): number[] {
  let gen = [1]
  for (let i = 0; i < count; i++) {
    const next = [...gen, 0]
    gen.forEach((g, j) => (next[j + 1] ^= times(g, EXP[i])))
    gen = next
  }
  const rest = [...data, ...Array<number>(count).fill(0)]
  for (let i = 0; i < data.length; i++) {
    const lead = rest[i]
    gen.forEach((g, j) => (rest[i + j] ^= times(g, lead)))
  }
  return rest.slice(data.length)
}

// true = a dark square
export function qr(text: string): boolean[][] {
  const bytes = [...new TextEncoder().encode(text)]
  const v = DATA.findIndex((d) => bytes.length <= d - 2)
  if (v < 0) throw new Error('too long for this QR code')

  let bits = '0100' + bytes.length.toString(2).padStart(8, '0') + bytes.map((b) => b.toString(2).padStart(8, '0')).join('') + '0000'
  for (let pad = 0; bits.length < DATA[v] * 8; pad++) bits += pad % 2 ? '00010001' : '11101100'
  const data = bits.match(/.{8}/g)!.map((b) => parseInt(b, 2))
  bits = [...data, ...checkWords(data, CHECK[v])].map((b) => b.toString(2).padStart(8, '0')).join('')

  const size = 21 + v * 4
  const grid: (boolean | null)[][] = Array.from({ length: size }, () => Array<boolean | null>(size).fill(null))
  const put = (y: number, x: number, dark: boolean) => {
    if (y >= 0 && x >= 0 && y < size && x < size) grid[y][x] = dark
  }
  // the three big corner squares
  for (const [cy, cx] of [[3, 3], [3, size - 4], [size - 4, 3]])
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const ring = Math.max(Math.abs(dy), Math.abs(dx))
        put(cy + dy, cx + dx, ring !== 2 && ring !== 4)
      }
  // the small square (sizes 2 to 5) and the two dotted lines
  if (v > 0) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) put(size - 7 + dy, size - 7 + dx, Math.max(Math.abs(dy), Math.abs(dx)) !== 1)
  for (let i = 8; i < size - 8; i++) grid[6][i] = grid[i][6] = i % 2 === 0
  // which error level and pattern: level L, pattern 0 (always the same 15 bits)
  const form = [...'111011111000100'].map((b) => b === '1')
  for (let i = 0; i < 15; i++) {
    if (i < 6) grid[8][i] = form[i]
    else if (i < 8) grid[8][i + 1] = form[i]
    else if (i === 8) grid[7][8] = form[i]
    else grid[14 - i][8] = form[i]
    if (i < 7) grid[size - 1 - i][8] = form[i]
    else grid[8][size - 15 + i] = form[i]
  }
  grid[size - 8][8] = true

  // the text runs up and down in columns of two, from the right
  let n = 0
  let up = true
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right--
    for (let k = 0; k < size; k++) {
      const y = up ? size - 1 - k : k
      for (const x of [right, right - 1]) if (grid[y][x] === null) grid[y][x] = (bits[n++] === '1') !== ((y + x) % 2 === 0)
    }
    up = !up
  }
  return grid.map((row) => row.map(Boolean))
}
