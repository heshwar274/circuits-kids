// `npm run dev`: the website (Vite, http://localhost:5173) + the server with a local test database (Wrangler, port 8787)
// + the compiler for a real Arduino (port 8790; needs arduino-cli in .compiler, then `npm run compiler:setup` once).
import { spawn } from 'node:child_process'

const run = (cmd) => spawn(cmd, { stdio: 'inherit', shell: true })
const procs = [run('npm run dev:server'), run('npx vite'), run('npm run dev:compiler')]
const stop = () => procs.forEach((p) => p.kill())
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
procs.forEach((p) => p.on('exit', (code) => code && stop()))
