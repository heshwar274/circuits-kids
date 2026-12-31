import type { BookMission } from '../book/kit'
import { Bar, Crowd, E, Flow, Glass, Lamp, Line, Place, T, Tag } from './draw'
import { lab } from './kit'
import { CLOSED, OPEN, contact } from './types'
import type { LabState } from './types'

// ---------- 🔬 Class 10: experiments for "Science" ----------
const rad = (d: number) => (d * Math.PI) / 180
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x))
const ACIDS = [['Pure water', 0, 0, 7], ['Vinegar (weak acid)', 1.2, 14, 3], ['Hydrochloric acid (strong)', 4, 0, 1], ['Sugar water', 0, 14, 7]] as [string, number, number, number][] // how well it conducts, whole molecules, pH
const FOODS = ['Rice plant', 'Insect', 'Frog', 'Snake', 'Eagle']
const FOOD_E = ['🌾', '🦗', '🐸', '🐍', '🦅']
const POLLEN = ['🌺 its own pollen', '🌻 sunflower pollen', '🌺 pollen of another hibiscus']
const PATIENTS = ['👦 Ravi: the blackboard is blurred', '👵 Grandma: the newspaper is blurred', '👧 Asha: everything is sharp']
const EYE = [-2, 2, 0] // the lens power each one needs, in dioptres
const GENES = ['TT', 'Tt', 'tt']
const HEATERS = [['💡 Lamp', 0.5], ['📺 TV', 1], ['🔥 Iron', 5], ['☕ Kettle', 8]] as [string, number][]
const houseAmps = (s: LabState) => HEATERS.reduce((sum, [, a], i) => sum + (s.on & (1 << i) ? a : 0), 0) + (s.short ? 200 : 0)
const FUSES = [['2 ampere', 2], ['15 ampere', 15], ['A thick nail', 999]] as [string, number][]
const CRITICAL = 42 // degrees, for glass: above it nothing gets out
// the two plants can have 4 kinds of children, all equally likely
const kids = (s: LabState) => [...GENES[s.mum]].flatMap((m) => [...GENES[s.dad]].map((d) => [m, d].sort().join('')))
// which child grows from which seed: looks like chance, but is the same for everybody
const SEEDS = [2, 0, 3, 1, 1, 3, 0, 2, 3, 2, 1, 0, 2, 1, 0, 3]

