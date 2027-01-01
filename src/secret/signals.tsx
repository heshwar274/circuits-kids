import { E, Line, Place, T, Tag } from '../lab/draw'
import { OPEN } from '../lab/types'
import type { LabState } from '../lab/types'
import { esp, ledOn, module3, uno } from '../plans'
import { secret } from './kit'

// ---------- 🕵️ found through the air: light, sound, a car key and Wi-Fi ----------
const now = (facts: string[], ...f: string[]) => f.every((x) => facts.includes(x))
const gap = { ohms: OPEN }

// 312 → "CAB" (A = 1 flash, B = 2 flashes …), after the secret key was taken away
const letters = (word: number, key: number) => (word ? [...String(word)].map((d) => (Number(d) - key >= 1 ? String.fromCharCode(64 + Number(d) - key) : '?')).join('') : '')
const blinks = (key: number) => `int key = ${key};

void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  for (int i = 0; i < 3 + key; i++) {
    digitalWrite(13, HIGH);
    delay(200);
    digitalWrite(13, LOW);
    delay(200);
  }
  delay(1000);
  for (int i = 0; i < 1 + key; i++) {
    digitalWrite(13, HIGH);
    delay(200);
    digitalWrite(13, LOW);
    delay(200);
  }
  delay(1000);
  for (int i = 0; i < 2 + key; i++) {
    digitalWrite(13, HIGH);
    delay(200);
    digitalWrite(13, LOW);
    delay(200);
  }
  delay(3000);
}
`

