import type { Person } from '../../game/People'
import { rnd } from '../../game/ease'

// 🛡️ Rahi comes by train and brings the measles without knowing it; Meera and Sunny live in the city; Dr. Kiran asks how it could spread.
export const RAHI: Person = { id: 'rahi', name: 'Rahi', no: 1, jersey: '#f97316', skin: '#c68642', hair: '#1f2937', girl: false }
export const MEERA: Person = { id: 'meera', name: 'Meera', no: 2, jersey: '#db2777', skin: '#b5743a', hair: '#111827', girl: true, look: 'tail' }
export const SUNNY: Person = { id: 'sunny', name: 'Sunny', no: 3, jersey: '#2563eb', skin: '#8d5524', hair: '#111827', girl: false, look: 'cap' }
export const KIRAN: Person = { id: 'kiran', name: 'Dr. Kiran', no: 4, jersey: '#0f766e', skin: '#c68642', hair: '#374151', girl: false, look: 'glasses' }

// 60 people in 6 rows; the first ill person stands in the middle. part = how many are vaccinated (0 … 1).
// Gives for each person: 0 vaccinated, −1 not reached, n = falls ill in round n.
export const spread = (part: number) => {
  const who: number[] = Array.from({ length: 60 }, (_, i) => (i === 34 ? 1 : rnd(i, 5) < part ? 0 : -1))
  for (let round = 1; round < 12; round++) {
    who.forEach((w, i) => {
      if (w !== round) return
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [2, 0], [0, -2]]) {
        const c = (i % 10) + a, r = Math.floor(i / 10) + b
        if (c >= 0 && c < 10 && r >= 0 && r < 6 && who[r * 10 + c] === -1) who[r * 10 + c] = round + 1
      }
    })
  }
  return who
}
