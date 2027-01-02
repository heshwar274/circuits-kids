import { Bar, E, Flow, Glass, Lamp, Line, Place, T, Tag } from '../lab/draw'
import { heartWave } from '../moreSensors'
import { buzzerOn, i2c, ledOn, module3, uno } from '../plans'
import { GAP, near, now, secret } from './kit'

// ---------- 🧰 the 8 new sensors: one mission each, after its lesson ----------
const clampTo = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

export const PULSE = secret({
  id: 'new-pulse',
  title: 'The lamp that beats like your heart',
  parts: ['arduino', 'pulse', 'led', 'resistor'],
  plans: [uno, module3('p', 'pulse', 'A0'), ledOn('D13')],
  lab: {
    part: { name: 'Finger', emoji: '☝️', help: '' },
    cell: false, noPart: true, alive: 12, lit: (s) => heartWave(s.run ? 120 : 72, s.t) > 0.63,
    problem: 'A doctor wants to see the heartbeat of a child from the other side of the room. A lamp that flashes with every beat would help.',
    guess: { question: 'the child runs up the stairs. What does the heart do?', options: ['It beats faster', 'It beats slower', 'It stays the same'], answer: 0, why: 'Muscles that work need more oxygen. The blood brings it, so the heart must pump faster.' },
    start: { finger: 0, run: 0, n: 0, was: 0, since: 0, last: 0, calm: 0, fast: 0, dark: 0 },
    controls: [
      { kind: 'toggle', key: 'finger', label: '☝️ Put the finger on the sensor', on: '☝️ The finger is on it. Take it away' },
      { kind: 'toggle', key: 'run', label: '🏃 Run up the stairs', on: '🏃 After running. Rest a little' },
    ],
    step: (s, dt, p) => {
      const mode = s.finger * 10 + s.run
      if (mode !== s.last) return { last: mode, n: 0, since: 0, was: p.on ? 1 : 0, dark: 0 }
      const n = s.n + (p.on && !s.was ? 1 : 0)
      const since = s.since + dt
      const fits = since > 5 && Math.abs((n / since) * 60 - (s.run ? 120 : 72)) < 16
      return { n, since, was: p.on ? 1 : 0, dark: p.on ? 0 : s.dark + dt, ...(s.finger && fits && (s.run ? { fast: 1 } : { calm: 1 })) }
    },
    wire: () => GAP,
    room: (s) => ({ heart: s.finger ? (s.run ? 120 : 72) : 0, clock: s.t }),
    say: (s, v) => !s.finger ? 'No finger, no beat. The lamp must stay dark.' : s.n ? `${s.n} flashes in ${Math.round(s.since)} seconds. Does the lamp keep time with the heart?` : v.running ? 'The heart beats, but the lamp does not flash yet. Print the number to find a good limit.' : 'Press ▶ Start.',
    draw: (s, v) => {
      const bpm = s.finger ? (s.run ? 120 : 72) : 0
      const wave = (x: number) => 190 - heartWave(bpm, s.t - (1 - x) * 3) * 80
      const beat = bpm ? heartWave(bpm, s.t) : 0
      return <><Place is="lab" floor={206} />
        <E e={s.run ? '🏃' : '🧒'} x={66} y={80} size={76} /><E e="❤️" x={150} y={78} size={26 + beat * 22} />
        <rect x={196} y={36} width={80} height={54} rx={8} fill="#9f1239" /><circle cx={236} cy={62} r={17} fill="#111827" />{s.finger > 0 && <rect x={222} y={4} width={28} height={64} rx={14} fill="#d9a06b" stroke="#7c4a1e" strokeWidth={2} />}
        <rect x={24} y={104} width={352} height={96} rx={8} fill="#0f172a" /><polyline points={Array.from({ length: 101 }, (_, i) => `${30 + i * 3.4},${wave(i / 100)}`).join(' ')} fill="none" stroke="#4ade80" strokeWidth={3} /><Line path={[[30, 139], [370, 139]]} color="#f87171" w={1.5} dash="6 5" /><T x={340} y={134} size={11} color="#fca5a5">650</T>
        <Lamp x={336} y={56} on={v.on} color="#ef4444" r={20} /></>
    },
    model: 'A real finger gives a weaker and wilder signal. You would look for your own limit. This is for learning, not for a doctor.',
  },
  wire: ['Wire the heartbeat sensor (AO → A0) and an LED (pin 13)', 'Heartbeat sensor ❤️: VCC → 5V, GND → GND, AO → A0. LED: pin 13 → resistor → LED → GND.', (s) => now(s.facts, 'powered:pulse', 'ledWired')],
  code: { label: 'Code: flash with every beat', hint: 'read the sensor: int v = analogRead(A0); With every beat v jumps above 650. If v > 650, switch pin 13 on. Else switch it off.', words: ['analogRead', 'if', 'digitalWrite'] },
  tests: [
    ['The lamp flashes with the resting heart', 'In 🔬 Experiment: put the finger on the sensor and wait 6 seconds.', (s) => !!s.calm],
    ['After running: the lamp flashes faster', 'In 🔬 Experiment: run up the stairs and wait 6 seconds.', (s) => !!s.fast],
    ['Without a finger it stays dark', 'In 🔬 Experiment: take the finger away. The lamp must stay dark for 2 seconds.', (s) => !s.finger && s.dark >= 2],
  ],
  learn: [
    ['The lamp is now a heart', 'Each beat pushes blood into the finger. The blood swallows light, the number jumps over your limit of 650, and the lamp flashes.', { finger: 1 }],
    ['From flashes to beats a minute', 'Count the flashes in 10 seconds and multiply by 6. A resting child has about 70 to 100 beats a minute. Running can double it.', { finger: 1, run: 1 }],
    ['Smart watches do the same', 'A watch shines green light into your wrist and counts all day. It can show when a heart beats too fast while a person sits still.', { finger: 1 }],
  ],
  ask: [
    ['You count 20 flashes in 10 seconds. How many beats a minute?', ['120', '20', '200'], 0, '20 × 6 = 120. That person was running!'],
    ['The limit is 950, but the number only jumps to 870. What does the lamp do?', ['It never flashes', 'It is always on', 'It flashes twice'], 0, 'The number never goes above the limit.'],
    ['Why does the number jump with every beat?', ['More blood comes and swallows light', 'The finger gets cold', 'The sensor moves'], 0, 'The heart pushes new blood into the finger.'],
  ],
  explore: ['Change the limit to 900. What does the lamp do now?', 'Add a buzzer with a short beep for every beat, like in a hospital film.', 'Count the beats for 10 seconds in code and print them × 6.'],
  rounds: [{ sketch: `void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  int v = analogRead(A0);
  if (v > 650) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
  delay(20);
}
`, play: [{ finger: 1, secs: 8 }, { run: 1, secs: 8 }, { finger: 0, secs: 3 }] }],
})