export const LIGHT = secret({
  id: 'secret-light',
  title: '🕵️ Talk with light, and trick the spy',
  parts: ['arduino', 'led', 'resistor'],
  plans: [uno, ledOn('D13')],
  lab: {
    lit: (s) => s.t % 0.8 < 0.4,
    part: { name: 'Window', emoji: '🌃', help: '' },
    cell: false,
    noPart: true,
    problem: 'Your friend lives across the street. There is no phone and no internet, only your LED in the window. But a spy can see your window too!',
    guess: { question: 'can a blinking LED send a word that only your friend understands?', options: ['Yes, with a secret number that only we two know', 'No, the spy sees every flash', 'Only with a laser'], answer: 0, why: 'The spy sees every flash. But without the secret number he reads the wrong letters. That is how secret messages on the internet work too, with much bigger numbers.' },
    start: { key: 0, wasKey: 0, lit: 0, n: 0, gap: 0, word: 0, last: 0 },
    controls: [{ kind: 'slide', key: 'key', label: '🔑 The secret number you told your friend', min: 0, max: 3, step: 1, ends: ['0', '3'] }],
    step: (s, dt, p) => {
      if (s.key !== s.wasKey) return { wasKey: s.key, n: 0, gap: 0, word: 0, last: 0, lit: p.on ? 1 : 0 }
      if (p.on) return { lit: 1, gap: 0, n: s.lit ? s.n : Math.min(9, s.n + 1) }
      const dark = s.gap + dt
      if (dark > 0.7 && s.n) return { lit: 0, gap: dark, n: 0, word: s.word < 1000 ? s.word * 10 + s.n : s.word }
      if (dark > 2 && s.word) return { lit: 0, gap: dark, word: 0, last: s.word }
      return { lit: 0, gap: dark }
    },
    wire: () => gap,
    say: (s) =>
      s.last
        ? `Your friend reads ${letters(s.last, s.key)}. The spy reads ${letters(s.last, 0)}.${s.key && letters(s.last, s.key) === 'CAB' ? ' He has no idea!' : letters(s.last, s.key) === 'CAB' ? ' He understands it too. You need a secret number!' : ' That is not CAB. Wait for the next word. Still wrong? Count your flashes.'}`
        : 'A is 1 flash, B is 2 flashes, C is 3 flashes. A short pause ends a letter, a long pause ends the word.',
    draw: (s, v) => (
      <>
        <Place is="night" floor={214} />
        <rect x={14} y={56} width={110} height={158} fill="#7c2d12" stroke="#1e293b" strokeWidth={3} />
        <rect x={38} y={82} width={62} height={56} fill={v.on ? '#fef08a' : '#1e293b'} stroke="#fde68a" strokeWidth={4} />
        {v.on && <circle cx={69} cy={110} r={46} fill="#fde047" opacity={0.3} />}
        <circle cx={69} cy={110} r={9} fill={v.on ? '#ef4444' : '#7f1d1d'} />
        <T x={69} y={160} size={12} color="#fff">your LED</T>
        <rect x={276} y={56} width={110} height={158} fill="#155e75" stroke="#1e293b" strokeWidth={3} />
        <E e="👧" x={331} y={104} size={34} />
        <Tag x={331} y={146} color="#bbf7d0">{letters(s.last, s.key) || '…'}</Tag>
        <T x={331} y={174} size={12} color="#fff">your friend</T>
        <T x={331} y={194} size={12} color="#fff">{s.key ? `🔑 takes away ${s.key}` : 'no secret number'}</T>
        <E e="🕵️" x={200} y={176} size={36} />
        <Tag x={200} y={136} color="#fecaca">{letters(s.last, 0) || '…'}</Tag>
        <T x={200} y={208} size={12} color="#fff">the spy</T>
        {v.on && <Line path={[[120, 106], [270, 100]]} color="#fde047" w={4} dash="2 12" />}
        <T x={200} y={34} size={14} color="#fff">{s.n ? `flashes: ${s.n}` : 'A = 1 flash   B = 2   C = 3'}</T>
      </>
    ),
  },
  wire: ['Wire the LED: pin 13 → resistor → LED → GND', 'Add the Arduino, an LED and a resistor. Wire pin 13 → resistor → long leg of the LED, short leg → GND.', (s) => now(s.facts, 'ledWired')],
  code: {
    label: 'Code: blink the word CAB',
    hint: 'C = 3 flashes, A = 1 flash, B = 2 flashes. Use one for loop for each letter, with delay(200) for a flash. After a letter: delay(1000). After the word: delay(3000).',
    words: ['for', 'digitalWrite', 'delay'],
    keep: ['exp0'],
  },
  tests: [
    ['Your friend reads CAB (so does the spy)', 'Press ▶ Start and open 🔬 Experiment. Leave the secret number at 0 and wait until the word is finished.', (s) => s.key === 0 && s.last === 312],
    ['Trick the spy with a secret number', 'In 🔬 Experiment: choose a secret number, like 2. In your code every letter needs that many flashes more. Hint: change int key = 0; to your number.', (s) => s.key >= 1 && s.last === 312 + 111 * s.key],
  ],
  learn: [
    ['You invented a language', 'Flashes became letters, because you and your friend agreed on what they mean. All computers talk like this: on and off, with a rule that both sides know.', { last: 312 }],
    ['A key makes it secret', 'You added the secret number to every letter, and your friend took it away again. The spy saw every flash and still read nonsense. This is called encryption.', { last: 534, key: 2 }],
    ['Light really carries the internet', 'Light flashes through thin glass fibres under the sea and carries films and messages around the world. It blinks billions of times a second.', { last: 312 }],
  ],
  ask: [
    ['A is 1 flash and B is 2 flashes. The secret number is 3. How many flashes does B need?', ['5', '2', '3'], 0, '2 flashes for B, and 3 more from the secret number.'],
    ['What does the spy need to read your message?', ['The secret number', 'A brighter light', 'A faster computer than yours'], 0, 'He already sees all flashes. Only the key is missing.'],
    ['Why is there a longer pause after each letter?', ['So your friend knows that the letter is finished', 'So the LED can cool down', 'So the spy falls asleep'], 0, 'Without a pause, 3 flashes and 1 flash look like 4 flashes.'],
  ],
  explore: ['Send your own word with the letters A to E.', 'The secret number can only be 0 to 3 here. How would the spy find it? How could you make it harder?', 'Use short and long flashes instead of counting. Which way is faster?'],
  rounds: [
    { sketch: blinks(0), play: [{ secs: 11 }] },
    { sketch: blinks(2), play: [{ key: 2, secs: 11 }] },
  ],
})

// ---------- where did it clap? ----------
const PLACES = [7, 2, 9, 4] // where the thief makes a noise, one after the other
const source = (s: LabState) => s.at // where the last noise was made
const SPEED = 2 // metres a second: the slowed-down sound
const hears = (s: LabState, metres: number) => s.noise && s.since * SPEED >= metres && s.since * SPEED < metres + 1 ? 1 : 0

