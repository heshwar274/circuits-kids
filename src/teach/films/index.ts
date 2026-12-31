import type { Film } from './types'

// 🎬 The chapters that have a recap film so far (module id → its film, loaded only when it is opened)
const FILMS: Record<string, () => Promise<{ default: Film }>> = {
  'c6-ch1': () => import('./c6ch1'),
  'c6-ch2': () => import('./c6ch2'),
  'c6-ch3': () => import('./c6ch3'),
  'c7-ch1': () => import('./c7ch1'),
  'c7-ch2': () => import('./c7ch2'),
  'c7-ch3': () => import('./c7ch3'),
  'c8-ch1': () => import('./c8ch1'),
  'c8-ch2': () => import('./c8ch2'),
  'c8-ch3': () => import('./c8ch3'),
  'c9-ch1': () => import('./c9ch1'),
  'c9-ch2': () => import('./c9ch2'),
  'c9-ch3': () => import('./c9ch3'),
  'c10-ch1': () => import('./c10ch1'),
  'c10-ch2': () => import('./c10ch2'),
  'c10-ch3': () => import('./c10ch3'),
}
export const filmOf = (module: string) => FILMS[module]
export const FILM_IDS = Object.keys(FILMS)
// the 40 minutes. beyond = 🚀 real uses, build = ⚡ the class builds one of them
export const minutesOf = (film: Film) => (film.beyond ? { map: 1, film: 16, beyond: 11, build: 5, join: 2, crack: 4, next: 1 } : { map: 2, film: 25, beyond: 0, build: 0, join: 3, crack: 8, next: 2 })
