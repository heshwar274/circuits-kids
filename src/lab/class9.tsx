import type { BookMission } from '../book/kit'
import { Arrow, Bar, Crowd, E, Flow, Glass, Line, Place, T, Tag } from './draw'
import { lab } from './kit'
import { CLOSED, OPEN, contact } from './types'
import type { LabState } from './types'

// ---------- 🔬 Class 9: experiments for "Exploration" ----------
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x))
const FALLING = [['🎱 Steel ball', 0.002], ['📄 Flat sheet of paper', 1.6], ['⚪ The same paper, crumpled', 0.06]] as [string, number][] // how much the air brakes them
const FLOORS = [['Stone floor', 0.002], ['Carpet', 0.012], ['Thick foam', 0.12]] as [string, number][] // how deep they give way, in metres
const hitForce = (s: LabState) => (0.2 * 9.8 * s.high) / FLOORS[s.floor][1]
const LOAD = 120 // kg
const MOTOR = 35 // kg: what the little motor can pull
const CORE = 0.25 // where the hidden nucleus sits: −1 … 1
const SUSPECTS = ['🦅', '🦇', '🐟', '🐸', '🐍', '🦋', '🐬', '🐢']
const NAMES = ['Eagle', 'Bat', 'Fish', 'Frog', 'Snake', 'Butterfly', 'Dolphin', 'Tortoise']
// 🕵️ clue, and for which suspects the answer is yes
const CLUES: [string, number[]][] = [
  ['It has a backbone', [0, 1, 2, 3, 4, 6, 7]],
  ['It can fly', [0, 1, 5]],
  ['It feeds its young with milk', [1, 6]],
  ['It lives in the sea', [2, 6]],
  ['It has feathers', [0]],
]
const ROOFS = [['⬛ Black tar', 0.05, '#1f2937'], ['◻️ White paint', 0.8, '#f8fafc'], ['🌿 Roof garden', 0.68, '#22c55e']] as [string, number, string][]

// the suspects who still fit the clues that were asked
const stillIn = (s: LabState) =>
  SUSPECTS.map((_, i) => i).filter((i) => CLUES.every(([, yes], c) => !(s.asked & (1 << c)) || yes.includes(i) === yes.includes(s.thief ? 1 : 6)))
const asked = (s: LabState) => CLUES.filter((_, c) => s.asked & (1 << c)).length

