import type { BookMission } from '../book/kit'
import { Arrow, Bar, Crowd, E, Flow, Glass, Lamp, Line, Magnet, Place, T, Tag } from './draw'
import { lab } from './kit'
import { OPEN, contact } from './types'
import type { LabState } from './types'

// ---------- 🔬 Class 8: experiments for "Curiosity" ----------
const rad = (d: number) => (d * Math.PI) / 180
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x))
const METALS = ['🟠🔩 Copper and iron', '🟠🟠 Copper and copper', '🟠⚪ Copper and zinc'] // in each lemon
const LEMON_V = [0.5, 0, 0.9]
const SPOTS = ['🌳 Under the tall tree', '🚗 In the car', '🏠 In the house']
// 💉 the village: 24 people; in this order they get a vaccine or fall ill (no pattern to be seen)
const ORDER = [7, 18, 2, 13, 21, 5, 10, 16, 0, 23, 12, 4, 19, 8, 15, 1, 22, 11, 6, 17, 3, 20, 9, 14]
const MOONS = ['new Moon', 'half Moon (waxing)', 'full Moon', 'half Moon (waning)']
const planetTemp = (s: LabState) => 278 / Math.sqrt(s.dist) - 273 + s.air ** 3 * 450
const sunPower = (s: LabState) => [1, 0.35, 1 + 6.5 * Math.exp(-(((s.spot - 60) / 8) ** 2))][s.mirror]

// the Moon as we see it: a = its angle round the Earth (0 = new, 180 = full), lit from the right while waxing
const moonShape = (a: number, r: number) => {
  const k = Math.cos(rad(a))
  const right = a <= 180
  return `M 0 ${-r} A ${r} ${r} 0 0 ${right ? 1 : 0} 0 ${r} A ${Math.abs(k) * r} ${r} 0 0 ${(k > 0) === right ? 0 : 1} 0 ${-r} Z`
}

