import type { Scene } from '../teach/films/types'

// ======================================================================
// 🎬 "Where is this used?": after a sensor mission one film shows where the world uses the same idea: cars, space, hospitals …
// THE RULES of the owner (2027-01-01): drawn like the NCERT chapter films, clear and calm. One full video that runs by itself,
// without any button. Until it has ended, nothing else can be used: the student only watches and listens.
// Facts must be true. Where the real thing uses another sensor for the same job, the film says so.
// ======================================================================
export type UseFilm = { title: string; scenes: Scene[] }

// the pictures are loaded only when a film is needed
const LOAD: Record<string, () => Promise<{ default: UseFilm }>> = {
  parking: () => import('./parking'),
  hotalarm: () => import('./hotalarm'),
  stepcounter: () => import('./stepcounter'),
}
export const USE_FILM_IDS = Object.keys(LOAD)
export const filmFor = (missionId: string | undefined) => (missionId ? LOAD[missionId] : undefined)

// which films this player has seen to the end, on this device: a film comes by itself only once
const KEY = 'ck-use-films:'
const read = (player: string | number): string[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY + player) ?? '[]') as string[]
  } catch {
    return []
  }
}
export const filmSeen = (player: string | number, id: string) => read(player).includes(id)
export function keepFilmSeen(player: string | number, id: string) {
  try {
    localStorage.setItem(KEY + player, JSON.stringify([...new Set([...read(player), id])]))
  } catch {
    // (a full or closed storage: the film comes again another time)
  }
}