export const CLAP = secret({
  id: 'secret-clap',
  title: '🕵️ Find the thief with your ears',
  parts: ['arduino', 'labmod2'],
  plans: [uno, { roles: { x: { type: 'labmod2' } }, nets: [['x.vcc', 'B.PWR'], ['x.gnd', 'B.GND'], ['x.out', 'B.D2'], ['x.out2', 'B.D3']] }],
  lab: {
    alive: 6,
    part: { name: 'Two microphones', emoji: '🎤', help: 'LEFT hangs at 0 m of a corridor, RIGHT hangs at 10 m. Each one says HIGH when a sound arrives.' },
    cell: false,
    module: 2,
    legs: ['VCC', 'GND', 'LEFT', 'RIGHT'],
    problem: 'A museum corridor is 10 m long and completely dark. A thief makes a small noise. You have two microphones, one at each end, and no camera.',
    guess: { question: 'how can two microphones tell where the thief stands?', options: ['The nearer one hears it first', 'The thief must speak into one of them', 'They cannot: you need a camera'], answer: 0, why: 'Sound needs time to travel. If it arrives on the left first, the thief is on the left. And the time between the two tells exactly where.' },
    start: { spot: 3, at: 3, hidden: 0, clap: 0, was: 0, dark: 0, noise: 0, since: 0, guard: 5 },
    controls: [
      { kind: 'slide', key: 'spot', label: '🚶 Where do you stand?', min: 0, max: 10, step: 1, ends: ['0 m', '10 m'], when: (s) => !s.dark },
      { kind: 'tap', key: 'clap', label: '👏 Make a noise' },
      { kind: 'toggle', key: 'dark', label: '🌙 Lights off: a thief is coming', on: '🌙 It is dark. Lights on' },
      { kind: 'slide', key: 'guard', label: '👮 Send the guard to …', min: 0, max: 10, step: 1, ends: ['0 m', '10 m'], when: (s) => !!s.dark },
    ],
    step: (s, dt) => (s.clap !== s.was ? { was: s.clap, noise: 1, since: 0, hidden: s.dark, at: s.dark ? PLACES[s.clap % PLACES.length] : s.spot } : { since: s.since + dt, noise: s.noise && s.since < 6 ? 1 : 0 }),
    wire: (s) => ({ ...gap, outs: [hears(s, source(s)), hears(s, 10 - source(s))] }),
    say: (s) =>
      s.dark
        ? s.hidden && s.guard === source(s)
          ? `The guard stands at ${s.guard} m. If your code said the same, the thief is caught!`
          : 'It is dark. Tap “Make a noise”: it is the thief this time. Read the place from your code and send the guard there.'
        : s.noise
          ? 'The sound is travelling to both microphones. Which one does it reach first?'
          : 'Stand somewhere and make a noise. Your code should say the place in metres.',
    draw: (s) => {
      const X = (m: number) => 50 + m * 30
      const r = s.since * SPEED * 30
      const sound = s.noise && s.since < 5.2
      return (
        <>
          <Place is={s.dark ? 'dark' : 'room'} floor={176} />
          {sound && !s.dark && [0, 12, 24].map((d) => r > d && <circle key={d} cx={X(source(s))} cy={140} r={r - d} fill="none" stroke="#7c3aed" strokeWidth={4 - d / 8} opacity={0.7} />)}
          <rect width={400} height={44} fill={s.dark ? '#0f172a' : '#fffbeb'} />
          <rect y={176} width={400} height={64} fill={s.dark ? '#334155' : '#d6b48a'} />
          {[0, 2, 4, 6, 8, 10].map((m) => <g key={m}><Line path={[[X(m), 176], [X(m), 186]]} color={s.dark ? '#cbd5e1' : '#475569'} w={2} /><T x={X(m)} y={202} size={12} color={s.dark ? '#fff' : '#1e293b'}>{`${m} m`}</T></g>)}
          {[[0, 'LEFT'], [10, 'RIGHT']].map(([m, name], i) => {
            const on = hears(s, i ? 10 - source(s) : source(s))
            return <g key={name}>{on ? <circle cx={X(Number(m))} cy={100} r={26} fill="#4ade80" opacity={0.6} /> : null}<E e="🎤" x={X(Number(m))} y={100} size={30} /><T x={X(Number(m))} y={68} size={12} color={s.dark ? '#fff' : '#1e293b'}>{String(name)}</T></g>
          })}
          {s.dark ? <><T x={200} y={126} size={30} color="#64748b">?</T><E e="👮" x={X(s.guard)} y={150} size={34} /></> : <E e="🚶" x={X(s.spot)} y={148} size={36} />}
          <T x={200} y={28} size={14} color={s.dark ? '#fff' : '#1e293b'}>{sound ? '🐢 slow motion: watch the sound travel' : s.dark ? 'Where is the thief?' : 'A corridor of 10 metres'}</T>
        </>
      )
    },
    model: 'Real sound is about 170 times faster. Here it crawls with 2 m a second, so that you can watch it.',
  },
  wire: ['Power the microphones: LEFT → 2, RIGHT → 3', 'Add the Arduino and the Two microphones 🎤. Wire VCC → 5V, GND → GND, LEFT → pin 2, RIGHT → pin 3.', (s) => now(s.facts, 'powered:labmod2')],
  code: {
    label: 'Code: note both times, then calculate the place',
    hint: 'save millis() in left when pin 2 is HIGH, and in right when pin 3 is HIGH. When you have both times: place = 5 + (left - right) / 1000.0. Print it, set both times to 0 and wait a second.',
    words: ['millis', 'digitalRead', 'if', 'Serial.println'],
  },
  tests: [
    ['Make a noise on the left side', 'Press ▶ Start. In 🔬 Experiment: stand at 1, 2 or 3 m and make a noise. Your code must print the right place.', (s, v) => !s.hidden && s.at < 4 && s.clap > 0 && now(v.facts, `said:${s.at}`)],
    ['Make a noise on the right side', 'In 🔬 Experiment: stand at 7, 8 or 9 m and make a noise.', (s, v) => !s.hidden && s.at > 6 && now(v.facts, `said:${s.at}`)],
    ['Lights off: send the guard to the thief', 'In 🔬 Experiment: switch the lights off and make a noise. Read the place in the Serial Monitor and send the guard there.', (s, v) => !!s.hidden && s.guard === source(s) && now(v.facts, `said:${source(s)}`)],
  ],
  learn: [
    ['Two ears are better than one', 'Sound is fast, but it needs time. It reaches the nearer microphone first. Your own two ears do the same: that is how you know where a car comes from.', { spot: 3, at: 3, noise: 1, since: 0 }],
    ['From time to place', 'Both at the same time means the middle: 5 m. Here the sound runs 2 m in a second. One second of difference moves the place by 1 m, because the sound goes both ways.', { spot: 7, at: 7, noise: 1, since: 0 }],
    ['Bats, whales and water pipes', 'Scientists follow whales like this, with microphones under water. Cities find leaks in buried pipes: they listen at two places and calculate where the hissing comes from.', { spot: 5, at: 5, noise: 1, since: 0 }],
  ],
  ask: [
    ['Both microphones hear the noise at the same moment. Where is the thief?', ['Exactly in the middle', 'At the left end', 'You cannot know'], 0, 'The way is equally long to both sides.'],
    ['The left microphone hears it first. Where is the thief?', ['Nearer to the left end', 'Nearer to the right end', 'Outside the corridor'], 0, 'The shorter way takes less time.'],
    ['Why does the code save millis() for each microphone?', ['To know how much later the other one heard it', 'To make the sound louder', 'To count the noises'], 0, 'Only the difference between the two times tells the place.'],
  ],
  explore: ['The corridor is 20 m long now. What must change in your formula?', 'What happens if you make two noises quickly, one after the other?', 'Close your eyes and let a friend clap. Point to the place. Now cover one ear and try again!'],
  rounds: [
    {
      sketch: `long left = 0;
long right = 0;

void setup() {
  pinMode(2, INPUT);
  pinMode(3, INPUT);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(2) == HIGH && left == 0) {
    left = millis();
  }
  if (digitalRead(3) == HIGH && right == 0) {
    right = millis();
  }
  if (left > 0 && right > 0) {
    float place = 5 + (left - right) / 1000.0;
    Serial.println(place);
    left = 0;
    right = 0;
    delay(1000);
  }
}
`,
      play: [{ secs: 0.5 }, { spot: 2, clap: 1, secs: 6 }, { spot: 8, clap: 2, secs: 6 }, { dark: 1, clap: 4, secs: 6 }, { guard: 7, secs: 1 }],
    },
  ],
})

