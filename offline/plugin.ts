import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { Plugin } from 'vite'

// 🛑 EMERGENCY: something wrong with the installed app? Set this to true and push.
// Every device then removes its offline files the next time it is online, and the website works as before.
const OFFLINE_APP_OFF = false

// writes dist/sw.js: the list of all built files + a version made from what is in them
export function offlineApp(): Plugin {
  let root = ''
  let out = ''
  return {
    name: 'offline-app',
    apply: (_config, env) => env.command === 'build' && !env.isSsrBuild, // (the test scripts build with ssr)
    config: () => ({ define: { 'import.meta.env.VITE_OFFLINE_APP': JSON.stringify(OFFLINE_APP_OFF ? '' : 'yes') } }),
    configResolved(config) {
      root = config.root
      out = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      const source = (name: string) => readFileSync(join(root, 'offline', name), 'utf8')
      if (OFFLINE_APP_OFF) return writeFileSync(join(out, 'sw.js'), source('sw-off.js'))

      const files = readdirSync(out, { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile())
        .map((f) => join(f.parentPath, f.name).slice(out.length).replaceAll('\\', '/'))
        .filter((f) => f !== '/sw.js' && !f.endsWith('.map') && !f.startsWith('/_') && !f.startsWith('/.'))
        .filter((f) => !f.startsWith('/voice/')) // 🎙️ 20,000 recordings (250 MB): never on every phone
        .sort()
      const template = source('sw.js')
      const hash = createHash('sha256').update(template)
      for (const f of files) hash.update(f).update(readFileSync(join(out, f)))
      const entry = /<script[^>]+src="([^"]+)"/.exec(readFileSync(join(out, 'index.html'), 'utf8'))?.[1]
      if (!entry) throw new Error('offline-app: no main code file in index.html')

      // the server sends /index.html on to /, and such an answer can't open a page: keep it as /
      const all = files.map((f) => (f === '/index.html' ? '/' : f))
      const inBook = (f: string) => f.startsWith('/book/') // 📖 kept only on devices of people who have My school book
      writeFileSync(
        join(out, 'sw.js'),
        template
          .replace("'__VERSION__'", () => JSON.stringify(hash.digest('hex').slice(0, 12)))
          .replace('__FILES__', () => JSON.stringify(all.filter((f) => !inBook(f))))
          .replace('__BOOK__', () => JSON.stringify(all.filter(inBook)))
          .replace("'__ENTRY__'", () => JSON.stringify(entry)),
      )
    },
  }
}
