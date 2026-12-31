import { useState } from 'react'

// which lessons this teacher has taught: a note on this computer only
const KEY = 'teacher-taught-periods'
const read = (): string[] => {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(list) ? list.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function useTaught() {
  const [taught, setTaught] = useState(read)
  const mark = (id: string, on: boolean) => {
    const next = on ? [...new Set([...read(), id])] : read().filter((x) => x !== id)
    localStorage.setItem(KEY, JSON.stringify(next))
    setTaught(next)
  }
  return [taught, mark] as const
}
