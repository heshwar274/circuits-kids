import { E, Flow, Line, Place, T, Tag } from '../lab/draw'
import type { LabState } from '../lab/types'
import { heartWave } from '../moreSensors'
import { bat, buzzerOn, i2c, module3, uno } from '../plans'
import { CASES, GAP, caseStep, near, now, rings, said, secret, silent } from './kit'

// ---------- 🕵️ 16 more surprise missions (1): Chapters 1 to 5 ----------

// how much a battery holds back its own electricity: an old one holds back a lot
const CELLS = [['New battery', 9, 10], ['Battery A', 8.9, 150], ['Battery B', 8.9, 620], ['Battery C', 9, 20]] as const
export const BATTERY = secret({
  id: 'secret-battery',
  title: '🕵️ A battery that tells how old it is',
  parts: ['labcell', 'resistor'],
  plans: [{ roles: { bat: { type: 'labcell' }, r: { type: 'resistor', ohms: 330 } }, nets: [['bat.pos', 'r.a'], ['r.b', 'bat.neg']] }],
  lab: {
    part: { name: 'Battery from the box', emoji: '🔋', help: 'One of the batteries from the old box. Choose which one in 🔬 Experiment.' },
    cell: true, meter: ['labcell.pos', 'labcell.neg'],
    problem: 'A box is full of old batteries. Nobody knows which ones are good. With nothing joined to them, all of them show about 9 V. So the meter says: all are fine. But that is not true!',
    guess: { question: 'how can you find the tired battery?', options: ['Let it work, and measure at the same time', 'Shake it', 'Weigh it'], answer: 0, why: 'A tired runner looks fine while sitting. You see it only when he runs. It is the same with a battery.' },
    start: { which: 0, seen: 0, weak: 0, best: 0 },
    controls: [
      { kind: 'pick', key: 'which', label: '🔋 Which battery is joined?', options: CELLS.map(([n]) => n) },
      { kind: 'pick', key: 'weak', label: '😴 Which one is nearly empty?', options: ['?', 'A', 'B', 'C'], when: (s) => s.seen === 15 },
      { kind: 'pick', key: 'best', label: '🚨 Which one goes into the smoke alarm?', options: ['?', 'A', 'B', 'C'], when: (s) => s.seen === 15 },
    ],
    step: (s, _dt, p) => (p.amps > 0.001 ? { seen: s.seen | (1 << s.which) } : {}),
    wire: (s) => ({ volts: CELLS[s.which][1], ohms: CELLS[s.which][2] }),
    say: (s, v) => !v.running ? 'Press ▶ Start. Then the battery has to work.' : v.amps > 0.001 ? `${CELLS[s.which][0]} works now. Its rest voltage was ${CELLS[s.which][1]} V. What does the meter show while it works?` : 'No electricity flows. Is the loop closed?',
    draw: (s, v) => <><Place is="room" floor={196} /><rect x={20} y={150} width={166} height={58} rx={6} fill="#b45309" stroke="#1e293b" strokeWidth={3} /><T x={103} y={186} size={13} color="#fff">old batteries</T>
      {CELLS.map(([n], i) => i !== s.which && <g key={n} transform={`translate(${40 + i * 38} 122)`}><rect width={28} height={44} rx={4} fill="#475569" stroke="#1e293b" strokeWidth={2} /><T x={14} y={28} size={i ? 14 : 11} color="#fff">{i ? 'ABC'[i - 1] : 'new'}</T></g>)}
      <rect x={232} y={92} width={56} height={96} rx={8} fill={s.which ? '#475569' : '#16a34a'} stroke="#1e293b" strokeWidth={3} /><rect x={248} y={82} width={24} height={11} fill="#94a3b8" stroke="#1e293b" strokeWidth={2} /><T x={260} y={146} size={22} color="#fff">{s.which ? 'ABC'[s.which - 1] : 'new'}</T>
      <Line path={[[260, 82], [260, 50], [350, 50], [350, 208], [260, 208], [260, 190]]} color="#1e293b" />{v.amps > 0.001 && <Flow path={[[260, 82], [260, 50], [350, 50], [350, 208], [260, 208], [260, 190]]} t={s.t} n={Math.max(2, Math.round(v.amps * 500))} speed={0.15} />}<rect x={338} y={100} width={24} height={54} rx={5} fill="#d6c7a1" stroke="#1e293b" strokeWidth={2} />
      <Tag x={118} y={40}>{`resting: ${CELLS[s.which][1]} V`}</Tag><T x={118} y={74} size={13}>{v.amps > 0.001 ? 'working: read your voltmeter!' : ''}</T></>,
    model: 'Real old batteries behave the same. The numbers here are rounded.',
  },
  wire: ['Join the battery to the resistor, in a closed loop', 'Add the Battery from the box 🔋 and a resistor. Wire battery + → resistor → battery −. The resistor is the work that the battery must do.', (s) => now(s.facts, 'eyeWired')],
  metered: ['Measure the battery while it works', 'Tap the voltmeter. Put one probe on + and the other on − of the battery. Then press ▶ Start.'],
  tests: [
    ['Measure all four batteries at work', 'In 🔬 Experiment: choose one battery after the other, and write down what the meter shows.', (s) => s.seen === 15],
    ['Which one is nearly empty?', 'In 🔬 Experiment: the voltage of a tired battery falls a lot when it must work. Choose its letter.', (s) => s.weak === 2],
    ['Which one may go into the smoke alarm?', 'In 🔬 Experiment: an alarm needs the strongest one. Choose the battery that stays nearly at 9 V.', (s) => s.weak === 2 && s.best === 3],
  ],
  learn: [
    ['A battery has a narrow door inside', 'All the electricity must go through the battery itself. In an old battery this way gets narrow. At rest nobody notices. At work a part of the voltage is lost inside.', { which: 2, seen: 15 }],
    ['Rest against work', 'Battery B showed 8.9 V at rest, but only about 3 V at work. Battery C stayed near 9 V. The bigger the fall, the older the battery.', { which: 3, seen: 15 }],
    ['Your phone knows it too', 'A phone that switches off at 20% in the cold has such a tired battery. Garages test a car battery the same way: they let it work hard and watch the voltage.', { which: 1, seen: 15 }],
  ],
  ask: [
    ['A battery shows 9 V at rest and 4 V at work. What do you think?', ['It is nearly empty', 'It is new', 'The meter is broken'], 0, 'More than half of its push is lost inside.'],
    ['Why does a torch get dark, but brighter again after a rest?', ['The tired battery recovers a little', 'The lamp gets colder', 'The wire grows'], 0, 'At rest the battery can recover a little. It is still old.'],
    ['Two batteries show the same voltage at rest. Are they equally good?', ['You cannot know before they work', 'Yes, always', 'No, never'], 0, 'Only work shows the difference.'],
  ],
  explore: ['Use a bigger resistor. Does battery B look better now? Why?', 'Look for the date on batteries at home. Which is the oldest?', 'Where do old batteries go in your town? They do not belong in the dustbin.'],
  rounds: [{ play: [{ secs: 0.5 }, { which: 1, secs: 0.5 }, { which: 2, secs: 0.5 }, { which: 3, secs: 0.5 }, { weak: 2, secs: 0.3 }, { best: 3, secs: 0.3 }] }],
})