export const LABS_10: BookMission[] = [
  // ---------- 1. Chemical Reactions and Equations ----------
  lab(10, {
    id: 'b10-balance',
    title: 'No atom gets lost',
    part: ['Gas factory', '⚗️', 'A water splitter with an atom counter. It only lets the current through when every atom is accounted for.'],
    out: { kind: 'lamp', color: 'green', what: 'the factory runs' },
    problem: 'A factory makes hydrogen for buses from water. Its computer has stopped: “ERROR: an oxygen atom is missing!” Somebody typed H₂O → H₂ + O₂. Repair the recipe.',
    guess: ['one water particle has one oxygen atom, but oxygen gas comes in pairs: O₂. How do you solve this?', ['Throw one oxygen atom away', 'Use two water particles', 'Cut the hydrogen in half'], 1, 'Atoms are never made and never destroyed, they only change partners. Two water particles bring two oxygen atoms, and four hydrogen atoms that make two H₂: 2 H₂O → 2 H₂ + O₂.'],
    start: { w: 1, h: 1, o: 1, gas: 0, bad: 0 },
    controls: [
      { kind: 'slide', key: 'w', label: '💧 How many H₂O go in?', min: 1, max: 4, step: 1, ends: ['1', '4'] },
      { kind: 'slide', key: 'h', label: '⚪ How many H₂ come out?', min: 1, max: 4, step: 1, ends: ['1', '4'] },
      { kind: 'slide', key: 'o', label: '🔴 How many O₂ come out?', min: 1, max: 2, step: 1, ends: ['1', '2'] },
    ],
    step: (s, dt) => {
      const ok = s.w === s.h && s.w === 2 * s.o
      return { gas: ok ? Math.min(1, s.gas + dt * 0.25) : s.gas, bad: ok ? s.bad : s.bad + dt }
    },
    wire: (s) => contact(s.w === s.h && s.w === 2 * s.o),
    say: (s, v) => {
      const hl = s.w * 2, hr = s.h * 2, ol = s.w, or = s.o * 2
      return v.on ? `Balanced! ${hl} hydrogen and ${ol} oxygen atoms go in, and the same come out.${s.w === 4 ? ' Right, but there is a simpler recipe: halve everything.' : ''}` : hl !== hr && ol !== or ? `Hydrogen: ${hl} in, ${hr} out. Oxygen: ${ol} in, ${or} out. Both are wrong.` : hl !== hr ? `Oxygen fits. Hydrogen: ${hl} atoms in, but ${hr} out.` : `Hydrogen fits. Oxygen: ${ol} in, but ${or} out.`
    },
    draw: (s, v) => {
      const ok = s.w === s.h && s.w === 2 * s.o
      const tilt = clamp((s.w * 3 - s.h * 2 - s.o * 2) / 4, -1, 1) * -9
      const O = (x: number, y: number) => <circle cx={x} cy={y} r={9} fill="#f43f5e" stroke="#1e293b" strokeWidth={1.5} />
      const H = (x: number, y: number) => <circle cx={x} cy={y} r={6} fill="#fff" stroke="#1e293b" strokeWidth={1.5} />
      const row = (n: number, k: number) => Array.from({ length: n }, (_, i) => i * k)
      return (
        <>
          <Place is="lab" floor={222} />
          <T x={200} y={26} size={20}>{`${s.w > 1 ? s.w : ''} H₂O  →  ${s.h > 1 ? s.h : ''} H₂ + ${s.o > 1 ? s.o : ''} O₂`}</T>
          <polygon points="200,130 185,170 215,170" fill="#475569" />
          <g transform={`rotate(${-tilt} 200 130)`}>
            <Line path={[[30, 130], [370, 130]]} color="#475569" w={7} />
            {row(s.w, 36).map((d, i) => <g key={i}>{O(52 + d, 103)}{H(43 + d, 114)}{H(61 + d, 114)}</g>)}
            {row(s.h, 24).map((d, i) => <g key={i}>{H(226 + d, 116)}{H(226 + d, 104)}</g>)}
            {row(s.o, 30).map((d, i) => <g key={i}>{O(326 + d, 117)}{O(326 + d, 99)}</g>)}
          </g>
          {(['H', 'O'] as const).map((a, i) => {
            const l = a === 'H' ? s.w * 2 : s.w
            const r = a === 'H' ? s.h * 2 : s.o * 2
            return <T key={a} x={90 + i * 220} y={188} size={13} color={l === r ? '#16a34a' : '#dc2626'}>{`${a}: ${l} in, ${r} out ${l === r ? '✅' : '❌'}`}</T>
          })}
          <Bar x={140} y={212} w={120} value={s.gas} color="#0ea5e9" label="hydrogen made" />
          {v.on && ok && [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={30 + i * 68} cy={215 - ((s.t * 50 + i * 31) % 60)} r={4} fill="#fff" stroke="#0369a1" />)}
          <E e={s.gas >= 1 ? '🚌' : '🏭'} x={360} y={55} size={34} />
        </>
      )
    },
    tests: [
      ['Read the error', 'press Start with the wrong recipe 1, 1, 1. Which atom is missing?', (s, v) => !v.on && s.w === 1 && s.h === 1 && s.bad > 1],
      ['Repair the recipe', 'count the atoms on both sides. Use the smallest numbers!', (s, v) => v.on && s.w === 2],
      ['Make the tank full', 'let the factory run until the hydrogen tank is full.', (s, v) => v.on && s.gas >= 1],
    ],
    explore: ['Try 4, 4, 2. Is it balanced too? Why do chemists write 2, 2, 1?', 'Balance this on paper: CH₄ + O₂ → CO₂ + H₂O, the flame of your gas stove.', 'Why may you not simply change H₂O to H₂O₂ to get a second oxygen atom?'],
    learn: [
      ['An equation is a recipe', 'On the left the things that react, on the right the things that form. The numbers in front say how many. Every kind of atom must appear equally often on both sides.', { w: 2, h: 2, o: 1 }],
      ['Today: rockets and buses', 'Splitting water is a decomposition reaction, it needs energy. Put together again, the two gases give the energy back: in a rocket with fire, in a fuel-cell bus quietly as electricity.', { w: 2, h: 2, o: 1, gas: 1 }],
    ],
    ask: ['Which equation is balanced?', ['Mg + O₂ → MgO', '2 Mg + O₂ → 2 MgO', 'Mg + O₂ → 2 MgO'], 1, 'Two magnesium and two oxygen atoms on both sides.'],
    play: [{ secs: 1.5 }, { w: 2, h: 2, secs: 5 }],
  }),

  // ---------- 2. Acids, Bases and Salts ----------
  lab(10, {
    id: 'b10-strongweak',
    title: 'Strong or weak?',
    part: ['Acid tester', '🧪', 'Two rods in a glass. The more ions swim in it, the more current it lets through.'],
    out: { kind: 'lamp', color: 'yellow' },
    problem: 'You put vinegar on your salad, but the same amount of hydrochloric acid would burn you badly. Both are acids! The labels have fallen off. Find out which is which without touching.',
    guess: ['two glasses have the same number of acid molecules. One acid is strong, and one is weak. What makes the difference?', ['The strong one has bigger molecules', 'In the strong one all molecules split into ions', 'The strong one is hotter'], 1, 'In hydrochloric acid every molecule splits and sets free an H⁺ ion. In vinegar only about 1 in 100 does. Strong means: split up well. It does not mean: a lot of it.'],
    start: { what: 0, dilute: 0 },
    controls: [
      { kind: 'pick', key: 'what', label: 'Dip the rods into …', options: ACIDS.map(([n]) => n) },
      { kind: 'slide', key: 'dilute', label: '💧 Add water', min: 0, max: 1, step: 0.1, ends: ['none', 'a lot'] },
    ],
    wire: (s) => {
      const k = ACIDS[s.what][1] * (1 - 0.8 * s.dilute)
      return { ohms: k ? 560 / k ** 1.6 : OPEN }
    },
    say: (s, v) => {
      const [n, k, , pH] = ACIDS[s.what]
      return k === 0 ? `${n}: no free ions, no current.` : s.what === 2 ? `${s.dilute > 0.6 ? 'Thinner now: fewer ions in every drop, less light. But still every' : 'Bright! Every'} molecule has split into H⁺ and Cl⁻. pH about ${pH}.` : `${v.amps > 0.0001 ? 'A weak glow. ' : ''}Most molecules stay whole, only a few set an H⁺ free. pH about ${pH}.`
    },
    draw: (s, v) => {
      const [, k, whole, pH] = ACIDS[s.what]
      const ions = Math.round(k * 6 * (1 - 0.8 * s.dilute))
      const glow = clamp(v.amps / 0.01)
      return (
        <>
          <Place is="lab" floor={222} />
          <Glass x={40} y={75} w={200} h={140} level={0.75 + s.dilute * 0.2} color={['#bae6fd', '#fef3c7', '#d9f99d', '#e0f2fe'][s.what]}>
            <Crowd x={60} y={105} w={160} h={105} n={Math.round(whole * (1 - 0.6 * s.dilute))} t={v.running ? s.t * 0.7 : 0} wild={6} color={s.what === 3 ? '#fb923c' : '#a16207'} r={8} />
            {ions > 0 && <Crowd x={66} y={100} w={150} h={105} n={Math.ceil(ions / 2)} t={v.running ? s.t : 0} wild={9} color="#dc2626" r={5} sign="+" />}
            {ions > 0 && <Crowd x={72} y={108} w={146} h={98} n={Math.ceil(ions / 2)} t={v.running ? s.t + 4 : 4} wild={9} color="#2563eb" r={7} sign="−" />}
          </Glass>
          <rect x={62} y={45} width={9} height={150} fill="#475569" />
          <rect x={209} y={45} width={9} height={150} fill="#475569" />
          <Line path={[[66, 45], [66, 25], [125, 25]]} color="#1e293b" w={3} />
          <Line path={[[213, 45], [213, 25], [155, 25]]} color="#1e293b" w={3} />
          <g opacity={0.35 + glow * 0.65}><Lamp x={140} y={24} on={v.on} r={15} /></g>
          {/* pH scale */}
          <T x={325} y={50} size={13}>pH</T>
          {Array.from({ length: 14 }, (_, i) => <rect key={i} x={265 + i * 9} y={60} width={9} height={16} fill={`hsl(${i * 20} 80% 55%)`} />)}
          <polygon points={`${265 + pH * 9 - 4},90 ${265 + pH * 9 - 10},102 ${265 + pH * 9 + 2},102`} fill="#1e293b" />
          <T x={285} y={120} size={11}>acid</T><T x={372} y={120} size={11}>base</T>
          <circle cx={275} cy={150} r={5} fill="#dc2626" /><T x={285} y={154} size={11} anchor="start">H⁺ ion</T>
          <circle cx={275} cy={170} r={7} fill="#2563eb" /><T x={287} y={174} size={11} anchor="start">the other ion</T>
          <circle cx={275} cy={192} r={8} fill={s.what === 3 ? '#fb923c' : '#a16207'} /><T x={288} y={196} size={11} anchor="start">whole molecule</T>
        </>
      )
    },
    model: 'Never taste or touch unknown liquids. Always pour the acid into the water, never the water into the acid.',
    tests: [
      ['Find the weak acid', 'the lamp must glow only a little.', (s, v) => v.on && s.what === 1],
      ['Find the strong acid', 'now the lamp must shine brightly.', (s, v) => v.on && s.what === 2 && s.dilute < 0.4],
      ['Find something that dissolves but has no ions', 'the glass has many molecules, and yet the lamp is dark.', (s, v) => !v.on && s.what === 3],
    ],
    explore: ['Add a lot of water to the strong acid. Does it become a weak acid, or only a thin one?', 'Why do dry lemon powder and baking soda do nothing, until you add water?', 'An antacid tablet is a base. What happens to the H⁺ ions in your stomach?'],
    learn: [
      ['What makes an acid an acid', 'In water, an acid sets free H⁺ ions, a base sets free OH⁻ ions. The pH counts them: below 7 is acidic, above 7 basic. One step on the scale means ten times as many ions.', { what: 2 }],
      ['Today: watching the rivers', 'Small probes in rivers, fish ponds and fields measure pH and ions all day long and send the numbers by radio. When a factory lets acid into the water, an alarm goes off.', { what: 1 }],
    ],
    ask: ['Why does a solution of sugar not conduct?', ['Sugar does not dissolve', 'Sugar molecules do not split into ions', 'Sugar is sweet'], 1, 'Only ions can carry the current through a liquid.'],
    play: [{ what: 1 }, { what: 2 }, { what: 3 }],
  }),

  // ---------- 3. Metals and Non-metals ----------
  lab(10, {
    id: 'b10-plating',
    title: 'Copper-plate a key',
    part: ['Copper bath', '🗝️', 'A blue bath with a copper plate and an iron key. The current carries copper from one to the other.'],
    out: { kind: 'lamp', color: 'blue', what: 'current flows' },
    problem: 'Pure gold jewellery is expensive. Many shiny things have only a skin of precious metal, thinner than a hair. How do you paint with a metal, so that it can never be wiped off?',
    guess: ['where must the key hang so that copper settles on it?', ['At plus', 'At minus', 'It does not matter'], 1, 'Copper ions in the bath are positive, so they swim to minus. There each one picks up two electrons and becomes copper metal. The plate at plus slowly dissolves and refills the bath.'],
    start: { key: 0, coat: 0, plate: 1, gone: 0, last: 0 },
    controls: [{ kind: 'pick', key: 'key', label: '🗝️ Where do you hang the key?', options: ['At plus, the copper plate at minus', 'At minus, the copper plate at plus'] }],
    step: (s, dt, p) => {
      if (s.key !== s.last) return { last: s.key }
      const d = p.amps * 14 * dt
      return s.key ? { coat: Math.min(1, s.coat + d), plate: Math.max(0.4, s.plate - d * 0.5) } : { coat: Math.max(0, s.coat - d), gone: s.coat <= 0 ? Math.min(1, s.gone + d) : s.gone }
    },
    wire: () => ({ ohms: 45 }),
    say: (s, v) =>
      !v.running ? 'The bath is copper sulphate in water. It is blue because of its copper ions.' : s.key ? (s.coat >= 1 ? 'Done! A shining copper skin. And look at the plate: it has become thinner. Nothing comes from nothing.' : `The copper grows on the key, atom by atom: ${Math.round(s.coat * 100)}%.`) : s.gone > 0.3 ? 'Oh no! The key is being eaten away, and no copper settles on it. Swap them!' : 'At plus, the metal gives away ions. The key is losing iron…',
    draw: (s, v) => {
      const keyX = s.key ? 110 : 250
      const plateX = s.key ? 250 : 110
      const mix = `rgb(${100 + s.coat * 134},${116 - s.coat * 28},${139 - s.coat * 127})`
      return (
        <>
          <Place is="lab" floor={222} />
          <Glass x={55} y={70} w={250} h={145} level={0.85} color="#60a5fa" />
          <Line path={[[110, 90], [110, 25], [160, 25]]} color="#1e293b" w={3} />
          <Line path={[[250, 90], [250, 25], [200, 25]]} color="#dc2626" w={3} />
          <rect x={160} y={14} width={40} height={22} rx={3} fill="#22c55e" stroke="#1e293b" strokeWidth={2} />
          <T x={168} y={30} size={14}>−</T><T x={192} y={30} size={14}>+</T>
          {v.running && <Flow path={[[110, 90], [110, 25], [250, 25], [250, 90]].reverse()} t={s.t} n={7} speed={0.25} color="#fef08a" r={4} sign="−" />}
          {/* the key */}
          <g transform={`translate(${keyX} 0)`} opacity={1 - s.gone * 0.45 * (1 - s.coat)}>
            <circle cx={0} cy={108} r={17 - s.gone * 3} fill="none" stroke={mix} strokeWidth={9 - s.gone * 4} />
            <rect x={-5 + s.gone * 2} y={124} width={10 - s.gone * 4} height={66} fill={mix} />
            <rect x={4} y={168} width={14 - s.gone * 6} height={7} fill={mix} /><rect x={4} y={181} width={14 - s.gone * 6} height={7} fill={mix} />
          </g>
          <rect x={plateX - 15 * s.plate} y={90} width={30 * s.plate} height={105} fill="#ea580c" stroke="#7c2d12" strokeWidth={2} />
          {v.running && <Flow path={[[232, 130], [180, 145], [132, 130]]} t={s.t} n={5} speed={0.3} color="#f97316" r={7} sign="+" />}
          {v.running && <Flow path={[[232, 165], [180, 178], [132, 165]]} t={s.t + 1} n={5} speed={0.3} color={s.key ? '#f97316' : '#94a3b8'} r={7} sign="+" />}
          <Bar x={315} y={60} w={75} value={s.coat} color="#ea580c" label="copper skin" />
          <Bar x={315} y={100} w={75} value={s.plate} color="#9a3412" label="plate left" />
          <circle cx={325} cy={150} r={7} fill="#f97316" /><T x={336} y={154} size={11} anchor="start">Cu²⁺ ion</T>
        </>
      )
    },
    model: 'A real coat takes minutes to hours. Copper sulphate is poisonous: gloves on, and only with your teacher.',
    tests: [
      ['Hang the key at plus and watch', 'press Start and wait. What happens to the key?', (s, v) => v.on && s.key === 0 && s.gone > 0.3],
      ['Give the key a full copper skin', 'swap the key and the plate.', (s, v) => v.on && s.coat >= 1],
    ],
    explore: ['What happens if you swap them again after the plating?', 'How would you put a silver skin on a spoon? Which plate, which bath?', 'Put an iron nail into copper sulphate without any battery. It turns copper-red too! Which metal is more reactive?'],
    learn: [
      ['Electricity moves metal', 'At plus, copper atoms give away electrons and go into the bath as ions. At minus, ions take electrons and become metal. In the same way factories refine copper until it is 99.99 percent pure.', { key: 1, last: 1, coat: 0.6, plate: 0.7 }],
      ['Today: inside every phone', 'The fine copper paths on a circuit board are grown in such a bath. Taps get chrome, coins get nickel, and the pins of memory cards get a little gold, because gold never rusts.', { key: 1, last: 1, coat: 1, plate: 0.5 }],
    ],
    ask: ['Why do copper ions swim to the minus side?', ['They are heavy', 'They have a plus charge', 'The bath flows that way'], 1, 'Opposite charges attract each other.'],
    play: [{ secs: 4 }, { key: 1, secs: 7 }],
  }),

  // ---------- 4. Carbon and its Compounds ----------
  lab(10, {
    id: 'b10-carbon',
    title: 'Pencil or diamond?',
    part: ['Crystal clamp', '💎', 'Two clips that hold a piece of carbon. The current must find its way through the crystal.'],
    out: { kind: 'lamp', color: 'yellow' },
    problem: 'A jeweller swears: “This stone is a real diamond!” You also have the lead of a pencil. Now the strange part: both are made of exactly the same atoms, pure carbon.',
    guess: ['which of the two lets a current through?', ['The diamond, it is more valuable', 'The pencil lead (graphite)', 'Both, the atoms are the same'], 1, 'In graphite every carbon atom holds three neighbours, and one electron stays free to run. In diamond all four are tied up. The same atoms, only built differently!'],
    start: { what: 0, rub: 0, worn: 0 },
    controls: [
      { kind: 'pick', key: 'what', label: 'Put it into the clamp', options: ['💎 Diamond', '✏️ Graphite (pencil lead)', '🕸️ Graphene (one single layer)'] },
      { kind: 'toggle', key: 'rub', label: '✍️ Rub it over paper', on: '✍️ Rubbing over paper' },
    ],
    step: (s, dt) => ({ worn: s.rub && s.what ? Math.min(1, s.worn + dt * 0.5) : s.rub ? 0 : s.worn }),
    wire: (s) => ({ ohms: s.what === 0 ? OPEN : s.what === 1 ? 20 : CLOSED }),
    say: (s, v) =>
      s.rub ? (s.what ? 'Layers slide off and stay on the paper. This is what you do when you write!' : 'It does not leave a mark, it scratches the paper! Diamond is the hardest natural material.')
      : s.what === 0 ? 'All four arms of each atom hold tight. No electron is free. Dark, but super hard.' : s.what === 1 ? 'Three arms hold, the fourth electron runs along the layers. Light!' : v.on ? 'One layer, a single atom thick. It conducts better than copper and is stronger than steel!' : 'One single layer of graphite, just one atom thick.',
    draw: (s, v) => {
      const hex = (cx: number, cy: number, r: number) => Array.from({ length: 7 }, (_, i) => [cx + Math.cos(rad(60 * i + 30)) * r, cy + Math.sin(rad(60 * i + 30)) * r * 0.45])
      const layers = s.what === 2 ? [0] : [-1, 0, 1]
      const slide = s.rub && v.running ? (s.t * 18) % 40 : 0
      return (
        <>
          <Place is="lab" floor={222} />
          <rect x={20} y={100} width={34} height={26} rx={4} fill="#f59e0b" stroke="#1e293b" strokeWidth={2} />
          <rect x={294} y={100} width={30} height={26} rx={4} fill="#f59e0b" stroke="#1e293b" strokeWidth={2} />
          {s.what === 0 ? (
            <g>
              {[0, 1, 2, 3].flatMap((c) => [0, 1, 2].map((r) => {
                const x = 80 + c * 56 + (r % 2) * 28
                const y = 60 + r * 46
                return (
                  <g key={`${c}-${r}`}>
                    <Line path={[[x, y], [x - 28, y + 46]]} color="#64748b" w={4} /><Line path={[[x, y], [x + 28, y + 46]]} color="#64748b" w={4} />
                    <Line path={[[x, y], [x, y - 22]]} color="#64748b" w={4} /><Line path={[[x, y], [x + 14, y + 26]]} color="#94a3b8" w={3} />
                    <circle cx={x} cy={y} r={9} fill="#334155" stroke="#e2e8f0" strokeWidth={2} />
                  </g>
                )
              }))}
            </g>
          ) : (
            layers.map((l) => (
              <g key={l} transform={`translate(${l === 1 ? slide : 0} ${113 + l * 42})`}>
                {[0, 1, 2, 3, 4, 5].map((i) => <Line key={i} path={hex(72 + i * 41, (i % 2) * 0, 23)} color="#475569" w={3.5} />)}
                {[0, 1, 2, 3, 4, 5].flatMap((i) => hex(72 + i * 41, 0, 23).slice(0, 6).map(([x, y], j) => <circle key={`${i}-${j}`} cx={x} cy={y} r={5} fill="#334155" stroke="#e2e8f0" />))}
                {v.on && <Flow path={[[52, -8], [300, -8]]} t={s.t + l} n={6} speed={0.4} color="#facc15" r={5} sign="−" />}
              </g>
            ))
          )}
          {s.rub === 1 && <><rect x={60} y={196} width={240} height={18} fill="#fff" stroke="#94a3b8" /><Line path={[[70, 205], [70 + (s.what ? s.worn * 210 : 210), 205]]} color={s.what ? '#1e293b' : '#cbd5e1'} w={s.what ? 6 : 2} /></>}
          <E e={['💎', '✏️', '🕸️'][s.what]} x={365} y={50} size={42} />
          <T x={360} y={82} size={10}>{['4 arms tied', '3 arms tied', '3 arms tied'][s.what]}</T>
          <T x={360} y={94} size={10}>{['none free', '1 electron free', '1 electron free'][s.what]}</T>
          <T x={365} y={160} size={11}>{['very hard', 'soft layers', 'one layer'][s.what]}</T>
        </>
      )
    },
    tests: [
      ['Test the stone of the jeweller', 'put the diamond in. Does the lamp light?', (s, v) => !v.on && s.what === 0 && s.t > 0.8],
      ['Light the lamp with a pencil', 'the same atoms, built in another way.', (s, v) => v.on && s.what === 1],
      ['Write with it', 'rub the graphite over the paper. What happens to its layers?', (s) => s.what === 1 && s.worn > 0.8],
    ],
    explore: ['Sharpen a soft pencil at both ends and try it in a real circuit with a small LED and 9 V.', 'Why is graphite used to make locks run smoothly?', 'Coal, soot, diamond, sugar, plastic, you: all have carbon. What makes carbon such a good builder?'],
    learn: [
      ['Carbon, the best builder', 'Carbon has four arms. It shares electrons with its neighbours (covalent bonds) and links to long chains, rings, layers and nets. That is why there are millions of carbon compounds.', { what: 0 }],
      ['Today: from sticky tape to a Nobel Prize', 'In 2004 two scientists pulled single layers off graphite with ordinary sticky tape. This graphene won the Nobel Prize in 2010. It may give us bendable screens and batteries that charge in minutes.', { what: 2 }],
    ],
    ask: ['Why does graphite conduct, but diamond does not?', ['Graphite has a free electron at every atom', 'Graphite is a metal', 'Diamond is transparent'], 0, 'In diamond all four outer electrons are tied up in bonds.'],
    play: [{ secs: 1.2 }, { what: 1 }, { rub: 1, secs: 2.4 }],
  }),

  // ---------- 5. Life Processes ----------
  lab(10, {
    id: 'b10-pulse',
    title: 'The secret of the smartwatch',
    part: ['Pulse eye', '⌚', 'A green light and a tiny light sensor. When a blood wave passes, less light comes back, and it closes the loop.'],
    out: { kind: 'lamp', color: 'red', what: 'one heart beat' },
    problem: 'A smartwatch knows your pulse without a needle and without listening. Turn it around: it only shines a green light on your skin. What does it see there?',
    guess: ['why does the watch use GREEN light?', ['Green looks nice', 'Blood swallows green light', 'Green is the warmest colour'], 1, 'Blood is red because it swallows green and sends red back. With each heart beat more blood rushes under the skin, so less green comes back. The watch simply counts these dips.'],
    start: { light: 1, run: 0, rate: 72, phase: 0, beats: 0, since: 0 },
    controls: [
      { kind: 'pick', key: 'light', label: '💡 Colour of the light', options: ['🟢 Green', '🔴 Red'] },
      { kind: 'hold', key: 'run', label: '🏃 Hold: run!', on: '🏃 Running…' },
    ],
    step: (s, dt) => {
      const rate = s.rate + ((s.run ? 160 : 72) - s.rate) * dt * 0.6
      const phase = s.phase + (dt * rate) / 60
      return { rate, phase: phase % 1, beats: s.beats + (phase >= 1 ? 1 : 0) }
    },
    wire: (s) => contact(s.light === 0 && s.phase < 0.35),
    say: (s) => (s.light ? 'Red light comes back nearly the same all the time: red blood does not swallow red. The watch is blind.' : s.run ? `${Math.round(s.rate)} beats per minute! Your muscles shout for oxygen, and the heart pumps faster.` : `${Math.round(s.rate)} beats per minute. ${s.rate > 95 ? 'It is calming down again.' : 'A calm heart.'}`),
    draw: (s, v) => {
      const wave = (p: number) => Math.exp(-((((p + 1) % 1) / 0.16) ** 2)) + 0.25 * Math.exp(-((((p + 1) % 1) - 0.35) ** 2) / 0.008)
      const beat = v.running ? wave(s.phase) : 0
      const c = s.light ? '#ef4444' : '#22c55e'
      return (
        <>
          <Place is="body" floor={240} />
          {/* skin with a blood vessel */}
          <rect x={10} y={75} width={225} height={22} fill="#e0ac69" />
          <rect x={10} y={97} width={225} height={100} fill="#fca5a5" />
          <rect x={10} y={138 - beat * 14} width={225} height={26 + beat * 28} fill="#dc2626" />
          {v.running && <Flow path={[[12, 151], [233, 151]]} t={s.t * (0.4 + s.rate / 150)} n={9} speed={0.4} color="#7f1d1d" r={6} />}
          {/* the watch */}
          <rect x={60} y={40} width={125} height={34} rx={8} fill="#1e293b" />
          <circle cx={90} cy={72} r={8} fill={c} />
          <rect x={146} y={66} width={18} height={10} fill="#fde047" />
          {v.running && <>
            <Flow path={[[90, 78], [118, 135]]} t={s.t} n={5} speed={1} color={c} r={4} />
            <Flow path={[[122, 135], [154, 78]]} t={s.t} n={s.light ? 5 : Math.round(5 - beat * 4)} speed={1} color={c} r={4} />
          </>}
          <T x={122} y={62} size={13} color="#fff">{v.running && !s.light ? `♥ ${Math.round(s.rate)}` : '♥ --'}</T>
          {/* the curve */}
          <rect x={248} y={70} width={142} height={90} rx={6} fill="#0f172a" />
          <Line path={Array.from({ length: 71 }, (_, i) => [250 + i * 1.95, 95 + (s.light ? 3 : 45) * wave(s.phase - ((70 - i) / 70) * 3 * (s.rate / 72) + 30)])} color={c} w={3} />
          <T x={319} y={178} size={11}>light that comes back</T>
          <E e="❤️" x={319} y={40} size={26 + beat * 14} />
          <E e={s.run ? '🏃' : '🧘'} x={360} y={210} size={34} />
        </>
      )
    },
    tests: [
      ['Make the watch see the pulse', 'the red light does not show much. Which colour does blood swallow?', (s, v) => v.on && s.light === 0],
      ['Get your heart above 120', 'hold the button and run!', (s) => s.light === 0 && s.rate > 120],
      ['Rest until it is below 95 again', 'let go and wait. A fit heart calms down quickly.', (s) => s.light === 0 && s.run === 0 && s.rate < 95],
    ],
    explore: ['Find your own pulse at your wrist. Count 15 seconds and multiply by 4.', 'Hold a torch behind your finger in the dark. Which colour comes through?', 'Why must the heart have two halves? Follow the blood: body, heart, lungs, heart, body.'],
    learn: [
      ['One pump, two circles', 'The right half of the heart sends blood to the lungs to fetch oxygen. The left half sends it to the whole body. Valves make sure that it flows only one way. So blood with and without oxygen never mix.', { light: 0, rate: 72 }],
      ['Today: light as a doctor', 'The clip on a patient’s finger uses red and infrared light to measure how much oxygen the blood carries. Some watches notice an uneven heart beat and have already saved lives.', { light: 0, rate: 150, run: 1 }],
    ],
    ask: ['Why does the heart beat faster when you run?', ['The muscles need more oxygen and food', 'The legs push it', 'It gets bored'], 0, 'Blood brings oxygen and sugar, and takes carbon dioxide away.'],
    play: [{ light: 0, secs: 1.2 }, { run: 1, secs: 2.5 }, { run: 0, secs: 4 }],
  }),

  // ---------- 6. Control and Coordination ----------
  lab(10, {
    id: 'b10-hotpan',
    title: 'Spine or brain?',
    part: ['Nerve wire', '🧠', 'It carries the message from the hand to the muscle, either by the short way or by the long way.'],
    out: { kind: 'motor', what: 'the arm muscle' },
    problem: 'You touch a hot pan. Your hand is already back before you even think “ouch”! Who gave the order, if not you?',
    guess: ['who pulls the hand away from the hot pan?', ['The brain, after thinking', 'The spinal cord, without asking the brain', 'The hand decides itself'], 1, 'The message turns around in the spinal cord: a reflex arc. The brain is told at the same time, but it feels the pain only later. This short cut saves your skin.'],
    start: { way: 0, touch: 0, was: 0, go: 9, burn: 0, last: 0 },
    controls: [
      { kind: 'pick', key: 'way', label: 'Which way does the message take?', options: ['🧠 Through the thinking brain', '⚡ Reflex: only through the spinal cord'] },
      { kind: 'tap', key: 'touch', label: '🍳 Touch the hot pan' },
    ],
    step: (s, dt) => {
      if (s.touch !== s.was) return { was: s.touch, go: 0, burn: 0, last: s.way }
      const all = s.last ? 1 : 3
      return s.go < all + 1.2 ? { go: s.go + dt, burn: s.go < all ? s.burn + dt / 3 : s.burn } : {}
    },
    wire: (s) => contact(s.go >= (s.last ? 1 : 3) && s.go < (s.last ? 1 : 3) + 1.2),
    say: (s, v) => {
      const all = s.last ? 1 : 3
      return !s.touch ? 'The hand comes near the pan… (We watch it 15 times slower than real.)' : s.go < all ? (s.last ? 'Hand → spinal cord → muscle …' : 'Hand → spinal cord → brain, the brain thinks… → back down → muscle. And it burns all the time!') : `${v.on ? 'The muscle pulls the hand back. ' : ''}It took ${s.last ? 'about 0.07 s. Only a little red.' : 'about 0.2 s. That gave a blister!'}`
    },
    draw: (s, v) => {
      const all = s.last ? 1 : 3
      const k = clamp(s.go / all)
      const away = s.touch && s.go > all ? Math.min(1, (s.go - all) * 3) : 0
      const hx = 318 - away * 55
      const spine: number[][] = [[275, 155], [160, 140]]
      const down: number[][] = [[160, 150], [235, 168]]
      const full = s.last ? [...spine, ...down] : [...spine, [128, 60], [112, 40], [134, 62], ...down]
      const ls = full.slice(1).map((p, i) => Math.hypot(p[0] - full[i][0], p[1] - full[i][1]))
      let left = k * ls.reduce((a, b) => a + b, 0)
      let dot = full[full.length - 1]
      for (let i = 0; i < ls.length; i++) {
        if (left <= ls[i]) {
          dot = [full[i][0] + ((full[i + 1][0] - full[i][0]) * left) / ls[i], full[i][1] + ((full[i + 1][1] - full[i][1]) * left) / ls[i]]
          break
        }
        left -= ls[i]
      }
      return (
        <>
          <Place is="body" floor={225} />
          <circle cx={115} cy={45} r={36} fill="#f1c27d" stroke="#92400e" strokeWidth={2} />
          <E e="🧠" x={113} y={40} size={38} />
          <rect x={108} y={78} width={78} height={130} rx={24} fill="#93c5fd" stroke="#1e3a8a" strokeWidth={2} />
          <Line path={[[126, 70], [140, 100], [158, 130], [158, 195]]} color="#fde047" w={9} />
          <T x={205} y={212} size={11}>spinal cord</T>
          <Line path={[[178, 120], [235, 165], [hx, 152]]} color="#f1c27d" w={20} />
          <E e="✋" x={hx + 10} y={150} size={34} />
          <Line path={full} color={s.last ? '#16a34a' : '#7c3aed'} w={2} dash="5 5" />
          {s.touch > 0 && s.go < all && v.running && <circle cx={dot[0]} cy={dot[1]} r={8 + Math.sin(s.t * 20) * 2} fill="#f97316" stroke="#fff" strokeWidth={2} />}
          <E e="🍳" x={358} y={172} size={46} />
          {s.touch > 0 && s.go < all && <E e="🔥" x={335} y={130} size={24} />}
          {s.touch > 0 && s.go >= all && s.last === 0 && <E e="😫" x={117} y={62} size={22} />}
          <Bar x={265} y={35} w={115} value={s.burn} color="#dc2626" label="skin burnt" />
          <Tag x={322} y={85}>{s.touch ? `${((s.last ? 0.07 : 0.2) * k).toFixed(2)} s` : '0.00 s'}</Tag>
        </>
      )
    },
    model: 'Shown about 15 times slower. Real reflexes need about 0.03 to 0.1 seconds, a decision of the brain about 0.2 seconds or more.',
    tests: [
      ['The long way: ask the brain first', 'touch the pan and watch the message until the hand is back.', (s) => s.last === 0 && s.touch > 0 && s.go > 3],
      ['Save the skin', 'change the way of the message and touch again.', (s) => s.last === 1 && s.go > 1],
    ],
    explore: ['Drop a ruler between a friend’s fingers without warning. How many centimetres until they catch it? That is the way through the brain.', 'Which of these are reflexes: blinking, writing, sneezing, catching a ball?', 'Why does the doctor tap your knee with a little hammer?'],
    learn: [
      ['The reflex arc', 'Sensor in the skin → sensory nerve → spinal cord → motor nerve → muscle. Nerve cells pass the message on as electricity, and over the small gap between them (synapse) with a chemical.', { way: 1, last: 1, touch: 1, was: 1, go: 0.6 }],
      ['Today: robots with reflexes', 'A self-driving car also has a fast and a slow way. The emergency brake reacts at once, while the big computer is still planning. Engineers learned that from the spinal cord.', { way: 0, last: 0, touch: 1, was: 1, go: 1.6, burn: 0.5 }],
    ],
    ask: ['What is the way of a reflex?', ['Hand → brain → hand', 'Sensor → spinal cord → muscle', 'Muscle → skin → brain'], 1, 'The brain hears of it only afterwards.'],
    play: [{ touch: 1, secs: 4 }, { way: 1, touch: 2, secs: 2 }],
  }),

  // ---------- 7. How do Organisms Reproduce? ----------
  lab(10, {
    id: 'b10-pollenlock',
    title: 'The pollen lock',
    part: ['Flower lock', '🌺', 'The sticky tip of a flower. When a pollen tube reaches the egg cell, it closes the loop.'],
    out: { kind: 'lamp', color: 'green', what: 'a seed is born' },
    problem: 'A bee flies from flower to flower and drops all kinds of pollen on the sticky tip of a hibiscus. But only one kind may make a seed. How does a flower without eyes or brain choose?',
    guess: ['sunflower pollen lands on a hibiscus. What happens?', ['A mixed flower grows', 'Nothing: the key does not fit the lock', 'The hibiscus dies'], 1, 'The flower checks the surface of the pollen, like a lock checks a key. Only the right kind may grow a tube down to the egg cell. That keeps the species apart.'],
    start: { pollen: 1, drop: 0, was: 0, tube: 0, on: -1, other: 0 },
    controls: [
      { kind: 'pick', key: 'pollen', label: '🐝 Which pollen does the bee bring?', options: POLLEN },
      { kind: 'tap', key: 'drop', label: '🐝 Let the bee land' },
    ],
    step: (s, dt) => {
      if (s.drop !== s.was) return { was: s.drop, on: s.pollen, tube: 0 }
      const max = s.on === 1 ? 0.06 : s.on < 0 ? 0 : 1
      const tube = Math.min(max, s.tube + dt * 0.4)
      return { tube, other: s.on === 2 && tube >= 1 ? 1 : s.other }
    },
    wire: (s) => contact(s.tube >= 1),
    say: (s, v) =>
      s.on < 0 ? 'The sticky tip (stigma) waits for pollen.' : v.on ? (s.on === 2 ? 'Fertilised by another plant: the seeds are a new mix. One of them may survive a drought or a disease!' : 'Fertilised with its own pollen. It works, but the seeds have nothing new in them.') : s.on === 1 ? 'The sunflower pollen sits there, but it may not grow. Wrong key.' : 'The key fits! A tube grows down through the style, with the male cell inside…',
    draw: (s, v) => {
      const top = 62
      const egg = 183
      const tipY = top + s.tube * (egg - top - 6)
      const busy = s.on >= 0
      return (
        <>
          <Place is="day" floor={222} />
          {[-60, -30, 30, 60].map((a) => <ellipse key={a} cx={150} cy={150} rx={30} ry={92} fill={Math.abs(a) > 40 ? '#f472b6' : '#f9a8d4'} stroke="#be185d" strokeWidth={2} transform={`rotate(${a} 150 205)`} />)}
          <path d="M 143 66 H 157 V 160 Q 184 168 184 190 Q 184 214 150 214 Q 116 214 116 190 Q 116 168 143 160 Z" fill="#d9f99d" stroke="#4d7c0f" strokeWidth={3} />
          <ellipse cx={150} cy={64} rx={18} ry={7} fill="#a3e635" stroke="#4d7c0f" strokeWidth={2.5} />
          <circle cx={150} cy={190} r={v.on ? 15 + Math.sin(s.t * 4) : 12} fill={v.on ? '#22c55e' : '#fef3c7'} stroke="#92400e" strokeWidth={2.5} />
          {busy && s.tube > 0 && <Line path={[[150, 60], [150 + Math.sin(s.tube * 6) * 3, (60 + tipY) / 2], [150, tipY]]} color="#f59e0b" w={5} />}
          {busy && <circle cx={150} cy={54} r={9} fill={s.on === 1 ? '#78350f' : s.on === 2 ? '#f97316' : '#facc15'} stroke="#1e293b" strokeWidth={2} strokeDasharray={s.on === 1 ? '2 3' : undefined} />}
          {busy && s.on !== 1 && s.tube < 1 && <circle cx={150} cy={tipY - 3} r={4} fill="#2563eb" />}
          <E e="🐝" x={v.running ? 225 + Math.sin(s.t * 2) * 12 : 225} y={50 + Math.sin(s.t * 5) * 5} size={30} flip />
          {[['stigma', 64], ['style', 110], ['egg cell in the ovary', 190]].map(([n, y]) => <g key={n}><Line path={[[172, Number(y)], [255, Number(y) + 8]]} color="#64748b" w={1.5} /><T x={260} y={Number(y) + 12} anchor="start">{String(n)}</T></g>)}
          <E e={v.on ? (s.on === 2 ? '🌱' : '🌰') : s.on === 1 ? '🚫' : '🔒'} x={350} y={150} size={40} />
        </>
      )
    },
    model: 'Many plants also refuse their own pollen. The hibiscus usually accepts it.',
    tests: [
      ['Try the wrong key', 'let the bee bring sunflower pollen.', (s, v) => !v.on && s.on === 1 && s.tube >= 0.06],
      ['Make a seed', 'which pollen fits?', (s, v) => v.on && s.on !== 1],
      ['Make seeds that are a new mix', 'this flower has only its own pollen. Who can bring pollen from another flower?', (s, v) => v.on && s.on === 2],
    ],
    explore: ['What would happen to apples, mangoes and mustard if all bees disappeared?', 'Cut a big flower open and look for the parts: petals, stamens, stigma, ovary.', 'Yeast and potatoes reproduce without a partner. What is good about that, and what is risky?'],
    learn: [
      ['From pollen to seed', 'Pollen (male) lands on the stigma: pollination. A tube grows to the egg cell, and the two cells join: fertilisation. The ovary turns into the fruit, the ovule into the seed.', { pollen: 0, on: 0, drop: 1, was: 1, tube: 0.6 }],
      ['Today: hands and drones as bees', 'Where bees have died from poison, people pollinate fruit trees by hand with little brushes. Researchers test small drones for it. But nobody does it as well, or as cheaply, as a bee.', { pollen: 2, on: 2, drop: 1, was: 1, tube: 1 }],
    ],
    ask: ['What is the difference between pollination and fertilisation?', ['There is none', 'First pollen lands on the stigma, later the two cells join', 'Fertilisation comes first'], 1, 'Between the two lies the long way of the pollen tube.'],
    play: [{ drop: 1, secs: 1.2 }, { pollen: 0, drop: 2, secs: 3.5 }, { pollen: 2, drop: 3, secs: 3.5 }],
  }),

  // ---------- 8. Heredity ----------
  lab(10, {
    id: 'b10-shortpea',
    title: 'Design a pea',
    part: ['Greenhouse gate', '🌱', 'It counts the young plants. When at least one SHORT plant grows, it closes the loop.'],
    out: { kind: 'lamp', color: 'green', what: 'a short plant has grown' },
    problem: 'A farmer has only tall pea plants, and the wind breaks them. They want short ones. Both parents are tall … can they have a short child at all?',
    guess: ['two tall plants with the genes Tt have children. How many will be short?', ['None', 'About one of four', 'Half of them'], 1, 'Each parent gives one of its two letters by chance. Only a child that gets t from both is short. The short trait was hidden, not lost. Mendel found this with thousands of peas in a garden.'],
    start: { mum: 0, dad: 0, grown: 0, sow: 0, was: 0 },
    controls: [
      { kind: 'pick', key: 'mum', label: '🌱 Parent 1', options: ['TT (tall)', 'Tt (tall)', 'tt (short)'] },
      { kind: 'pick', key: 'dad', label: '🌱 Parent 2', options: ['TT (tall)', 'Tt (tall)', 'tt (short)'] },
      { kind: 'tap', key: 'sow', label: '🌰 Sow 16 new seeds' },
    ],
    step: (s, dt) => (s.sow !== s.was ? { was: s.sow, grown: 0 } : s.sow ? { grown: Math.min(1, s.grown + dt * 0.6) } : {}),
    wire: (s) => contact(s.sow > 0 && s.grown >= 1 && kids(s).includes('tt')),
    say: (s) => {
      const k = kids(s)
      const short = SEEDS.filter((i) => k[i] === 'tt').length
      return !s.sow ? 'T means tall and wins over t. Choose the parents and sow.' : s.grown < 1 ? 'They are growing…' : short === 0 ? `All 16 are tall.${k.includes('Tt') ? ' But some carry a hidden t!' : ' And no t is hidden anywhere.'}` : `${16 - short} tall, ${short} short.${s.mum === 1 && s.dad === 1 ? ' Three to one, just as Mendel counted!' : ''}`
    },
    draw: (s) => {
      const k = kids(s)
      const m = [...GENES[s.mum]]
      const d = [...GENES[s.dad]]
      const plant = (x: number, y: number, g: string, size: number, key: string | number) => {
        const h = (g === 'tt' ? 17 : 42) * size
        return (
          <g key={key}>
            <Line path={[[x, y], [x + 1.5, y - h]]} color="#16a34a" w={3} />
            {Array.from({ length: g === 'tt' ? 1 : 3 }, (_, i) => <g key={i}><ellipse cx={x - 5} cy={y - 8 * size - i * 13 * size} rx={5 * size} ry={2.5} fill="#22c55e" /><ellipse cx={x + 6} cy={y - 12 * size - i * 13 * size} rx={5 * size} ry={2.5} fill="#22c55e" /></g>)}
          </g>
        )
      }
      return (
        <>
          <Place is="day" floor={130} />
          <rect y={130} width={400} height={110} fill="#a16207" />
          {SEEDS.map((i, n) => {
            const x = 190 + (n % 8) * 26
            const y = 150 + Math.floor(n / 8) * 70
            return s.sow && s.grown > 0 ? <g key={n}>{plant(x, y, k[i], s.grown, n)}{s.grown >= 1 && <T x={x} y={y + 14} size={10} color="#fef9c3">{k[i]}</T>}</g> : <ellipse key={n} cx={x} cy={y + 4} rx={4} ry={3} fill="#fde68a" />
          })}
          {plant(35, 70, GENES[s.mum], 1.15, 'mum')}<T x={60} y={62} size={16}>{GENES[s.mum]}</T>
          {plant(105, 70, GENES[s.dad], 1.15, 'dad')}<T x={130} y={62} size={16}>{GENES[s.dad]}</T>
          <T x={82} y={50} size={16}>×</T>
          {/* Punnett square */}
          <rect x={48} y={108} width={100} height={88} fill="#fff" stroke="#1e293b" strokeWidth={2} />
          <Line path={[[98, 108], [98, 196]]} color="#1e293b" w={1.5} /><Line path={[[48, 152], [148, 152]]} color="#1e293b" w={1.5} />
          {d.map((g, i) => <T key={i} x={73 + i * 50} y={101} size={14}>{g}</T>)}
          {m.map((g, i) => <T key={i} x={36} y={135 + i * 44} size={14}>{g}</T>)}
          {k.map((g, i) => <g key={i}><rect x={50 + (i % 2) * 50} y={110 + Math.floor(i / 2) * 44} width={46} height={40} fill={g === 'tt' ? '#fde68a' : '#bbf7d0'} /><T x={73 + (i % 2) * 50} y={136 + Math.floor(i / 2) * 44} size={15}>{g}</T></g>)}
        </>
      )
    },
    model: 'In real life chance also plays along: from 16 seeds you may get 2 or 6 short ones. Only with many seeds it comes close to 3 to 1.',
    tests: [
      ['Try two pure tall parents', 'TT and TT. Sow the seeds and look at the children.', (s, v) => !v.on && s.mum === 0 && s.dad === 0 && s.sow > 0 && s.grown >= 1],
      ['Get short children from two TALL parents', 'both must look tall, but hide something.', (s, v) => v.on && s.mum === 1 && s.dad === 1],
      ['Get ONLY short plants', 'every child must be short. Which two parents do you choose?', (s, v) => v.on && s.mum === 2 && s.dad === 2],
    ],
    explore: ['Cross TT with tt. All children look the same. What is hidden in them?', 'A tall plant: TT or Tt? With which partner could you find out?', 'Look at ear lobes in your family: free or attached? Draw a family tree.'],
    learn: [
      ['Two letters for every trait', 'You get one copy of each gene from your mother and one from your father. The dominant one (T) shows, the recessive one (t) can hide. What you see is the trait, what is inside are the genes.', { mum: 1, dad: 1, sow: 1, was: 1, grown: 1 }],
      ['Today: reading and repairing genes', 'A drop of blood can show whether parents carry a hidden illness such as sickle cell. India tests millions of people for it. With the gene scissors CRISPR the first patients have been treated.', { mum: 0, dad: 2, sow: 1, was: 1, grown: 1 }],
    ],
    ask: ['Both parents have the genes Tt. What is the chance for a child with tt?', ['1 of 4', '1 of 2', '3 of 4'], 0, 'TT, Tt, tT, tt: one of four boxes.'],
    play: [{ sow: 1, secs: 2.2 }, { mum: 1, dad: 1, sow: 2, secs: 2.2 }, { mum: 2, dad: 2, sow: 3, secs: 2.2 }],
  }),

  // ---------- 9. Light: Reflection and Refraction ----------
  lab(10, {
    id: 'b10-fibre',
    title: 'The internet is made of light',
    part: ['Light receiver', '📡', 'A light sensor at the far end of a glass fibre. When the light arrives, it closes the loop.'],
    out: { kind: 'lamp', color: 'green', what: 'the message arrives' },
    problem: 'A video from another continent reaches you as light, through a glass thread as thin as a hair, on the bottom of the sea. The thread bends around corners. Why does the light not simply fly out?',
    guess: ['light meets the wall of the glass from inside, very flat. What does it do?', ['It goes out, glass is transparent', 'It is thrown back completely', 'It stops'], 1, 'If it meets the surface flat enough, all the light stays inside, better than with any mirror. It is called total internal reflection. So it bounces along for a hundred kilometres.'],
    start: { angle: 25, coat: 1 },
    controls: [
      { kind: 'slide', key: 'angle', label: '🔦 Angle at the wall (90° = along the wall)', min: 20, max: 80, step: 1, ends: ['steep', 'flat'] },
      { kind: 'pick', key: 'coat', label: 'What is around the glass core?', options: ['A coat of the same glass', 'Air', 'A coat of slightly thinner glass (real cable)'] },
    ],
    wire: (s) => contact(s.angle > [91, CRITICAL, 70][s.coat]),
    say: (s, v) => {
      const c = [91, CRITICAL, 70][s.coat]
      const out = Math.sin(rad(s.angle)) * 1.5
      return v.on ? `${s.angle}°: thrown back completely, again and again. The message arrives!` : s.coat === 0 ? 'The same glass outside: the light does not even notice the border and walks out.' : `${s.angle}° is below ${c}°: the light ${s.coat === 1 ? `bends to ${Math.round((Math.asin(Math.min(1, out)) * 180) / Math.PI)}° and ` : ''}leaks out at the wall.`
    },
    draw: (s, v) => {
      const inside = s.angle > [91, CRITICAL, 70][s.coat]
      const y1 = 85
      const y2 = 155
      const step = (y2 - y1) * Math.tan(rad(s.angle))
      const pts: number[][] = [[40, 120]]
      let x = 40 + (120 - y1) * Math.tan(rad(s.angle))
      let up = true
      while (x < 330 && pts.length < 40) {
        pts.push([x, up ? y1 : y2])
        if (!inside) break
        x += step
        up = !up
      }
      if (inside) {
        const [px, py] = pts[pts.length - 1]
        const k = (330 - px) / step
        pts.push([330, py + (py === y1 ? 1 : -1) * (y2 - y1) * Math.min(1, k)])
      }
      const [lx, ly] = pts[pts.length - 1]
      const bend = s.coat === 1 ? Math.asin(Math.min(1, Math.sin(rad(s.angle)) * 1.5)) : s.coat === 0 ? rad(s.angle) : Math.asin(Math.min(1, Math.sin(rad(s.angle)) * 1.064))
      const exit = [Math.min(395, lx + Math.tan(bend) * 70), ly - 70 * Math.min(1, (395 - lx) / (Math.tan(bend) * 70))]
      const bits = [1, 0, 1, 1, 0, 1, 0, 0]
      return (
        <>
          <Place is="dark" floor={240} />
          <rect x={40} y={62} width={290} height={116} fill={['#93c5fd', '#0f172a', '#3b82f6'][s.coat]} opacity={s.coat === 1 ? 0.2 : s.coat ? 0.35 : 0.5} />
          <rect x={40} y={y1} width={290} height={y2 - y1} fill="#93c5fd" opacity={0.5} stroke="#dbeafe" strokeWidth={s.coat === 0 ? 0 : 2} />
          {v.running && <Line path={pts} color="#f43f5e" w={4} />}
          {v.running && !inside && <><Line path={[[lx, ly], exit]} color="#f43f5e" w={4} /><Line path={[[lx, ly], [Math.min(330, lx + step * 0.5), ly + 35]]} color="#f43f5e" w={1.5} dash="4 4" /></>}
          {v.running && inside && <Flow path={pts} t={s.t} n={7} speed={0.3} color="#fff" r={4} />}
          <Line path={[[lx, 40], [lx, 200]]} color="#94a3b8" w={1} dash="4 5" />
          <rect x={4} y={104} width={36} height={32} rx={5} fill="#dc2626" stroke="#fff" /><T x={22} y={124} size={11} color="#fff">laser</T>
          <rect x={330} y={84} width={18} height={72} rx={3} fill={v.on ? '#22c55e' : '#475569'} stroke="#fff" />
          <E e={v.on ? '📺' : '❔'} x={374} y={122} size={34} />
          <T x={185} y={218} size={14} color="#e2e8f0">{v.on ? bits.map((b, i) => bits[(i + Math.floor(s.t * 4)) % 8] ?? b).join(' ') : '. . . no signal . . .'}</T>
          <T x={185} y={36} size={12} color="#cbd5e1">{['same glass outside', 'air outside', 'thinner glass outside'][s.coat]}</T>
        </>
      )
    },
    tests: [
      ['Watch the light escape', 'shine steeply at the wall of the bare glass thread.', (s, v) => !v.on && s.coat === 1 && s.angle < 40 && s.t > 0.8],
      ['Trap the light inside', 'there is air around the glass. From which angle on does no light get out?', (s, v) => v.on && s.coat === 1],
      ['Send a message through a real cable', 'choose the cable with the coat of thinner glass, and find a good angle.', (s, v) => v.on && s.coat === 2],
    ],
    explore: ['Find the exact angle at which the light stays inside. It is called the critical angle.', 'Let water run out of a hole in a bottle and shine a laser through it from behind. The light follows the water!', 'Why does a diamond sparkle so much? (Its critical angle is only 24°.)'],
    learn: [
      ['Why light bends', 'Light is slower in glass than in air. The refractive index tells how much: 1.5 for glass. When it leaves glass it bends away from the normal, until at a certain angle it cannot get out any more.', { angle: 35, coat: 1 }],
      ['Today: the cables under the sea', 'More than 95 percent of the data between continents goes through glass fibres under the oceans, not through satellites. Doctors use the same fibres to look inside your body.', { angle: 78, coat: 2 }],
    ],
    ask: ['When is light reflected totally?', ['When it goes from air into glass', 'When it meets the border from the denser side at a flat angle', 'Always in glass'], 1, 'It must come from the optically denser medium, at more than the critical angle.'],
    play: [{ secs: 1.2 }, { angle: 55 }, { angle: 78, coat: 2 }],
  }),

  // ---------- 10. The Human Eye and the Colourful World ----------
  lab(10, {
    id: 'b10-eyeclinic',
    title: 'The eye clinic',
    part: ['Artificial eye', '👁️', 'An eye with a light sensor at its back wall. It closes the loop when the picture there is sharp.'],
    out: { kind: 'lamp', color: 'green', what: 'sharp!' },
    problem: 'Three people sit in your waiting room. One has trouble with the blackboard, one with the newspaper, one with nothing at all. Find the right glasses for each of them.',
    guess: ['Ravi sees near things sharply, but the blackboard is blurred. Where does the picture of the blackboard form in the eye?', ['On the back wall (retina)', 'In front of it', 'Behind it'], 1, 'Ravi’s eyeball is a little too long, so the rays meet too early. A concave lens spreads them a bit first, and then they meet exactly on the retina. This is short-sightedness (myopia).'],
    start: { who: 0, lens: 0, held: 0, done: 0 },
    controls: [
      { kind: 'pick', key: 'who', label: 'Who is next?', options: PATIENTS },
      { kind: 'slide', key: 'lens', label: '👓 The lens', min: -4, max: 4, step: 0.5, ends: ['concave (−)', 'convex (+)'] },
    ],
    step: (s, dt) => {
      const held = s.lens === EYE[s.who] ? s.held + dt : 0
      return { held, done: held > 0.5 ? s.done | (1 << s.who) : s.done }
    },
    wire: (s) => contact(s.lens === EYE[s.who]),
    say: (s, v) => {
      const d = s.lens - EYE[s.who]
      return v.on ? (s.who === 2 ? 'Asha needs no glasses. A good doctor also says that!' : `Sharp! ${s.lens > 0 ? '+' : '−'}${Math.abs(s.lens)} dioptres: a ${s.lens > 0 ? 'convex' : 'concave'} lens.`) : d > 0 ? 'The rays meet in FRONT of the retina. The picture is blurred.' : 'The rays would meet BEHIND the retina. The picture is blurred.'
    },
    draw: (s, v) => {
      const err = (s.lens - EYE[s.who]) * 13
      const back = [342, 318, 330][s.who]
      const focus = back - err
      const blur = Math.min(6, Math.abs(err) * 0.14)
      const H = 26
      const lensX = 175
      const near = s.who === 1
      const ys = [-H, 0, H]
      const bend = s.lens * -2.4
      return (
        <>
          <Place is="room" floor={240} />
          <ellipse cx={(242 + back) / 2} cy={120} rx={(back - 242) / 2 + 4} ry={48} fill="#fff" stroke="#1e293b" strokeWidth={3} />
          <path d={`M ${back - 8} 82 Q ${back + 10} 120 ${back - 8} 158`} fill="none" stroke="#f97316" strokeWidth={6} />
          <ellipse cx={252} cy={120} rx={8} ry={24} fill="#7dd3fc" stroke="#0284c7" strokeWidth={2} />
          <ellipse cx={240} cy={120} rx={5} ry={28} fill="#92400e" opacity={0.4} />
          {s.lens !== 0 && (s.lens > 0 ? <ellipse cx={lensX} cy={120} rx={4 + s.lens * 3} ry={44} fill="#bae6fd" opacity={0.8} stroke="#0369a1" strokeWidth={2} /> : <path d={`M ${lensX - 8 + s.lens} 76 H ${lensX + 8 - s.lens} Q ${lensX + 1} 120 ${lensX + 8 - s.lens} 164 H ${lensX - 8 + s.lens} Q ${lensX - 1} 120 ${lensX - 8 + s.lens} 76`} fill="#bae6fd" opacity={0.8} stroke="#0369a1" strokeWidth={2} />)}
          {ys.map((y) => {
            const from = near ? [70, 120] : [70, 120 + y * 0.9]
            const at = 120 + y * 0.8
            const eye = at + Math.sign(y) * bend
            const end = back + 22
            const k = (Math.min(focus, end) - 252) / (focus - 252)
            const path = [from, [lensX, at], [252, eye], [Math.min(focus, end), eye + (120 - eye) * k]]
            if (focus < back) path.push([back, 120 + ((120 - eye) * (back - focus)) / (focus - 252)])
            return <g key={y}><Line path={path} color="#f59e0b" w={2.5} />{v.running && <Flow path={path} t={s.t} n={5} speed={0.35} color="#fff" r={3} />}</g>
          })}
          <circle cx={Math.min(focus, back + 22)} cy={120} r={5} fill={v.on ? '#22c55e' : '#dc2626'} />
          <E e={near ? '📰' : '🌳'} x={45} y={120} size={44} />
          <E e={['👦', '👵', '👧'][s.who]} x={45} y={205} size={36} />
          <rect x={85} y={178} width={150} height={52} rx={6} fill="#14532d" stroke="#78350f" strokeWidth={4} />
          <text x={160} y={213} textAnchor="middle" fontSize={26} fontWeight={800} fill="#fff" style={{ filter: `blur(${blur}px)` }}>E F P T</text>
          <Tag x={lensX} y={55}>{`${s.lens > 0 ? '+' : s.lens < 0 ? '−' : ''}${Math.abs(s.lens)} D`}</Tag>
          <T x={325} y={190} size={11}>orange: retina</T>
          {[0, 1, 2].map((i) => (s.done & (1 << i) ? <T key={i} x={280 + i * 35} y={222} size={18}>✅</T> : null))}
        </>
      )
    },
    model: 'The bending is drawn stronger than it is. Real glasses are fitted by an eye doctor.',
    tests: [
      ['Help Ravi with the blackboard', 'look where the rays meet. Do you need a lens that spreads them, or one that brings them together?', (s, v) => v.on && s.who === 0],
      ['Help Grandma with the newspaper', 'now the rays meet too late.', (s, v) => v.on && s.who === 1],
      ['Check Asha', 'what does somebody need who sees everything sharply?', (s) => (s.done & 7) === 7],
    ],
    explore: ['Give Asha a strong lens. What does the world look like for her? (Never wear other people’s glasses.)', 'Hold glasses over a text. Does it get bigger or smaller? So which kind of lens is it?', 'Look at a near finger, then at a far tree. Who changes the shape of your eye lens?'],
    learn: [
      ['A lens that changes its shape', 'A muscle makes the eye lens thick for near things and thin for far things. Short-sighted: the picture forms in front of the retina, a concave lens helps. Far-sighted: behind it, a convex lens helps.', { who: 0, lens: -2 }],
      ['Today: more and more glasses', 'All over the world more children become short-sighted, also because they look at near things for hours. Two hours of daylight a day protect your eyes. And eyes can be donated after death and give sight to somebody else.', { who: 1, lens: 2 }],
    ],
    ask: ['Which lens helps a short-sighted eye?', ['Convex', 'Concave', 'A red one'], 1, 'It spreads the rays a little, so that they meet farther back.'],
    play: [{ lens: -2 }, { who: 1, lens: 2 }, { who: 2, lens: 0 }],
  }),

  // ---------- 11. Electricity ----------
  lab(10, {
    id: 'b10-fuse',
    title: 'Blow the fuse!',
    part: ['Fuse holder', '🧯', 'A thin wire that melts when the current in the house is too big. Then the loop is open.'],
    out: { kind: 'lamp', color: 'white', what: 'the lights of the house' },
    problem: 'Smoke comes out of the wall at a neighbour’s house: too many machines on one line. Somebody had replaced the burnt fuse by … a nail. “Now it never blows any more!”',
    guess: ['a nail instead of a fuse. What is bad about it?', ['Nothing, it lasts longer', 'The wires in the wall get hot instead', 'The lamps get darker'], 1, 'The fuse is the weakest point on purpose. When too much current flows, it melts and cuts the power. A nail does not melt, so the wires in the wall get red hot: fire!'],
    start: { fuse: 0, on: 1, short: 0, heat: 0, blown: 0, wall: 0, last: 0, fix: 0, was: 0 },
    controls: [
      { kind: 'pick', key: 'fuse', label: 'Which fuse do you put in?', options: FUSES.map(([n]) => n) },
      { kind: 'slide', key: 'on', label: '🔌 Machines: how many run?', min: 1, max: 4, step: 1, ends: ['only the lamp', 'lamp, TV, iron, kettle'] },
      { kind: 'toggle', key: 'short', label: '⚡ Make a short circuit', on: '⚡ Two bare wires touch!' },
    ],
    step: (s, dt) => {
      if (s.fuse !== s.last) return { last: s.fuse, blown: 0, heat: 0, wall: 0 }
      const I = s.blown ? 0 : houseAmps({ ...s, on: (1 << s.on) - 1 } as LabState)
      const heat = clamp(s.heat + (I > FUSES[s.fuse][1] ? 1.6 : -1) * dt)
      return { heat, blown: heat >= 1 ? 1 : s.blown, wall: clamp(s.wall + (I > 16 ? 0.5 : -0.4) * dt) }
    },
    wire: (s) => contact(!s.blown),
    say: (s, v) => {
      const I = houseAmps({ ...s, on: (1 << s.on) - 1 } as LabState)
      return s.wall > 0.6 ? '🔥 FIRE in the wall! The nail lets everything through. Never, ever repair a fuse with a nail or a thick wire!' : s.blown ? (s.short ? 'PUFF! The fuse has melted in a flash. Everything is dark, and nobody is hurt. That is its job.' : `PUFF! ${I} A were too much for the ${FUSES[s.fuse][0]} fuse. Put in the right one.`) : v.on ? `${I > 100 ? 'Over 200' : I} ampere flow through the line. ${s.heat > 0.1 ? 'The fuse is glowing…' : 'All is well.'}` : `${I} ampere will flow.`
    },
    draw: (s, v) => {
      const n = s.on
      const I = v.on ? houseAmps({ ...s, on: (1 << n) - 1 } as LabState) : 0
      const hot = s.wall
      return (
        <>
          <Place is="night" floor={222} />
          <rect x={120} y={40} width={265} height={170} fill={v.on ? '#fef9c3' : '#334155'} stroke="#1e293b" strokeWidth={4} />
          <polygon points="105,42 252,4 400,42" fill="#b91c1c" stroke="#1e293b" strokeWidth={3} />
          <Line path={[[10, 70], [62, 70]]} color="#475569" w={5} />
          <Line path={[[92, 70], [370, 70]]} color={hot > 0.1 ? `rgb(255,${Math.round(150 - hot * 110)},0)` : '#475569'} w={5 + hot * 4} />
          {v.on && <Flow path={[[10, 70], [370, 70]]} t={s.t} n={Math.min(22, 3 + Math.round(I * 1.2))} speed={0.15 + Math.min(1, I / 20)} color="#facc15" r={4} />}
          {/* the fuse */}
          <rect x={58} y={52} width={40} height={36} rx={5} fill="#fff" stroke="#1e293b" strokeWidth={3} />
          {s.blown ? <><Line path={[[62, 70], [72, 70]]} color="#78716c" w={3} /><Line path={[[86, 70], [94, 70]]} color="#78716c" w={3} /><E e="💨" x={78} y={40} size={24} /></> : <Line path={[[62, 70], [94, 70]]} color={s.heat > 0.1 ? '#f97316' : '#94a3b8'} w={[2, 4, 10][s.fuse]} />}
          <T x={78} y={104} size={12} color="#fef9c3">{FUSES[s.fuse][1] > 100 ? 'nail' : `${FUSES[s.fuse][1]} A`}</T>
          {['💡', '📺', '👕', '☕'].map((e, i) => (
            <g key={e} opacity={i < n ? 1 : 0.25}>
              <Line path={[[160 + i * 55, 70], [160 + i * 55, 130]]} color="#475569" w={3} />
              <E e={e} x={160 + i * 55} y={152} size={34} />
              <T x={160 + i * 55} y={184} size={10} color={v.on ? '#1e293b' : '#e2e8f0'}>{['lamp 0.5 A', 'TV 1 A', 'iron 5 A', 'kettle 8 A'][i]}</T>
            </g>
          ))}
          {s.short === 1 && <E e="⚡" x={372} y={96} size={30} />}
          {hot > 0.6 && [0, 1, 2, 3].map((i) => <E key={i} e="🔥" x={170 + i * 55} y={62 - Math.abs(Math.sin(s.t * 6 + i)) * 8} size={34} />)}
        </>
      )
    },
    model: 'In your house never open a fuse box or a socket. Circuit breakers (MCB) do the job today and can be switched on again.',
    tests: [
      ['Blow a fuse', 'put in the 2 ampere fuse and switch on machine after machine.', (s) => s.blown === 1 && s.fuse === 0],
      ['Find the fuse for this house', 'all four machines must run, without fire.', (s, v) => v.on && s.fuse === 1 && s.on === 4 && s.short === 0 && s.heat < 0.1],
      ['Test the short circuit', 'two bare wires touch each other. Does the right fuse save the house?', (s) => s.blown === 1 && s.fuse === 1 && s.short === 1],
    ],
    explore: ['Now the nail, with the short circuit. (Only here!) What gets hot instead?', 'Add up: 0.5 + 1 + 5 + 8. Why do the currents add up in a house?', 'The power of the kettle: 230 V × 8 A. How much does one hour cost?'],
    learn: [
      ['Current makes heat', 'The heat grows with the square of the current: twice the current, four times the heat. A thin wire has more resistance and gets hotter, so the fuse melts first.', { fuse: 1, last: 1, on: 3 }],
      ['Today: a fuse that thinks', 'The breaker in your flat switches off in a hundredth of a second. Another type, the RCCB, feels when a tiny current leaks through a person, and saves their life. Your phone charger has a fuse too.', { fuse: 0, blown: 1, on: 3 }],
    ],
    ask: ['Where does a fuse belong?', ['In parallel with the machines', 'In series, before everything else', 'Inside the lamp'], 1, 'All the current must pass through it. Only then it can cut everything.'],
    play: [{ on: 3, secs: 1.5 }, { fuse: 1, on: 4, secs: 1 }, { short: 1, secs: 1.5 }],
  }),

  // ---------- 12. Magnetic Effects of Electric Current ----------
  lab(10, {
    id: 'b10-bell',
    title: 'The bell that argues with itself',
    part: ['Bell hammer', '🔔', 'A springy iron arm between a coil and a contact screw. When the coil pulls it, it opens its own loop.'],
    out: { kind: 'lamp', color: 'yellow', what: 'the coil has current' },
    problem: 'One push on the door bell, and the hammer strikes again and again: rrrrring! There is no computer inside, no code, nothing that counts. Who tells the hammer to go back?',
    guess: ['the electromagnet pulls the iron arm. At that moment the arm breaks the contact. What happens next?', ['The arm stays at the magnet', 'The magnet goes off, the arm springs back, and all starts again', 'The bell is broken'], 1, 'It switches itself off, springs back, and switches itself on again, many times a second. A machine that argues with itself: on, off, on, off …'],
    start: { gap: 0, turns: 60, x: 0, v: 0, hits: 0, at: 0 },
    controls: [
      { kind: 'pick', key: 'gap', label: '🔩 The contact screw', options: ['Screwed in tight: always touches', 'Just right: touches only at rest'] },
      { kind: 'slide', key: 'turns', label: '🌀 Turns of the coil', min: 10, max: 120, step: 10, ends: ['10', '120'] },
    ],
    step: (s, dt, p) => {
      let { x, v, hits, at } = s
      // x = 0 rest, 1 = at the bell. The coil lets its pull fade a little slower than the current
      const pull = p.amps > 0.001 ? s.turns * 2.2 : 0
      for (let i = 0; i < 5; i++) {
        v += (pull - 55 * x - 3 * v) * (dt / 5)
        x += v * (dt / 5)
        if (x > 1) {
          x = 1
          if (v > 0.6 && s.t - at > 0.12) {
            hits++
            at = s.t
          }
          v = -v * 0.3
        }
        if (x < 0) [x, v] = [0, 0]
      }
      return { x, v, hits, at }
    },
    wire: (s) => contact(s.gap === 0 || s.x < 0.35),
    say: (s, v) => {
      const ringing = s.hits > 1 && s.t - s.at < 0.8
      return !v.running ? 'Press Start: that is your finger on the bell button.' : s.gap === 0 ? (s.x > 0.9 ? 'DING … and then nothing. The magnet holds the arm fast and never lets go.' : 'The coil is on, but too weak to pull the arm to the bell.') : ringing ? 'RRRRING! On, off, on, off. Nobody counts, it does it all by itself.' : s.turns < 40 ? 'The arm only trembles. The coil is too weak.' : 'There it goes…'
    },
    draw: (s, v) => {
      const a = s.x * 9
      const hit = s.x > 0.9
      const ringing = v.running && s.t - s.at < 0.35 && s.hits > 0
      return (
        <>
          <Place is="lab" floor={240} />
          <rect x={95} y={70} width={62} height={34} rx={4} fill="#e2e8f0" stroke="#475569" strokeWidth={2} />
          {Array.from({ length: Math.round(s.turns / 10) }, (_, i) => <Line key={i} path={[[100 + (i * 54) / Math.max(1, Math.round(s.turns / 10) - 1 || 1), 68], [100 + (i * 54) / Math.max(1, Math.round(s.turns / 10) - 1 || 1), 106]]} color={v.on ? '#ea580c' : '#9a3412'} w={3.5} />)}
          <rect x={157} y={80} width={10} height={14} fill="#64748b" />
          <T x={126} y={58} size={11}>electromagnet</T>
          {v.on && [0, 1, 2].map((i) => <path key={i} d={`M 170 ${87 - 10 - i * 9} Q ${192 + i * 9} 87 170 ${87 + 10 + i * 9}`} fill="none" stroke="#2563eb" strokeWidth={2} opacity={0.8 - i * 0.2} />)}
          {/* the springy arm */}
          <g transform={`rotate(${a} 205 25)`}>
            <Line path={[[205, 25], [205, 150]]} color="#475569" w={6} />
            <rect x={196} y={68} width={11} height={38} fill="#1e293b" />
            <Line path={[[205, 150], [196, 176]]} color="#475569" w={4} />
            <circle cx={195} cy={180} r={9} fill="#1e293b" />
          </g>
          <rect x={190} y={14} width={30} height={14} fill="#78350f" />
          <path d="M 98 186 A 36 36 0 0 1 170 186 Z" fill="#facc15" stroke="#a16207" strokeWidth={3} transform={`translate(0 ${ringing ? Math.sin(s.t * 60) * 2 : 0}) rotate(90 160 186)`} />
          {/* contact screw */}
          <Line path={[[s.gap ? 212 : 206 - s.x * 16, 120], [275, 120]]} color="#b45309" w={6} />
          <rect x={262} y={108} width={10} height={24} fill="#92400e" />
          {v.on ? <circle cx={s.gap ? 210 : 206 - s.x * 16} cy={120} r={6 + Math.sin(s.t * 50) * 2} fill="#fef08a" stroke="#f59e0b" /> : v.running && <T x={236} y={108} size={11} color="#dc2626">open!</T>}
          <T x={322} y={124} size={11}>contact screw</T>
          {ringing && <E e="💥" x={175} y={180} size={24} />}
          {ringing && [0, 1, 2].map((i) => <path key={i} d={`M ${100 - i * 14} ${155 + i * -4} Q ${82 - i * 14} 185 ${100 - i * 14} ${215 + i * 4}`} fill="none" stroke="#f97316" strokeWidth={3} />)}
          <T x={335} y={50} size={13}>strokes</T>
          <T x={335} y={78} size={24} color="#ea580c">{s.hits}</T>
          {hit && s.gap === 0 && <T x={300} y={170} size={13} color="#dc2626">stuck at the magnet</T>}
        </>
      )
    },
    model: 'Shown slower than real. A door bell strikes ten times a second or more.',
    tests: [
      ['Only one DING', 'screw in tight, enough turns, and press Start.', (s) => s.gap === 0 && s.hits >= 1 && s.x > 0.9 && s.t - s.at > 0.8],
      ['Make it ring again and again', 'turn the screw back, so that the arm can break its own contact.', (s) => s.gap === 1 && s.hits >= 5 && s.t - s.at < 0.8],
    ],
    explore: ['How few turns are still enough for ringing?', 'What would happen if the arm were made of copper instead of iron?', 'Where else does something switch itself on and off? Think of a fridge or an iron.'],
    learn: [
      ['A magnet you can switch off', 'Current in a wire makes a magnetic field around it. In a coil (solenoid) the fields add up, and an iron core makes them much stronger. Without current the magnet is gone at once.', { gap: 1, turns: 80, x: 0.2 }],
      ['Today: electromagnets everywhere', 'Maglev trains float on electromagnets. They sort iron from rubbish, open doors with a card, and turn every motor. And the idea “go and switch yourself off” lives on in the clock of every computer.', { gap: 0, turns: 100, x: 1 }],
    ],
    ask: ['Why does the hammer of the bell go back?', ['The bell pushes it', 'It breaks the contact, the magnet goes off, and the spring pulls it back', 'Somebody lets go of the button'], 1, 'Then the contact closes again, and it starts anew.'],
    play: [{ secs: 2 }, { gap: 1, secs: 4 }],
  }),

  // ---------- 13. Our Environment ----------
  lab(10, {
    id: 'b10-tenpercent',
    title: 'The 10% game',
    part: ['Eagle scale', '🦅', 'A scale for the food that reaches the last animal. It closes the loop when there is enough to live.'],
    out: { kind: 'lamp', color: 'green', what: 'the eagle lives' },
    problem: 'A lake gets one single spray of insect poison, so thin that nobody notices. Years later the eagles have no young any more, and nobody had ever sprayed an eagle …',
    guess: ['grass takes in 10 000 units of energy from the sun. How much reaches the snake, three steps further?', ['10 000', 'About 10', 'About 3 000'], 1, 'Only about a tenth is passed on at each step, the rest is used for living or goes as heat: 10 000 → 1 000 → 100 → 10. That is why there are so few big hunters. But poison is NOT lost on the way. It piles up!'],
    start: { sun: 2000, steps: 4, poison: 0, dose: 0, shown: 0 },
    controls: [
      { kind: 'slide', key: 'sun', label: '☀️ Energy in the plants', min: 2000, max: 20000, step: 1000, ends: ['little', 'much'] },
      { kind: 'slide', key: 'steps', label: '🔗 Who does the eagle eat?', min: 2, max: 4, step: 1, ends: ['insects (short chain)', 'snakes (long chain)'] },
      { kind: 'toggle', key: 'poison', label: '☠️ A little poison on the field', on: '☠️ The field was sprayed' },
    ],
    step: (s, dt) => ({ dose: clamp(s.dose + (s.poison ? 0.35 : -0.25) * dt), shown: s.shown + (s.steps - s.shown) * dt * 3 }),
    wire: (s) => contact(s.sun / 10 ** s.steps >= 1 && !(s.dose > 0.8 && s.steps > 2)),
    say: (s, v) => {
      const left = s.sun / 10 ** s.steps
      return s.dose > 0.8 ? (s.steps > 2 ? `On the plant 1 unit of poison, in the eagle ${5 ** s.steps}! Its eggs break. (Nobody ever sprayed it.)` : 'With a short chain much less poison piles up. The eagle survives.') : v.on ? `${left >= 10 ? Math.round(left) : left.toFixed(1)} of ${s.sun.toLocaleString('en-IN')} units reach the eagle. Enough!` : `Only ${left.toFixed(1)} of ${s.sun.toLocaleString('en-IN')} units reach the eagle. It needs at least 1. It starves.`
    },
    draw: (s, v) => {
      const chain = s.steps === 2 ? [0, 1, 4] : s.steps === 3 ? [0, 1, 2, 4] : [0, 1, 2, 3, 4]
      const h = 178 / chain.length
      return (
        <>
          <Place is="day" floor={215} />
          <E e="☀️" x={35} y={32} size={42} />
          {chain.map((f, i) => {
            const y = 210 - (i + 1) * h
            const w = 250 - i * (190 / (chain.length - 1 || 1))
            const e = s.sun / 10 ** i
            const dots = Math.round(s.dose * Math.min(16, 1 + i * (i + 1) * 0.8))
            return (
              <g key={f}>
                <rect x={170 - w / 2} y={y} width={w} height={h - 3} rx={5} fill={['#86efac', '#fde68a', '#fdba74', '#fca5a5', '#c4b5fd'][i]} stroke="#1e293b" strokeWidth={2} />
                <E e={FOOD_E[f]} x={170 - w / 4} y={y + h / 2 - 2} size={Math.min(30, h - 8)} fade={i === chain.length - 1 && !v.on && v.running ? 0.35 : 1} />
                <T x={170 + w / 5} y={y + h / 2 + 4} size={i > 2 ? 10 : 13}>{e >= 10 ? Math.round(e).toLocaleString('en-IN') : e.toFixed(1)}</T>
                {s.dose > 0.05 && Array.from({ length: dots }, (_, j) => <circle key={j} cx={170 - w / 2 + 8 + ((j * 37) % Math.max(10, w - 16))} cy={y + 7 + ((j * 13) % Math.max(4, h - 16))} r={3} fill="#7e22ce" />)}
                <T x={305} y={y + h / 2 + 4} size={11} anchor="start">{FOODS[f]}</T>
              </g>
            )
          })}
          {v.running && chain.slice(1).map((f, i) => {
            const y = 210 - (i + 1) * h
            return <T key={f} x={60 - ((s.t * 14 + i * 9) % 30)} y={y + h / 2} size={12} color="#dc2626">♨ 90%</T>
          })}
          <E e={v.on ? '🐣' : '🥀'} x={365} y={35} size={32} />
        </>
      )
    },
    model: '10 percent is an average. Real steps pass on between 5 and 20 percent, and real webs have many more animals.',
    tests: [
      ['Feed the eagle at the end of the long chain', 'the eagle eats snakes. How much energy must the plants catch?', (s, v) => v.on && s.steps === 4],
      ['Feed it with little sun', 'go back below 5 000. What can you change about the chain?', (s, v) => v.on && s.sun < 5000 && s.steps < 4 && s.poison === 0],
      ['Find out where the poison goes', 'long chain, enough sun, spray the field and wait.', (s, v) => !v.on && s.steps === 4 && s.sun >= 10000 && s.dose > 0.8],
    ],
    explore: ['A field can feed 10 people with rice, or 1 person with meat from animals that ate the rice. Why?', 'Why does a food chain hardly ever have more than five steps?', 'Which rubbish of your day will still be there in 500 years? Plastic, peel, paper, glass?'],
    learn: [
      ['Energy gets less, poison gets more', 'Each living being uses most of its food for moving and keeping warm. Only about 10 percent is built into its body and passed on. Poisons such as DDT are not broken down, so they collect at the top of the chain.', { sun: 10000, steps: 4, shown: 4 }],
      ['Today: the vultures of India', 'In the 1990s nearly all of India’s vultures died. The reason was a pain medicine for cattle that they ate with the dead cows. It was banned for cattle in 2006, and breeding centres help the birds to come back.', { sun: 12000, steps: 4, shown: 4, poison: 1, dose: 1 }],
    ],
    ask: ['Plants hold 5 000 units of energy. How much reaches the animal that eats the plant eater?', ['500', '50', '5'], 1, '5 000 → 500 (plant eater) → 50 (its hunter).'],
    play: [{ sun: 12000 }, { sun: 3000, steps: 2 }, { sun: 12000, steps: 4, poison: 1, secs: 3.5 }],
  }),
]
