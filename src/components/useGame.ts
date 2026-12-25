import { useEffect, useState } from 'react'
import type { Game } from '../modules/GameMission'
import type { Module } from '../modules/types'

// The levels and words of a chapter game (loaded only when a teacher looks at the chapter)
export function useGame(m: Module | undefined): Game | null {
  const [got, setGot] = useState<{ id: string; game: Game } | null>(null)
  useEffect(() => {
    let alive = true
    if (m?.mission) void m.mission.load().then((x) => alive && setGot({ id: m.id, game: x.default.game })).catch(() => undefined) // no internet: the page shows only the numbers
    return () => {
      alive = false
    }
  }, [m])
  return got && got.id === m?.id ? got.game : null
}

// what a test question or a wrong answer belongs to: a topic of an older chapter, or a level of the game
export const partName = (m: Module, game: Game | null, k: number) => m.topics[k]?.title ?? (game?.levels[k] ? `${k + 1}. ${game.levels[k].idea}` : `Level ${k + 1}`)
