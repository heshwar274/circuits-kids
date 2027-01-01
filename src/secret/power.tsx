import { E, Flow, Line, Place, T, Tag } from '../lab/draw'
import { OPEN } from '../lab/types'
import type { LabState } from '../lab/types'
import { bat, buzzerOn, module3, uno } from '../plans'
import { secret } from './kit'

// ---------- 🕵️ found with electricity alone: the cable, the LED, the house, the motor ----------
const now = (facts: string[], ...f: string[]) => f.every((x) => facts.includes(x))
const gap = { ohms: OPEN }

// where each street's cable is damaged, in metres from its − end
const STREETS = [['Practice street', 50], ['School Road', 30], ['Market Road', 72]] as const

export const CABLE = secret({
  id: 'secret-cable',
  title: '🕵️ The broken cable under the road',
  parts: ['battery', 'labmod'],
  plans: [bat, { roles: { x: { type: 'labmod' } }, nets: [['bat.pos', 'x.vcc'], ['bat.neg', 'x.gnd']] }],
  lab: {
    part: { name: 'Buried cable', emoji: '🚧', help: 'A 100 m cable under the road. Its two ends come out of the ground. SOIL is a rod in the wet earth: it touches the copper where the cable is damaged.' },
    cell: false,
    module: 1,
    legs: ['100 m', '0 m', 'SOIL'],
    meter: ['labmod.out', 'battery.neg'],
    problem: 'A digger has scratched a 100 m cable under the road. Nobody can see where. Digging up the whole road takes a week. You have only a battery and a voltmeter.',
    guess: { question: 'how can you find the damaged place?', options: ['Measure the voltage there: it tells the distance', 'Listen with your ear on the road', 'It is impossible without digging'], answer: 0, why: 'The push of the battery gets smaller evenly along the cable: all of it at one end, half in the middle, nothing at the other end. So a voltage is a place!' },
    start: { street: 0, spot: 10, dig: 0, was: 0, last: 0, holes: 0, hit: 0, at: -9 },
    controls: [
      { kind: 'pick', key: 'street', label: 'Which street?', options: STREETS.map(([n]) => n) },
      { kind: 'slide', key: 'spot', label: 'Where do you dig?', min: 0, max: 100, step: 1, ends: ['0 m', '100 m'] },
      { kind: 'tap', key: 'dig', label: '⛏️ Dig here!' },
    ],
    step: (s) => {
      if (s.street !== s.last) return { last: s.street, holes: 0, hit: 0, at: -9, was: s.dig }
      if (s.dig === s.was) return {}
      return { was: s.dig, holes: s.holes + 1, at: s.spot, hit: s.hit || Math.abs(s.spot - STREETS[s.street][1]) <= 3 ? 1 : 0 }
    },
    wire: (s) => ({ ...gap, outs: [STREETS[s.street][1] / 100] }),
    say: (s) =>
      s.hit
        ? `Found it, at ${STREETS[s.street][1]} m, with ${s.holes} hole${s.holes === 1 ? '' : 's'}!${s.holes > 2 ? ' But that was too much digging. Press ↺ Start over and calculate first.' : ''}`
        : s.at >= 0
          ? `Nothing at ${s.at} m. Measure the voltage between SOIL and the − of the battery, then divide by 9 and multiply by 100.`
          : s.street
            ? `You are ready to dig at ${s.spot} m. Only 2 holes are allowed!`
            : 'On this practice street you can see the damage: 50 m, exactly the middle. What does the voltmeter say there?',
    draw: (s) => {
      const X = (m: number) => 40 + m * 3.2
      const place = STREETS[s.street][1]
      const open = s.street === 0 || s.hit
      return (
        <>
          <Place is="day" floor={110} />
          <rect y={110} width={400} height={130} fill="#a16207" />
          <rect y={98} width={400} height={24} fill="#475569" />
          <Line path={[[0, 110], [400, 110]]} color="#fde047" w={2} dash="14 12" />
          <E e="🏫" x={70} y={74} size={40} />
          <E e="🌳" x={330} y={74} size={38} />
          <Line path={[[X(0), 92], [X(0), 180], [X(100), 180], [X(100), 92]]} color="#111827" w={9} />
          <Line path={[[X(0), 92], [X(0), 180], [X(100), 180], [X(100), 92]]} color="#f97316" w={3} />
          {[0, 25, 50, 75, 100].map((m) => <T key={m} x={X(m)} y={222} size={11} color="#fff">{`${m} m`}</T>)}
          <Tag x={X(0)} y={84} color="#111827" ink="#fff">−</Tag>
          <Tag x={X(100)} y={84} color="#dc2626" ink="#fff">+</Tag>
          {open ? <E e="💥" x={X(place)} y={180} size={30} /> : <T x={200} y={162} size={13} color="#fff">the damage is somewhere here</T>}
          {s.at >= 0 && <rect x={X(s.at) - 9} y={98} width={18} height={80} rx={4} fill={s.hit ? '#bbf7d0' : '#451a03'} opacity={0.85} />}
          <E e="👷" x={X(s.spot)} y={80} size={30} />
          <Tag x={X(s.spot)} y={50}>{`${s.spot} m`}</Tag>
        </>
      )
    },
    model: 'A real cable is a much better conductor, so workers use a very sensitive meter. The idea is the same.',
  },
  wire: ['Join the battery to both ends of the cable', 'Add the battery and the Buried cable 🚧. Wire battery + → 100 m, battery − → 0 m.', (s) => now(s.facts, 'powered:labmod')],
  metered: ['Measure between SOIL and the battery −', 'Tap the voltmeter. Put one probe on SOIL and the other on the − of the battery. Then press ▶ Start.'],
  tests: [
    ['Practice: find the damage at 50 m', 'In 🔬 Experiment: the meter shows 4.5 V. That is half of 9 V, so half of the cable: dig at 50 m!', (s) => s.street === 0 && s.hit === 1 && s.holes <= 2],
    ['School Road: 2 holes at most', 'In 🔬 Experiment: choose School Road. Distance = voltage ÷ 9 × 100. Then dig.', (s) => s.street === 1 && s.hit === 1 && s.holes <= 2],
    ['Market Road: 2 holes at most', 'In 🔬 Experiment: choose Market Road and measure again. Voltage ÷ 9 × 100, then dig.', (s) => s.street === 2 && s.hit === 1 && s.holes <= 2],
  ],
  learn: [
    ['A voltage can be a place', 'The battery pushes with 9 V at one end of the cable. At the other end 0 V are left. In between, the voltage falls evenly, metre by metre. So 4.5 V is the middle.', { street: 0, spot: 50 }],
    ['Your formula', 'Distance = voltage ÷ battery voltage × length. You measured 2.7 V: 2.7 ÷ 9 is 0.3, and 0.3 of 100 m is 30 m. Nobody had to guess.', { street: 1, spot: 30, hit: 1, at: 30 }],
    ['Real cable detectives', 'Engineers find broken cables under cities and even under the sea from far away. They measure at the end of the cable and calculate the distance.', { street: 2, spot: 72, hit: 1, at: 72 }],
  ],
  ask: [
    ['A 9 V battery is joined to a 100 m cable. You measure 9 V between the damaged place and 0 m. Where is the damage?', ['At the 100 m end', 'In the middle', 'At the 0 m end'], 0, 'All 9 V are still there, so it is right at the + end.'],
    ['The cable is 200 m long. You measure half of the battery voltage. Where is the damage?', ['At 100 m', 'At 50 m', 'At 200 m'], 0, 'Half of the voltage is half of the length: 100 m.'],
    ['Why is this better than digging up the whole road?', ['One small hole is enough', 'The cable repairs itself', 'It makes the voltage bigger'], 0, 'You know the place before you dig.'],
  ],
  explore: ['Use a 6 V battery. Which voltage do you get for School Road now?', 'Swap + and − of the battery. What does your formula give now?', 'Measure between SOIL and the + of the battery. What do both numbers add up to?'],
  rounds: [{ play: [{ spot: 50, secs: 0.3 }, { dig: 1, secs: 0.5 }, { street: 1, spot: 30, secs: 0.4 }, { dig: 2, secs: 0.5 }, { street: 2, spot: 72, secs: 0.4 }, { dig: 3, secs: 0.5 }] }],
})

