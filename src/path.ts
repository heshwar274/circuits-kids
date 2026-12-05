import { MISSIONS } from './missions'
import type { LessonData, Mission } from './missions'
import { MULTIMETER, POTENTIOMETERS, RESISTORS, SENSORS, SERIES_PARALLEL, SWITCHES, VOLTAGE_CURRENT } from './lessons'

// The learning path shown on the menu: building missions and reading lessons, in order.
export type PathItem =
  | { kind: 'mission'; id: string; title: string; mission: Mission }
  | { kind: 'lesson'; id: string; title: string; lesson: LessonData }

const mission = (id: string): PathItem => {
  const m = MISSIONS.find((x) => x.id === id)
  if (!m) throw new Error(`Unknown mission: ${id}`)
  return { kind: 'mission', id, title: m.title, mission: m }
}

const lesson = (id: string, data: LessonData): PathItem => ({
  kind: 'lesson',
  id,
  title: data.title,
  lesson: data,
})

export const PATH: PathItem[] = [
  mission('glow'),
  lesson('learn-voltage-current', VOLTAGE_CURRENT),
  mission('protect'),
  lesson('learn-resistors', RESISTORS),
  lesson('learn-series-parallel', SERIES_PARALLEL),
  mission('series'),
  mission('parallel'),
  mission('ohm'),
  mission('colour'),
  lesson('learn-switches', SWITCHES),
  mission('switch'),
  mission('lock'),
  lesson('learn-meter', MULTIMETER),
  mission('detective'),
  lesson('learn-pots', POTENTIOMETERS),
  mission('dimmer'),
  lesson('learn-sensors', SENSORS),
  mission('lightmeter'),
  mission('rainbow'),
]

// Words for a "go to the next item" button.
export const nextLabel = (index: number) => {
  const item = PATH[index]
  if (!item) return 'Next ➜'
  return item.kind === 'lesson' ? 'Next lesson ➜' : 'Next mission ➜'
}
