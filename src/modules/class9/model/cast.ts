import type { Person } from '../../game/People'

// ✈️ The three of the investigation team (made up). The flight itself is a true story from 1983.
export const NOOR: Person = { id: 'noor', name: 'Noor', no: 1, jersey: '#1d4ed8', skin: '#b5743a', hair: '#111827', girl: true, look: 'glasses' }
export const JOJO: Person = { id: 'jojo', name: 'Jojo', no: 2, jersey: '#ea580c', skin: '#8d5524', hair: '#111827', girl: false, look: 'cap' }
export const PILOT: Person = { id: 'pilot', name: 'Pilot', no: 3, jersey: '#1e293b', skin: '#e8b890', hair: '#6b4423', girl: false, look: 'cap' }

export const LB = 2.2 // pounds in one kilogram
export const NEED = 22300 // kilograms of fuel for the flight
export const FULL = 400000 // newtons: the push of both engines at the start
export const GLIDE = 12 // kilometres forward for each kilometre of height
export const fmt = (n: number) => Math.round(n).toLocaleString('en-US')
