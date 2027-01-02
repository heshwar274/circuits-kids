import { COURSE_MISSIONS } from './course'
import { FINISHED_CIRCUITS } from './finishedCircuits'
import type { Circuit, Mission } from './missions'
import type { Program } from './program'
import { EXTRA_MISSIONS } from './secret'
import { SOLUTIONS } from './solutions'

// ======================================================================
// ✨ "Show it finished" (teacher's demo): every mission with its parts, wires and code already in place.
// The circuits are made by scripts/make-finished.ts from the wiring plans (guides.ts),
// the block programs are the ones in solutions.ts, and the typed sketches are here.
// ======================================================================

const sketch = (setup: string[], loop: string[], top: string[] = []) => {
  const block = (name: string, lines: string[]) => [`void ${name}() {`, ...lines.map((l) => `  ${l}`), '}'].join('\n')
  return [...(top.length ? [top.join('\n')] : []), block('setup', setup), block('loop', loop)].join('\n\n') + '\n'
}
const flashes = (times: number, ms: number) => [
  `for (int i = 0; i < ${times}; i++) {`,
  '  digitalWrite(13, HIGH);',
  `  delay(${ms});`,
  '  digitalWrite(13, LOW);',
  `  delay(${ms});`,
  '}',
]
const blinkBoxes = sketch(
  ['pinMode(ledPin, OUTPUT);'],
  ['digitalWrite(ledPin, HIGH);', 'delay(wait);', 'digitalWrite(ledPin, LOW);', 'delay(wait);'],
  ['int ledPin = 13;', 'int wait = 300;'],
)

export const FINISHED_CODE: Record<string, string> = {
  'first-sketch': sketch([], [], ['// my first sketch']),
  'code-light': sketch(['pinMode(13, OUTPUT);', 'digitalWrite(13, HIGH);'], [], ['// Light up an LED with code!']),
  'bug-pinmode': sketch(['pinMode(13, OUTPUT); // ✅ this line was missing', 'digitalWrite(13, HIGH);'], []),
  'code-blink': sketch(['pinMode(13, OUTPUT);'], ['digitalWrite(13, HIGH);', 'delay(1000);', 'digitalWrite(13, LOW);', 'delay(1000);'], ['// Blink!']),
  'bug-blink': sketch(['pinMode(13, OUTPUT);'], ['digitalWrite(13, HIGH);', 'delay(500);', 'digitalWrite(13, LOW);', 'delay(500); // ✅ this line was missing']),
  'code-variable': blinkBoxes,
  'bug-name': `// ✅ ledPin and wait: the same letters everywhere\n${blinkBoxes}`,
  'code-upside': sketch(['pinMode(2, INPUT_PULLUP);', 'pinMode(13, OUTPUT);'], ['digitalWrite(13, digitalRead(2));'], ['// The upside-down lamp']),
  'bug-ghost': sketch(['pinMode(2, INPUT_PULLUP); // ✅ was INPUT', 'pinMode(13, OUTPUT);'], ['digitalWrite(13, digitalRead(2));']),
  'code-button': sketch(
    ['pinMode(2, INPUT_PULLUP);', 'pinMode(13, OUTPUT);'],
    ['if (digitalRead(2) == LOW) {', '  digitalWrite(13, HIGH);', '} else {', '  digitalWrite(13, LOW);', '}'],
    ['// Button lamp: press = light ON, let go = light OFF.'],
  ),
  'code-night': sketch(
    ['pinMode(13, OUTPUT);'],
    ['int light = analogRead(A0);', 'if (light < 300) {', '  digitalWrite(13, HIGH);', '} else {', '  digitalWrite(13, LOW);', '}'],
    ['// Night light: ON in the dark, OFF in the sun.'],
  ),
  'bug-equals': sketch(
    ['pinMode(2, INPUT_PULLUP);', 'pinMode(13, OUTPUT);'],
    ['button = digitalRead(2);', 'if (button == LOW) { // ✅ was =', '  digitalWrite(13, HIGH);', '} else {', '  digitalWrite(13, LOW);', '}'],
    ['int button = 0;'],
  ),
  'code-countdown': sketch(['pinMode(13, OUTPUT);', ...flashes(5, 300), 'digitalWrite(13, HIGH); // lift-off!'], [], ['// Rocket countdown']),
  'code-sos': sketch(['pinMode(13, OUTPUT);'], ['// S', ...flashes(3, 200), '// O', ...flashes(3, 600), '// S', ...flashes(3, 200), 'delay(1000);'], ['// SOS: 3 short, 3 long, 3 short']),
  'bug-forever': sketch(['pinMode(13, OUTPUT);', ...flashes(5, 300).map((l) => (l.startsWith('for') ? `${l} // ✅ was i--` : l)), 'digitalWrite(13, HIGH); // lift-off!'], []),
  'code-hello': sketch(
    ['Serial.begin(9600);', 'Serial.println("Hello, world!");'],
    ['count = count + 1;', 'Serial.println(count);', 'delay(1000);'],
    ['int count = 0;'],
  ),
  'code-knob': sketch(['Serial.begin(9600);'], ['int knob = analogRead(A0);', 'Serial.println(knob);', 'delay(200);'], ['// Knob reader']),
  'bug-serial': sketch(['Serial.begin(9600); // ✅ this line was missing', 'Serial.println("Hello! I am your Arduino.");'], ['Serial.println("Still here!");', 'delay(1000);']),
}

// the course missions that only typed code can do (functions, lists)
COURSE_MISSIONS.forEach((c) => c.sketch && (FINISHED_CODE[c.mission.id] = c.sketch))
EXTRA_MISSIONS.forEach((b) => b.sketch && (FINISHED_CODE[b.mission.id] = b.sketch)) // 🕵️

export type Finished = { circuit: Circuit; program?: Program; code?: string }

export function finishedMission(m: Mission): Finished | null {
  // (🐞 missions come with their circuit already built)
  const circuit = (m.partBuilt ? undefined : m.circuit) ?? FINISHED_CIRCUITS[m.id]
  if (!circuit) return null
  return { circuit, program: SOLUTIONS[m.id], code: FINISHED_CODE[m.id] }
}
