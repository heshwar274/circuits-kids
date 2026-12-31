import { create } from 'zustand'
import { Cloud } from './cloud'
import { useAuth } from './auth'
import type { MySensor } from './mySensors'
import { unsaved } from './builds'
import { useCircuit } from './store'

// 🧪 the sensors this student invented, for the lab and the Free Build shelf
export const useMySensors = create<{ owner: string | null; list: MySensor[]; error: string }>(() => ({ owner: null, list: [], error: '' }))

export async function loadSensors() {
  const id = useAuth.getState().player?.id ?? null
  if (!id) return useMySensors.setState({ owner: null, list: [], error: '' })
  if (useMySensors.getState().owner !== id) useMySensors.setState({ owner: id, list: [], error: '' })
  const res = await Cloud.sensors()
  if (useAuth.getState().player?.id !== id) return // another student logged in meanwhile
  useMySensors.setState(res.ok ? { list: res.data.sensors, error: '' } : { error: res.error })
}

const designOf = (s: MySensor) => ({ ...s.design, name: s.name, emoji: s.emoji })
export function addMySensor(s: MySensor): number {
  const c = useCircuit.getState()
  const id = c.nextId
  c.addPart('mysensor')
  c.updatePart(id, { design: designOf(s), sense: 0 })
  return id
}

// a first program for a new sensor: read the number, compare it, switch the light on pin 13
export const starterCode = (s: MySensor) => `// My own sensor: ${s.name.replace(/[^\w !?.,'-]/g, '')}
void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
}

void loop() {
  int number = analogRead(A0);
  Serial.println(number);
  if (number > ${s.design.t}) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
  delay(200);
}
`

// open Free Build with the sensor. An empty board also gets an Arduino, the three wires and the first program.
export function putInFreeBuild(s: MySensor) {
  useCircuit.getState().startStep(-1)
  const c = useCircuit.getState()
  if (c.screen !== 'play') return // not opened by the owner
  const empty = !c.parts.length && !unsaved(c)
  if (!empty) return void addMySensor(s)
  const board = c.nextId
  c.addPart('arduino')
  const mine = addMySensor(s)
  for (const [leg, pin] of [['vcc', '5V'], ['gnd', 'GND'], ['out', 'A0']]) c.addWire({ partId: mine, term: leg }, { partId: board, term: pin })
  useCircuit.setState({ code: starterCode(s), lang: 'code', selected: null })
}