const PEOPLE = [['Riya sits and reads', 72, '🧒'], ['Grandfather sleeps', 54, '👴'], ['Arjun after football', 132, '🏃']] as const
const BEATS = ['?', '54', '72', '96', '132']
const RIGHT = [2, 1, 4]
const blood = (s: LabState) => heartWave(PEOPLE[s.who][1], s.t)
export const HEART = secret({
  id: 'secret-heart',
  title: '🕵️ Feel a heartbeat with only light',
  parts: ['battery', 'lab', 'resistor'],
  plans: [bat, { roles: { x: { type: 'lab' }, r: { type: 'resistor', ohms: 10000 } }, nets: [['bat.pos', 'x.a'], ['x.b', 'r.a'], ['r.b', 'bat.neg']] }],
  lab: {
    part: { name: 'Light eye', emoji: '👁️', help: 'A light sensor in a small dark box. A lamp shines on it, and a finger fits in between.' },
    cell: false, meter: ['lab.b', 'battery.neg'],
    problem: 'You want to count a heartbeat. But you have no Arduino and no doctor’s tool. You have a lamp, a light sensor, a battery and a voltmeter.',
    guess: { question: 'how can light feel a heart?', options: ['Blood swallows light, and each beat brings more blood', 'The heart shines', 'Light makes a sound in the finger'], answer: 0, why: 'Hold a torch behind your finger in the dark: it glows red. With every beat a little more blood comes, and a little less light gets through.' },
    start: { who: 0, finger: 0, timer: 0, was: 0, left: 0, done: 0, last: 0, beats: 0 },
    controls: [
      { kind: 'toggle', key: 'finger', label: '☝️ Put the finger between lamp and eye', on: '☝️ The finger is in. Take it out' },
      { kind: 'pick', key: 'who', label: 'Whose finger?', options: PEOPLE.map(([n]) => n) },
      { kind: 'tap', key: 'timer', label: '⏱️ Start the 10 seconds, and count', when: (s) => s.finger > 0 },
      { kind: 'pick', key: 'beats', label: '❤️ Beats in a minute, about', options: BEATS, when: (s) => s.done > 0 },
    ],
    step: (s, dt) => {
      if (s.who !== s.last || !s.finger) return { last: s.who, left: 0, done: 0, beats: 0, was: s.timer }
      if (s.timer !== s.was) return { was: s.timer, left: 10, done: 0, beats: 0 }
      const left = Math.max(0, s.left - dt)
      return { left, done: s.left > 0 && left === 0 ? 1 : s.done }
    },
    wire: (s) => ({ ohms: s.finger ? 12000 + ((blood(s) - 0.35) / 0.5) * 18000 : 2000 }),
    say: (s, v) => !v.running ? 'Press ▶ Start and look at the voltmeter.' : !s.finger ? 'The way is free. Much light falls on the eye, and the voltage stands still.' : s.left > 0 ? 'Count! Each time the voltage falls and comes back is one beat.' : s.done ? (s.beats ? (s.beats === RIGHT[s.who] ? 'Yes, that fits!' : 'That does not fit. Count again, then multiply by 6.') : 'Time is over. Multiply your number by 6.') : 'The voltage moves! Start the 10 seconds and count how often it falls.',
    draw: (s, v) => <><Place is="dark" floor={240} /><E e="🔦" x={70} y={120} size={52} turn={45} />{[-20, 0, 20].map((d) => <Line key={d} path={[[106, 120 + d / 2], [s.finger ? 186 : 292, 120 + d]]} color="#fde047" w={6} />)}
      {s.finger > 0 && <><rect x={186} y={52} width={44} height={138} rx={22} fill={`rgb(${Math.round(190 + blood(s) * 50)} ${Math.round(120 - blood(s) * 70)} 90)`} stroke="#7c2d12" strokeWidth={3} />{[-14, 0, 14].map((d) => <Line key={d} path={[[232, 120 + d], [292, 120 + d]]} color="#f87171" w={Math.max(1, 6 - blood(s) * 5.5)} />)}</>}
      <rect x={292} y={88} width={56} height={64} rx={8} fill="#0e7490" stroke="#e2e8f0" strokeWidth={2} /><E e="👁️" x={320} y={120} size={32} /><E e={PEOPLE[s.who][2]} x={40} y={36} size={36} /><T x={66} y={40} size={13} color="#fff" anchor="start">{PEOPLE[s.who][0]}</T>
      <Tag x={330} y={36} color={s.left > 0 ? '#fde047' : '#fff'}>{s.left > 0 ? `⏱ ${s.left.toFixed(1)} s` : s.done ? '⏱ over!' : '⏱ 10 s'}</Tag>{!v.running && <T x={200} y={222} color="#fff">Press Start</T>}</>,
    model: 'In a real circuit the voltage moves much less. Real heartbeat sensors make the small change bigger.',
  },
  wire: ['Battery + → light eye → resistor → battery −', 'Wire battery + → one leg of the Light eye 👁️, its other leg → resistor (10,000 Ω), resistor → battery −. That is the light divider you know.', (s) => now(s.facts, 'labDivider')],
  metered: ['Measure between the light eye and battery −', 'Tap the voltmeter. Put one probe where the light eye and the resistor meet, and the other on battery −.'],
  tests: [
    ['Riya: how fast does her heart beat?', 'In 🔬 Experiment: put the finger in, start the 10 seconds and count. Your number × 6 = beats in a minute.', (s) => s.who === 0 && s.beats === RIGHT[0] && !!s.done],
    ['Grandfather sleeps', 'In 🔬 Experiment: choose grandfather and count again.', (s) => s.who === 1 && s.beats === RIGHT[1] && !!s.done],
    ['Arjun after football', 'In 🔬 Experiment: choose Arjun. Be quick, his heart is fast!', (s) => s.who === 2 && s.beats === RIGHT[2] && !!s.done],
  ],
  learn: [
    ['Your finger is a window', 'Light can go through a finger. Each beat pushes blood in, the blood swallows a part of the light, and your voltage falls. Then the blood flows on, and the voltage comes back.', { finger: 1 }],
    ['10 seconds are enough', 'You counted only 10 seconds and multiplied by 6, because a minute has 6 × 10 seconds. Nurses often count 15 or 30 seconds in the same way.', { finger: 1, who: 1, last: 1 }],
    ['In every hospital', 'The small clip on a patient’s finger does this. It uses two colours of light. With two colours it can also see how much oxygen is in the blood!', { finger: 1, who: 2, last: 2 }],
  ],
  ask: [
    ['You count 15 falls in 10 seconds. How many beats a minute?', ['90', '15', '150'], 0, '15 × 6 = 90.'],
    ['Why does the voltage fall with each beat?', ['Less light gets through the finger', 'The battery gets tired', 'The finger gets longer'], 0, 'More blood swallows more light.'],
    ['Whose heart beats slowest?', ['A person who sleeps', 'A person who runs', 'All the same'], 0, 'A resting body needs less oxygen.'],
  ],
  explore: ['Count your own heart: two fingers on your wrist, 10 seconds, × 6.', 'Jump 20 times and count again. How long until it is slow again?', 'Put your finger over the light of a phone in a dark room. What colour do you see?'],
  rounds: [{ play: [{ finger: 1, secs: 0.3 }, { timer: 1, secs: 10.5 }, { beats: 2, secs: 0.3 }, { who: 1, secs: 0.3 }, { timer: 2, secs: 10.5 }, { beats: 1, secs: 0.3 }, { who: 2, secs: 0.3 }, { timer: 3, secs: 10.5 }, { beats: 4, secs: 0.3 }] }],
})

