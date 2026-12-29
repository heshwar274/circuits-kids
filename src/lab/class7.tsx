import type { BookMission } from '../book/kit'
import { Arrow, Bar, Crowd, E, Flow, Glass, Lamp, Line, Place, T, Tag } from './draw'
import { lab } from './kit'
import { contact } from './types'
import type { LabState } from './types'

// ---------- 🔬 Class 7: experiments for "Curiosity" ----------
const rad = (d: number) => (d * Math.PI) / 180
// 🔒 the sealed box: A, C and D are joined inside, B is alone
const PAIRS = ['A – B', 'A – C', 'A – D', 'B – C', 'B – D', 'C – D']
const JOINED = [0, 1, 1, 0, 0, 1]
const INKS = ['🍋 Lemon juice', '🧂 Salt water', '🧼 Soap water']
const JARS = ['Dry air, no water', 'Water, no air', 'Water and air']
const FIRES = ['🕯️ Candle', '🍳 Burning oil', '🌲 Forest']
const STRIPS = ['🟠 Copper', '⚪ Steel', '🟤 Wood']
const HEATS = [0.7, 0.22, 0.01] // how easily heat moves along the strip
const FRIENDS = ['Asha', 'Bilal', 'Chen', 'Divya', 'Esha']
// 🔴 the laser: a beam that hits a mirror of this angle goes on in a new direction
const bounce = ([x, y]: number[], mirror: number) => {
  const [a, b] = [Math.cos(rad(2 * mirror)), Math.sin(rad(2 * mirror))]
  return [a * x + b * y, b * x - a * y]
}
const SAFES = [60, 130] // the height of the two safes
function beam(s: LabState) {
  const d1 = bounce([1, 0], -s.m1)
  const hit2 = d1[1] < 0 && Math.abs((d1[0] / -d1[1]) * 130) < 14
  const d2 = bounce([0, -1], -s.m2)
  const y = d2[0] > 0 ? 60 + (d2[1] / d2[0]) * 220 : -99
  return { d1, hit2, d2, hitSafe: hit2 && d2[0] > 0 && Math.abs(y - SAFES[s.safe]) < 13 }
}

