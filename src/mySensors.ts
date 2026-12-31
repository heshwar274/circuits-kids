// ======================================================================
// 🧪 Sensors a student invents: a feeler + a helper resistor + the number where it says YES.
// The numbers are real: the feeler and the resistor share the voltage (a voltage divider), like on a breadboard.
// Shared by the app and the cloud server (no imports here).
// ======================================================================

export const SENSOR_KINDS = ['touch', 'water', 'light'] as const
export type SensorKind = (typeof SENSOR_KINDS)[number]
// k: what it feels · m: what the feeler is made of · p: where it is (0, 1, 2) · r: helper resistor (ohms) · t: says YES above this number (0 … 1023)
export type Design = { k: SensorKind; m: string; p: number; r: number; t: number }
export type MySensor = { id: string; name: string; emoji: string; design: Design; at: number }

export const HELPERS = [100, 1_000, 10_000, 100_000, 1_000_000]
export const ohmsText = (r: number) => (r >= 1e6 ? `${r / 1e6} MΩ` : r >= 1000 ? `${r / 1000} kΩ` : `${r} Ω`)
export const SENSOR_EMOJIS = ['👆', '💧', '🌞', '🚨', '🔔', '🐶', '🐱', '🌱', '🚪', '🎒', '🛁', '🐟', '🌙', '🎁', '🤖', '⭐']
export const MAX_SENSOR_NAME = 24
export const MAX_SENSORS = 30

type Stuff = { id: string; name: string; emoji: string; good: boolean; why: string }
export const KINDS: Record<SensorKind, { name: string; emoji: string; ideas: string; ask: string; stuff: Stuff[]; places: string[]; rest: string; active: string }> = {
  touch: {
    name: 'Touch',
    emoji: '👆',
    ideas: 'A secret button, a cookie jar alarm',
    ask: 'What shall the finger touch?',
    stuff: [
      { id: 'foil', name: 'Kitchen foil', emoji: '🥈', good: true, why: 'Foil is metal. Electricity can go through it.' },
      { id: 'coins', name: 'Two coins', emoji: '💰', good: true, why: 'Coins are metal. Electricity can go through them.' },
      { id: 'paper', name: 'Paper', emoji: '📄', good: false, why: 'Paper stops electricity. The finger cannot close the gap.' },
      { id: 'plastic', name: 'Plastic', emoji: '🧱', good: false, why: 'Plastic stops electricity. The finger cannot close the gap.' },
    ],
    places: ['Close together', 'A finger apart', 'Far apart'],
    rest: 'No finger',
    active: 'Finger on it',
  },
  water: {
    name: 'Water',
    emoji: '💧',
    ideas: 'A water tank alarm, a bath helper',
    ask: 'What shall stand in the water?',
    stuff: [
      { id: 'nails', name: 'Two nails', emoji: '📌', good: true, why: 'Nails are metal. The water joins them.' },
      { id: 'wire', name: 'Bare wires', emoji: '🔌', good: true, why: 'Copper is metal. The water joins the wires.' },
      { id: 'wood', name: 'Wood sticks', emoji: '🥢', good: false, why: 'Wood stops electricity, so the water does not help.' },
      { id: 'straw', name: 'Plastic straws', emoji: '🥤', good: false, why: 'Plastic stops electricity, so the water does not help.' },
    ],
    places: ['Near the bottom', 'In the middle', 'Near the top'],
    rest: 'Empty',
    active: 'Full',
  },
  light: {
    name: 'Light',
    emoji: '🌞',
    ideas: 'A morning alarm, an open box alarm',
    ask: 'What shall go in front of the light part?',
    stuff: [
      { id: 'open', name: 'Nothing', emoji: '👀', good: true, why: 'The light can come in from everywhere.' },
      { id: 'glass', name: 'Clear plastic', emoji: '🥛', good: true, why: 'Clear plastic lets the light through and keeps the rain out.' },
      { id: 'card', name: 'Thick card', emoji: '📦', good: false, why: 'Card stops the light. The sensor is always in the dark.' },
      { id: 'foil', name: 'Kitchen foil', emoji: '🥈', good: false, why: 'Foil sends the light away. The sensor is always in the dark.' },
    ],
    places: ['Looks up', 'Looks to the side', 'Looks down'],
    rest: 'Dark',
    active: 'Bright',
  },
}