const two = (type: 'labmod2', a: string, b: string) => ({ roles: { x: { type } }, nets: [['x.vcc', 'B.PWR'], ['x.gnd', 'B.GND'], ['x.out', `B.${a}`], ['x.out2', `B.${b}`]] })
const STORMS = [['Over the lake', 680], ['Over the next village', 2040], ['Behind the hill', 3060]] as const
const FLASH = 0.3 // seconds of light; the sound starts when it ends
const late = (s: LabState) => STORMS[s.storm][1] / 340 + FLASH
export const LIGHTNING = secret({
  id: 'secret-lightning',
  title: '🕵️ How far away is the lightning?',
  parts: ['arduino', 'labmod2'],
  plans: [uno, two('labmod2', 'D2', 'D3')],
  lab: {
    part: { name: 'Storm ears and eyes', emoji: '⛈️', help: 'FLASH goes HIGH when it sees lightning. THUNDER goes HIGH when it hears the thunder.' },
    cell: false, module: 2, legs: ['VCC', 'GND', 'FLASH', 'THUNDER'],
    problem: 'Clouds over the school sports field. There is lightning somewhere. Is it near or far? The teacher must decide: play on, or run inside?',
    guess: { question: 'lightning and thunder start together. Why do you hear the thunder later?', options: ['Sound is much slower than light', 'The thunder starts later', 'The clouds hold it back'], answer: 0, why: 'You see light at once. Sound needs about 3 seconds for every kilometre.' },
    start: { storm: 0, zap: 0, was: 0, since: 99, last: 0, km: 0 },
    controls: [
      { kind: 'pick', key: 'storm', label: 'Where is the storm?', options: STORMS.map(([n]) => n) },
      { kind: 'tap', key: 'zap', label: '⚡ Lightning!', when: (s) => s.since > late(s) + 1.2 },
      { kind: 'pick', key: 'km', label: 'How far is the storm behind the hill?', options: ['?', 'about 1 km', 'about 3 km', 'about 6 km'], when: (s) => s.storm === 2 },
    ],
    fresh: () => ({ since: 99, km: 0 }),
    step: (s, dt) => (s.storm !== s.last ? { last: s.storm, since: 99, km: 0, was: s.zap } : s.zap !== s.was ? { was: s.zap, since: 0 } : { since: s.since + dt }),
    wire: (s) => ({ ...GAP, outs: [s.since < FLASH ? 1 : 0, s.storm === s.last && s.since > late(s) && s.since < late(s) + 0.5 ? 1 : 0] }) /* (a storm just chosen has no thunder yet) */,
    say: (s) => s.since > 60 ? 'Choose a storm, then tap “Lightning!”.' : s.since < 0.3 ? 'FLASH! Your code starts to count.' : s.since < late(s) ? 'Quiet … the sound is still on its way.' : s.since < late(s) + 1 ? 'BOOOM! Your code stops and calculates.' : s.storm === 2 ? 'Nobody can see this storm. But your code knows how far it is. Choose it.' : `It was ${STORMS[s.storm][1]} metres away. Did your code say about the same?`,
    draw: (s) => { const X = [180, 276, 356][s.storm]; const d = Math.min(1, Math.max(0, s.since - FLASH) / (late(s) - FLASH)); const sx = X + (52 - X) * d; return <><Place is="storm" floor={196} />{s.since < FLASH && <rect width={400} height={240} fill="#fef9c3" opacity={0.7} />}
      <E e="🌧️" x={X} y={54} size={62} />{s.since < 0.5 && <E e="⚡" x={X} y={120} size={60} />}<path d="M290 200Q350 110 400 140V200Z" fill="#1c1917" opacity={s.storm === 2 ? 1 : 0.5} /><E e="🏫" x={52} y={166} size={52} />
      {s.since > FLASH && d < 1 && [0, 12, 24].map((k) => <path key={k} d={`M${sx + k} 126q-14 24 0 48`} stroke="#fde047" strokeWidth={4} fill="none" opacity={1 - k / 40} />)}{d >= 1 && s.since < late(s) + 1 && <E e="💥" x={96} y={120} size={44} />}
      <Tag x={X > 300 ? 300 : X} y={18}>{s.storm === 2 ? '? metres' : `${STORMS[s.storm][1]} metres`}</Tag></> },
    model: 'If the thunder comes within 30 seconds, go inside. That is the rule for safety. Do not stand under a tree!',
  },
  wire: ['Power the storm sensor: FLASH → 2, THUNDER → 3', 'Add the Arduino and the Storm ears and eyes ⛈️. VCC → 5V, GND → GND, FLASH → pin 2, THUNDER → pin 3.', (s) => now(s.facts, 'powered:labmod2')],
  code: { label: 'Code: measure the time, then × 0.34', hint: 'millis() is the clock of the board. It counts thousandths of a second. Make a box: long start = 0; If pin 2 is HIGH (flash), start = millis(); If pin 3 is HIGH (thunder), print (millis() - start) * 0.34 and wait 1 second. Sound flies 0.34 metres in a thousandth of a second.', words: ['digitalRead', 'millis', 'if', 'Serial.println'] },
  tests: [
    ['The storm over the lake', 'Press ▶ Start. In 🔬 Experiment: tap “Lightning!”. After the thunder your code says about 680 metres.', (s, v) => s.storm === 0 && s.since > late(s) + 0.5 && s.since < 60 && said(v, 680, 120)],
    ['The storm over the next village', 'In 🔬 Experiment: choose the next village and tap “Lightning!”.', (s, v) => s.storm === 1 && s.since > late(s) + 0.5 && s.since < 60 && said(v, 2040, 160)],
    ['The storm that nobody can see', 'In 🔬 Experiment: choose “Behind the hill”, tap “Lightning!”, read the number and choose the distance.', (s, v) => s.storm === 2 && s.km === 2 && said(v, 3060, 200)],
  ],
  learn: [
    ['A race between light and sound', 'Light flies to you at once. Sound needs 3 seconds for a kilometre. The longer you wait for the thunder, the farther away the storm is.', { storm: 1, last: 1, since: 3 }],
    ['You can do it without any board', 'See the flash, and count the seconds until the thunder. Divide by 3. That is the distance in kilometres. 9 seconds = 3 kilometres.', { storm: 0, since: 1 }],
    ['30 seconds: go inside', 'Lightning can strike 10 kilometres away from its cloud. So if you count less than 30 seconds, go into a house or a car. Wait there half an hour after the last thunder.', { storm: 2, last: 2, since: 5 }],
  ],
  ask: [
    ['Flash … 6 seconds … thunder. How far is the storm?', ['2 kilometres', '6 kilometres', '20 kilometres'], 0, '6 ÷ 3 = 2.'],
    ['Flash and thunder come together. What does that mean?', ['The storm is right above you', 'The storm is over', 'The storm is far away'], 0, 'The sound had no way to go.'],
    ['Where are you safe in a thunderstorm?', ['In a house or a car', 'Under a big tree', 'In the middle of a field'], 0, 'Lightning likes the highest thing. Trees and people in a field are dangerous places.'],
  ],
  explore: ['Let an LED warn when the storm is nearer than 1000 metres.', 'In the next storm, sit at a window, count and divide by 3.', 'Is the storm coming or going? Count three times and compare.'],
  rounds: [{ sketch: `long start = 0;

void setup() {
  pinMode(2, INPUT);
  pinMode(3, INPUT);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(2) == HIGH) {
    start = millis();
  }
  if (digitalRead(3) == HIGH) {
    Serial.println((millis() - start) * 0.34);
    delay(1000);
  }
  delay(10);
}
`, play: [{ secs: 0.5 }, { zap: 1, secs: 6 }, { storm: 1, secs: 0.5 }, { zap: 2, secs: 10 }, { storm: 2, secs: 0.5 }, { zap: 3, secs: 12 }, { km: 2, secs: 0.5 }] }],
})

