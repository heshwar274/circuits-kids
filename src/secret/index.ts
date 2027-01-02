import { CABLE, EYE, HOUSE, MOTOR } from './power'
import { CLAP, KEY, LIGHT, WIFI } from './signals'
import { COMPASS, CURRENT, FLOW, GPS, PRESSURE, PULSE, WEIGHT, WHEEL } from './parts'
import { BATTERY, HEART, HOTCAR, JUMP, LIGHTNING, SHAKE, WIRE } from './more1'
import { BUS, CLOCK, DOOR, FINDER, METER, SCHOOLBELL, TALK, TANK, TIMER, WEATHER } from './esp'
import { FOG, GLASS, LOST, PUMP, SLEEPY, TOAST, VOTE, WIND, YEAR } from './more2'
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
// 🕵️ 16 more (2027-01), same tick. After an older mission come these, in this order
export const MORE_SECRETS: SecretMission[] = [BATTERY, HEART, LIGHTNING, WIRE, SHAKE, HOTCAR, JUMP, TOAST, GLASS, WIND, VOTE, LOST, FOG, PUMP, SLEEPY, YEAR]
export const SECRET_MORE: Record<string, string[]> = {
  dimmer: [BATTERY.mission.id], // Chapter 1
  streetlight: [HEART.mission.id], // Chapter 2
  'code-knob': [LIGHTNING.mission.id], // Chapter 3
  smoothdim: [WIRE.mission.id], // Chapter 4
  burglar: [JUMP.mission.id], // Chapter 5
  clap: [HOTCAR.mission.id],
  plant: [SHAKE.mission.id],
  treasure: [WIND.mission.id], // Chapter 6
  dustbin: [GLASS.mission.id],
  gasalarm: [TOAST.mission.id],
  greenhouse: [VOTE.mission.id],
  smartroom: [FOG.mission.id], // Chapter 7
  robotcar: [LOST.mission.id],
  weather: [PUMP.mission.id, SLEEPY.mission.id],
  smartplant: [YEAR.mission.id], // Chapter 8
}

// 🧰 the missions of the 8 new sensors, in Chapter 6, each after its sensor lesson
export const PART_MISSIONS: SecretMission[] = [PULSE, WEIGHT, PRESSURE, COMPASS, GPS, WHEEL, CURRENT, FLOW]
export const PART_IDS = PART_MISSIONS.map((b) => b.mission.id)

// 📡 10 more ESP32 missions, at the end of Chapter 8
export const ESP_MISSIONS: SecretMission[] = [CLOCK, TIMER, SCHOOLBELL, WEATHER, DOOR, TANK, METER, TALK, FINDER, BUS]
export const ESP_IDS = ESP_MISSIONS.map((b) => b.mission.id)

// these work only together with the 8 new sensors
export const NEEDS_PARTS: string[] = [LOST.mission.id, SLEEPY.mission.id, BUS.mission.id]

export const EXTRA_MISSIONS: SecretMission[] = [...SECRETS, ...MORE_SECRETS, ...PART_MISSIONS, ...ESP_MISSIONS]
