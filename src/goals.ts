import { PATH } from './path'
import { isOpen } from './openSteps'
import { EASY_START } from './extras'
import type { OpenSteps } from './openSteps'

// ======================================================================
// 🎯 What do you want to build? A short way through the lessons to one big project.
// Only what the project really needs, each part taught before it is used. All steps are normal steps of PATH.
// ======================================================================

export type Goal = { id: string; emoji: string; name: string; your: string; text: string; look: string; steps: string[] }

const START = ['learn-wires', 'glow', 'first-alarm', 'learn-plus-minus', 'protect']
const BOARD = ['learn-gnd', 'learn-code', 'blink']
export const GOALS: Goal[] = [
  {
    id: 'robot',
    emoji: '🤖',
    name: 'A robot car',
    your: 'your robot car',
    text: 'It sees walls and turns away',
    look: 'bg-orange-200 hover:bg-orange-100',
    steps: [...START, 'fast-fan', ...BOARD, 'learn-libraries', 'learn-sensor-servo', 'wave', 'learn-sensor-distance', 'parking', 'robotcar'],
  },
  {
    id: 'home',
    emoji: '🏠',
    name: 'A smart home',
    your: 'your smart home',
    text: 'Lights and a fan that work by themselves',
    look: 'bg-emerald-200 hover:bg-emerald-100',
    steps: [...START, 'learn-transistor', 'superswitch', ...BOARD, 'learn-sensor-pir', 'burglar', 'learn-sensor-temp', 'hotalarm', 'smartroom'],
  },
  {
    id: 'phone',
    emoji: '📱',
    name: 'Phone control',
    your: 'your phone robot',
    text: 'Move a robot with a phone',
    look: 'bg-sky-200 hover:bg-sky-100',
    steps: [...START, ...BOARD, 'learn-esp32', 'learn-libraries-esp32', 'phonelight', 'btrobot'],
  },
]
export const goalOf = (id: string | null | undefined) => GOALS.find((g) => g.id === id)
// a goal is only offered when the teacher and the owner opened all of its steps
export const openGoals = (open: OpenSteps) => (EASY_START ? GOALS : []).filter((g) => g.steps.every((id) => isOpen(open, id)))

const isMission = (id: string) => PATH.find((p) => p.id === id)?.kind === 'mission'
export function goalState(g: Goal, completed: string[]) {
  const left = g.steps.filter((id) => !completed.includes(id))
  const missions = g.steps.filter(isMission)
  const missionsLeft = left.filter(isMission).length
  return { next: left[0] as string | undefined, missions: missions.length, missionsLeft, done: !left.length }
}

// the step after this one on the way to the goal: its place in PATH, or undefined when this step is not on the way
export function nextToGoal(id: string | null, open: OpenSteps, step: number, completed: string[]): number | undefined {
  const g = goalOf(id)
  const now = PATH[step]?.id
  if (!g || !now || !g.steps.includes(now) || !openGoals(open).includes(g)) return undefined
  const next = g.steps.find((s) => s !== now && !completed.includes(s))
  return next ? PATH.findIndex((p) => p.id === next) : undefined
}
export function goalWords(g: Goal, missionsLeft: number) {
  return missionsLeft === 1 ? `Last mission: ${g.your}!` : `${missionsLeft} missions to ${g.your}`
}
