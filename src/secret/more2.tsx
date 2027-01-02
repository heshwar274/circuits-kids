import { Bar, E, Flow, Lamp, Line, Place, T, Tag } from '../lab/draw'
import type { LabState } from '../lab/types'
import { heartWave } from '../moreSensors'
import { buzzerOn, esp, i2c, ledOn, module3, uno } from '../plans'
import type { Plan } from '../plans'
import { CASES, GAP, caseStep, near, noted, now, rings, screen, secret, silent } from './kit'

// ---------- 🕵️ 16 more surprise missions (2): Chapters 6 to 8 ----------
const sonar: Plan = { roles: { d: { type: 'distance' } }, nets: [['d.vcc', 'B.PWR'], ['d.gnd', 'B.GND'], ['d.trig', 'B.D9'], ['d.echo', 'B.D10']] }

const FIRES = [
  { name: 'Mother cooks', flame: 0, gas: 0.1, temp: 31 },
  { name: 'The toast burns', flame: 0, gas: 0.8, temp: 33 },
  { name: 'A birthday candle', flame: 0.6, gas: 0.1, temp: 29 },
  { name: 'The curtain burns', flame: 1, gas: 0.8, temp: 74 },
  { name: 'A fire inside the sofa', flame: 0, gas: 0.9, temp: 66 },
]
export const TOAST = secret({
  id: 'secret-toast',
  title: '🕵️ Real fire or only burnt toast?',
  parts: ['arduino', 'flame', 'gas', 'temp', 'buzzer'],
  plans: [uno, module3('f', 'flame', 'D2'), module3('g', 'gas', 'A0'), module3('t', 'temp', 'A1'), buzzerOn('D8')],
  lab: {
    part: { name: 'Kitchen', emoji: '🍞', help: '' }, cell: false, noPart: true, alive: 8, lit: (s) => s.what >= 3,
    problem: 'The smoke alarm rings every time the toast burns. So the family took its battery out. Now nobody would warn them of a real fire!',
    guess: { question: 'how can an alarm know that a fire is real?', options: ['At least two sensors must agree', 'It must ring louder', 'It must wait an hour'], answer: 0, why: 'Toast makes smoke but no heat. A candle has a flame but no smoke. A real fire shows at least two signs.' },
    start: { ...CASES }, controls: [{ kind: 'pick', key: 'what', label: '🏠 What happens in the kitchen?', options: FIRES.map((f) => f.name) }], step: caseStep, wire: () => GAP,
    room: (s) => { const f = FIRES[s.what]; return { flame: f.flame, gas: f.gas, temp: f.temp } },
    say: (s, v) => v.on ? (s.what >= 3 ? 'A real fire, and everybody is warned. Out of the house!' : 'False alarm! Soon they will take the battery out again.') : s.what >= 3 ? 'The house burns, and the alarm sleeps!' : 'No danger. Quiet is right.',
    draw: (s, v) => { const f = FIRES[s.what]; return <><Place is="room" floor={200} /><rect x={30} y={130} width={130} height={72} fill="#94a3b8" stroke="#1e293b" strokeWidth={3} /><path d="M270 40h90v110q-22-14-45 0t-45 0z" fill="#a78bfa" stroke="#1e293b" strokeWidth={3} /><path d="M200 168q0-16 16-16h110q16 0 16 16v36H200z" fill="#0f766e" stroke="#1e293b" strokeWidth={3} />
      {s.what === 0 && <E e="🍲" x={92} y={112} size={42} />}{s.what === 1 && <><E e="🍞" x={92} y={114} size={38} /><E e="💨" x={104} y={72} size={40} turn={-60} /></>}{s.what === 2 && <E e="🎂" x={92} y={108} size={48} />}{s.what === 3 && [286, 316, 342].map((x, i) => <E key={x} e="🔥" x={x} y={110 + Math.sin(s.t * 9 + i) * 4} size={50} />)}{s.what === 4 && <><E e="💨" x={276} y={126} size={56} turn={-70} /><rect x={240} y={172} width={60} height={12} rx={6} fill="#dc2626" opacity={0.7} /></>}
      <Bar x={22} y={26} w={74} value={f.flame} label="flame" color="#ef4444" /><Bar x={116} y={26} w={74} value={f.gas} label="smoke" color="#64748b" /><Tag x={228} y={22}>{`${f.temp} °C`}</Tag>{v.on && <E e="🔔" x={194} y={76} size={38} turn={Math.sin(s.t * 30) * 16} />}</> },
    model: 'For your home, buy a tested smoke alarm. A project from school must not replace it.',
  },
  wire: ['Wire flame (2), smoke (A0), temperature (A1) and the buzzer (8)', 'All three sensors: VCC → 5V, GND → GND. Flame OUT → pin 2, gas sensor OUT → A0 (it smells smoke too), temperature OUT → A1. Buzzer: + → pin 8, − → GND.', (s) => now(s.facts, 'powered:flame', 'powered:gas', 'powered:temp', 'buzzerWired')],
  code: { label: 'Code: count the signs, ring at 2', hint: 'int signs = 0; Each sensor that sees something adds 1: flame HIGH, smoke over 400, temperature over 50. If signs >= 2, switch pin 8 on. Else off.', words: ['digitalRead', 'analogRead', 'if', 'digitalWrite'] },
  tests: [
    ['Burnt toast: quiet', 'In 🔬 Experiment: let the toast burn. No alarm for 2 seconds.', (s) => silent(s, 1)],
    ['A birthday candle: quiet', 'In 🔬 Experiment: light the candle.', (s) => silent(s, 2)],
    ['The curtain burns: alarm!', 'In 🔬 Experiment: choose the curtain.', (s) => rings(s, 3)],
    ['A hidden fire without a flame: alarm!', 'In 🔬 Experiment: a fire inside the sofa shows no flame. Your alarm must find it.', (s) => rings(s, 4)],
  ],
  learn: [
    ['Two signs out of three', 'Each sensor gives one point. One point can be a mistake: toast, or a candle. Two points are a fire. Your code only has to count.', { what: 3, was: 3, ring: 1 }],
    ['Better than all three', 'If you asked for all three signs, the fire inside the sofa would win. It has no flame yet. Two of three finds it, and the toast stays quiet.', { what: 4, was: 4, ring: 1 }],
    ['If it rings for real', 'Go out at once. Stay low, because smoke rises. Close the doors behind you. Call 101, the number of the fire brigade in India, or 112.', { what: 3, was: 3, ring: 1 }],
  ],
  ask: [
    ['Smoke 700, 32 °C, no flame. How many signs?', ['One', 'Two', 'Three'], 0, 'Only the smoke. That is the toast.'],
    ['Why is a wrong alarm dangerous?', ['People switch the alarm off', 'It uses electricity', 'It is never dangerous'], 0, 'Then nobody is warned when a fire is real.'],
    ['Why must signs = 0 stand inside loop()?', ['To count again from 0 each time', 'To save space', 'To make it louder'], 0, 'Otherwise the points of a whole day would add up.'],
  ],
  explore: ['Show the points on the Serial Monitor.', 'Ring slowly at 1 point and fast at 3.', 'Does your home have a smoke alarm? When was its battery changed?'],
  rounds: [{ sketch: `void setup() {
  pinMode(2, INPUT);
  pinMode(8, OUTPUT);
}

void loop() {
  float t = (analogRead(A1) * 5.0 / 1023 - 0.5) * 100;
  int signs = 0;
  if (digitalRead(2) == HIGH) {
    signs = signs + 1;
  }
  if (analogRead(A0) > 400) {
    signs = signs + 1;
  }
  if (t > 50) {
    signs = signs + 1;
  }
  if (signs >= 2) {
    digitalWrite(8, HIGH);
  } else {
    digitalWrite(8, LOW);
  }
  delay(100);
}
`, play: [{ secs: 1 }, { what: 1, secs: 3 }, { what: 2, secs: 3 }, { what: 3, secs: 2 }, { what: 4, secs: 2 }] }],
})