const GAP = 1e9 // ohms of a gap: nothing gets through
const SKIN = 500_000 // a finger
export const WATER_AT = [0.15, 0.5, 0.85] // the water must reach this high
export const stuffOf = (d: Pick<Design, 'k' | 'm'>) => KINDS[d.k].stuff.find((s) => s.id === d.m)

// how hard it is for electricity to get through the feeler. level: 0 (nothing) … 1 (finger on it, full, bright)
export function feelerOhms(d: Design, level: number): number {
  const good = !!stuffOf(d)?.good
  if (d.k === 'touch') return good && d.p < 2 && level > 0.5 ? SKIN : GAP
  if (d.k === 'water') return good && level > WATER_AT[d.p] ? 20_000 / (1 + 2 * (level - WATER_AT[d.p])) : GAP
  const seen = good ? level * [1, 0.6, 0.15][d.p] : 0
  return 400 * Math.pow(10, 2.4 * (1 - seen)) // the same light part as in the missions
}
// what goes out at OUT, as a part of the supply (0 … 1)
export const outPart = (d: Design, level: number) => d.r / (d.r + feelerOhms(d, level))
export const numberOf = (d: Design, level: number) => Math.round(1023 * outPart(d, level))

// can the feeler feel anything at all? (before there is a helper resistor)
export const feels = (d: Design) => feelerOhms(d, 0) / feelerOhms(d, 1) >= 5

export const MIN_APART = 250 // the two numbers must be this far apart
export const MIN_ROOM = 40 // the YES number must not be too close to one of them
export const apart = (d: Design) => numberOf(d, 1) - numberOf(d, 0)
export const works = (d: Design) => apart(d) >= MIN_APART && d.t >= numberOf(d, 0) + MIN_ROOM && d.t <= numberOf(d, 1) - MIN_ROOM

// 💡 the next hint: a question or a clue, never the answer
export function sensorHint(d: Design, step: 'stuff' | 'helper' | 'line'): string {
  const s = stuffOf(d)
  if (step === 'stuff') {
    if (!s) return 'Try one, then test it. You can always change it.'
    if (!s.good) return s.why
    if (d.k === 'touch' && d.p === 2) return 'Can one finger touch both sides now?'
    if (d.k === 'light' && d.p === 2) return 'Where does the light come from? Can your sensor see it?'
    return s.why
  }
  if (step === 'helper') {
    if (apart(d) >= MIN_APART) return 'The two numbers are far apart. Now the Arduino can tell the difference!'
    return numberOf(d, 1) < 400 ? 'Both numbers are small. Try a bigger resistor. What happens?' : 'Both numbers are big. Try a smaller resistor. What happens?'
  }
  if (works(d)) return 'It says YES and NO at the right time!'
  return d.t < numberOf(d, 0) + MIN_ROOM ? 'It says YES all the time. Which way must the line go?' : 'It never says YES. Which way must the line go?'
}

// what came from a saved board or over the internet → a clean design, or null
export function cleanDesign(v: unknown): Design | null {
  const d = (v ?? {}) as Partial<Design>
  if (!SENSOR_KINDS.includes(d.k as SensorKind) || !KINDS[d.k as SensorKind].stuff.some((s) => s.id === d.m)) return null
  if (![0, 1, 2].includes(d.p as number) || !HELPERS.includes(d.r as number) || !Number.isInteger(d.t) || d.t! < 0 || d.t! > 1023) return null
  return { k: d.k as SensorKind, m: d.m as string, p: d.p as number, r: d.r as number, t: d.t as number }
}

// ---------- who sees it: only students who finished half of Chapter 5 (Sensors & outputs) ----------
// (the ids of that chapter: test:sensors checks that they are the same as in path.ts)
export const CHAPTER_5 = [
  'learn-variables', 'tune', 'learn-modules', 'learn-sensor-temp', 'hotalarm', 'learn-sensor-distance', 'parking', 'learn-sensor-pir', 'burglar', 'learn-libraries', 'learn-sensor-servo',
  'wave', 'learn-sensor-rgb', 'moodlamp', 'learn-sensor-display', 'message', 'learn-sensor-sound', 'clap', 'learn-relay', 'learn-sensor-soil', 'plant',
]
export const mayInvent = (completed: string[]) => CHAPTER_5.filter((id) => completed.includes(id)).length >= Math.floor(CHAPTER_5.length / 2)
