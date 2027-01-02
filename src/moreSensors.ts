import { BOARDS } from './board'
import type { BoardType } from './board'
import type { World } from './program'
import type { SimResult } from './sim'
import type { Part, Room } from './store'

// ======================================================================
// 🧰 8 sensors of the year 2027: heartbeat, weight, air pressure, compass, GPS, wheel speed, electric current, water flow.
// What the board can hear from them (beside plain voltages, which sensors.ts gives), and what an ESP32 hears without any sensor:
// the internet (KidsInternet) and another ESP32 (KidsFriend).
// The real app (runtime.ts) and the automatic test (test-missions.ts) both use this, so they always agree.
// ======================================================================

export const MORE_PARTS = ['pulse', 'weight', 'pressure', 'compass', 'gps', 'wheel', 'current', 'flow'] as const

type More = Pick<World, 'pulse' | 'compass' | 'gps' | 'net' | 'friend'>
export function moreWorld(type: BoardType, board: number, parts: Part[], sim: SimResult, room: Room): More {
  const node = (partId: number, term: string) => sim.nodeOf({ partId, term })
  const def = BOARDS[type]
  const find = (t: string, ok: (p: Part) => boolean) => parts.some((p) => p.type === t && sim.powered.has(p.id) && ok(p))
  return {
    // how long the signal stays HIGH, in microseconds (half of one turn of the little wheel inside). 0 = it stands still
    pulse: (pin) => (find('flow', (p) => node(p.id, 'out') === node(board, pin)) && room.flow > 0.05 ? Math.round(1_000_000 / (2 * 7.5 * room.flow)) : 0),
    compass: () => (find('compass', (p) => node(p.id, 'sda') === node(board, def.sda) && node(p.id, 'scl') === node(board, def.scl)) ? ((Math.round(room.heading) % 360) + 360) % 360 : null),
    gps: (pin) => (find('gps', (p) => node(p.id, 'out') === node(board, pin)) && room.gpsFix ? { lat: room.gpsLat, lng: room.gpsLng, speed: room.gpsSpeed } : null),
    net: () => {
      const real = new Date()
      return { minutes: room.netMinutes >= 0 ? room.netMinutes : real.getHours() * 60 + real.getMinutes(), cities: room.cities }
    },
    friend: () => ({ got: room.friendNumber, signal: room.friendSignal }),
  }
}

// metres between two places on the Earth
export function metres(aLat: number, aLng: number, bLat: number, bLng: number) {
  const rad = Math.PI / 180
  const x = (bLng - aLng) * rad * Math.cos(((aLat + bLat) / 2) * rad)
  const y = (bLat - aLat) * rad
  return Math.sqrt(x * x + y * y) * 6_371_000
}
// 0 … 1: what the finger sensor sees. Each beat is a quick push of blood and a slow way back
export const heartWave = (bpm: number, seconds: number) => {
  if (bpm <= 0) return 0.1
  const k = (((seconds * bpm) / 60) % 1 + 1) % 1
  return 0.35 + 0.5 * (k < 0.1 ? k / 0.1 : Math.max(0, 1 - (k - 0.1) / 0.6))
}