// what stands in the robot's way: does light see it, does sound?
const THINGS = [['Nothing', 0, 0, ''], ['A brick wall', 1, 1, '🧱'], ['A glass door', 0, 1, ''], ['A thick soft curtain', 1, 0, '']] as const
export const GLASS = secret({
  id: 'secret-glass',
  title: '🕵️ The glass door that one sensor cannot see',
  parts: ['arduino', 'irsensor', 'distance', 'led', 'resistor'],
  plans: [uno, module3('i', 'irsensor', 'D2'), sonar, ledOn('D13')],
  lab: {
    part: { name: 'Robot', emoji: '🤖', help: '' }, cell: false, noPart: true, lit: (s) => s.what > 0 && s.cm < 20,
    problem: 'A delivery robot rolls through a hospital. It feels its way with infrared light. Yesterday it crashed straight into a glass door!',
    guess: { question: 'why did the robot not see the glass door?', options: ['Its light went through the glass', 'Glass is too cold', 'It drove too slowly'], answer: 0, why: 'You look through a window, and infrared light does too. Nothing comes back, so the sensor says: the way is free.' },
    start: { what: 0, go: 0, was: 0, last: 0, cm: 120, hit: 0, held: 0, past: 0 },
    controls: [{ kind: 'pick', key: 'what', label: 'What stands in the way?', options: THINGS.map(([n]) => n) }, { kind: 'tap', key: 'go', label: '▶ Send the robot' }],
    step: (s, dt, p) => {
      if (s.what !== s.last) return { last: s.what, cm: 120, hit: 0, held: 0, past: 0, was: s.go }
      if (s.go !== s.was) return { was: s.go, cm: 119, hit: 0, held: 0, past: 0 }
      if (s.cm === 120 || s.hit || s.past) return {}
      if (p.on) return { held: s.held + dt }
      const cm = s.cm - 30 * dt
      return { cm, held: 0, hit: s.what && cm <= 3 ? 1 : 0, past: !s.what && cm <= 3 ? 1 : 0 }
    },
    wire: () => GAP,
    room: (s) => ({ obstacle: !!THINGS[s.what][1] && s.cm < 20, distance: THINGS[s.what][2] ? Math.max(3, s.cm) : 400 }),
    say: (s, v) => s.hit ? 'CRASH! Which sensor did not see it? Ask the other one too.' : s.past ? 'The way was free, and the robot drove through.' : v.on ? (s.what && s.cm < 25 ? 'The robot brakes in time.' : 'The robot brakes, but nothing is near. Check your code.') : s.cm === 120 ? 'Choose what stands in the way. Then send the robot.' : 'The robot rolls …',
    draw: (s, v) => { const x = 250 - s.cm * 1.6; const [, ir, snd, e] = THINGS[s.what]; return <><Place is="lab" floor={190} /><E e={s.hit ? '😵' : '🤖'} x={x + 20} y={158} size={56} />{v.on && <rect x={x - 14} y={140} width={9} height={20} rx={3} fill="#ef4444" />}
      <Line path={[[x + 46, 146], [ir ? 290 : 396, 146]]} color="#ef4444" w={2} dash="7 6" /><Line path={[[x + 46, 166], [snd ? 290 : 396, 166]]} color="#7c3aed" w={2} dash="3 6" />
      {s.what === 1 && [56, 96, 136, 176].map((y) => <E key={y} e={e} x={306} y={y} size={40} />)}{s.what === 2 && <g><rect x={290} y={36} width={34} height={154} fill="#7dd3fc" opacity={0.35} stroke="#0284c7" strokeWidth={3} /><path d="M298 70l16-20M298 110l20-24" stroke="#fff" strokeWidth={4} /><circle cx={298} cy={120} r={4} fill="#1e293b" /></g>}{s.what === 3 && <path d="M290 30h40v160q-6 6-10 0t-10 0t-10 0t-10 0z" fill="#be123c" stroke="#1e293b" strokeWidth={3} />}
      {s.hit > 0 && <E e="💥" x={286} y={116} size={54} />}<T x={80} y={30} size={13} color="#dc2626">- - light</T><T x={80} y={50} size={13} color="#7c3aed">· · sound</T><Tag x={200} y={222}>{s.what ? `${Math.max(0, Math.round(s.cm))} cm to go` : 'free way'}</Tag></> },
  },
  wire: ['Wire the infrared sensor (2), distance (9, 10) and the LED (13)', 'Infrared sensor: OUT → pin 2. Distance: TRIG → 9, ECHO → 10. Both: VCC → 5V, GND → GND. LED: pin 13 → resistor → LED → GND. The LED is the brake.', (s) => now(s.facts, 'powered:irsensor', 'powered:distance', 'ledWired')],
  code: { label: 'Code: brake if light OR sound finds something', hint: 'measure the distance: cm = pulseIn(10, HIGH) / 58; Then: if (digitalRead(2) == HIGH || cm < 20) switch pin 13 on. Else off. (Without an echo pulseIn gives 0, so ask cm > 0 too.)', words: ['digitalRead', 'pulseIn', 'if', 'digitalWrite'] },
  tests: [
    ['The way is free: drive through', 'In 🔬 Experiment: nothing stands there. Send the robot.', (s) => s.what === 0 && !!s.past],
    ['Stop before the glass door', 'In 🔬 Experiment: choose the glass door and send the robot. Light goes through, but sound comes back.', (s) => s.what === 2 && s.held >= 1 && !s.hit],
    ['Stop before the soft curtain', 'In 🔬 Experiment: choose the curtain. It swallows sound, but light comes back.', (s) => s.what === 3 && s.held >= 1 && !s.hit],
    ['Stop before the wall', 'In 🔬 Experiment: choose the brick wall.', (s) => s.what === 1 && s.held >= 1 && !s.hit],
  ],
  learn: [
    ['Every sense has a hole', 'Infrared light goes through glass. Sound disappears in thick soft cloth. Each sensor has something that it cannot find.', { what: 2, last: 2, cm: 16, held: 1 }],
    ['The holes are at different places', 'What light does not see, sound finds. What sound does not find, light sees. With OR your robot needs only one of them to say: stop!', { what: 3, last: 3, cm: 16, held: 1 }],
    ['Cars mix their senses', 'Modern cars have cameras, radar and sound sensors. Engineers choose them so that they never all fail at the same thing. That is called sensor fusion.', { what: 1, last: 1, cm: 16, held: 1 }],
  ],
  ask: [
    ['A robot has only an infrared sensor. What does it miss?', ['A glass door', 'A brick wall', 'A white door'], 0, 'The light goes straight through clear glass.'],
    ['Why OR and not AND?', ['One warning is enough to brake', 'OR is shorter', 'AND brakes too early'], 0, 'With AND the robot would crash into the glass: only one sensor sees it.'],
    ['Why ask cm > 0 as well?', ['No echo gives 0, and that is not a wall', '0 is a bad number', 'It makes the sound louder'], 0, '0 means: nothing came back.'],
  ],
  explore: ['Let the robot brake earlier, at 40 cm. Which sensor can do that?', 'Birds crash into windows too. What could help them?', 'What would a robot need for a black, soft and very thin thing?'],
  rounds: [{ sketch: `void setup() {
  pinMode(2, INPUT);
  pinMode(9, OUTPUT);
  pinMode(10, INPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(9, HIGH);
  delayMicroseconds(10);
  digitalWrite(9, LOW);
  int cm = pulseIn(10, HIGH) / 58;
  if (digitalRead(2) == HIGH || (cm > 0 && cm < 20)) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
  delay(50);
}
`, play: [{ go: 1, secs: 5 }, { what: 2, secs: 0.3 }, { go: 2, secs: 6 }, { what: 3, secs: 0.3 }, { go: 3, secs: 6 }, { what: 1, secs: 0.3 }, { go: 4, secs: 6 }] }],
})