export const LABS_8: BookMission[] = [
  // ---------- 2. The Invisible Living World ----------
  lab(8, {
    id: 'b8-yeastgas',
    title: 'Who blows up the balloon?',
    part: ['Balloon switch', '🎈', 'A balloon on a bottle. When it is big enough, it presses two strips together.'],
    out: { kind: 'lamp', color: 'green', what: 'somebody is alive in there' },
    problem: 'A spoon of brown powder, some sugar, water, and a balloon on top. Nobody blows, and still the balloon grows. Who is in the bottle?',
    guess: ['warm water makes the balloon grow. What will nearly boiling water do?', ['Make it grow even faster', 'Nothing: the powder dies', 'Make it burst'], 1, 'The powder is yeast: millions of tiny living beings. They love it warm, but boiling water kills them. Dead yeast makes no gas, never again.'],
    start: { temp: 8, sugar: 1, gas: 0, alive: 1, waited: 0, fresh: 0, was: 0 },
    controls: [
      { kind: 'slide', key: 'temp', label: '🌡️ Water', min: 5, max: 95, step: 1, ends: ['ice cold', 'boiling'] },
      { kind: 'toggle', key: 'sugar', label: '🍬 No sugar', on: '🍬 With sugar' },
      { kind: 'tap', key: 'fresh', label: '🔄 Fresh yeast, empty balloon' },
    ],
    step: (s, dt) => {
      if (s.fresh !== s.was) return { was: s.fresh, gas: 0, alive: 1, waited: 0 }
      const alive = s.temp > 58 ? Math.max(0, s.alive - dt * 0.8) : s.alive
      const like = Math.exp(-(((s.temp - 37) / 11) ** 2))
      return { alive, waited: s.waited + dt, gas: Math.min(1, s.gas + dt * 0.35 * like * alive * s.sugar) }
    },
    wire: (s) => contact(s.gas > 0.7),
    say: (s, v) =>
      s.alive < 0.1 ? 'It was too hot: the yeast is dead. Warm water does not help any more. Only fresh yeast will.'
      : v.on ? 'The balloon is full of carbon dioxide. Tiny living beings have filled it, all by breathing!'
      : !s.sugar ? 'They are awake, but hungry. Without sugar no gas.' : s.temp < 20 ? `${s.temp} °C: too cold. The yeast is asleep.` : s.temp > 52 ? 'Hot! The cells start to die…' : `${s.temp} °C: they wake up, eat sugar and bubble.`,
    draw: (s, v) => {
      const r = 8 + s.gas * 27
      const busy = Math.exp(-(((s.temp - 37) / 11) ** 2)) * s.alive * s.sugar
      return (
        <>
          <Place is="lab" floor={212} />
          <ellipse cx={110} cy={82 - r} rx={r} ry={r * 1.15} fill="#f43f5e" stroke="#9f1239" strokeWidth={2} opacity={0.9} />
          <path d="M 98 82 H 122 V 110 Q 150 125 150 150 V 208 H 70 V 150 Q 70 125 98 110 Z" fill="#e0f2fe" stroke="#475569" strokeWidth={3} />
          <path d="M 73 155 H 147 V 205 H 73 Z" fill={s.temp > 58 ? '#fca5a5' : s.temp < 20 ? '#bfdbfe' : '#fde68a'} />
          {v.running && busy > 0.1 && [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={85 + ((i * 23) % 50)} cy={205 - ((s.t * 45 * busy + i * 22) % 95)} r={3} fill="#fff" stroke="#64748b" />)}
          <Line path={[[165, 22], [165 - (s.gas > 0.7 ? 14 : 0), 60]]} color="#b45309" w={5} />
          <Line path={[[182, 22], [s.gas > 0.7 ? 160 : 182, 60]]} color="#b45309" w={5} />
          {/* under the microscope */}
          <circle cx={305} cy={120} r={76} fill="#fefce8" stroke="#334155" strokeWidth={6} />
          <T x={305} y={30}>under the microscope</T>
          {[[275, 95], [325, 85], [300, 130], [345, 125], [270, 150], [325, 165]].map(([x, y], i) => {
            const w = v.running ? Math.sin(s.t * 4 * busy + i) * 3 * busy : 0
            return (
              <g key={i} transform={`translate(${x + w} ${y})`}>
                <ellipse rx={15} ry={12} fill={s.alive < 0.1 ? '#a8a29e' : '#fcd34d'} stroke="#92400e" strokeWidth={2} />
                {s.alive >= 0.1 && <ellipse cx={14} cy={-8} rx={5 + busy * 3} ry={4 + busy * 3} fill="#fde68a" stroke="#92400e" strokeWidth={1.5} />}
                {s.alive < 0.1 ? <T x={0} y={4} size={11}>× ×</T> : <circle r={3.5} fill="#92400e" />}
              </g>
            )
          })}
          <Tag x={110} y={226}>{`${s.temp} °C`}</Tag>
        </>
      )
    },
    tests: [
      ['Cold water: nothing happens', 'keep it below 15 °C, with sugar, and wait 3 seconds.', (s, v) => !v.on && s.temp < 15 && s.sugar === 1 && s.waited > 3 && s.gas < 0.1],
      ['Let the yeast fill the balloon', 'find the water they like best. Think of your own body.', (s, v) => v.on && s.alive > 0.5],
      ['Boil it, then give the best water again', 'make it boiling hot, go back to warm water and take an empty balloon only if you must. Does it ever grow again?', (s) => s.alive < 0.1 && s.temp < 50],
    ],
    explore: ['Take the sugar away. What do the yeast cells do?', 'Why does bread dough rise faster in summer?', 'Curd is made by bacteria in warm milk. Why must the milk not be hot?'],
    learn: [
      ['Too small to see, but very busy', 'Yeast is a microorganism, a fungus of a single cell. It eats sugar and gives off carbon dioxide. These bubbles make bread and idli batter soft.', { temp: 37, gas: 0.8 }],
      ['Today: tiny factories', 'Microorganisms make curd, bread, medicine, even insulin for people with diabetes. They turn kitchen waste into biogas for cooking. Only a few kinds make us ill.', { temp: 37, gas: 0.5 }],
    ],
    ask: ['Why does dough with yeast rise?', ['The yeast cells get very big', 'The yeast makes carbon dioxide bubbles', 'The flour gets warm'], 1, 'The gas is caught in the dough and blows it up like thousands of small balloons.'],
    play: [{ secs: 3.5 }, { temp: 37, secs: 3 }, { temp: 90, secs: 2 }, { temp: 37 }],
  }),

  // ---------- 3. Health: The Ultimate Treasure ----------
  lab(8, {
    id: 'b8-outbreak',
    title: 'Stop the outbreak',
    part: ['Hospital beds', '🏥', 'The village hospital. When too many people are ill at the same time, it closes its alarm loop.'],
    out: { kind: 'bell', what: 'no bed is free' },
    problem: 'A traveller brings a germ to a village. Old Meera is allergic and cannot get the vaccine. Can the others protect her?',
    guess: ['must every single person have the vaccine, so that the illness cannot spread?', ['Yes, 100 of 100', 'No, but most people', 'No, half is always enough'], 1, 'The germ needs somebody who can catch it. If most people around are protected, it meets a wall on every side and dies out. So they also protect babies and people like Meera.'],
    start: { vac: 0, ill: 0, ever: 0, days: 0, germ: 0, was: 0, worst: 0 },
    controls: [
      { kind: 'slide', key: 'vac', label: '💉 How many get the vaccine, before the germ comes?', min: 0, max: 0.95, step: 0.05, ends: ['nobody', 'nearly all'] },
      { kind: 'tap', key: 'germ', label: '🧳 A traveller brings the germ' },
    ],
    step: (s, dt) => {
      if (s.germ !== s.was) return { was: s.germ, ill: 0.04, ever: 0.04, days: 0, worst: 0.04 }
      if (!s.germ) return {}
      const caught = 4 * Math.max(0, 1 - s.vac - s.ever) * s.ill * dt * 1.2
      const ill = s.ill + caught - s.ill * dt * 1.2
      return { ill, ever: s.ever + caught, days: s.days + dt * 5, worst: Math.max(s.worst, ill) }
    },
    wire: (s) => contact(s.ill > 0.1),
    say: (s, v) => {
      const sick = Math.max(1, Math.round(s.ever * 24))
      return !s.germ ? 'The village is healthy. Decide about the vaccine, then let the traveller come.' : v.on ? '🚨 Too many are ill at once. No bed is free!' : s.days < 18 ? `Day ${Math.floor(s.days)}: the germ looks for somebody to jump to…` : s.ever < 0.13 ? `Day ${Math.floor(s.days)}: it is over. Only ${sick} of 24 fell ill. The germ found nobody. Meera is safe!` : `Day ${Math.floor(s.days)}: ${sick} of 24 people were ill. Try it with more vaccines.`
    },
    draw: (s, v) => {
      const vac = Math.round(s.vac * 24)
      const ever = Math.round(s.ever * 24)
      const ill = Math.round(s.ill * 24 + 0.3)
      return (
        <>
          <Place is="day" floor={60} />
          <E e="🏥" x={360} y={42} size={42} />
          <E e="🏠" x={40} y={42} size={34} />
          {ORDER.map((n, i) => {
            const x = 38 + (n % 8) * 40
            const y = 90 + Math.floor(n / 8) * 48
            const meera = i === 23
            const k = 23 - i // the germ starts from the other end (Meera last but protected by the wall)
            const was = !meera && i >= vac && k <= ever && ever > 0
            const now = was && k > ever - ill && s.germ > 0
            return (
              <g key={n}>
                {i < vac && <circle cx={x} cy={y} r={19} fill="#86efac" stroke="#16a34a" strokeWidth={2} />}
                {now && [0, 1, 2].map((q) => <circle key={q} cx={x + Math.cos(s.t * 3 + q * 2) * 20} cy={y + Math.sin(s.t * 3 + q * 2) * 20} r={2.5} fill="#dc2626" />)}
                <E e={meera ? (s.ever > 0.6 ? '🤒' : '👵') : now ? '🤒' : was ? '😮' : '🙂'} x={x} y={y} size={26} />
              </g>
            )
          })}
          <T x={38 + (14 % 8) * 40} y={162} size={10}>Meera</T>
          <Bar x={130} y={35} w={130} value={s.ill / 0.4} color={v.on ? '#dc2626' : '#f59e0b'} label={`ill now: ${s.germ ? ill : 0} of 24`} />
          <Tag x={355} y={110}>{`day ${Math.min(99, Math.floor(s.days))}`}</Tag>
        </>
      )
    },
    model: 'Real illnesses spread in different ways. Very catching ones like measles need about 95 of 100 people with a vaccine.',
    tests: [
      ['No vaccine: watch the hospital', 'leave the slider at nobody and let the traveller come.', (s, v) => v.on && s.vac < 0.1],
      ['Stop the germ with vaccines', 'give more vaccines, let the traveller come again, and wait until day 18. Nearly nobody may fall ill.', (s, v) => !v.on && s.germ > 0 && s.days > 18 && s.ever < 0.13],
    ],
    explore: ['Find the smallest number of vaccines that still protects Meera.', 'Try half. The hospital may manage, but how many were ill?', 'Which other things slow a germ down? Think of soap, masks and open windows.'],
    learn: [
      ['How vaccines work', 'A vaccine shows your body a weak or harmless piece of the germ. The body learns to fight it and remembers. When the real germ comes, it is ready.', { vac: 0.8, germ: 1, was: 1, days: 20 }],
      ['Today: a disease that is gone', 'Smallpox killed millions, until vaccines wiped it out in 1980. India has been free of polio since 2014. Two drops for every child made it possible.', { vac: 0.4, germ: 1, was: 1, ill: 0.2, ever: 0.3, days: 7 }],
    ],
    ask: ['Why is Meera safe, although she has no vaccine?', ['She is old', 'The germ cannot reach her, because most others are protected', 'She is lucky'], 1, 'This is called herd immunity: the group protects the few who cannot get a vaccine.'],
    play: [{ germ: 1, secs: 6 }, { vac: 0.8, germ: 2, secs: 5 }],
  }),

  // ---------- 4. Electricity: Magnetic and Heating Effects ----------
  lab(8, {
    id: 'b8-lemon',
    title: 'Lemon power station',
    part: ['Lemon battery', '🍋', 'A row of lemons. Two pieces of metal stick in each one. It makes electricity itself.'],
    cell: true,
    out: { kind: 'lamp', color: 'red', ohms: 0 },
    problem: 'The power is out, and all batteries are empty. In the kitchen you find lemons, copper wire and iron nails. Can a lemon light a lamp?',
    guess: ['where does the electricity of a lemon battery come from?', ['The lemon is full of electricity', 'Two different metals react in the sour juice', 'From the sun that ripened the lemon'], 1, 'The juice attacks one metal more than the other, and that pushes the charges around. The metal is slowly used up, not the lemon. Two pieces of the same metal give nothing!'],
    start: { n: 1, metal: 0 },
    controls: [
      { kind: 'slide', key: 'n', label: '🍋 How many lemons in a row?', min: 1, max: 6, step: 1, ends: ['1', '6'] },
      { kind: 'pick', key: 'metal', label: 'Which metals stick in every lemon?', options: METALS },
    ],
    wire: (s) => ({ ohms: 90 * s.n, volts: LEMON_V[s.metal] * s.n }),
    say: (s, v) => {
      const V = (LEMON_V[s.metal] * s.n).toFixed(1)
      return s.metal === 1 ? 'Two times copper: 0 volts. The juice attacks both the same, so nobody pushes.' : v.on ? `${V} volts. Light from lemons! 🍋💡` : `${V} volts. The red LED needs about 2 volts. One lemon pushes too little, but lemons in a row add up.`
    },
    draw: (s, v) => {
      const xs = Array.from({ length: s.n }, (_, i) => 200 - (s.n - 1) * 30 + i * 60)
      return (
        <>
          <Place is="room" floor={205} />
          {xs.map((x, i) => (
            <g key={i}>
              <ellipse cx={x} cy={165} rx={26} ry={22} fill="#fde047" stroke="#a16207" strokeWidth={3} />
              <ellipse cx={x} cy={165} rx={18} ry={15} fill="#fef9c3" />
              <rect x={x - 13} y={118} width={6} height={52} rx={2} fill={s.metal === 1 ? '#ea580c' : s.metal ? '#cbd5e1' : '#64748b'} stroke="#1e293b" strokeWidth={1} />
              <rect x={x + 7} y={118} width={6} height={52} rx={2} fill="#ea580c" stroke="#1e293b" strokeWidth={1} />
              {v.running && s.metal !== 1 && <Crowd x={x - 14} y={160} w={28} h={18} n={4} t={s.t} wild={3} color="#22c55e" r={3} sign="+" />}
              {i < s.n - 1 && <Line path={[[x + 10, 118], [x + 10, 108], [x + 47, 108], [x + 47, 118]]} color="#16a34a" w={3} />}
            </g>
          ))}
          <Line path={[[xs[0] - 10, 118], [xs[0] - 10, 55], [185, 55]]} color="#111827" w={3} />
          <Line path={[[xs[s.n - 1] + 10, 118], [xs[s.n - 1] + 10, 55], [215, 55]]} color="#dc2626" w={3} />
          {v.on && <Flow path={[[xs[s.n - 1] + 10, 118], [xs[s.n - 1] + 10, 55], [200, 55], [xs[0] - 10, 55], [xs[0] - 10, 118]]} t={s.t} n={9} speed={0.25} />}
          <Lamp x={200} y={45} on={v.on} color="#f87171" r={15} />
          <Bar x={290} y={30} w={95} value={(LEMON_V[s.metal] * s.n) / 4} color="#f59e0b" label={`${(LEMON_V[s.metal] * s.n).toFixed(1)} volts`} />
        </>
      )
    },
    model: 'Real lemons push very little current. Use a small red LED or a clock, and never eat the lemons afterwards: there is metal in them.',
    tests: [
      ['Light the lamp with copper and iron', 'one lemon is not enough. Add more in a row.', (s, v) => v.on && s.metal === 0],
      ['The same metal twice: nothing', 'use 5 or 6 lemons, but copper and copper.', (s, v) => !v.on && s.metal === 1 && s.n >= 5],
      ['Light it with as few lemons as you can', 'a better pair of metals needs fewer lemons. Can you do it with 3?', (s, v) => v.on && s.n <= 3],
    ],
    explore: ['Would a potato work? Or a glass of salt water? What do they have in common with a lemon?', 'Turn the LED round. Why does it stay dark?', 'A dry cell has zinc, carbon and a paste inside. Which part does the job of the lemon?'],
    learn: [
      ['Two metals and something wet', 'A cell needs two different metals (electrodes) and a liquid that conducts (electrolyte). Chemical energy turns into electrical energy. When a metal is used up, the cell is dead.', { n: 5, metal: 0 }],
      ['Today: batteries that can go back', 'Alessandro Volta built the first battery in 1800, after an idea that began with a frog’s leg. The battery in your phone can be recharged: electricity pushes the chemistry backwards, hundreds of times.', { n: 3, metal: 2 }],
    ],
    ask: ['What does a simple cell need?', ['Two pieces of the same metal', 'Two different metals in a liquid that conducts', 'A magnet'], 1, 'The difference between the metals makes the push.'],
    play: [{ n: 5 }, { metal: 1, n: 6 }, { metal: 2, n: 3 }],
  }),

  // ---------- 5. Exploring Forces ----------
  lab(8, {
    id: 'b8-quake',
    title: 'Earthquake alarm',
    part: ['Hanging ball', '⚖️', 'A heavy metal ball on a string inside a metal ring. When the ball and the ring touch, the loop is closed.'],
    out: { kind: 'bell', what: 'earthquake!' },
    problem: 'In an earthquake, every second counts. Build an alarm that rings when the ground shakes hard, but sleeps on when only a truck drives by.',
    guess: ['the ground suddenly jumps to the left. What does the heavy hanging ball do in the first moment?', ['It jumps left too', 'It stays where it is', 'It jumps right'], 1, 'No force pushes the ball sideways, so it stays in its place. The house moves, the ring moves, and the ring bumps into the ball!'],
    start: { quake: 0, truck: 0, gap: 4, sway: 0 },
    controls: [
      { kind: 'slide', key: 'gap', label: '⭕ Size of the ring', min: 2, max: 40, step: 1, ends: ['narrow', 'wide'] },
      { kind: 'hold', key: 'truck', label: '🚚 Hold: a truck drives by', on: '🚚 Rrrrr… the floor trembles' },
      { kind: 'hold', key: 'quake', label: '🌍 Hold: earthquake!', on: '🌍 The ground is shaking!' },
    ],
    step: (s, dt) => ({ sway: s.sway + ((s.quake ? 26 : s.truck ? 7 : 0) - s.sway) * Math.min(1, dt * 6) }),
    wire: (s) => contact(s.sway > s.gap),
    say: (s, v) =>
      v.on ? (s.quake ? '🚨 The ring hits the ball: EARTHQUAKE! Drop, cover, hold on!' : 'It rings, but it was only a truck. A false alarm! Make the ring wider.')
      : s.quake ? 'The ground shakes hard and nothing rings! The ring is too wide.' : s.truck ? 'The floor trembles a little. The alarm sleeps on: good.' : 'All is calm. Gravity pulls the ball straight down.',
    draw: (s, v) => {
      const g = v.running ? Math.sin(s.t * 13) * s.sway : 0
      const X = 150 + g
      return (
        <>
          <Place is="room" floor={240} />
          <g transform={`translate(${g} 0)`}>
            <rect x={-60} y={205} width={520} height={40} fill="#a16207" />
            <Line path={[[70, 205], [70, 30], [230, 30], [230, 205]]} color="#78350f" w={12} />
            <ellipse cx={150} cy={150} rx={14 + s.gap} ry={7 + s.gap / 5} fill="none" stroke="#b45309" strokeWidth={6} />
            <Line path={[[150 + 14 + s.gap, 150], [230, 150]]} color="#b45309" w={4} />
            <E e="📺" x={330} y={180} size={40} turn={g / 3} />
            <E e="🖼️" x={330} y={80} size={44} turn={g / 2} />
          </g>
          <Line path={[[X, 34], [150, 138]]} color="#1e293b" w={2.5} />
          <circle cx={150} cy={150} r={14} fill="#94a3b8" stroke="#1e293b" strokeWidth={2.5} />
          {v.on && <E e="💥" x={150 + Math.sign(g || 1) * 18} y={150} size={18} />}
          <Arrow from={[150, 168]} to={[150, 200]} color="#7c3aed" />
          <T x={192} y={190} size={11} color="#7c3aed">gravity</T>
          {s.truck === 1 && <E e="🚚" x={400 - ((s.t * 120) % 440)} y={222} size={34} />}
        </>
      )
    },
    tests: [
      ['Ring the alarm with an earthquake', 'hold the earthquake button.', (s, v) => v.on && s.quake === 1],
      ['Let the truck pass without alarm', 'make the ring wider, then let the truck drive by.', (s, v) => !v.on && s.truck === 1 && s.sway > 6 && s.gap < 25],
      ['It must still feel a real earthquake', 'do not touch the ring. Shake again!', (s, v) => v.on && s.quake === 1 && s.gap > 7],
    ],
    explore: ['What happens with a very wide ring? Why is that dangerous?', 'The ball hangs straight down at rest. Which force pulls it, and which one holds it?', 'What should you do in an earthquake at school? Look at your school’s plan.'],
    learn: [
      ['Forces change how things move', 'A force is a push or a pull. Without a force, a thing at rest stays at rest. The string pulls the ball up, and gravity pulls it down: both are equal, so it hangs still.', { gap: 12 }],
      ['Today: your phone feels earthquakes', 'A tiny weight on springs sits inside every phone. When many phones in one town shake at once, a warning goes out, and people farther away get some seconds to hide.', { gap: 12, quake: 1, sway: 26 }],
    ],
    ask: ['Which force acts without touching?', ['Friction', 'Gravity', 'A push with the hand'], 1, 'Gravity, magnets and electric charges act from a distance.'],
    play: [{ quake: 1 }, { quake: 0 }, { gap: 14, truck: 1 }, { truck: 0 }, { quake: 1 }],
  }),

  // ---------- 6. Pressure, Winds, Storms, and Cyclones ----------
  lab(8, {
    id: 'b8-lightning',
    title: 'Where is it safe?',
    part: ['Danger meter', '⚡', 'A sensor that feels if the lightning reaches the place where you are.'],
    out: { kind: 'bell', what: 'danger!' },
    problem: 'You are playing cricket. The sky turns black, and thunder rolls. The field is open, there is one tall tree, a parked car and a house. Run! But where?',
    guess: ['which place is the most dangerous?', ['In the car', 'Under the tall tree', 'In the house'], 1, 'Lightning likes tall things, and from the tree it can jump to you. In a closed car the current runs around you through the metal body, not through you.'],
    start: { spot: 0, rod: 0, charge: 0, flash: 0, hits: 0, last: 0, was: 0 },
    controls: [
      { kind: 'pick', key: 'spot', label: 'Where do you go?', options: SPOTS },
      { kind: 'toggle', key: 'rod', label: '🔱 Put a lightning rod on the house', on: '🔱 The house has a lightning rod' },
    ],
    step: (s, dt) => {
      if (s.spot !== s.last || s.rod !== s.was) return { last: s.spot, was: s.rod, charge: 0, flash: 0, hits: 0 }
      if (s.flash > 0) return { flash: Math.max(0, s.flash - dt) }
      return s.charge >= 1 ? { charge: 0, flash: 0.6, hits: s.hits + 1 } : { charge: s.charge + dt * 0.5 }
    },
    wire: (s) => contact(s.flash > 0 && s.spot === 0),
    say: (s) =>
      s.flash > 0
        ? s.spot === 0 ? '⚡ CRACK! It hit the tree, and it jumped over to you. Never stand under a tall tree!' : s.spot === 1 ? '⚡ It hit the car! The current ran through the metal skin into the ground. Inside, you feel nothing.' : s.rod ? '⚡ The rod caught it and led it safely into the ground.' : '⚡ It hit the house! You are safer inside, but the roof is damaged. A rod would help.'
        : s.hits ? 'The cloud is loading up again. Did your place protect you?' : 'Inside the cloud, ice rubs on ice. Plus gathers on top, minus below. The tension grows…',
    draw: (s, v) => {
      const X = [85, 215, 330][s.spot]
      const Y = [118, 172, s.rod ? 88 : 118][s.spot]
      return (
        <>
          <Place is="storm" floor={205} />
          {s.flash > 0 && <rect width={400} height={240} fill="#fff" opacity={0.3 + Math.sin(s.t * 60) * 0.12} />}
          {[60, 130, 200, 270, 340].map((x, i) => <ellipse key={x} cx={x} cy={34 + (i % 2) * 6} rx={56} ry={26} fill="#1e293b" />)}
          {v.running && <><Crowd x={40} y={12} w={320} h={16} n={14} t={s.t} wild={3} color="#ef4444" r={5} sign="+" /><Crowd x={40} y={42} w={320} h={18} n={Math.round(4 + s.charge * 14)} t={s.t} wild={3} color="#2563eb" r={5} sign="−" /></>}
          <E e="🌳" x={85} y={158} size={100} />
          <E e="🚗" x={215} y={188} size={46} />
          <E e="🏠" x={330} y={168} size={84} />
          {s.rod === 1 && <Line path={[[330, 88], [330, 128], [374, 150], [374, 220]]} color="#f59e0b" w={4} />}
          {s.flash > 0 && <polyline points={`${X + 20},62 ${X - 8},${62 + (Y - 62) * 0.35} ${X + 12},${62 + (Y - 62) * 0.6} ${X},${Y}`} fill="none" stroke="#fef08a" strokeWidth={6} strokeLinejoin="round" />}
          {s.flash > 0 && s.spot === 0 && <polyline points="85,150 100,170 112,180" fill="none" stroke="#fef08a" strokeWidth={4} />}
          {s.flash > 0 && s.spot === 2 && s.rod === 1 && <Flow path={[[330, 88], [330, 128], [374, 150], [374, 225]]} t={s.t} n={8} speed={2} color="#fef08a" />}
          <E e={s.flash > 0 && s.spot === 0 ? '😵' : '🙂'} x={[120, 214, 330][s.spot]} y={[190, 176, 182][s.spot]} size={s.spot === 1 ? 16 : 26} />
          {v.running && [0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Line key={i} path={[[20 + i * 50, 70 + ((s.t * 220 + i * 47) % 130)], [17 + i * 50, 82 + ((s.t * 220 + i * 47) % 130)]]} color="#bae6fd" w={2} />)}
        </>
      )
    },
    model: 'In a real storm lightning can strike anywhere, and you cannot test a place. Go inside as soon as you hear thunder.',
    tests: [
      ['See why the tree is the wrong place', 'stay under the tree until the lightning comes.', (s, v) => v.on && s.spot === 0],
      ['Find out what a closed car does', 'sit in the car and wait for the flash.', (s, v) => !v.on && s.spot === 1 && s.hits > 0],
      ['Protect the house too', 'go into the house and give it something that leads the lightning into the ground.', (s, v) => !v.on && s.spot === 2 && s.rod === 1 && s.hits > 0],
    ],
    explore: ['Count the seconds between flash and thunder and divide by 3: so many kilometres away is the storm.', 'You are far from any house or car. What now? Crouch down low, feet together, away from trees and water.', 'Rub a plastic ruler on dry hair and hold it near paper bits. The same kind of charge as in the cloud!'],
    learn: [
      ['A giant spark', 'In a storm cloud ice and water rub together and separate charges: plus above, minus below. When the tension is too big, the charges jump. That spark is hotter than the surface of the Sun.', { spot: 2, rod: 1, charge: 0.9, last: 2, was: 1 }],
      ['Today: warnings on your phone', 'Lightning kills more than two thousand people in India every year, many of them under trees. The free app “Damini” warns you when lightning comes near.', { spot: 1, charge: 0.6, last: 1 }],
    ],
    ask: ['What does a lightning rod do?', ['It pushes the clouds away', 'It leads the lightning safely into the ground', 'It stores the electricity'], 1, 'A thick metal wire is an easy way down, so the current does not go through the house.'],
    play: [{ secs: 2.4 }, { spot: 1, secs: 3 }, { spot: 2, rod: 1, secs: 3 }],
  }),

  // ---------- 7. Particulate Nature of Matter ----------
  lab(8, {
    id: 'b8-syringe',
    title: 'Squeeze the air',
    part: ['Syringe', '💉', 'A closed syringe without a needle. When the plunger reaches the middle mark, it closes the loop.'],
    out: { kind: 'lamp', color: 'yellow' },
    problem: 'A lorry of ten tonnes rolls on tyres filled with … nothing but air! Why does the air not simply get squashed flat? And why do we not fill them with water?',
    guess: ['you close a syringe full of water with your thumb and push as hard as you can. What happens?', ['It goes halfway in', 'It hardly moves', 'It goes all the way'], 1, 'In water the particles already touch each other. There is no free room between them. In air they are far apart, so you can push them closer together.'],
    start: { fill: 0, push: 0, pos: 0 },
    controls: [
      { kind: 'pick', key: 'fill', label: 'What is in the syringe?', options: ['💨 Air', '💧 Water'] },
      { kind: 'slide', key: 'push', label: '👍 How hard do you push?', min: 0, max: 1, step: 0.05, ends: ['not at all', 'with all your might'] },
    ],
    step: (s, dt) => ({ pos: s.pos + ((s.fill ? s.push * 0.01 : s.push * 0.72) - s.pos) * Math.min(1, dt * 6) }),
    wire: (s) => contact(s.pos > 0.5),
    say: (s, v) =>
      s.fill ? (s.push > 0.6 ? 'You push and push, and it does not move! The particles already touch.' : 'Water: the particles lie close together and slide past each other.')
      : v.on ? 'Half the room, the same number of particles. They bump against the walls twice as often: you feel it push back!' : s.push > 0.1 ? 'It gives way like a spring. Push harder!' : 'Air: few particles, and a lot of empty room between them.',
    draw: (s, v) => {
      const w = 210 * (1 - s.pos)
      const x = 60
      return (
        <>
          <Place is="lab" floor={240} />
          <rect x={x} y={80} width={212} height={84} rx={6} fill="#fff" stroke="#475569" strokeWidth={4} />
          <rect x={x + 2} y={83} width={w} height={78} fill={s.fill ? '#7dd3fc' : '#e0f2fe'} />
          <Crowd x={x + 4} y={84} w={Math.max(20, w - 4)} h={76} n={s.fill ? 84 : 18} t={v.running ? s.t * (s.fill ? 0.7 : 2) : 0} wild={s.fill ? 1.5 : 12} color={s.fill ? '#0284c7' : '#f97316'} r={s.fill ? 5 : 4.5} />
          <rect x={x + w} y={80} width={12} height={84} fill="#334155" />
          <rect x={x + w + 12} y={114} width={90} height={16} fill="#64748b" stroke="#1e293b" strokeWidth={2} />
          <rect x={x + w + 100} y={94} width={10} height={56} rx={3} fill="#334155" />
          <E e="🤛" x={Math.min(380, x + w + 128)} y={122} size={34} />
          <E e="👍" x={38} y={122} size={34} turn={90} />
          <Line path={[[x + 105, 60], [x + 105, 78]]} color="#dc2626" w={4} />
          <T x={x + 105} y={52} color="#dc2626">half</T>
          <Bar x={40} y={205} w={130} value={s.fill ? s.push : s.pos / 0.72} color="#7c3aed" label="it pushes back" />
          <T x={285} y={210} size={13}>{s.fill ? 'no room between them' : 'lots of room between them'}</T>
        </>
      )
    },
    tests: [
      ['Squeeze the air to half its size', 'push the plunger with the slider.', (s, v) => v.on && s.fill === 0],
      ['Let go and watch', 'take your force away. What does the air do?', (s, v) => !v.on && s.fill === 0 && s.push < 0.1 && s.pos < 0.1],
      ['Try the same with water, with all your might', 'fill it with water and push as hard as you can.', (s, v) => !v.on && s.fill === 1 && s.push > 0.9],
    ],
    explore: ['Why is an air-filled ball bouncy, and a water-filled one not?', 'Do it for real with a syringe without a needle and your thumb.', 'The smell of an incense stick reaches every corner. What do the particles do?'],
    learn: [
      ['Everything is made of particles', 'In a solid they sit tight in their place. In a liquid they touch, but slide around. In a gas they are far apart and fly everywhere. So only a gas can be squeezed a lot.', { fill: 0, push: 0.3, pos: 0.2 }],
      ['Today: air as a spring, water as a hand', 'Bus doors and tyres use squeezed air. Car brakes use a liquid: because it cannot be squeezed, the push of your foot reaches all four wheels at once.', { fill: 1, push: 1 }],
    ],
    ask: ['Why can you squeeze a gas, but not a liquid?', ['Gas particles are softer', 'There is a lot of empty room between gas particles', 'A gas has no particles'], 1, 'You do not squash the particles. You only bring them closer together.'],
    play: [{ push: 1 }, { push: 0 }, { fill: 1, push: 1 }],
  }),

  // ---------- 8. Nature of Matter: Elements, Compounds, and Mixtures ----------
  lab(8, {
    id: 'b8-split',
    title: 'Split water in two',
    part: ['Water tank', '💧', 'A tank with water. Two metal rods bring the current in and out, with a tube over each one.'],
    out: { kind: 'lamp', color: 'green', what: 'current flows' },
    problem: 'Rockets fly with hydrogen. But there is no hydrogen mine. It hides in the most common thing on Earth: water. How do you get it out?',
    guess: ['two tubes collect two gases. How much of each?', ['Both the same', 'Twice as much hydrogen as oxygen', 'Twice as much oxygen'], 1, 'Every water particle is H₂O: two hydrogen atoms and one oxygen atom. So you always get two parts hydrogen and one part oxygen. The formula, right before your eyes!'],
    start: { acid: 0, h: 0, o: 0, test: 0 },
    controls: [
      { kind: 'toggle', key: 'acid', label: '🧪 Add a few drops of dilute acid', on: '🧪 A few drops of dilute acid are in' },
      { kind: 'pick', key: 'test', label: '🔥 Hold a burning stick to …', options: ['Nothing', 'the fuller tube', 'the other tube'] },
    ],
    step: (s, dt, p) => {
      if (s.test) return {}
      const g = p.amps * 9 * dt
      return { h: Math.min(1, s.h + g), o: Math.min(0.5, s.o + g / 2) }
    },
    wire: (s) => ({ ohms: s.acid ? 60 : OPEN }),
    say: (s, v) =>
      s.test === 1 ? (s.h > 0.3 ? 'POP! 💥 A small bang: this is hydrogen. It burns, and what forms? Water!' : 'There is too little gas in the tube. Collect more first.')
      : s.test === 2 ? (s.o > 0.15 ? 'The flame gets bigger and brighter: this is oxygen. It does not burn itself, it helps burning.' : 'There is too little gas in the tube. Collect more first.')
      : !s.acid ? 'Pure water hardly conducts. No current, no bubbles.' : v.on ? `Bubbles! The current pulls the water apart. Left ${(s.h * 100).toFixed(0)}, right ${(s.o * 100).toFixed(0)}.` : 'Ready. Press Start.',
    draw: (s, v) => {
      const tube = (x: number, g: number, n: string, c: string) => (
        <g>
          <rect x={x} y={50} width={36} height={130} rx={14} fill="#7dd3fc" stroke="#475569" strokeWidth={3} />
          <rect x={x + 2} y={52} width={32} height={g * 110} rx={12} fill="#f8fafc" />
          <T x={x + 18} y={40} size={14} color={c}>{n}</T>
          {v.on && [0, 1, 2, 3].map((i) => <circle key={i} cx={x + 10 + ((i * 9) % 18)} cy={175 - ((s.t * 70 + i * 28) % (120 - g * 105))} r={n === 'H₂' ? 4 : 3} fill="#fff" stroke="#0369a1" opacity={n === 'H₂' || i % 2 ? 1 : 0} />)}
        </g>
      )
      const X = s.test === 1 ? 128 : 248
      return (
        <>
          <Place is="lab" floor={222} />
          <Glass x={80} y={110} w={240} h={108} level={0.85} color="#bae6fd" />
          {tube(110, s.h, 'H₂', '#1d4ed8')}
          {tube(230, s.o, 'O₂', '#be123c')}
          <rect x={124} y={170} width={8} height={40} fill="#334155" />
          <rect x={244} y={170} width={8} height={40} fill="#334155" />
          <T x={146} y={206} size={16}>−</T>
          <T x={232} y={206} size={16}>+</T>
          {s.acid === 1 && v.on && <><Flow path={[[240, 196], [136, 196]]} t={s.t} n={3} speed={0.3} color="#2563eb" r={6} sign="+" /><Flow path={[[136, 184], [240, 184]]} t={s.t} n={3} speed={0.3} color="#f43f5e" r={6} sign="−" /></>}
          {s.test > 0 && <><Line path={[[X + 55, 8], [X + 8, 30]]} color="#92400e" w={5} /><E e={s.test === 1 && s.h > 0.3 ? '💥' : '🔥'} x={X} y={32} size={s.test === 2 && s.o > 0.15 ? 40 + Math.sin(s.t * 12) * 4 : s.test === 1 && s.h > 0.3 ? 40 : 18} /></>}
          {/* one water particle */}
          <g transform="translate(360 70)"><circle r={15} fill="#f43f5e" stroke="#1e293b" /><circle cx={-14} cy={13} r={9} fill="#fff" stroke="#1e293b" /><circle cx={14} cy={13} r={9} fill="#fff" stroke="#1e293b" /><T x={0} y={5} color="#fff">O</T><T x={-14} y={17} size={10}>H</T><T x={14} y={17} size={10}>H</T><T x={0} y={42}>water</T></g>
        </>
      )
    },
    model: 'Hydrogen can explode. Do this only with your teacher, with a small battery, never with the socket in the wall.',
    tests: [
      ['Make the water conduct', 'pure water does not let the current through. What can you add?', (s, v) => v.on && s.acid === 1],
      ['Collect the gases and compare', 'wait until the left tube is more than half full. How full is the other one?', (s) => s.h > 0.55 && s.test === 0],
      ['Find the hydrogen with fire', 'hold the burning stick to the fuller tube.', (s) => s.test === 1 && s.h > 0.3],
      ['Find the oxygen with fire', 'now the other tube. What does the flame do?', (s) => s.test === 2 && s.o > 0.15],
    ],
    explore: ['Hydrogen burns, oxygen helps burning. But water puts fire out! What does that tell you about compounds?', 'Why is the amount of hydrogen always double, never 1.7 times?', 'How could solar power and water together make fuel for a bus?'],
    learn: [
      ['A compound is something new', 'Water is made of two elements, hydrogen and oxygen, always two to one. But it behaves like neither of them. You cannot separate it with a sieve. It takes energy to pull it apart.', { acid: 1, h: 0.6, o: 0.3 }],
      ['Today: green hydrogen', 'With electricity from sun and wind we can split water and store the hydrogen. Buses and steel works can use it, and the only exhaust is water. India is building big plants for it.', { acid: 1, h: 0.9, o: 0.45, test: 1 }],
    ],
    ask: ['Water is …', ['an element', 'a mixture of two gases', 'a compound of hydrogen and oxygen'], 2, 'The two elements are joined chemically, always in the same proportion.'],
    play: [{ acid: 1, secs: 5 }, { test: 1 }, { test: 2 }],
  }),
  lab(8, {
    id: 'b8-sulphide',
    title: 'The iron that vanished',
    part: ['Magnet arm', '🧲', 'A magnet on a light arm. When it lifts iron, the arm tips and closes the loop.'],
    out: { kind: 'lamp', color: 'red', what: 'iron found' },
    problem: 'Grey iron powder and yellow sulphur powder lie in a dish. A magnet picks out the iron easily. Then you heat the dish, and something strange happens …',
    guess: ['you heat iron and sulphur until they glow. Can the magnet still pull the iron out?', ['Yes, iron stays iron', 'No, a new substance was made', 'Yes, but more slowly'], 1, 'Iron and sulphur have joined to iron sulphide, a compound. It is black, brittle and hardly magnetic. The iron is still in there, but it has lost all its old properties.'],
    start: { heat: 0, hot: 0, joined: 0, magnet: 0, acid: 0, fresh: 0, was: 0 },
    controls: [
      { kind: 'toggle', key: 'magnet', label: '🧲 Bring the magnet down', on: '🧲 The magnet is down' },
      { kind: 'toggle', key: 'heat', label: '🔥 Heat the dish', on: '🔥 The burner is on' },
      { kind: 'toggle', key: 'acid', label: '🧪 Drop dilute acid on it', on: '🧪 Dilute acid is on it' },
      { kind: 'tap', key: 'fresh', label: '🔄 Fresh iron and sulphur' },
    ],
    step: (s, dt) => {
      if (s.fresh !== s.was) return { was: s.fresh, joined: 0, hot: 0, heat: 0, acid: 0, magnet: 0 }
      const hot = clamp(s.hot + (s.heat ? 0.4 : -0.5) * dt)
      return { hot, joined: hot >= 1 ? 1 : s.joined }
    },
    wire: (s) => contact(s.magnet === 1 && !s.joined),
    say: (s, v) =>
      s.acid ? (s.joined ? 'Yuck! 🤢 It smells of rotten eggs: hydrogen sulphide. A new substance reacts in a new way.' : 'Bubbles without a smell: hydrogen, from the iron. The sulphur does nothing.')
      : s.joined ? (s.magnet ? 'Nothing sticks. The black lump is no longer iron and sulphur: it is iron sulphide.' : 'It glowed, and now there is a black, hard lump.')
      : v.on ? 'The iron jumps to the magnet, the yellow sulphur stays. A mixture is easy to separate.' : s.heat ? 'It gets hotter and hotter…' : 'A mixture: you can still see grey grains and yellow grains.',
    draw: (s, v) => {
      const my = s.magnet ? 105 : 50
      const lifted = s.magnet && !s.joined
      return (
        <>
          <Place is="lab" floor={222} />
          <Line path={[[60, 222], [60, 30], [270, 30]]} w={7} />
          <Line path={[[200, 30], [200, my - 10]]} color="#94a3b8" w={4} />
          <Magnet x={200} y={my} w={80} />
          <path d="M 130 168 H 270 L 255 192 H 145 Z" fill="#e2e8f0" stroke="#475569" strokeWidth={3} />
          {s.joined ? (
            <path d="M 150 168 Q 160 144 190 150 Q 215 138 235 152 Q 252 154 250 168 Z" fill="#1c1917" stroke="#57534e" strokeWidth={2} />
          ) : (
            <>
              <Crowd x={145} y={148} w={110} h={20} n={26} t={0} wild={3} color="#fde047" r={4.5} />
              {!lifted && <Crowd x={150} y={150} w={100} h={17} n={18} t={2} wild={5} color="#64748b" r={3.5} />}
              {lifted && <Crowd x={165} y={117} w={70} h={20} n={18} t={v.running ? s.t * 0.4 : 0} wild={2} color="#64748b" r={3.5} />}
            </>
          )}
          {s.hot > 0.5 && <ellipse cx={200} cy={160} rx={56} ry={14} fill="#f97316" opacity={(s.hot - 0.4) * 0.9} />}
          {s.heat === 1 && <><rect x={185} y={212} width={30} height={14} fill="#475569" /><path d={`M 200 212 C 184 ${206 + Math.sin(s.t * 14) * 2} 194 200 200 193 C 208 200 216 206 200 212`} fill="#3b82f6" /></>}
          {s.acid === 1 && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={160 + i * 20} cy={150 - ((s.t * 40 + i * 17) % 60)} r={4} fill={s.joined ? '#a3e635' : '#fff'} stroke="#475569" />)}
          {s.acid === 1 && s.joined === 1 && <E e="🤢" x={320} y={110} size={44} />}
          <Tag x={330} y={190} color={s.joined ? '#d6d3d1' : '#fef9c3'}>{s.joined ? 'iron sulphide' : 'mixture'}</Tag>
        </>
      )
    },
    model: 'The gas with the smell of rotten eggs is poisonous. Only your teacher may show this, in fresh air.',
    tests: [
      ['Pull the iron out of the mixture', 'bring the magnet down.', (_, v) => v.on],
      ['Heat it until it glows, then try the magnet again', 'take the magnet up, heat the dish, then bring the magnet down again.', (s, v) => !v.on && s.joined === 1 && s.magnet === 1],
      ['Prove that it is something new', 'drop dilute acid on the black lump. What do you smell?', (s) => s.joined === 1 && s.acid === 1],
    ],
    explore: ['Take fresh powder and drop the acid on the unheated mixture. What is different?', 'Salt is made of a metal that burns in water and a poisonous gas. Why can we eat it?', 'Is air a mixture or a compound? How could you tell?'],
    learn: [
      ['Mixture or compound?', 'In a mixture every substance keeps its own properties, and you can separate them with simple tools. In a compound they are joined in a fixed proportion and have become something new.', { magnet: 1 }],
      ['Today: new materials', 'All things around you are made of only about a hundred elements, joined in millions of ways. Chemists design new compounds for batteries, medicines and solar cells.', { joined: 1, magnet: 1 }],
    ],
    ask: ['Which one is a compound?', ['Sprout salad', 'Air', 'Iron sulphide'], 2, 'Salad and air are mixtures: their parts are only mixed, not joined.'],
    play: [{ magnet: 1 }, { magnet: 0, heat: 1, secs: 3 }, { heat: 0, magnet: 1 }, { acid: 1 }],
  }),

  // ---------- 9. The Amazing World of Solutes, Solvents, and Solutions ----------
  lab(8, {
    id: 'b8-egg',
    title: 'The egg that rings a bell',
    part: ['Egg bell', '🥚', 'A raw egg in a glass. When it floats up, it pushes two strips together.'],
    out: { kind: 'bell' },
    problem: 'In the Dead Sea you can lie on the water and read a newspaper. Nobody sinks! Teach an egg the same trick.',
    guess: ['a raw egg lies at the bottom. What makes it float up?', ['More water', 'A lot of salt in the water', 'Colder water'], 1, 'Salt makes the water heavier for its size: denser. As soon as the water is denser than the egg, it pushes the egg up. The egg itself did not change at all.'],
    start: { salt: 0, water: 0.5, y: 0 },
    controls: [
      { kind: 'slide', key: 'salt', label: '🧂 Spoons of salt', min: 0, max: 10, step: 1, ends: ['0', '10'] },
      { kind: 'slide', key: 'water', label: '🚰 Water in the glass', min: 0.5, max: 1, step: 0.05, ends: ['half', 'full'] },
    ],
    step: (s, dt) => {
      const floats = 1 + (s.salt / (s.water * 200)) * 1.4 > 1.08
      return { y: clamp(s.y + (floats ? 0.8 : -0.8) * dt) }
    },
    wire: (s) => contact(s.y > 0.95),
    say: (s, v) => {
      const d = 1 + (s.salt / (s.water * 200)) * 1.4
      return v.on ? `DING! The water weighs ${d.toFixed(2)} g per mL, the egg only 1.08. Up it goes!` : s.salt === 0 ? 'Plain water weighs 1.00 g per mL, the egg 1.08. It sinks.' : d > 1.08 ? 'It is rising…' : `The water weighs ${d.toFixed(2)} g per mL now. Still less than the egg.`
    },
    draw: (s, v) => {
      const top = 205 - s.water * 145
      const ey = 185 - s.y * (185 - top - 12) + (s.y > 0.95 ? Math.sin(s.t * 3) * 2 : 0)
      const d = 1 + (s.salt / (s.water * 200)) * 1.4
      return (
        <>
          <Place is="room" floor={212} />
          <Glass x={120} y={40} w={120} h={168} level={(s.water * 145 + 3) / 168} color="#7dd3fc">
            <Crowd x={122} y={top + 4} w={116} h={204 - top} n={s.salt * 7} t={v.running ? s.t * 0.6 : 0} wild={5} color="#fff" r={3} />
          </Glass>
          <ellipse cx={180} cy={ey} rx={24} ry={19} fill="#fff7ed" stroke="#a16207" strokeWidth={3} />
          {s.y > 0.95 && <E e="😎" x={180} y={ey} size={20} />}
          <Line path={[[150, top - 32], [194, top - 28]]} color="#b45309" w={5} />
          <Line path={[[210, top - 14], [172, s.y > 0.95 ? top - 26 : top - 14]]} color="#b45309" w={5} />
          <Arrow from={[260, 190]} to={[260, 190 - (d - 0.9) * 350]} color="#0284c7" />
          <T x={315} y={140} color="#0284c7">water</T>
          <T x={315} y={155} color="#0284c7">pushes up</T>
          <Bar x={285} y={60} w={95} value={(d - 1) / 0.15} color="#0284c7" label={`water ${d.toFixed(2)} g/mL`} />
          <Bar x={285} y={95} w={95} value={0.08 / 0.15} color="#a16207" label="egg 1.08 g/mL" />
        </>
      )
    },
    tests: [
      ['Plain water: the egg stays down', 'look first, without any salt.', (s, v) => !v.on && s.salt === 0 && s.t > 0.5],
      ['Make the egg ring the bell', 'add salt, spoon by spoon.', (_, v) => v.on],
      ['Sink it again without taking salt out', 'you cannot take the salt out with a spoon. What else can you change?', (s, v) => !v.on && s.salt >= 5 && s.y < 0.2],
    ],
    explore: ['What is the smallest number of spoons that works in half a glass? And in a full one?', 'Try it at home with a raw egg. An old egg floats even in plain water. Why?', 'A ship is made of steel, and steel is dense. What is inside the ship that makes it float?'],
    learn: [
      ['Solute, solvent, density', 'Salt (solute) dissolves in water (solvent). The particles of salt fit in between, so the same cup weighs more. Density is the mass of one millilitre.', { salt: 8, y: 1 }],
      ['Today: floating and sinking on purpose', 'Submarines let water into their tanks to dive and blow it out to rise. Ice is less dense than water: it floats, and fish can live in the water below.', { salt: 2 }],
    ],
    ask: ['When does something float in water?', ['When it is small', 'When it is less dense than the water', 'When it is round'], 1, 'Not the weight alone decides, but the weight for the same size.'],
    play: [{ secs: 1 }, { salt: 8, secs: 2 }, { water: 1, secs: 2 }],
  }),

  // ---------- 10. Light: Mirrors and Lenses ----------
  lab(8, {
    id: 'b8-suncatcher',
    title: 'Sun catcher',
    part: ['Solar cell', '☀️', 'A small solar cell in front of a mirror. The more light falls on it, the more it pushes.'],
    cell: true,
    out: { kind: 'motor', what: 'the water pump' },
    problem: 'A farmer has a motor, but only one tiny solar cell. The sunlight on it is too weak. You have three mirrors: a flat one, one like the back of a spoon, and one like the inside of a spoon.',
    guess: ['which mirror can make the sunlight many times stronger at one spot?', ['The flat one', 'The one curved like the inside of a spoon', 'The one curved like the back of a spoon'], 1, 'A concave mirror sends all rays to one point, the focus. There the light of the whole mirror comes together. The back of the spoon spreads the light out.'],
    start: { mirror: 0, spot: 25 },
    controls: [
      { kind: 'pick', key: 'mirror', label: 'Which mirror?', options: ['Flat', 'Convex (back of a spoon)', 'Concave (inside of a spoon)'] },
      { kind: 'slide', key: 'spot', label: '↔️ Distance of the solar cell from the mirror', min: 10, max: 110, step: 1, ends: ['near', 'far'] },
    ],
    wire: (s) => ({ ohms: 12, volts: 0.8 * sunPower(s) }),
    say: (s, v) => {
      const p = sunPower(s)
      return v.on ? `${p.toFixed(1)} times the sunlight on one small cell. The pump runs!` : s.mirror === 2 ? `Light is coming together, but not here: ${p.toFixed(1)} times. Move the cell to where the rays meet.` : s.mirror === 1 ? 'The rays fly apart. Even less light than before.' : 'The flat mirror sends back the same light, no more and no less.'
    },
    draw: (s, v) => {
      const Y = [45, 75, 105, 135, 165, 195]
      const mx = (y: number) => 60 + [0, 1, -1][s.mirror] * (26 - ((y - 120) / 84) ** 2 * 26)
      const cellX = 60 + s.spot * 2.6
      const back = (y: number) => {
        const x = mx(y)
        if (s.mirror === 0) return [400, y]
        const f = 60 + 60 * 2.6
        if (s.mirror === 2) return [400, 120 + ((120 - y) * (400 - f)) / (f - x)]
        return [400, y + ((y - 120) * (400 - x)) / 230]
      }
      return (
        <>
          <Place is="day" floor={222} />
          {Y.map((y) => <Line key={y} path={[[400, y], [mx(y), y]]} color="#fde047" w={3} />)}
          {Y.map((y) => <Line key={`b${y}`} path={[[mx(y), y], back(y)]} color="#f97316" w={2.5} dash="9 5" />)}
          {v.running && Y.map((y) => <Flow key={`f${y}`} path={[[400, y], [mx(y), y], back(y)]} t={s.t} n={3} speed={0.35} color="#fff" r={3} />)}
          <path d={`M ${mx(36)} 36 Q ${60 + [0, 1, -1][s.mirror] * 52} 120 ${mx(204)} 204`} fill="none" stroke="#64748b" strokeWidth={9} />
          {s.mirror === 2 && <circle cx={60 + 156} cy={120} r={12} fill="#fef08a" opacity={0.8} />}
          <rect x={cellX - 5} y={102} width={10} height={36} rx={2} fill="#1e3a8a" stroke="#fff" strokeWidth={1.5} />
          <T x={cellX} y={96} size={11}>cell</T>
          <Bar x={285} y={28} w={100} value={sunPower(s) / 7.5} color="#f59e0b" label={`light × ${sunPower(s).toFixed(1)}`} />
          <E e={v.on ? '💦' : '🌾'} x={360} y={208} size={30} />
        </>
      )
    },
    model: 'Never look into a mirror or lens that collects sunlight, and never leave one in the sun. It can start a fire and blind you.',
    tests: [
      ['Run the pump', 'choose the right mirror, then find the spot where all rays meet.', (_, v) => v.on],
      ['Go past the focus', 'same mirror, but move the cell farther away. What happens to the motor?', (s, v) => !v.on && s.mirror === 2 && s.spot > 80],
      ['Compare with the back of the spoon', 'put the cell at the same best spot again and change the mirror.', (s, v) => !v.on && s.mirror === 1 && Math.abs(s.spot - 60) < 10],
    ],
    explore: ['Look at yourself in both sides of a shiny spoon. Which side turns you upside down?', 'Why do cars have convex mirrors at the side?', 'A dentist uses a small concave mirror. What does it do to your tooth?'],
    learn: [
      ['Two curved mirrors', 'A concave mirror (curved inwards) brings light together. A convex mirror (curved outwards) spreads it and shows a wide, small picture. The angle in is always the angle out, at every point of the mirror.', { mirror: 2, spot: 60 }],
      ['Today: cooking with mirrors', 'At Mount Abu in Rajasthan, big curved mirrors catch the sun and make steam to cook meals for thousands of people every day. Without smoke, without gas.', { mirror: 2, spot: 60, t: 2 }],
    ],
    ask: ['Which mirror would you use to heat water with sunlight?', ['Concave', 'Convex', 'Flat'], 0, 'It brings all the light to one hot spot.'],
    play: [{ mirror: 2, spot: 60 }, { spot: 100 }, { spot: 60, mirror: 1 }],
  }),

  // ---------- 11. Keeping Time with the Skies ----------
  lab(8, {
    id: 'b8-holdmoon',
    title: 'Hold the Moon in your hand',
    part: ['Moon finder', '🌙', 'It compares the Moon in your hand with the Moon that is asked for. When they match, it closes the loop.'],
    out: { kind: 'lamp', color: 'white', what: 'that is the Moon!' },
    problem: 'A lamp is the Sun, a ball on a stick is the Moon, and your head is the Earth. Turn around slowly, and you can make every Moon of the month yourself.',
    guess: ['why does the Moon change its shape?', ['The Earth’s shadow covers it', 'We see its sunny half from different sides', 'Clouds cover it'], 1, 'Half of the Moon is always in sunlight. While it travels around us, we look at that bright half from the side, from the front or from behind. The shadow of the Earth only plays a part in a lunar eclipse.'],
    start: { angle: 40, want: 2, hold: 0, got: 0 },
    controls: [
      { kind: 'pick', key: 'want', label: 'Which Moon do you want to make?', options: ['New Moon', 'Half Moon, waxing', 'Full Moon', 'Half Moon, waning'] },
      { kind: 'slide', key: 'angle', label: '🌙 Move the ball around your head', min: 0, max: 359, step: 1, ends: ['0°', '360°'] },
    ],
    step: (s, dt) => {
      const off = Math.abs(((s.angle - s.want * 90 + 540) % 360) - 180)
      const hold = off < 8 ? s.hold + dt : 0
      return { hold, got: hold > 0.4 ? s.got | (1 << s.want) : s.got }
    },
    wire: (s) => contact(Math.abs(((s.angle - s.want * 90 + 540) % 360) - 180) < 8),
    say: (s, v) => {
      const day = Math.round((s.angle / 360) * 29.5)
      return v.on ? `Yes! Day ${day}: ${MOONS[s.want]}. Look at where the Sun, the Earth and the Moon stand.` : `Day ${day} of the month. You want a ${MOONS[s.want]}. Keep turning!`
    },
    draw: (s) => {
      const a = rad(s.angle)
      const mx = 130 + Math.cos(a) * 78
      const my = 120 - Math.sin(a) * 78
      return (
        <>
          <Place is="space" floor={240} />
          {/* from above the north pole: the Sun on the right */}
          {[40, 80, 120, 160, 200].map((y) => <Line key={y} path={[[262, y], [236, y]]} color="#facc15" w={3} />)}
          <T x={240} y={26} color="#fde68a">sunlight</T>
          <circle cx={130} cy={120} r={78} fill="none" stroke="#475569" strokeDasharray="4 5" />
          <circle cx={130} cy={120} r={20} fill="#1d4ed8" />
          <path d="M 130 100 A 20 20 0 0 1 130 140 Z" fill="#60a5fa" />
          <E e="👧" x={130} y={120} size={20} />
          <circle cx={mx} cy={my} r={12} fill="#334155" stroke="#94a3b8" />
          <path d={`M ${mx} ${my - 12} A 12 12 0 0 1 ${mx} ${my + 12} Z`} fill="#fef9c3" />
          <Line path={[[130, 120], [mx, my]]} color="#22c55e" w={1.5} dash="4 4" />
          {/* what you see */}
          <rect x={275} y={0} width={125} height={240} fill="#0b1120" />
          <T x={337} y={26} color="#e2e8f0">what you see</T>
          <g transform="translate(337 95)">
            <circle r={45} fill="#1e293b" />
            <path d={moonShape(s.angle, 45)} fill="#fef9c3" />
            <circle cx={-12} cy={-14} r={6} fill="#000" opacity={0.08} />
            <circle cx={14} cy={10} r={9} fill="#000" opacity={0.08} />
          </g>
          <T x={337} y={172} color="#94a3b8">{`day ${Math.round((s.angle / 360) * 29.5)} of 29½`}</T>
          <T x={337} y={196} color="#fde68a">{s.angle < 180 ? 'waxing' : 'waning'}</T>
          <T x={337} y={212} size={11} color="#fde68a">{s.angle < 180 ? '(Shukla Paksha)' : '(Krishna Paksha)'}</T>
        </>
      )
    },
    tests: [
      ['Make a full Moon', 'where must the ball be so that you see its whole bright side?', (s) => (s.got & 4) > 0],
      ['Make a new Moon', 'choose New Moon. The ball goes between you and the lamp.', (s) => (s.got & 1) > 0],
      ['Make both half Moons', 'first the waxing one (it grows), then the waning one (it shrinks).', (s) => (s.got & 10) === 10],
    ],
    explore: ['Put the Moon at 20 degrees. Such a thin sickle is seen after sunset, near the Sun.', 'Where does the Moon stand at a solar eclipse? And at a lunar eclipse?', 'Draw the Moon every evening for two weeks, with the time. Which way does it grow?'],
    learn: [
      ['Phases are a question of view', 'The Moon circles the Earth. From new Moon to new Moon it takes about 29½ days. It grows for two weeks (waxing) and shrinks for two weeks (waning).', { angle: 90, want: 1 }],
      ['Today: calendars from the sky', 'Many Indian festivals follow the Moon: Diwali falls on a new Moon, Holi around a full Moon. So their dates move each year in the Sun calendar. Chandrayaan-3 landed on the Moon in 2023, at the start of a sunny Moon day.', { angle: 180 }],
    ],
    ask: ['When do we see a full Moon?', ['When the Moon is between the Sun and the Earth', 'When the Earth is between the Sun and the Moon', 'When the Moon makes its own light'], 1, 'Then its sunny side looks straight at us.'],
    play: [{ angle: 180 }, { want: 0, angle: 0 }, { want: 1, angle: 90 }, { want: 3, angle: 270 }],
  }),

  // ---------- 12. How Nature Works in Harmony ----------
  lab(8, {
    id: 'b8-frogs',
    title: 'Who took the frogs?',
    part: ['Harvest scale', '🌾', 'A scale under the rice. When the harvest is heavy enough, it closes the loop.'],
    out: { kind: 'lamp', color: 'green', what: 'a good harvest' },
    problem: 'This really happened in India in the 1980s. People caught millions of bullfrogs and sold their legs to other countries. The farmers thought: we earn money, and frogs do not eat rice anyway.',
    guess: ['all frogs are gone. What happens to the rice harvest?', ['It stays the same', 'It gets smaller', 'It gets bigger'], 1, 'Frogs do not eat rice, but they eat the insects that do. Without frogs the insects multiplied and ate the fields. Then the farmers bought poison, which cost more than the frogs had earned.'],
    start: { sell: 0, poison: 0, frogs: 0.9, bugs: 0.12, rice: 0.9, soil: 1, years: 0 },
    controls: [
      { kind: 'slide', key: 'sell', label: '🐸 Catch and sell frogs', min: 0, max: 1, step: 0.1, ends: ['none', 'all'] },
      { kind: 'toggle', key: 'poison', label: '☠️ Spray poison against the insects', on: '☠️ Poison is sprayed' },
    ],
    step: (s, dt) => {
      const soil = clamp(s.soil + (s.poison ? -0.16 : 0.05) * dt)
      const frogs = s.frogs + ((1 - s.sell) * (s.poison ? 0.15 : 0.9) - s.frogs) * dt * 1.1
      const bugs = s.bugs + (clamp(1.02 - s.frogs) * (s.poison ? 0.35 : 1) - s.bugs) * dt * 1.1
      return { soil, frogs, bugs, rice: s.rice + (clamp((1 - s.bugs) * (0.35 + 0.65 * s.soil)) - s.rice) * dt * 1.4, years: s.years + dt * 0.5 }
    },
    wire: (s) => contact(s.rice > 0.6),
    say: (s, v) =>
      s.poison ? (s.soil < 0.6 ? 'The poison kills the insects, but also the frogs, the bees and the life in the soil. The harvest falls again.' : 'Fewer insects at first. But look at the frogs and the soil…')
      : s.frogs < 0.3 ? 'No frogs: the insects have a feast, and the rice disappears.' : v.on || !v.running ? 'Frogs eat insects, insects stay few, the rice grows. Everybody has a place.' : 'The frogs come back. Give nature some time…',
    draw: (s, v) => {
      const n = (x: number, k: number) => Math.round(clamp(x) * k)
      return (
        <>
          <Place is={s.poison ? 'lab' : 'day'} floor={120} />
          <rect y={120} width={400} height={120} fill={s.soil > 0.6 ? '#65a30d' : '#a8a29e'} />
          {Array.from({ length: 12 }, (_, i) => <E key={i} e="🌾" x={22 + i * 32} y={130 + (i % 2) * 8} size={14 + 24 * s.rice * (0.8 + (i % 3) * 0.1)} fade={0.35 + s.rice * 0.65} />)}
          {Array.from({ length: n(s.bugs, 14) }, (_, i) => <E key={i} e="🦗" x={30 + ((i * 61) % 340) + (v.running ? Math.sin(s.t * 5 + i) * 8 : 0)} y={105 + ((i * 29) % 60) - Math.abs(v.running ? Math.sin(s.t * 6 + i) * 10 : 0)} size={17} />)}
          {Array.from({ length: n(s.frogs, 7) }, (_, i) => <E key={i} e="🐸" x={40 + i * 52} y={200 - Math.abs(v.running ? Math.sin(s.t * 2.4 + i * 1.3) * 14 : 0)} size={28} />)}
          {s.poison === 1 && <><E e="☁️" x={120 + ((s.t * 20) % 60)} y={75} size={60} fade={0.5} /><E e="☠️" x={300} y={70} size={30} /></>}
          <Bar x={15} y={25} w={80} value={s.frogs} color="#16a34a" label="frogs" />
          <Bar x={112} y={25} w={80} value={s.bugs} color="#b45309" label="insects" />
          <Bar x={209} y={25} w={80} value={s.rice} color="#eab308" label="rice" />
          <Bar x={306} y={25} w={80} value={s.soil} color="#78350f" label="healthy soil" />
        </>
      )
    },
    model: 'A real field has hundreds of kinds of living things, and changes take years, not seconds.',
    tests: [
      ['Sell all the frogs and watch the field', 'pull the slider to “all” and wait.', (s, v) => !v.on && s.sell > 0.85 && s.bugs > 0.6],
      ['Try poison: is it a good idea?', 'spray and wait until you see what else it does.', (s) => s.poison === 1 && s.soil < 0.6 && s.frogs < 0.2],
      ['Heal the field', 'stop the poison, leave the frogs alone, and give nature time.', (s, v) => v.on && s.poison === 0 && s.sell < 0.2 && s.frogs > 0.6],
    ],
    explore: ['Sell only a few frogs. How many can you take before the harvest falls?', 'Who eats the frogs? What would happen to snakes and eagles?', 'Find a food chain near your home: plant, insect, bird …'],
    learn: [
      ['Everything hangs together', 'Plant, insect, frog, snake, eagle: this is a food chain. Many chains together make a web. Pull one thread, and the whole web moves.', { frogs: 0.9 }],
      ['Today: helpers instead of poison', 'India banned the trade in frog legs in 1987. Many farmers now let frogs, birds and ladybirds do the work, and use poison only when nothing else helps.', { frogs: 0.9, bugs: 0.1, rice: 0.95 }],
    ],
    ask: ['Why did the farmers need more poison after the frogs were gone?', ['Frogs had fertilised the rice', 'Nobody ate the insects any more', 'Frogs had eaten the weeds'], 1, 'Frogs are a natural pest control, for free.'],
    play: [{ sell: 1, secs: 5 }, { poison: 1, secs: 4 }, { poison: 0, sell: 0, secs: 11 }],
  }),

  // ---------- 13. Our Home: Earth, a Unique Life Sustaining Planet ----------
  lab(8, {
    id: 'b8-planet',
    title: 'Build a planet for humans',
    part: ['Life detector', '🌍', 'It checks a planet for liquid water, the right warmth and air to breathe. It closes the loop when people could live there.'],
    out: { kind: 'lamp', color: 'green', what: 'life is possible' },
    problem: 'You are a planet builder. Far or near, thick air or none: you decide. Only one thing counts: can people live there without a space suit?',
    guess: ['which planet of our Sun is the hottest?', ['Mercury, it is the nearest', 'Venus, with its thick air', 'Mars, it is red'], 1, 'Venus is almost twice as far from the Sun as Mercury, but its thick blanket of carbon dioxide traps the heat. That is why it is about 460 °C there. The air matters as much as the distance!'],
    start: { dist: 0.4, air: 0, oxy: 0 },
    controls: [
      { kind: 'slide', key: 'dist', label: '☀️ Distance from the Sun (Earth = 1)', min: 0.3, max: 2, step: 0.02, ends: ['near', 'far'] },
      { kind: 'slide', key: 'air', label: '🧣 How thick is the air blanket?', min: 0, max: 1, step: 0.02, ends: ['no air', 'very thick'] },
      { kind: 'toggle', key: 'oxy', label: '🌿 Let plants make oxygen', on: '🌿 Plants make oxygen' },
    ],
    wire: (s) => contact(planetTemp(s) > 2 && planetTemp(s) < 38 && s.air > 0.15 && s.air < 0.6 && s.oxy === 1),
    say: (s, v) => {
      const T0 = Math.round(planetTemp(s))
      return v.on ? `${T0} °C, oceans, air to breathe. Welcome home! 🌏` : T0 > 100 ? `${T0} °C: all water boils away.${s.air > 0.6 ? ' The thick air lets no heat out, like on Venus.' : ''}` : T0 < 0 ? `${T0} °C: everything is frozen solid.` : s.air <= 0.15 ? `${T0} °C in the sun, but there is nearly no air. Nothing to breathe, and no shield.` : !s.oxy ? `${T0} °C, liquid water! But no oxygen yet. Who could make it?` : `${T0} °C. Almost! Too hot for people.`
    },
    draw: (s, v) => {
      const T0 = planetTemp(s)
      const x = 70 + s.dist * 140
      const col = T0 > 100 ? '#ea580c' : T0 > 45 ? '#d6a35c' : T0 < 0 ? '#e0f2fe' : s.oxy ? '#2563eb' : '#0e7490'
      return (
        <>
          <Place is="space" floor={240} />
          <circle cx={20} cy={105} r={52} fill="#facc15" />
          <circle cx={20} cy={105} r={64 + Math.sin(s.t * 2) * 3} fill="#facc15" opacity={0.25} />
          <rect x={70 + 0.88 * 140} y={30} width={0.6 * 140} height={150} fill="#22c55e" opacity={0.13} />
          <T x={70 + 1.18 * 140} y={196} size={11} color="#86efac">not too hot, not too cold</T>
          {v.running && <Flow path={[[78, 105], [x - 24, 105]]} t={s.t} n={6} speed={0.5} color="#fde047" r={3} />}
          <circle cx={x} cy={105} r={24 + s.air * 20} fill={s.air > 0.6 ? '#fdba74' : '#93c5fd'} opacity={0.15 + s.air * 0.45} />
          <circle cx={x} cy={105} r={24} fill={col} stroke="#0f172a" strokeWidth={2} />
          {T0 > 2 && T0 < 45 && s.oxy === 1 && <><circle cx={x - 7} cy={98} r={8} fill="#22c55e" /><circle cx={x + 9} cy={112} r={6} fill="#22c55e" /></>}
          {s.air > 0.1 && v.running && [0, 1, 2].map((i) => {
            const k = (s.t * 0.8 + i / 3) % 1
            return <T key={i} x={x - 12 + i * 12} y={78 - (s.air > 0.6 ? Math.sin(k * 3.14) * 12 : k * 34)} size={14} color="#f87171">♨</T>
          })}
          <E e={v.on ? '🧑‍🌾' : T0 > 45 ? '🥵' : T0 < 2 ? '🥶' : '👨‍🚀'} x={x} y={156} size={28} />
          <Tag x={330} y={28} color={v.on ? '#bbf7d0' : '#fff'}>{`${Math.round(T0)} °C`}</Tag>
          {[['Mercury', 0.39], ['Venus', 0.72], ['Earth', 1], ['Mars', 1.52]].map(([n, d]) => <g key={n}><circle cx={70 + Number(d) * 140} cy={218} r={3} fill="#94a3b8" /><T x={70 + Number(d) * 140} y={234} size={10} color="#cbd5e1">{String(n)}</T></g>)}
        </>
      )
    },
    model: 'The real sums are harder: clouds, ice and oceans change the temperature as well. Mars is also so small that it lost most of its air.',
    tests: [
      ['Build a Venus: hotter than 300 °C', 'put the planet at Venus and give it a very thick blanket of air.', (s) => planetTemp(s) > 300 && s.dist > 0.6 && s.dist < 0.85],
      ['Build a planet where people can live', 'find the right distance, the right air, and somebody who makes oxygen.', (s, v) => v.on && s.dist < 1.3],
      ['Could Mars work?', 'move your planet to the place of Mars and change only the air.', (s, v) => v.on && s.dist > 1.45],
    ],
    explore: ['Keep the Earth at 1 and make the air a bit thicker. This is what too much carbon dioxide does to us.', 'What else does the Earth give us? Think of the magnetic field and the ozone layer.', 'Which three things would you take to Mars, and why?'],
    learn: [
      ['Not too near, not too far', 'The Earth lies in the habitable zone: water can be liquid here. Its gravity holds the air, the air keeps it warm and shields it, and plants fill it with oxygen. All of it together makes life possible.', { dist: 1, air: 0.3, oxy: 1 }],
      ['Today: looking for a second Earth', 'Telescopes have found more than 5000 planets around other stars. Some lie in their habitable zone. But none is near enough to move to. This one is the only home we have.', { dist: 1.52, air: 0.5, oxy: 1 }],
    ],
    ask: ['Why is Venus hotter than Mercury?', ['It is bigger', 'Its thick carbon dioxide traps the heat', 'It is closer to the Sun'], 1, 'This is the greenhouse effect. A little of it keeps us warm, too much is a danger.'],
    play: [{ dist: 0.72, air: 1 }, { dist: 1, air: 0.3, oxy: 1 }, { dist: 1.52, air: 0.5 }],
  }),
]
