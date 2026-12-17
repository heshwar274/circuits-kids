import type { BookMission } from '../book/kit'
import { Arrow, Bar, Crowd, E, Flow, Glass, Lamp, Line, Magnet, Place, T, Tag } from './draw'
import { lab } from './kit'
import { CLOSED, OPEN, contact } from './types'

// ---------- 🔬 Class 6: experiments for "Curiosity" ----------
const PEN = ['👆 Finger', '🖊️ Plastic pen', '✏️ Wooden stick', '🧽 Dry sponge', '🔑 Metal key']
const BOXES = ['Metal tray', 'Metal box', 'Wool blanket', 'Thermocol box']
const MELT = [0.3, 0.2, 0.045, 0.03] // how fast the ice goes, per hour
const DIPPER = [[60, 60], [105, 72], [145, 84], [185, 100], [196, 140], [250, 148], [262, 104]]
const VISITORS = ['Nobody', '🐇 Rabbit (2 kg)', '🦌 Deer (45 kg)', '🐆 Leopard (60 kg)']
const KILOS = [0, 2, 45, 60]

export const LABS_6: BookMission[] = [
  // ---------- 1. The Wonderful World of Science ----------
  lab(6, {
    id: 'b6-deadtorch',
    title: 'Dead torch detective',
    part: ['Torch inside', '🔦', 'The switch, the spring and the lamp holder of an old torch. One of them is broken.'],
    out: { kind: 'lamp', color: 'white', what: 'the torch light' },
    problem: 'The power is cut, and the torch is dead! The battery is new. Something inside the torch is broken, but you cannot see it. How do you find it without changing everything?',
    guess: ['what is the fastest way to find the fault?', ['Change all the parts at once', 'Test one part at a time', 'Shake it and hope'], 1, 'If you test one part at a time, each test gives a clear answer. Change everything, and you never learn what was wrong.'],
    start: { sw: 0, bridge: 0, fix: 0, torch: 0, last: 0 },
    controls: [
      { kind: 'pick', key: 'torch', label: 'Which torch?', options: ['Torch 1', 'Torch 2'] },
      { kind: 'toggle', key: 'sw', label: 'Torch switch: OFF', on: 'Torch switch: ON' },
      { kind: 'pick', key: 'bridge', label: '🔌 Jump over one part with a test wire', options: ['No test wire', 'Over the switch', 'Over the spring', 'Over the holder'] },
      { kind: 'pick', key: 'fix', label: '🔧 Repair one part', options: ['Nothing', 'Switch', 'Spring', 'Holder'] },
    ],
    step: (s) => (s.torch !== s.last ? { bridge: 0, fix: 0, last: s.torch } : {}),
    wire: (s) => {
      const fault = s.torch ? 1 : 2
      const ok = (part: number) => s.bridge === part || ((fault !== part || s.fix === part) && (part !== 1 || s.sw === 1))
      return contact(ok(1) && ok(2) && ok(3))
    },
    say: (s, v) =>
      v.on ? (s.bridge ? 'Light! The current took the test wire instead. So the part under the wire is the broken one.' : 'It works again, without a test wire. Case solved!')
      : s.bridge ? 'Still dark. So this is not the fault, or not the only one. Try the test wire somewhere else.' : s.sw ? 'The switch is ON and it is still dark. Where does the current get stuck?' : 'First switch the torch on.',
    draw: (s, v) => {
      const xs = [95, 200, 305]
      const names = ['switch', 'spring', 'holder']
      return (
        <>
          <Place is="dark" floor={240} />
          <rect x={40} y={85} width={320} height={80} rx={18} fill="#334155" stroke="#94a3b8" strokeWidth={4} />
          <Line path={[[45, 125], [355, 125]]} color="#b45309" w={6} />
          {v.on && <polygon points="360,90 400,50 400,200 360,160" fill="#fef08a" opacity={0.8} />}
          {xs.map((x, i) => (
            <g key={x}>
              <rect x={x - 32} y={100} width={64} height={50} rx={8} fill={s.fix === i + 1 ? '#86efac' : '#e2e8f0'} stroke="#0f172a" strokeWidth={2} />
              <E e={['🔘', '➰', '💡'][i]} x={x} y={118} size={20} />
              <T x={x} y={144} size={11}>{names[i]}</T>
              {s.bridge === i + 1 && <path d={`M ${x - 42} 120 Q ${x} 30 ${x + 42} 120`} fill="none" stroke="#22c55e" strokeWidth={6} strokeLinecap="round" />}
            </g>
          ))}
          {v.on && <Flow path={s.bridge ? [[45, 125], [xs[s.bridge - 1] - 42, 120], [xs[s.bridge - 1], 75], [xs[s.bridge - 1] + 42, 120], [355, 125]] : [[45, 125], [355, 125]]} t={s.t} n={10} />}
          {!v.on && s.sw === 1 && v.running && <T x={200} y={195} size={14} color="#fca5a5">The current is stuck somewhere…</T>}
          <T x={200} y={30} size={14} color="#e2e8f0">{`Torch ${s.torch + 1}, cut open`}</T>
        </>
      )
    },
    tests: [
      ['Find the broken part of torch 1 with the test wire', 'switch the torch ON, then put the test wire over one part after the other until there is light.', (s, v) => v.on && s.torch === 0 && s.bridge === 2],
      ['Repair it: light without the test wire', 'repair only the part you found, then take the test wire away.', (s, v) => v.on && s.torch === 0 && s.bridge === 0],
      ['Solve torch 2 on your own', 'choose torch 2. Its fault is a different one!', (s, v) => v.on && s.torch === 1 && s.bridge === 0],
    ],
    explore: ['In torch 2 the switch is broken. Why does the test wire give light even with the switch OFF?', 'Take a real torch that does not work and test one thing at a time: cells, direction of the cells, rust on the spring.', 'Think like a detective: your tap gives no water. Which three things would you test, one by one?'],
    learn: [
      ['Guess, test, learn', 'Your book asks: why did the pen stop writing? You guess, then you test that one guess. If it is wrong, you guess again. That is how science works, and how you found the fault.', { sw: 1, bridge: 2 }],
      ['Today: finding faults is a job', 'People who repair phones, trains and space rockets work like this every day. They jump over one part or swap one part, and look if the rest comes back to life.', { sw: 1, fix: 2 }],
    ],
    ask: ['You repair three parts at once and the torch works. What do you not know?', ['Which part was broken', 'If the torch works', 'If you have a battery'], 0, 'Change one thing at a time, and you always know what made the difference.'],
    play: [{ sw: 1 }, { bridge: 1 }, { bridge: 2 }, { bridge: 0, fix: 2 }, { torch: 1 }, { fix: 1 }],
  }),

  // ---------- 2. Diversity in the Living World ----------
  lab(6, {
    id: 'b6-trap',
    title: 'Camera trap',
    part: ['Step plate', '🐾', 'A hidden plate in the forest. When something heavy enough steps on it, two metal strips touch.'],
    out: { kind: 'lamp', color: 'white', what: 'the flash' },
    problem: 'A leopard was heard near the village, but nobody has seen it. Build a camera that takes the picture by itself, and only for big animals.',
    guess: ['your plate is set to 20 kg. Who takes their own picture?', ['Everyone who walks by', 'Only the deer and the leopard', 'Only the rabbit, because it jumps'], 1, 'The spring holds the plate up until the animal is heavy enough. So the plate sorts animals by weight: small ones walk over it, big ones press it down.'],
    start: { who: 0, spring: 1, shots: 0 },
    controls: [
      { kind: 'slide', key: 'spring', label: '🌀 How strong is the spring?', min: 1, max: 80, step: 1, ends: ['weak', 'strong'] },
      { kind: 'pick', key: 'who', label: 'Who comes along the path?', options: VISITORS },
    ],
    wire: (s) => contact(KILOS[s.who] >= s.spring),
    say: (s, v) => (v.on ? `📸 Flash! ${KILOS[s.who]} kg press the plate down. Its picture is in the album.` : s.who ? `${KILOS[s.who]} kg are not enough: the spring needs ${s.spring} kg. Nobody gets disturbed, no picture.` : `The forest is quiet. The plate needs ${s.spring} kg to go down.`),
    draw: (s, v) => {
      const down = KILOS[s.who] >= s.spring
      return (
        <>
          <Place is="night" floor={185} />
          <E e="🌲" x={40} y={140} size={80} />
          <E e="🌳" x={355} y={135} size={90} />
          {v.on && <rect width={400} height={240} fill="#fff" opacity={0.35 + 0.25 * Math.max(0, Math.sin(s.t * 6))} />}
          <rect x={140} y={down ? 190 : 182} width={120} height={8} rx={3} fill="#a16207" stroke="#1e293b" strokeWidth={2} />
          <Line path={[[160, 200], [168, 206], [160, 212], [168, 218]]} color="#cbd5e1" w={3} />
          <Line path={[[232, 200], [240, 206], [232, 212], [240, 218]]} color="#cbd5e1" w={3} />
          {s.who > 0 && <E e={['', '🐇', '🦌', '🐆'][s.who]} x={200} y={(down ? 190 : 182) - [0, 18, 36, 34][s.who]} size={[0, 34, 74, 70][s.who]} />}
          <E e="📷" x={310} y={160} size={30} />
          {v.on && (
            <g transform="translate(70 50) rotate(-6)">
              <rect x={-42} y={-34} width={84} height={74} fill="#fff" stroke="#1e293b" strokeWidth={2} />
              <rect x={-36} y={-28} width={72} height={50} fill="#1e3a5f" />
              <E e={['', '🐇', '🦌', '🐆'][s.who]} x={0} y={-3} size={36} />
              <T x={0} y={35} size={10}>your photo</T>
            </g>
          )}
          <Bar x={230} y={30} w={140} value={s.spring / 80} color="#f59e0b" label={`spring: ${s.spring} kg`} />
        </>
      )
    },
    tests: [
      ['Catch a big animal on camera', 'send a deer or the leopard over the plate. The flash must come on.', (s, v) => v.on && s.who >= 2],
      ['The rabbit passes without a flash', 'make the spring stronger, so the rabbit can walk over it and the big animals still take their picture.', (s, v) => !v.on && s.who === 1 && s.spring <= 45],
      ['Only the leopard: no rabbit, no deer', 'set the spring between the deer and the leopard.', (s, v) => v.on && s.who === 3 && s.spring > 45],
    ],
    explore: ['Can one plate tell a deer from a person of 45 kg? What else could you use?', 'Sort the animals you know in another way: with wings or without, with fur or without.', 'Look for an animal trail near you (ants count too). What do they do when they meet?'],
    learn: [
      ['Animals differ, so we can group them', 'Every animal has features: size, weight, legs, fur, what it eats. Your plate used just one of them, the weight, to make two groups. Scientists use many features together.', { who: 3, spring: 55 }],
      ['Today: cameras count the wild', 'Forest rangers use camera traps to count tigers and leopards without scaring them. Most of them feel the warmth of the animal instead of its weight.', { who: 2, spring: 20 }],
    ],
    ask: ['Why is a camera trap better than a person with a camera?', ['The animals are not scared away', 'It chooses nicer animals', 'It does not need a battery'], 0, 'Wild animals hide from people. A quiet camera can wait for weeks.'],
    play: [{ who: 3 }, { who: 1, spring: 20 }, { who: 3, spring: 55 }],
  }),

  // ---------- 3. Mindful Eating ----------
  lab(6, {
    id: 'b6-cricketer',
    title: 'Power a cricketer',
    part: ['The player', '🏏', 'A cricketer. The better the body is fed, the more power gets through.'],
    out: { kind: 'lamp', color: 'green', what: 'power left' },
    problem: 'The final is in four weeks. One player eats only rice and says: “Rice gives energy, that is enough!” You are the team’s food coach. Is the player right?',
    guess: ['four weeks of only rice. What happens to the player?', ['Nothing, rice is enough', 'They get weak, although they are not hungry', 'They get stronger every week'], 1, 'Rice fills the stomach and gives energy. But without proteins the muscles cannot grow, and without vitamins and minerals the body gets ill. A full stomach is not the same as a fed body.'],
    start: { carb: 1, prot: 0, fat: 0, vit: 0, fib: 0, power: 0.8, weeks: 0 },
    controls: [
      { kind: 'toggle', key: 'carb', label: '🍚 Rice and roti (carbohydrates)', on: '🍚 Rice and roti ✓ energy' },
      { kind: 'toggle', key: 'prot', label: '🥚 Dal, egg, paneer (proteins)', on: '🥚 Dal, egg, paneer ✓ muscles' },
      { kind: 'toggle', key: 'fat', label: '🥜 Nuts and oil (fats)', on: '🥜 Nuts and oil ✓ stored energy' },
      { kind: 'toggle', key: 'vit', label: '🍊 Fruits, vegetables, iodised salt (vitamins, minerals)', on: '🍊 Fruits, vegetables ✓ protection' },
      { kind: 'toggle', key: 'fib', label: '🥗 Salad and water (fibre, water)', on: '🥗 Salad and water ✓ digestion' },
    ],
    step: (s, dt) => {
      const n = s.carb + s.prot + s.fat + s.vit + s.fib
      return { power: s.power + (n / 5 - s.power) * dt * 0.6, weeks: s.weeks + dt * 0.7 }
    },
    wire: (s) => ({ ohms: s.power < 0.1 ? OPEN : CLOSED + (1 - s.power) ** 2 * 5000 }),
    say: (s) =>
      s.power > 0.93 ? 'Full power! Every group does its own job. SIX! 🏏'
      : !s.carb ? 'No energy food: the player is tired after one run.' : !s.prot ? 'Energy is there, but no building material for the muscles. The arms get weak.' : !s.vit ? 'Strong, but the gums bleed and colds keep coming: vitamins and minerals are missing.' : !s.fib ? 'The stomach hurts: fibre and water are missing.' : !s.fat ? 'Good, but there is no stored energy for a long match.' : 'All groups are on the plate. The body needs some time…',
    draw: (s, v) => {
      const run = v.running ? Math.sin(s.t * 8 * s.power) * 5 : 0
      return (
        <>
          <Place is="day" floor={185} />
          <ellipse cx={85} cy={195} rx={66} ry={22} fill="#fff" stroke="#94a3b8" strokeWidth={3} />
          {[s.carb && '🍚', s.prot && '🥚', s.fat && '🥜', s.vit && '🍊', s.fib && '🥗'].map((e, i) => e && <E key={i} e={e} x={45 + i * 20} y={190 + (i % 2) * 8} size={24} />)}
          <g transform={`translate(255 ${135 + Math.abs(run)})`} opacity={0.5 + s.power / 2}>
            <circle cx={0} cy={-52} r={15} fill="#c68642" stroke="#1e293b" strokeWidth={2} />
            <path d="M -16 -56 A 16 16 0 0 1 16 -56 L 24 -54 L -16 -54 Z" fill="#1d4ed8" />
            <rect x={-8 - 10 * s.power} y={-36} width={16 + 20 * s.power} height={44} rx={8} fill="#2563eb" stroke="#1e293b" strokeWidth={2} />
            <Line path={[[-6, 8], [-12 - run, 45]]} color="#e2e8f0" w={9} />
            <Line path={[[6, 8], [12 + run, 45]]} color="#e2e8f0" w={9} />
            <Line path={[[12, -28], [34, -14]]} color="#c68642" w={4 + 6 * s.power} />
            <Line path={[[34, -14], [52, -54]]} color="#d6a35c" w={9} />
          </g>
          {s.power > 0.93 && v.running && <E e="🔴" x={320 + ((s.t * 90) % 90)} y={90 - ((s.t * 90) % 90) * 0.8} size={14} />}
          {!s.vit && s.power < 0.7 && <E e="🤒" x={215} y={70} size={24} />}
          <Bar x={20} y={30} w={130} value={s.power} color={s.power > 0.6 ? '#22c55e' : '#ef4444'} label="body power" />
          <Tag x={330} y={26}>{`week ${Math.min(99, Math.floor(s.weeks))}`}</Tag>
        </>
      )
    },
    model: 'A real body changes over weeks and months, not seconds, and everybody needs different amounts.',
    tests: [
      ['Only rice: watch the player get weak', 'leave only the rice on the plate and let a few weeks pass.', (s) => s.carb === 1 && s.prot + s.fat + s.vit + s.fib === 0 && s.power < 0.35],
      ['Find the plate that gives full power', 'add the other food groups. Which one is missing each time?', (s, v) => v.on && s.power > 0.93],
    ],
    explore: ['Take away only the fruits and vegetables. Sailors long ago ate like that for months, and got scurvy: bleeding gums.', 'Write down what you ate yesterday. Which group was missing?', 'Design a lunch box with all five groups from food that grows near you.'],
    learn: [
      ['Every food group has its own job', 'Carbohydrates and fats give energy. Proteins build muscles. Vitamins and minerals protect us from diseases. Fibre and water keep everything moving. No group can do the job of another.', { prot: 1, fat: 1, vit: 1, fib: 1, power: 1 }],
      ['Today: food coaches', 'Every big sports team has a food expert. Millets like ragi and bajra are popular again: they bring energy, minerals and fibre in one grain, and they grow with little water.', { prot: 1, power: 0.6, weeks: 3 }],
    ],
    ask: ['Which foods build muscles?', ['Dal, beans, milk and eggs', 'Sugar and sweets', 'Only water'], 0, 'They are rich in proteins, the building material of the body.'],
    play: [{ secs: 5 }, { prot: 1, fat: 1, vit: 1, fib: 1, secs: 8 }],
  }),

  // ---------- 4. Exploring Magnets ----------
  lab(6, {
    id: 'b6-sleep',
    title: 'The sleeping screen',
    part: ['Magnet switch', '🧲', 'Two thin iron strips in a glass tube. A strong magnet nearby bends them apart.'],
    out: { kind: 'lamp', color: 'blue', what: 'the screen' },
    problem: 'Close the cover of a tablet and its screen goes to sleep. There is no button! What is hidden in the cover, and how does the tablet feel it?',
    guess: ['the thing in the cover lies under thick cloth. Can it still reach the switch?', ['No, the cloth is in the way', 'Yes, if it is a magnet', 'Yes, anything heavy can'], 1, 'A magnet acts from a distance, and it reaches through cloth, paper, wood and plastic. That is why it can be hidden in the cover.'],
    start: { shut: 0, inside: 0 },
    controls: [
      { kind: 'pick', key: 'inside', label: 'What is sewn into the cover?', options: ['🟠 Copper coin', '🌳 Wood', '🧲 Magnet'] },
      { kind: 'slide', key: 'shut', label: 'The cover', min: 0, max: 1, step: 0.02, ends: ['open', 'shut'] },
    ],
    wire: (s) => contact(!(s.inside === 2 && s.shut > 0.75)),
    say: (s, v) => (s.shut > 0.75 ? (v.on ? 'The cover is shut, but the screen still shines inside and eats the battery.' : 'Good night! 😴 The magnet pulls the iron strips apart. No loop, no light.') : 'The cover is open. Shut it slowly and watch the two iron strips.'),
    draw: (s, v) => {
      const pull = s.inside === 2 ? Math.max(0, (s.shut - 0.4) / 0.6) : 0
      const a = (-115 * (1 - s.shut) * Math.PI) / 180
      const tip = [90 + Math.cos(a) * 170, 150 + Math.sin(a) * 170]
      const mid = [90 + Math.cos(a) * 130, 150 + Math.sin(a) * 130]
      return (
        <>
          <Place is="room" floor={185} />
          <rect x={90} y={158} width={190} height={20} rx={6} fill="#1e293b" />
          <rect x={98} y={154} width={172} height={6} fill={v.on ? '#60a5fa' : '#0f172a'} />
          {v.on && <polygon points="98,152 270,152 300,60 70,60" fill="#93c5fd" opacity={0.45} />}
          <Line path={[[90, 150], tip]} color="#7c2d12" w={11} />
          <circle cx={mid[0]} cy={mid[1]} r={9} fill={['#ea580c', '#a16207', '#ef4444'][s.inside]} stroke="#1e293b" strokeWidth={2} />
          {s.inside === 2 && [1, 2, 3].map((i) => <circle key={i} cx={mid[0]} cy={mid[1]} r={9 + ((s.t * 14 + i * 12) % 40)} fill="none" stroke="#ef4444" strokeWidth={1.5} opacity={0.4} />)}
          {/* the switch, big */}
          <rect x={300} y={60} width={88} height={60} rx={20} fill="#e0f2fe" stroke="#0369a1" strokeWidth={3} />
          <Line path={[[304, 90], [348, 90 - pull * 10]]} color="#475569" w={5} />
          <Line path={[[384, 90], [340, 93 + pull * 10]]} color="#475569" w={5} />
          <T x={344} y={50} size={11}>inside the switch</T>
          {v.on && <Flow path={[[304, 90], [384, 92]]} t={s.t} n={4} r={3} />}
          {s.shut > 0.75 && !v.on && <E e="💤" x={180} y={110} size={30} />}
        </>
      )
    },
    tests: [
      ['Shut the cover with a coin or wood: still awake', 'choose the coin or the wood and shut the cover completely.', (s, v) => v.on && s.shut > 0.9 && s.inside < 2],
      ['Make the screen fall asleep', 'now put the magnet into the cover and shut it.', (s, v) => !v.on && s.shut > 0.9 && s.inside === 2],
      ['Wake it up again', 'open the cover.', (s, v) => v.on && s.shut < 0.4 && s.inside === 2],
    ],
    explore: ['Shut the cover very slowly. How close must the magnet come?', 'Pencil boxes, purses and fridge doors have hidden magnets. Find three at home with a paper clip.', 'Never put a magnet near a watch or a bank card. Why do you think so?'],
    learn: [
      ['Magnets act from a distance', 'A magnet attracts iron, nickel and cobalt. It does not have to touch them, and cloth, paper or plastic in between do not stop it. Copper and wood are not magnetic.', { inside: 2, shut: 1 }],
      ['Today: magnets you never see', 'Laptops, tablets and earphone cases feel a hidden magnet to know if they are open or shut. The same trick tells an alarm that a window was opened.', { inside: 2, shut: 0.3 }],
    ],
    ask: ['Which of these does a magnet attract?', ['An iron nail', 'A copper wire', 'A wooden ruler'], 0, 'Iron, nickel and cobalt are magnetic. Copper is a metal, but not a magnetic one.'],
    play: [{ shut: 1 }, { inside: 2 }, { shut: 0 }],
  }),
  lab(6, {
    id: 'b6-float',
    title: 'Floating magnets',
    part: ['Magnet tower', '🧲', 'Three ring magnets on a stick. When the top ring is high enough, it closes a contact.'],
    out: { kind: 'lamp', color: 'green', what: 'it floats!' },
    problem: 'A train that flies over its track, with no wheels on the ground. Impossible? Make three magnets float in the air and find the trick.',
    guess: ['ring magnets lie on one stick, and the same poles look at each other. What happens?', ['They snap together', 'They push apart and float', 'Nothing, they cancel out'], 1, 'Same poles push each other away. The stick stops them from jumping aside, so the upper ring hangs in the air, held only by magnetism.'],
    start: { f2: 0, f3: 0, h2: 0, h3: 0, push: 0 },
    controls: [
      { kind: 'toggle', key: 'f2', label: 'Turn the middle ring over', on: 'Middle ring is turned over' },
      { kind: 'toggle', key: 'f3', label: 'Turn the top ring over', on: 'Top ring is turned over' },
      { kind: 'hold', key: 'push', label: '👇 Press the top ring down', on: '👇 Pressing… feel it push back!' },
    ],
    // rings 1, 2, 3 from below: neighbours push apart when one of them is turned over
    step: (s, dt) => {
      const a = s.f2 ? 34 : 0
      const b = s.f2 !== s.f3 ? 34 : 0
      const k = Math.min(1, dt * 7)
      return { h2: s.h2 + (a * (s.push ? 0.3 : 1) - s.h2) * k, h3: s.h3 + (b * (s.push ? 0.3 : 1) - s.h3) * k }
    },
    wire: (s) => contact(s.h2 + s.h3 > 58),
    say: (s, v) => (v.on ? 'Both gaps are open: two rings float in the air and lift the contact! 🎈' : s.push ? 'You feel the magnets push back, like an invisible spring.' : s.h2 + s.h3 > 20 ? 'One gap floats, the other one is stuck together. Where do two different poles meet?' : 'Click! N meets S everywhere, so the rings stick together.'),
    draw: (s, v) => {
      const ring = (y: number, flip: number, wob: number) => (
        <g transform={`translate(${200 + wob} ${y})`}>
          <rect x={-60} y={-9} width={120} height={9} fill={flip ? '#3b82f6' : '#ef4444'} stroke="#1e293b" strokeWidth={2} />
          <rect x={-60} y={0} width={120} height={9} fill={flip ? '#ef4444' : '#3b82f6'} stroke="#1e293b" strokeWidth={2} />
          <T x={-48} y={-0.5} size={10} color="#fff">{flip ? 'S' : 'N'}</T>
          <T x={-48} y={8.5} size={10} color="#fff">{flip ? 'N' : 'S'}</T>
        </g>
      )
      const bob = v.running ? Math.sin(s.t * 3) * 1.5 : 0
      const y1 = 195
      const y2 = y1 - 18 - s.h2 + (s.h2 > 5 ? bob : 0)
      const y3 = y2 - 18 - s.h3 + (s.h3 > 5 ? bob : 0)
      return (
        <>
          <Place is="lab" floor={205} />
          <rect x={196} y={40} width={8} height={165} fill="#d6b48a" stroke="#1e293b" strokeWidth={1.5} />
          {ring(y1, 0, 0)}
          {ring(y2, s.f2, bob / 2)}
          {ring(y3, s.f3, -bob / 2)}
          {s.h2 > 8 && <><Arrow from={[275, (y1 + y2) / 2]} to={[275, y2 - 6]} /><Arrow from={[275, (y1 + y2) / 2]} to={[275, y1 + 6]} /></>}
          {s.h3 > 8 && <><Arrow from={[295, (y3 + y2) / 2]} to={[295, y3 - 6]} /><Arrow from={[295, (y3 + y2) / 2]} to={[295, y2 + 6]} /></>}
          <Line path={[[120, 88], [165, v.on ? 92 : 80]]} color="#b45309" w={5} />
          <T x={118} y={76} size={11}>contact</T>
          <T x={60} y={30}>N = red</T>
          <T x={60} y={46}>S = blue</T>
          {s.push === 1 && <E e="👇" x={200} y={y3 - 26} size={30} />}
        </>
      )
    },
    tests: [
      ['Make one ring float', 'turn over one of the rings.', (s) => s.h2 + s.h3 > 25],
      ['Make both rings float: the contact closes', 'each ring must show the same pole as its neighbour. Think: which ring must be turned over, and which not?', (_, v) => v.on],
      ['Press it down and let it jump back', 'hold the top ring down until the light goes out.', (s, v) => !v.on && s.push === 1 && s.f2 === 1 && s.f3 === 0],
    ],
    explore: ['Turn over both rings. Why does only one gap open?', 'Two bar magnets and some tape: how can you find out which ends are the same poles?', 'What would happen without the stick? Try it with two ring magnets.'],
    learn: [
      ['Same poles push, different poles pull', 'Every magnet has a north and a south pole. N and S pull each other. N and N, or S and S, push each other away. Your magnets float because the push is as strong as their weight.', { f2: 1, h2: 34, h3: 34 }],
      ['Today: trains that fly', 'Maglev trains in China and Japan float over their track with strong magnets. Nothing rubs, so they can go faster than 400 kilometres per hour.', { f2: 0, f3: 1, h3: 34 }],
    ],
    ask: ['Two magnets push each other away. Which poles look at each other?', ['The same poles', 'Different poles', 'No poles at all'], 0, 'Like poles repel, unlike poles attract.'],
    play: [{ f3: 1 }, { f3: 0, f2: 1, secs: 2 }, { push: 1 }, { push: 0 }],
  }),

  // ---------- 5. Measurement of Length and Motion ----------
  lab(6, {
    id: 'b6-pencil',
    title: 'Draw your own dimmer',
    part: ['Line on paper', '✏️', 'A line drawn on paper. Two clips touch its two ends.'],
    out: { kind: 'lamp', color: 'yellow' },
    problem: 'The shop is closed and you need a dimmer for your lamp. All you have is paper, a pencil and a ruler with a broken end. Can you draw an electric part?',
    guess: ['can electricity run through a line on paper?', ['No, paper is paper', 'Yes, through a pencil line', 'Yes, through any dark line'], 1, 'Pencil “lead” is not lead. It is graphite, a kind of carbon that lets electricity through. Pen ink is just colour.'],
    start: { tool: 0, end: 5 },
    controls: [
      { kind: 'pick', key: 'tool', label: 'Draw the line with a …', options: ['🖊️ Pen', '✏️ Soft pencil', '🖍️ Wax crayon'] },
      { kind: 'slide', key: 'end', label: 'Where does the line end on the ruler?', min: 4, max: 15, step: 0.5, ends: ['4', '15'] },
    ],
    wire: (s) => ({ ohms: s.tool === 1 ? (s.end - 3) * 220 : OPEN }),
    say: (s, v) => (s.tool !== 1 ? 'Dark. This line is only colour on paper: no electricity gets through.' : v.on ? (s.end > 9 ? 'A long line: the electricity has a long, hard way. The lamp is weak.' : 'A short line: an easy way. The lamp is bright.') : 'Graphite is ready. Press Start.'),
    draw: (s, v) => {
      const X = (cm: number) => 30 + cm * 22
      return (
        <>
          <Place is="room" floor={240} />
          <rect x={20} y={55} width={360} height={150} rx={6} fill="#fff" stroke="#cbd5e1" strokeWidth={2} />
          {/* the ruler: its first 3 cm are broken off */}
          <path d={`M ${X(2.6)} 150 L ${X(2.9)} 160 L ${X(2.5)} 170 L ${X(2.8)} 190 H ${X(15.6)} V 150 Z`} fill="#fde68a" stroke="#a16207" strokeWidth={2} />
          {Array.from({ length: 13 }, (_, i) => i + 3).map((n) => (
            <g key={n}>
              <line x1={X(n)} y1={150} x2={X(n)} y2={162} stroke="#78350f" strokeWidth={1.5} />
              <T x={X(n)} y={177} size={11}>{n}</T>
            </g>
          ))}
          <Line path={[[X(3), 135], [X(s.end), 135]]} color={['#1d4ed8', '#475569', '#dc2626'][s.tool]} w={s.tool === 1 ? 9 : 6} />
          {s.tool === 1 && v.on && <Flow path={[[X(3), 135], [X(s.end), 135]]} t={s.t} n={Math.ceil(s.end / 2)} speed={1.2 / (s.end - 2)} r={3.5} />}
          <E e={['🖊️', '✏️', '🖍️'][s.tool]} x={X(s.end) + 12} y={118} size={30} />
          <Line path={[[X(3), 128], [X(3), 70]]} color="#16a34a" w={4} />
          <Line path={[[X(s.end), 128], [X(s.end), 70]]} color="#16a34a" w={4} />
          <Lamp x={200} y={28} on={v.on} r={10 + (v.on ? 80 / (s.end + 3) : 0)} />
        </>
      )
    },
    tests: [
      ['Light the lamp through a line you drew', 'try the pen first, then the pencil.', (s, v) => v.on && s.tool === 1],
      ['Draw a line exactly 8 cm long', 'the first 3 cm of the ruler are broken off, so the line starts at 3. Where must it end?', (s, v) => v.on && s.tool === 1 && s.end - 3 === 8],
      ['Make the lamp as weak as you can', 'make the pencil line longer.', (s, v) => v.on && s.end >= 14],
    ],
    explore: ['Try the wax crayon. Wax is a very good insulator: no light at any length.', 'A broken ruler is still useful: take the number at the end minus the number at the start. Measure your pencil like that.', 'Measure the same table with your handspan and with a friend’s. Why do the numbers differ, and what do we use instead?'],
    learn: [
      ['Measuring without the zero', 'A ruler with a broken end still works. Read both ends and subtract: from 3 to 11 is 8 centimetres. Look straight down at the mark, not from the side, or you read it wrong.', { tool: 1, end: 11 }],
      ['Longer way, less current', 'Graphite lets electricity through, but not easily. A line twice as long is twice as hard to pass. The volume knob of old radios is just such a carbon track with a slider on it.', { tool: 1, end: 15 }],
    ],
    ask: ['A line starts at 2 cm and ends at 9 cm on the ruler. How long is it?', ['9 cm', '7 cm', '11 cm'], 1, '9 minus 2 is 7 centimetres.'],
    play: [{ end: 6 }, { tool: 1 }, { end: 11 }, { end: 15 }],
  }),

  // ---------- 6. Materials Around Us ----------
  lab(6, {
    id: 'b6-phonepen',
    title: 'Fix the phone pen',
    part: ['Phone touch', '📱', 'The glass of a phone with something touching it. It only notices things that let electricity through.'],
    out: { kind: 'lamp', color: 'green', what: 'touch felt!' },
    problem: 'A phone answers your finger, but not a plastic pen. It presses just as hard! What does your finger have that the pen does not?',
    guess: ['which of these can also work on a phone screen?', ['The plastic pen, if you press harder', 'The metal key', 'The wooden stick'], 1, 'The screen does not feel pressure. It feels things that let electricity through: your body does (it is full of salty water), and metal does. Plastic and wood do not.'],
    start: { thing: 1, foil: 0, seen: 0 },
    controls: [
      { kind: 'pick', key: 'thing', label: 'Touch the screen with a …', options: PEN },
      { kind: 'toggle', key: 'foil', label: 'Wrap it in kitchen foil', on: '✨ Wrapped in kitchen foil', when: (s) => s.thing > 0 && s.thing < 4 },
    ],
    step: (s) => (s.thing > 0 && s.thing < 4 && !s.foil ? { seen: s.seen | (1 << s.thing) } : {}),
    wire: (s) => (s.thing === 0 ? { ohms: 300 } : contact(s.thing === 4 || s.foil === 1)),
    say: (s, v) => (v.on ? (s.thing === 0 ? 'It feels you! Your body lets electricity through.' : s.thing === 4 ? 'The metal key works. (Do not scratch a real screen with it!)' : 'It works! The foil is metal: it carries the electricity from the tip to your hand.') : 'Nothing. The little charges cannot move through this, so the screen feels no touch.'),
    draw: (s, v) => {
      const metal = s.thing === 4 || (s.foil === 1 && s.thing > 0)
      const col = ['#c68642', '#60a5fa', '#b45309', '#facc15', '#94a3b8'][s.thing]
      return (
        <>
          <Place is="room" floor={240} />
          <rect x={30} y={150} width={240} height={78} rx={14} fill="#0f172a" stroke="#475569" strokeWidth={4} />
          <rect x={42} y={158} width={216} height={62} rx={6} fill={v.on ? '#0ea5e9' : '#1e293b'} />
          {v.on && [0, 1, 2].map((i) => <ellipse key={i} cx={150} cy={166} rx={(s.t * 40 + i * 25) % 75} ry={((s.t * 40 + i * 25) % 75) / 4} fill="none" stroke="#fff" strokeWidth={2.5} opacity={0.8} />)}
          <g transform="rotate(25 150 160)">
            <rect x={138} y={20} width={24} height={122} rx={s.thing === 0 ? 12 : 5} fill={s.foil && s.thing > 0 && s.thing < 4 ? '#e2e8f0' : col} stroke="#1e293b" strokeWidth={2} />
            <path d="M 138 140 L 150 164 L 162 140 Z" fill={s.foil && s.thing > 0 && s.thing < 4 ? '#e2e8f0' : col} stroke="#1e293b" strokeWidth={2} />
            {metal || s.thing === 0
              ? <Flow path={[[150, 158], [150, 26]]} t={v.running ? s.t : 0} n={6} speed={0.5} r={4} sign="−" color="#2563eb" />
              : <Crowd x={141} y={30} w={18} h={110} n={8} t={v.running ? s.t : 0} wild={1} r={4} sign="−" color="#64748b" />}
          </g>
          <T x={325} y={60} size={13}>{metal || s.thing === 0 ? 'charges run' : 'charges stuck'}</T>
          <E e={metal || s.thing === 0 ? '🏃' : '🧱'} x={325} y={95} size={40} />
        </>
      )
    },
    model: 'Our circuit sends a small battery current through the thing. A real phone uses a far weaker electric field, which you never feel.',
    tests: [
      ['Try the finger: it works', 'touch the screen with a finger.', (s, v) => v.on && s.thing === 0],
      ['Test the pen, the stick and the sponge', 'try all three without foil. They all fail: they are insulators.', (s) => (s.seen & 14) === 14],
      ['Turn the plastic pen into a phone pen', 'which material could carry the electricity along the pen?', (s, v) => v.on && s.thing === 1 && s.foil === 1],
    ],
    explore: ['Try it for real: a cotton bud with a wet tip, held at the wet part, moves a phone screen. A dry one does not.', 'Why do winter gloves for phones have special fingertips?', 'Look at the handle of a pan and of a screwdriver. Which material did they choose, and why?'],
    learn: [
      ['Materials behave differently', 'We choose materials for what they can do. A tumbler must hold water, so it is not made of cloth. A phone pen must let electricity through, so it needs metal or special rubber at its tip.', { thing: 1, foil: 1 }],
      ['Conductors and insulators', 'In a conductor like metal, tiny charges can move freely. In an insulator like plastic, wood or rubber they are stuck. Cables use both: copper inside, plastic outside.', { thing: 2 }],
    ],
    ask: ['Why does a dry plastic pen not work on a phone?', ['It is too light', 'It does not let electricity through', 'It is the wrong colour'], 1, 'Plastic is an insulator, so the screen cannot feel your hand through it.'],
    play: [{ thing: 0 }, { thing: 1 }, { thing: 2 }, { thing: 3 }, { thing: 1, foil: 1 }],
  }),

  // ---------- 7. Temperature and its Measurement ----------
  lab(6, {
    id: 'b6-hands',
    title: 'Fool your hands',
    part: ['Bath guard', '🛁', 'A heat switch in the bath water. It closes only from 36 °C to 38 °C.'],
    out: { kind: 'lamp', color: 'green', what: 'safe for the baby' },
    problem: 'The baby’s bath must be just right. “I feel it with my hand,” says uncle. Is a hand a good thermometer?',
    guess: ['one hand was in ice water, the other in hot water. Now both go into the same bowl. What do they feel?', ['Both feel the same', 'One feels warm, the other feels cold', 'Both feel nothing'], 1, 'Your skin compares with what it felt before. For the cold hand the bowl is warm, for the hot hand it is cool. Same water, two answers! Only a thermometer tells the truth.'],
    start: { where: 0, left: 30, right: 30, hot: 50, bath: 50 },
    controls: [
      { kind: 'pick', key: 'where', label: '🤲 Where are your hands?', options: ['In the air', 'Left: ice water, right: hot water', 'Both in the middle bowl'] },
      { kind: 'slide', key: 'hot', label: '🚰 Baby’s bath: mix the water', min: 10, max: 60, step: 1, ends: ['cold', 'hot'] },
    ],
    step: (s, dt) => {
      const go = (now: number, to: number) => now + (to - now) * Math.min(1, dt * 0.7)
      return { left: go(s.left, [30, 8, 25][s.where]), right: go(s.right, [30, 42, 25][s.where]), bath: s.bath + (s.hot - s.bath) * Math.min(1, dt * 2) }
    },
    wire: (s) => contact(s.bath >= 36 && s.bath <= 38),
    say: (s, v) =>
      v.on ? `✅ ${s.bath.toFixed(0)} °C: just right for a baby.`
      : s.where === 2 && s.right - s.left > 6 ? 'Same bowl! The left hand shouts WARM, the right hand shouts COLD.'
      : s.where === 1 ? 'Wait a moment, until both hands are used to it…' : `The baby’s bath is at ${s.bath.toFixed(0)} °C. The guard wants 36 to 38.`,
    draw: (s, v) => {
      const feel = (hand: number) => (s.where !== 2 || Math.abs(25 - hand) < 2 ? '' : 25 > hand ? '🥵 warm!' : '🥶 cold!')
      const hx = s.where === 1 ? [52, 208] : s.where === 2 ? [118, 144] : [90, 170]
      const hy = s.where ? 92 : 45
      return (
        <>
          <Place is="room" floor={240} />
          {[['#60a5fa', 'ice 8°', 22], ['#a5b4fc', 'middle 25°', 100], ['#f87171', 'hot 42°', 178]].map(([c, n, x]) => (
            <Glass key={n} x={Number(x)} y={88} w={62} h={44} level={0.8} color={String(c)}>
              <T x={Number(x) + 31} y={148} size={11}>{n}</T>
            </Glass>
          ))}
          <E e="✋" x={hx[0]} y={hy} size={32} flip />
          <E e="✋" x={hx[1]} y={hy} size={32} />
          <T x={hx[0] - 22} y={hy - 28}>{feel(s.left)}</T>
          <T x={hx[1] + 24} y={hy - 28}>{feel(s.right)}</T>
          {/* the bath */}
          <path d="M 250 165 Q 252 222 290 222 H 350 Q 388 222 390 165 Z" fill="#fff" stroke="#475569" strokeWidth={4} />
          <path d="M 256 180 Q 260 216 292 216 H 348 Q 380 216 384 180 Z" fill={s.bath > 38 ? '#fca5a5' : s.bath < 36 ? '#93c5fd' : '#86efac'} />
          <E e={s.bath > 38 ? '😫' : s.bath < 36 ? '😖' : '😊'} x={320} y={165} size={38} />
          <rect x={300} y={40} width={14} height={90} rx={7} fill="#fff" stroke="#475569" strokeWidth={2} />
          <rect x={303} y={126 - s.bath * 1.3} width={8} height={s.bath * 1.3} fill="#dc2626" />
          <T x={345} y={80} size={18}>{`${s.bath.toFixed(0)}°C`}</T>
          <T x={320} y={30} size={11}>thermometer in the bath</T>
          {s.bath > 42 && v.running && <T x={320} y={130 - ((s.t * 10) % 12)} size={14} color="#94a3b8">♨</T>}
        </>
      )
    },
    tests: [
      ['Fool your own hands', 'put the left hand in ice water and the right one in hot water, wait a few seconds, then put both into the middle bowl.', (s) => s.where === 2 && s.right - s.left > 10],
      ['Make the bath safe with the thermometer', 'mix the water until the guard lights up.', (s, v) => v.on && s.where !== 1],
    ],
    explore: ['Leave both hands in the middle bowl for a while. The difference slowly goes away. Why?', 'Do it at home with three bowls (warm, never hot!) and let your family guess.', 'Why does the floor feel cold and the carpet warm, although both have the same temperature?'],
    learn: [
      ['Feeling is not measuring', 'Our skin only tells us “warmer than before” or “colder than before”. A thermometer gives a number that is the same for everybody. That is why we measure.', { where: 2, left: 8, right: 42 }],
      ['Today: guards that never guess', 'Washing machines, geysers and baby baths in hospitals have a heat sensor that watches the temperature all the time. A healthy body is at about 37 °C.', { hot: 37, bath: 37 }],
    ],
    ask: ['What is the best way to know if bath water is safe?', ['Ask two people', 'Use a thermometer', 'Wait five minutes'], 1, 'Only a thermometer gives the same answer for everybody.'],
    play: [{ where: 1, secs: 4 }, { where: 2, secs: 0.3 }, { hot: 37, secs: 4 }],
  }),

  // ---------- 8. A Journey through States of Water ----------
  lab(6, {
    id: 'b6-vaccine',
    title: 'Vaccine box guard',
    part: ['Ice contact', '❄️', 'A block of ice holds two metal strips apart. When the ice is gone, they touch.'],
    out: { kind: 'bell', what: 'too warm!' },
    problem: 'A health worker walks 8 hours to a mountain village with vaccines. They must stay cold, or they stop working. Find the box that keeps the ice, and build an alarm that rings when the ice is gone.',
    guess: ['you wrap ice in a warm wool blanket. It melts …', ['faster, because wool is warm', 'slower', 'just the same'], 1, 'Wool does not make heat. It holds still air and keeps heat from moving. It keeps your heat in, and it keeps the sun’s heat out. A blanket is a good coat for ice, too!'],
    start: { box: 0, ice: 1, hours: 0, fresh: 0, last: 0, was: 0 },
    controls: [
      { kind: 'pick', key: 'box', label: '📦 Carry the ice in a …', options: BOXES },
      { kind: 'tap', key: 'fresh', label: '🔄 Fresh ice, start the walk again' },
    ],
    step: (s, dt) => {
      if (s.box !== s.last || s.fresh !== s.was) return { ice: 1, hours: 0, last: s.box, was: s.fresh }
      return { ice: Math.max(0, s.ice - MELT[s.box] * dt * 1.2), hours: s.hours + dt * 1.2 }
    },
    wire: (s) => contact(s.ice <= 0.03),
    say: (s, v) =>
      v.on ? `🚨 The ice is gone after ${s.hours.toFixed(0)} hours on the road. The strips touch: ring!`
      : s.hours >= 8 ? `${s.hours.toFixed(0)} hours, and ${(s.ice * 100).toFixed(0)}% of the ice is left. The vaccines arrived cold! 💉` : `Hour ${s.hours.toFixed(0)} in the hot sun. Ice left: ${(s.ice * 100).toFixed(0)}%.`,
    draw: (s, v) => {
      const x = 60 + (Math.min(8, s.hours) / 8) * 270
      const size = 46 * Math.sqrt(s.ice)
      return (
        <>
          <Place is="day" floor={110} />
          <E e="☀️" x={30} y={28} size={34} />
          <polygon points="300,110 350,40 400,110" fill="#94a3b8" />
          <E e="🏥" x={365} y={88} size={30} />
          <E e="🚶" x={x} y={90} size={34} flip />
          <T x={x} y={62} size={11}>{`hour ${s.hours.toFixed(0)}`}</T>
          {/* the box, cut open */}
          <rect x={110} y={125} width={180} height={105} rx={8} fill={['#e2e8f0', '#94a3b8', '#fca5a5', '#fff'][s.box]} stroke="#1e293b" strokeWidth={[2, 4, 3, 3][s.box]} />
          <rect x={[114, 116, 132, 132][s.box]} y={[129, 131, 143, 143][s.box]} width={[172, 168, 136, 136][s.box]} height={[97, 93, 72, 72][s.box]} fill="#e0f2fe" />
          <rect x={200 - size / 2} y={205 - size} width={size} height={size} rx={5} fill="#bae6fd" stroke="#0284c7" strokeWidth={2} />
          <ellipse cx={200} cy={208} rx={10 + (1 - s.ice) * 50} ry={4} fill="#38bdf8" />
          <Line path={[[150, 178], [200 - (size > 8 ? size / 2 : 1), 178]]} color="#b45309" w={5} />
          <Line path={[[250, 178], [200 + (size > 8 ? size / 2 : 1), 178]]} color="#b45309" w={5} />
          {v.running && [0, 1, 2, 3].map((i) => {
            const k = (s.t * (0.2 + MELT[s.box] * 2) + i / 4) % 1
            return <T key={i} x={i % 2 ? 320 - k * (s.box > 1 ? 30 : 75) : 80 + k * (s.box > 1 ? 30 : 75)} y={160 + i * 14} size={15} color="#ef4444">♨</T>
          })}
          {v.on && <E e="🚨" x={200} y={150} size={26} />}
        </>
      )
    },
    tests: [
      ['Metal tray: the ice melts and the bell rings', 'walk with the metal tray until the alarm comes.', (s, v) => v.on && s.box < 2],
      ['Reach the village with ice: 8 hours', 'find a box that keeps the ice for all 8 hours.', (s, v) => !v.on && s.hours >= 8 && s.ice > 0.3],
      ['Test the wool blanket', 'does wool melt the ice, or does it protect it? Wait 6 hours.', (s) => s.box === 2 && s.hours > 6 && s.ice > 0.4],
    ],
    explore: ['Try it at home: one ice cube on a plate, one in a sock. Which one lives longer?', 'Cold water in a glass: where do the drops on the outside come from? They do not leak through!', 'A clay pot keeps water cool without any ice. Water seeps out and dries up, and that takes heat away.'],
    learn: [
      ['Ice, water, vapour: always water', 'Heat turns ice into water and water into vapour. Cold turns it back. The substance stays the same: you can freeze it again and get ice.', { box: 0, ice: 0.4, hours: 3 }],
      ['Today: the cold chain', 'Vaccines travel from the factory to the smallest village in cold boxes with ice packs. Little indicators show if a box ever got too warm. This chain saves millions of children.', { box: 3, ice: 0.75, hours: 8 }],
    ],
    ask: ['Why does a thermocol box keep ice for a long time?', ['It makes cold', 'It lets very little heat in', 'It is white'], 1, 'Nothing “makes cold” here. The box just slows down the heat that wants to come in.'],
    play: [{ secs: 4 }, { box: 3, secs: 8 }, { box: 2, secs: 7 }],
  }),

  // ---------- 9. Methods of Separation in Everyday Life ----------
  lab(6, {
    id: 'b6-recycle',
    title: 'Recycling plant',
    part: ['Sorting belt', '♻️', 'The machine that sorts the rubbish. It closes its contact when everything is in the right bin.'],
    out: { kind: 'lamp', color: 'green', what: 'all sorted' },
    problem: 'A truck brings one big heap: paper, steel cans, glass bottles and sand. Mixed, it is rubbish. Sorted, it is worth money. You have a fan, a magnet and a sieve.',
    guess: ['you switch on a very strong fan. What flies away?', ['Only the paper', 'Paper and cans, all mixed again', 'Nothing'], 1, 'Wind sorts by weight, like winnowing grain. A gentle wind takes only the light things. Too much wind takes the heavier ones as well, and everything is mixed again.'],
    start: { tool: 0, wind: 1, paper: 1, cans: 1, sand: 1, lost: 0 },
    controls: [
      { kind: 'pick', key: 'tool', label: 'Use a tool', options: ['Nothing', '💨 Fan', '🧲 Magnet', '🕸️ Sieve'] },
      { kind: 'slide', key: 'wind', label: '💨 Wind', min: 0.1, max: 1, step: 0.05, ends: ['gentle', 'storm'], when: (s) => s.tool === 1 },
    ],
    step: (s, dt) => {
      const go = (v: number) => Math.max(0, v - dt * 0.6)
      if (s.tool === 1) return { paper: s.wind > 0.25 ? go(s.paper) : s.paper, ...(s.wind > 0.65 && s.cans > 0 ? { cans: go(s.cans), lost: Math.min(1, s.lost + dt * 0.6) } : {}) }
      if (s.tool === 2) return { cans: go(s.cans) }
      if (s.tool === 3) return { sand: go(s.sand) }
      return {}
    },
    wire: (s) => contact(s.paper + s.cans + s.sand < 0.02 && s.lost < 0.05),
    say: (s, v) =>
      v.on ? 'Sorted! Paper, steel, sand, and only clean glass is left. Nothing went to waste. ♻️'
      : s.lost > 0.05 ? '🌪️ Too much wind: cans flew into the paper bin. Press “Start over” and be gentle.'
      : s.tool === 1 && s.wind <= 0.25 ? 'The wind is too weak, even for paper.' : s.tool === 1 ? 'The light paper flies off, like husk from the grain.' : s.tool === 2 ? 'Only the steel cans jump to the magnet.' : s.tool === 3 ? 'The small sand falls through the holes, the big bottles stay.' : 'A heap of mixed rubbish. What makes each thing different from the others?',
    draw: (s, v) => {
      const m = v.running ? s.t : 0
      return (
        <>
          <Place is="lab" floor={205} />
          <rect x={20} y={150} width={210} height={14} rx={7} fill="#475569" />
          {[35, 85, 135, 185, 215].map((x) => <circle key={x} cx={x} cy={168} r={8} fill="#94a3b8" stroke="#1e293b" strokeWidth={2} transform={`rotate(${m * 90} ${x} 168)`} />)}
          {[0, 1, 2, 3, 4].map((i) => s.paper > i / 5 && <E key={`p${i}`} e="📄" x={45 + i * 36} y={132 - (i % 2) * 14} size={22} turn={i * 25} />)}
          {[0, 1, 2, 3].map((i) => s.cans > i / 4 && <E key={`c${i}`} e="🥫" x={60 + i * 42} y={138 - (i % 2) * 8} size={22} />)}
          {[0, 1, 2].map((i) => <E key={`g${i}`} e="🍾" x={72 + i * 50} y={130} size={26} />)}
          {s.sand > 0.02 && <ellipse cx={125} cy={149} rx={95 * s.sand + 5} ry={9 * s.sand + 1} fill="#d6a35c" />}
          {s.tool === 1 && <><E e="🌀" x={22} y={115} size={34} turn={m * 600 * s.wind} />{s.paper > 0.02 && s.wind > 0.25 && [0, 1].map((i) => <E key={i} e="📄" x={60 + ((m * 160 + i * 110) % 230)} y={80 + Math.sin(m * 5 + i) * 18} size={18} turn={m * 200} />)}{s.lost > 0 && s.cans > 0.02 && <E e="🥫" x={60 + ((m * 190) % 230)} y={105} size={18} turn={m * 300} />}</>}
          {s.tool === 2 && <><Line path={[[125, 0], [125, 50]]} w={6} /><Magnet x={125} y={58} w={90} />{s.cans > 0.02 && [0, 1].map((i) => <E key={i} e="🥫" x={95 + i * 60} y={125 - ((m * 60 + i * 25) % 55)} size={18} />)}</>}
          {s.tool === 3 && <><Line path={[[25, 176], [225, 176]]} color="#0369a1" w={4} dash="4 5" /><Crowd x={40} y={180} w={170} h={30} n={s.sand > 0.02 ? 24 : 0} t={m * 2} wild={5} color="#d6a35c" r={2.5} /></>}
          {[['📄', 1 - s.paper, 'paper'], ['🥫', 1 - s.cans, 'steel'], ['⏳', 1 - s.sand, 'sand']].map(([e, f, n], i) => (
            <Glass key={String(n)} x={250 + i * 49} y={165} w={40} h={50} level={Number(f) * 0.9} color={i === 0 && s.lost > 0.05 ? '#f87171' : '#86efac'}>
              <E e={String(e)} x={270 + i * 49} y={190} size={20} fade={Number(f) > 0.1 ? 1 : 0.3} />
              <T x={270 + i * 49} y={229} size={11}>{String(n)}</T>
            </Glass>
          ))}
        </>
      )
    },
    tests: [
      ['Blow away only the paper', 'use the fan, but first turn the wind down. If cans fly too, press “Start over”.', (s) => s.paper < 0.02 && s.cans > 0.9 && s.lost < 0.05],
      ['Pull out the steel', 'which tool picks steel cans and leaves glass alone?', (s) => s.cans < 0.02 && s.lost < 0.05],
      ['Finish: only clean glass is left', 'get the sand out from between the bottles.', (_, v) => v.on],
    ],
    explore: ['Start over and use a full storm on purpose. What ends up in the paper bin?', 'Aluminium cans would stay on the belt with the glass. Why?', 'Salt in water goes through every sieve. How would you get it back?'],
    learn: [
      ['Every mixture has a trick', 'To separate things, find something in which they differ. Light or heavy: wind (winnowing). Big or small: a sieve. Magnetic or not: a magnet. Dissolved or not: evaporation.', { tool: 1, wind: 0.5, paper: 0.5 }],
      ['Today: your rubbish is sorted like this', 'Big recycling plants use fans, magnets and rolling sieves, and cameras that know plastic by its light. It works much better when you sort at home first: wet and dry.', { tool: 2, paper: 0, cans: 0.6 }],
    ],
    ask: ['Farmers let grain fall in the wind. What do they separate?', ['Big from small grain', 'Light husk from heavy grain', 'Wet from dry grain'], 1, 'This is winnowing: the wind carries the light husk away.'],
    play: [{ tool: 1, wind: 0.4, secs: 2.5 }, { tool: 2, secs: 2.5 }, { tool: 3, secs: 2.5 }],
  }),

  // ---------- 10. Living Creatures: Exploring their Characteristics ----------
  lab(6, {
    id: 'b6-flytrap',
    title: 'The plant that counts',
    part: ['Trap leaf', '🌿', 'A leaf of a Venus flytrap with tiny hairs inside. When the leaf shuts, its two halves close the contact.'],
    out: { kind: 'lamp', color: 'red', what: 'trap shut' },
    problem: 'The Venus flytrap is a plant that catches insects. But it has no eyes and no brain. How does it know that a fly sits in it, and not just a raindrop?',
    guess: ['when does the trap snap shut?', ['At the first touch', 'After two touches close together', 'Whenever the sun shines'], 1, 'One touch could be a raindrop or dust. A living insect walks, so it touches the hairs again very soon. The plant waits for the second touch. It can count to two!'],
    start: { touch: 0, seen: 0, count: 0, left: 0, shut: 0, single: 0 },
    controls: [{ kind: 'tap', key: 'touch', label: '👉 Touch one hair' }],
    step: (s, dt) => {
      if (s.shut > 0) return { shut: Math.max(0, s.shut - dt), seen: s.touch, count: 0, left: 0 }
      if (s.touch > s.seen) return s.left > 0 ? { seen: s.touch, shut: 6, count: 2 } : { seen: s.touch, count: 1, left: 3.5 }
      const left = Math.max(0, s.left - dt)
      return { left, ...(s.left > 0 && left === 0 ? { count: 0, single: s.single + 1 } : {}) }
    },
    wire: (s) => contact(s.shut > 0),
    say: (s) => (s.shut > 0 ? 'SNAP! Two touches in a short time: that must be food.' : s.left > 0 ? `One touch. The plant remembers it for ${s.left.toFixed(0)} more seconds…` : s.single ? 'Nothing more came. The plant forgot it: it was only a raindrop.' : 'The leaf is open and waits.'),
    draw: (s, v) => {
      const open = s.shut > 0 ? 8 : 48
      const teeth = [0, 1, 2, 3, 4, 5]
      return (
        <>
          <Place is="day" floor={200} />
          <path d="M 200 235 Q 195 210 200 185" stroke="#16a34a" strokeWidth={12} fill="none" />
          {[-1, 1].map((d) => (
            <g key={d} transform={`rotate(${d * open} 200 185)`}>
              <path d={`M 200 185 Q ${200 + d * 60} 140 ${200 + d * 14} 80 Q ${200 - d * 4} 130 200 185`} fill="#4ade80" stroke="#166534" strokeWidth={3} />
              <path d={`M 200 180 Q ${200 + d * 36} 140 ${200 + d * 12} 95 Q ${200 + d * 2} 130 200 180`} fill="#f43f5e" opacity={0.8} />
              {teeth.map((i) => <line key={i} x1={200 + d * (14 + i * 4)} y1={82 + i * 12} x2={200 + d * (8 + i * 4) - d * 12} y2={72 + i * 12} stroke="#166534" strokeWidth={2.5} />)}
              {[0, 1, 2].map((i) => <line key={i} x1={200 + d * 14} y1={115 + i * 18} x2={200} y2={110 + i * 18} stroke="#7f1d1d" strokeWidth={2} />)}
            </g>
          ))}
          <E e="🐜" x={s.shut > 0 ? 200 : 205 + (v.running ? Math.sin(s.t * 2) * 8 : 0)} y={s.shut > 0 ? 130 : 160} size={22} fade={s.shut > 0 ? 0.35 : 1} />
          {s.left > 0 && <><circle cx={60} cy={60} r={26} fill="#fff" stroke="#f59e0b" strokeWidth={4} /><T x={60} y={67} size={20}>{s.left.toFixed(0)}</T><T x={74} y={104}>seconds to remember</T></>}
          <T x={335} y={50} size={13}>touches counted</T>
          <T x={335} y={86} size={34} color="#be123c">{s.shut > 0 ? 2 : s.count}</T>
        </>
      )
    },
    model: 'A real plant waits about 20 seconds, not 3, and stays shut for days while it eats.',
    tests: [
      ['Touch it once and wait: nothing', 'touch one hair only once. Wait until the plant has forgotten it.', (s) => s.single > 0 && s.shut === 0 && s.count === 0],
      ['Two quick touches: SNAP!', 'touch a hair twice, one right after the other.', (_, v) => v.on],
    ],
    explore: ['Touch once, wait until the clock is almost at zero, then touch again.', 'Touch a touch-me-not (chhui-mui) plant gently. How long does it need to open its leaves again?', 'List three things your own body does when something touches it.'],
    learn: [
      ['Living things respond', 'Anything that makes a living being react is called a stimulus: touch, light, heat, food. Plants react too. Touch-me-not folds its leaves, and sunflower buds turn to the sun.', { shut: 5 }],
      ['Today: machines learned this trick', 'Good alarms also wait for a second signal, so that one falling leaf does not call the police. Engineers copy ideas from nature. That is called biomimicry.', { left: 2, count: 1 }],
    ],
    ask: ['Why does the flytrap wait for the second touch?', ['It is sleepy', 'It does not waste its strength on raindrops', 'It cannot feel the first one'], 1, 'Closing costs the plant a lot of energy. So it makes sure that there is food inside.'],
    play: [{ touch: 1, secs: 4.5 }, { touch: 2, secs: 0.5 }, { touch: 3 }],
  }),

  // ---------- 11. Nature's Treasures ----------
  lab(6, {
    id: 'b6-firki',
    title: 'Firki power station',
    part: ['Wind turbine', '🌬️', 'A paper firki that turns a small generator. It makes electricity only while it turns.'],
    cell: true,
    out: { kind: 'lamp', color: 'yellow', ohms: 100, what: 'the village lamp' },
    problem: 'A village on a windy hill has no power line. There is no battery in this mission! Can a toy firki light a lamp?',
    guess: ['a firki with completely flat blades, in a strong storm. Does it turn?', ['Yes, very fast', 'No, not at all', 'Only backwards'], 1, 'Wind hits a flat blade straight from the front and only pushes it back. A bent blade throws the wind to one side, and that turns the firki. The shape does the work!'],
    start: { wind: 0.3, bend: 0, spin: 0, angle: 0 },
    controls: [
      { kind: 'slide', key: 'wind', label: '💨 Wind', min: 0, max: 1, step: 0.05, ends: ['calm', 'storm'] },
      { kind: 'slide', key: 'bend', label: '📄 Bend the blades', min: 0, max: 60, step: 5, ends: ['flat', 'very bent'] },
    ],
    step: (s, dt) => {
      const to = s.wind * Math.sin((2 * Math.min(60, s.bend) * 1.2 * Math.PI) / 180) // best near 40°
      const spin = s.spin + (Math.max(0, to) - s.spin) * Math.min(1, dt * 1.5)
      return { spin, angle: (s.angle + spin * 700 * dt) % 360 }
    },
    wire: (s) => ({ ohms: 60, volts: s.spin * 5.5 }),
    say: (s, v) => (v.on ? `Wind makes light! The generator gives ${(s.spin * 5.5).toFixed(1)} volts. No battery, no smoke.` : s.spin > 0.05 ? `It turns, but too slowly: only ${(s.spin * 5.5).toFixed(1)} volts. The lamp needs about 2.` : s.bend === 0 ? 'The wind pushes against the flat blades. Nothing turns.' : 'No wind, no turning, no light.'),
    draw: (s, v) => (
      <>
        <Place is="day" floor={195} />
        <path d="M 0 205 Q 120 130 300 206 L 400 206 L 400 240 L 0 240 Z" fill="#65a30d" />
        <Line path={[[130, 85], [130, 180]]} color="#e2e8f0" w={9} />
        <g transform={`rotate(${s.angle} 130 85)`}>
          {[0, 90, 180, 270].map((a) => (
            <path key={a} d={`M 130 85 Q ${130 + 6 + s.bend * 0.55} 60 ${130 + 4} 18 L 122 24 Z`} fill={['#ef4444', '#facc15', '#22c55e', '#3b82f6'][a / 90]} stroke="#1e293b" strokeWidth={2} transform={`rotate(${a} 130 85)`} />
          ))}
        </g>
        <circle cx={130} cy={85} r={7} fill="#1e293b" />
        {s.wind > 0.02 && [0, 1, 2, 3, 4].map((i) => {
          const x = (s.t * 160 * s.wind * (v.running ? 1 : 0) + i * 80) % 400
          return <Line key={i} path={[[x, 35 + i * 28], [x + 30 * s.wind + 6, 35 + i * 28]]} color="#fff" w={3} />
        })}
        <Line path={[[130, 178], [260, 205], [320, 190]]} color="#334155" w={3} />
        {v.on && <Flow path={[[130, 178], [260, 205], [320, 190]]} t={s.t} n={7} speed={s.spin * 0.7} />}
        <E e="🏠" x={335} y={165} size={62} />
        <Lamp x={335} y={112} on={v.on} r={10} />
        <Bar x={285} y={35} w={100} value={s.spin} color="#0ea5e9" label={`${(s.spin * 5.5).toFixed(1)} volts`} />
      </>
    ),
    tests: [
      ['Storm on flat blades: no light', 'leave the blades flat and turn the wind all the way up.', (s, v) => !v.on && s.bend === 0 && s.wind > 0.9],
      ['Light the village lamp with wind', 'now bend the blades.', (_, v) => v.on],
      ['Light it even in a light breeze', 'wind below the middle. Find the best bend for the blades!', (s, v) => v.on && s.wind <= 0.45 && s.wind > 0],
    ],
    explore: ['Bend the blades more and more. Is more always better?', 'What will the village do on a day without wind? Think of two ideas.', 'Make a real firki from a square of paper, a pin and a stick. Which way does it turn?'],
    learn: [
      ['Wind is a treasure', 'Moving air has energy. Windmills use it to grind grain, pump water and make electricity. Wind, sun and water come back again and again. Coal and petroleum do not.', { wind: 0.7, bend: 40, spin: 0.7 }],
      ['Today: giants in the wind', 'India has one of the largest wind energy parks of the world, near Kanyakumari in Tamil Nadu. One modern turbine is higher than a 40-floor building and powers thousands of homes.', { wind: 1, bend: 40, spin: 0.9 }],
    ],
    ask: ['Which energy source does not run out?', ['Coal', 'Wind', 'Petrol'], 1, 'The wind blows again tomorrow. Coal and petroleum need millions of years to form.'],
    play: [{ wind: 1, secs: 2 }, { bend: 35, secs: 3 }, { wind: 0.45, bend: 40, secs: 3 }],
  }),

  // ---------- 12. Beyond Earth ----------
  lab(6, {
    id: 'b6-starsky',
    title: 'Stars on your ceiling',
    part: ['Seven stars', '🌌', 'Seven small lamps in the shape of the Big Dipper. You choose how they are wired together.'],
    out: { kind: 'lamp', color: 'white', what: 'the Pole Star' },
    problem: 'In the city you can hardly see the stars. So you build the Big Dipper on your ceiling. Then one lamp burns out … and the whole sky goes dark!',
    guess: ['the seven stars hang in one long chain. One breaks. What happens?', ['Only that star goes out', 'All of them go out', 'The others get brighter'], 1, 'In one chain the current must pass through every star. One gap stops it for all. When every star has its own lane, the others do not even notice.'],
    start: { lanes: 0, broken: 0, pole: 0 },
    controls: [
      { kind: 'pick', key: 'lanes', label: '🔌 How are the stars wired?', options: ['One long chain', 'Each star its own lane'] },
      { kind: 'toggle', key: 'broken', label: '💥 Break one star', on: '💥 One star is broken' },
      { kind: 'pick', key: 'pole', label: '🧭 Which one is the Pole Star?', options: ['Not sure yet', 'Star A', 'Star B', 'Star C'] },
    ],
    wire: (s) => contact(!(s.broken && !s.lanes)),
    say: (s, v) =>
      s.pole === 2 ? 'Yes! Follow the two end stars of the bowl, five times as far: there is the Pole Star. It shows north.'
      : s.pole ? 'Not this one. The two stars at the open end of the bowl are pointers. Follow their line!'
      : !v.on ? (v.running ? 'All dark! The broken star is a gap in the one and only road.' : 'Press Start to light the sky.') : s.broken ? 'Six stars still shine. Every star has its own road.' : 'The Big Dipper (Saptarishi) shines: four stars are the bowl, three the handle.',
    draw: (s, v) => {
      const on = (i: number) => v.on && !(s.broken && i === 2)
      return (
        <>
          <Place is="night" floor={222} />
          <Line path={[...DIPPER, DIPPER[3]]} color={s.lanes ? '#475569' : '#a78bfa'} w={2} dash="5 5" />
          {s.lanes === 1 && DIPPER.map(([x, y]) => <line key={x} x1={x} y1={y} x2={x} y2={222} stroke="#a78bfa" strokeWidth={1.2} opacity={0.6} />)}
          {DIPPER.map(([x, y], i) => (
            <g key={i}>
              {on(i) && <circle cx={x} cy={y} r={13 + Math.sin(s.t * 3 + i) * 3} fill="#fef9c3" opacity={0.35} />}
              <circle cx={x} cy={y} r={6} fill={on(i) ? '#fef9c3' : '#475569'} stroke="#1e293b" />
            </g>
          ))}
          {s.broken === 1 && <E e="💥" x={145} y={84} size={22} />}
          {s.pole === 2 && <Line path={[[250, 148], [262, 104], [282, 32]]} color="#22c55e" w={2.5} dash="6 5" />}
          {[['A', 345, 120], ['B', 282, 32], ['C', 350, 60]].map(([n, x, y], i) => (
            <g key={String(n)}>
              <circle cx={Number(x)} cy={Number(y)} r={s.pole === i + 1 ? 8 : 5} fill={v.on ? '#fff' : '#64748b'} />
              <T x={Number(x) + 15} y={Number(y) + 4} color="#e2e8f0">{String(n)}</T>
            </g>
          ))}
          <T x={110} y={205} size={12} color="#c4b5fd">the Big Dipper (Saptarishi)</T>
        </>
      )
    },
    tests: [
      ['One chain, one broken star: total darkness', 'keep the long chain and break one star.', (s, v) => !v.on && s.broken === 1 && s.lanes === 0],
      ['Save the sky: the others keep shining', 'the star stays broken. Change the wiring!', (s, v) => v.on && s.broken === 1 && s.lanes === 1],
      ['Find the Pole Star', 'look at the two stars at the open end of the bowl. Their line points to it.', (s) => s.pole === 2],
    ],
    explore: ['Tonight, look north on a clear evening. Can you find the Big Dipper? In some months it is low or hidden.', 'How are the lamps in your house wired: in one chain, or each in its own lane? How can you tell?', 'Draw your own star picture and give it a name and a story.'],
    learn: [
      ['Stars are far away suns', 'Stars make their own light. Groups of stars that form a pattern are called constellations. The Pole Star hardly seems to move, because it stands almost exactly over the North Pole.', { pole: 2 }],
      ['Chain or lanes', 'In a chain (series) one gap stops everything. In lanes (parallel) every lamp has its own loop. Houses and street lamps are wired in parallel. City light also hides the stars: switch off what you do not need.', { broken: 1, lanes: 1 }],
    ],
    ask: ['Why did sailors love the Pole Star?', ['It is the brightest of all', 'It always shows where north is', 'It shines by day'], 1, 'It stays nearly at the same place in the sky, above the North Pole. It is not the brightest star.'],
    play: [{ broken: 1 }, { lanes: 1 }, { pole: 2 }],
  }),
]