const NIGHTS = [
  { name: 'A quiet night', door: 0, shake: 0, move: 0 },
  { name: 'A storm rattles the door', door: 0, shake: 1, move: 0 },
  { name: 'The storm blows the door open', door: 1, shake: 1, move: 0 },
  { name: 'The cat walks inside', door: 0, shake: 0, move: 1 },
  { name: 'A thief comes in by the door', door: 1, shake: 0, move: 1 },
  { name: 'A thief breaks the window', door: 0, shake: 1, move: 1 },
]
export const WIND = secret({
  id: 'secret-wind',
  title: '🕵️ Thief or only the wind?',
  parts: ['arduino', 'reed', 'tilt', 'pir', 'buzzer'],
  plans: [uno, module3('d', 'reed', 'D2'), module3('s', 'tilt', 'D3'), module3('p', 'pir', 'D7'), buzzerOn('D8')],
  lab: {
    part: { name: 'Shop at night', emoji: '🏪', help: '' }, cell: false, noPart: true, alive: 8, lit: (s) => s.what >= 4,
    problem: 'The alarm of a shop rings in every storm, and each time the cat walks by. The neighbours are angry, and the police do not come any more. Then one night a real thief comes.',
    guess: { question: 'what does a thief do that wind and cat never do together?', options: ['Move inside AND open or break something', 'Make noise', 'Come at night'], answer: 0, why: 'Wind opens and shakes, but nobody walks inside. The cat walks, but opens nothing. Only a thief does both.' },
    start: { ...CASES }, controls: [{ kind: 'pick', key: 'what', label: '🌙 What happens tonight?', options: NIGHTS.map((n) => n.name) }], step: caseStep, wire: () => GAP,
    room: (s) => { const n = NIGHTS[s.what]; return { doorOpen: !!n.door, tilted: !!n.shake, motion: !!n.move } },
    say: (s, v) => v.on ? (s.what >= 4 ? 'Caught! And this time everybody believes the alarm.' : 'False alarm. The neighbours wake up for nothing.') : s.what >= 4 ? 'The thief takes everything, and the alarm is silent!' : 'No thief. Quiet is right.',
    draw: (s, v) => { const n = NIGHTS[s.what]; const r = n.shake ? Math.sin(s.t * 40) * 2 : 0; return <><Place is="night" floor={204} /><rect x={90} y={54} width={270} height={150} fill="#78350f" stroke="#1e293b" strokeWidth={4} /><rect x={82} y={40} width={286} height={24} fill="#dc2626" stroke="#1e293b" strokeWidth={3} /><T x={225} y={57} size={14} color="#fff">SHOP</T>
      <g transform={`translate(${r} 0)`}><rect x={120} y={104} width={56} height={100} fill={n.door ? '#0f172a' : '#b45309'} stroke="#1e293b" strokeWidth={3} />{n.door > 0 && <path d="M120 104l-22 14v92l22-6z" fill="#b45309" stroke="#1e293b" strokeWidth={2} />}</g>
      <rect x={206} y={92} width={130} height={78} fill="#fef08a" opacity={0.25} stroke="#1e293b" strokeWidth={3} />{s.what === 5 && <E e="💥" x={324} y={104} size={32} />}{s.what === 3 && <E e="🐈" x={250 + Math.sin(s.t) * 24} y={150} size={32} />}{s.what >= 4 && <E e="🦹" x={264 + Math.sin(s.t) * 20} y={132} size={44} />}{(s.what === 1 || s.what === 2) && [30, 60].map((y, i) => <E key={y} e="💨" x={44 + ((s.t * 40 + i * 30) % 50)} y={100 + y} size={34} flip />)}
      {v.on && <E e="🚨" x={225} y={22} size={32} />}</> },
  },
  wire: ['Wire the door (2), shaking (3), motion (7) and the buzzer (8)', 'Door magnet OUT → 2. Tilt sensor OUT → 3: its small ball also rattles when a wall or window shakes. Motion OUT → 7. All three: VCC → 5V, GND → GND. Buzzer: + → 8, − → GND.', (s) => now(s.facts, 'powered:reed', 'powered:tilt', 'powered:pir', 'buzzerWired')],
  code: { label: 'Code: motion AND (door OR shaking)', hint: 'read the three pins into boxes: int door, int shake, int move. Then: if (move == HIGH && (door == HIGH || shake == HIGH)) switch pin 8 on. Else off.', words: ['digitalRead', 'if', 'digitalWrite'] },
  tests: [
    ['The storm blows the door open: quiet', 'In 🔬 Experiment: choose the storm that opens the door.', (s) => silent(s, 2)],
    ['The cat: quiet', 'In 🔬 Experiment: let the cat walk.', (s) => silent(s, 3)],
    ['A thief at the door: alarm!', 'In 🔬 Experiment: choose the thief at the door.', (s) => rings(s, 4)],
    ['A thief at the window: alarm!', 'In 🔬 Experiment: choose the thief at the window.', (s) => rings(s, 5)],
  ],
  learn: [
    ['Ask for a story, not for a signal', 'Wind opens the door. The cat moves. Only a thief opens something and then moves inside. Your alarm now understands a small story.', { what: 4, was: 4, ring: 1 }],
    ['Three sensors, eight stories', 'Each sensor says yes or no. 2 × 2 × 2 = 8 different nights are possible. Your one line of code says for each of them: ring or not.', { what: 2 }],
    ['Real alarm systems', 'Good alarms wait for two different sensors before they call the police. The police ask for this, because most alarms are false.', { what: 5, was: 5, ring: 1 }],
  ],
  ask: [
    ['The door is open and it shakes, but nobody moves inside. Alarm?', ['No, it is the wind', 'Yes, always', 'Only on Sunday'], 0, 'Motion is missing.'],
    ['How many different nights are possible with 3 yes-or-no sensors?', ['8', '3', '6'], 0, '2 × 2 × 2 = 8.'],
    ['You forget the brackets ( ) around the OR. What can happen?', ['It rings when only something shakes', 'Nothing', 'The sensors break'], 0, 'Then && is done first, and shaking alone is enough.'],
  ],
  explore: ['Let the alarm ring only when motion comes within 10 seconds after the door.', 'Make a table of all 8 nights and mark where it rings.', 'The thief switches off the electricity. What could the shop do?'],
  rounds: [{ sketch: `void setup() {
  pinMode(2, INPUT);
  pinMode(3, INPUT);
  pinMode(7, INPUT);
  pinMode(8, OUTPUT);
}

void loop() {
  int door = digitalRead(2);
  int shake = digitalRead(3);
  int move = digitalRead(7);
  if (move == HIGH && (door == HIGH || shake == HIGH)) {
    digitalWrite(8, HIGH);
  } else {
    digitalWrite(8, LOW);
  }
  delay(100);
}
`, play: [{ secs: 1 }, { what: 2, secs: 3 }, { what: 3, secs: 3 }, { what: 4, secs: 2 }, { what: 5, secs: 2 }] }],
})