// ---------- an LED that sees ----------
const LIGHTS = ['Dark', 'Red', 'Green', 'Blue', 'White'] as const
const COLORS = ['#334155', '#ef4444', '#22c55e', '#3b82f6', '#f8fafc']
// volts an LED makes itself: it only sees light of its own colour, or light with more energy
const SEES = [
  [0, 1.2, 1.3, 1.1, 1.4], // red LED
  [0, 0, 0.9, 1.6, 1.6], // green LED
  [0, 0, 0, 1.5, 1.5], // blue LED
]
const HIDDEN = 2 // the light in the mystery box is green
const shines = (s: LabState) => (s.box ? HIDDEN : s.torch)
const bits = (n: number) => [1, 2, 4].filter((b) => n & b).length

export const EYE = secret({
  id: 'secret-eye',
  title: '🕵️ The LED that can see',
  parts: ['labcell', 'resistor'],
  plans: [{ roles: { bat: { type: 'labcell' }, r: { type: 'resistor', ohms: 100000 } }, nets: [['bat.pos', 'r.a'], ['r.b', 'bat.neg']] }],
  lab: {
    part: { name: 'LED as an eye', emoji: '👁️', help: 'A normal LED, but nobody gives it electricity. You shine light INTO it.' },
    cell: true,
    meter: ['labcell.pos', 'labcell.neg'],
    problem: 'An LED turns electricity into light. Every child knows that. But there is a secret: it also works backwards!',
    guess: { question: 'you shine a torch into an LED that has no battery. What happens?', options: ['It makes a little electricity', 'Nothing at all', 'It starts to glow'], answer: 0, why: 'Light falls into the LED and pushes electrons. You can measure it. A solar panel works in the same way, only much bigger.' },
    start: { led: 0, torch: 0, box: 0, answer: -1, seen: 0 },
    controls: [
      { kind: 'pick', key: 'led', label: 'Which LED is the eye?', options: ['Red LED', 'Green LED', 'Blue LED'] },
      { kind: 'pick', key: 'torch', label: '🔦 Which light shines on it?', options: [...LIGHTS], when: (s) => !s.box },
      { kind: 'toggle', key: 'box', label: '📦 Open the mystery box', on: '📦 The mystery box is on. Put it away' },
      { kind: 'pick', key: 'answer', label: 'Which light is in the box?', options: ['Red', 'Green', 'Blue'], when: (s) => !!s.box },
    ],
    step: (s) => (s.box ? { seen: s.seen | (1 << s.led) } : { seen: 0, answer: -1 }),
    wire: (s) => ({ ohms: 10000, volts: SEES[s.led][shines(s)] }),
    say: (s, v) =>
      s.box
        ? s.answer === HIDDEN - 1
          ? bits(s.seen) > 1
            ? 'Yes, it is green! The red and the green LED see it, and the blue LED does not. Only green light does that.'
            : 'Is that a guess? Look at it with at least two different LEDs first.'
          : s.answer >= 0
            ? 'That does not fit. Measure with all three LEDs: which ones see the light?'
            : 'A light is hidden in the box. You cannot see it, but your LEDs can. Change the LED and watch the meter.'
        : !s.torch
          ? 'It is dark. The LED makes no electricity.'
          : SEES[s.led][s.torch]
            ? v.amps > 0
              ? 'The LED makes electricity! Look at the voltmeter.'
              : 'Light falls into the LED. Join the resistor and press Start to measure.'
            : `The ${['red', 'green', 'blue'][s.led]} LED is blind for ${LIGHTS[s.torch].toLowerCase()} light: 0 volts.`,
    draw: (s, v) => {
      const light = shines(s)
      const sees = SEES[s.led][light] > 0
      return (
        <>
          <Place is="dark" floor={200} />
          {light > 0 && !s.box && <polygon points="96,104 262,66 262,154 96,122" fill={COLORS[light]} opacity={0.45} />}
          {s.box ? (
            <>
              <rect x={24} y={60} width={290} height={118} rx={10} fill="#78350f" stroke="#fde68a" strokeWidth={3} />
              <T x={130} y={128} size={46} color="#fde68a">?</T>
            </>
          ) : (
            <g>
              <rect x={22} y={98} width={54} height={30} rx={6} fill="#94a3b8" stroke="#1e293b" strokeWidth={2} />
              <rect x={74} y={92} width={24} height={42} rx={5} fill={COLORS[light]} stroke="#1e293b" strokeWidth={2} />
            </g>
          )}
          <path d="M262 146V104a24 24 0 0 1 48 0v42z" fill={COLORS[s.led + 1]} stroke="#1e293b" strokeWidth={3} opacity={0.9} />
          <Line path={[[276, 146], [276, 196], [340, 196]]} color="#cbd5e1" />
          <Line path={[[297, 146], [297, 178], [340, 178]]} color="#cbd5e1" />
          {v.running && sees && <Flow path={[[340, 196], [276, 196], [276, 146], [297, 146], [297, 178], [340, 178]]} t={s.t} n={6} speed={0.25} />}
          <rect x={338} y={166} width={54} height={42} rx={6} fill="#facc15" stroke="#1e293b" strokeWidth={2} />
          <T x={365} y={192} size={13}>{v.running ? `${(SEES[s.led][light] * 0.91).toFixed(1)} V` : '? V'}</T>
          <T x={200} y={34} size={15} color="#fff">{s.box ? 'Which light is hidden in the box?' : 'Light goes IN, electricity comes OUT'}</T>
        </>
      )
    },
    model: 'The numbers are rounded. Real ones depend on the LED and on how bright the light is.',
  },
  wire: ['Join the resistor to both legs of the LED', 'Add the LED as an eye 👁️ and a resistor. Wire + → resistor → −. There is no battery!', (s) => now(s.facts, 'eyeWired')],
  metered: ['Measure across the resistor', 'Tap the voltmeter and put its two probes on the two ends of the resistor. Then press ▶ Start.'],
  tests: [
    ['Shine white light into the red LED', 'In 🔬 Experiment: choose the red LED and white light. Look at the voltmeter!', (s) => !s.box && s.led === 0 && s.torch === 4],
    ['Find out: which LED cannot see red light?', 'In 🔬 Experiment: choose red light, then try the blue LED.', (s) => !s.box && s.led > 0 && s.torch === 1],
    ['Name the light in the mystery box', 'In 🔬 Experiment: open the mystery box. Measure with all three LEDs. Which ones see the light?', (s) => !!s.box && s.answer === HIDDEN - 1 && bits(s.seen) > 1],
  ],
  learn: [
    ['An LED works both ways', 'Electricity in, light out: that is a lamp. Light in, electricity out: that is an eye. It is the same LED.', { led: 0, torch: 4 }],
    ['Each LED sees its own colours', 'Blue light has more energy than green light, and green has more than red. An LED only sees light that has enough energy. So the blue LED is blind for red light.', { led: 2, torch: 1 }],
    ['Three LEDs know the colour', 'Your red, green and blue LED together told you which light was hidden. Machines that sort fruit use the same idea: they look with one colour after the other.', { led: 1, torch: 2 }],
  ],
  ask: [
    ['You shine light into an LED. What comes out of its legs?', ['A little electricity', 'Sound', 'Nothing, it needs a battery first'], 0, 'The light pushes electrons. That makes a small voltage.'],
    ['You shine red light on a blue LED. What does the meter show?', ['0 volts', 'The most volts of all', 'The same as with blue light'], 0, 'Red light has too little energy for the blue LED.'],
    ['A red LED and a blue LED both see a light. Which light is it?', ['Blue', 'Red', 'It is dark'], 0, 'Red light would not be seen by the blue LED. Blue light is seen by both.'],
  ],
  explore: ['Which single light can all three LEDs see?', 'Do it for real: join a clear red LED to a multimeter (2 V) and hold it in bright sunlight.', 'How could two LEDs talk to each other, one shining and one seeing?'],
  extra: { resistorValues: [100000] },
  rounds: [{ play: [{ led: 0, torch: 4, secs: 0.5 }, { led: 2, torch: 1, secs: 0.5 }, { box: 1, secs: 0.3 }, { led: 1, secs: 0.3 }, { answer: 1, secs: 0.4 }] }],
})

