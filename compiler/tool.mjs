// Where arduino-cli and its files are.
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const local = join(here, '..', '.compiler')
export const HOME = process.env.COMPILER_HOME ?? local
const exe = join(HOME, process.platform === 'win32' ? 'arduino-cli.exe' : 'arduino-cli')
export const CLI = existsSync(exe) ? exe : 'arduino-cli'
export const cliArgs = ['--config-file', join(here, 'arduino-cli.yaml')]
// only what the tool needs: no secrets of the server reach the code that is being built
export const cliEnv = {
  PATH: process.env.PATH,
  SystemRoot: process.env.SystemRoot ?? '',
  TEMP: process.env.TEMP ?? '/tmp',
  TMP: process.env.TMP ?? '/tmp',
  HOME,
  USERPROFILE: process.env.USERPROFILE ?? '',
  LOCALAPPDATA: join(HOME, 'cache'),
  ARDUINO_DIRECTORIES_DATA: join(HOME, 'data'),
  ARDUINO_DIRECTORIES_DOWNLOADS: join(HOME, 'downloads'),
  ARDUINO_DIRECTORIES_USER: join(HOME, 'user'),
  ARDUINO_BUILD_CACHE_PATH: join(HOME, 'cache'),
}