// three height sensors of an aeroplane, in hundreds of metres
const LIES = ['All three are fine', 'A is frozen and says 0', 'C is broken and says 100'] as const
const hears = (s: LabState) => [s.lie === 1 ? 0 : s.high + 1, s.high, s.lie === 2 ? 100 : s.high - 1]
export const VOTE = secret({
  id: 'secret-vote',
  title: '🕵️ One sensor lies: let three sensors vote',
  parts: ['arduino', 'labmod3', 'display'],
  plans: [uno, { roles: { x: { type: 'labmod3' } }, nets: [['x.vcc', 'B.PWR'], ['x.gnd', 'B.GND'], ['x.out', 'B.A0'], ['x.out2', 'B.A1'], ['x.out3', 'B.A2']] }, i2c('screen', 'display')],
  lab: {
    part: { name: 'Three height sensors', emoji: '✈️', help: 'Three sensors, A, B and C, all measure the height of the same aeroplane. 1023 means 10,000 metres.' },
    cell: false, module: 3, legs: ['VCC', 'GND', 'A', 'B', 'C'],
    problem: 'An aeroplane flies in the night through ice clouds. One of its height sensors freezes and says: 0 metres! If the computer believes it, something terrible can happen.',
    guess: { question: 'two sensors say 6000 metres, one says 0. Who is right?', options: ['The two that agree', 'The one that says 0', 'The middle between all: 4000'], answer: 0, why: 'It is very unlikely that two sensors make the same mistake at the same time.' },
    start: { high: 60, lie: 0, was: 60, same: 0 },
    controls: [{ kind: 'slide', key: 'high', label: '✈️ Height of the aeroplane', min: 10, max: 90, step: 10, ends: ['1000 m', '9000 m'] }, { kind: 'pick', key: 'lie', label: 'The sensors', options: [...LIES] }],
    step: (s, dt) => { const k = s.high + s.lie * 1000; return k !== s.was ? { was: k, same: 0 } : { same: s.same + dt } },
    wire: (s) => ({ ...GAP, outs: hears(s).map((h) => h / 100) }),
    say: (s) => s.lie ? `${s.lie === 1 ? 'A' : 'C'} lies! The average of all three would be ${Math.round(hears(s).reduce((a, b) => a + b, 0) / 3) * 100} m. What does your screen say?` : 'All three say nearly the same.',
    draw: (s) => { const y = 190 - s.high * 1.5; return <><Place is="night" floor={212} /><path d="M0 212l50-44 46 44 60-62 70 62 40-30 60 30 30-20 44 20z" fill="#475569" /><E e="☁️" x={((60 - s.t * 20) % 460 + 460) % 460 - 30} y={100} size={54} fade={0.7} /><E e="☁️" x={((300 - s.t * 20) % 460 + 460) % 460 - 30} y={44} size={44} fade={0.7} /><E e="✈️" x={150} y={y} size={54} turn={45} />
      <Tag x={150} y={Math.max(16, y - 38)}>{`really ${s.high * 100} m`}</Tag>{hears(s).map((h, i) => { const bad = Math.abs(h - s.high) > 5; return <g key={i}><rect x={290} y={22 + i * 50} width={98} height={40} rx={8} fill={bad ? '#fecaca' : '#dcfce7'} stroke="#1e293b" strokeWidth={2} /><T x={339} y={47 + i * 50} size={14}>{`${'ABC'[i]}: ${h * 100} m`}</T></g> })}</> },
  },
  wire: ['Wire the three sensors (A0, A1, A2) and the screen (A4, A5)', 'Height sensors ✈️: VCC → 5V, GND → GND, A → A0, B → A1, C → A2. Screen: VCC → 5V, GND → GND, SDA → A4, SCL → A5.', (s) => now(s.facts, 'powered:labmod3', 'powered:display')],
  code: { label: 'Code: take the middle one of the three', hint: 'read a, b and c with analogRead. Add all three, take the biggest and the smallest away, and the middle one is left: long mid = a + b + c - max(a, max(b, c)) - min(a, min(b, c)); Show mid * 10000 / 1023 on the screen.', words: ['analogRead', 'max', 'min', 'LCD.print'] },
  tests: [
    ['All three are fine', 'In 🔬 Experiment: the screen shows the height of the aeroplane.', (s, v) => s.lie === 0 && s.same > 0.8 && near(v, s.high * 100, 60)],
    ['Sensor A freezes and says 0', 'In 🔬 Experiment: let A freeze. The screen must still be right.', (s, v) => s.lie === 1 && s.same > 0.8 && near(v, s.high * 100, 160)],
    ['C says 10,000: fly at another height', 'In 🔬 Experiment: let C break and change the height. Is your screen still right?', (s, v) => s.lie === 2 && s.high !== 60 && s.same > 0.8 && near(v, s.high * 100, 160)],
  ],
  learn: [
    ['The middle one wins', 'Put the three numbers in a row by size. A liar is always at one end. So the number in the middle is always good. It is called the median.', { lie: 1 }],
    ['Why not the average?', 'The average listens to the liar too. With 6000, 6000 and 0 it says 4000. The middle one says 6000. One liar cannot move it.', { lie: 2 }],
    ['Three computers', 'Big aeroplanes have three or more of the important sensors, and several computers that compare them. In space and in hospitals it is the same.', { lie: 0 }],
  ],
  ask: [
    ['The sensors say 31, 29 and 95 degrees. Which number do you take?', ['31', '95', '52'], 0, '29, 31, 95: the middle one is 31.'],
    ['You have only two sensors, and they disagree. What do you know?', ['One is wrong, but not which one', 'The bigger one is right', 'Both are right'], 0, 'That is why three are needed.'],
    ['Two of the three sensors break in the same way. What happens?', ['The vote is wrong', 'Nothing, it is always right', 'The third one repairs them'], 0, 'So engineers use sensors of different makers.'],
  ],
  explore: ['Let an LED warn when one sensor is far away from the middle.', 'Change your code to the average. How wrong is it when A says 0?', 'Three friends guess how many seconds 1 minute is. Is the middle guess good?'],
  rounds: [{ sketch: `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();
}

void loop() {
  int a = analogRead(A0);
  int b = analogRead(A1);
  int c = analogRead(A2);
  long mid = a + b + c - max(a, max(b, c)) - min(a, min(b, c));
  lcd.clear();
  lcd.print(mid * 10000 / 1023);
  lcd.print(" m");
  delay(300);
}
`, play: [{ secs: 2 }, { lie: 1, secs: 2 }, { lie: 2, high: 30, secs: 2 }] }],
})