const DOORS = [['All doors are shut', 0, ''], ['Front door', 250, 'front'], ['Kitchen door', 450, 'kitchen'], ['Garden door', 650, 'garden'], ['Roof door', 850, 'roof']] as const
const PLAN = [3, 1, 4, 2]
const doorNow = (s: LabState) => (s.night ? PLAN[Math.floor(s.night - 1) % PLAN.length] : s.door)
export const WIRE = secret({
  id: 'secret-wire',
  title: '🕵️ One wire watches four doors',
  parts: ['arduino', 'labmod'],
  plans: [uno, module3('x', 'labmod', 'A0')],
  lab: {
    part: { name: 'Door wire', emoji: '🚪', help: 'One single wire runs past four doors. At each door sits a different resistor. OUT gives another number for each open door.' },
    cell: false, module: 1,
    problem: 'A house has four doors. Four alarms would need four wires through the whole house. The electrician has only ONE wire. The family still wants to know which door is open.',
    guess: { question: 'can one wire tell which of four doors is open?', options: ['Yes, each door makes its own number', 'No, one wire can only say on or off', 'Only if the doors ring'], answer: 0, why: 'analogRead knows 1024 different numbers. Each door changes the number in its own way.' },
    start: { door: 0, night: 0, who: 0, same: 0, was: 0 },
    controls: [
      { kind: 'pick', key: 'door', label: '🚪 Open a door', options: DOORS.map(([n]) => n), when: (s) => !s.night },
      { kind: 'tap', key: 'night', label: '🌙 Night: somebody opens a door' },
      { kind: 'pick', key: 'who', label: 'Which door is open now?', options: ['?', 'Front', 'Kitchen', 'Garden', 'Roof'], when: (s) => s.night > 0 },
    ],
    fresh: () => ({ night: 0, who: 0, door: 0 }),
    step: (s, dt) => { const d = doorNow(s) + s.night * 10; return d !== s.was ? { was: d, same: 0, who: 0 } : { same: s.same + dt } },
    wire: (s) => ({ ...GAP, outs: [DOORS[doorNow(s)][1] / 1023] }),
    say: (s) => s.night ? (s.who ? (s.who === doorNow(s) ? 'Right! Your wire knew it.' : 'No, that door is shut. Look at the word in the Serial Monitor.') : 'It is dark. A door is open. Which one does your code say?') : s.door ? `The ${DOORS[s.door][0].toLowerCase()} is open. Which number comes? Which word do you print?` : 'All doors are shut. The number is near 0.',
    draw: (s) => { const d = doorNow(s); const dark = s.night > 0; return <><Place is={dark ? 'night' : 'day'} floor={210} /><polygon points="30,72 200,20 370,72" fill="#b45309" stroke="#1e293b" strokeWidth={3} /><rect x={46} y={72} width={308} height={138} fill={dark ? '#334155' : '#fef3c7'} stroke="#1e293b" strokeWidth={3} />
      {DOORS.slice(1).map(([n], i) => { const open = !dark && d === i + 1; const x = 64 + i * 74; return <g key={n}><rect x={x} y={112} width={46} height={74} fill={open ? '#0f172a' : '#92400e'} stroke="#1e293b" strokeWidth={3} />{open && <path d={`M${x} 112l-16 12v62l16 0Z`} fill="#b45309" stroke="#1e293b" strokeWidth={2} />}<T x={x + 23} y={204} size={11} color={dark ? '#fff' : '#1e293b'}>{n.split(' ')[0]}</T><rect x={x + 12} y={92} width={22} height={9} rx={3} fill={['#f87171', '#fbbf24', '#4ade80', '#60a5fa'][i]} stroke="#1e293b" strokeWidth={1.5} /></g> })}
      <Line path={[[56, 97], [344, 97]]} color="#ea580c" w={3} /><T x={200} y={62} size={12} color="#fff">one single wire</T>{dark && <T x={200} y={156} size={30} color="#fff">?</T>}</> },
  },
  wire: ['Power the door wire (OUT → A0)', 'Add the Arduino and the Door wire 🚪. VCC → 5V, GND → GND, OUT → A0.', (s) => now(s.facts, 'powered:labmod')],
  code: { label: 'Code: turn the number into a word', hint: 'first open each door and look at the number: about 250, 450, 650 and 850. Then ask from big to small: if (v > 750) print "roof", else if (v > 550) "garden", else if (v > 350) "kitchen", else if (v > 150) "front", else "shut".', words: ['analogRead', 'if', 'else', 'Serial.println'] },
  tests: [
    ['Open the kitchen door: your code says kitchen', 'Press ▶ Start. In 🔬 Experiment: open the kitchen door.', (s, v) => !s.night && s.door === 2 && s.same > 0.6 && now(v.facts, 'saidWord:kitchen')],
    ['The roof door', 'In 🔬 Experiment: open the roof door. Nobody would look there!', (s, v) => !s.night && s.door === 4 && s.same > 0.6 && now(v.facts, 'saidWord:roof')],
    ['Night: say which door is open', 'In 🔬 Experiment: tap “Night”. Read the word in the Serial Monitor and choose the door.', (s, v) => s.night > 0 && s.who === doorNow(s) && now(v.facts, `saidWord:${DOORS[doorNow(s)][2]}`)],
  ],
  learn: [
    ['A number can carry a name', 'Every door has its own resistor. So every open door gives its own number on the same wire. Your code turns the number back into a word.', { door: 2 }],
    ['From big to small', 'Your code asks first: bigger than 750? Then 550? The first yes wins, and else skips the rest. In the wrong order, 850 would already be bigger than 150, and everything would be “front”.', { door: 4 }],
    ['In every car', 'The buttons on the steering wheel of a car work like this: many buttons, one wire. Less copper, less weight, less to break.', { door: 1 }],
  ],
  ask: [
    ['The number is 640. Which door is open?', ['The garden door', 'The front door', 'The roof door'], 0, '640 is between 550 and 750.'],
    ['Why not use 400 and 410 for two doors?', ['They are too near: a small wobble mixes them up', 'The Arduino cannot count to 410', '410 is not allowed'], 0, 'Real numbers always wobble a little. So leave space between them.'],
    ['Why ask for the biggest number first?', ['850 is also bigger than 150', 'Big numbers are faster', 'It makes no difference'], 0, 'The first if that is true wins.'],
  ],
  explore: ['Count how often a door was opened today.', 'What happens if the wire is cut? Which number would show it?', 'Build a real one: 4 buttons, 4 different resistors, one wire to A0.'],
  rounds: [{ sketch: `void setup() {
  Serial.begin(9600);
}

void loop() {
  int v = analogRead(A0);
  if (v > 750) {
    Serial.println("roof");
  } else if (v > 550) {
    Serial.println("garden");
  } else if (v > 350) {
    Serial.println("kitchen");
  } else if (v > 150) {
    Serial.println("front");
  } else {
    Serial.println("shut");
  }
  delay(300);
}
`, play: [{ secs: 0.5 }, { door: 2, secs: 1.5 }, { door: 4, secs: 1.5 }, { night: 1, secs: 1.5 }, { who: 3, secs: 0.5 }] }],
})

