// Gets what is needed to build code for a real Arduino Uno: the board files and the libraries (fixed versions).
// On this computer: npm run compiler:setup (into .compiler, not in git). On the server: the Dockerfile runs it.
import { spawnSync } from 'node:child_process'
import { CLI, cliArgs, cliEnv } from './tool.mjs'

const CORE = 'arduino:avr@1.8.6'
const LIBRARIES = ['Servo@1.2.2', 'LiquidCrystal I2C@1.1.2', 'DHT sensor library@1.4.6', 'Adafruit Unified Sensor@1.1.15']

const run = (...args) => {
  console.log('›', args.join(' '))
  const r = spawnSync(CLI, [...cliArgs, ...args], { env: cliEnv, stdio: 'inherit' })
  if (r.error || r.status) {
    console.error(r.error ?? `stopped with ${r.status}`)
    process.exit(1)
  }
}
run('core', 'update-index')
run('core', 'install', CORE)
run('lib', 'install', '--no-deps', ...LIBRARIES)