// ---------- Chapter 7 ----------
const WAYS = [[0, 1], [1, 0], [0, -1], [-1, 0]]
export const LOST = secret({
  id: 'secret-lost',
  title: '🕵️ The robot that finds home without GPS',
  parts: ['arduino', 'wheel', 'compass', 'display'],
  plans: [uno, module3('w', 'wheel', 'D2'), i2c('c', 'compass'), i2c('screen', 'display')],
  lab: {
    part: { name: 'Mine robot', emoji: '🤖', help: '' }, cell: false, noPart: true,
    problem: 'A robot searches for people in a dark mine, deep under the ground. No GPS signal comes down here, and no radio. After its search it must find the way back out.',
    guess: { question: 'how can the robot know where it is?', options: ['Count its steps and remember the direction', 'Ask the satellites', 'Look for the sun'], answer: 0, why: 'You can do it with closed eyes: 4 steps forward, turn right, 3 steps. You still know where the door is.' },
    start: { way: 0, turn: 0, was: 0, drive: 0, turns: 0, whole: 0, x: 0, y: 0, far: 0, still: 0 },
    controls: [{ kind: 'toggle', key: 'drive', label: '▶ Drive', on: '⏸ It drives. Stop it' }, { kind: 'tap', key: 'turn', label: '↪️ Turn right', when: (s) => !s.drive }],
    fresh: () => ({ way: 0, drive: 0, turns: 0, whole: 0, x: 0, y: 0, far: 0, still: 0 }),
    step: (s, dt) => {
      if (s.turn !== s.was) return { was: s.turn, way: (s.way + 1) % 4 }
      // (it always rolls to the end of a turn of its wheel, so the place is a whole number)
      const rolling = s.drive || s.turns > s.whole
      const turns = rolling ? Math.min(s.turns + 1.5 * dt, s.whole + 1) : s.turns
      const step = turns >= s.whole + 1 ? 1 : 0
      const x = s.x + step * WAYS[s.way][0]
      const y = s.y + step * WAYS[s.way][1]
      return { turns, whole: s.whole + step, x, y, far: s.far || (Math.abs(x) >= 2 && Math.abs(y) >= 2) ? 1 : 0, still: rolling ? 0 : s.still + dt }
    },
    wire: () => GAP,
    room: (s) => ({ heading: s.way * 90, clock: s.turns, spin: s.drive ? 1 : 0 }),
    say: (s) => s.far && !s.x && !s.y && !s.drive ? 'The robot stands at the exit again!' : `Really it is ${Math.abs(s.y)} ${s.y < 0 ? 'south' : 'north'} and ${Math.abs(s.x)} ${s.x < 0 ? 'west' : 'east'} of the exit. Does your screen know it too?`,
    draw: (s) => { const k = s.turns - s.whole; const X = (x: number) => 200 + x * 26; const Y = (y: number) => 130 - y * 26; const px = X(s.x + k * WAYS[s.way][0]); const py = Y(s.y + k * WAYS[s.way][1]); return <><Place is="dark" floor={240} />{Array.from({ length: 15 }, (_, i) => <g key={i}><Line path={[[18 + i * 26, 0], [18 + i * 26, 240]]} color="#334155" w={1} /><Line path={[[0, i * 26], [400, i * 26]]} color="#334155" w={1} /></g>)}
      <E e="🚪" x={X(0)} y={Y(0)} size={28} /><circle cx={px} cy={py} r={34} fill="#fde047" opacity={0.18} /><E e="🤖" x={px} y={py} size={30} /><path d="M0 -24l7 10h-14z" fill="#fde047" transform={`translate(${px} ${py}) rotate(${s.way * 90})`} /><T x={376} y={26} size={13} color="#fff">N ↑</T><Tag x={56} y={24}>{`really: ${s.y}, ${s.x}`}</Tag></> },
    model: 'A real wheel slips a little, so the mistake grows with every metre. Real robots correct themselves with cameras.',
  },
  wire: ['Wire the wheel (2), the compass and the screen (both A4, A5)', 'Wheel sensor: OUT → pin 2. Compass AND screen: SDA → A4, SCL → A5. Both may share these two pins. Everything: VCC → 5V, GND → GND.', (s) => now(s.facts, 'powered:wheel', 'powered:compass', 'powered:display')],
  code: { label: 'Code: count north and east', hint: 'two boxes: int north = 0; int east = 0; With each new wheel pulse ask the compass: below 45 or over 315 → north + 1. Below 135 → east + 1. Below 225 → north - 1. Else east - 1. Show both on the screen.', words: ['digitalRead', 'Compass.getAzimuth', 'if', 'LCD.print'] },
  tests: [
    ['Drive 2 or more to the north', 'Press ▶ Start. In 🔬 Experiment: drive, then stop. The screen shows the right place.', (s, v) => s.y >= 2 && s.x === 0 && s.still > 0.8 && place(v, s)],
    ['Turn right and drive 2 or more to the east', 'In 🔬 Experiment: stop, turn right, and drive on.', (s, v) => !!s.far && s.still > 0.8 && place(v, s)],
    ['Bring the robot home, only with your screen', 'In 🔬 Experiment: drive back until the robot stands at the exit and your screen shows 0 and 0.', (s, v) => !!s.far && s.x === 0 && s.y === 0 && s.still > 0.8 && place(v, s)],
  ],
  learn: [
    ['Steps and direction', 'The wheel says how far. The compass says which way. Your code adds them up. So the robot always knows its place, without any help from outside.', { y: 3, x: 2, way: 1 }],
    ['Small mistakes grow', 'If each step is a tiny bit wrong, 1000 steps are very wrong. So ships and robots use every chance to check their place again.', { y: -2, x: 4, way: 2 }],
    ['Ants do it too', 'A desert ant runs in wild curves to find food. Then it runs home in a straight line! It counts its steps and looks at the sun. Sailors call this dead reckoning.', { y: 2, x: -3, way: 3 }],
  ],
  ask: [
    ['5 north, 3 east, 5 south. Where is the robot?', ['3 east of the start', 'At the start', '13 away'], 0, '5 north and 5 south cancel each other.'],
    ['Why does a phone use this in a tunnel?', ['GPS does not work there', 'To save money', 'Tunnels are magnetic'], 0, 'It counts on until the sky is back.'],
    ['The wheel slips on mud. What happens to the place?', ['It is wrong from then on', 'It repairs itself', 'The robot stops'], 0, 'The wheel turned, but the robot did not move.'],
  ],
  explore: ['Show how far it is to the exit (only whole steps).', 'Walk with closed eyes: 5 steps, right, 5, right, 5, right, 5. Where are you?', 'Put a magnet near the compass. What happens to the way home?'],
  rounds: [{ sketch: `#include <LiquidCrystal_I2C.h>
#include <QMC5883LCompass.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);
QMC5883LCompass compass;
int north = 0;
int east = 0;
int before = 0;

void setup() {
  lcd.init();
  lcd.backlight();
  compass.init();
  pinMode(2, INPUT);
}

void loop() {
  int now = digitalRead(2);
  if (now == HIGH && before == LOW) {
    compass.read();
    int way = compass.getAzimuth();
    if (way < 45 || way > 315) {
      north = north + 1;
    } else if (way < 135) {
      east = east + 1;
    } else if (way < 225) {
      north = north - 1;
    } else {
      east = east - 1;
    }
  }
  before = now;
  lcd.setCursor(0, 0);
  lcd.print(north);
  lcd.print(" north   ");
  lcd.setCursor(0, 1);
  lcd.print(east);
  lcd.print(" east   ");
  delay(20);
}
`, play: [{ secs: 0.5 }, { drive: 1, secs: 1.6 }, { drive: 0, secs: 2 }, { turn: 1, secs: 0.3 }, { drive: 1, secs: 1.6 }, { drive: 0, secs: 2 }, { turn: 2, secs: 0.3 }, { drive: 1, secs: 1.6 }, { drive: 0, secs: 2 }, { turn: 3, secs: 0.3 }, { drive: 1, secs: 1.6 }, { drive: 0, secs: 2 }] }],
})
function place(v: Parameters<typeof screen>[0], s: LabState) {
  const n = screen(v)
  return n.includes(s.y) && n.includes(s.x)
}