const ITEMS = [['📚', 'Books', 1.2], ['🧴', 'Water bottle', 0.9], ['🍱', 'Lunch box', 0.6], ['🏏', 'Cricket bat', 1.3]] as const
const KEYS = ['books', 'water', 'lunch', 'bat'] as const
const bag = (s: Record<string, number>) => KEYS.reduce((n, k, i) => n + (s[k] ? ITEMS[i][2] : 0), 0.2)
export const WEIGHT = secret({
  id: 'new-weight',
  title: 'Is my school bag too heavy?',
  parts: ['arduino', 'weight', 'led', 'resistor'],
  plans: [uno, module3('w', 'weight', 'A0'), ledOn('D13')],
  lab: {
    part: { name: 'School bag', emoji: '🎒', help: '' },
    cell: false, noPart: true, lit: (s) => bag(s) > 3,
    problem: 'Riya weighs 30 kg. Her school bag should not weigh more than a tenth of that: 3 kg. Her back hurts. Build a scale that warns her.',
    guess: { question: 'which two things alone make the bag heavier than 2.5 kg?', options: ['Books and the cricket bat', 'Lunch and water', 'Nothing can'], answer: 0, why: 'Books are 1.2 kg and the bat is 1.3 kg. The bag itself weighs a little too.' },
    start: { books: 0, water: 0, lunch: 0, bat: 0, sum: 0, calm: 0, warn: 0 },
    controls: KEYS.map((k, i) => ({ kind: 'toggle' as const, key: k, label: `${ITEMS[i][0]} Pack: ${ITEMS[i][1]}`, on: `${ITEMS[i][0]} In the bag: ${ITEMS[i][1]}` })),
    step: (s, dt, p) => { const sum = Math.round(bag(s) * 10); return sum !== s.sum ? { sum, calm: 0, warn: 0 } : p.on ? { calm: 0, warn: s.warn + dt } : { warn: 0, calm: s.calm + dt } },
    wire: () => GAP,
    room: (s) => ({ kilos: bag(s) }),
    say: (s, v) => v.on ? (bag(s) > 3 ? 'Too heavy! What can stay at home today?' : 'The lamp warns, but the bag is light enough. Check your sum.') : bag(s) > 3 ? 'This bag is too heavy, but nobody warns Riya!' : `Pack the bag. The lamp comes on above 3 kg.`,
    draw: (s, v) => <><Place is="room" floor={204} />
      <rect x={96} y={176} width={170} height={14} rx={4} fill="#64748b" stroke="#1e293b" strokeWidth={2} /><rect x={120} y={190} width={122} height={20} rx={4} fill="#1d4ed8" stroke="#1e293b" strokeWidth={2} />
      <E e="🎒" x={181} y={122 + bag(s)} size={96} />
      {KEYS.map((k, i) => <E key={k} e={ITEMS[i][0]} x={s[k] ? 127 + i * 36 : 40 + (i % 2) * 300} y={s[k] ? 56 - (i % 3 ? 6 : 0) : 60 + Math.floor(i / 2) * 80} size={34} />)}
      <Lamp x={340} y={176} on={v.on} color="#ef4444" r={18} /><T x={340} y={222} size={12}>{v.on ? 'too heavy!' : 'fine'}</T></>,
    model: 'The rule of one tenth is a well-known advice for school bags. Ask a doctor if your back hurts.',
  },
  wire: ['Wire the weight sensor (AO → A0) and an LED (pin 13)', 'Weight sensor ⚖️: VCC → 5V, GND → GND, AO → A0. LED: pin 13 → resistor → LED → GND.', (s) => now(s.facts, 'powered:weight', 'ledWired')],
  code: { label: 'Code: warn above 3 kg', hint: 'turn the number into kilograms: float kg = analogRead(A0) * 5.0 / 1023; If kg > 3, switch pin 13 on. Else switch it off.', words: ['analogRead', 'float', 'if', 'digitalWrite'] },
  tests: [
    ['Books and lunch: no warning', 'In 🔬 Experiment: pack the books and the lunch box. The lamp stays dark for 1 second.', (s) => s.books === 1 && bag(s) < 3 && s.calm > 1],
    ['Pack everything: warning!', 'In 🔬 Experiment: pack all four things.', (s) => bag(s) > 3.8 && s.warn > 0.5],
    ['Take as much as possible without a warning', 'In 🔬 Experiment: take one thing out, so that the bag is as full as allowed: between 2.5 and 3 kg.', (s) => bag(s) > 2.5 && bag(s) <= 3 && s.calm > 1],
  ],
  learn: [
    ['From a number to kilograms', 'The sensor gives 1023 for 5 kg. So 1 kg is about 205. Your code multiplies by 5 and divides by 1023. Now it thinks in kilograms, like you.', { books: 1, lunch: 1, sum: 20 }],
    ['Why 5.0 and not 5?', 'With 5.0 the Arduino calculates with a decimal point. Without it, it cuts everything after the point away: 2.9 kg would become 2.', { books: 1, bat: 1, water: 1 }],
    ['Scales with a brain', 'Airports weigh bags, lorries are weighed on the road, and beehives are weighed to see how much honey is inside. All use bending metal.', { books: 1, water: 1, lunch: 1, bat: 1 }],
  ],
  ask: [
    ['A child weighs 40 kg. How heavy may the bag be?', ['4 kg', '40 kg', '14 kg'], 0, 'A tenth of 40 is 4.'],
    ['analogRead gives 614. About how many kg?', ['3 kg', '6 kg', '1 kg'], 0, '614 × 5 ÷ 1023 is about 3.'],
    ['Why does the code need a float?', ['So that it can keep 2.9 and not only 2', 'So that it floats on water', 'To make the LED brighter'], 0, 'int keeps only whole numbers.'],
  ],
  explore: ['Change the limit for your own weight: a tenth of it.', 'Add a yellow LED that warns already at 2.5 kg.', 'Weigh your real school bag at home. Is it below a tenth?'],
  rounds: [{ sketch: `void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  float kg = analogRead(A0) * 5.0 / 1023;
  if (kg > 3) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
  delay(100);
}
`, play: [{ books: 1, lunch: 1, secs: 2 }, { water: 1, bat: 1, secs: 2 }, { bat: 0, secs: 2 }] }],
})

