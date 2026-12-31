import { useEffect, useState } from 'react'
import { filmOf } from '../teach/films'
import type { Beyond } from '../teach/films/types'

// 🚀 the real uses of one topic, from the film of the chapter (lesson 1 = topic 1). undefined = this chapter has none yet
export function useBeyond(module: string, no: number): Beyond | undefined {
  const [got, setGot] = useState<{ module: string; beyond?: Beyond[] } | null>(null)
  useEffect(() => {
    let alive = true
    void filmOf(module)?.().then((f) => alive && setGot({ module, beyond: f.default.beyond }), () => {}) // no internet: the lesson shows its text, as before
    return () => {
      alive = false
    }
  }, [module])
  return got?.module === module ? got.beyond?.[no] : undefined
}