const ROADS = [
  { name: 'Clear day, empty road', fog: 0, eye: 0.1, cm: 400, cow: 0 },
  { name: 'Clear day, a cow far away', fog: 0, eye: 0.7, cm: 400, cow: 300 },
  { name: 'Fog, empty road', fog: 1, eye: 0.9, cm: 400, cow: 0 },
  { name: 'Fog, a cow right in front', fog: 1, eye: 0.9, cm: 90, cow: 190 },
]
export const FOG = secret({
  id: 'secret-fog',
  title: '🕵️ Fog: light is blind, but sound still works',
  parts: ['arduino', 'labmod', 'distance', 'led', 'resistor', 'buzzer'],
  plans: [uno, module3('x', 'labmod', 'A0'), sonar, ledOn('D13'), buzzerOn('D8')],
  lab: {
    part: { name: 'Light eye', emoji: '🔦', help: 'It sends light forward and measures how much comes back. It reaches 50 metres. But fog throws the light back too!' },
    cell: false, module: 1,
    problem: 'A bus without a driver rolls through a village. Its light eye sees 50 metres far. In the morning fog it always says: something is there! So the bus stands still until noon.',
    guess: { question: 'why does the light eye fail in fog?', options: ['The tiny water drops throw the light back', 'Fog is cold', 'The light gets tired'], answer: 0, why: 'You know it from a torch in fog: you see a white wall. The longer waves of sound pass the tiny drops much more easily.' },
    lit: (s) => s.what > 0,
    start: { ...CASES }, controls: [{ kind: 'pick', key: 'what', label: '🛣️ What is on the road?', options: ROADS.map((r) => r.name) }],
    step: (s, dt) => (s.what !== s.was ? { was: s.what, same: 0 } : { same: s.same + dt }),
    wire: (s) => ({ ...GAP, outs: [ROADS[s.what].eye] }), room: (s) => ({ distance: ROADS[s.what].cm }),
    say: (s) => ['Nothing is there. Full speed: both signals are off.', 'Something is far away. Drive slowly: the LED is on.', 'The light eye is blind. Drive slowly, but do not stop: the road is free!', 'Stop! The sound finds the cow in the fog.'][s.what],
    draw: (s, v) => { const r = ROADS[s.what]; return <><Place is="day" floor={176} /><rect y={176} width={400} height={64} fill="#64748b" /><Line path={[[0, 210], [400, 210]]} color="#fff" w={3} dash="18 14" /><E e="🚌" x={70} y={168} size={62} flip />{r.cow > 0 && <E e="🐄" x={r.cow + 60} y={166} size={r.fog ? 52 : 40} />}
      {r.fog > 0 && <rect width={400} height={240} fill="#f1f5f9" opacity={0.72} />}{[0, 1, 2].map((i) => <circle key={i} cx={104} cy={170} r={((s.t * 40 + i * 30) % 90)} fill="none" stroke="#7c3aed" strokeWidth={2} opacity={0.5} />)}<Line path={[[104, 156], [r.fog ? 140 : r.cow ? 340 : 400, 156]]} color="#facc15" w={4} />
      <Bar x={20} y={30} value={r.eye} label="light comes back" color="#facc15" w={104} /><Tag x={220} y={26}>{r.cm < 400 ? `sound: ${r.cm} cm` : 'sound: nothing near'}</Tag><Lamp x={330} y={28} on={now2(v, 'led', s)} color="#fbbf24" r={9} /><T x={330} y={58} size={11}>slow</T></> },
    model: 'The sound sensor reaches only 4 metres. So the bus must be slow in fog. Real cars also use radar, which goes through fog.',
  },
  wire: ['Wire the light eye (A0), distance (9, 10), LED (13) and buzzer (8)', 'Light eye OUT → A0. Distance: TRIG → 9, ECHO → 10. Both: VCC → 5V, GND → GND. LED = SLOW: pin 13 → resistor → LED → GND. Buzzer = STOP: + → pin 8, − → GND.', (s) => now(s.facts, 'powered:labmod', 'powered:distance', 'ledWired', 'buzzerWired')],
  code: { label: 'Code: light decides SLOW, sound decides STOP', hint: 'if analogRead(A0) > 500, switch pin 13 on (slow), else off. Measure cm with the distance sensor. If cm > 0 && cm < 200, switch pin 8 on (stop), else off.', words: ['analogRead', 'pulseIn', 'if', 'digitalWrite'] },
  tests: [
    ['Clear and empty: full speed', 'In 🔬 Experiment: the clear day. LED off, buzzer off.', (s, v) => s.what === 0 && s.same > 1 && !now(v.facts, 'lit') && !now(v.facts, 'sound')],
    ['Fog and empty: slow, but no stop', 'In 🔬 Experiment: choose fog and an empty road. LED on, buzzer off.', (s, v) => s.what === 2 && s.same > 1 && now(v.facts, 'lit') && !now(v.facts, 'sound')],
    ['Fog and a cow: stop!', 'In 🔬 Experiment: choose the cow in the fog.', (s, v) => s.what === 3 && s.same > 0.5 && now(v.facts, 'lit', 'sound')],
  ],
  learn: [
    ['The white wall', 'Fog is made of tiny drops of water. Light bounces back from them. So the light eye says: something is there. It cannot know if it is a cow or only fog.', { what: 2, was: 2 }],
    ['Two sensors, two jobs', 'Light looks far, so it decides if the bus must be careful. Sound looks near, but also through fog. So sound decides when to stop.', { what: 3, was: 3 }],
    ['When you walk in fog', 'Drivers see you very late. Wear bright clothes, walk on the side where the cars come towards you, and use a light.', { what: 1, was: 1 }],
  ],
  ask: [
    ['The light eye says 900, the sound finds nothing. What should the bus do?', ['Drive slowly', 'Stop until noon', 'Drive at full speed'], 0, 'It can be fog. Slow is safe, because sound looks at the last metres.'],
    ['Why must the bus be slow in fog?', ['Sound reaches only 4 metres', 'The engine gets wet', 'Cows like it'], 0, 'It must be able to stop in the distance that it can check.'],
    ['Which animal finds its way in the dark with sound?', ['The bat', 'The cow', 'The hen'], 0, 'It calls and listens to the echo.'],
  ],
  explore: ['Let the LED blink in fog, so that others see the bus.', 'Heavy rain disturbs both sensors. What should the bus do then?', 'Shine a torch into steam in the bathroom. What do you see?'],
  rounds: [{ sketch: `void setup() {
  pinMode(9, OUTPUT);
  pinMode(10, INPUT);
  pinMode(13, OUTPUT);
  pinMode(8, OUTPUT);
}

void loop() {
  if (analogRead(A0) > 500) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
  digitalWrite(9, HIGH);
  delayMicroseconds(10);
  digitalWrite(9, LOW);
  int cm = pulseIn(10, HIGH) / 58;
  if (cm > 0 && cm < 200) {
    digitalWrite(8, HIGH);
  } else {
    digitalWrite(8, LOW);
  }
  delay(100);
}
`, play: [{ secs: 2 }, { what: 2, secs: 2 }, { what: 3, secs: 2 }] }],
})
// (in the scene: the bus is slow when any signal is on and the light eye sees something)
function now2(v: { on: boolean }, _: string, s: LabState) {
  return v.on && ROADS[s.what].eye > 0.5
}

const PUMPS = ['Healthy pump', 'Somebody hammers beside it', 'Sick pump'] as const
const loud = (s: LabState, t = s.t) => t >= 0 && ((s.what === 2 && t % 1 < 0.2) || (s.what === 1 && t % 5 < 0.2)) ? 0.75 : 0.22 + 0.04 * Math.sin(t * 23)
export const PUMP = secret({
  id: 'secret-pump',
  title: '🕵️ Hear that a machine is ill',
  parts: ['arduino', 'labmod', 'buzzer'],
  plans: [uno, module3('x', 'labmod', 'A0'), buzzerOn('D8')],
  lab: {
    part: { name: 'Machine microphone', emoji: '🎙️', help: 'It sits on the pump and says how loud it is right now. OUT gives a bigger number for a louder sound.' },
    cell: false, module: 1, alive: 12, lit: (s) => s.what === 2,
    problem: 'A water pump hums day and night. Inside is a small steel ball. When it gets a crack, the pump clicks once in every turn: tock … tock … tock. Weeks later it breaks, and a whole village has no water.',
    guess: { question: 'how do you tell a sick pump from a hammer next door?', options: ['The sick pump clicks again and again, in time', 'The hammer is louder', 'You cannot'], answer: 0, why: 'A hammer makes a bang now and then. A crack meets the sensor in every single turn, like a clock.' },
    start: { ...CASES }, controls: [{ kind: 'pick', key: 'what', label: '🔊 What do you listen to?', options: [...PUMPS] }], step: caseStep,
    wire: (s) => ({ ...GAP, outs: [loud(s)] }),
    say: (s, v) => v.on ? (s.what === 2 ? 'The alarm warns weeks before the pump breaks.' : 'The alarm rings for a healthy pump. Wait some seconds: your code may still count the old clicks.') : s.what === 2 ? 'Tock … tock … tock. Count the clicks in 5 seconds.' : s.what ? 'One bang now and then. The pump is fine.' : 'It hums evenly. All is well.',
    draw: (s, v) => { const click = loud(s) > 0.5; const line = Array.from({ length: 121 }, (_, i) => `${20 + i * 3},${216 - loud(s, s.t - (120 - i) * 0.05) * 70}`).join(' '); return <><Place is="lab" floor={136} /><rect x={110} y={56} width={130} height={80} rx={14} fill="#3b82f6" stroke="#1e293b" strokeWidth={4} /><circle cx={175} cy={96} r={30} fill="#1e3a8a" stroke="#1e293b" strokeWidth={3} /><path d="M175 72V120M151 96H199" stroke="#bfdbfe" strokeWidth={5} transform={`rotate(${v.running ? s.t * 360 : 0} 175 96)`} />
      <Line path={[[240, 84], [320, 84], [320, 136]]} color="#38bdf8" w={14} /><Flow path={[[240, 84], [320, 84], [320, 136]]} t={s.t} n={6} speed={0.5} color="#bae6fd" /><E e="🎙️" x={134} y={44} size={28} />{s.what === 1 && <E e="🔨" x={54} y={96} size={48} turn={click ? 30 : -20} />}{click && <T x={s.what === 1 ? 62 : 250} y={40} size={20} color="#dc2626">{s.what === 1 ? 'BANG' : 'tock!'}</T>}
      <rect x={14} y={148} width={372} height={82} rx={8} fill="#0f172a" /><polyline points={line} fill="none" stroke="#4ade80" strokeWidth={2.5} />{v.on && <E e="🔔" x={364} y={34} size={34} turn={Math.sin(s.t * 30) * 16} />}</> },
    model: 'Real pumps turn 25 times or more in a second, so the clicks sound like a whirr. Computers hear it, and so do good mechanics.',
  },
  wire: ['Wire the machine microphone (A0) and the buzzer (8)', 'Machine microphone 🎙️: VCC → 5V, GND → GND, OUT → A0. Buzzer: + → pin 8, − → GND.', (s) => now(s.facts, 'powered:labmod', 'buzzerWired')],
  code: { label: 'Code: count the clicks in 5 seconds', hint: 'int clicks = 0; Look 100 times with a for loop and delay(50). Add 1 when it becomes loud: v > 500 && before <= 500. Then: if clicks >= 4, switch pin 8 on. Else off.', words: ['for', 'analogRead', 'if', 'digitalWrite'] },
  tests: [
    ['The healthy pump: quiet', 'Press ▶ Start. In 🔬 Experiment: listen to the healthy pump for 6 seconds.', (s) => silent(s, 0, 6)],
    ['A hammer next door: still quiet', 'In 🔬 Experiment: somebody hammers. Wait 11 seconds. One bang is no illness.', (s) => silent(s, 1, 11)],
    ['The sick pump: alarm!', 'In 🔬 Experiment: choose the sick pump. Your code needs up to 10 seconds to be sure.', (s) => rings(s, 2)],
  ],
  learn: [
    ['Look for the rhythm', 'Your alarm does not ring because it is loud. It rings because the click comes again and again. The rhythm is the sign of the illness.', { what: 2, was: 2, ring: 1 }],
    ['Count the change', 'The click is loud for a moment, and your code looks several times in this moment. So it counts only when quiet becomes loud. You know this trick from the wheel.', { what: 1, was: 1 }],
    ['Doctors for machines', 'Railway workers tapped the wheels of trains with a hammer and listened. Today microphones listen to wind turbines, lifts and power stations all day.', { what: 0 }],
  ],
  ask: [
    ['You hear 5 clicks in 5 seconds, each after one second. What is it?', ['Something turns and has a crack', 'Somebody hammers', 'Rain'], 0, 'Only a turning part clicks so evenly.'],
    ['Why does one loud bang not ring your alarm?', ['It needs 4 clicks', 'Bangs are not loud', 'The sensor sleeps'], 0, 'One bang is only one point.'],
    ['Why is an early warning worth money?', ['You can repair it before everything stops', 'The pump gets faster', 'The water gets cleaner'], 0, 'A new ball is cheap. A broken pump is not.'],
  ],
  explore: ['Print the clicks. How many do you get with the hammer?', 'Listen to a fan, a mixer and a fridge at home. Is there a rhythm?', 'How many turns in a minute does the sick pump make? Use your number.'],
  rounds: [{ sketch: `void setup() {
  pinMode(8, OUTPUT);
}

void loop() {
  int clicks = 0;
  int before = 0;
  for (int i = 0; i < 100; i++) {
    int v = analogRead(A0);
    if (v > 500 && before <= 500) {
      clicks = clicks + 1;
    }
    before = v;
    delay(50);
  }
  if (clicks >= 4) {
    digitalWrite(8, HIGH);
  } else {
    digitalWrite(8, LOW);
  }
}
`, play: [{ secs: 7 }, { what: 1, secs: 13 }, { what: 2, secs: 11 }] }],
})