const PLACES = [['Goa, at the sea', 0], ['Manali', 2050], ['Khardung La pass', 5359]] as const
const kpaAt = (m: number) => 101.3 * (1 - m / 44330) ** 5.255
export const PRESSURE = secret({
  id: 'new-pressure',
  title: 'How high is the mountain road?',
  parts: ['arduino', 'pressure', 'display', 'led', 'resistor'],
  plans: [uno, module3('p', 'pressure', 'A0'), i2c('screen', 'display'), ledOn('D13')],
  lab: {
    part: { name: 'Mountain road', emoji: '🏔️', help: '' },
    cell: false, noPart: true, lit: (s) => s.high > 3500,
    problem: 'A school bus drives from the sea up into the Himalaya. Above 3,500 metres many people get a headache, because the air is thin. There are no signs on the road.',
    guess: { question: 'how can a sensor feel the height?', options: ['Higher up the air presses less', 'Higher up the ground is harder', 'It counts the curves'], answer: 0, why: 'The air above you presses on you. On a mountain there is less air above you.' },
    start: { place: 0, high: 0, rest: 0 },
    controls: [{ kind: 'pick', key: 'place', label: '🚌 Where does the bus drive?', options: PLACES.map(([n]) => n) }],
    step: (s, dt) => { const to = PLACES[s.place][1]; const d = to - s.high; const high = Math.abs(d) < 2400 * dt ? to : s.high + Math.sign(d) * 2400 * dt; return { high, rest: high === to ? s.rest + dt : 0 } },
    wire: () => GAP,
    room: (s) => ({ kpa: kpaAt(s.high) }),
    say: (s, v) => s.rest < 0.1 ? 'The bus is on its way …' : `The bus stands in ${PLACES[s.place][0]}. A map says: ${PLACES[s.place][1]} m.${v.on ? ' Drink water and go slowly!' : ''}`,
    draw: (s, v) => { const k = s.high / 5359; const x = 50 + k * 250; const y = 196 - k * 130; return <><Place is="day" floor={200} /><path d="M20 206L120 168L190 120L310 52L380 130L400 150V240H0V206Z" fill="#78716c" /><path d="M262 80L310 52L345 92L322 84L306 96L290 78Z" fill="#fff" /><path d="M0 206H400V240H0Z" fill="#fde68a" /><path d="M0 218Q20 208 40 218T80 218V240H0Z" fill="#38bdf8" />
      {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 61) % 400} cy={200 - Math.pow(((i * 37) % 100) / 100, 2.2) * 190} r={2.4} fill="#0369a1" opacity={0.35} />)}
      <E e="🚌" x={x} y={y} size={34} turn={-22 * (s.rest > 0.1 ? 0 : 1)} flip /><Tag x={Math.min(330, x + 10)} y={Math.max(18, y - 32)}>{`${Math.round(s.high)} m`}</Tag><Lamp x={28} y={34} on={v.on} color="#3b82f6" r={14} /><T x={112} y={38} size={12}>dots = air</T></> },
    model: 'The sensor reads in steps, so your height may be wrong by 100 metres or more. The weather changes the pressure a little too.',
  },
  wire: ['Wire the air pressure sensor (A0), the screen (A4, A5) and an LED (13)', 'Air pressure 🏔️: VCC → 5V, GND → GND, AO → A0. Screen: VCC → 5V, GND → GND, SDA → A4, SCL → A5. LED: pin 13 → resistor → LED → GND.', (s) => now(s.facts, 'powered:pressure', 'powered:display', 'ledWired')],
  code: { label: 'Code: show the height and warn above 3500 m', hint: 'first the pressure: float kpa = (analogRead(A0) / 1023.0 + 0.095) / 0.009; Then the height: int m = (101.3 - kpa) * 100; Show m on the screen. If m > 3500, switch pin 13 on.', words: ['analogRead', 'LCD.print', 'if', 'digitalWrite'] },
  tests: [
    ['At the sea: about 0 metres', 'In 🔬 Experiment: the bus stands at the sea. The screen shows a number near 0, and the LED is dark.', (s, v) => s.place === 0 && s.rest > 1 && near(v, 0, 70) && !now(v.facts, 'lit')],
    ['Manali: about 2000 metres, no warning', 'In 🔬 Experiment: drive to Manali and wait until the bus stands.', (s, v) => s.place === 1 && s.rest > 1 && near(v, 2050, 350) && !now(v.facts, 'lit')],
    ['The high pass: warning', 'In 🔬 Experiment: drive up to the Khardung La pass.', (s, v) => s.place === 2 && s.rest > 1 && near(v, 5359, 700) && now(v.facts, 'lit')],
  ],
  learn: [
    ['You live at the bottom of a sea of air', 'At the sea the air presses with about 101 kPa. On the high pass only about half of it is left. So your lungs get less oxygen with each breath.', { place: 2, high: 5359, rest: 1 }],
    ['A short formula is good enough', 'Your code says: every kPa that is missing means about 100 metres. The exact formula is longer. Engineers often choose a simple one that is good enough.', { place: 1, high: 2050, rest: 1 }],
    ['Who uses it', 'Aeroplanes measure their height with air pressure. Phones and drones too. And when the pressure falls at the same place, a storm may come.', { place: 0, rest: 1 }],
  ],
  ask: [
    ['The sensor shows 91.3 kPa. About how high are you with your formula?', ['1000 metres', '100 metres', '9130 metres'], 0, '101.3 − 91.3 = 10, and 10 × 100 = 1000.'],
    ['You stay at home, but the height on the screen grows by 80 metres. Why?', ['The weather changed the air pressure', 'The house flies', 'The LED is too hot'], 0, 'Before rain the pressure often falls a little.'],
    ['Why do people get a headache on very high roads?', ['Each breath brings less oxygen', 'The sun is nearer', 'The road is steep'], 0, 'The air is thinner up there.'],
  ],
  explore: ['Show the pressure on the second line of the screen.', 'Find the highest place in your state. What would your screen show?', 'Change the warning to 2000 metres.'],
  rounds: [{ sketch: `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();
  pinMode(13, OUTPUT);
}

void loop() {
  float kpa = (analogRead(A0) / 1023.0 + 0.095) / 0.009;
  int m = (101.3 - kpa) * 100;
  lcd.clear();
  lcd.print(m);
  lcd.print(" m");
  if (m > 3500) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
  delay(300);
}
`, play: [{ secs: 2.5 }, { place: 1, secs: 4 }, { place: 2, secs: 4 }] }],
})