// ---------- the house that talks through its electricity ----------
const THINGS = [['🌀', 'Fan', 60], ['📺', 'TV', 130], ['❄️', 'Fridge', 250], ['👔', 'Iron', 500]] as const
// with the curtain closed something changes every 4 seconds (1 fan, 2 TV, 4 fridge, 8 iron)
const EVENTS = [0, 4, 0, 1, 9, 1, 3, 2]
const onNow = (s: LabState) => (s.closed ? EVENTS[Math.floor(s.time / 4) % EVENTS.length] : s.fan + s.tv * 2 + s.fridge * 4 + s.iron * 8)
const used = (s: LabState) => THINGS.reduce((n, [, , w], i) => n + (onNow(s) & (1 << i) ? w : 0), 20)

export const HOUSE = secret({
  id: 'secret-house',
  title: '🕵️ The house that tells on you',
  parts: ['arduino', 'labmod'],
  plans: [uno, module3('x', 'labmod', 'A0')],
  lab: {
    part: { name: 'Current sensor', emoji: '⚡', help: 'It sits on the main wire of a house and says how much electricity the whole house uses. OUT gives a bigger number when more flows.' },
    cell: false,
    module: 1,
    problem: 'A house has one electricity meter at the front door. You may look only at this meter. The curtains are closed.',
    guess: { question: 'can you know what the family switches on inside?', options: ['Yes, each machine has its own number', 'No, all electricity is the same', 'Only with a camera'], answer: 0, why: 'A fan needs little electricity and an iron needs a lot. When something is switched on, the number jumps. The size of the jump tells which machine it was.' },
    start: { closed: 0, time: 0, fan: 0, tv: 0, fridge: 0, iron: 0, tried: 0, was: 0, who: -1, since: 0 },
    controls: [
      ...THINGS.map(([e, name]) => ({ kind: 'toggle' as const, key: name.toLowerCase(), label: `${e} Switch the ${name} on`, on: `${e} ${name} is on`, when: (s: LabState) => !s.closed })),
      { kind: 'toggle', key: 'closed', label: '🏠 Close the curtains: the family is at home', on: '🏠 Curtains closed. Open them' },
    ],
    step: (s, dt) => {
      const on = onNow(s)
      const fresh = on & ~s.was
      const who = fresh ? [1, 2, 4, 8].indexOf(fresh) : s.who
      return { time: s.closed ? s.time + dt : 0, was: on, who, since: fresh ? 0 : s.since + dt, tried: s.closed ? s.tried : s.tried | on }
    },
    wire: (s) => ({ ...gap, outs: [used(s) / 1023] }),
    say: (s) => (s.closed ? 'The curtains are closed. Every 4 seconds something in the house changes. Does your code know what was switched on?' : 'Switch the machines on, one after the other. How far does the number jump for each one?'),
    draw: (s) => {
      const on = onNow(s)
      return (
        <>
          <Place is="night" floor={212} />
          <polygon points="40,86 180,28 320,86" fill="#b45309" stroke="#1e293b" strokeWidth={3} />
          <rect x={54} y={86} width={252} height={126} fill="#fef3c7" stroke="#1e293b" strokeWidth={3} />
          {s.closed ? (
            <g>
              <rect x={72} y={100} width={216} height={94} fill="#be123c" />
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <Line key={i} path={[[84 + i * 24, 100], [84 + i * 24, 194]]} color="#881337" w={3} />)}
              <T x={180} y={152} size={15} color="#fff">What is on in here?</T>
            </g>
          ) : (
            THINGS.map(([e, name], i) => {
              const x = 88 + i * 61
              const lit = !!(on & (1 << i))
              return (
                <g key={name}>
                  <rect x={x - 26} y={112} width={52} height={66} rx={8} fill={lit ? '#fde047' : '#e2e8f0'} stroke="#64748b" strokeWidth={2} />
                  <E e={e} x={x} y={138} size={30} turn={i === 0 && lit ? (s.t * 400) % 360 : 0} fade={lit ? 1 : 0.5} />
                  <T x={x} y={171} size={11}>{name}</T>
                </g>
              )
            })
          )}
          <Line path={[[400, 60], [352, 60], [352, 110]]} color="#f97316" w={5} />
          <Line path={[[352, 150], [352, 190], [306, 190]]} color="#f97316" w={5} />
          <rect x={326} y={108} width={58} height={44} rx={7} fill="#0e7490" stroke="#1e293b" strokeWidth={2} />
          <T x={355} y={126} size={11} color="#fff">meter</T>
          <T x={355} y={143} size={14} color="#fff">⚡</T>
          <Flow path={[[400, 60], [352, 60], [352, 190], [306, 190]]} t={s.t} n={Math.max(1, Math.round(used(s) / 60))} speed={0.3} />
        </>
      )
    },
    model: 'Real homes have more machines, and some use changing amounts. Then a computer learns their patterns.',
  },
  wire: ['Power the current sensor, OUT → A0', 'Add the Arduino and the Current sensor ⚡. Wire VCC → 5V, GND → GND, OUT → A0.', (s) => now(s.facts, 'powered:labmod')],
  code: {
    label: 'Code: print which machine was switched on',
    hint: 'read A0 into "now". The jump is now - before. Print the name of the machine for each size of jump: iron, fridge, TV or fan. At the end: before = now; and delay(500);',
    words: ['analogRead', 'Serial.println', 'if'],
    keep: ['exp0'],
  },
  tests: [
    ['Switch on 3 different machines', 'Press ▶ Start. In 🔬 Experiment: switch the machines on, one after the other, and watch the Serial Monitor.', (s, v) => bits(s.tried & 7) + (s.tried & 8 ? 1 : 0) >= 3 && now(v.facts, 'serialPrinted')],
    ['Curtains closed: your code names all 4 machines', 'In 🔬 Experiment: close the curtains and wait. Jumps: fan about 60, TV about 130, fridge about 250, iron about 500. Print the words fan, TV, fridge and iron.', (_, v) => ['fan', 'tv', 'fridge', 'iron'].every((w) => v.flags.includes(`named-${w}`))],
  ],
  watch: Object.fromEntries(THINGS.map(([, name], i) => [`named-${name.toLowerCase()}`, (s, v) => !!s.closed && s.who === i && s.since < 3.9 && s.since > 0.3 && now(v.facts, `saidWord:${name.toLowerCase()}`) && THINGS.filter(([, n]) => v.facts.includes(`saidWord:${n.toLowerCase()}`)).length === 1])),
  learn: [
    ['Every machine has a fingerprint', 'The meter shows only one number for the whole house. But each jump has its own size: the fan makes a small jump, the iron makes a big one.', { fan: 1, fridge: 1 }],
    ['Look at the change, not at the number', 'Your code kept the old number in a variable called before. Now minus before is the jump. This trick finds anything that changes suddenly.', { fan: 1, iron: 1 }],
    ['Useful, and a little scary', 'This can find a broken fridge, or show that grandmother has not made her tea today. But it also tells strangers when you are at home. So data from a smart meter must be protected.', { closed: 1, time: 5 }],
  ],
  ask: [
    ['The number was 80. Now it is 330. Which machine was switched on?', ['The fridge: 330 - 80 = 250', 'The iron', 'The fan'], 0, 'The jump counts: 250 belongs to the fridge.'],
    ['The jump is -130. What has happened?', ['The TV was switched off', 'The TV was switched on', 'The sensor is broken'], 0, 'Minus means that less electricity flows: something was switched off.'],
    ['Why does the code need the line before = now?', ['To remember the number for the next round', 'To switch the machine off', 'To make the loop faster'], 0, 'Without it, before would never change and every jump would be wrong.'],
  ],
  explore: ['Print "off" when something is switched off. Which sign does the jump have?', 'Let the code count how often the fridge was switched on.', 'Two machines are switched on at the same moment. What does your code say? How would you solve that?'],
  rounds: [
    {
      sketch: `int before = 0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int now = analogRead(A0);
  int jump = now - before;
  if (jump > 400) {
    Serial.println("iron");
  } else if (jump > 200) {
    Serial.println("fridge");
  } else if (jump > 100) {
    Serial.println("TV");
  } else if (jump > 30) {
    Serial.println("fan");
  }
  before = now;
  delay(500);
}
`,
      play: [{ secs: 1 }, { fan: 1, secs: 1 }, { tv: 1, secs: 1 }, { iron: 1, secs: 1 }, { closed: 1, secs: 33 }],
    },
  ],
})