const DRIVERS = [
  { name: 'Awake, eyes on the road', bpm: 80, nod: 0 },
  { name: 'Looks down for a moment', bpm: 80, nod: 1 },
  { name: 'Awake and very calm', bpm: 54, nod: 0 },
  { name: 'Falls asleep', bpm: 54, nod: 1 },
]
export const SLEEPY = secret({
  id: 'secret-sleepy',
  title: '🕵️ The driver falls asleep',
  parts: ['arduino', 'pulse', 'tilt', 'buzzer'],
  plans: [uno, module3('p', 'pulse', 'A0'), module3('t', 'tilt', 'D2'), buzzerOn('D8')],
  lab: {
    part: { name: 'Night bus', emoji: '🚌', help: '' }, cell: false, noPart: true, alive: 8, lit: (s) => s.what === 3,
    problem: 'A bus with 40 people drives through the night. It is 3 o’clock. The driver gets tired. If he sleeps for only 3 seconds, the bus rolls 70 metres without a driver.',
    guess: { question: 'which two signs together say: he is asleep?', options: ['The head hangs and the heart is slow', 'The head hangs and it is dark', 'The heart is slow and it rains'], answer: 0, why: 'A head can go down for a second to look at something. A heart can be slow in a calm person. Both together mean sleep.' },
    start: { ...CASES }, controls: [{ kind: 'pick', key: 'what', label: '👨‍✈️ How is the driver?', options: DRIVERS.map((d) => d.name) }], step: caseStep, wire: () => GAP,
    room: (s) => ({ heart: DRIVERS[s.what].bpm, tilted: !!DRIVERS[s.what].nod, clock: s.t }),
    say: (s, v) => v.on ? (s.what === 3 ? 'He wakes up! Now he must stop and sleep. Coffee is not enough.' : 'The alarm rings, but he is awake. He will soon throw this cap away.') : s.what === 3 ? 'He sleeps, and the bus rolls on!' : 'He is awake. Quiet is right.',
    draw: (s, v) => { const d = DRIVERS[s.what]; const a = d.nod && !v.on ? 34 : 0; return <><Place is="night" floor={240} /><path d="M0 0H400V110H0Z" fill="#1e1b4b" /><path d="M170 110L196 46H204L230 110Z" fill="#475569" /><rect y={110} width={400} height={130} fill="#334155" /><E e="🌙" x={340} y={32} size={32} />
      <g transform={`rotate(${a} 120 176)`}><E e={d.nod && s.what === 3 && !v.on ? '😴' : v.on ? '😳' : '🙂'} x={120} y={108} size={74} /><path d="M82 84q38-42 76 0z" fill="#1d4ed8" stroke="#1e293b" strokeWidth={3} /></g><path d="M80 240q0-76 40-76t40 76z" fill="#1d4ed8" stroke="#1e293b" strokeWidth={3} /><circle cx={232} cy={196} r={38} fill="none" stroke="#111827" strokeWidth={10} /><Line path={[[150, 194], [200, 190]]} color="#d9a06b" w={14} />
      <E e="❤️" x={322} y={150} size={28 + heartWave(d.bpm, s.t) * 18} /><Tag x={322} y={190}>{`${d.bpm} beats/min`}</Tag>{v.on && <E e="🔔" x={322} y={84} size={38} turn={Math.sin(s.t * 30) * 16} />}</> },
    model: 'Real systems also look at the eyes with a camera. Everybody’s heart is different, so they first learn the driver’s own normal number.',
  },
  wire: ['Wire the heartbeat sensor (A0), the tilt sensor (2) and the buzzer (8)', 'Heartbeat ❤️: AO → A0, on the steering wheel. Tilt: OUT → pin 2, on the cap. Both: VCC → 5V, GND → GND. Buzzer: + → pin 8, − → GND.', (s) => now(s.facts, 'powered:pulse', 'powered:tilt', 'buzzerWired')],
  code: { label: 'Code: measure the heart, then ask both', hint: 'a beat begins when the number jumps over 650. bpm = 60000 / (millis() - last); then last = millis(); Alarm: if (digitalRead(2) == HIGH && bpm < 62) switch pin 8 on. Else off. Start with int bpm = 80;', words: ['analogRead', 'millis', 'digitalRead', 'if', 'digitalWrite'] },
  tests: [
    ['He looks down for a moment: quiet', 'In 🔬 Experiment: the head hangs, but the heart is normal. Wait 4 seconds.', (s) => silent(s, 1, 4)],
    ['Awake and very calm: quiet', 'In 🔬 Experiment: the heart is slow, but the head is up. Wait 4 seconds.', (s) => silent(s, 2, 4)],
    ['He falls asleep: alarm!', 'In 🔬 Experiment: choose “Falls asleep”.', (s) => rings(s, 3)],
  ],
  learn: [
    ['From beats to a number', 'Your code measures the time from one beat to the next. 1000 milliseconds means 60 beats in a minute. So you divide 60,000 by the time.', { what: 2, was: 2 }],
    ['Body signs together', 'One sign alone is weak. Two different signs at the same time are strong. Doctors think the same way.', { what: 3, was: 3, ring: 1 }],
    ['If a driver is tired', 'Say it! Nothing helps except stopping and sleeping for 20 minutes. Loud music and fresh air only hide it.', { what: 3, was: 3 }],
  ],
  ask: [
    ['The time between two beats is 750 milliseconds. How many beats a minute?', ['80', '750', '45'], 0, '60,000 ÷ 750 = 80.'],
    ['Why start with bpm = 80 and not 0?', ['0 is below 62 and would ring at once', '0 is not allowed', '80 is faster'], 0, 'Before the first beat the code knows nothing. So begin with a normal number.'],
    ['What is the best help against sleep while driving?', ['Stop and sleep a little', 'Open the window', 'Drive faster'], 0, 'Only sleep helps against tiredness.'],
  ],
  explore: ['Ring only when the head hangs for more than 2 seconds.', 'Show the beats on a screen.', 'A passenger can help too. What signs of a tired driver can you see?'],
  rounds: [{ sketch: `int bpm = 80;
int before = 0;
long last = 0;

void setup() {
  pinMode(2, INPUT);
  pinMode(8, OUTPUT);
}

void loop() {
  int v = analogRead(A0);
  if (v > 650 && before <= 650) {
    bpm = 60000 / (millis() - last);
    last = millis();
  }
  before = v;
  if (digitalRead(2) == HIGH && bpm < 62) {
    digitalWrite(8, HIGH);
  } else {
    digitalWrite(8, LOW);
  }
  delay(10);
}
`, play: [{ secs: 4 }, { what: 1, secs: 6 }, { what: 2, secs: 6 }, { what: 3, secs: 4 }] }],
})

