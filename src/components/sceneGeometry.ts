// Shared sizes, paths and colours for the lesson scenes (all drawn in a 300 × 185 box).
export const VIEW = '0 0 300 185'
export const INK = '#1f2937'

// the main loop: battery on the left, bulb at the top, bottom wire at y = 130
export const LOOP = 'M 50 40 H 250 V 130 H 50 Z'
// the same loop, but taking the lower parallel lane (y = 165)
export const BRANCH = 'M 50 40 H 250 V 130 H 220 V 165 H 80 V 130 H 50 Z'
// the lower parallel lane on its own
export const LANE = 'M 80 130 V 165 H 220 V 130'

export type BulbState = 'bright' | 'soft' | 'off' | 'burnt'

// the resistor colour code, 0 to 9 (c = chip colour, t = text colour on it)
export const CODE = [
  { name: 'black', c: '#111827', t: 'white' },
  { name: 'brown', c: '#92400e', t: 'white' },
  { name: 'red', c: '#dc2626', t: 'white' },
  { name: 'orange', c: '#f97316', t: INK },
  { name: 'yellow', c: '#eab308', t: INK },
  { name: 'green', c: '#16a34a', t: 'white' },
  { name: 'blue', c: '#2563eb', t: 'white' },
  { name: 'violet', c: '#7c3aed', t: 'white' },
  { name: 'grey', c: '#6b7280', t: 'white' },
  { name: 'white', c: '#f9fafb', t: INK },
]
