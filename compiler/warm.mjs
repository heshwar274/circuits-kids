// Only for the Dockerfile: builds one sketch with every library, so their finished pieces are already in the cache.
import { spawnSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { CLI, cliArgs, cliEnv } from './tool.mjs'

mkdirSync('/tmp/warm/sketch', { recursive: true })
writeFileSync(
  '/tmp/warm/sketch/sketch.ino',
  '#include <Wire.h>\n#include <SPI.h>\n#include <Servo.h>\n#include <LiquidCrystal_I2C.h>\n#include <DHT.h>\nServo s;\nLiquidCrystal_I2C lcd(0x27, 16, 2);\nDHT dht(2, DHT11);\nvoid setup() { Serial.begin(9600); s.attach(9); lcd.init(); dht.begin(); }\nvoid loop() { Serial.println(dht.readTemperature()); }\n',
)
const r = spawnSync(CLI, [...cliArgs, 'compile', '--fqbn', 'arduino:avr:uno', '--warnings', 'none', '/tmp/warm/sketch'], { env: cliEnv, stdio: 'inherit' })
rmSync('/tmp/warm', { recursive: true })
if (r.error || r.status) throw r.error ?? new Error(`stopped with ${r.status}`)