const MASSES = [['Water bag', 1, '💧'], ['Tool box', 4, '🧰'], ['Moon rock', 9, '🌑']] as const
export const SHAKE = secret({
  id: 'secret-shake',
  title: '🕵️ Weigh things where nothing has weight',
  parts: ['arduino', 'labmod'],
  plans: [uno, module3('x', 'labmod', 'D2')],
  lab: {
    part: { name: 'Swing sensor', emoji: '↔️', help: 'It looks at a box that swings on a spring. OUT is HIGH while the box is on the right side.' },
    cell: false, module: 1,
    problem: 'In a space station everything floats. A scale shows 0 for an elephant and 0 for a mouse. But the astronauts must know how heavy things are.',
    guess: { question: 'a light box and a heavy box swing on the same spring. Which swings slower?', options: ['The heavy box', 'The light box', 'Both are the same'], answer: 0, why: 'A heavy thing is hard to push and hard to stop. That is true in space too.' },
    start: { thing: 0, push: 0, was: 0, x: 0, swing: 0, last: 0, kg: 0 },
    controls: [
      { kind: 'pick', key: 'thing', label: 'What is in the box?', options: MASSES.map(([n]) => n) },
      { kind: 'tap', key: 'push', label: '👉 Push the box' },
      { kind: 'pick', key: 'kg', label: 'How heavy is the moon rock?', options: ['?', '3 kg', '6 kg', '9 kg'], when: (s) => s.thing === 2 },
    ],
    step: (s, dt) => (s.thing !== s.last ? { last: s.thing, swing: 0, x: 0, kg: 0, was: s.push } : s.push !== s.was ? { was: s.push, swing: 1, x: 0 } : { x: s.swing ? s.x + dt : 0 }),
    wire: (s) => ({ ...GAP, outs: [s.swing && Math.sin((2 * Math.PI * s.x) / Math.sqrt(MASSES[s.thing][1])) > 0 ? 1 : 0] }),
    say: (s) => !s.swing ? 'The box floats and stands still. Push it!' : s.x < 2.2 * Math.sqrt(MASSES[s.thing][1]) ? 'It swings. Your code needs two full swings.' : s.thing === 2 ? 'How heavy is the rock? Read your code and choose.' : `This is ${MASSES[s.thing][1]} kg. What does your code say?`,
    draw: (s) => { const dx = s.swing ? Math.sin((2 * Math.PI * s.x) / Math.sqrt(MASSES[s.thing][1])) * 62 : 0; const x = 220 + dx; const size = 44 + MASSES[s.thing][1] * 3; return <><Place is="space" floor={240} /><rect x={20} y={54} width={360} height={146} rx={40} fill="#e2e8f0" opacity={0.14} stroke="#94a3b8" strokeWidth={3} /><E e="🌍" x={52} y={34} size={42} /><E e="👩‍🚀" x={350} y={116 + Math.sin(s.t) * 6} size={48} />
      <rect x={36} y={92} width={12} height={72} fill="#94a3b8" /><polyline points={Array.from({ length: 21 }, (_, i) => `${48 + ((x - size / 2 - 48) * i) / 20},${128 + (i % 2 ? 10 : -10) * (i > 0 && i < 20 ? 1 : 0)}`).join(' ')} fill="none" stroke="#cbd5e1" strokeWidth={4} />
      <rect x={x - size / 2} y={128 - size / 2} width={size} height={size} rx={6} fill="#f59e0b" stroke="#1e293b" strokeWidth={3} /><T x={x} y={134} size={s.thing === 2 ? 16 : 13}>{s.thing === 2 ? '?' : `${MASSES[s.thing][1]} kg`}</T><Line path={[[220, 74], [220, 184]]} color="#fca5a5" w={2} dash="5 5" /><Tag x={200} y={220}>{MASSES[s.thing][0]}</Tag></> },
    model: 'We chose the spring so that 1 kg needs 1 second for a swing. A real spring needs one test with a known weight first.',
  },
  wire: ['Power the swing sensor (OUT → pin 2)', 'Add the Arduino and the Swing sensor ↔️. VCC → 5V, GND → GND, OUT → pin 2.', (s) => now(s.facts, 'powered:labmod')],
  code: { label: 'Code: time one swing, then time × time', hint: 'a new swing begins when pin 2 changes from LOW to HIGH. Then: float T = (millis() - start) / 1000.0; Print T * T, that is the weight in kg. And start = millis(); for the next swing.', words: ['digitalRead', 'millis', 'if', 'Serial.println'] },
  tests: [
    ['The water bag: 1 kg', 'Press ▶ Start. In 🔬 Experiment: push the box and wait for two swings.', (s, v) => s.thing === 0 && s.x > 2.2 && said(v, 1, 0)],
    ['The tool box: 4 kg', 'In 🔬 Experiment: choose the tool box and push it.', (s, v) => s.thing === 1 && s.x > 4.2 && said(v, 4, 0)],
    ['How heavy is the moon rock?', 'In 🔬 Experiment: choose the moon rock and push it. Read your code, then choose the weight.', (s, v) => s.thing === 2 && s.x > 6.2 && s.kg === 3 && said(v, 9, 1)],
  ],
  learn: [
    ['Heavy things are lazy', 'A scale needs the Earth to pull things down. A spring does not. A heavy thing starts slowly and stops slowly, also in space. This laziness is called inertia.', { thing: 2, last: 2, swing: 1, x: 1 }],
    ['Time × time', 'The box with 4 kg needs 2 seconds, not 4. The rock with 9 kg needs 3. So the weight grows with time × time. That is why your code multiplies T by T.', { thing: 1, last: 1, swing: 1, x: 1 }],
    ['Astronauts do it every month', 'They sit on a chair with a spring, swing to and fro, and a computer measures the time. So doctors know if they lose muscles in space.', { thing: 0, swing: 1, x: 1 }],
  ],
  ask: [
    ['A box needs 5 seconds for one swing. How heavy is it here?', ['25 kg', '5 kg', '10 kg'], 0, '5 × 5 = 25.'],
    ['Why does a bathroom scale not work in space?', ['Nothing presses on it', 'It is too cold', 'The battery is empty'], 0, 'Everything floats, so nothing pushes down.'],
    ['When does your code start to count a new swing?', ['When LOW changes to HIGH', 'All the time while it is HIGH', 'When you push Start'], 0, 'This change happens once in each swing.'],
  ],
  explore: ['Count 5 swings and divide the time by 5. Why is that more exact?', 'Hang a bag on a rubber band and let it bounce. Put more in. Does it get slower?', 'What would an elephant of 4000 kg need for one swing here?'],
  rounds: [{ sketch: `long start = 0;
int before = LOW;

void setup() {
  pinMode(2, INPUT);
  Serial.begin(9600);
}

void loop() {
  int now = digitalRead(2);
  if (now == HIGH && before == LOW) {
    float T = (millis() - start) / 1000.0;
    Serial.println(T * T);
    start = millis();
  }
  before = now;
  delay(10);
}
`, play: [{ secs: 0.5 }, { push: 1, secs: 4 }, { thing: 1, secs: 0.5 }, { push: 2, secs: 8 }, { thing: 2, secs: 0.5 }, { push: 3, secs: 12 }, { kg: 3, secs: 0.5 }] }],
})