const LOOKS = [['⬆️ North: the river', 0], ['➡️ East: the village', 90], ['⬇️ South: the forest', 180], ['⬅️ West: the cliff', 270]] as const
export const COMPASS = secret({
  id: 'new-compass',
  title: 'Lost in the fog',
  parts: ['arduino', 'compass', 'led', 'resistor'],
  plans: [uno, i2c('c', 'compass'), ledOn('D13')],
  lab: {
    part: { name: 'Fog', emoji: '🌫️', help: '' },
    cell: false, noPart: true, lit: (s) => s.look === 1 && !s.magnet,
    problem: 'You are on a hill, and thick fog comes. The village is in the east. You see nothing. A wrong step to the west leads to the cliff.',
    guess: { question: 'what does a compass feel?', options: ['The magnetism of the Earth', 'The wind', 'The place of the village'], answer: 0, why: 'The Earth is a giant weak magnet. The compass always knows where north is.' },
    start: { look: 0, magnet: 0, was: 0, same: 0, wrong: 0 },
    controls: [
      { kind: 'pick', key: 'look', label: 'Turn around. Where do you look?', options: LOOKS.map(([n]) => n) },
      { kind: 'toggle', key: 'magnet', label: '🧲 Put a phone case with a magnet beside it', on: '🧲 A magnet is beside it. Take it away' },
    ],
    step: (s, dt) => { const m = s.look + s.magnet * 10; return m !== s.was ? { was: m, same: 0 } : { same: s.same + dt } },
    wire: () => GAP,
    room: (s) => ({ heading: (LOOKS[s.look][1] + (s.magnet ? 90 : 0) + 360) % 360 }),
    say: (s, v) => s.magnet ? (v.on ? (s.look === 0 ? 'Danger! The lamp says "this way", but you look to the north. The magnet tricks your compass!' : 'The lamp is on.') : 'The magnet pulls at the compass. It gives a wrong angle now.') : v.on ? (s.look === 1 ? 'Yes, this way! The village is in the east.' : 'The lamp is on, but this is not the east!') : 'Turn until the lamp goes on.',
    draw: (s, v) => { const a = LOOKS[s.look][1]; return <><Place is="lab" floor={240} /><rect width={400} height={240} fill="#cbd5e1" /><circle cx={200} cy={122} r={86} fill="#e2e8f0" stroke="#94a3b8" strokeWidth={3} />
      {[['N', 200, 52], ['E', 272, 127], ['S', 200, 202], ['W', 128, 127]].map(([n, x, y]) => <T key={n} x={x as number} y={y as number} size={17}>{n as string}</T>)}
      <E e="🏞️" x={200} y={16} size={24} /><E e="🏘️" x={340} y={120} size={40} /><E e="🌲" x={200} y={226} size={24} /><E e="⛰️" x={56} y={120} size={40} />
      <g transform={`rotate(${a} 200 122)`}><path d="M200 122L176 62H224Z" fill={v.on ? '#fde047' : '#fff'} opacity={0.75} /><circle cx={200} cy={122} r={16} fill="#0f766e" stroke="#1e293b" strokeWidth={2} /><path d="M200 108L208 124H192Z" fill="#fff" /></g>
      <rect width={400} height={240} fill="#e2e8f0" opacity={0.45 + 0.1 * Math.sin(s.t)} />{s.magnet > 0 && <E e="🧲" x={238} y={150} size={28} />}<Lamp x={30} y={30} on={v.on} color="#22c55e" r={14} /></> },
  },
  wire: ['Wire the compass (SDA → A4, SCL → A5) and an LED (pin 13)', 'Compass 🧭: VCC → 5V, GND → GND, SDA → A4, SCL → A5. LED: pin 13 → resistor → LED → GND.', (s) => now(s.facts, 'powered:compass', 'ledWired')],
  code: { label: 'Code: lamp on only when you look to the east', hint: 'east is 90 degrees. Ask the compass: compass.read(); int way = compass.getAzimuth(); If way > 70 && way < 110, switch pin 13 on. Else switch it off. (It needs the QMC5883LCompass library: 📚 Library Manager.)', words: ['Compass.read', 'Compass.getAzimuth', 'if', 'digitalWrite'] },
  tests: [
    ['North, south and west: the lamp stays dark', 'In 🔬 Experiment: look to the west, where the cliff is. The lamp must be dark.', (s, v) => s.look === 3 && !s.magnet && s.same > 1 && !now(v.facts, 'lit')],
    ['East: the lamp shows the way home', 'In 🔬 Experiment: turn to the east.', (s, v) => s.look === 1 && !s.magnet && s.same > 0.5 && now(v.facts, 'lit')],
    ['Find out how a magnet tricks you', 'In 🔬 Experiment: put the magnet beside it and look to the north. What does the lamp say?', (s, v) => s.look === 0 && !!s.magnet && s.same > 0.5 && now(v.facts, 'lit')],
  ],
  learn: [
    ['A limit on both sides', 'Nobody can look exactly at 90. So your code accepts everything between 70 and 110. The two signs && mean: both must be true.', { look: 1 }],
    ['Your compass can be tricked', 'A magnet near the sensor is stronger than the far Earth. So phones ask you to move them in an 8. That is how they learn what disturbs them.', { look: 0, magnet: 1 }],
    ['Animals have one too', 'Many birds feel the magnetism of the Earth when they fly thousands of kilometres. Ships have used a compass for about a thousand years.', { look: 2 }],
  ],
  ask: [
    ['You want to walk to the west. Which angle do you look for?', ['270', '90', '180'], 0, 'North 0, east 90, south 180, west 270.'],
    ['Where is the best place for a compass on a robot?', ['Far away from the motors', 'On top of a motor', 'Under the battery wires'], 0, 'Motors have strong magnets inside.'],
    ['What does way > 70 && way < 110 mean?', ['Between 70 and 110', 'Below 70 or above 110', 'Exactly 90'], 0, '&& means that both parts must be true.'],
  ],
  explore: ['North is tricky: 350 and 10 are both nearly north. Write an if with || (or) for it.', 'Make the lamp blink faster, the nearer you are to the east.', 'Try the compass of a phone, then hold a magnet near it.'],
  rounds: [{ sketch: `#include <QMC5883LCompass.h>
QMC5883LCompass compass;

void setup() {
  compass.init();
  pinMode(13, OUTPUT);
}

void loop() {
  compass.read();
  int way = compass.getAzimuth();
  if (way > 70 && way < 110) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
  delay(100);
}
`, play: [{ look: 3, secs: 2 }, { look: 1, secs: 2 }, { look: 0, magnet: 1, secs: 2 }] }],
})

