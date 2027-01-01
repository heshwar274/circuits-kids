import type { Mission } from './missions'

// 🔧 The missions of Chapters 1 and 2 where the explore ideas must be done. The tasks themselves: exploreTasks.ts
// For every student, without a tick. (Only who has 🔬 the must-try sample does its experiments in "protect" instead.)
// (A file of its own without other imports: path.ts needs it, and exploreTasks.ts needs the store.)
export const EXPLORE_IDS = ['glow', 'first-alarm', 'protect', 'fast-fan', 'ohm', 'series', 'parallel', 'switch', 'lock', 'detective', 'dimmer', 'lightmeter', 'rainbow', 'doorbell', 'fan', 'superswitch', 'streetlight']
export const withExplore = (m: Mission): Mission => (EXPLORE_IDS.includes(m.id) && !m.tries ? { ...m, mustExplore: true } : m)
