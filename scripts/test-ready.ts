// ⌨️ "Code already written": opens every mission as a login with the tick. Run: npm run test:ready
import './ticked'
const kept: Record<string, string> = {}
;(globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => kept[k] ?? null, setItem: (k: string, v: string) => void (kept[k] = v), removeItem: (k: string) => void delete kept[k] }
globalThis.fetch = () => Promise.reject(new Error('no internet in this test'))
const { compile } = await import('../src/runtime').then(async () => await import('../src/arduino/lang'))
const { useAuth } = await import('../src/auth')
const { allAccess, allBook, allCourses } = await import('../src/openSteps')
const { PATH } = await import('../src/path')
const { useCircuit, EMPTY_SKETCH } = await import('../src/store')
const { finishedMission } = await import('../src/finished')
const { putCodeBack, isBugHunt, hasReadyCode } = await import('../src/readyCode')
const { READY } = await import('../src/access')
const { LIBRARIES } = await import('../src/libraries')

let failures = 0
const check = (ok: boolean, what: string) => { if (!ok) { failures++; console.log(`✗ ${what}`) } }
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const all = [...allAccess()!, ...allBook(), ...allCourses(), 'new:secrets', 'new:start']
const login = (ready: boolean) => useAuth.setState({ status: 'in', player: { id: 7, name: 'demo' } as never, account: { access: ready ? [...all, READY] : all } as never })
const S = () => useCircuit.getState()
const at = (id: string) => PATH.findIndex((p) => p.id === id)
const coded = PATH.flatMap((p, i) => (p.kind === 'mission' && (p.mission.code !== undefined || p.mission.parts.some((x) => x === 'arduino' || x === 'esp32')) ? [{ i, m: p.mission }] : []))

// own work first, without the tick
login(false)
S().startStep(at('code-blink'))
check(!hasReadyCode(coded[0].m) || S().code !== finishedMission(coded.find((c) => c.m.id === 'code-blink')!.m)!.code, 'without the tick the code is not written')
S().setCode('// my own blink')
S().goHome()
check(S().libraries.length === 0, 'without the tick no library comes by itself')

login(true)
await wait(50)
let bugs = 0
for (const { i, m } of coded) {
  S().startStep(i)
  const done = finishedMission(m)!
  const s = S()
  if (isBugHunt(m)) {
    bugs++
    check(s.code === (m.code ?? EMPTY_SKETCH), `${m.id}: the mistake is still in the code`)
    check(JSON.stringify(s.program) !== JSON.stringify(done.program ?? null) || done.code !== undefined, `${m.id}: the blocks still have the mistake`)
  } else {
    if (done.code !== undefined) check(s.code === done.code && s.lang === 'code', `${m.id}: the typed code is there`)
    else check(JSON.stringify(s.program) === JSON.stringify(done.program), `${m.id}: the blocks are there`)
  }
  check(m.code === undefined || s.lang === 'code', `${m.id}: a typed mission shows typed code`)
  if (!m.partBuilt && !m.circuit) check(s.parts.filter((p) => p.type !== 'breadboard').length === 0 && s.wires.length === 0, `${m.id}: the circuit is still to be built`)
  // spoil it, then one tap
  s.setCode('oops'); s.setProgram({ setup: [], loop: [] } as never)
  check(putCodeBack(), `${m.id}: can be put back`)
  const b = S()
  check(done.code !== undefined ? b.code === done.code : JSON.stringify(b.program) === JSON.stringify(done.program), `${m.id}: the finished code is back`)
  if (b.lang === 'code') { const c = compile(b.code, b.libraries); check(c.ok, `${m.id}: the code runs with the libraries that are there`) }
}
check(S().libraries.length === LIBRARIES.filter((l) => !l.builtIn).length, 'all libraries are there')
S().startStep(at('code-blink')); S().setRunning(true)
check(!putCodeBack(), 'no change of the code while it runs'); S().setRunning(false)
S().goHome(); await wait(900)

// the tick is taken away: the own work is as it was
login(false)
S().startStep(at('code-blink'))
check(S().code === '// my own blink', `the own code is still there (${S().code.slice(0, 30)})`)
S().startStep(at('code-sos'))
check(!/for \(int/.test(S().code), 'no ready code was saved as own work')
console.log(`${coded.length} missions with code, ${bugs} of them with a mistake to find`)
console.log(failures ? `${failures} FAILED` : 'All checks passed')
process.exit(failures ? 1 : 0)