// ---------- the motor that will break next week ----------
const FANS = ['Healthy fan', 'Dusty fan', 'Old fan'] as const
const broken = (s: LabState) => s.which === 2 && s.day >= 30
const shake = (s: LabState) => (s.which === 2 ? 6 + s.day * 2.6 : 6)
const draws = (s: LabState, t = s.t) => (broken(s) ? 0 : (s.which === 1 ? 640 : 500) + shake(s) * Math.sin(t * 11) * (0.85 + 0.15 * Math.sin(t * 1.7)))

export const MOTOR = secret({
  id: 'secret-motor',
  title: '🕵️ The motor that will break next week',
  parts: ['arduino', 'labmod', 'buzzer'],
  plans: [uno, module3('x', 'labmod', 'A0'), buzzerOn('D8')],
  lab: {
    lit: (s) => s.which === 2 && s.day >= 9 && s.day < 30,
    part: { name: 'Current sensor', emoji: '⚡', help: 'It measures how much electricity the motor of a hospital fan takes. OUT gives the number.' },
    cell: false,
    module: 1,
    problem: 'A fan in a hospital must never stop. All three fans turn and look fine. But one of them will break on day 30.',
    guess: { question: 'how can you find the sick motor today?', options: ['Its electricity wobbles more and more', 'It takes more electricity', 'You must wait until it stops'], answer: 0, why: 'The worn part inside rubs a little in every turn. So the electricity goes up and down. The normal amount stays the same: only the wobble grows.' },
    start: { which: 0, day: 1, wasWhich: 0, wasDay: 1, quiet: 0 },
    controls: [
      { kind: 'pick', key: 'which', label: 'Which fan do you listen to?', options: [...FANS] },
      { kind: 'slide', key: 'day', label: '📅 Day', min: 1, max: 30, step: 1, ends: ['1', '30'] },
    ],
    step: (s, dt, p) => ({ wasWhich: s.which, wasDay: s.day, quiet: p.on || s.which !== s.wasWhich || s.day !== s.wasDay ? 0 : s.quiet + dt }),
    wire: (s) => ({ ...gap, outs: [draws(s) / 1023] }),
    say: (s, v) =>
      broken(s)
        ? 'Day 30: the old fan has stopped. Too late! The alarm must come days before.'
        : v.on
          ? s.which === 2
            ? `Day ${s.day}: your alarm warns, and the fan still turns. There is time to change it!`
            : 'The alarm rings for a fan that is not sick. Right after a change that can happen: wait a moment. If it goes on, your limit does not fit.'
          : `${FANS[s.which]}, day ${s.day}. It turns and looks normal. Look at the line: does it wobble?`,
    draw: (s, v) => {
      const Y = (n: number) => 200 - (n - 380) * 0.24
      const line = Array.from({ length: 90 }, (_, i) => `${150 + i * 2.6},${Y(draws(s, s.t - (90 - i) * 0.05)).toFixed(1)}`).join(' ')
      return (
        <>
          <Place is="room" floor={216} />
          <circle cx={74} cy={104} r={48} fill="#e0f2fe" stroke="#1e293b" strokeWidth={4} />
          {[0, 120, 240].map((a) => <ellipse key={a} cx={74} cy={82} rx={11} ry={22} fill={s.which === 1 ? '#a8a29e' : '#38bdf8'} stroke="#1e293b" strokeWidth={2} transform={`rotate(${a + (broken(s) || !v.running ? 0 : s.t * 500)} 74 104)`} />)}
          <circle cx={74} cy={104} r={8} fill="#1e293b" />
          <Line path={[[74, 152], [74, 200]]} w={8} />
          <Line path={[[44, 202], [104, 202]]} w={8} />
          <Tag x={74} y={36}>{FANS[s.which]}</Tag>
          <rect x={144} y={56} width={246} height={148} rx={8} fill="#0f172a" />
          <polyline points={line} fill="none" stroke={broken(s) ? '#f87171' : '#4ade80'} strokeWidth={2.5} />
          <T x={267} y={76} size={12} color="#fff">electricity of the motor</T>
          <T x={267} y={40} size={15}>{`Day ${s.day}${broken(s) ? ': it has stopped!' : ''}`}</T>
          {v.on && <E e="🔔" x={366} y={34} size={28} turn={Math.sin(s.t * 20) * 14} />}
        </>
      )
    },
    model: 'A real motor wobbles much faster, and the wobble is smaller. Engineers measure it thousands of times a second.',
  },
  wire: ['Power the current sensor (OUT → A0), buzzer → pin 8', 'Current sensor ⚡: VCC → 5V, GND → GND, OUT → A0. Buzzer: + → pin 8, − → GND.', (s) => now(s.facts, 'powered:labmod', 'buzzerWired')],
  code: {
    label: 'Code: find the smallest and the biggest number',
    hint: 'read A0 40 times. Keep the smallest number in low and the biggest in high. high - low is the wobble. If it is over 60, switch pin 8 on. Else switch it off.',
    words: ['for', 'analogRead', 'if', 'digitalWrite'],
  },
  tests: [
    ['The alarm warns before the old fan breaks', 'Press ▶ Start. In 🔬 Experiment: choose the old fan and move the day to 20.', (s, v) => s.which === 2 && s.day >= 9 && s.day < 30 && now(v.facts, 'sound')],
    ['No alarm for the healthy fan', 'In 🔬 Experiment: choose the healthy fan. It must stay quiet for 5 seconds.', (s) => s.which === 0 && s.quiet >= 5],
    ['No alarm for the dusty fan either', 'In 🔬 Experiment: choose the dusty fan. It takes more electricity, but it does not wobble. It needs cleaning, not a new motor.', (s) => s.which === 1 && s.quiet >= 5],
  ],
  learn: [
    ['Machines give signs before they break', 'A worn motor still turns. But it rubs a little in every turn, and its electricity wobbles. Your code sees what no eye can see.', { which: 2, day: 20 }],
    ['Biggest minus smallest', 'One number says nothing. 40 numbers show how much it wobbles: the biggest minus the smallest. The dusty fan had bigger numbers, but no wobble.', { which: 1, day: 20 }],
    ['Repair it before it breaks', 'Trains, lifts and wind turbines are watched like this. A part is changed on a quiet night and not when everybody needs it. Engineers call it predictive maintenance.', { which: 2, day: 28 }],
  ],
  ask: [
    ['The numbers are 500, 560 and 440. How big is the wobble?', ['120', '500', '60'], 0, 'Biggest minus smallest: 560 - 440 = 120.'],
    ['Which fan will break soon?', ['The one whose electricity wobbles more each day', 'The one that takes the most electricity', 'The one with the lightest blades'], 0, 'The growing wobble is the sign of a worn part.'],
    ['Why does the code read 40 times and not once?', ['A wobble shows only in many numbers', 'To make the motor faster', 'Because A0 is slow'], 0, 'One number cannot go up and down.'],
  ],
  explore: ['Set the limit to 30. On which day does the alarm come now? Does the healthy fan stay quiet?', 'Print the wobble with Serial.println and write it down for days 5, 10, 15 and 20. Can you say when it will reach 200?', 'Listen to the fans at home. Does one of them sound different from the others?'],
  rounds: [
    {
      sketch: `void setup() {
  pinMode(8, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int low = 1023;
  int high = 0;
  for (int i = 0; i < 40; i++) {
    int value = analogRead(A0);
    if (value < low) {
      low = value;
    }
    if (value > high) {
      high = value;
    }
    delay(50);
  }
  int wobble = high - low;
  Serial.println(wobble);
  if (wobble > 60) {
    digitalWrite(8, HIGH);
  } else {
    digitalWrite(8, LOW);
  }
}
`,
      play: [{ secs: 1 }, { which: 2, day: 20, secs: 6 }, { which: 0, secs: 11 }, { which: 1, secs: 11 }],
    },
  ],
})