// ---------- the copied car key ----------
const OLD_KEY = 5

export const KEY = secret({
  id: 'secret-key',
  title: '🕵️ Stop the car thief',
  parts: ['arduino', 'irrecv', 'led', 'resistor'],
  plans: [uno, module3('ir', 'irrecv', 'D11'), ledOn('D13')],
  lab: {
    lit: (s) => !!s.lit,
    part: { name: 'Car key', emoji: '🔑', help: '' },
    cell: false,
    noPart: true,
    problem: 'Your car opens when its key sends the number 5. A thief sits behind a bush with a small receiver. He has copied the number!',
    guess: { question: 'how can you stop a thief who can copy every number your key sends?', options: ['The key sends a new number every time', 'The key sends the number more quietly', 'A much longer number'], answer: 0, why: 'A long number can be copied as easily as a short one. But if every number works only once, the copied one is already old.' },
    start: { kind: 0, press: 0, copy: 0, wasPress: 0, wasCopy: 0, wasKind: 0, next: 11, code: 0, by: 0, age: 9, mine: 0, stolen: 0, lit: 0, heard: 0 },
    controls: [
      { kind: 'pick', key: 'kind', label: 'Which key do you use?', options: ['Old key: always 5', 'New key: 11, 12, 13 …'] },
      { kind: 'tap', key: 'press', label: '🔑 You: press your car key' },
      { kind: 'tap', key: 'copy', label: '🦹 Thief: send the copied number', when: (s) => s.heard > 0 },
    ],
    step: (s, dt, p) => {
      if (s.kind !== s.wasKind) return { wasKind: s.kind, heard: 0, next: 11, mine: 0, stolen: 0, code: 0, by: 0, age: 9 }
      if (s.press !== s.wasPress) {
        const code = s.kind ? s.next : OLD_KEY
        return { wasPress: s.press, code, heard: code, next: s.next + 1, by: 1, age: 0, stolen: 0, lit: p.on ? 1 : 0 }
      }
      if (s.copy !== s.wasCopy) return { wasCopy: s.copy, code: s.heard, by: 2, age: 0, lit: p.on ? 1 : 0 }
      const opens = p.on && !s.lit && s.age < 1
      return { age: s.age + dt, lit: p.on ? 1 : 0, mine: s.mine + (opens && s.by === 1 ? 1 : 0), stolen: opens && s.by === 2 ? 1 : s.stolen }
    },
    wire: () => gap,
    room: (s) => ({ irButton: s.age < 0.4 ? s.code : 0 }),
    say: (s) =>
      s.stolen
        ? `The thief sent the copied number ${s.code}, and your car opened! He drives away.`
        : s.by === 2 && s.age > 1
          ? `The thief sent ${s.code}. The car stays shut!`
          : s.by === 1
            ? `Your key has sent ${s.code}. The thief has heard it too.`
            : 'Press your car key. The thief behind the bush listens.',
    draw: (s, v) => {
      const flying = s.age < 0.9
      const from = s.by === 2 ? 60 : 330
      const x = from + (200 - from) * Math.min(1, s.age / 0.6)
      return (
        <>
          <Place is="night" floor={176} />
          <rect y={176} width={400} height={64} fill="#334155" />
          <g transform="translate(200 146)">
            <path d="M-66 20v-22q4-12 24-13l16-20h44l20 20q24 2 26 14v21z" fill={v.on ? '#fca5a5' : '#dc2626'} stroke="#1e293b" strokeWidth={3} />
            <path d="M-20-16l11-14h15v14zM12-30h12l12 14H12z" fill={v.on ? '#fef9c3' : '#bae6fd'} />
            <circle cx={-38} cy={22} r={13} fill="#1e293b" /><circle cx={38} cy={22} r={13} fill="#1e293b" />
          </g>
          <Tag x={200} y={90} color={v.on ? '#bbf7d0' : '#fff'}>{v.on ? '🔓 open' : '🔒 locked'}</Tag>
          <E e="🧑" x={336} y={142} size={38} />
          <T x={336} y={196} size={12} color="#fff">you</T>
          <E e="🦹" x={54} y={142} size={38} />
          <E e="🌳" x={22} y={146} size={44} />
          <T x={54} y={196} size={12} color="#fff">thief</T>
          {s.heard > 0 && <Tag x={62} y={100} color="#fecaca">{`copied: ${s.heard}`}</Tag>}
          {flying && s.code > 0 && <Tag x={x} y={120} color="#fde047">{String(s.code)}</Tag>}
          {s.stolen > 0 && <T x={200} y={50} size={18} color="#fca5a5">Stolen!</T>}
        </>
      )
    },
    model: 'A real car key uses radio, not infrared, and its next number is hidden in a secret formula. Here it just counts up.',
  },
  wire: ['Power the receiver (OUT → 11), LED → pin 13', 'IR receiver 📺: VCC → 5V, GND → GND, OUT → pin 11. LED: pin 13 → resistor → LED → GND. The LED is the lock: ON means open.', (s) => now(s.facts, 'powered:irrecv', 'ledWired')],
  code: {
    label: 'Code: the car listens to its key',
    hint: 'the first code is ready: the car opens for the number 5. (It needs the KidsRemote library: if the editor asks, install it in 📚 Library Manager.)',
    words: ['Remote.button', 'if', 'digitalWrite'],
    keep: ['exp0', 'exp1'],
    start: `#include "KidsRemote.h"
KidsRemote remote(11);

void setup() {
  remote.begin();
  pinMode(13, OUTPUT);
}

void loop() {
  int code = remote.button();
  if (code == 5) {
    digitalWrite(13, HIGH);
    delay(2000);
    digitalWrite(13, LOW);
  }
}
`,
  },
  tests: [
    ['Open your car with the old key', 'Press ▶ Start. In 🔬 Experiment: press your car key.', (s) => s.kind === 0 && s.mine >= 1],
    ['Be the thief: open it with the copied number', 'In 🔬 Experiment: wait until the car is locked again. Then let the thief send the copied number.', (s) => s.kind === 0 && s.stolen === 1],
    ['New key: your car opens 2 times', 'In 🧩 Code: make a box at the top, int last = 0; then open only if (code > last), and save last = code; In 🔬 Experiment: choose the new key and press it 2 times.', (s) => s.kind === 1 && s.mine >= 2],
    ['The thief fails', 'In 🔬 Experiment: wait until the car is locked, then let the thief send the copied number. The car must stay shut.', (s) => s.kind === 1 && s.mine >= 2 && s.by === 2 && s.age > 1.5 && s.age < 9 && !s.stolen],
  ],
  learn: [
    ['A copied signal is as good as the key', 'The car cannot see who sends a number. An old key always sends the same one, so a copy opens the car. Security people call this a replay attack.', { heard: 5, code: 5, by: 2, stolen: 1, lit: 1, age: 1 }],
    ['A number that works only once', 'Your car remembers the last number and accepts only a bigger one. The thief copied 12, but 12 is used up. This is called a rolling code.', { kind: 1, wasKind: 1, heard: 12, code: 12, by: 2, age: 0.3 }],
    ['Think one step further', 'A clever thief could send 13! That is why real keys do not count 11, 12, 13. A secret formula mixes the numbers, and only the car and the key know it. Bank codes on a phone also work only once.', { kind: 1, wasKind: 1, heard: 13 }],
  ],
  ask: [
    ['The last number was 20. The thief sends 20 again. What does the car do?', ['It stays shut, 20 is used up', 'It opens', 'It opens a little'], 0, '20 is not bigger than 20.'],
    ['You press the key 3 times far away from the car. The car has heard 20, the key now sends 24. Does the car open?', ['Yes, 24 is bigger than 20', 'No, it waits for 21', 'No, the key is broken'], 0, 'That is why we ask for bigger, and not for exactly one more.'],
    ['Why does a longer number not stop the thief?', ['He copies it without understanding it', 'Long numbers are always wrong', 'The car cannot count so far'], 0, 'A copy of a long number is still a perfect copy.'],
  ],
  explore: ['Press ■ Stop and ▶ Start again. Now let the thief send his number. Why does it work? What must a real car never forget?', 'Let a buzzer ring when an old number comes: an alarm for copied keys.', 'Invent a formula for the next number that the thief cannot guess.'],
  rounds: [
    { sketch: 'start', play: [{ secs: 0.5 }, { press: 1, secs: 3.5 }, { copy: 1, secs: 3.5 }] },
    {
      sketch: `#include "KidsRemote.h"
KidsRemote remote(11);
int last = 0;

void setup() {
  remote.begin();
  pinMode(13, OUTPUT);
}

void loop() {
  int code = remote.button();
  if (code > last) {
    last = code;
    digitalWrite(13, HIGH);
    delay(2000);
    digitalWrite(13, LOW);
  }
}
`,
      play: [{ kind: 1, secs: 0.5 }, { press: 2, secs: 3.5 }, { press: 3, secs: 3.5 }, { copy: 2, secs: 3 }],
    },
  ],
})

