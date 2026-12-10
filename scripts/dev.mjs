// `npm run dev`: the website (Vite, http://localhost:5173) + the server with a local test database (Wrangler, port 8787).
import { spawn } from 'node:child_process'

const run = (cmd) => spawn(cmd, { stdio: 'inherit', shell: true })
const procs = [run('npx wrangler dev --port 8787 --ip 127.0.0.1'), run('npx vite')]
const stop = () => procs.forEach((p) => p.kill())
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
procs.forEach((p) => p.on('exit', (code) => code && stop()))
