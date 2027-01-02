import { READY, canUse } from './access'
import { myAccess } from './accessGate'
import { useAuth } from './auth'
import { writeAs } from './howWritten'
import type { Mission } from './missions'
import { PATH } from './path'
import type { Program } from './program'
import { setReadyLookup, useCircuit } from './store'

// ======================================================================
// ⌨️ "Code already written" (the owner's tick): the finished code of a mission is there when it opens, only the circuit
// is still to be built. For demos and for checking missions, not for a class: a student would get stars without writing code.
// 🐞 missions open with their mistake, because finding it is the whole mission. One tap shows the repaired code.
// Nothing of it is saved as the player's own code (auth.ts), and the replay calls it "there at the start".
// ======================================================================

type Code = { code?: string; program?: Program }
let finished: typeof import('./finished') | null = null // (big: loaded only for these logins)

export const isBugHunt = (m: Mission) => m.title.startsWith('🐞')
const answer = (m: Mission): Code | null => {
  const done = finished?.finishedMission(m)
  return done && (done.code || done.program) ? { code: done.code, program: done.program } : null
}

const isReady = () => canUse(myAccess(useAuth.getState()), READY)
setReadyLookup((m) => {
  if (!isReady()) return null
  if (!finished) return { code: m.code, program: m.starter } // (for a moment, until the codes are here)
  return isBugHunt(m) ? { code: m.code, program: m.starter } : answer(m)
})

// the finished code again, also for a 🐞 mission. false = this mission has no code
export function putCodeBack(): boolean {
  const s = useCircuit.getState()
  const item = PATH[s.step]
  const a = item?.kind === 'mission' && !s.running ? answer(item.mission) : null
  if (!a) return false
  writeAs('s', () => {
    if (a.code !== undefined) s.setCode(a.code)
    if (a.program) s.setProgram(a.program)
    s.setLang(a.code !== undefined ? 'code' : 'blocks')
  })
  return true
}
export const hasReadyCode = (m: Mission | undefined) => !!m && !!answer(m)

// load the codes as soon as the login is known to have the tick
let loading = false
function load() {
  if (loading || finished || !isReady()) return
  loading = true
  import('./finished')
    .then((f) => {
      finished = f
      // a mission that was opened a moment earlier gets its code now
      const s = useCircuit.getState()
      const item = PATH[s.step]
      if (s.screen === 'play' && !s.demo && item?.kind === 'mission' && !isBugHunt(item.mission)) putCodeBack()
    })
    .catch(() => undefined) // no internet: the next change of the login tries again
    .finally(() => (loading = false))
}
useAuth.subscribe(load)
load()