const STOP = { lat: 17.385, lng: 78.4867 }
const M_LNG = 111320 * Math.cos((STOP.lat * Math.PI) / 180) // metres for one degree to the east
const tunnel = (left: number) => left < 1500 && left > 900
export const GPS = secret({
  id: 'new-gps',
  title: 'Wake me up before my stop',
  parts: ['arduino', 'gps', 'buzzer'],
  plans: [uno, module3('g', 'gps', 'D4'), buzzerOn('D8')],
  lab: {
    part: { name: 'Bus ride', emoji: '🚌', help: '' },
    cell: false, noPart: true,
    problem: 'Grandfather falls asleep in the bus and misses his stop. His stop is at 17.3850 north and 78.4867 east. Build an alarm that wakes him 300 metres before it.',
    guess: { question: 'the bus drives through a tunnel. What does the GPS do there?', options: ['It loses its place', 'It works better', 'It rings'], answer: 0, why: 'The signals of the satellites are very weak. They do not come through a mountain.' },
    lit: (s) => s.left < 300,
    start: { go: 0, left: 2400, far: 0, bad: 0, through: 0, woke: 0, again: 0, was: 0 },
    controls: [
      { kind: 'toggle', key: 'go', label: '▶ The bus drives', on: '⏸ The bus drives. Let it wait' },
      { kind: 'tap', key: 'again', label: '↩️ Back to the first stop' },
    ],
    fresh: () => ({ left: 2400, far: 0, bad: 0, through: 0, woke: 0, go: 0 }),
    step: (s, dt, p) => {
      if (s.again !== s.was) return { was: s.again, left: 2400, far: 0, bad: 0, through: 0, woke: 0, go: 0 }
      const left = s.go ? Math.max(0, s.left - 170 * dt) : s.left
      return { left, go: left > 0 ? s.go : 0, bad: s.bad || (p.on && left > 420) ? 1 : 0, far: !p.on && left < 1900 ? 1 : s.far, through: left < 850 ? 1 : 0, woke: s.woke || (p.on && left < 320 && left > 20) ? 1 : 0 }
    },
    wire: () => GAP,
    room: (s) => ({ gpsFix: !tunnel(s.left), gpsLat: STOP.lat, gpsLng: STOP.lng - s.left / M_LNG, gpsSpeed: s.go ? 40 : 0 }),
    say: (s, v) => s.bad ? 'The alarm rang too early! Grandfather is awake and angry. Repair the code, then take the bus back to the first stop.' : s.woke ? 'Grandfather wakes up just in time.' : s.left === 0 ? 'The bus is at his stop, but grandfather still sleeps!' : tunnel(s.left) ? 'In the tunnel the GPS hears nothing. ready() says 0, and every other answer is 0 too.' : v.running ? `${Math.round(s.left)} metres to his stop.` : 'Press ▶ Start, then let the bus drive.',
    draw: (s, v) => { const X = (m: number) => 340 - (m / 2400) * 300; const x = X(s.left); return <><Place is="day" floor={168} /><rect y={168} width={400} height={72} fill="#64748b" /><Line path={[[0, 204], [400, 204]]} color="#f8fafc" w={3} dash="16 14" />
      <E e="🛰️" x={90 + 20 * Math.sin(s.t / 3)} y={28} size={28} /><E e="🛰️" x={300} y={34} size={28} />{!tunnel(s.left) && <><Line path={[[90, 42], [x, 140]]} color="#818cf8" w={1.5} dash="4 6" /><Line path={[[300, 48], [x, 140]]} color="#818cf8" w={1.5} dash="4 6" /></>}
      <E e="🚌" x={x} y={166} size={44} flip /><path d={`M${X(1500)} 190V120Q${X(1200)} 70 ${X(900)} 120V190Z`} fill="#78716c" stroke="#44403c" strokeWidth={3} opacity={0.93} /><T x={X(1200)} y={150} size={12} color="#fff">tunnel</T>
      <Line path={[[340, 190], [340, 118]]} color="#1e293b" /><Tag x={340} y={112} color="#fde047">his stop</Tag><Line path={[[X(300), 176], [X(300), 196]]} color="#dc2626" /><T x={X(300)} y={222} size={11} color="#fff">300 m</T>
      <E e={v.on ? '😲' : '😴'} x={40} y={88} size={34} />{v.on && <E e="🔔" x={80} y={84} size={26} turn={Math.sin(s.t * 30) * 16} />}</> },
    model: 'The bus drives faster here than a real one. KidsGPS is a simple helper; real projects often use TinyGPSPlus.',
  },
  wire: ['Wire the GPS (TX → pin 4) and the buzzer (pin 8)', 'GPS 🛰️: VCC → 5V, GND → GND, TX → pin 4. Buzzer: + → pin 8, − → GND.', (s) => now(s.facts, 'powered:gps', 'buzzerWired')],
  code: { label: 'Code: ring when the stop is near', hint: 'ask how far it is: float m = gps.metresTo(17.3850, 78.4867); If gps.ready() && m < 300, switch pin 8 on. Else switch it off. (It needs the KidsGPS library: 📚 Library Manager.)', words: ['GPS.metresTo', 'GPS.ready', 'if', 'digitalWrite'] },
  tests: [
    ['Far away: no alarm', 'In 🔬 Experiment: let the bus drive. The alarm stays quiet on the way.', (s) => !!s.far && !s.bad],
    ['In the tunnel: no false alarm', 'The GPS is lost in the tunnel. Does your alarm stay quiet? That is why you ask gps.ready().', (s) => !!s.through && !s.bad],
    ['300 metres before the stop: wake him up!', 'Let the bus drive on, until the alarm rings.', (s) => !!s.woke && !s.bad],
  ],
  learn: [
    ['Two numbers for every place', 'The first number says how far north, the second how far east. Every place on the Earth has its own pair. Yours is somewhere in there too!', { left: 1900 }],
    ['0 can be a lie', 'In the tunnel the GPS gave 0 metres. Without gps.ready() your code would think: 0 is smaller than 300, we have arrived! Always ask first: does the sensor know anything?', { left: 1200 }],
    ['India has its own satellites', 'NavIC is the system of ISRO, the space agency of India. Many phones listen to satellites of several countries at the same time. So they find the place faster.', { left: 200, woke: 1 }],
  ],
  ask: [
    ['The GPS hears nothing. What does metresTo give?', ['0, and that is not true', 'The right distance', '300'], 0, 'So the code must ask ready() first.'],
    ['Why ring at 300 metres and not at 0?', ['He needs time to wake up and stand up', 'The GPS works only there', '300 is easier to type'], 0, 'At 0 metres the bus already leaves again.'],
    ['A phone works as a GPS in a field without any network. Why?', ['It only listens to satellites', 'The field has Wi-Fi', 'It asks other phones'], 0, 'GPS needs no internet. Only the map pictures do.'],
  ],
  explore: ['Ring slowly at 600 metres, and without a pause at 300.', 'Find the two numbers of your own home in a map app. (Do not send them to strangers!)', 'Take gps.ready() out of the code. What happens in the tunnel?'],
  rounds: [{ sketch: `#include "KidsGPS.h"
KidsGPS gps(4);

void setup() {
  gps.begin();
  pinMode(8, OUTPUT);
}

void loop() {
  float m = gps.metresTo(17.3850, 78.4867);
  if (gps.ready() && m < 300) {
    digitalWrite(8, HIGH);
  } else {
    digitalWrite(8, LOW);
  }
  delay(100);
}
`, play: [{ secs: 1 }, { go: 1, secs: 15 }] }],
})

