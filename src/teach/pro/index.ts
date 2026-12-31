import type { Pro } from './types'

// 🚀 one file for each chapter, loaded only when it is opened: c6ch1.tsx is Class 6, Chapter 1
const FILES = import.meta.glob<{ default: Pro }>('./c*ch*.tsx')
export const proOf = (module: string) => FILES[`./${module.replace('-', '')}.tsx`]
