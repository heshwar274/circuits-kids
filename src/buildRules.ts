// ======================================================================
// 🎨 Saved Free Builds: rules shared by the app and the cloud server (no imports here).
// ======================================================================

export const DEFAULT_BUILDS = 30 // saved builds per student, until the owner gives another number (/admin)
export const MOST_BUILDS = 500
export const MAX_BUILD_NAME = 40
export const MAX_BUILD_CODE = 60_000
export const BUILD_STARS = 3 // a teacher gives 1 to 3
export const MAX_COMMENT = 300

// the board being built now remembers which saved build it came from, and how that looked when it was saved
export type BuildLink = { id: string; name: string; mark: string }

// a short fingerprint of a board and its code: the same = nothing changed since the last save
export function markOf(board: string, code: string): string {
  const text = `${board}\n${code}`
  let a = 5381
  let b = 52711
  for (let i = 0; i < text.length; i++) {
    a = ((a * 33) ^ text.charCodeAt(i)) >>> 0
    b = ((b * 31) ^ text.charCodeAt(i)) >>> 0
  }
  return `${a.toString(36)}${b.toString(36)}`
}

// the unfinished board as it is kept with the progress = a packed board + f, its link to a saved build
export const joinDraft = (board: string, link: BuildLink | null) => (board && link ? JSON.stringify({ ...JSON.parse(board), f: [link.id, link.name, link.mark] }) : board)
export function splitDraft(text: string | undefined | null): { board: string; link: BuildLink | null } {
  if (!text) return { board: '', link: null }
  try {
    const { f, ...board } = JSON.parse(text) as { f?: unknown }
    const link = Array.isArray(f) && f.length === 3 && f.every((x) => typeof x === 'string') ? { id: f[0], name: f[1], mark: f[2] } : null
    return { board: JSON.stringify(board), link }
  } catch {
    return { board: '', link: null }
  }
}

// a packed board (savedBoard.ts) with at least one part on it
export function isBoardText(text: unknown): text is string {
  if (typeof text !== 'string') return false
  try {
    const s = JSON.parse(text) as { p?: unknown; w?: unknown; own?: unknown }
    return Array.isArray(s.p) && s.p.length > 0 && Array.isArray(s.w) && Array.isArray(s.own)
  } catch {
    return false
  }
}

// is there an Arduino or ESP32 with blocks or typed code in it? (an empty sketch does not count)
export function hasCode(board: string, code: string): boolean {
  try {
    const s = JSON.parse(board) as { p: [string][]; b?: unknown; l?: string }
    if (!s.p.some(([type]) => type === 'arduino' || type === 'esp32')) return false
    if (s.l === 'blocks') return !!s.b
    const bare = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*/g, '').replace(/\s+/g, '')
    return bare !== '' && bare !== 'voidsetup(){}voidloop(){}'
  } catch {
    return false
  }
}