export const LABS_9: BookMission[] = [
  // ---------- 1. Exploration: Entering the World of Secondary Science ----------
  lab(9, {
    id: 'b9-modeltest',
    title: 'Test your model',
    part: ['Landing plate', '🎯', 'A plate on the ground. When something lands on it, the loop closes and the clock stops.'],
    out: { kind: 'lamp', color: 'green', what: 'landed' },
    problem: 'A drone must drop parcels exactly on time. You have a simple rule: time = √(height ÷ 4.9). It does not know anything about air. When is such a simple model good enough?',
    guess: ['a flat sheet of paper and the same sheet crumpled fall from the same height. What happens?', ['They land together, they weigh the same', 'The crumpled one lands much earlier', 'The flat one lands earlier'], 1, 'Both have the same weight, but the flat sheet must push much more air aside. For the crumpled one we can nearly ignore the air. For the flat one we cannot!'],
    start: { thing: 0, high: 3, drop: 0, was: 0, y: 3, v: 0, time: 0, fit: 0 },
    controls: [
      { kind: 'pick', key: 'thing', label: 'What do you drop?', options: FALLING.map(([n]) => n) },
      { kind: 'slide', key: 'high', label: '📏 From how high?', min: 1, max: 10, step: 1, ends: ['1 m', '10 m'] },
      { kind: 'tap', key: 'drop', label: '✋ Let it fall!' },
    ],
    step: (s, dt) => {
      if (s.drop !== s.was) return { was: s.drop, y: s.high, v: 0, time: 0, fit: 0 }
      if (!s.drop || s.fit) return s.drop ? {} : { y: s.high }
      let { y, v, time } = s
      for (let i = 0; i < 10 && y > 0; i++) {
        v += (9.8 - FALLING[s.thing][1] * v * v) * (dt / 10)
        y -= v * (dt / 10)
        time += dt / 10
      }
      return { y: Math.max(0, y), v, time, fit: y <= 0 ? (Math.abs(time - Math.sqrt(s.high / 4.9)) < 0.12 * Math.sqrt(s.high / 4.9) ? 1 : 2) : 0 }
    },
    wire: (s) => contact(s.fit > 0),
    say: (s) => {
      const t = Math.sqrt(s.high / 4.9)
      return s.fit === 1 ? `Measured ${s.time.toFixed(2)} s, the model said ${t.toFixed(2)} s. Good enough! Here you may ignore the air.` : s.fit === 2 ? `Measured ${s.time.toFixed(2)} s, the model said only ${t.toFixed(2)} s. The model has failed: the air matters here.` : s.drop ? 'It is falling…' : `The model says: ${t.toFixed(2)} seconds from ${s.high} m. Now test it!`
    },
    draw: (s, v) => {
      const Y = (m: number) => 205 - m * 17
      return (
        <>
          <Place is="day" floor={212} />
          <E e="🚁" x={130} y={Y(s.high) - 26} size={34} />
          <Line path={[[60, Y(0)], [60, Y(10)]]} w={3} />
          {[0, 2, 4, 6, 8, 10].map((m) => <g key={m}><Line path={[[54, Y(m)], [66, Y(m)]]} w={2} /><T x={36} y={Y(m) + 4}>{`${m} m`}</T></g>)}
          <rect x={90} y={207} width={80} height={8} rx={3} fill={v.on ? '#22c55e' : '#b45309'} stroke="#1e293b" strokeWidth={2} />
          {s.thing === 1 ? <rect x={108 + Math.sin(s.y * 5) * 14} y={Y(s.y) - 6} width={44} height={5} fill="#fff" stroke="#1e293b" transform={`rotate(${Math.sin(s.y * 5) * 14} 130 ${Y(s.y) - 4})`} /> : <circle cx={130} cy={Y(s.y) - 9} r={9} fill={s.thing ? '#fff' : '#475569'} stroke="#1e293b" strokeWidth={2} />}
          {s.drop > 0 && !s.fit && s.thing === 1 && <Arrow from={[170, Y(s.y) + 10]} to={[170, Y(s.y) - 22]} color="#0ea5e9" />}
          <rect x={215} y={40} width={170} height={120} rx={10} fill="#fff" stroke="#94a3b8" strokeWidth={2} />
          <T x={300} y={62} size={13}>the model says</T>
          <T x={300} y={86} size={20} color="#2563eb">{`${Math.sqrt(s.high / 4.9).toFixed(2)} s`}</T>
          <T x={300} y={112} size={13}>the clock says</T>
          <T x={300} y={136} size={20} color={s.fit === 2 ? '#dc2626' : '#16a34a'}>{s.drop ? `${s.time.toFixed(2)} s` : '—'}</T>
          <T x={300} y={154} size={11}>{s.fit === 1 ? '✅ model fits' : s.fit === 2 ? '❌ model fails' : ''}</T>
        </>
      )
    },
    tests: [
      ['Steel ball: check the model', 'drop the steel ball and compare the two times.', (s, v) => v.on && s.thing === 0 && s.fit === 1],
      ['Find something for which the model fails', 'which thing is stopped most by the air?', (s, v) => v.on && s.fit === 2],
      ['Make the paper fit the model', 'same paper, same weight. Change only its shape!', (s, v) => v.on && s.thing === 2 && s.fit === 1],
    ],
    explore: ['Drop the crumpled paper from 10 m. Does the model still fit? Why not?', 'Do it for real: a book, and a paper lying on top of it. They fall together! What does the book do for the paper?', 'You want to guess how long your way to school takes. What can you ignore, and what not?'],
    learn: [
      ['A model leaves things out', 'Reality has too many details. A model keeps only what matters for the question. A map has no trees, and our rule has no air. That is not a mistake, as long as you know where it stops working.', { thing: 0, high: 8, drop: 1, was: 1, y: 4 }],
      ['Today: models everywhere', 'Weather apps, cricket ball tracking and crash tests all run on models. Scientists test them against measurements again and again, and improve them. The same did you, just now.', { thing: 1, high: 8, drop: 1, was: 1, y: 5 }],
    ],
    ask: ['When is a simple model good?', ['When it fits the measurements well enough for your question', 'When it has no formula', 'When it contains every detail'], 0, 'Every model has limits. Good scientists know them.'],
    play: [{ drop: 1, secs: 1.5 }, { thing: 1, drop: 2, secs: 2.5 }, { thing: 2, drop: 3, secs: 1.8 }],
  }),

  // ---------- 2. Cell: The Building Block of Life ----------
  lab(9, {
    id: 'b9-carrot',
    title: 'Crunchy or soft?',
    part: ['Carrot bridge', '🥕', 'A carrot strip holds two metal strips apart. When it goes soft, it bends, and they touch.'],
    out: { kind: 'bell', what: 'too soft' },
    problem: 'Your salad was crisp at noon. You put salt on it, and an hour later it is soft and wet. Nobody touched it. Who took the crunch?',
    guess: ['a carrot strip lies in very salty water. What happens?', ['Salt water flows in, it swells', 'Water leaves its cells, it goes soft', 'Nothing, a carrot has a skin'], 1, 'The cell membrane lets water through, but not the salt. Water moves to the side with more salt: out of the cells. They lose their pressure, like a bicycle tyre losing air.'],
    start: { salt: 0, firm: 1 },
    controls: [{ kind: 'slide', key: 'salt', label: '🧂 Salt in the water', min: 0, max: 10, step: 0.5, ends: ['plain water', 'very salty'] }],
    step: (s, dt) => ({ firm: clamp(s.firm + (s.salt < 1 ? 0.35 : s.salt < 2 ? 0 : -0.07 * s.salt) * dt) }),
    wire: (s) => contact(s.firm < 0.3),
    say: (s, v) => (v.on ? 'DING! The cells have lost so much water that the strip hangs down like rubber.' : s.salt >= 2 && s.firm > 0 ? 'More salt outside than inside: water leaves the cells through the membrane…' : s.salt < 1 && s.firm < 1 ? 'Less salt outside: the water goes back in. The cells press against their walls again.' : s.salt >= 1 ? 'The same on both sides: as much water goes in as out.' : 'The cells are full to the brim and press against their walls: crunchy!'),
    draw: (s, v) => {
      const bend = (1 - s.firm) * 46
      const c = 1 - (1 - s.firm) * 0.42
      const out = s.salt >= 2 && s.firm > 0.02
      const back = s.salt < 1 && s.firm < 0.99
      return (
        <>
          <Place is="lab" floor={222} />
          <Glass x={15} y={80} w={180} h={136} level={0.88} color={`hsl(200 85% ${80 - s.salt}%)`}>
            <Crowd x={20} y={100} w={170} h={112} n={Math.round(s.salt * 5)} t={v.running ? s.t * 0.4 : 0} wild={5} color="#fff" r={2.5} />
          </Glass>
          <rect x={28} y={128} width={16} height={84} fill="#94a3b8" />
          <path d={`M 38 120 Q 110 ${118 + bend * 0.3} 175 ${120 + bend}`} fill="none" stroke="#f97316" strokeWidth={16} strokeLinecap="round" />
          <Line path={[[150, 190], [195, 190]]} color="#b45309" w={5} />
          <Line path={[[165, 130 + bend], [165, 142 + bend]]} color="#b45309" w={5} />
          {/* one cell, big */}
          <rect x={235} y={55} width={140} height={120} rx={10} fill="#fff7ed" stroke="#65a30d" strokeWidth={7} />
          <g transform={`translate(305 115) scale(${c})`}>
            <rect x={-64} y={-54} width={128} height={108} rx={22} fill="#fdba74" stroke="#ea580c" strokeWidth={3} />
            <ellipse rx={42} ry={34} fill="#7dd3fc" stroke="#0284c7" strokeWidth={2} />
            <circle cx={-48} cy={-38} r={9} fill="#7c3aed" />
          </g>
          {v.running && out && <><Flow path={[[305, 115], [305, 20]]} t={s.t} n={4} speed={0.5} color="#38bdf8" r={5} /><Flow path={[[305, 115], [392, 115]]} t={s.t} n={4} speed={0.5} color="#38bdf8" r={5} /></>}
          {v.running && back && <><Flow path={[[305, 15], [305, 110]]} t={s.t} n={4} speed={0.5} color="#38bdf8" r={5} /><Flow path={[[215, 115], [300, 115]]} t={s.t} n={4} speed={0.5} color="#38bdf8" r={5} /></>}
          <T x={305} y={196}>one carrot cell</T>
          <T x={305} y={212} size={11}>green wall, orange membrane</T>
          <Bar x={30} y={35} w={110} value={s.firm} color="#f97316" label="crunch" />
        </>
      )
    },
    tests: [
      ['Make the carrot soft', 'put a lot of salt into the water and watch the cell.', (s, v) => v.on && s.salt > 3],
      ['Make it crunchy again', 'where must the water go now? Change only the salt.', (s, v) => !v.on && s.firm > 0.95],
    ],
    explore: ['Find the amount of salt where nothing changes. Why is there such a point?', 'Why do pickles with a lot of salt or sugar not go bad? What happens to the bacteria?', 'Do it at home with two potato strips: plain and very salty water, one hour.'],
    learn: [
      ['Osmosis', 'The membrane chooses: water may pass, salt may not. Water moves from where there is more water to where there is less, until both sides are balanced. This is called osmosis.', { salt: 8, firm: 0.5 }],
      ['Today: why the drip in hospital is salty', 'A drip for patients has exactly 0.9 percent salt, like our blood. With plain water the blood cells would swell and burst. With too much salt they would shrink.', { salt: 0, firm: 0.95 }],
    ],
    ask: ['What gives a plant cell its stiffness?', ['The water pressing against the cell wall', 'The nucleus', 'The salt'], 0, 'A full cell is stiff like a full tyre. Without water the plant wilts.'],
    play: [{ salt: 8, secs: 2 }, { salt: 0, secs: 3.5 }],
  }),

  // ---------- 3. Tissues in Action ----------
  lab(9, {
    id: 'b9-finger',
    title: 'Robot finger',
    part: ['Finger tip', '☝️', 'A metal pad on the tip of a robot finger. When the finger holds the ball, the loop closes.'],
    out: { kind: 'lamp', color: 'green', what: 'the ball is held' },
    problem: 'You build a robot hand for somebody who has lost theirs. The finger has strings like the tendons in your hand. But a string can do only one thing …',
    guess: ['one muscle bends your finger. Who makes it straight again?', ['The same muscle pushes it back', 'Another muscle pulls from the other side', 'It jumps back by itself'], 1, 'Muscles can only pull, never push. So they work in pairs: when one pulls, the other one lets go. Feel your upper arm: biceps in front, triceps behind.'],
    start: { front: 0, back: 0, cut: 0, bend: 0 },
    controls: [
      { kind: 'hold', key: 'front', label: '💪 Hold: the front muscle pulls', on: '💪 The front muscle pulls' },
      { kind: 'hold', key: 'back', label: '💪 Hold: the back muscle pulls', on: '💪 The back muscle pulls' },
      { kind: 'toggle', key: 'cut', label: '✂️ Cut the tendon at the back', on: '✂️ The back tendon is cut' },
    ],
    step: (s, dt) => ({ bend: clamp(s.bend + ((s.front ? 1.6 : 0) - (s.back && !s.cut ? 1.6 : 0)) * dt) }),
    wire: (s) => contact(s.bend > 0.92),
    say: (s, v) =>
      s.back && s.cut ? 'The back muscle pulls with all its might, but the finger does not move. The tendon is cut: the force does not arrive.'
      : s.front && s.back ? 'Both pull at the same time: the finger is stiff and does not move.' : s.front ? 'The front muscle gets shorter and pulls the tendon. The finger bends.' : s.back ? 'The back muscle pulls, the front one lets go. The finger gets straight.' : v.on ? 'It holds the ball, although no muscle pulls now. Nobody has pulled it open yet.' : 'The muscles rest. Nothing moves by itself.',
    draw: (s, v) => {
      const a = (s.bend * 62 * Math.PI) / 180
      const P: number[][] = [[150, 175]]
      let dir = -Math.PI / 2
      for (const len of [52, 42, 30]) {
        const [x, y] = P[P.length - 1]
        P.push([x + Math.cos(dir) * len, y + Math.sin(dir) * len])
        dir += a
      }
      const side = (d: number) => P.map(([x, y], i) => {
        const [x2, y2] = P[Math.min(3, i + 1)]
        const [x1, y1] = P[Math.min(2, i)]
        const L = Math.hypot(x2 - x1, y2 - y1) || 1
        return [x + (d * -(y2 - y1)) / L, y + (d * (x2 - x1)) / L]
      })
      const muscle = (x: number, on: number, name: string) => (
        <g>
          <ellipse cx={x} cy={on ? 212 : 215} rx={on ? 17 : 10} ry={on ? 17 : 22} fill={on ? '#dc2626' : '#f87171'} stroke="#7f1d1d" strokeWidth={2} />
          <T x={x + (x < 150 ? -58 : 58)} y={218} size={11}>{name}</T>
        </g>
      )
      return (
        <>
          <Place is="body" floor={240} />
          <Line path={P} color="#e2e8f0" w={24} />
          {P.slice(0, 3).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={10} fill="#94a3b8" stroke="#1e293b" strokeWidth={2} />)}
          <Line path={[[178, 200], ...side(14)]} color={s.front ? '#dc2626' : '#a8a29e'} w={4} />
          {s.cut ? <><Line path={[[122, 200], side(-14)[0]]} color="#a8a29e" w={4} /><E e="✂️" x={112} y={150} size={20} /></> : <Line path={[[122, 200], ...side(-14)]} color={s.back ? '#dc2626' : '#a8a29e'} w={4} />}
          {muscle(122, s.back, 'back muscle')}
          {muscle(178, s.front, 'front muscle')}
          <circle cx={212} cy={128} r={19} fill="#22c55e" stroke="#166534" strokeWidth={2} />
          {v.on && <E e="✨" x={212} y={98} size={22} />}
          <T x={318} y={60} size={13}>your own arm</T>
          <Line path={[[285, 155], [300, 95]]} color="#c68642" w={18} />
          <Line path={[[285, 155], [285 + Math.cos(-s.bend * 1.5) * 62, 155 + Math.sin(-s.bend * 1.5) * 62]]} color="#c68642" w={14} />
          <ellipse cx={304} cy={124} rx={5 + (s.front ? 6 : 0)} ry={22} fill="#ef4444" opacity={0.85} transform="rotate(14 304 124)" />
          <ellipse cx={280} cy={120} rx={5 + (s.back ? 6 : 0)} ry={22} fill="#ef4444" opacity={0.85} transform="rotate(14 280 120)" />
          <T x={318} y={185} size={11}>one bends it,</T>
          <T x={318} y={198} size={11}>one stretches it</T>
        </>
      )
    },
    tests: [
      ['Hold the ball', 'hold the button of the muscle that bends the finger.', (_, v) => v.on],
      ['Let go of the ball', 'the same muscle cannot do it. Who can?', (s, v) => !v.on && s.bend < 0.1 && s.cut === 0],
      ['Cut a tendon: what is lost?', 'hold the ball again, cut the back tendon and try to open the finger.', (s, v) => v.on && s.cut === 1 && s.back === 1],
    ],
    explore: ['Hold both muscles together. When do you do that with your own arm?', 'Put a hand on your upper arm, bend and stretch. Which side gets thick when?', 'Build one: a straw with cuts, a thread inside, a paper hand.'],
    learn: [
      ['A team of tissues', 'Muscle tissue gets shorter and pulls. Tendons tie muscle to bone, ligaments tie bone to bone. Nerve tissue gives the command. Only together they can move a finger.', { front: 1, bend: 0.6 }],
      ['Today: hands from a printer', 'Bionic hands feel the tiny electricity of the muscles in the arm and turn it into movement. Open groups share free plans, so a hand can be printed for very little money.', { bend: 1 }],
    ],
    ask: ['What ties a muscle to a bone?', ['A ligament', 'A tendon', 'A nerve'], 1, 'Tendon: muscle to bone. Ligament: bone to bone.'],
    play: [{ front: 1 }, { front: 0, back: 1 }, { back: 0, front: 1 }, { front: 0, cut: 1, back: 1 }],
  }),

  // ---------- 4. Describing Motion Around Us ----------
  lab(9, {
    id: 'b9-race',
    title: 'Read the race',
    part: ['Finish line', '🏁', 'A strip at 100 metres. It closes the loop when YOUR car is the first to cross it.'],
    out: { kind: 'lamp', color: 'green', what: 'you win' },
    problem: 'Your rival drives at a steady 10 metres per second from the start. You start from rest, but you can speed up. Can you win? The graph knows it before the race is over.',
    guess: ['on a graph of place and time, two lines cross. What happens at that moment?', ['The cars crash', 'One car is just overtaking the other', 'Both have the same speed'], 1, 'Where the lines cross, both are at the same place at the same time: overtaking. The steeper line is the faster car, and there your line is already steeper.'],
    start: { a: 1, go: 0, was: 0, time: 0, win: 0, last: 1 },
    controls: [
      { kind: 'slide', key: 'a', label: '🚀 Your acceleration', min: 0.5, max: 6, step: 0.5, ends: ['lazy', 'rocket'] },
      { kind: 'tap', key: 'go', label: '🚦 Go!' },
    ],
    step: (s, dt) => {
      if (s.go !== s.was || s.a !== s.last) return { was: s.go, last: s.a, time: 0, win: 0, ...(s.a !== s.last ? { go: 0, was: 0 } : {}) }
      if (!s.go || s.win) return {}
      const time = s.time + dt * 2.5
      const mine = (s.a * time * time) / 2
      return { time, win: mine >= 100 ? 1 : 10 * time >= 100 ? 2 : 0 }
    },
    wire: (s) => contact(s.win === 1),
    say: (s) => {
      const meet = 200 / s.a
      return s.win === 1 ? `You win after ${s.time.toFixed(1)} s! You overtook at ${meet.toFixed(0)} m, where the lines cross.` : s.win === 2 ? 'The rival wins. Your line was still below when theirs reached 100 m.' : s.go ? `After ${s.time.toFixed(1)} s: rival ${(10 * s.time).toFixed(0)} m, you ${((s.a * s.time ** 2) / 2).toFixed(0)} m. Your speed: ${(s.a * s.time).toFixed(0)} m/s.` : `Every second you get ${s.a} m/s faster. Press Go!`
    },
    draw: (s) => {
      const gx = (t: number) => 60 + t * 28
      const gy = (m: number) => 148 - m * 1.15
      const pts = (f: (t: number) => number) => Array.from({ length: 41 }, (_, i) => (s.time * i) / 40).map((t) => [gx(t), gy(Math.min(100, f(t)))])
      const mine = (t: number) => (s.a * t * t) / 2
      const X = (m: number) => 30 + Math.min(102, m) * 3.2
      const meet = 20 / s.a
      return (
        <>
          <Place is="day" floor={168} />
          <rect y={170} width={400} height={64} fill="#475569" />
          <Line path={[[20, 202], [390, 202]]} color="#fff" w={2} dash="12 10" />
          <rect x={X(100) + 12} y={170} width={10} height={64} fill="#fff" stroke="#111" strokeDasharray="6 6" strokeWidth={5} />
          <E e="🚙" x={X(10 * s.time)} y={185} size={28} flip />
          <E e="🏎️" x={X(mine(s.time))} y={218} size={28} flip />
          <rect x={50} y={18} width={320} height={136} rx={6} fill="#fff" opacity={0.92} />
          <Line path={[[60, 24], [60, 148], [362, 148]]} color="#1e293b" w={2.5} />
          <T x={30} y={40} size={11}>place</T>
          <T x={30} y={53} size={11}>100 m</T>
          <T x={385} y={152} size={11}>time</T>
          {[2, 4, 6, 8, 10].map((t) => <T key={t} x={gx(t)} y={162} size={10}>{`${t}s`}</T>)}
          <Line path={[[60, gy(100)], [362, gy(100)]]} color="#94a3b8" w={1.5} dash="4 4" />
          {s.time > 0 && <><Line path={pts((t) => 10 * t)} color="#2563eb" w={4} /><Line path={pts(mine)} color="#dc2626" w={4} /></>}
          {s.time > meet && meet * 10 < 100 && <circle cx={gx(meet)} cy={gy(10 * meet)} r={8} fill="none" stroke="#16a34a" strokeWidth={3} />}
          <T x={95} y={38} size={11} color="#2563eb">rival</T>
          <T x={95} y={52} size={11} color="#dc2626">you</T>
        </>
      )
    },
    tests: [
      ['Lose a race and look at the graph', 'start with a small acceleration and press Go.', (s) => s.win === 2],
      ['Win the race', 'how much acceleration do you need at least?', (_, v) => v.on],
      ['Overtake exactly at the half: 50 metres', 'the lines must cross at 50 m. Try it, or calculate it: place = 200 ÷ acceleration.', (s, v) => v.on && 200 / s.a >= 45 && 200 / s.a <= 55],
    ],
    explore: ['What is the smallest acceleration that still wins?', 'What does a flat part of such a graph mean? What would a line going down mean?', 'Draw the graph of your way to school, with the stop at the shop.'],
    learn: [
      ['The steeper, the faster', 'On a graph of place and time, the steepness is the speed. A straight line is steady motion. A curve that gets steeper means speeding up: the velocity changes. That is acceleration.', { a: 4, go: 1, was: 1, last: 4, time: 5.6 }],
      ['Today: every ride is a graph', 'Maps on your phone, metro trains and delivery apps draw such curves all the time. They tell when you arrive, and where the jam is: where the line is flat.', { a: 2.5, go: 1, was: 1, last: 2.5, time: 7 }],
    ],
    ask: ['What does a straight, sloping line on a place-time graph mean?', ['The car stands still', 'The car moves with steady speed', 'The car speeds up'], 1, 'The same distance in every second.'],
    play: [{ go: 1, secs: 4.6 }, { a: 3, secs: 0.2 }, { go: 1, secs: 4 }, { a: 4, secs: 0.2 }, { go: 1, secs: 4 }],
  }),

  // ---------- 5. Exploring Mixtures and their Separation ----------
  lab(9, {
    id: 'b9-tyndall',
    title: 'Make light visible',
    part: ['Side eye', '👁️', 'A light sensor at the side of the glass. It only sees light that is thrown out of the beam.'],
    out: { kind: 'lamp', color: 'yellow', what: 'the beam is seen' },
    problem: 'A laser beam crosses a room, and you see only the dot on the wall. In fog you suddenly see the whole beam. Where does it hide, and how can you bring it out?',
    guess: ['you shine a laser through clear salt water. Can you see the beam from the side?', ['Yes, salt makes it glow', 'No, it stays invisible', 'Only in blue'], 1, 'The salt particles are far too small to throw light aside. The bigger specks in milk do: they scatter the light into your eye. This is the Tyndall effect.'],
    start: { mix: 0, mud: 1, last: 0 },
    controls: [{ kind: 'pick', key: 'mix', label: 'What is in the glass?', options: ['🧂 Salt water', '🥛 Water with a drop of milk', '🟤 Muddy water'] }],
    step: (s, dt) => (s.mix !== s.last ? { last: s.mix, mud: 1 } : { mud: s.mix === 2 ? Math.max(0, s.mud - dt * 0.16) : 1 }),
    wire: (s) => contact(s.mix === 1 || (s.mix === 2 && s.mud > 0.3)),
    say: (s, v) => (s.mix === 0 ? 'A solution: the particles are too small. The light goes straight through, unseen.' : s.mix === 1 ? 'A colloid: the specks are big enough to throw light aside, but too small to sink. There is the beam!' : v.on ? 'A suspension: big grains throw light aside, but look, they are sinking…' : 'The mud lies at the bottom. The water is clear, and the beam has vanished again.'),
    draw: (s, v) => {
      const seen = v.running && (s.mix === 1 || (s.mix === 2 && s.mud > 0.3))
      return (
        <>
          <Place is="dark" floor={240} />
          <rect x={10} y={102} width={58} height={22} rx={5} fill="#dc2626" stroke="#fff" strokeWidth={1.5} />
          <T x={39} y={117} size={11} color="#fff">laser</T>
          <Glass x={120} y={40} w={170} h={150} level={0.9} color={s.mix === 2 ? (s.mud > 0.3 ? '#a8a29e' : '#cbd5e1') : ['#bae6fd', '#e0f2fe'][s.mix]} />
          {v.running && <Line path={[[68, 113], [120, 113]]} color="#ef4444" w={seen ? 2 : 1} dash={seen ? undefined : '2 6'} />}
          {v.running && seen && <><Line path={[[122, 113], [288, 113]]} color="#f87171" w={14 * (s.mix === 2 ? s.mud : 1)} /><Line path={[[122, 113], [288, 113]]} color="#fff" w={2} /></>}
          <g opacity={0.9}>
            {s.mix === 0 && <Crowd x={122} y={56} w={166} h={130} n={50} t={v.running ? s.t : 0} wild={4} color="#e2e8f0" r={1.2} />}
            {s.mix === 1 && <Crowd x={122} y={56} w={166} h={130} n={44} t={v.running ? s.t : 0} wild={6} color="#fff" r={2.8} />}
            {s.mix === 2 && <Crowd x={122} y={56} w={166} h={130} n={40} t={v.running ? s.t : 0} wild={3 * s.mud} color="#78350f" r={4.5} pack={0.15 + 0.85 * s.mud} />}
          </g>
          {seen && [0, 1, 2, 3].map((i) => <Arrow key={i} from={[150 + i * 36, 105]} to={[158 + i * 36, 60 - ((s.t * 20 + i * 5) % 18)]} color="#fca5a5" w={2.5} />)}
          <E e="👁️" x={205} y={22} size={30} />
          <circle cx={385} cy={113} r={seen ? 5 : 9} fill="#ef4444" opacity={v.running ? 1 : 0} />
          <Line path={[[394, 40], [394, 190]]} color="#94a3b8" w={6} />
          <T x={205} y={215} size={14} color="#e2e8f0">{['solution', 'colloid', 'suspension'][s.mix]}</T>
        </>
      )
    },
    model: 'The specks are drawn thousands of times too big. Never shine a laser at eyes or at aeroplanes.',
    tests: [
      ['Salt water: no beam to be seen', 'shine through the salt water first and look from the side.', (s, v) => !v.on && s.mix === 0 && s.t > 0.8],
      ['Make the beam visible', 'which mixture has specks of the right size?', (s, v) => v.on && s.mix === 1],
      ['Muddy water: wait and see', 'choose the muddy water and wait until the beam goes away by itself.', (s, v) => !v.on && s.mix === 2],
    ],
    explore: ['Where have you seen sunbeams in a dusty room or a forest? What scattered the light?', 'Try it: a torch, a glass of water, one drop of milk, in a dark room.', 'Why does fog make car headlights useless at high beam?'],
    learn: [
      ['Three kinds of mixtures', 'Solution: particles too small to see, they never sink. Colloid (milk, fog): small specks that float for ever and scatter light. Suspension (muddy water): big grains that sink and can be filtered.', { mix: 1 }],
      ['Today: the sky uses the same trick', 'Air scatters blue light more than red. That is why the sky is blue and the sunset red. Smoke alarms work this way too: smoke throws light onto a sensor.', { mix: 2, mud: 0.8, last: 2 }],
    ],
    ask: ['Which mixture shows the Tyndall effect?', ['Sugar solution', 'Milk in water', 'Clear salt water'], 1, 'Milk is a colloid. Its specks are big enough to scatter light.'],
    play: [{ secs: 1.2 }, { mix: 1 }, { mix: 2, secs: 6 }],
  }),

  // ---------- 6. How Forces Affect Motion ----------
  lab(9, {
    id: 'b9-softfall',
    title: 'Save the falling phone',
    part: ['Glass guard', '📱', 'A thin wire behind the phone’s glass. It closes the alarm loop when the hit is stronger than the glass can stand.'],
    out: { kind: 'bell', what: 'the glass is broken' },
    problem: 'Your phone slips out of your hand, one metre above the floor. On stone it breaks, on a sofa it does not. The speed is the same! What is the difference?',
    guess: ['what does the soft foam really change?', ['The phone falls more slowly', 'The phone has more time to stop', 'The phone gets lighter'], 1, 'Both phones arrive with the same speed. On stone it must stop in a thousandth of a second, and that needs a huge force. Foam gives it much more time, so the force is small.'],
    start: { floor: 0, high: 1, drop: 0, was: 0, y: 1, v: 0, phase: 0, after: 0 },
    controls: [
      { kind: 'pick', key: 'floor', label: 'What is on the ground?', options: FLOORS.map(([n]) => n) },
      { kind: 'slide', key: 'high', label: '📏 From how high?', min: 0.5, max: 3, step: 0.5, ends: ['½ m', '3 m'] },
      { kind: 'tap', key: 'drop', label: '✋ Oops! Let it fall' },
    ],
    step: (s, dt) => {
      if (s.drop !== s.was) return { was: s.drop, y: s.high, v: 0, phase: 1, after: 0 }
      if (s.phase === 0) return { y: s.high }
      if (s.phase === 2) return { after: s.after + dt }
      const v = s.v + 9.8 * dt * 0.5
      const y = s.y - v * dt * 0.5
      return y <= 0 ? { y: 0, v, phase: 2 } : { y, v }
    },
    wire: (s) => contact(s.phase === 2 && hitForce(s) > 130),
    say: (s, v) => {
      const F = hitForce(s)
      return s.phase === 2 ? (v.on ? `CRACK! 😱 It stopped within ${FLOORS[s.floor][1] * 1000} mm: ${F.toFixed(0)} newtons. The glass can stand only 130.` : `Safe! It stopped slowly, over ${FLOORS[s.floor][1] * 1000} mm: only ${F.toFixed(0)} newtons.`) : s.phase === 1 ? 'Falling, faster and faster…' : `${s.high} m above: ${FLOORS[s.floor][0]}. What will happen?`
    },
    draw: (s, v) => {
      const Y = (m: number) => 180 - m * 48
      const sink = s.phase === 2 ? [0, 3, 22][s.floor] * Math.min(1, s.after * 4) : 0
      const F = s.phase === 2 ? hitForce(s) : 0
      const wide = [5, 18, 70][s.floor]
      return (
        <>
          <Place is="room" floor={205} />
          {s.floor === 0 && <rect x={30} y={192} width={150} height={14} fill="#94a3b8" stroke="#475569" strokeWidth={2} />}
          {s.floor === 1 && <rect x={30} y={186} width={150} height={20} fill="#be123c" stroke="#881337" strokeWidth={2} />}
          {s.floor === 2 && <path d={`M 30 206 V 182 H 75 Q 105 ${182 + sink * 1.7} 135 182 H 180 V 206 Z`} fill="#67e8f9" stroke="#0e7490" strokeWidth={2} />}
          <g transform={`translate(105 ${Y(s.y) + sink - (s.floor === 2 ? 10 : 2)}) rotate(${s.phase === 1 ? 8 : 0})`}>
            <rect x={-14} y={-26} width={28} height={36} rx={5} fill="#0f172a" stroke="#475569" strokeWidth={2} />
            <rect x={-11} y={-22} width={22} height={27} fill={v.on ? '#64748b' : '#38bdf8'} />
            {v.on && <path d="M -11 -14 L 2 -8 L -4 2 M 2 -8 L 11 -18 M 2 -8 L 10 4" stroke="#fff" strokeWidth={1.5} fill="none" />}
          </g>
          {s.phase === 0 && <E e="✋" x={135} y={Y(s.high) - 18} size={26} />}
          {/* force and time */}
          <rect x={205} y={25} width={180} height={150} rx={8} fill="#fff" stroke="#94a3b8" strokeWidth={2} />
          <Line path={[[220, 35], [220, 160], [375, 160]]} color="#1e293b" w={2} />
          <T x={245} y={42} size={11}>force</T>
          <T x={352} y={173} size={11}>time</T>
          <Line path={[[220, 112], [375, 112]]} color="#dc2626" w={1.5} dash="4 4" />
          <T x={330} y={107} size={10} color="#dc2626">glass breaks above</T>
          {F > 0 && <path d={`M 232 160 Q ${232 + wide} ${160 - Math.min(240, F * 0.74)} ${232 + wide * 2} 160`} fill={v.on ? '#fecaca' : '#bbf7d0'} stroke={v.on ? '#dc2626' : '#16a34a'} strokeWidth={3} />}
        </>
      )
    },
    model: 'The numbers are rounded. Real phones break or not also because of the corner on which they land.',
    tests: [
      ['Let it fall on stone', 'press the button. (It is only a model phone!)', (s, v) => v.on && s.floor === 0],
      ['Same height, but the phone survives', 'change only the ground.', (s, v) => !v.on && s.phase === 2 && s.floor > 0 && s.high >= 1],
      ['Save it from 3 metres', 'now from the top of a ladder.', (s, v) => !v.on && s.phase === 2 && s.high === 3],
    ],
    explore: ['Is the carpet enough from 1 m? And from 3 m?', 'Why does a cricketer pull the hands back when catching a fast ball?', 'Which other things give you more time to stop? Think of a car and of a helmet.'],
    learn: [
      ['More time, less force', 'To stop something, you must take away its momentum (mass times velocity). Force times time does that. With more time, less force is enough. That is Newton’s second law.', { floor: 2, high: 2, drop: 1, was: 1, phase: 2, y: 0, after: 1 }],
      ['Today: airbags and helmets', 'An airbag, a seat belt, a helmet, a landing mat: all of them do the same job. They give your body a few more hundredths of a second to stop. That saves lives every day.', { floor: 0, high: 1, drop: 1, was: 1, phase: 2, y: 0, after: 1 }],
    ],
    ask: ['Why does a landing mat protect a high jumper?', ['It makes the jumper lighter', 'It makes the stop last longer, so the force is smaller', 'It pushes the jumper up'], 1, 'The same momentum is lost, but over a longer time.'],
    play: [{ drop: 1, secs: 2 }, { floor: 2, drop: 2, secs: 2 }, { high: 3, drop: 3, secs: 2.5 }],
  }),

  // ---------- 7. Work, Energy, and Simple Machines ----------
  lab(9, {
    id: 'b9-pulleys',
    title: 'Tiny motor, huge load',
    part: ['Winch lever', '🏗️', 'It switches the motor on only if the pull on the rope is not too much for it.'],
    out: { kind: 'motor', what: 'the winch' },
    problem: 'A piano of 120 kilograms must go to the third floor. Your little motor can pull only 35. No bigger motor, no helpers, just rope and wheels.',
    guess: ['with 4 ropes the motor needs only a quarter of the force. What is the price?', ['Nothing, it is free', 'It must pull 4 times as much rope', 'The piano gets heavier'], 1, 'Nature gives nothing for free. Less force, but a longer way: force × distance stays the same. Machines do not save work. They make it possible.'],
    start: { ropes: 1, up: 0, rope: 0, go: 0, last: 1 },
    controls: [
      { kind: 'slide', key: 'ropes', label: '➰ How many ropes carry the piano?', min: 1, max: 6, step: 1, ends: ['1', '6'] },
      { kind: 'toggle', key: 'go', label: '▶ Pull the lever', on: 'The lever is on' },
    ],
    step: (s, dt) => {
      if (s.ropes !== s.last) return { last: s.ropes, up: 0, rope: 0, go: 0 }
      if (!s.go || LOAD / s.ropes > MOTOR || s.up >= 1) return {}
      const up = Math.min(1, s.up + (dt * 1.2) / s.ropes)
      return { up, rope: up * 9 * s.ropes }
    },
    wire: (s) => contact(s.go === 1 && LOAD / s.ropes <= MOTOR && s.up < 1),
    say: (s, v) => {
      const f = LOAD / s.ropes
      return s.up >= 1 ? `It is up! 9 metres high, but the motor has pulled ${(9 * s.ropes).toFixed(0)} metres of rope. 🎹` : s.go && f > MOTOR ? `Each rope must carry ${f.toFixed(0)} kg. Too much: the motor hums and stands still.` : v.on ? `Each rope carries only ${f.toFixed(0)} kg. Slowly, slowly, the piano goes up. ${s.rope.toFixed(0)} m of rope so far.` : `${s.ropes} rope${s.ropes > 1 ? 's share' : ' carries'} 120 kg: ${f.toFixed(0)} kg each.`
    },
    draw: (s, v) => {
      const y = 178 - s.up * 108
      const xs = Array.from({ length: s.ropes }, (_, i) => 130 - (s.ropes - 1) * 8 + i * 16)
      return (
        <>
          <Place is="day" floor={205} />
          <rect x={215} y={30} width={80} height={175} fill="#fda4af" stroke="#881337" strokeWidth={2} />
          {[50, 105, 160].map((wy) => <rect key={wy} x={235} y={wy} width={40} height={26} fill="#bae6fd" stroke="#881337" strokeWidth={2} />)}
          <Line path={[[40, 205], [40, 18], [225, 18]]} color="#f59e0b" w={9} />
          {xs.map((x) => <Line key={x} path={[[x, 30], [x, y - 14]]} color="#78350f" w={2.5} />)}
          {xs.filter((_, i) => i % 2 === 0).map((x) => <circle key={x} cx={x + 8} cy={32} r={10} fill="#94a3b8" stroke="#1e293b" strokeWidth={2} strokeDasharray="5 3" transform={`rotate(${s.rope * 60} ${x + 8} 32)`} />)}
          {s.ropes > 1 && xs.filter((_, i) => i % 2 === 1).map((x) => <circle key={`l${x}`} cx={x} cy={y - 18} r={9} fill="#cbd5e1" stroke="#1e293b" strokeWidth={2} strokeDasharray="5 3" transform={`rotate(${-s.rope * 60} ${x} ${y - 18})`} />)}
          <rect x={96} y={y - 10} width={68} height={34} rx={4} fill="#1c1917" stroke="#57534e" strokeWidth={2} />
          <rect x={100} y={y + 10} width={60} height={8} fill="#fff" />
          <T x={130} y={y + 5} size={11} color="#fff">120 kg</T>
          <Line path={[[xs[0] - 2, 24], [40, 24], [40, 190]]} color="#78350f" w={2} />
          <g transform={`translate(40 190) rotate(${s.rope * 90})`}><circle r={15} fill="#0ea5e9" stroke="#1e293b" strokeWidth={3} /><Line path={[[-10, 0], [10, 0]]} color="#1e293b" w={3} /></g>
          {s.go === 1 && !v.on && s.up < 1 && <E e="😫" x={40} y={160} size={22} />}
          <Bar x={302} y={60} w={88} value={LOAD / s.ropes / 120} color={LOAD / s.ropes > MOTOR ? '#dc2626' : '#16a34a'} label={`pull: ${(LOAD / s.ropes).toFixed(0)} kg`} />
          <Bar x={302} y={100} w={88} value={s.rope / 54} color="#78350f" label={`rope: ${s.rope.toFixed(0)} m`} />
          <T x={347} y={135} size={11}>motor can pull</T>
          <T x={347} y={148} size={11}>35 kg at most</T>
        </>
      )
    },
    model: 'Real pulleys lose a bit to friction and to their own weight.',
    tests: [
      ['Try it with one rope', 'pull the lever. The motor cannot do it.', (s, v) => !v.on && s.ropes === 1 && s.go === 1],
      ['Lift the piano to the top', 'add ropes until the motor can do it, then pull the lever again.', (s) => s.up >= 1],
    ],
    explore: ['Lift it with 4 ropes and with 6 ropes. Which is faster? How much rope does each need?', 'Multiply pull and rope: 30 × 36 and 20 × 54. What do you notice?', 'A ramp is a simple machine too. What does it save, and what does it cost?'],
    learn: [
      ['Simple machines', 'Pulleys, ramps and levers trade force for distance. Mechanical advantage tells how many times the force is made bigger. The work, force times distance, stays the same.', { ropes: 4, go: 1, up: 0.5, rope: 18, last: 4 }],
      ['Today: the cranes in your town', 'Look at the hook of a crane: the rope runs up and down many times. Lifts, gym machines and the gears of your bicycle use the same trade.', { ropes: 6, go: 1, up: 0.8, rope: 43, last: 6 }],
    ],
    ask: ['A pulley system makes the force 3 times smaller. How much rope must you pull to lift the load by 2 m?', ['2 m', '6 m', '3 m'], 1, '3 times less force, 3 times more distance.'],
    play: [{ go: 1 }, { ropes: 4, secs: 0.2 }, { go: 1, secs: 4 }],
  }),

  // ---------- 8. Journey Inside the Atom ----------
  lab(9, {
    id: 'b9-goldfoil',
    title: 'Find the hidden nucleus',
    part: ['Flash screen', '✨', 'A screen around the gold. It closes the loop when a particle comes flying BACK.'],
    out: { kind: 'lamp', color: 'yellow', what: 'it bounced back!' },
    problem: 'Nobody can see into an atom. In 1911 Ernest Rutherford found a way: shoot tiny particles at it and look where they fly. One result shocked the whole team.',
    guess: ['you shoot thousands of tiny fast particles at a thin gold foil. What do most of them do?', ['They bounce back', 'They fly straight through', 'They get stuck'], 1, 'Nearly all go through, as if there were nothing. So an atom is mostly empty! But a very few come straight back. Something tiny, heavy and positive must sit inside: the nucleus.'],
    start: { aim: -0.9, shoot: 0, was: 0, fly: 9, shots: 0, map: 0, seen: 0, back: 0 },
    controls: [
      { kind: 'slide', key: 'aim', label: '🎯 Aim', min: -1, max: 1, step: 0.05, ends: ['left', 'right'] },
      { kind: 'tap', key: 'shoot', label: '💥 Shoot a particle' },
      { kind: 'pick', key: 'map', label: '✏️ So how is an atom built?', options: ['Not sure yet', 'Evenly filled, like a cake', 'Empty, with a tiny hard core', 'Completely empty'], when: (s) => s.shots > 2 },
    ],
    step: (s, dt) => {
      if (s.shoot !== s.was) return { was: s.shoot, fly: 0, shots: s.shots + 1, seen: s.seen | (1 << Math.round((s.aim + 1) * 10)) }
      return s.fly < 2.2 ? { fly: s.fly + dt * 1.6, back: s.fly > 1 && Math.abs(s.aim - CORE) < 0.06 ? 1 : s.back } : {}
    },
    wire: (s) => contact(s.fly > 1.2 && s.fly < 2.2 && Math.abs(s.aim - CORE) < 0.06),
    say: (s) => {
      const d = Math.abs(s.aim - CORE)
      return s.map === 2 ? 'Yes! That is exactly what Rutherford concluded. Nearly everything in an atom is empty room.' : s.map ? 'Does that fit? Think of the particles that flew through, and of the one that came back.' : !s.shots ? 'Shoot from different places and watch the paths.' : s.fly < 1 ? 'There it flies…' : d < 0.06 ? 'It came straight BACK! As if a cannon ball had bounced off a sheet of paper. There must be something very small and very hard.' : d < 0.35 ? 'It was pushed aside a little. You are getting close to something positive!' : 'Straight through, as if nothing were there.'
    },
    draw: (s, v) => {
      const X = (a: number) => 160 + a * 105
      const path = (aim: number) => {
        const b = aim - CORE
        const ang = Math.abs(b) < 0.06 ? Math.PI * 0.97 : 2 * Math.atan(0.022 / Math.abs(b))
        const dir = Math.sign(b) || 1
        return [[X(aim), 232], [X(aim), 120 + (Math.abs(b) < 0.06 ? 14 : 0)], [X(aim) + dir * Math.sin(ang) * 130, 120 - Math.cos(ang) * 115]]
      }
      const p = path(s.aim)
      const k = clamp(s.fly / 2.2)
      const at = k < 0.45 ? [p[0][0], p[0][1] + (p[1][1] - p[0][1]) * (k / 0.45)] : [p[1][0] + (p[2][0] - p[1][0]) * ((k - 0.45) / 0.55), p[1][1] + (p[2][1] - p[1][1]) * ((k - 0.45) / 0.55)]
      const open = s.map === 2
      return (
        <>
          <Place is="dark" floor={240} />
          <circle cx={160} cy={115} r={108} fill="#fbbf24" opacity={open ? 0.1 : 0.28} stroke="#fbbf24" strokeWidth={2} strokeDasharray="5 6" />
          {!open && <T x={160} y={100} size={50} color="#fbbf24">?</T>}
          {open && <><circle cx={X(CORE)} cy={118} r={6} fill="#ef4444" stroke="#fff" /><T x={X(CORE) + 26} y={114} size={11} color="#fca5a5">nucleus</T>{[0, 1, 2, 3].map((i) => <circle key={i} cx={X(CORE) - 26 + Math.cos(s.t * (1 + i * 0.3) + i * 2) * (34 + i * 18)} cy={115 + Math.sin(s.t * (1 + i * 0.3) + i * 2) * (30 + i * 18)} r={4} fill="#60a5fa" />)}</>}
          {Array.from({ length: 21 }, (_, i) => (s.seen & (1 << i) ? <Line key={i} path={path(i / 10 - 1)} color="#94a3b8" w={1.5} dash="3 4" /> : null))}
          {v.running && s.fly < 2.2 && s.shots > 0 && <circle cx={at[0]} cy={at[1]} r={6} fill="#fff" stroke="#22c55e" strokeWidth={3} />}
          <polygon points={`${X(s.aim) - 9},240 ${X(s.aim)},222 ${X(s.aim) + 9},240`} fill="#22c55e" />
          {v.on && <circle cx={p[2][0]} cy={Math.min(225, p[2][1])} r={16 + Math.sin(s.t * 20) * 4} fill="#fef08a" opacity={0.8} />}
          <T x={335} y={40} color="#e2e8f0">shots</T>
          <T x={335} y={68} size={24} color="#fbbf24">{s.shots}</T>
          <T x={335} y={110} color="#e2e8f0">came back</T>
          <T x={335} y={138} size={24} color="#fbbf24">{s.back ? 'yes!' : '—'}</T>
        </>
      )
    },
    model: 'The core is drawn far too big. If an atom were a cricket stadium, its nucleus would be a small pea in the middle. In the real test only about 1 of 20 000 came back.',
    tests: [
      ['Shoot three times through the atom', 'aim at different places and watch the paths.', (s) => s.shots >= 3],
      ['Make a particle come back', 'look at the paths: which ones are bent? Aim between them.', (_, v) => v.on],
      ['Draw the atom', 'choose the picture that fits all your shots.', (s) => s.map === 2 && s.back === 1],
    ],
    explore: ['On which side do the particles bend away? What does this say about the charge of the core?', 'If atoms are nearly empty, why does your hand not go through a table?', 'Where are the electrons in your drawing?'],
    learn: [
      ['From cake to core', 'Thomson thought an atom was like a cake with electrons as raisins. The gold foil said no: there is a tiny, heavy, positive nucleus, and the electrons move around it, far away.', { map: 2, shots: 8, seen: 0b000101010001000100010, back: 1 }],
      ['Today: smashing to see', 'At CERN in Europe, scientists from many countries, India too, shoot particles at each other in a ring of 27 kilometres. It is still the same idea: shoot, and look what flies where.', { map: 0, shots: 6, seen: 0b000101100001000100010 }],
    ],
    ask: ['Most particles flew straight through the gold. What does that show?', ['Gold is soft', 'An atom is mostly empty room', 'The particles were too slow'], 1, 'Only the very few that met the nucleus were thrown back.'],
    play: [{ aim: -0.8, shoot: 1, secs: 1.6 }, { aim: 0.6, shoot: 2, secs: 1.6 }, { aim: 0.1, shoot: 3, secs: 1.6 }, { aim: 0.25, shoot: 4, secs: 1.6 }, { map: 2 }],
  }),

  // ---------- 9. Atomic Foundations of Matter ----------
  lab(9, {
    id: 'b9-ions',
    title: 'Set the ions free',
    part: ['Two rods', '🥣', 'Two metal rods in a dish. They only pass a current if charges can move between them.'],
    out: { kind: 'lamp', color: 'blue' },
    problem: 'Salt is made of charged particles. A current is moving charges. So dry salt must light the lamp … but it does not! What holds the charges back?',
    guess: ['sugar and salt both dissolve in water. Which solution lights the lamp?', ['Both', 'Only the salt water', 'Only the sugar water'], 1, 'Salt falls apart into ions: charged particles that can swim to the rods. Sugar also dissolves, but its molecules stay whole and have no charge. Nobody carries the current.'],
    start: { what: 0, water: 0, heat: 0, hot: 0 },
    controls: [
      { kind: 'pick', key: 'what', label: 'What is in the dish?', options: ['🧂 Salt (sodium chloride)', '🍬 Sugar'] },
      { kind: 'toggle', key: 'water', label: '💧 Pour water on it', on: '💧 Dissolved in water' },
      { kind: 'toggle', key: 'heat', label: '🔥 Melt it instead (801 °C)', on: '🔥 The burner is on', when: (s) => s.water === 0 && s.what === 0 },
    ],
    step: (s, dt) => ({ hot: s.heat && !s.water && !s.what ? Math.min(1, s.hot + dt * 0.5) : Math.max(0, s.hot - dt) }),
    wire: (s) => ({ ohms: s.what === 0 && (s.water || s.hot >= 1) ? (s.water ? 120 : CLOSED * 60) : OPEN }),
    say: (s, v) =>
      s.what ? (s.water ? 'The sugar is dissolved, but its molecules have no charge. Dark.' : 'Dry sugar: no charges at all.')
      : s.water ? 'Water has pulled the crystal apart. Plus ions swim to −, minus ions swim to +. Light!' : v.on ? 'Molten salt at 801 °C: the ions are free, even without water!' : s.heat ? 'The crystal shakes harder and harder…' : 'The ions are there, but locked in a crystal. They can only tremble.',
    draw: (s, v) => {
      const free = s.what === 0 && (s.water === 1 || s.hot >= 1)
      return (
        <>
          <Place is="lab" floor={222} />
          <Glass x={60} y={60} w={230} h={150} level={s.water ? 0.85 : 0} color="#bae6fd" />
          <rect x={85} y={30} width={12} height={165} fill="#475569" />
          <rect x={253} y={30} width={12} height={165} fill="#475569" />
          <T x={91} y={24} size={18} color="#2563eb">−</T>
          <T x={259} y={24} size={18} color="#dc2626">+</T>
          {s.what === 0 && !free && [0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3, 4, 5].map((c) => {
            const plus = (r + c) % 2 === 0
            const j = v.running ? Math.sin(s.t * 16 + r * 3 + c * 5) * (0.8 + s.hot * 5) : 0
            return (
              <g key={`${r}-${c}`} transform={`translate(${117 + c * 23 + j} ${130 + r * 22 + j / 2})`}>
                <circle r={plus ? 8 : 12} fill={plus ? '#a855f7' : '#22c55e'} stroke="#1e293b" />
                <T x={0} y={4} color="#fff">{plus ? '+' : '−'}</T>
              </g>
            )
          }))}
          {free && <>
            <Flow path={[[245, 100], [170, 130], [105, 110]]} t={s.t} n={5} speed={0.22} color="#a855f7" r={8} sign="+" />
            <Flow path={[[245, 165], [180, 180], [105, 160]]} t={s.t + 2} n={4} speed={0.22} color="#a855f7" r={8} sign="+" />
            <Flow path={[[105, 130], [170, 155], [245, 130]]} t={s.t} n={5} speed={0.18} color="#22c55e" r={11} sign="−" />
          </>}
          {s.what === 1 && <Crowd x={105} y={s.water ? 95 : 140} w={142} h={s.water ? 110 : 66} n={14} t={v.running ? s.t * (s.water ? 1 : 0.3) : 0} wild={s.water ? 9 : 1} color="#f59e0b" r={9} />}
          {s.heat === 1 && s.water === 0 && s.what === 0 && <E e="🔥" x={175} y={226} size={30} />}
          <circle cx={345} cy={75} r={8} fill="#a855f7" stroke="#1e293b" /><T x={345} y={100} size={11}>sodium ion</T>
          <circle cx={345} cy={130} r={11} fill="#22c55e" stroke="#1e293b" /><T x={345} y={158} size={11}>chloride ion</T>
          <T x={345} y={195} size={13}>{free ? 'free!' : s.what ? 'no charge' : 'locked in'}</T>
        </>
      )
    },
    tests: [
      ['Dry salt: the lamp stays dark', 'look at the ions in the crystal. Can they move away?', (s, v) => !v.on && s.what === 0 && s.water === 0 && s.t > 0.8],
      ['Set the ions free', 'pour water on the salt.', (s, v) => v.on && s.water === 1],
      ['Do the same with sugar', 'dissolve sugar instead. What is missing?', (s, v) => !v.on && s.what === 1 && s.water === 1],
      ['Free the ions without any water', 'back to salt, take the water away and find another way.', (s, v) => v.on && s.water === 0],
    ],
    explore: ['Sodium gives one electron, chlorine takes one. So which one is plus, which one minus?', 'Why must you never touch electric things with wet hands? (Sweat is salty!)', 'Sports drinks contain “electrolytes”. Now you know what that means.'],
    learn: [
      ['Two ways to hold together', 'In salt one atom gives an electron to the other: ions, held by opposite charges (ionic bond). In sugar and water the atoms share electrons (covalent bond). Only ions can carry a current.', { what: 0, water: 1 }],
      ['Today: ions in your pocket', 'In a phone battery, lithium ions swim from one side to the other, and back again when you charge it. Your nerves work with sodium ions, too.', { what: 0, hot: 1, heat: 1 }],
    ],
    ask: ['Why does solid salt not conduct?', ['It has no charges', 'Its ions cannot move from their place', 'It is white'], 1, 'The charges are there, but locked in the crystal.'],
    play: [{ secs: 1.2 }, { water: 1 }, { what: 1 }, { what: 0, water: 0, heat: 1, secs: 3 }],
  }),

  // ---------- 10. Sound Waves: Characteristics and Applications ----------
  lab(9, {
    id: 'b9-belljar',
    title: 'Silence the bell',
    part: ['Electric ear', '👂', 'A microphone outside the glass. It closes the loop when it hears the bell.'],
    out: { kind: 'lamp', color: 'green', what: 'it hears the bell' },
    problem: 'In films, space ships explode with a giant BOOM. Would you really hear it? Put a ringing bell under a glass and take its air away.',
    guess: ['the bell under the glass goes on ringing, but there is no air. What do you hear?', ['The same sound', 'Nothing', 'A higher sound'], 1, 'Sound is pushed from particle to particle. Without particles nobody passes it on. You see the hammer strike, but there is silence. In space nobody hears the BOOM.'],
    start: { air: 1, rod: 0 },
    controls: [
      { kind: 'slide', key: 'air', label: '💨 Air under the glass', min: 0, max: 1, step: 0.02, ends: ['pumped out', 'full'] },
      { kind: 'toggle', key: 'rod', label: '📏 A metal rod from the bell to the glass', on: '📏 A metal rod touches bell and glass' },
    ],
    wire: (s) => contact(s.air > 0.12 || s.rod === 1),
    say: (s, v) =>
      s.rod && s.air <= 0.12 ? 'It hears the bell again! The sound takes the way through the metal. Solids carry sound even better than air.'
      : v.on ? (s.air > 0.7 ? 'RING! The air passes the push on, from particle to particle, 340 metres every second.' : 'It gets quieter and quieter. Fewer particles, less push.') : v.running ? 'Look: the hammer strikes, and still there is silence. 🤫' : 'Press Start to ring the bell.',
    draw: (s, v) => {
      const hit = v.running ? Math.sin(s.t * 26) * 7 : 0
      const loud = s.rod && s.air < 0.5 ? 0.6 : s.air
      return (
        <>
          <Place is="lab" floor={205} />
          <path d="M 70 200 V 110 Q 70 40 145 40 Q 220 40 220 110 V 200 Z" fill="#e0f2fe" opacity={0.7} stroke="#0284c7" strokeWidth={4} />
          <rect x={55} y={200} width={180} height={10} fill="#475569" />
          <Line path={[[145, 208], [145, 226], [40, 226]]} color="#475569" w={6} />
          <T x={60} y={222} size={11}>to the pump</T>
          <Crowd x={76} y={60} w={138} h={136} n={Math.round(s.air * 60)} t={v.running ? s.t * 4 : 0} wild={5} color="#38bdf8" r={3} />
          <path d="M 120 140 Q 120 95 145 95 Q 170 95 170 140 L 178 150 H 112 Z" fill="#facc15" stroke="#a16207" strokeWidth={3} />
          <Line path={[[145, 110], [145 + hit, 152]]} color="#1e293b" w={4} />
          <circle cx={145 + hit} cy={154} r={6} fill="#1e293b" />
          {s.rod === 1 && <><Line path={[[176, 140], [222, 140]]} color="#64748b" w={8} />{v.running && <Flow path={[[176, 140], [222, 140]]} t={s.t} n={4} speed={3} color="#f97316" r={4} />}</>}
          {v.on && [0, 1, 2, 3].map((i) => {
            const d = ((s.t * 1.2 + i / 4) % 1) * 95
            return <path key={i} d={`M ${228 + d} ${115 - d * 0.35} Q ${242 + d} 140 ${228 + d} ${165 + d * 0.35}`} fill="none" stroke="#f97316" strokeWidth={4} opacity={loud * (1 - d / 120)} />
          })}
          <E e="👂" x={358} y={140} size={48} />
          {!v.on && v.running && <E e="🤫" x={310} y={70} size={34} />}
          <Bar x={265} y={35} w={115} value={v.on ? loud : 0} color="#f97316" label="what the ear hears" />
        </>
      )
    },
    tests: [
      ['Hear the bell through air', 'leave the air in.', (s, v) => v.on && s.air > 0.5],
      ['Silence the ringing bell', 'the bell must go on ringing. Take something else away!', (s, v) => !v.on && s.air < 0.12 && s.rod === 0],
      ['Hear it again without any air', 'can something else carry the sound?', (s, v) => v.on && s.air < 0.12 && s.rod === 1],
    ],
    explore: ['Put an ear on a table and let somebody tap the far end. Louder or softer than through the air?', 'How can two astronauts on the Moon talk if their radios fail? (Tip: helmets!)', 'Thunder comes 6 seconds after the flash. How far away is the storm?'],
    learn: [
      ['Sound needs a medium', 'Something trembles and pushes its neighbours. The push travels as a wave of tight and loose places. The particles only swing to and fro. Faster trembling is a higher sound, wider trembling a louder one.', { air: 1 }],
      ['Today: pictures made of sound', 'Bats, ships and doctors send out very high sound (ultrasound) and listen to the echo. This is how parents see their baby before it is born, without any harmful rays.', { air: 0, rod: 1 }],
    ],
    ask: ['Why can we see the Sun but not hear it?', ['It is too far for our ears', 'Light can cross empty space, sound cannot', 'It makes no noise'], 1, 'Between the Sun and us there is nearly nothing to carry the sound.'],
    play: [{ secs: 0.6 }, { air: 0 }, { rod: 1 }],
  }),

  // ---------- 11. Reproduction: How Life Continues ----------
  lab(9, {
    id: 'b9-seedwake',
    title: 'Wake the seed',
    part: ['Sprout switch', '🌱', 'Two thin strips above the seed. The growing sprout pushes them together.'],
    out: { kind: 'lamp', color: 'green', what: 'it is awake' },
    problem: 'Scientists woke a date seed that had slept for 2000 years. A seed waits, sometimes for a very long time, until everything is right. What does it wait for?',
    guess: ['does a bean seed need light to sprout?', ['Yes, like every plant', 'No', 'Only moonlight'], 1, 'In the soil it is dark anyway! The seed has its own lunch box: the food stored in its seed leaves. Light is needed only later, when the green leaves must make food.'],
    start: { water: 0, warm: 5, light: 1, grow: 0, days: 0, rot: 0 },
    controls: [
      { kind: 'pick', key: 'water', label: '💧 The soil', options: ['Dry', 'Moist', 'Under water (no air)'] },
      { kind: 'slide', key: 'warm', label: '🌡️ Temperature', min: 2, max: 50, step: 1, ends: ['cold', 'hot'] },
      { kind: 'toggle', key: 'light', label: '🌑 It is completely dark', on: '☀️ There is light' },
    ],
    step: (s, dt) => {
      const k = s.water === 1 ? Math.exp(-(((s.warm - 27) / 8) ** 2)) : 0
      return { grow: Math.min(1, s.grow + dt * 0.4 * k), days: s.days + dt * 1.5, rot: s.water === 2 ? Math.min(1, s.rot + dt * 0.3) : Math.max(0, s.rot - dt) }
    },
    wire: (s) => contact(s.grow > 0.8),
    say: (s, v) =>
      v.on ? (s.light ? 'Good morning! The sprout is up, the root is down.' : 'Good morning, in complete darkness! The seed lived from its own lunch box.')
      : s.water === 0 ? 'Dry. The seed sleeps on, perhaps for years.' : s.water === 2 ? 'Too much water: there is no air between the grains. The seed cannot breathe and begins to rot.' : s.warm < 15 ? `${s.warm} °C: too cold. It waits for spring.` : s.warm > 40 ? `${s.warm} °C: too hot for life in there.` : 'Water goes in, the seed swells, the first root comes out…',
    draw: (s, v) => {
      const g = s.grow
      return (
        <>
          <Place is={s.light ? 'day' : 'dark'} floor={110} />
          <rect y={110} width={400} height={130} fill={s.water === 0 ? '#d6b48a' : '#78350f'} />
          {s.water === 2 && <rect y={98} width={400} height={142} fill="#38bdf8" opacity={0.5} />}
          {s.water === 1 && v.running && <Crowd x={60} y={115} w={280} h={115} n={22} t={s.t * 0.6} wild={6} color="#7dd3fc" r={3} />}
          {s.light === 1 && <E e="☀️" x={45} y={38} size={44} />}
          <Line path={[[200, 168], [200 + Math.sin(g * 4) * 5, 168 + g * 32], [196, 168 + g * 60]]} color="#fef3c7" w={g > 0.05 ? 7 : 0} />
          {g > 0.45 && <><Line path={[[200, 178 + g * 14], [225, 190 + g * 14]]} color="#fef3c7" w={3} /><Line path={[[199, 186 + g * 14], [172, 200 + g * 12]]} color="#fef3c7" w={3} /></>}
          {g > 0.2 && <path d={`M 200 160 C 180 ${150 - g * 60} 196 ${165 - g * 105} 205 ${160 - (g - 0.2) * 130}`} fill="none" stroke={s.light ? '#4ade80' : '#fef08a'} strokeWidth={7} strokeLinecap="round" />}
          {g > 0.7 && <><ellipse cx={193} cy={158 - (g - 0.2) * 132} rx={13} ry={6} fill={s.light ? '#16a34a' : '#fde047'} transform={`rotate(-25 193 ${158 - (g - 0.2) * 132})`} /><ellipse cx={219} cy={157 - (g - 0.2) * 132} rx={13} ry={6} fill={s.light ? '#16a34a' : '#fde047'} transform={`rotate(25 219 ${157 - (g - 0.2) * 132})`} /></>}
          <ellipse cx={200} cy={163} rx={20 + g * 3} ry={13 + g * 2} fill={s.rot > 0.5 ? '#57534e' : '#fda4af'} stroke="#881337" strokeWidth={2.5} />
          <Line path={[[150, 42], [205, g > 0.8 ? 46 : 52]]} color="#b45309" w={5} />
          <Line path={[[255, 42], [195, 42]]} color="#b45309" w={5} />
          <Tag x={345} y={30}>{`day ${Math.min(99, Math.floor(s.days))}`}</Tag>
          <Tag x={345} y={56}>{`${s.warm} °C`}</Tag>
          {g < 0.05 && <E e="💤" x={240} y={145} size={22} />}
          <T x={310} y={168} size={11} color={s.water === 0 ? '#1e293b' : '#fff'}>the seed with its food inside</T>
        </>
      )
    },
    model: 'Every plant has its own wishes. A real bean needs 3 to 8 days.',
    tests: [
      ['Drown it: why does it not grow?', 'give it warmth and put it completely under water.', (s) => s.water === 2 && s.warm >= 20 && s.rot > 0.5 && s.grow < 0.1],
      ['Wake the seed in complete darkness', 'find the right soil and temperature, and switch the light off.', (s, v) => v.on && s.light === 0],
      ['Now give the sprout light', 'the lunch box is nearly empty. What must come now?', (s, v) => v.on && s.light === 1],
    ],
    explore: ['Which three things does a seed need? Test them one by one.', 'Sprout moong beans at home: soak them overnight, keep them moist in a cloth.', 'How did the seed get into the fruit? Follow the way back: fruit, flower, pollen.'],
    learn: [
      ['A baby plant with a lunch box', 'After pollination, the egg cell in the flower grows into a seed: a tiny plant, food and a coat. It sleeps until there is water, air and warmth. Then it germinates.', { water: 1, warm: 27, grow: 0.6, light: 0 }],
      ['Today: a bank for seeds', 'Deep in the ice of Svalbard, over a million kinds of seeds from all countries sleep at −18 °C. India has its own seed bank at Chang La in Ladakh. If a crop dies out, it can be woken again.', { water: 1, warm: 27, grow: 1, light: 1 }],
    ],
    ask: ['What does a seed need to germinate?', ['Water, air and warmth', 'Light and soil', 'Only water'], 0, 'Light and soil can come later. First it lives from its own food.'],
    play: [{ water: 2, warm: 27, secs: 2 }, { water: 1, light: 0, secs: 4 }, { light: 1 }],
  }),

  // ---------- 12. Patterns in Life: Diversity and Classification ----------
  lab(9, {
    id: 'b9-detective',
    title: 'Animal detective',
    part: ['Lie detector', '🕵️', 'It compares your answer with the clues. Only the right animal closes the loop.'],
    out: { kind: 'lamp', color: 'green', what: 'solved' },
    problem: 'Last night an animal was here. Eight suspects stand in a row. You may ask for clues, but a good detective needs only a few of the right ones.',
    guess: ['a dolphin lives in the sea and has fins. Who is its closest relative here?', ['The fish', 'The bat', 'The tortoise'], 1, 'Dolphins breathe air with lungs, are warm-blooded and feed their young with milk: they are mammals, like bats, cows and you! Looks can fool you. Good classification looks at the features that count.'],
    start: { clue: 0, asked: 0, who: 0, thief: 0, last: 0, few: 0 },
    controls: [
      { kind: 'pick', key: 'thief', label: 'Which case?', options: ['Case 1: the splash', 'Case 2: the shadow'] },
      { kind: 'pick', key: 'clue', label: '🔎 Ask for a clue', options: ['—', 'Backbone?', 'Can it fly?', 'Milk for its young?', 'Lives in the sea?', 'Feathers?'] },
      { kind: 'pick', key: 'who', label: '👉 It was the …', options: ['—', ...NAMES] },
    ],
    step: (s) => {
      if (s.thief !== s.last) return { last: s.thief, asked: 0, clue: 0, who: 0 }
      return s.clue ? { asked: s.asked | (1 << (s.clue - 1)) } : {}
    },
    wire: (s) => contact(s.who - 1 === (s.thief ? 1 : 6) && stillIn(s).length === 1),
    say: (s, v) => {
      const left = stillIn(s)
      return v.on ? `Solved with ${asked(s)} clues! It was the ${NAMES[s.who - 1].toLowerCase()}, a mammal.` : s.who && left.length > 1 ? `Not proven yet! ${left.length} suspects still fit the clues.` : s.who ? 'This one does not fit the clues.' : s.clue ? `${CLUES[s.clue - 1][0]}: ${CLUES[s.clue - 1][1].includes(s.thief ? 1 : 6) ? 'YES' : 'NO'}. ${left.length} suspect${left.length === 1 ? ' is' : 's are'} left.` : '8 suspects. Which question throws out the most?'
    },
    draw: (s, v) => {
      const left = stillIn(s)
      return (
        <>
          <Place is="night" floor={150} />
          {SUSPECTS.map((e, i) => {
            const x = 50 + (i % 4) * 100
            const y = 50 + Math.floor(i / 4) * 78
            const inn = left.includes(i)
            return (
              <g key={e} opacity={inn ? 1 : 0.25}>
                <rect x={x - 42} y={y - 34} width={84} height={68} rx={8} fill={v.on && s.who - 1 === i ? '#4ade80' : s.who - 1 === i ? '#fde047' : '#e2e8f0'} stroke="#1e293b" strokeWidth={2.5} />
                <E e={e} x={x} y={y - 6} size={34} />
                <T x={x} y={y + 28} size={11}>{NAMES[i]}</T>
                {!inn && <Line path={[[x - 36, y - 28], [x + 36, y + 28]]} color="#dc2626" w={5} />}
              </g>
            )
          })}
          {CLUES.map(([c, yes], i) => (s.asked & (1 << i) ? <T key={c} x={12 + (i % 2) * 205} y={186 + Math.floor(i / 2) * 18} anchor="start" size={11} color="#fef9c3">{`${yes.includes(s.thief ? 1 : 6) ? '✅' : '❌'} ${c}`}</T> : null))}
        </>
      )
    },
    tests: [
      ['Solve case 1', 'ask for clues until only one suspect is left, then choose it.', (s, v) => v.on && s.thief === 0],
      ['Solve case 2 with only 2 clues', 'choose case 2. Which two clues together leave only one animal?', (s, v) => v.on && s.thief === 1 && asked(s) <= 2],
    ],
    explore: ['Which first question throws out only one animal? Why is that a bad start?', 'Make a key for your classroom: how many questions until you know who it is?', 'Why is “it lives in the sea” not a good feature for classifying?'],
    learn: [
      ['Order in a million kinds', 'Scientists sort living things by features that show who is related: cells, body plan, backbone, how they feed their young. Kingdom, phylum, class … down to the species.', { asked: 5, thief: 0 }],
      ['Today: the family tree in the DNA', 'Computers compare DNA like long texts. So we learned that whales are related to hippos. Every year thousands of new species are found, many of them in India’s Western Ghats.', { asked: 6, thief: 1, last: 1, who: 2 }],
    ],
    ask: ['A bat flies. Why is it not a bird?', ['It flies at night', 'It has hair and feeds its young with milk', 'It is too small'], 1, 'These are the marks of a mammal. Flying was invented more than once in nature.'],
    play: [{ clue: 3 }, { clue: 4 }, { who: 7 }, { thief: 1 }, { clue: 2 }, { clue: 3 }, { who: 2 }],
  }),

  // ---------- 13. Earth as a System: Energy, Matter, and Life ----------
  lab(9, {
    id: 'b9-coolroof',
    title: 'Black roof, white roof',
    part: ['Heat switch', '🌡️', 'A heat switch in the room. Above 34 °C it closes the loop and the fan starts.'],
    out: { kind: 'motor', what: 'the fan' },
    problem: 'It is May, 42 °C outside. The room under the black roof is like an oven, and the fan eats electricity all day. Can a bucket of paint do the job of the fan?',
    guess: ['what happens to sunlight that falls on a white roof?', ['It is taken in and makes heat', 'Most of it is sent back to the sky', 'It goes through the roof'], 1, 'White sends back most of the light before it can turn into heat. Black swallows nearly everything. The part that is sent back is called albedo. The whole Earth works like this, with ice as its white roof.'],
    start: { roof: 0, sun: 1, temp: 30 },
    controls: [
      { kind: 'pick', key: 'roof', label: 'The roof', options: ROOFS.map(([n]) => n) },
      { kind: 'slide', key: 'sun', label: '☀️ Sunshine', min: 0, max: 1, step: 0.1, ends: ['night', 'noon'] },
    ],
    step: (s, dt) => ({ temp: s.temp + (26 + s.sun * 3 + s.sun * (1 - ROOFS[s.roof][1]) * 18 - s.temp) * dt * 0.8 }),
    wire: (s) => contact(s.temp > 34),
    say: (s, v) => {
      const back = Math.round(ROOFS[s.roof][1] * 100)
      return v.on ? `${s.temp.toFixed(0)} °C in the room. The roof sends back only ${back}% of the sunlight. The fan must run and run.` : s.sun < 0.3 ? `${s.temp.toFixed(0)} °C. No sun, no problem.` : s.roof === 2 ? `${s.temp.toFixed(0)} °C. Leaves use the light and give off water, and that cools. The fan rests.` : s.roof === 1 ? `${s.temp.toFixed(0)} °C. ${back}% of the sunlight goes back to the sky. The fan rests!` : `${s.temp.toFixed(0)} °C and rising…`
    },
    draw: (s, v) => {
      const [, albedo, col] = ROOFS[s.roof]
      const heat = clamp((s.temp - 26) / 20)
      return (
        <>
          <Place is={s.sun > 0.25 ? 'day' : 'night'} floor={205} />
          <E e={s.sun > 0.25 ? '☀️' : '🌙'} x={60} y={40} size={50} />
          <polygon points="130,105 225,55 320,105" fill={col} stroke="#1e293b" strokeWidth={3} />
          {s.roof === 2 && [160, 190, 225, 258, 290].map((x, i) => <E key={x} e="🌿" x={x} y={88 - [0, 16, 32, 16, 0][i]} size={22} />)}
          <rect x={145} y={105} width={160} height={100} fill={`hsl(${45 - heat * 40} 90% ${88 - heat * 22}%)`} stroke="#1e293b" strokeWidth={3} />
          {s.sun > 0.05 && v.running && <>
            <Flow path={[[85, 50], [195, 75]]} t={s.t} n={7} speed={0.6 * s.sun} color="#facc15" r={4} />
            <Flow path={[[195, 72], [250, 0]]} t={s.t} n={Math.round(7 * albedo)} speed={0.6 * s.sun} color="#facc15" r={4} />
            <Flow path={[[225, 100], [225, 170]]} t={s.t} n={Math.round(7 * (1 - albedo) * (s.roof === 2 ? 0.6 : 1))} speed={0.4 * s.sun} color="#ef4444" r={5} />
          </>}
          <E e={s.temp > 36 ? '🥵' : s.temp > 32 ? '😅' : '😌'} x={185} y={180} size={36} />
          <g transform={`translate(270 130) rotate(${v.on ? s.t * 700 : 0})`}>{[0, 120, 240].map((a) => <ellipse key={a} cx={0} cy={-13} rx={6} ry={14} fill="#475569" transform={`rotate(${a})`} />)}<circle r={4} fill="#1e293b" /></g>
          <Tag x={358} y={130}>{`${s.temp.toFixed(0)} °C`}</Tag>
          <T x={345} y={35} size={11}>{`sent back: ${Math.round(albedo * 100)}%`}</T>
        </>
      )
    },
    model: 'How much a roof helps depends on the house. In real tests white roofs made rooms about 2 to 5 degrees cooler.',
    tests: [
      ['Black roof at noon', 'let the sun shine and wait until the fan starts.', (s, v) => v.on && s.roof === 0 && s.sun > 0.8],
      ['Stop the fan at noon, without the switch', 'the sun stays at noon. What can you change?', (s, v) => !v.on && s.roof > 0 && s.sun > 0.8 && s.temp < 33.5],
    ],
    explore: ['Compare paint and garden. Which other gifts does a roof garden bring?', 'Ice is white, the sea is dark. What happens to the warming when the ice melts?', 'Put a black and a white paper with an ice cube on each into the sun. Which one melts first?'],
    learn: [
      ['Where the sunlight goes', 'Of the sunlight that meets the Earth, about 30 percent goes back to space. The rest warms land, sea and air, moves the winds and the water, and feeds all plants.', { roof: 1, sun: 1, temp: 32 }],
      ['Today: cool roofs in India', 'In Ahmedabad, Hyderabad and other cities volunteers paint roofs white before the summer. It costs little, saves electricity, and helps most where people have no air conditioner.', { roof: 2, sun: 1, temp: 33 }],
    ],
    ask: ['The white ice at the poles melts and the dark sea appears. What follows?', ['The Earth takes in more heat', 'The Earth cools down', 'Nothing'], 0, 'Less light is sent back, so it gets warmer, and more ice melts. This is a loop that feeds itself.'],
    play: [{ secs: 3 }, { roof: 1, secs: 4 }],
  }),
]