// ---------- more than one sensor ----------
const CAR = [
  { name: 'Empty car in the sun', temp: 48, move: 0, cry: 0 },
  { name: 'Child sleeps, cool evening', temp: 24, move: 1, cry: 0 },
  { name: 'Child sleeps in the hot car', temp: 48, move: 1, cry: 0 },
  { name: 'Baby cries in the hot car', temp: 46, move: 0, cry: 1 },
]
export const HOTCAR = secret({
  id: 'secret-hotcar',
  title: '🕵️ A child is forgotten in a hot car',
  parts: ['arduino', 'pir', 'sound', 'temp', 'buzzer'],
  plans: [uno, module3('p', 'pir', 'D7'), module3('m', 'sound', 'D4'), module3('t', 'temp', 'A0'), buzzerOn('D8')],
  lab: {
    part: { name: 'Parked car', emoji: '🚗', help: '' }, cell: false, noPart: true, alive: 8, lit: (s) => s.what >= 2,
    problem: 'A car stands in the sun. In 20 minutes it is over 45 °C inside. Every year children are forgotten in cars. The car should call for help, but not when it is empty.',
    guess: { question: 'which sensor alone is enough for this alarm?', options: ['None of them: it needs more than one', 'The temperature sensor', 'The motion sensor'], answer: 0, why: 'A hot empty car is no danger. A child in a cool car is no danger. Only both together are.' },
    start: { ...CASES }, controls: [{ kind: 'pick', key: 'what', label: '🚗 What happens?', options: CAR.map((c) => c.name) }], step: caseStep, wire: () => GAP,
    room: (s) => ({ temp: CAR[s.what].temp, motion: !!CAR[s.what].move, sound: CAR[s.what].cry }),
    say: (s, v) => v.on ? (s.what >= 2 ? 'Help comes in time!' : 'The alarm rings, but nobody is in danger. People will soon stop listening to it.') : s.what >= 2 ? 'The child is in danger, and the car says nothing!' : 'Nobody is in danger. Quiet is right.',
    draw: (s, v) => { const c = CAR[s.what]; const hot = c.temp > 35; return <><Place is={hot ? 'day' : 'night'} floor={184} />{hot && <circle cx={352} cy={42} r={24} fill="#facc15" />}<rect y={184} width={400} height={56} fill="#64748b" />
      <path d="M50 176v-46q4-14 34-18l50-54h120l56 54q42 4 44 26v38z" fill={hot ? '#f97316' : '#3b82f6'} stroke="#1e293b" strokeWidth={4} /><path d="M104 112l38-42h46v42zM200 70h48l44 42h-92z" fill="#e0f2fe" stroke="#1e293b" strokeWidth={2} /><circle cx={112} cy={180} r={24} fill="#1e293b" /><circle cx={290} cy={180} r={24} fill="#1e293b" />
      {c.move > 0 && <E e="👧" x={236} y={94 + Math.sin(s.t * 2) * 2} size={34} />}{c.cry > 0 && <><E e="👶" x={236} y={94} size={32} /><E e="💢" x={266} y={78} size={18} /></>}<Tag x={60} y={34}>{`${c.temp} °C`}</Tag>{v.on && <><E e="🚨" x={196} y={42} size={32} /><E e="🏃" x={28} y={156} size={36} flip /></>}</> },
    model: 'Real cars use radar to find even a sleeping child that does not move. Never leave anybody in a parked car.',
  },
  wire: ['Wire motion (7), sound (4), temperature (A0) and the buzzer (8)', 'All three sensors: VCC → 5V, GND → GND. Motion OUT → pin 7, sound OUT → pin 4, temperature OUT → A0. Buzzer: + → pin 8, − → GND.', (s) => now(s.facts, 'powered:pir', 'powered:sound', 'powered:temp', 'buzzerWired')],
  code: { label: 'Code: hot AND (motion OR sound)', hint: 'temperature: float t = (analogRead(A0) * 5.0 / 1023 - 0.5) * 100; Then: if (t > 35 && (digitalRead(7) == HIGH || digitalRead(4) == HIGH)) switch pin 8 on. Else off. && means and, || means or.', words: ['analogRead', 'digitalRead', 'if', 'digitalWrite'] },
  tests: [
    ['An empty hot car stays quiet', 'In 🔬 Experiment: choose the empty car. No alarm for 2 seconds.', (s) => silent(s, 0)],
    ['A child on a cool evening: quiet', 'In 🔬 Experiment: choose the cool evening.', (s) => silent(s, 1)],
    ['A sleeping child in the hot car: alarm!', 'In 🔬 Experiment: choose the child in the hot car.', (s) => rings(s, 2)],
    ['A crying baby in the hot car: alarm!', 'In 🔬 Experiment: the baby is tied in its seat and does not move. But it cries.', (s) => rings(s, 3)],
  ],
  learn: [
    ['AND and OR', 'Hot AND somebody is there. Somebody is there means: motion OR sound. The brackets ( ) belong to the OR. Your code thinks like a careful person.', { what: 2, was: 2, ring: 1 }],
    ['One sensor cannot know it', 'The temperature sensor does not see a child. The motion sensor does not feel heat. Together they understand the danger.', { what: 0 }],
    ['A car is like a greenhouse', 'Sunlight comes in through the glass, and the heat stays inside. A small gap in the window does not help. So look at the back seat each time you leave a car.', { what: 3, was: 3, ring: 1 }],
  ],
  ask: [
    ['It is 48 °C, nothing moves, and it is quiet. Alarm?', ['No', 'Yes', 'Only at night'], 0, 'Nobody seems to be inside.'],
    ['What does || mean?', ['One of the two is enough', 'Both must be true', 'None may be true'], 0, '|| means or.'],
    ['Why is a wrong alarm bad?', ['People stop believing it', 'It makes the car hotter', 'It is not bad'], 0, 'After ten false alarms nobody looks any more.'],
  ],
  explore: ['Open the windows first: let a servo turn at 35 °C, and ring only at 40.', 'A sleeping baby neither moves nor cries. Which other sensor could find it?', 'Put a thermometer in a parked car (with an adult, and nobody stays inside).'],
  rounds: [{ sketch: `void setup() {
  pinMode(7, INPUT);
  pinMode(4, INPUT);
  pinMode(8, OUTPUT);
}

void loop() {
  float t = (analogRead(A0) * 5.0 / 1023 - 0.5) * 100;
  if (t > 35 && (digitalRead(7) == HIGH || digitalRead(4) == HIGH)) {
    digitalWrite(8, HIGH);
  } else {
    digitalWrite(8, LOW);
  }
  delay(100);
}
`, play: [{ secs: 3 }, { what: 1, secs: 3 }, { what: 2, secs: 2 }, { what: 3, secs: 2 }] }],
})

