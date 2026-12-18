// ======================================================================
// 🔨 The compiler's small Linux computer on Cloudflare (compiler/Dockerfile), and its keeper.
// There is only one. It starts with the first upload, and stops after 5 quiet minutes: asleep it costs nothing.
// Nobody can reach it from outside: only this server can, and it has no internet itself.
// ======================================================================

import { DurableObject } from 'cloudflare:workers'
import type { Env } from './env'

const PORT = 8790
const QUIET = 5 * 60 * 1000
const START_LIMIT = 45_000
const SIZE = { vcpu: 1, memoryMib: 3072, diskMb: 4000 }

const nap = (ms: number) => new Promise((r) => setTimeout(r, ms))

export class Compiler extends DurableObject<Env> {
  private starting: Promise<void> | null = null

  // one start at a time, also when a whole class presses ⬆ Upload together
  private awake(): Promise<void> {
    return (this.starting ??= this.start().finally(() => (this.starting = null)))
  }

  private async start() {
    const box = this.ctx.container
    if (!box) throw new Error('no container')
    const until = Date.now() + START_LIMIT
    while (Date.now() < until) {
      if (!box.running) {
        box.start({ image: box.images.uno, instance: SIZE, enableInternet: false })
        box.monitor().catch((e) => console.error('compiler stopped', e))
      }
      try {
        const res = await box.getTcpPort(PORT).fetch('http://compiler/health', { signal: AbortSignal.timeout(3000) })
        await res.body?.cancel()
        if (res.ok) return box.setInactivityTimeout(QUIET)
      } catch {
        // still starting
      }
      await nap(300)
    }
    throw new Error('the compiler did not start')
  }

  async fetch(req: Request): Promise<Response> {
    const body = await req.text()
    await this.awake()
    return this.ctx.container!.getTcpPort(PORT).fetch('http://compiler/compile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })
  }
}
