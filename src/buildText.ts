import { unpackBoard } from './savedBoard'
import { PART_NAMES } from './shelf'

// "battery, 2 × LED, switch": the parts of a saved circuit in words
export function partsText(board: string): string {
  const count = new Map<string, number>()
  for (const p of unpackBoard(board)?.parts ?? []) count.set(PART_NAMES[p.type], (count.get(PART_NAMES[p.type]) ?? 0) + 1)
  return [...count].map(([name, n]) => (n > 1 ? `${n} × ${name}` : name)).join(', ')
}