// ---------- Chapter 8 ----------
// one look at the plant with Wi-Fi: 10 seconds × 80 mA = 0.22 mAh. Asleep: 0.01 mA. The battery: 1000 mAh
const days = (s: LabState) => (s.wakes < 2 ? 0.5 : 1000 / ((1440 / (s.slept / s.wakes)) * 0.22 + 0.24))
export const YEAR = secret({
  id: 'secret-year',
  title: '🕵️ One year on a small battery',
  parts: ['esp32', 'soil'],
  plans: [esp, module3('soil', 'soil', 'D34')],
  lab: {
    part: { name: 'Mango tree', emoji: '🥭', help: '' }, cell: false, noPart: true,
    problem: 'A young mango tree stands far out in a field. A sensor shall call your phone when it is thirsty. But there is no electricity, only a small battery. Your ESP32 empties it in half a day!',
    guess: { question: 'how can the same battery last for a whole year?', options: ['Let the board sleep most of the time', 'Use a shorter cable', 'Switch the Wi-Fi to loud'], answer: 0, why: 'A tree does not get dry in a minute. So the board needs to look only a few times a day. In between it sleeps and uses nearly nothing.' },
    start: { water: 1, give: 0, was: 0, wakes: 0, slept: 0, dry: 0, hours: 0 },
    controls: [{ kind: 'tap', key: 'give', label: '💧 Water the tree' }],
    fresh: () => ({ water: 1, wakes: 0, slept: 0, dry: 0, hours: 0 }),
    step: (s, dt, p) => { const fill = s.give !== s.was; const water = fill ? 1 : Math.max(0, s.water - dt * 0.07); return { was: s.give, water, wakes: p.wakes ?? 0, slept: p.slept ?? 0, dry: water < 0.3 ? s.dry + dt : 0, hours: s.hours + dt } },
    wire: () => GAP, room: (s) => ({ moisture: s.water }),
    say: (s, v) => !v.running ? 'Here 1 second is 1 hour. Press ▶ Start.' : s.dry > 7 ? 'The tree has been dry for more than 7 hours, and nobody came. Look more often!' : s.wakes < 2 ? 'The board is awake all the time. The battery lasts only half a day.' : days(s) < 365 ? `The board looks every ${Math.round(s.slept / s.wakes)} minutes. The battery lasts ${Math.round(days(s))} days. Not a year yet!` : `The battery lasts ${Math.round(days(s))} days. ${s.water < 0.3 ? 'The tree is thirsty now!' : 'And the tree is fine.'}`,
    draw: (s, v) => { const d = days(s); const sun = (s.hours % 24) / 24; return <><Place is={sun < 0.5 ? 'day' : 'night'} floor={180} /><E e={sun < 0.5 ? '☀️' : '🌙'} x={30 + ((sun * 2) % 1) * 340} y={34} size={32} /><rect y={180} width={400} height={60} fill={s.water < 0.3 ? '#d6a46a' : '#7c4a1e'} /><E e={s.dry > 7 ? '🍂' : '🌳'} x={120} y={130} size={100} fade={0.5 + s.water / 2} />{s.water < 0.3 && <E e="🥵" x={170} y={80} size={28} />}
      <rect x={232} y={150} width={50} height={36} rx={5} fill="#0f766e" stroke="#1e293b" strokeWidth={3} /><E e={v.running && s.wakes < 2 ? '👀' : '😴'} x={257} y={168} size={24} /><Bar x={232} y={82} w={140} value={Math.min(1, d / 365)} label={`battery: ${d < 1 ? 'half a day' : `${Math.round(d)} days`}`} color={d >= 365 ? '#22c55e' : '#ef4444'} /><Bar x={232} y={120} w={140} value={s.water} label="water in the soil" color="#38bdf8" /><Tag x={330} y={214}>{`hour ${Math.floor(s.hours)}`}</Tag></> },
    model: 'sleepMinutes() is a Circuit Kids helper. Real code calls it deep sleep: the ESP32 then begins again at setup(). Many boards have a small lamp that eats more than the sleeping chip.',
  },
  wire: ['Wire the soil sensor to the ESP32 (OUT → D34)', 'Soil sensor: VCC → 3V3, GND → GND, OUT → D34.', (s) => now(s.facts, 'powered:soil')],
  code: { label: 'Code: look, call if dry, sleep for hours', hint: 'if analogRead(34) < 1300, send phone.notify("Water the tree!"); Then sleepMinutes(...). How long? The battery must last 365 days, and the tree must not be dry for more than 7 hours.', words: ['analogRead', 'if', 'Phone.notify', 'sleepMinutes'] },
  tests: [
    ['The battery lasts a whole year', 'Press ▶ Start. In 🔬 Experiment: wait until the board has slept 3 times. Is the battery bar green?', (s) => s.wakes >= 3 && days(s) >= 365],
    ['The thirsty tree calls you in time', 'Wait until the soil is dry (about 10 seconds). The message must come before 7 hours are over.', (s, v) => s.dry > 0 && s.dry <= 7 && days(s) >= 365 && noted(v, 'water')],
    ['Water the tree', 'In 🔬 Experiment: water the tree, as your phone told you.', (s) => s.give > 0 && s.water > 0.7 && days(s) >= 365],
  ],
  learn: [
    ['Sleeping is the trick', 'Awake with Wi-Fi the ESP32 needs 8000 times more electricity than asleep. So not the work empties the battery, but the waiting.', { wakes: 5, slept: 900 }],
    ['Not too often, not too rarely', 'Every 30 minutes: the battery dies after 3 months. Once a day: the tree may be dry for hours. Engineers look for the good middle. You found it!', { wakes: 5, slept: 900, water: 0.2, dry: 1 }],
    ['Sleepers all around you', 'The sensor in a car tyre sleeps, wakes, sends a number and sleeps again. So its tiny battery lasts ten years. Forest-fire sensors do it too.', { wakes: 5, slept: 1200 }],
  ],
  ask: [
    ['What empties the battery fastest?', ['Staying awake with Wi-Fi on', 'Sleeping for 3 hours', 'Reading the soil once'], 0, 'Wi-Fi needs much electricity.'],
    ['The board looks twice as often. What does the battery do?', ['It lasts about half as long', 'It lasts twice as long', 'Nothing changes'], 0, 'Each look costs about the same.'],
    ['Which sensor must look very often?', ['A fire alarm', 'A rain counter for a month', 'A soil sensor'], 0, 'A fire gets dangerous within minutes.'],
  ],
  explore: ['Sleep longer at the beginning and shorter when the soil is nearly dry.', 'Try sleepMinutes(30) and sleepMinutes(720). What goes wrong each time?', 'Add a small solar panel in your mind. How often could the board look then?'],
  rounds: [{ sketch: `#include <WiFi.h>
#include "KidsPhone.h"
KidsPhone phone;

void setup() {
  WiFi.begin("MyHomeWiFi", "password");
  phone.begin("my-esp32");
}

void loop() {
  int soil = analogRead(34);
  if (soil < 1300) {
    phone.notify("Water the tree!");
  }
  sleepMinutes(180);
}
`, play: [{ secs: 8.5 }, { secs: 6 }, { give: 1, secs: 2 }] }],
})
