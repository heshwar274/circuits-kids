import { CABLE, EYE, HOUSE, MOTOR } from './power'
import { CLAP, KEY, LIGHT, WIFI } from './signals'
import type { SecretMission } from './kit'

export const SECRETS: SecretMission[] = [CABLE, EYE, LIGHT, HOUSE, CLAP, KEY, MOTOR, WIFI]

// 🕵️ where they stand in Lessons: one in every chapter, after a few missions of the usual kind
export const SECRET_AFTER: Record<string, string> = {
  detective: CABLE.mission.id, // Chapter 1, after the voltmeter
  streetlight: EYE.mission.id, // Chapter 2
  'code-sos': LIGHT.mission.id, // Chapter 3, after for loops
  nightlight: HOUSE.mission.id, // Chapter 4
  clap: CLAP.mission.id, // Chapter 5
  tvremote: KEY.mission.id, // Chapter 6
  robotcar: MOTOR.mission.id, // Chapter 7
  dashboard: WIFI.mission.id, // Chapter 8
}