const DAYS = [['Cool room, 20 °C', 20, 300], ['Hot sports day, 45 °C', 45, 300], ['Cold mountain, 0 °C', 0, 260]] as const
const speedAt = (t: number) => 331.3 + 0.606 * t
export const JUMP = secret({
  id: 'secret-jump',
  title: '🕵️ Who stole 13 centimetres from Riya’s jump?',
  parts: ['arduino', 'distance', 'temp', 'display'],
  plans: [uno, { roles: { d: { type: 'distance' } }, nets: [['d.vcc', 'B.PWR'], ['d.gnd', 'B.GND'], ['d.trig', 'B.D9'], ['d.echo', 'B.D10']] }, module3('t', 'temp', 'A0'), i2c('screen', 'display')],
  lab: {
    part: { name: 'Long jump', emoji: '🏅', help: '' }, cell: false, noPart: true,
    problem: 'Your distance sensor measures the long jump. In the cool school hall Riya jumps exactly 300 cm. On the hot sports day she lands on the same line, but the screen says 287 cm. Who stole the rest?',
    guess: { question: 'why does the same jump look shorter on a hot day?', options: ['Sound flies faster in warm air', 'The sensor melts', 'Riya gets shorter'], answer: 0, why: 'The sensor measures how long its sound flies. In warm air the sound is back earlier. So it seems nearer.' },
    start: { day: 0, was: 0, same: 0 },
    controls: [{ kind: 'pick', key: 'day', label: '🌡️ Where does she jump?', options: DAYS.map(([n]) => n) }],
    step: (s, dt) => (s.day !== s.was ? { was: s.day, same: 0 } : { same: s.same + dt }),
    wire: () => GAP,
    room: (s) => ({ temp: DAYS[s.day][1], distance: (DAYS[s.day][2] * 20000) / speedAt(DAYS[s.day][1]) / 58 }),
    say: (s) => `The measuring tape says ${DAYS[s.day][2]} cm. A simple code would say ${Math.round((DAYS[s.day][2] * 343.4) / speedAt(DAYS[s.day][1]))} cm. And yours?`,
    draw: (s) => { const [, temp, cm] = DAYS[s.day]; const X = 60 + cm; return <><Place is={temp > 30 ? 'day' : temp < 5 ? 'lab' : 'room'} floor={184} /><rect y={184} width={400} height={56} fill="#fcd34d" />{temp > 30 && <circle cx={200} cy={40} r={22} fill="#f59e0b" />}{temp < 5 && <E e="❄️" x={200} y={40} size={36} />}
      <rect x={28} y={138} width={32} height={46} rx={5} fill="#1e293b" /><circle cx={60} cy={150} r={7} fill="#94a3b8" /><circle cx={60} cy={168} r={7} fill="#94a3b8" /><E e="🧍" x={Math.min(376, X + 14)} y={156} size={50} />
      {[0, 1, 2].map((i) => { const k = ((s.t * (0.5 + temp / 100) + i / 3) % 1) * 2; const x = 66 + (k < 1 ? k : 2 - k) * (cm - 10); return <path key={i} d={k < 1 ? `M${x} 140q12 20 0 40` : `M${x} 140q-12 20 0 40`} stroke="#7c3aed" strokeWidth={4} fill="none" /> })}
      <Line path={[[60, 206], [X, 206]]} w={3} /><T x={60 + cm / 2} y={226} size={13}>{`${cm} cm with the measuring tape`}</T><Tag x={60} y={40}>{`${temp} °C`}</Tag></> },
    model: 'The sensor reaches about 4 metres. Your screen may be wrong by 2 or 3 cm.',
  },
  wire: ['Wire distance (9, 10), temperature (A0) and the screen (A4, A5)', 'Distance: TRIG → 9, ECHO → 10. Temperature: OUT → A0. Screen: SDA → A4, SCL → A5. All of them: VCC → 5V, GND → GND.', (s) => now(s.facts, 'powered:distance', 'powered:temp', 'powered:display')],
  code: { label: 'Code: ask the temperature first', hint: 'the speed of sound: float v = 331.3 + 0.606 * t; Send the sound, measure the time: long us = pulseIn(10, HIGH); Then the way in cm: float cm = us * v / 20000; Show cm on the screen.', words: ['analogRead', 'pulseIn', 'LCD.print'] },
  tests: [
    ['In the cool room: 300 cm', 'In 🔬 Experiment: choose the cool room. The screen shows about 300.', (s, v) => s.day === 0 && s.same > 1 && near(v, 300, 3)],
    ['On the hot sports day: still 300 cm', 'In 🔬 Experiment: choose the hot day. Same jump, same number!', (s, v) => s.day === 1 && s.same > 1 && near(v, 300, 3)],
    ['On the cold mountain: 260 cm', 'In 🔬 Experiment: choose the cold mountain.', (s, v) => s.day === 2 && s.same > 1 && near(v, 260, 3)],
  ],
  learn: [
    ['The ruler was warm', 'Your sensor uses sound as a ruler. At 20 °C sound flies 343 metres in a second, at 45 °C nearly 359. A faster ruler gives a shorter jump. So nobody stole anything!', { day: 1, was: 1 }],
    ['One sensor repairs the other', 'The temperature sensor says how warm it is. Your code calculates the right speed. Engineers call this compensation.', { day: 2, was: 2 }],
    ['Why divide by 20000?', 'The sound flies there and back, so half of the way counts. And the time comes in millionths of a second. Both together give 20000.', { day: 0 }],
  ],
  ask: [
    ['On a cold day a code without temperature shows …', ['too much', 'too little', 'always 0'], 0, 'Cold air is slow. The sound comes back later, so it seems farther.'],
    ['Which sensor repaired the mistake?', ['The temperature sensor', 'The screen', 'A second distance sensor'], 0, 'It tells how fast the sound is.'],
    ['Why does only half of the time count?', ['The sound flies there and back', 'The sensor is small', 'Half is easier'], 0, 'The way to Riya is half of the whole flight.'],
  ],
  explore: ['Show the speed of sound on the second line.', 'Take the temperature out of the code. How big is the mistake on the cold mountain?', 'A car at 45 °C parks with such a sensor. Is the mistake dangerous?'],
  rounds: [{ sketch: `#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();
  pinMode(9, OUTPUT);
  pinMode(10, INPUT);
}

void loop() {
  float t = (analogRead(A0) * 5.0 / 1023 - 0.5) * 100;
  float v = 331.3 + 0.606 * t;
  digitalWrite(9, HIGH);
  delayMicroseconds(10);
  digitalWrite(9, LOW);
  long us = pulseIn(10, HIGH);
  float cm = us * v / 20000;
  lcd.clear();
  lcd.print(cm);
  lcd.print(" cm");
  delay(300);
}
`, play: [{ secs: 2 }, { day: 1, secs: 2 }, { day: 2, secs: 2 }] }],
})