// ---------- Wi-Fi that sees through walls ----------
// how much a body between the router and the ESP32 swallows (their line is at 5)
const swallow = (y: number, most: number) => most * Math.exp(-(((y - 5) / 1.6) ** 2))
// at night the thief waits 3 seconds, walks through the room and waits again
const walker = (s: LabState) => (s.night ? Math.max(0, Math.min(10, ((s.time % 9) - 3) * 2.5)) : s.you)
const catAt = (s: LabState) => (s.cat ? 5 + 3 * Math.sin(s.t) : 0)
const strength = (s: LabState) => -50 + Math.round(Math.sin(s.t * 5)) - Math.round(swallow(walker(s), 13)) - (s.cat ? Math.round(swallow(catAt(s), 2)) : 0)

export const WIFI = secret({
  id: 'secret-wifi',
  title: '🕵️ The Wi-Fi that sees through walls',
  parts: ['esp32', 'led', 'resistor'],
  plans: [esp, ledOn('D2')],
  lab: {
    lit: (s) => strength(s) < -54,
    alive: 9,
    part: { name: 'Room', emoji: '📶', help: '' },
    cell: false,
    noPart: true,
    problem: 'Your room is dark. There is no camera and no motion sensor. There is only the Wi-Fi, as in every home.',
    guess: { question: 'can Wi-Fi notice a person who walks through the room?', options: ['Yes, a body weakens the signal', 'No, Wi-Fi goes through everything', 'Only if the person has a phone'], answer: 0, why: 'Your body is mostly water, and water swallows a part of the Wi-Fi waves. When you stand between the router and the ESP32, less arrives.' },
    start: { you: 0, cat: 0, night: 0, time: 0, quiet: 0, wasCat: 0 },
    controls: [
      { kind: 'slide', key: 'you', label: '🚶 Walk through the room', min: 0, max: 10, step: 0.5, ends: ['door', 'window'], when: (s) => !s.night },
      { kind: 'toggle', key: 'cat', label: '🐈 Let the cat in', on: '🐈 The cat is in the room. Take it out' },
      { kind: 'toggle', key: 'night', label: '🌙 Night: a thief comes', on: '🌙 It is night. Switch the light on' },
    ],
    step: (s, dt, p) => ({ time: s.night ? s.time + dt : 0, wasCat: s.cat, quiet: p.on || s.cat !== s.wasCat ? 0 : s.quiet + dt }),
    wire: () => gap,
    room: (s) => ({ rssi: strength(s) }),
    say: (s, v) =>
      v.on
        ? swallow(walker(s), 13) > 2
          ? 'Alarm! Somebody weakens the Wi-Fi. Nobody was seen and nobody was touched.'
          : 'Alarm, but nobody is there! Step to the door, then press Stop and Start: your code must measure the empty room first.'
        : s.night
          ? 'It is night. The thief has no phone with him. Does your Wi-Fi notice him?'
          : swallow(s.you, 13) > 6
            ? 'You stand between the router and the ESP32. The signal gets weaker.'
            : 'The way is free. The Wi-Fi arrives with about −50.',
    draw: (s, v) => {
      const Y = (m: number) => 40 + m * 16
      const y = walker(s)
      const loss = swallow(y, 13)
      const ink = s.night ? '#fff' : '#1e293b'
      return (
        <>
          <rect width={400} height={240} fill={s.night ? '#0f172a' : '#fef9c3'} />
          <rect x={80} y={18} width={240} height={204} fill={s.night ? '#1e293b' : '#fffbeb'} stroke="#78716c" strokeWidth={8} />
          {Array.from({ length: 9 }, (_, i) => {
            const k = (i / 9 + s.t * 0.25) % 1
            const x = 62 + k * 276
            return <path key={i} d={`M${x} ${104}q9 16 0 32`} fill="none" stroke="#6366f1" strokeWidth={4} strokeLinecap="round" opacity={x > 200 ? 1 - loss / 16 : 1} />
          })}
          <E e="📡" x={38} y={120} size={38} />
          <T x={38} y={158} size={12} color={ink}>router</T>
          <rect x={344} y={102} width={42} height={36} rx={5} fill="#111827" stroke="#94a3b8" strokeWidth={2} />
          <T x={365} y={124} size={10} color="#fff">ESP32</T>
          <circle cx={365} cy={88} r={9} fill={v.on ? '#ef4444' : '#7f1d1d'} stroke="#94a3b8" strokeWidth={2} />
          {v.on && <circle cx={365} cy={88} r={18} fill="#ef4444" opacity={0.35} />}
          {s.night ? <circle cx={200} cy={Y(y)} r={17} fill="#334155" stroke="#64748b" strokeWidth={2} /> : <E e="🚶" x={200} y={Y(y)} size={34} />}
          {s.cat > 0 && <E e="🐈" x={250} y={Y(catAt(s))} size={22} />}
          <T x={365} y={178} size={11} color={ink}>strength</T>
          <T x={365} y={198} size={18} color={ink}>{v.running ? String(strength(s)).replace('-', '−') : '?'}</T>
          <T x={110} y={38} size={11} color={ink}>door</T>
          <T x={116} y={212} size={11} color={ink}>window</T>
        </>
      )
    },
    model: 'In a real home the signal jumps around more, and a waiting person may be missed. Real systems listen to many waves at once.',
  },
  wire: ['Wire an LED to ESP32 pin 2', 'Add the ESP32 ⬛, an LED and a resistor. Wire pin 2 → resistor → LED → GND. The Wi-Fi needs no wire!', (s) => now(s.facts, 'ledWired')],
  code: {
    label: 'Code: alarm when the Wi-Fi changes',
    hint: 'in setup(), join the Wi-Fi and save calm = WiFi.RSSI(); That is the strength of the empty room. In loop(), read it again. If abs(now - calm) > 4, switch pin 2 on. Else switch it off.',
    words: ['WiFi.begin', 'WiFi.RSSI', 'if', 'digitalWrite'],
  },
  tests: [
    ['Walk through the room: alarm!', 'Stay at the door and press ▶ Start. Wait 3 seconds. Then, in 🔬 Experiment, walk slowly to the middle.', (s, v) => !s.night && swallow(s.you, 13) > 4 && now(v.facts, 'lit')],
    ['Go out: no alarm', 'In 🔬 Experiment: walk back to the door. The alarm must stay off for 3 seconds.', (s) => !s.night && !s.cat && s.you <= 1 && s.quiet >= 3],
    ['The cat may walk around', 'In 🔬 Experiment: let the cat in and stay at the door. A cat is small: no alarm for 4 seconds.', (s) => !s.night && !!s.cat && s.you <= 1 && s.quiet >= 4],
    ['Catch the thief in the dark', 'In 🔬 Experiment: switch to night and wait. The alarm must ring when the thief walks through.', (s, v) => !!s.night && swallow(walker(s), 13) > 4 && now(v.facts, 'lit')],
  ],
  learn: [
    ['Your body throws a Wi-Fi shadow', 'Wi-Fi goes through walls, but water swallows a part of it. You are mostly water. So the ESP32 notices you, even without light and without a camera.', { you: 5 }],
    ['First learn what is normal', 'Your code measured the empty room and remembered it as calm. Then it looked for changes. The limit of 4 is big enough for the cat, and small enough for a thief.', { cat: 1 }],
    ['What researchers do with it', 'Researchers use Wi-Fi to notice that an old person has fallen, and even to measure breathing. Nobody is filmed. But it also works through walls, so it needs rules.', { night: 1 }],
  ],
  ask: [
    ['Why does the Wi-Fi get weaker when you stand in between?', ['The water in your body swallows a part of it', 'You are warmer than the air', 'Your clothes are made of metal'], 0, 'Water is good at swallowing these waves.'],
    ['The empty room has −50. Now the ESP32 reads −60. What does it mean?', ['Less Wi-Fi arrives, something is in the way', 'More Wi-Fi arrives', 'The ESP32 is cold'], 0, 'Nearer to 0 is stronger. −60 is weaker than −50.'],
    ['You set the limit to 1. What goes wrong?', ['The cat sets off the alarm', 'The thief is never found', 'The Wi-Fi stops'], 0, 'Even small changes would ring. A good limit ignores small things.'],
  ],
  explore: ['Change the limit from 4 to 1, and then to 20. When do you get a false alarm? When do you miss the thief?', 'Count how many people walk through: add 1 each time the alarm begins.', 'With a real ESP32: print WiFi.RSSI() and walk between it and your router. What is your shadow?'],
  rounds: [
    {
      sketch: `#include <WiFi.h>
int calm = 0;

void setup() {
  pinMode(2, OUTPUT);
  WiFi.begin("MyHomeWiFi", "password");
  delay(2000);
  calm = WiFi.RSSI();
}

void loop() {
  int now = WiFi.RSSI();
  if (abs(now - calm) > 4) {
    digitalWrite(2, HIGH);
  } else {
    digitalWrite(2, LOW);
  }
  delay(200);
}
`,
      play: [{ secs: 3 }, { you: 5, secs: 1 }, { you: 0, secs: 4 }, { cat: 1, secs: 10 }, { cat: 0, night: 1, secs: 9 }],
    },
  ],
})
KEY.rounds[0].sketch = KEY.mission.code