export const WHEEL = secret({
  id: 'new-wheel',
  title: 'Build a cycle computer',
  parts: ['arduino', 'wheel', 'display'],
  plans: [uno, module3('w', 'wheel', 'D2'), i2c('screen', 'display')],
  lab: {
    part: { name: 'Cycle', emoji: '🚲', help: '' },
    cell: false, noPart: true,
    problem: 'Arjun says: it is 1 km to school. Zoya says: no, it is more! You have a cycle. One turn of its wheel is 2 metres on the road.',
    guess: { question: 'how can the cycle measure the way?', options: ['Count the turns of the wheel', 'Count the trees', 'Listen to the chain'], answer: 0, why: 'Each turn rolls the cycle 2 metres forward. 500 turns are 1000 metres.' },
    start: { ride: 0, fast: 0, turns: 0, stood: 0 },
    controls: [
      { kind: 'toggle', key: 'ride', label: '🚴 Ride', on: '🚴 You ride. Stop the cycle' },
      { kind: 'toggle', key: 'fast', label: '💨 Ride faster', on: '💨 Fast. Ride slowly again' },
    ],
    fresh: () => ({ turns: 0, stood: 0 }),
    step: (s, dt) => ({ turns: s.turns + (s.ride ? (s.fast ? 1.8 : 1.1) * dt : 0), stood: s.ride ? 0 : s.stood + dt }),
    wire: () => GAP,
    room: (s) => ({ clock: s.turns, spin: s.ride ? 1 : 0 }),
    say: (s, v) => !v.running ? 'Press ▶ Start, then ride.' : s.ride ? 'The magnet on the wheel passes the sensor once in every turn.' : s.turns > 1 ? 'The cycle stands. The number must stand still too.' : 'Get on the cycle and ride!',
    draw: (s) => { const a = s.turns * 360; const wheel = (x: number, mag: boolean) => <g transform={`translate(${x} 158)`}><circle r={44} fill="none" stroke="#111827" strokeWidth={8} /><g transform={`rotate(${a})`}>{[0, 45, 90, 135].map((d) => <path key={d} d="M0 -40V40" stroke="#94a3b8" strokeWidth={2} transform={`rotate(${d})`} />)}{mag && <rect x={-6} y={-34} width={12} height={12} fill="#ef4444" stroke="#fff" />}</g><circle r={5} fill="#475569" /></g>
      return <><Place is="day" floor={202} />{[0, 1, 2, 3].map((i) => <E key={i} e="🌳" x={((i * 130 - s.turns * 100) % 520 + 520) % 520 - 50} y={80} size={54} />)}<rect y={202} width={400} height={38} fill="#64748b" />
        {wheel(140, false)}{wheel(270, true)}<path d="M140 158L176 96H236L270 158M176 96L200 158H140M236 96L200 158M236 96L230 78H252M176 96L170 84M158 84H184" fill="none" stroke="#dc2626" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" /><rect x={276} y={104} width={14} height={24} rx={3} fill="#111827" stroke="#facc15" strokeWidth={2} /><Tag x={330} y={96}>sensor</Tag><Bar x={20} y={30} value={(s.turns % 1)} label="one turn" color="#ef4444" /></> },
  },
  wire: ['Wire the wheel sensor (OUT → pin 2) and the screen (A4, A5)', 'Wheel sensor 🚲: VCC → 5V, GND → GND, OUT → pin 2. Screen: VCC → 5V, GND → GND, SDA → A4, SCL → A5.', (s) => now(s.facts, 'powered:wheel', 'powered:display')],
  code: { label: 'Code: count the turns, show the metres', hint: 'count only when the signal CHANGES from LOW to HIGH: int now = digitalRead(2); if (now == HIGH && before == LOW) turns = turns + 1; Then before = now; Show turns * 2 on the screen.', words: ['digitalRead', 'if', 'LCD.print'] },
  tests: [
    ['Ride 10 metres', 'Press ▶ Start. In 🔬 Experiment: ride until the screen shows 10 metres or more.', (s, v) => s.turns >= 5 && s.turns < 40 && near(v, s.turns * 2, 2.5)],
    ['Ride faster: the number still fits', 'In 🔬 Experiment: ride faster. Each turn must still count only once.', (s, v) => !!s.fast && !!s.ride && s.turns >= 12 && near(v, s.turns * 2, 2.5)],
    ['Stop: the number stands still', 'In 🔬 Experiment: stop the cycle for 2 seconds.', (s, v) => !s.ride && s.turns >= 12 && s.stood >= 2 && near(v, s.turns * 2, 2.5)],
  ],
  learn: [
    ['Count the change, not the signal', 'The magnet stays near the sensor for a moment. In this time the Arduino looks many times. If it counted each look, one turn would be 20. So it counts only when LOW becomes HIGH.', { ride: 1, turns: 3.7 }],
    ['The box called before', 'before remembers what the sensor said the last time. Comparing now with before shows a change. Programmers use this trick everywhere: for buttons, doors and counters.', { ride: 1, turns: 8 }],
    ['Brakes that save lives', 'Cars have such a sensor at every wheel. If one wheel stops turning during hard braking, it slides. The computer lets it go for a moment, so you can still steer. That is called ABS.', { turns: 12 }],
  ],
  ask: [
    ['The wheel is 2 metres around. How many turns are 1 km?', ['500', '2000', '1000'], 0, '1000 ÷ 2 = 500.'],
    ['You forget before, and count every HIGH. What happens?', ['The number is much too big', 'The number stays 0', 'Nothing changes'], 0, 'One pass of the magnet is counted many times.'],
    ['A small child’s cycle has a wheel of 1 metre around. What do you change?', ['turns * 1 instead of turns * 2', 'Nothing', 'Take two magnets away'], 0, 'One turn is then only 1 metre.'],
  ],
  explore: ['Show the speed too: metres in the last second.', 'Measure a real cycle: mark the tyre, roll one turn and measure the way.', 'How far is your school? Count the turns of a real wheel for 100 metres and calculate.'],
  rounds: [{ sketch: `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);
int turns = 0;
int before = 0;

void setup() {
  lcd.init();
  lcd.backlight();
  pinMode(2, INPUT);
}

void loop() {
  int now = digitalRead(2);
  if (now == HIGH && before == LOW) {
    turns = turns + 1;
  }
  before = now;
  lcd.setCursor(0, 0);
  lcd.print(turns * 2);
  lcd.print(" m");
  delay(20);
}
`, play: [{ ride: 1, secs: 6.5 }, { fast: 1, secs: 6 }, { ride: 0, secs: 3 }] }],
})

export const CURRENT = secret({
  id: 'new-current',
  title: 'The mixer that saves itself',
  parts: ['arduino', 'current', 'led', 'resistor'],
  plans: [uno, module3('c', 'current', 'A0'), ledOn('D13')],
  lab: {
    part: { name: 'Mixer', emoji: '🌀', help: '' },
    cell: false, noPart: true, lit: (s) => s.stuck === 1,
    problem: 'A spoon got stuck in the kitchen mixer. The motor cannot turn, but the electricity goes on. In a minute it burns. When pin 13 is ON, the mixer is switched off.',
    guess: { question: 'the motor is stuck and cannot turn. What happens to the current?', options: ['Much more flows', 'Nothing flows', 'It stays the same'], answer: 0, why: 'A turning motor pushes back against the electricity. A stuck one does not. So much more flows, and it gets hot.' },
    start: { on: 1, stuck: 0, heat: 0, ok: 0, off: 0, burnt: 0, fix: 0, was: 0 },
    controls: [
      { kind: 'toggle', key: 'stuck', label: '🥄 A spoon falls in', on: '🥄 The spoon is stuck. Pull it out' },
      { kind: 'tap', key: 'fix', label: '🔧 Repair a burnt motor' },
    ],
    fresh: () => ({ heat: 0, ok: 0, off: 0 }),
    step: (s, dt, p) => {
      if (s.fix !== s.was) return { was: s.fix, burnt: 0, heat: 0, off: 0, stuck: 0, ok: 0 }
      const heat = clampTo(s.heat + (s.stuck && !p.on && !s.burnt ? 0.3 : -0.3) * dt, 0, 1)
      return { heat, burnt: heat >= 1 ? 1 : s.burnt, ok: !s.stuck && !p.on && !s.burnt ? s.ok + dt : 0, off: p.on && s.stuck ? s.off + dt : 0 }
    },
    wire: () => GAP,
    room: (s) => ({ amps: s.burnt || s.off > 0 ? 0 : s.stuck ? 9 : 2.5 }),
    say: (s, v) => s.burnt ? 'Smoke! The motor is burnt. Repair it, and make your code faster.' : v.on ? (s.stuck ? 'The mixer switched itself off. No current flows, and still it must stay off!' : 'The mixer is off, but nothing is stuck. Press ■ Stop and ▶ Start to begin again.') : s.stuck ? 'The motor is stuck! 9 amperes flow, and it gets hotter every second.' : 'The mixer turns. About 2.5 amperes flow.',
    draw: (s, v) => { const turns = v.running && !v.on && !s.stuck && !s.burnt; return <><Place is="room" floor={204} /><rect x={120} y={130} width={120} height={76} rx={10} fill="#e2e8f0" stroke="#1e293b" strokeWidth={3} /><path d="M132 130L142 34H218L228 130Z" fill="#bae6fd" opacity={0.7} stroke="#1e293b" strokeWidth={3} /><path d="M138 92H222L228 130H132Z" fill="#f97316" opacity={0.8} />
      <g transform={`translate(180 118) scale(${turns ? Math.cos(s.t * 30) : 1} 1)`}><path d="M-30 0Q0 -12 30 0Q0 10 -30 0" fill="#64748b" stroke="#1e293b" strokeWidth={2} /></g>{s.stuck > 0 && <E e="🥄" x={190} y={84} size={58} turn={20} />}
      <circle cx={180} cy={166} r={24} fill={`rgb(${Math.round(100 + 155 * s.heat)} ${Math.round(116 - 60 * s.heat)} ${Math.round(139 - 100 * s.heat)})`} stroke="#1e293b" strokeWidth={3} /><T x={180} y={171} size={13} color="#fff">motor</T>{s.burnt > 0 && <E e="💨" x={196} y={22} size={44} />}
      <Line path={[[240, 180], [330, 180], [330, 206]]} color="#1e293b" w={6} />{!v.on && v.running && !s.burnt && <Flow path={[[330, 206], [330, 180], [240, 180]]} t={s.t} n={s.stuck ? 12 : 4} speed={s.stuck ? 0.9 : 0.4} />}<Bar x={266} y={60} w={110} value={(s.burnt || v.on ? 0 : s.stuck ? 9 : 2.5) / 10} label="current" color={s.stuck ? '#ef4444' : '#22c55e'} /><Bar x={266} y={100} w={110} value={s.heat} label="heat" color="#f97316" /><Lamp x={50} y={60} on={v.on} color="#ef4444" r={18} /><T x={50} y={100} size={12}>{v.on ? 'OFF!' : 'on'}</T></> },
    model: 'Never open a real mixer or a wall socket. Mains electricity can kill. This project is for the screen, or for small toy motors with a battery.',
  },
  wire: ['Wire the current sensor (OUT → A0) and an LED (pin 13)', 'Current sensor ⚡: VCC → 5V, GND → GND, OUT → A0. LED: pin 13 → resistor → LED → GND. The LED is the "OFF" signal for the mixer.', (s) => now(s.facts, 'powered:current', 'ledWired')],
  code: { label: 'Code: switch off at 5 amperes, and stay off', hint: 'make a box at the top: int stopped = 0; In loop(): float amps = (analogRead(A0) - 512) / 20.5; If amps > 5, then stopped = 1. And if stopped == 1, switch pin 13 on.', words: ['analogRead', 'if', 'digitalWrite'] },
  tests: [
    ['Nothing is stuck: the mixer keeps working', 'Press ▶ Start and wait 2 seconds. Pin 13 must stay off.', (s) => s.ok >= 2],
    ['A spoon falls in: switched off in time', 'In 🔬 Experiment: let the spoon fall in. The mixer must stop before the motor burns.', (s) => !!s.stuck && s.off > 0.2 && !s.burnt],
    ['It stays off', 'Wait 3 seconds more. No current flows now, but the mixer must not start again by itself.', (s) => !!s.stuck && s.off >= 3 && !s.burnt],
  ],
  learn: [
    ['A stuck motor is hungry', 'A turning motor pushes back against the electricity. When it is stuck, this push is gone. So 9 amperes flow instead of 2.5, and the wires get hot.', { stuck: 1, heat: 0.4 }],
    ['Why the box stopped?', 'After switching off, no current flows. A simple if would think: all is well, switch on again! On, off, on, off. Your box remembers that something was wrong.', { stuck: 1, off: 3 }],
    ['It is everywhere', 'The small switches in the electricity box of a house do the same: too much current, off, and they stay off until a person looks. Electric drills and electric cars do it too.', {}],
  ],
  ask: [
    ['The mixer stopped. The current is 0 again. Why must it stay off?', ['The spoon is still stuck', 'To save time', 'The sensor is tired'], 0, 'A person must first take the spoon out.'],
    ['analogRead gives 512. How much current flows?', ['None', '512 amperes', '5 amperes'], 0, 'The sensor rests in the middle.'],
    ['What should a person do before pulling the spoon out?', ['Pull the plug out of the socket', 'Put water in', 'Press Start again'], 0, 'Always! Never reach into a machine that has electricity.'],
  ],
  explore: ['Change the limit to 2 amperes. Why does the mixer not work any more?', 'Let it try again by itself after 5 seconds. Is that a good idea here? And for a fan?', 'Which machines at home stop by themselves? Ask at home.'],
  rounds: [{ sketch: `int stopped = 0;

void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  float amps = (analogRead(A0) - 512) / 20.5;
  if (amps > 5) {
    stopped = 1;
  }
  if (stopped == 1) {
    digitalWrite(13, HIGH);
  }
  delay(50);
}
`, play: [{ secs: 3 }, { stuck: 1, secs: 5 }] }],
})

export const FLOW = secret({
  id: 'new-flow',
  title: 'Brush your teeth with one litre',
  parts: ['arduino', 'flow', 'led', 'resistor'],
  plans: [uno, module3('f', 'flow', 'D2'), ledOn('D13')],
  lab: {
    part: { name: 'Bathroom tap', emoji: '🚰', help: '' },
    cell: false, noPart: true, lit: (s) => s.used > 1,
    problem: 'Many people let the tap run while they brush their teeth. That is 10 litres and more, every time. Build a lamp that says: one litre is gone!',
    guess: { question: 'the tap is fully open. How long does one litre take?', options: ['About 5 seconds', 'About 1 minute', 'About 10 minutes'], answer: 0, why: 'An open tap gives about 12 litres in a minute. So one litre is gone in 5 seconds!' },
    start: { tap: 0, brush: 0, used: 0, clean: 0, lamp: 0, shut: 0 },
    controls: [
      { kind: 'slide', key: 'tap', label: '🚰 Open the tap', min: 0, max: 12, step: 1, ends: ['shut', 'open'] },
      { kind: 'toggle', key: 'brush', label: '😁 Brush your teeth', on: '😁 Brushing … Stop' },
    ],
    fresh: () => ({ used: 0, clean: 0, lamp: 0, shut: 0 }),
    step: (s, dt, p) => { const used = s.used + (s.tap / 60) * dt; return { used, clean: s.brush ? Math.min(6, s.clean + dt) : s.clean, lamp: p.on && !s.lamp ? used : s.lamp, shut: s.tap ? 0 : s.shut + dt } },
    wire: () => GAP,
    room: (s) => ({ flow: s.tap }),
    say: (s, v) => `${s.used.toFixed(2)} litres are gone.${v.on ? (s.used < 0.75 ? ' The lamp is too early. Check your sum.' : ' The lamp says: enough!') : s.used > 1.4 ? ' More than a litre, and no lamp!' : ''}${s.clean >= 6 ? ' Your teeth are clean.' : ''}`,
    draw: (s, v) => <><Place is="lab" floor={206} /><path d="M60 60H150Q176 60 176 84V96H150V86H60Z" fill="#94a3b8" stroke="#1e293b" strokeWidth={3} />{s.tap > 0 && <Flow path={[[163, 96], [163, 168]]} t={s.t} n={Math.round(3 + s.tap)} speed={1.2} color="#38bdf8" r={5} />}
      <Glass x={110} y={120} w={106} h={80} level={Math.min(1, s.used / 2)} /><Line path={[[110, 160], [216, 160]]} color="#dc2626" w={2} dash="5 4" /><T x={238} y={164} size={12}>1 L</T>
      <E e={s.clean >= 6 ? '😁' : '😬'} x={312} y={110 + (s.brush ? Math.sin(s.t * 20) * 3 : 0)} size={84} /><Bar x={268} y={176} w={92} value={s.clean / 6} label="clean teeth" color="#38bdf8" /><Lamp x={44} y={150} on={v.on} color="#ef4444" r={18} /></>,
  },
  wire: ['Wire the water flow sensor (OUT → pin 2) and an LED (pin 13)', 'Water flow 🚰: VCC → 5V, GND → GND, OUT → pin 2. LED: pin 13 → resistor → LED → GND.', (s) => now(s.facts, 'powered:flow', 'ledWired')],
  code: { label: 'Code: add up the water', hint: 'make a box at the top: float litres = 0; In loop(): long t = pulseIn(2, HIGH); if (t > 0), then litres = litres + 66667.0 / t / 600; because you look 10 times a second: delay(100); If litres > 1, switch pin 13 on.', words: ['pulseIn', 'float', 'if', 'digitalWrite'] },
  tests: [
    ['Clean teeth with less than one litre', 'Press ▶ Start. In 🔬 Experiment: open the tap for a moment, shut it, and brush until the teeth are clean. The lamp stays dark.', (s, v) => s.clean >= 6 && s.used > 0.05 && s.used < 0.9 && !s.lamp && !now(v.facts, 'lit')],
    ['Forget the tap: the lamp comes at one litre', 'In 🔬 Experiment: open the tap fully and let it run.', (s) => s.lamp > 0.8 && s.lamp < 1.6],
    ['Shut the tap: the lamp stays on', 'In 🔬 Experiment: shut the tap for 2 seconds. The water is gone, so the lamp stays on.', (s, v) => s.lamp > 0.8 && s.shut >= 2 && now(v.facts, 'lit')],
  ],
  learn: [
    ['Many small pieces make a whole', 'The sensor knows only how fast the water runs right now. So your code takes a small piece of time, calculates how much water came, and adds it. Again and again.', { tap: 12, used: 0.6 }],
    ['Where does 600 come from?', 'The sensor speaks of litres in a minute. Your code looks 10 times in a second. A minute has 600 such small pieces. So each piece is a 600th.', { tap: 6, used: 0.3 }],
    ['Water is precious', 'In many towns water comes only for an hour a day. A shut tap while brushing saves about 10 litres each time. For a class of 40 that is 800 litres a day!', { used: 0.4, brush: 1, clean: 6 }],
  ],
  ask: [
    ['The tap gives 6 litres in a minute. How much comes in 10 seconds?', ['1 litre', '6 litres', '60 litres'], 0, '10 seconds are a sixth of a minute.'],
    ['Why does the code use litres = litres + …?', ['It adds the new water to the old', 'It forgets the old water', 'It makes the tap faster'], 0, 'The box keeps the sum.'],
    ['You change delay(100) to delay(200), and nothing else. What does the lamp do?', ['It comes too late', 'It comes too early', 'Nothing changes'], 0, 'The code looks less often, so it adds only half of the water.'],
  ],
  explore: ['Show the litres on a screen.', 'Change the limit to 10 litres for a shower.', 'Measure at home: how many seconds does your tap need for a 1 litre bottle?'],
  rounds: [{ sketch: `float litres = 0;

void setup() {
  pinMode(2, INPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  long t = pulseIn(2, HIGH);
  if (t > 0) {
    litres = litres + 66667.0 / t / 600;
  }
  if (litres > 1) {
    digitalWrite(13, HIGH);
  }
  delay(100);
}
`, play: [{ tap: 12, secs: 1.5 }, { tap: 0, brush: 1, secs: 7 }, { tap: 12, brush: 0, secs: 6 }, { tap: 0, secs: 3 }] }],
})