export const LABS_7: BookMission[] = [
  // ---------- 1. The Ever-Evolving World of Science ----------
  lab(7, {
    id: 'b7-xray',
    title: 'X-ray a sealed box',
    part: ['Sealed box', '📦', 'A glued box with four metal dots A, B, C and D. Some of them are joined inside.'],
    out: { kind: 'lamp', color: 'green', what: 'joined!' },
    problem: 'A box is glued shut. Four metal dots look out: A, B, C and D. Inside, some of them are joined by wires. You may not open it. How can you still draw what is inside?',
    guess: ['you test every pair of dots once. How many tests are that?', ['4 tests', '6 tests', '12 tests'], 1, 'A–B, A–C, A–D, B–C, B–D, C–D: six pairs. A clear plan means you test every pair once and forget none.'],
    start: { pair: 0, seen: 0, map: 0 },
    controls: [
      { kind: 'pick', key: 'pair', label: '🔎 Put the two clips on …', options: PAIRS },
      { kind: 'pick', key: 'map', label: '✏️ Which drawing shows the inside?', options: ['Not sure yet', 'A joined to B', 'A, C and D joined', 'All four joined'] },
    ],
    step: (s) => ({ seen: s.seen | (1 << s.pair) }),
    wire: (s) => contact(JOINED[s.pair] === 1),
    say: (s, v) =>
      s.map === 2 ? 'The box opens: you were right, without ever looking inside! 🎉'
      : s.map ? 'This drawing does not fit your results. Look at the table again.'
      : !v.running ? 'Press Start, then test the first pair.' : v.on ? `${PAIRS[s.pair]}: light! There is a way from one to the other.` : `${PAIRS[s.pair]}: dark. These two are not joined.`,
    draw: (s, v) => {
      const dots = [[60, 70], [190, 70], [60, 190], [190, 190]]
      const [p, q] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]][s.pair]
      return (
        <>
          <Place is="room" floor={240} />
          <rect x={35} y={45} width={180} height={170} rx={10} fill={s.map === 2 ? '#fef3c7' : '#92400e'} stroke="#451a03" strokeWidth={4} />
          {s.map === 2 ? <Line path={[dots[0], dots[2], dots[3]]} color="#dc2626" w={5} /> : <T x={125} y={138} size={44} color="#fcd34d">?</T>}
          {dots.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={11} fill={i === p || i === q ? (v.on ? '#4ade80' : '#fca5a5') : '#e2e8f0'} stroke="#1e293b" strokeWidth={2.5} />
              <T x={x} y={y + 4}>{'ABCD'[i]}</T>
            </g>
          ))}
          <Line path={[dots[p], [dots[p][0] - 20, 22], [225, 22]]} color="#2563eb" w={3} />
          <Line path={[dots[q], [dots[q][0] + 35, 228], [225, 228]]} color="#dc2626" w={3} />
          <T x={310} y={36} size={13}>your table</T>
          {PAIRS.map((n, i) => (
            <g key={n}>
              <rect x={250} y={46 + i * 28} width={125} height={24} rx={6} fill={s.seen & (1 << i) && v.running ? (JOINED[i] ? '#bbf7d0' : '#fecaca') : '#fff'} stroke="#94a3b8" />
              <T x={258} y={62 + i * 28} anchor="start">{n}</T>
              <T x={367} y={62 + i * 28} anchor="end">{s.seen & (1 << i) ? (JOINED[i] ? 'light' : 'dark') : '—'}</T>
            </g>
          ))}
        </>
      )
    },
    tests: [
      ['Find a pair that gives light', 'put the clips on different pairs.', (_, v) => v.on],
      ['Test all six pairs', 'work with a plan, so that you forget none.', (s) => s.seen === 63],
      ['Choose the right drawing', 'the table must fit the drawing completely.', (s) => s.map === 2],
    ],
    explore: ['A is joined to C, and C is joined to D. Do you still need to test A with D?', 'Make a real mystery box for a friend: foil strips under paper, four dots, a battery and a lamp.', 'How could you find out what is in a wrapped gift without opening it?'],
    learn: [
      ['Knowing without seeing', 'Nobody has ever seen the middle of the Earth. Scientists test from outside, write everything down and find the picture that fits all results. That is what you did with the box.', { pair: 1, seen: 63, map: 2 }],
      ['Today: looking inside safely', 'Doctors look into the body with X-rays and sound. Engineers test a computer chip the same way: two tiny needles touch two dots, millions of times.', { pair: 5, seen: 63 }],
    ],
    ask: ['One result does not fit your drawing. What do you do?', ['Ignore that result', 'Change the drawing', 'Change the result'], 1, 'In science the results decide. If the picture does not fit, the picture must change.'],
    play: [{ pair: 0 }, { pair: 1 }, { pair: 2 }, { pair: 3 }, { pair: 4 }, { pair: 5 }, { map: 2 }],
  }),

  // ---------- 2. Exploring Substances: Acidic, Basic, and Neutral ----------
  lab(7, {
    id: 'b7-spy',
    title: 'The spy letter',
    part: ['Colour eye', '🕵️', 'A little eye that looks at the paper. It closes the loop when it sees red writing.'],
    out: { kind: 'lamp', color: 'red', what: 'message found' },
    problem: 'A secret message must reach your friend. If somebody finds the paper, it must look empty. You have lemon juice, salt, soap and yellow turmeric paper from the kitchen.',
    guess: ['which “ink” becomes red on yellow turmeric paper?', ['Lemon juice', 'Soap water', 'Salt water'], 1, 'Turmeric turns red-brown with a base, and soap is a base. Lemon juice is an acid and salt water is neutral: both leave turmeric yellow.'],
    start: { ink: 0, paper: 0, lemon: 0 },
    controls: [
      { kind: 'pick', key: 'ink', label: '🖌️ Write the message with …', options: INKS },
      { kind: 'pick', key: 'paper', label: '📄 On which paper?', options: ['White paper', 'Yellow turmeric paper'] },
      { kind: 'toggle', key: 'lemon', label: '🍋 Spray lemon juice over it', on: '🍋 Sprayed with lemon juice' },
    ],
    wire: (s) => contact(s.ink === 2 && s.paper === 1 && s.lemon === 0),
    say: (s, v) =>
      v.on ? 'The message is there, in red! Soap is a base, and turmeric shows bases.'
      : s.ink === 2 && s.paper === 1 ? 'Gone! The acid of the lemon has cancelled the base. That is called neutralisation.'
      : s.paper === 0 ? 'On white paper nothing can be seen. Good for hiding, bad for reading!' : s.ink === 0 ? 'Still yellow. Turmeric does not show acids.' : 'Still yellow. Salt water is neutral.',
    draw: (s, v) => {
      const red = s.ink === 2 && s.paper === 1
      return (
        <>
          <Place is="dark" floor={240} />
          <g transform="rotate(-3 180 125)">
            <rect x={60} y={45} width={240} height={155} rx={4} fill={s.paper ? '#facc15' : '#fff'} stroke="#a16207" strokeWidth={2} />
            <text x={180} y={115} fontSize={26} fontWeight={900} fontStyle="italic" textAnchor="middle" fill={red ? '#b91c1c' : s.paper ? '#eab308' : '#f1f5f9'} opacity={red && s.lemon ? 0.12 : 1}>
              Meet me at 5,
            </text>
            <text x={180} y={150} fontSize={26} fontWeight={900} fontStyle="italic" textAnchor="middle" fill={red ? '#b91c1c' : s.paper ? '#eab308' : '#f1f5f9'} opacity={red && s.lemon ? 0.12 : 1}>
              old banyan tree
            </text>
            {s.lemon === 1 && <Crowd x={65} y={50} w={230} h={145} n={30} t={v.running ? s.t : 0} wild={5} color="#fef08a" r={3} />}
          </g>
          <E e={['🍋', '🧂', '🧼'][s.ink]} x={335} y={90} size={44} />
          <Tag x={338} y={130} color={['#fecaca', '#e2e8f0', '#bfdbfe'][s.ink]}>{['acid', 'neutral', 'base'][s.ink]}</Tag>
          <E e="🕵️" x={338} y={190} size={46} />
          {v.on && <Line path={[[320, 180], [270, 150]]} color="#4ade80" w={3} dash="5 4" />}
        </>
      )
    },
    tests: [
      ['Make the secret message appear in red', 'try all three inks on the yellow paper.', (_, v) => v.on],
      ['Make the red message vanish again', 'what is the opposite of a base?', (s, v) => !v.on && s.ink === 2 && s.paper === 1 && s.lemon === 1],
    ],
    explore: ['Why does a curry stain turn red when you wash it with soap?', 'Try it for real: paint paper with turmeric and water, let it dry, write with soap on a cotton bud.', 'An ant bite is acidic. Why does baking soda paste help?'],
    learn: [
      ['Acids, bases and their spies', 'Some plants change colour with acids or bases. We call them indicators. Turmeric turns red with a base. Litmus turns red with an acid and blue with a base.', { ink: 2, paper: 1 }],
      ['They cancel each other', 'An acid and a base together make salt and water and some warmth. This is neutralisation. Farmers use it: too sour soil gets lime, so plants grow well again.', { ink: 2, paper: 1, lemon: 1 }],
    ],
    ask: ['Turmeric paper turns red with a liquid. What is the liquid?', ['An acid', 'A base', 'Neutral'], 1, 'Turmeric is a spy for bases, like soap or baking soda.'],
    play: [{ paper: 1 }, { ink: 1 }, { ink: 2 }, { lemon: 1 }],
  }),

  // ---------- 3. Electricity: Circuits and their Components ----------
  lab(7, {
    id: 'b7-safetypin',
    title: 'Safety-pin switch',
    part: ['Safety pin', '📎', 'A safety pin that turns on one drawing pin. Its free end can touch a second drawing pin.'],
    out: { kind: 'lamp', color: 'yellow' },
    problem: 'Your torch has lost its switch. In the drawer you find cardboard, two drawing pins and a safety pin. Can you build a switch? And where in the loop must it sit?',
    guess: ['the switch sits after the lamp, near the − of the battery. Can it still switch the lamp off?', ['No, the current has already passed the lamp', 'Yes, anywhere in the loop works', 'Only half'], 1, 'A loop has no “before” and “after”. The current is the same everywhere, so one gap anywhere stops it everywhere, at once.'],
    start: { turn: 60, place: 0, offB: 0 },
    controls: [
      { kind: 'slide', key: 'turn', label: '📎 Turn the safety pin', min: 0, max: 90, step: 2, ends: ['touches', 'away'] },
      { kind: 'pick', key: 'place', label: 'Where does the switch sit?', options: ['Before the lamp', 'After the lamp'] },
    ],
    wire: (s) => contact(s.turn <= 4),
    say: (s, v) => (v.on ? 'Click! Metal touches metal, the loop is closed.' : s.turn < 20 ? 'So close! But even a tiny gap stops everything.' : `A gap ${s.place ? 'after' : 'before'} the lamp. No current flows, anywhere.`),
    draw: (s, v) => {
      const x = s.place ? 70 : 290 // the current leaves + on the right, so “before the lamp” is the right side
      const lx = s.place ? 270 : 120
      return (
        <>
          <Place is="room" floor={240} />
          <Line path={[[40, 60], [360, 60], [360, 195], [40, 195], [40, 60]]} color="#475569" w={5} />
          {v.running && <Flow path={[[360, 195], [360, 60], [40, 60], [40, 195], [360, 195]]} t={v.on ? s.t : 0} n={18} speed={0.12} r={4} />}
          <rect x={x - 45} y={35} width={130} height={62} rx={6} fill="#d6b48a" stroke="#78350f" strokeWidth={2} />
          <circle cx={x - 25} cy={62} r={9} fill="#facc15" stroke="#1e293b" strokeWidth={2} />
          <circle cx={x + 62} cy={62} r={9} fill="#facc15" stroke="#1e293b" strokeWidth={2} />
          <g transform={`rotate(${s.turn} ${x - 25} 62)`}>
            <Line path={[[x - 25, 57], [x + 60, 59]]} color="#64748b" w={4} />
            <Line path={[[x - 25, 66], [x + 50, 64]]} color="#94a3b8" w={4} />
          </g>
          <Lamp x={lx} y={48} on={v.on} r={18} />
          <rect x={150} y={180} width={100} height={30} rx={5} fill="#f59e0b" stroke="#1e293b" strokeWidth={3} />
          <T x={165} y={201} size={18}>−</T>
          <T x={235} y={201} size={18}>+</T>
          <Arrow from={[262, 182]} to={[320, 182]} color="#dc2626" />
          <T x={200} y={229} size={12}>the current goes from + round to −</T>
        </>
      )
    },
    tests: [
      ['Switch the lamp on with the safety pin', 'turn the pin until it touches the second drawing pin.', (s, v) => v.on && s.place === 0],
      ['Switch it off with the pin AFTER the lamp', 'move the switch behind the lamp: first on, then off again.', (s, v) => !v.on && s.place === 1 && s.turn > 10],
      ['And on again', 'close the gap. Both places work the same.', (s, v) => v.on && s.place === 1],
    ],
    explore: ['What would happen if there were no switch and you forgot your torch for a night?', 'Build it for real with a 1.5 V cell and a torch lamp. Never use the socket in the wall!', 'Which other things at home could be a switch? Try a paper clip or two pieces of foil.'],
    learn: [
      ['A switch is a gap you control', 'ON: no gap, the loop is closed. OFF: a gap, the loop is open. The current starts and stops everywhere in the loop at the same moment.', { turn: 0 }],
      ['Conductors and insulators together', 'The safety pin is metal: a conductor. The cardboard under it is an insulator, so no current can sneak around the gap. Every switch in your house is made of both.', { turn: 60, place: 1 }],
    ],
    ask: ['A lamp glows. You cut the wire on the − side. What happens?', ['The lamp goes out', 'Nothing', 'It gets brighter'], 0, 'The loop is open, so nothing flows anywhere.'],
    play: [{ turn: 0 }, { place: 1 }, { turn: 50 }, { turn: 0 }],
  }),

  // ---------- 4. The World of Metals and Non-metals ----------
  lab(7, {
    id: 'b7-rust',
    title: 'Rust detective',
    part: ['Iron nail', '🔩', 'An iron nail in a jar. Electricity goes through iron, but hardly through thick rust.'],
    out: { kind: 'lamp', color: 'green', what: 'iron is healthy' },
    problem: 'An iron bridge is eaten by brown rust. Who did it: the water, or the air? Three jars, three nails, and you are the detective.',
    guess: ['a nail lies in water for two weeks, but there is no air in the water. Does it rust?', ['Yes, water makes rust', 'No', 'Only at the tip'], 1, 'Rust needs both, water and air. Boiled water has lost its air, and a layer of oil keeps new air out. The nail stays shiny, although it is wet!'],
    start: { jar: 0, paint: 0, rust: 0, days: 0, last: 0, was: 0 },
    controls: [
      { kind: 'pick', key: 'jar', label: 'Which jar?', options: JARS },
      { kind: 'toggle', key: 'paint', label: '🎨 Paint the nail first', on: '🎨 The nail is painted' },
    ],
    step: (s, dt) => {
      if (s.jar !== s.last || s.paint !== s.was) return { last: s.jar, was: s.paint, rust: 0, days: 0 }
      return { days: s.days + dt * 3, rust: Math.min(1, s.rust + (s.jar === 2 && !s.paint ? dt * 0.28 : 0)) }
    },
    wire: (s) => contact(s.rust < 0.7),
    say: (s, v) => {
      const d = `Day ${Math.floor(s.days)}`
      return !v.on && v.running ? `${d}: thick brown rust. It flakes off, and no current gets through any more.` : s.jar === 0 ? `${d}: dry air, no water. The nail shines.` : s.jar === 1 ? `${d}: wet, but no air. The nail still shines!` : s.paint ? `${d}: water and air cannot reach the iron under the paint.` : `${d}: water AND air. Brown spots are growing…`
    },
    draw: (s, v) => {
      const iron = `rgb(${Math.round(148 + s.rust * 20)},${Math.round(163 - s.rust * 90)},${Math.round(184 - s.rust * 150)})`
      return (
        <>
          <Place is="lab" floor={210} />
          <rect x={145} y={25} width={110} height={14} rx={3} fill="#a16207" />
          <Glass x={140} y={38} w={120} h={170} level={s.jar ? 0.62 : 0} color="#7dd3fc">
            {s.jar === 1 && <rect x={140} y={96} width={120} height={9} fill="#facc15" opacity={0.9} />}
            {s.jar === 2 && <Crowd x={145} y={108} w={110} h={95} n={9} t={v.running ? s.t : 0} wild={7} color="#fff" r={3.5} />}
            {s.jar === 0 && <Crowd x={150} y={188} w={100} h={18} n={18} t={0} wild={0} color="#f1f5f9" r={4} />}
          </Glass>
          <g transform="rotate(20 200 140)">
            <rect x={194} y={80} width={12} height={100} fill={s.paint ? '#16a34a' : iron} stroke="#1e293b" strokeWidth={2} />
            <polygon points="194,180 206,180 200,198" fill={s.paint ? '#16a34a' : iron} stroke="#1e293b" strokeWidth={2} />
            <rect x={184} y={74} width={32} height={8} rx={2} fill={s.paint ? '#16a34a' : iron} stroke="#1e293b" strokeWidth={2} />
            {[0, 1, 2, 3, 4, 5].map((i) => s.rust > i / 7 && <circle key={i} cx={200 + (i % 2 ? 6 : -6)} cy={92 + i * 15} r={3 + s.rust * 5} fill="#b45309" />)}
          </g>
          {v.on && <Flow path={[[228, 75], [165, 195]]} t={s.t} n={5} />}
          <Tag x={330} y={60}>{`day ${Math.floor(s.days)}`}</Tag>
          <Bar x={290} y={110} w={80} value={s.rust} color="#b45309" label="rust" />
          <T x={65} y={80}>{s.jar === 0 ? 'drying powder' : s.jar === 1 ? 'oil on top' : 'air bubbles'}</T>
          <T x={65} y={96}>{s.jar === 0 ? 'takes the water' : s.jar === 1 ? 'keeps air out' : 'in the water'}</T>
        </>
      )
    },
    tests: [
      ['Only air: still shiny after 10 days', 'leave the dry jar alone and count the days.', (s, v) => v.on && s.jar === 0 && s.days > 10],
      ['Only water: still shiny after 10 days', 'now the jar with water but without air.', (s, v) => v.on && s.jar === 1 && s.days > 10],
      ['Both together: the rust wins', 'find the two who work together.', (s, v) => !v.on && s.jar === 2 && s.rust > 0.7],
      ['Save the next nail for 15 days', 'same jar with water and air. What can you do to the nail before?', (s, v) => v.on && s.jar === 2 && s.paint === 1 && s.days > 15],
    ],
    explore: ['Where on a bicycle does rust start first? Why there?', 'Ships rust faster than bridges. What else is in sea water?', 'Steel wool rusts in one day. Put a wet piece on a plate and watch it.'],
    learn: [
      ['Rust needs two partners', 'Iron, water and oxygen from the air make rust, a new brown substance. Take away one partner, and the iron stays healthy. Paint, oil or a coat of zinc do just that.', { jar: 2, rust: 0.8, days: 9 }],
      ['Today: an iron pillar that does not rust', 'The Iron Pillar in Delhi stands in rain and air for about 1600 years and has hardly rusted. A thin special layer protects it. Scientists still study the skill of those ironsmiths.', { jar: 2, paint: 1, days: 20 }],
    ],
    ask: ['Why do we paint iron gates?', ['Only for the colour', 'To keep water and air away from the iron', 'To make them heavier'], 1, 'Without water and air, no rust can form.'],
    play: [{ secs: 4 }, { jar: 1, secs: 4 }, { jar: 2, secs: 4 }, { paint: 1, secs: 6 }],
  }),

  // ---------- 5. Changes Around Us: Physical and Chemical ----------
  lab(7, {
    id: 'b7-fire',
    title: 'Firefighter school',
    part: ['Flame eye', '👁️', 'A sensor that sees flames. It closes the loop as long as something burns.'],
    out: { kind: 'bell', what: 'fire!' },
    problem: 'Fire needs three friends: something that burns, air, and heat. Take one away, and the fire dies. But which one? In a kitchen, the wrong choice makes everything worse.',
    guess: ['oil burns in a pan. What is right?', ['Pour water on it', 'Put a lid on it and switch off the gas', 'Carry it outside'], 1, 'The lid keeps the air out, so the fire chokes. Water is dangerous: it sinks under the hot oil, boils in a flash and throws burning oil all over the kitchen.'],
    start: { fire: 1, scene: 0, act: 0, last: 0, done: 0 },
    controls: [
      { kind: 'pick', key: 'scene', label: 'Where does it burn?', options: FIRES },
      { kind: 'pick', key: 'act', label: 'What do you take away?', options: ['Nothing', '💨 Air (cover it)', '💧 Heat (water)', '🌿 Fuel (what burns)'] },
    ],
    step: (s, dt) => {
      if (s.scene !== s.last) return { last: s.scene, act: 0, fire: 1 }
      const oil = s.scene === 1 && s.act === 2
      const helps = s.act === 1 ? s.scene < 2 : s.act === 2 ? s.scene !== 1 : s.act === 3
      const to = oil ? 2.2 : helps ? 0 : 1
      const fire = s.fire + (to - s.fire) * Math.min(1, dt * (oil ? 6 : 1.8))
      return { fire, done: fire < 0.05 ? s.done | (1 << s.scene) : s.done }
    },
    wire: (s) => contact(s.fire > 0.05),
    say: (s) =>
      s.fire > 1.5 ? '💥 NO! Water on burning oil explodes into a ball of fire. Never do this!'
      : s.fire < 0.05 ? ['No air, no flame. The candle is out.', 'The fire has choked under the lid. Leave the lid on until the pan is cold.', 'The fire has nothing left to burn, or it is too cold to go on.'][s.scene]
      : s.act === 1 && s.scene === 2 ? 'You cannot put a lid on a whole forest! Try something else.' : s.act ? 'The fire gets smaller…' : 'It burns: fuel, air and heat are all there.',
    draw: (s, v) => {
      const f = s.fire * (1 + (v.running ? Math.sin(s.t * 14) * 0.08 : 0))
      const on = (k: number) => !(s.act === k && s.fire < 0.9)
      return (
        <>
          <Place is={s.scene === 2 ? 'night' : 'room'} floor={200} />
          {s.scene === 0 && <rect x={108} y={140} width={24} height={60} fill="#fef9c3" stroke="#a16207" strokeWidth={2} />}
          {s.scene === 1 && <><path d="M 70 170 H 170 V 185 Q 170 198 155 198 H 85 Q 70 198 70 185 Z" fill="#334155" /><Line path={[[170, 175], [215, 168]]} color="#334155" w={9} /></>}
          {s.scene === 2 && [40, 85, 130, 175].map((x, i) => !(s.act === 3 && i > 1) && <E key={x} e="🌲" x={x} y={160} size={60} />)}
          {s.act === 3 && s.scene === 2 && <T x={155} y={190} color="#fde68a">empty strip</T>}
          {s.fire > 0.05 && <g transform={`translate(120 ${s.scene === 0 ? 142 : s.scene === 1 ? 172 : 175}) scale(${f * (s.scene ? 1.3 : 0.8)})`}><path d="M 0 0 C -38 -18 -12 -45 -4 -78 C 14 -55 38 -25 0 0" fill="#f97316" /><path d="M 0 0 C -18 -12 -4 -28 0 -45 C 8 -28 18 -12 0 0" fill="#fde047" /></g>}
          {s.act === 1 && s.scene < 2 && <path d={`M 65 ${s.scene ? 168 : 200} Q 120 ${s.scene ? 128 : 60} 175 ${s.scene ? 168 : 200} Z`} fill="#94a3b8" opacity={0.75} stroke="#1e293b" strokeWidth={2} />}
          {s.act === 2 && [0, 1, 2, 3].map((i) => <E key={i} e="💧" x={85 + i * 25} y={v.running ? 40 + ((s.t * 90 + i * 30) % 110) : 60} size={16} />)}
          {/* the fire triangle */}
          <polygon points="310,60 250,165 370,165" fill="none" stroke="#64748b" strokeWidth={3} />
          {[['air', 265, 105, 1], ['heat', 355, 105, 2], ['fuel', 310, 182, 3]].map(([n, x, y, k]) => <Tag key={String(n)} x={Number(x)} y={Number(y)} color={on(Number(k)) ? '#fdba74' : '#cbd5e1'}>{String(n)}</Tag>)}
          <E e={s.fire > 1.5 ? '💥' : s.fire > 0.05 ? '🔥' : '✅'} x={310} y={135} size={34} />
        </>
      )
    },
    model: 'Never try this at home. A real fire that does not die at once: get out, close the door, and call 112 or 101.',
    tests: [
      ['Put out the candle without touching it', 'which friend of the fire can you take away with a glass?', (s, v) => !v.on && s.scene === 0],
      ['Save the kitchen: burning oil', 'think before you act. The bell must stop.', (s, v) => !v.on && s.scene === 1],
      ['Stop the forest fire', 'a lid is too small. What else can you take away?', (s, v) => !v.on && s.scene === 2],
    ],
    explore: ['Pour water on the oil in the app and watch. Now you will never do it in a kitchen.', 'Why do firefighters cut a wide empty strip through a burning forest?', 'Where are the fire extinguishers in your school? Read what kind of fire they are for.'],
    learn: [
      ['The fire triangle', 'Fire needs fuel, oxygen and enough heat. Burning is a chemical change: new substances like ash and gases are formed, and you cannot get the wood back.', { act: 0 }],
      ['Today: drones against fire', 'Satellites and drones look for hot spots in forests, so help comes while the fire is small. The trick is still the old one: take away one side of the triangle.', { scene: 2, act: 3, fire: 0.5, last: 2 }],
    ],
    ask: ['Why does a candle go out under a glass?', ['The glass is cold', 'The oxygen inside gets used up', 'It is dark'], 1, 'Without enough oxygen nothing can keep burning.'],
    play: [{ act: 1, secs: 3 }, { scene: 1 }, { act: 1, secs: 3 }, { scene: 2 }, { act: 3, secs: 3 }],
  }),

  // ---------- 6. Adolescence: A Stage of Growth and Change ----------
  lab(7, {
    id: 'b7-kind',
    title: 'It stops with me',
    part: ['Chain of friends', '📲', 'Five friends. Each one can pass a message on, or stop it.'],
    out: { kind: 'bell', what: 'ping! at the last phone' },
    problem: 'Somebody made a mean picture of Farah. It goes from phone to phone. Everybody thinks: “I only pass it on, it is not my fault.” Is that true?',
    guess: ['the mean picture goes from friend to friend. How many of the five must say no to stop it?', ['All five', 'At least three', 'One is enough'], 2, 'A chain is broken when one link opens, just like a circuit. You do not need to be strong or popular. One person who does not pass it on is enough here.'],
    start: { kind: 0, stop: 0, far: 0 },
    controls: [
      { kind: 'pick', key: 'stop', label: 'Who stops it and tells an adult?', options: ['Nobody', ...FRIENDS] },
      { kind: 'pick', key: 'kind', label: 'What is sent around?', options: ['😢 The mean picture', '💛 “Farah, we are with you!”'] },
    ],
    step: (s, dt) => ({ far: Math.min(s.stop || 6, s.far > (s.stop || 6) ? 0 : s.far + dt * 2) }),
    wire: (s) => contact(s.stop === 0),
    say: (s, v) =>
      s.kind === 1 ? (s.stop ? 'A kind message may run free. Let nobody stop it!' : v.on ? 'Ping! The kind words reach everybody. Farah smiles again. 💛' : 'Kind words travel through the same chain.')
      : s.stop ? `${FRIENDS[s.stop - 1]} says: “No. This hurts Farah.” The picture stops here.` : v.on ? 'Ping! Ping! Now the whole school has seen it. Five friends “only passed it on”.' : 'The picture starts its trip…',
    draw: (s, v) => (
      <>
        <Place is="lab" floor={240} />
        <E e={s.kind ? '😊' : s.stop ? '😌' : '😢'} x={40} y={50} size={42} />
        <T x={40} y={85}>Farah</T>
        <Line path={[[40, 150], [370, 150]]} color="#cbd5e1" w={8} />
        {v.running && <Flow path={[[40, 150], [s.stop ? 40 + s.stop * 55 : 370, 150]]} t={s.t} n={s.stop ? s.stop + 1 : 8} speed={0.35} color={s.kind ? '#facc15' : '#7c3aed'} r={6} />}
        {FRIENDS.map((n, i) => {
          const x = 95 + i * 55
          const no = s.stop === i + 1
          return (
            <g key={n}>
              <circle cx={x} cy={150} r={23} fill={no ? '#4ade80' : '#fff'} stroke="#1e293b" strokeWidth={2.5} />
              <E e={no ? '✋' : s.kind ? '😀' : '😶'} x={x} y={150} size={26} />
              <T x={x} y={190}>{n}</T>
              <E e="📱" x={x + 17} y={128} size={15} />
            </g>
          )
        })}
        <E e="🏫" x={372} y={120} size={40} />
        <T x={365} y={190}>school</T>
        <Tag x={235} y={50} color={s.kind ? '#fef08a' : '#ddd6fe'}>{s.kind ? 'Farah, we are with you!' : 'mean picture of Farah'}</Tag>
        {s.stop > 0 && s.kind === 0 && <Tag x={200} y={222} color="#bbf7d0">Stop · Save as proof · Tell an adult you trust</Tag>}
      </>
    ),
    model: 'Real groups have many chains, so more people who say no are even better. Help for children in India: call 1098, free, day and night.',
    tests: [
      ['See what happens when nobody stops it', 'let the mean picture run through the chain.', (s, v) => v.on && s.kind === 0 && s.far > 5.5],
      ['Break the chain with one brave friend', 'choose somebody who stops the picture.', (s, v) => !v.on && s.kind === 0 && s.stop > 0],
      ['Send something kind to everybody', 'change the message and open the chain again.', (s, v) => v.on && s.kind === 1 && s.far > 5.5],
    ],
    explore: ['The first friend can stop the picture, or the last one. Who has seen it in each case?', 'What could you write to somebody who is being laughed at online? Write one sentence.', 'Think of an adult you would tell. Why that person?'],
    learn: [
      ['Feelings grow in these years too', 'In adolescence the body changes, and feelings get stronger. What others think matters a lot. So mean words hurt more than people think. It is right to talk about it.', { stop: 3, far: 3 }],
      ['Today: you decide what travels', 'A phone makes copies faster than anybody can delete them. Before you pass something on, ask: is it true, is it kind, would I want it about me? If not, it stops with you.', { kind: 1, far: 6 }],
    ],
    ask: ['Somebody sends you a mean picture of a classmate. What is best?', ['Pass it on to only one friend', 'Do not pass it on, and tell an adult you trust', 'Laugh, but delete it'], 1, 'You break the chain, and you get help for your classmate.'],
    play: [{ secs: 3.5 }, { stop: 3, secs: 2 }, { kind: 1, stop: 0, secs: 3.5 }],
  }),

  // ---------- 7. Heat Transfer in Nature ----------
  lab(7, {
    id: 'b7-strip',
    title: 'Race of the falling pins',
    part: ['Last pin', '📌', 'The pin farthest from the flame, stuck on with wax. When the wax melts, it falls on two contacts.'],
    out: { kind: 'bell', what: 'the last pin fell' },
    problem: 'You want to build a cooking pot: the bottom must get hot fast, but nobody may burn their hand. Four pins stuck with wax show how heat travels through a material.',
    guess: ['copper and steel are both metals. Through which one does heat run faster?', ['Both the same', 'Copper, much faster', 'Steel, much faster'], 1, 'Copper carries heat many times better than steel. That is why good pans have a copper layer at the bottom. And wood hardly carries it at all: perfect for the handle.'],
    start: { strip: 0, a: 25, b: 25, c: 25, d: 25, p: 0, last: 0, secs0: 0 },
    controls: [{ kind: 'pick', key: 'strip', label: 'What is the strip made of?', options: STRIPS }],
    step: (s, dt) => {
      if (s.strip !== s.last) return { last: s.strip, a: 25, b: 25, c: 25, d: 25, p: 0, secs0: 0 }
      const k = HEATS[s.strip] * dt
      const a = s.a + (300 - s.a) * Math.min(0.5, k * 0.8)
      const b = s.b + (s.a - 2 * s.b + s.c) * Math.min(0.4, k)
      const c = s.c + (s.b - 2 * s.c + s.d) * Math.min(0.4, k)
      const d = s.d + (s.c - s.d) * Math.min(0.4, k)
      const p = [a, b, c, d].reduce((n, x, i) => (x > 62 ? n | (1 << i) : n), s.p)
      return { a, b, c, d, p, secs0: s.p & 8 ? s.secs0 : s.secs0 + dt }
    },
    wire: (s) => contact((s.p & 8) > 0),
    say: (s, v) => {
      const n = [1, 2, 4, 8].filter((x) => s.p & x).length
      return v.on ? `DING! All four pins are down after ${s.secs0.toFixed(0)} seconds.` : s.strip === 2 && s.secs0 > 4 ? 'The end near the flame turns black, but the heat does not travel. You could hold this strip!' : n ? `${n} of 4 pins fell, one after the other. The heat walks from hot to cold.` : 'The flame heats the left end. Which pin will fall first?'
    },
    draw: (s, v) => {
      const temps = [s.a, s.b, s.c, s.d]
      const hot = (x: number) => `hsl(${Math.max(0, 45 - (x - 25) / 6)} ${s.strip === 2 ? 45 : 90}% ${Math.max(45, 75 - (x - 25) / 10)}%)`
      return (
        <>
          <Place is="lab" floor={205} />
          <Line path={[[350, 205], [350, 90]]} w={8} />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={60 + i * 75} y={85} width={76} height={14} fill={temps[i] > 40 ? hot(temps[i]) : ['#d97706', '#cbd5e1', '#92400e'][s.strip]} />)}
          <rect x={60} y={85} width={300} height={14} fill="none" stroke="#1e293b" strokeWidth={2} />
          {v.running && s.strip < 2 && <Crowd x={62} y={78} w={290} h={26} n={22} t={s.t * (1 + (s.a - 25) / 80)} wild={Math.min(5, 1 + (s.b - 25) / 25)} color="#ef4444" r={2.5} />}
          {[0, 1, 2, 3].map((i) => {
            const x = 97 + i * 75
            const down = s.p & (1 << i)
            return <g key={i}><E e="📌" x={x} y={down ? 196 : 114} size={24} turn={down ? 90 : 0} />{!down && <circle cx={x} cy={102} r={5} fill="#fef08a" stroke="#a16207" />}<T x={x} y={74}>{['I', 'II', 'III', 'IV'][i]}</T></g>
          })}
          <rect x={42} y={165} width={18} height={40} fill="#fef9c3" stroke="#a16207" strokeWidth={2} />
          <path d={`M 51 165 C ${36} 148 46 ${130 + (v.running ? Math.sin(s.t * 12) * 4 : 0)} 52 104 C 60 128 68 148 51 165`} fill="#f97316" />
          <Tag x={330} y={30}>{`${s.secs0.toFixed(0)} s`}</Tag>
          <T x={150} y={30} size={13}>{STRIPS[s.strip].slice(2).trim()}</T>
        </>
      )
    },
    tests: [
      ['Copper: all four pins fall, one after the other', 'watch the order in which the pins fall.', (s, v) => v.on && s.strip === 0],
      ['Wood: after 6 seconds the last pin still hangs', 'change the strip to wood and wait.', (s, v) => !v.on && s.strip === 2 && s.secs0 > 6],
    ],
    explore: ['Try steel and compare the seconds with copper.', 'In hot dal stands a steel spoon and a wooden one. Which one would you touch after ten minutes?', 'Why do two thin blankets keep you warmer than one thick one?'],
    learn: [
      ['Conduction: passing it on', 'The hot particles near the flame shake and push their neighbours. These push the next ones. The heat walks through the strip, but the particles stay in their place.', { p: 3, a: 250, b: 120, c: 55, d: 30 }],
      ['Today: pans and chips', 'A pan has a metal bottom and a handle of plastic or wood. In a laptop, copper pipes carry the heat away from the chip to the fan. Same idea!', { p: 15, a: 300, b: 250, c: 200, d: 150 }],
    ],
    ask: ['Which pin falls first?', ['The one nearest to the flame', 'The last one', 'All at the same time'], 0, 'The heat reaches it first, so its wax melts first.'],
    play: [{ secs: 7 }, { strip: 2, secs: 7.5 }],
  }),
  lab(7, {
    id: 'b7-breeze',
    title: 'Who makes the sea wind?',
    part: ['Wind vane', '🎐', 'A light flag at the beach. It closes the loop when the wind blows from the sea to the land.'],
    out: { kind: 'lamp', color: 'green', what: 'wind from the sea' },
    problem: 'Fishermen sail out before sunrise and come home in the afternoon, without any motor. The wind turns around for them, every single day. Who turns it?',
    guess: ['a hot afternoon at the beach. Where does the wind blow?', ['From the land to the sea', 'From the sea to the land', 'Nowhere, hot air stands still'], 1, 'Sand gets hot faster than water. The hot air over the land rises, and cool air from the sea flows in to take its place. At night it is the other way round.'],
    start: { sun: 0.5, land: 27, sea: 27 },
    controls: [{ kind: 'slide', key: 'sun', label: 'Time of day', min: 0, max: 1, step: 0.05, ends: ['🌙 night', '☀️ noon'] }],
    step: (s, dt) => ({ land: s.land + (18 + s.sun * 24 - s.land) * dt * 0.9, sea: s.sea + (24 + s.sun * 5 - s.sea) * dt * 0.25 }),
    wire: (s) => contact(s.land - s.sea > 3),
    say: (s) => {
      const d = s.land - s.sea
      return d > 3 ? `Sand ${s.land.toFixed(0)} °C, water ${s.sea.toFixed(0)} °C. Hot air rises over the land, cool sea air flows in: sea breeze!` : d < -2 ? `Sand ${s.land.toFixed(0)} °C, water ${s.sea.toFixed(0)} °C. Now the sea is warmer: the wind blows out to the sea. Land breeze!` : `Sand ${s.land.toFixed(0)} °C, water ${s.sea.toFixed(0)} °C. Nearly the same: no wind.`
    },
    draw: (s, v) => {
      const d = Math.max(-1, Math.min(1, (s.land - s.sea) / 9))
      const loop = d > 0 ? [[300, 170], [110, 170], [110, 60], [300, 60], [300, 170]] : [[110, 170], [300, 170], [300, 60], [110, 60], [110, 170]]
      return (
        <>
          <Place is={s.sun > 0.35 ? 'day' : 'night'} floor={185} />
          <E e={s.sun > 0.35 ? '☀️' : '🌙'} x={200} y={150 - Math.sin(Math.min(1, Math.abs(s.sun - 0.35) * 1.8) * 1.5) * 120} size={34} />
          <path d="M 0 185 H 205 Q 215 215 230 240 H 0 Z" fill={`hsl(${45 - Math.max(0, s.land - 27)} 80% ${60 - Math.max(0, 27 - s.land) * 1.5}%)`} />
          <path d={`M 205 ${192 + Math.sin(s.t * 2) * 1.5} H 400 V 240 H 230 Q 212 215 205 192 Z`} fill="#0284c7" />
          {Math.abs(d) > 0.15 && v.running && <Flow path={loop} t={s.t} n={16} speed={Math.abs(d) * 0.16} color={d > 0 ? '#fca5a5' : '#93c5fd'} r={5} />}
          <Line path={[[160, 185], [160, 115]]} color="#78350f" w={4} />
          <polygon points={`160,118 ${160 - d * 45},${128 + (v.running ? Math.sin(s.t * 9) * 3 : 0)} 160,140`} fill="#f43f5e" />
          <E e="⛵" x={v.running ? 320 + d * -30 + Math.sin(s.t) * 5 : 320} y={183} size={36} />
          <E e="🌴" x={40} y={155} size={60} />
          <Tag x={90} y={222}>{`sand ${s.land.toFixed(0)} °C`}</Tag>
          <Tag x={320} y={222}>{`water ${s.sea.toFixed(0)} °C`}</Tag>
          {d > 0.3 && <T x={85} y={50} color="#b91c1c">hot air rises</T>}
          {d < -0.2 && <T x={320} y={45} color="#fca5a5">warm air rises</T>}
        </>
      )
    },
    model: 'Here a whole day passes in seconds.',
    tests: [
      ['Make a sea breeze', 'let the sun shine and watch both thermometers.', (_, v) => v.on],
      ['Make the wind turn around', 'let the night come and wait. Which one cools down faster?', (s, v) => !v.on && s.land < s.sea - 3],
    ],
    explore: ['Find the moment when there is no wind at all. What time of day could it be?', 'When should the fishermen leave, and when should they come home?', 'Hold a thin paper strip above a warm lamp (do not touch it). Why does it move?'],
    learn: [
      ['Convection: the warm part moves', 'In air and water the hot part gets lighter and rises. Cool air or water flows in below. This round trip is called convection. It makes the sea breeze, and it mixes the soup in your pot.', { sun: 1, land: 40, sea: 27 }],
      ['Land is fast, water is slow', 'The sun heats sand quickly, but water slowly. At night sand cools quickly, and water keeps its warmth. So cities at the sea have milder weather than cities far inland.', { sun: 0, land: 19, sea: 25 }],
    ],
    ask: ['At night the land is cooler than the sea. Where does the wind blow?', ['From land to sea', 'From sea to land', 'Straight down'], 0, 'Warm air rises over the sea, and cool land air flows out to it.'],
    play: [{ sun: 1, secs: 3 }, { sun: 0, secs: 5 }],
  }),

  // ---------- 8. Measurement of Time and Motion ----------
  lab(7, {
    id: 'b7-waterclock',
    title: 'Water clock alarm',
    part: ['Float switch', '🧴', 'A float in the lower bottle. When the water lifts it to the mark, it closes the loop.'],
    out: { kind: 'bell', what: 'time is up' },
    problem: 'No phone, no clock, no battery watch. A king’s guard must be changed on time. 1500 years ago people did it with water. Build a clock that rings after exactly 6 seconds.',
    guess: ['the upper bottle is full. The first half runs out. Does the last half run out just as fast?', ['Yes, water is water', 'No, it gets slower', 'No, it gets faster'], 1, 'Deep water presses harder on the hole. As the level sinks, it drips slower and slower. So the marks of a good water clock are not the same distance apart.'],
    start: { hole: 0.5, mark: 0.8, top: 1, low: 0, time: 0, rang: 0, again: 0, was: 0 },
    controls: [
      { kind: 'slide', key: 'hole', label: '⚫ Size of the hole', min: 0.1, max: 1, step: 0.05, ends: ['tiny', 'big'] },
      { kind: 'slide', key: 'mark', label: '📏 Height of the alarm mark', min: 0.2, max: 0.9, step: 0.05, ends: ['low', 'high'] },
      { kind: 'tap', key: 'again', label: '🔄 Fill it up and start the clock again' },
    ],
    step: (s, dt) => {
      if (s.again !== s.was) return { was: s.again, top: 1, low: 0, time: 0, rang: 0 }
      const f = Math.min(s.top, s.hole * 0.42 * Math.sqrt(s.top) * dt)
      const low = s.low + f
      return { top: s.top - f, low, time: s.rang ? s.time : s.time + dt, rang: s.rang || (low >= s.mark ? 1 : 0) }
    },
    wire: (s) => contact(s.low >= s.mark),
    say: (s, v) => (v.on ? `🔔 It rang after ${s.time.toFixed(1)} seconds. ${Math.abs(s.time - 6) <= 0.6 ? 'Perfect, the king is pleased!' : s.time < 6 ? 'Too early! Make the hole smaller or the mark higher.' : 'Too late! Make the hole bigger or the mark lower.'}` : `${s.time.toFixed(1)} seconds… the float is rising. The drops get slower. Can you hear it?`),
    draw: (s, v) => {
      const fy = 218 - s.low * 88
      const my = 218 - s.mark * 88
      return (
        <>
          <Place is="room" floor={222} />
          <Glass x={130} y={20} w={110} h={75} level={s.top * 0.95} />
          <Line path={[[130, 97], [178, 106]]} color="#94a3b8" />
          <Line path={[[240, 97], [192, 106]]} color="#94a3b8" />
          {v.running && s.top > 0.01 && [0, 1, 2].map((i) => <circle key={i} cx={185} cy={110 + (((s.t * 70 * (0.4 + Math.sqrt(s.top)) + i * 25) % 75) / 75) * (fy - 112)} r={2 + s.hole * 4} fill="#0ea5e9" />)}
          <Glass x={130} y={128} w={110} h={90} level={s.low * 0.98}>
            <rect x={150} y={fy - 6} width={22} height={12} rx={4} fill="#f97316" stroke="#1e293b" strokeWidth={2} />
            <Line path={[[161, fy - 6], [161, fy - 26]]} color="#b45309" w={3} />
          </Glass>
          <Line path={[[112, my - 26], [161, my - 26]]} color="#b45309" w={5} />
          <Line path={[[246, my], [262, my]]} color="#dc2626" w={3} />
          <T x={285} y={my + 4} color="#dc2626">alarm</T>
          <circle cx={335} cy={70} r={38} fill="#fff" stroke="#1e293b" strokeWidth={4} />
          <Line path={[[335, 70], [335 + Math.sin((s.time / 12) * 2 * Math.PI) * 28, 70 - Math.cos((s.time / 12) * 2 * Math.PI) * 28]]} color="#dc2626" w={3} />
          <T x={335} y={128} size={15}>{`${s.time.toFixed(1)} s`}</T>
          <E e={v.on ? '🔔' : '💂'} x={60} y={180} size={44} turn={v.on ? Math.sin(s.t * 20) * 15 : 0} />
        </>
      )
    },
    tests: [
      ['Let the clock ring for the first time', 'wait until the float reaches the mark.', (_, v) => v.on],
      ['Make it ring after 6 seconds', 'between 5.4 and 6.6 counts. Change the hole or the mark, then fill it again. Change only one thing at a time!', (s, v) => v.on && Math.abs(s.time - 6) <= 0.6],
    ],
    explore: ['Build it: a plastic bottle with a small hole in the lid, upside down over a glass. Mark the level every minute.', 'An hourglass uses sand. Does sand also get slower at the end? Watch one.', 'How many times does your heart beat until the bell rings?'],
    learn: [
      ['Anything that repeats can be a clock', 'The Sun’s shadow, dripping water, a burning candle, a swinging pendulum. A clock needs something that takes the same time again and again. A pendulum is better than water, because it does not slow down its beat.', { top: 0.4, low: 0.6, time: 4 }],
      ['Today: clocks made of atoms', 'In India, time was measured with the Ghatika, a bowl with a hole that sinks in water. Today atoms count the time. Your phone’s map works only because satellites carry such atomic clocks.', { top: 0.15, low: 0.85, time: 6 }],
    ],
    ask: ['Which is the best clock?', ['Something that repeats in equal times', 'Something that moves fast', 'Something that is big'], 0, 'Equal times, again and again: that is the heart of every clock.'],
    play: [{ hole: 1, secs: 6 }, { hole: 0.6, mark: 0.8, again: 1, secs: 7.5 }, { hole: 0.45, mark: 0.8, again: 2, secs: 8 }],
  }),

  // ---------- 9. Life Processes in Animals ----------
  lab(7, {
    id: 'b7-ventilator',
    title: 'Breathing machine',
    part: ['Oxygen guard', '❤️', 'A clip on the patient’s finger. It closes the loop while there is enough oxygen in the blood.'],
    out: { kind: 'lamp', color: 'green', what: 'enough oxygen' },
    problem: 'A patient cannot breathe alone. You have a bottle, two balloons and a rubber sheet: a model of the chest. Become the breathing machine!',
    guess: ['nobody blows into the balloons. Why do they fill with air?', ['The balloons suck', 'The sheet goes down, there is more room, and air flows in', 'The sheet pumps air through the tube'], 1, 'Lungs have no muscles. The diaphragm below them goes down and makes room in the chest. Air from outside rushes in to fill it. We do not pull air: we make room for it.'],
    start: { pull: 0, hole: 0, air: 0, oxy: 0.5, full: 0, count: 0 },
    controls: [
      { kind: 'hold', key: 'pull', label: '👇 Hold: pull the rubber sheet down (breathe in)', on: '👇 Breathing in… now let go' },
      { kind: 'toggle', key: 'hole', label: 'Make a hole in the bottle', on: 'There is a hole in the bottle' },
    ],
    step: (s, dt) => {
      const air = s.air + ((s.pull && !s.hole ? 1 : 0) - s.air) * Math.min(1, dt * 4)
      const full = air > 0.8 ? 1 : air < 0.25 ? 0 : s.full
      const breath = full === 1 && s.full === 0
      return { air, full, count: s.count + (breath ? 1 : 0), oxy: Math.max(0, Math.min(1, s.oxy - dt * 0.055 + (breath ? 0.22 : 0))) }
    },
    wire: (s) => contact(s.oxy > 0.6),
    say: (s, v) =>
      s.hole ? (s.pull ? 'Nothing! Air rushes in through the hole, not through the windpipe.' : 'A hole in the chest: this is dangerous. Try to breathe now.')
      : s.pull ? 'The sheet is down, the room is bigger, air flows in. The balloons fill!' : s.oxy < 0.35 ? '⚠️ The patient turns blue! Breathe, breathe!' : v.on ? `The patient is fine. Breath number ${s.count}. Keep a calm rhythm.` : 'The oxygen is low. Pull, let go, pull, let go…',
    draw: (s, v) => {
      const b = 14 + s.air * 20
      return (
        <>
          <Place is="lab" floor={240} />
          <path d="M 130 55 H 250 Q 262 55 262 75 V 195 H 118 V 75 Q 118 55 130 55 Z" fill="#e0f2fe" stroke="#475569" strokeWidth={4} />
          <Line path={[[190, 15], [190, 85]]} color="#f9a8d4" w={10} />
          <Line path={[[190, 85], [160, 108]]} color="#f9a8d4" w={8} />
          <Line path={[[190, 85], [220, 108]]} color="#f9a8d4" w={8} />
          <ellipse cx={157} cy={115 + b * 0.8} rx={b} ry={b * 1.3} fill="#fb7185" stroke="#9f1239" strokeWidth={2} />
          <ellipse cx={223} cy={115 + b * 0.8} rx={b} ry={b * 1.3} fill="#fb7185" stroke="#9f1239" strokeWidth={2} />
          <path d={`M 118 195 Q 190 ${195 + s.pull * 60} 262 195`} fill="none" stroke="#f59e0b" strokeWidth={8} />
          <T x={190} y={s.pull ? 236 : 214} size={11}>diaphragm (rubber sheet)</T>
          {s.pull === 1 && !s.hole && <Flow path={[[190, 0], [190, 85], [160, 115]]} t={s.t} n={6} speed={0.7} color="#38bdf8" r={4} />}
          {!s.pull && s.air > 0.15 && <Flow path={[[190, 85], [190, 0]]} t={s.t} n={4} speed={0.7} color="#94a3b8" r={4} />}
          {s.hole === 1 && <><circle cx={262} cy={140} r={9} fill="#1e293b" />{s.pull === 1 && <Flow path={[[330, 140], [240, 150]]} t={s.t} n={4} speed={0.8} color="#38bdf8" />}</>}
          <E e={s.oxy < 0.35 ? '🥶' : v.on ? '😊' : '😟'} x={50} y={70} size={46} />
          <Bar x={12} y={130} w={80} value={s.oxy} color={s.oxy > 0.6 ? '#22c55e' : '#ef4444'} label="oxygen in blood" />
          <T x={330} y={60}>breaths</T>
          <T x={330} y={92} size={30} color="#be123c">{s.count}</T>
        </>
      )
    },
    model: 'In a real chest the ribs move out as well, and a healthy person breathes about 15 to 18 times a minute while resting.',
    tests: [
      ['Give the patient enough oxygen', 'hold and let go, again and again, until the green lamp comes on.', (s, v) => v.on && s.count >= 2],
      ['Keep them well for 5 breaths', 'find a calm rhythm.', (s, v) => v.on && s.count >= 5],
      ['A hole in the chest: what now?', 'make the hole and pull the sheet down.', (s) => s.hole === 1 && s.pull === 1 && s.air < 0.2],
    ],
    explore: ['Put one hand on your belly and breathe in deeply. Which way does it move?', 'Run on the spot for a minute. Count your breaths before and after. Why more?', 'Build the model: bottle, straw, two balloons, and a cut balloon as the sheet.'],
    learn: [
      ['Breathing is making room', 'When you breathe in, the diaphragm goes down and the ribs go out. The chest gets bigger, air flows in. When you breathe out, it gets smaller and pushes the air out.', { pull: 1, air: 1, oxy: 0.8, count: 4 }],
      ['Today: machines that breathe', 'In tiny sacs of the lungs oxygen goes into the blood, and carbon dioxide comes out. In hospitals, ventilators do the breathing for very ill people, and a clip on the finger measures the oxygen.', { air: 0.3, oxy: 0.9, count: 9 }],
    ],
    ask: ['What happens to the diaphragm when you breathe in?', ['It moves down', 'It moves up', 'It fills with air'], 0, 'It moves down and makes room for the lungs.'],
    play: [{ pull: 1, secs: 0.8 }, { pull: 0, secs: 0.8 }, { pull: 1, secs: 0.8 }, { pull: 0, secs: 0.8 }, { pull: 1, secs: 0.8 }, { pull: 0, secs: 0.8 }, { pull: 1, secs: 0.8 }, { pull: 0, secs: 0.8 }, { pull: 1, secs: 0.8 }, { pull: 0, secs: 0.8 }, { pull: 1, secs: 0.8 }, { pull: 0, secs: 0.8 }, { hole: 1, pull: 1, secs: 1 }],
  }),

  // ---------- 10. Life Processes in Plants ----------
  lab(7, {
    id: 'b7-leaf',
    title: 'The leaf factory',
    part: ['Starch tester', '🍃', 'An iodine drop on the leaf and an eye that looks at it. It closes the loop when the drop turns blue-black: starch!'],
    out: { kind: 'lamp', color: 'blue', what: 'starch made' },
    problem: 'A tiny seed becomes a tree that weighs ten tonnes. Where does all that stuff come from? Run the factory inside a green leaf and find out.',
    guess: ['what is most of a tree built from?', ['From the soil', 'From air and water', 'From sunlight alone'], 1, 'The leaf takes carbon dioxide from the air and water from the roots, and joins them to sugar with the power of sunlight. A tree is mostly made of air and water! The soil gives only a little.'],
    start: { light: 0, water: 0, air: 0, white: 0, starch: 0, o2: 0 },
    controls: [
      { kind: 'toggle', key: 'light', label: '☀️ Sunlight', on: '☀️ Sunlight ✓' },
      { kind: 'toggle', key: 'water', label: '💧 Water from the roots', on: '💧 Water ✓' },
      { kind: 'toggle', key: 'air', label: '💨 Air with carbon dioxide', on: '💨 Air with carbon dioxide ✓' },
      { kind: 'pick', key: 'white', label: 'Which part of the leaf do you test?', options: ['🟢 Green part', '⚪ White part'] },
    ],
    step: (s, dt) => {
      const go = s.light && s.water && s.air && !s.white
      return { starch: Math.max(0, Math.min(1, s.starch + (go ? 0.4 : s.white ? -2 : -0.22) * dt)), o2: go ? s.o2 + dt : s.o2 }
    },
    wire: (s) => contact(s.starch > 0.6),
    say: (s, v) =>
      v.on ? 'Blue-black: the leaf has made starch, its food. And oxygen comes out for us to breathe!'
      : s.white ? 'No green, no chlorophyll. This part cannot catch the light. It lives from the green part.'
      : s.light && s.water && s.air ? 'All is there: the factory starts to work…' : `The factory stands still. Missing: ${[!s.light && 'light', !s.water && 'water', !s.air && 'carbon dioxide'].filter(Boolean).join(' and ')}.`,
    draw: (s, v) => {
      const go = v.running && s.light && s.water && s.air && !s.white
      return (
        <>
          <Place is={s.light ? 'day' : 'night'} floor={215} />
          {s.light === 1 && <><E e="☀️" x={45} y={38} size={48} />{[0, 1, 2].map((i) => <Line key={i} path={[[72, 48 + i * 6], [140 + i * 10, 80 + i * 18]]} color="#facc15" w={4} dash="8 7" />)}</>}
          <path d="M 100 140 Q 160 40 290 100 Q 320 115 330 125 Q 240 220 100 140 Z" fill={s.white ? '#f8fafc' : '#22c55e'} stroke="#166534" strokeWidth={4} />
          <path d="M 100 140 Q 200 110 330 125" fill="none" stroke="#166534" strokeWidth={4} />
          <Line path={[[100, 140], [70, 160], [62, 215]]} color="#166534" w={7} />
          {s.water === 1 && <Flow path={[[62, 238], [70, 160], [100, 140], [200, 122]]} t={v.running ? s.t : 0} n={6} speed={0.25} color="#38bdf8" r={5} />}
          {s.air === 1 && <Flow path={[[390, 200], [300, 175], [220, 140]]} t={v.running ? s.t : 0} n={4} speed={0.25} color="#64748b" r={6} sign="C" />}
          {go && <Flow path={[[220, 100], [280, 50], [370, 20]]} t={s.t} n={5} speed={0.3} color="#f87171" r={6} sign="O" />}
          {!s.white && <E e="⚙️" x={205} y={122} size={34} turn={go ? s.t * 120 : 0} />}
          <circle cx={265} cy={118} r={17} fill={s.starch > 0.6 ? '#1e1b4b' : `hsl(30 85% ${55 - s.starch * 30}%)`} stroke="#1e293b" strokeWidth={2} />
          <Tag x={268} y={152}>iodine drop</Tag>
          <Bar x={280} y={222} w={100} value={s.starch} color="#312e81" label="starch" />
          {s.air === 1 && <Tag x={368} y={172}>CO₂</Tag>}
          {go && <Tag x={300} y={22}>oxygen</Tag>}
        </>
      )
    },
    tests: [
      ['Start the factory: make starch', 'find out what the leaf needs. One thing is not enough!', (_, v) => v.on],
      ['Switch off the sun: the store runs empty', 'take only the light away and wait.', (s, v) => !v.on && s.light === 0 && s.water === 1 && s.air === 1 && s.starch < 0.2],
      ['Test the white part in full sunlight', 'give it everything. Does it make starch?', (s) => s.white === 1 && s.light + s.water + s.air === 3 && s.starch < 0.05],
    ],
    explore: ['Take away only the water, then only the air. Is any of the three less important?', 'Why should you not sleep under a thick tree to get oxygen at night?', 'Cover part of a real leaf with black paper for three days. What do you see?'],
    learn: [
      ['Photosynthesis', 'Green leaves join carbon dioxide and water with the energy of sunlight. They make sugar, store it as starch, and give off oxygen. The green stuff that catches the light is called chlorophyll.', { light: 1, water: 1, air: 1, starch: 0.9 }],
      ['Today: learning from leaves', 'Every bite you eat started in a leaf. Scientists try to build artificial leaves that make fuel from sunlight, water and air. Nature is still better at it.', { light: 1, water: 1, air: 1, starch: 0.5 }],
    ],
    ask: ['Which gas do leaves take in to make food?', ['Oxygen', 'Carbon dioxide', 'Nitrogen'], 1, 'Carbon dioxide goes in, oxygen comes out.'],
    play: [{ light: 1 }, { water: 1, air: 1, secs: 2.5 }, { light: 0, secs: 5 }, { light: 1, white: 1, secs: 1.5 }],
  }),

  // ---------- 11. Light: Shadows and Reflections ----------
  lab(7, {
    id: 'b7-laser',
    title: 'Laser maze',
    part: ['Light lock', '🔐', 'The lock of a safe. It opens the moment the laser beam hits its eye.'],
    out: { kind: 'lamp', color: 'green', what: 'the safe is open' },
    problem: 'The safe opens only with light. But the laser is far away, around two corners, and light does not bend. All you have is two mirrors.',
    guess: ['you turn the mirror by 10 degrees. By how much does the beam turn?', ['10 degrees', '20 degrees', 'Not at all'], 1, 'Light leaves a mirror at the same angle at which it came. If the mirror turns 10 degrees, both angles change, so the beam turns by 20. That is why a tiny turn moves the spot so far.'],
    start: { m1: 20, m2: 20, safe: 0 },
    controls: [
      { kind: 'slide', key: 'm1', label: '1️⃣ Turn mirror 1', min: 0, max: 90, step: 1, ends: ['0°', '90°'] },
      { kind: 'slide', key: 'm2', label: '2️⃣ Turn mirror 2', min: 0, max: 90, step: 1, ends: ['0°', '90°'] },
      { kind: 'pick', key: 'safe', label: 'Which safe?', options: ['Safe A (top)', 'Safe B (lower)'] },
    ],
    wire: (s) => contact(beam(s).hitSafe),
    say: (s, v) => {
      const b = beam(s)
      return v.on ? 'CLICK! The beam found its way around two corners. The safe is open. 💎' : b.hit2 ? 'Mirror 1 is right! Now turn mirror 2 until the beam meets the safe.' : 'The beam misses mirror 2. Turn mirror 1 slowly, degree by degree.'
    },
    draw: (s, v) => {
      const b = beam(s)
      const p1 = [130, 190]
      const p2 = [130, 60]
      const far = (p: number[], d: number[]) => [p[0] + d[0] * 420, p[1] + d[1] * 420]
      const end2 = b.hitSafe ? [350, SAFES[s.safe]] : far(p2, b.d2)
      const path = b.hit2 ? [[20, 190], p1, p2, end2] : [[20, 190], p1, far(p1, b.d1)]
      const mirror = (p: number[], a: number) => (
        <g transform={`rotate(${-a} ${p[0]} ${p[1]})`}>
          <rect x={p[0] - 28} y={p[1] - 1} width={56} height={5} fill="#bae6fd" stroke="#e2e8f0" strokeWidth={1.5} />
          <line x1={p[0]} y1={p[1]} x2={p[0]} y2={p[1] - 32} stroke="#94a3b8" strokeWidth={1.2} strokeDasharray="3 3" />
          <line x1={p[0]} y1={p[1]} x2={p[0]} y2={p[1] + 32} stroke="#94a3b8" strokeWidth={1.2} strokeDasharray="3 3" />
        </g>
      )
      return (
        <>
          <Place is="dark" floor={240} />
          {[[185, 95, 24, 125], [40, 85, 60, 40]].map(([x, y, w, h]) => <rect key={x} x={x} y={y} width={w} height={h} fill="#475569" stroke="#0f172a" strokeWidth={2} />)}
          {v.running && <><Line path={path} color="#ef4444" w={7} /><Line path={path} color="#fecaca" w={2.5} /><Flow path={path} t={s.t} n={7} speed={0.7} color="#fff" r={2} /></>}
          <rect x={4} y={178} width={28} height={24} rx={4} fill="#e2e8f0" stroke="#1e293b" strokeWidth={2} />
          {mirror(p1, s.m1)}
          {mirror(p2, s.m2)}
          <T x={160} y={216} color="#e2e8f0">{`mirror 1: ${s.m1}°`}</T>
          <T x={130} y={22} color="#e2e8f0">{`mirror 2: ${s.m2}°`}</T>
          {SAFES.map((y, i) => (
            <g key={y} opacity={s.safe === i ? 1 : 0.35}>
              <rect x={350} y={y - 22} width={42} height={44} rx={5} fill={v.on && s.safe === i ? '#22c55e' : '#64748b'} stroke="#e2e8f0" strokeWidth={2} />
              <T x={371} y={y + 6} size={18} color="#fff">{v.on && s.safe === i ? '💎' : 'AB'[i]}</T>
            </g>
          ))}
        </>
      )
    },
    tests: [
      ['Send the beam up to mirror 2', 'turn mirror 1 slowly. The beam must go straight up.', (s) => beam(s).hit2],
      ['Open safe A', 'now turn mirror 2.', (s, v) => v.on && s.safe === 0],
      ['Open safe B', 'this one sits lower. Only mirror 2 must change. By how many degrees?', (s, v) => v.on && s.safe === 1],
    ],
    explore: ['Change mirror 2 by just 5 degrees. How far does the spot jump?', 'A periscope has two mirrors at 45 degrees. Who needs one?', 'Stand so that you see a friend in a mirror. Can the friend see you too? Always?'],
    learn: [
      ['Light goes straight, until a mirror', 'Light travels in straight lines. That is why there are shadows. A mirror sends it back at the same angle at which it came.', { m1: 45, m2: 45 }],
      ['Today: mirrors that steer light', 'A laser printer draws a page with a tiny spinning mirror. Submarines look above the water with mirrors. And never look into a laser: it can burn your eye in a blink.', { m1: 45, m2: 36, safe: 1 }],
    ],
    ask: ['A beam hits a mirror at 30 degrees to the dashed line. How does it leave?', ['At 30 degrees', 'At 60 degrees', 'Straight back'], 0, 'The angle in and the angle out are always the same.'],
    play: [{ m1: 45 }, { m2: 45 }, { m2: 36, safe: 1 }],
  }),

  // ---------- 12. Earth, Moon, and the Sun ----------
  lab(7, {
    id: 'b7-eclipse',
    title: 'Night at noon',
    part: ['Street lamp eye', '🌆', 'A light sensor on a street lamp. It closes the loop when the sky gets really dark.'],
    out: { kind: 'lamp', color: 'yellow', what: 'the street lamp' },
    problem: 'It is noon, and suddenly it gets dark. Birds fly to their nests, street lamps switch on, stars appear! Two minutes later it is day again. What has happened?',
    guess: ['the Sun is 400 times as wide as the Moon. Can the Moon cover it completely?', ['Never, it is far too small', 'Yes, because it is much closer', 'Only a little corner'], 1, 'The Moon is 400 times smaller, but also about 400 times closer. So both look the same size in our sky. Your thumb can cover a whole house in the same way!'],
    start: { moon: -1, city: 0, far: 0 },
    controls: [
      { kind: 'slide', key: 'moon', label: '🌑 Move the Moon', min: -1, max: 1, step: 0.02, ends: ['left', 'right'] },
      { kind: 'pick', key: 'city', label: 'Where do you stand?', options: ['City A (in the middle)', 'City B (a bit north)'] },
      { kind: 'toggle', key: 'far', label: 'Put the Moon a little farther away', on: 'The Moon is farther away: it looks smaller' },
    ],
    wire: (s) => contact(Math.abs(s.moon) < 0.05 && !s.city && !s.far),
    say: (s, v) => {
      const near = Math.abs(s.moon) < 0.05
      return v.on ? 'Total eclipse! Only the glowing crown of the Sun is left. The street lamps think it is night.' : near && s.far && !s.city ? 'A ring of fire! The Moon looks too small to cover everything. It does not get really dark.' : near && s.city ? 'In city B the Moon covers only a part. It is dim, but not dark.' : Math.abs(s.moon) < 0.6 ? 'The Moon takes a bite out of the Sun…' : 'A normal sunny day at noon.'
    },
    draw: (s, v) => {
      const cover = Math.max(0, 1 - Math.abs(s.moon) / 0.55) * (s.city ? 0.6 : 1)
      const r = s.far ? 33 : 40
      const mx = 110 + s.moon * 130
      const my = 85 + (s.city ? 26 : 0)
      return (
        <>
          <rect width={400} height={240} fill={`rgb(${125 - cover * 115},${190 - cover * 170},${250 - cover * 195})`} />
          {v.on && [[30, 30], [200, 25], [180, 150], [25, 140]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={1.8} fill="#fff" />)}
          <circle cx={110} cy={85} r={58 + Math.sin(s.t * 3) * 2} fill="#fef9c3" opacity={v.on ? 0.5 : 0.35} />
          <circle cx={110} cy={85} r={38} fill="#facc15" />
          <circle cx={mx} cy={my} r={r} fill={`rgb(${110 - cover * 95},${170 - cover * 150},${225 - cover * 180})`} stroke={Math.abs(s.moon) < 0.62 ? '#475569' : 'none'} strokeWidth={0.8} />
          <rect y={205} width={230} height={35} fill="#1e293b" />
          <E e="🏘️" x={60} y={190} size={44} />
          <Line path={[[180, 208], [180, 150], [196, 150]]} color="#0f172a" w={4} />
          <Lamp x={198} y={156} on={v.on} r={7} />
          <T x={110} y={228} color="#e2e8f0">{`your view in city ${s.city ? 'B' : 'A'}`}</T>
          {/* seen from space */}
          <rect x={232} y={0} width={168} height={240} fill="#020617" />
          <T x={316} y={22} color="#e2e8f0">seen from space</T>
          <circle cx={316} cy={50} r={20} fill="#facc15" />
          <circle cx={316 + s.moon * 45} cy={s.far ? 122 : 132} r={6} fill="#cbd5e1" />
          {Math.abs(s.moon) < 0.4 && <polygon points={`${310 + s.moon * 45},${s.far ? 122 : 132} ${322 + s.moon * 45},${s.far ? 122 : 132} ${318 + s.moon * 60},${s.far ? 176 : 186} ${314 + s.moon * 60},${s.far ? 176 : 186}`} fill="#64748b" opacity={0.8} />}
          <circle cx={316} cy={208} r={24} fill="#2563eb" stroke="#93c5fd" strokeWidth={2} />
          <circle cx={316} cy={186} r={3.5} fill={s.city ? '#94a3b8' : '#f87171'} />
          <circle cx={300} cy={191} r={3.5} fill={s.city ? '#f87171' : '#94a3b8'} />
          <T x={372} y={55} size={11} color="#fde68a">Sun</T>
          <T x={372} y={136} size={11} color="#cbd5e1">Moon</T>
          <T x={370} y={212} size={11} color="#93c5fd">Earth</T>
        </>
      )
    },
    model: 'Sizes and distances are not true here: the real Sun is far bigger and farther away. And never look at the real Sun, not even during an eclipse, without special eclipse glasses.',
    tests: [
      ['Make night at noon: the street lamp comes on', 'move the Moon slowly in front of the Sun.', (_, v) => v.on],
      ['Same moment, but in city B', 'travel a bit north. Is it dark there as well?', (s, v) => !v.on && s.city === 1 && Math.abs(s.moon) < 0.05],
      ['Make a ring of fire', 'go back to city A and put the Moon a little farther away.', (s, v) => !v.on && s.city === 0 && s.far === 1 && Math.abs(s.moon) < 0.05],
    ],
    explore: ['Close one eye and cover a tree with your thumb. Now bring the thumb closer. What changes?', 'What happens when the Earth stands between the Sun and the Moon?', 'Why is there not an eclipse every month? Hint: the Moon’s path is a little tilted.'],
    learn: [
      ['In the shadow of the Moon', 'In a solar eclipse the Moon stands exactly between the Sun and the Earth. Its small shadow falls on a narrow strip. Only people there see total darkness.', { moon: 0 }],
      ['Today: we know it years ahead', 'Old Indian astronomers could already calculate eclipses. Today we know them to the second, and India’s space probe Aditya-L1 watches the Sun’s crown all the time.', { moon: 0.14 }],
    ],
    ask: ['What stands in the middle during a solar eclipse?', ['The Earth', 'The Moon', 'The Sun'], 1, 'Sun, Moon, Earth: the Moon’s shadow falls on us.'],
    play: [{ moon: 0 }, { city: 1 }, { city: 0, far: 1 }],
  }),
]
