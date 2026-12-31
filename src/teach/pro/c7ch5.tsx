import { E, Flame } from '../../modules/game/art'
import { mix, rnd } from '../../modules/game/ease'
import { range } from '../../modules/game/tools'
import { loop, mod, sway } from '../films/tools'
import { Chip, Germ, Glow, S, Sky, T } from './kit'
import type { Pro } from './types'

const PRO: Pro = [
  {
    e: '🌀', name: 'The metal that remembers', job: 'material', wiki: 'Shape-memory alloy', proof: ['nickel', 'stent', 'martensite', 'heat'],
    draw: (t, k) => { const b = k[1] * (k[2] > 0.5 ? 0.5 + 0.5 * Math.cos(t * 0.8) : 1); return <g><Sky c="lab" /><path d={`M40 120${range(9).map((i) => `L${62 + i * 22} ${120 + (i % 2 ? 1 : -1) * 34 * b}`).join('')}L260 120`} stroke="#64748b" strokeWidth="8" fill="none" strokeLinejoin="round" /><T x={90} y={40} k={k[0]}>a straight wire</T><T x={96} y={196} k={k[1]}>bend it, cold</T><S k={k[2]}><Flame x={200} y={226} s={1} t={t} /><T x={256} y={40} hot>warm: straight again!</T></S><S k={k[3]}><rect x={300} y={90} width={140} height={60} rx={30} fill="#fecaca" stroke="#dc2626" strokeWidth="4" /><path d={`M326 ${120 - 8 - sway(t) * 14}L414 ${120 + 8 + sway(t) * 14}M326 ${120 + 8 + sway(t) * 14}L414 ${120 - 8 - sway(t) * 14}`} stroke="#475569" strokeWidth="4" /><T x={370} y={184} ok>opens a blood vessel</T></S></g> },
    how: [['A straight wire', 'This wire is half nickel, half titanium. In the factory it learnt one shape at 500 degrees: straight.'], ['Bend it cold', 'Now you bend it as you like. It stays bent. That is a physical change: no new substance.'], ['Warm it: it remembers', 'In warm water it jumps back into its old shape. Its atoms have two orders, one for cold, one for warm.'], ['It works by itself', 'A tiny folded net goes into a blood vessel. The warmth of the body opens it, exactly there.']],
    num: ['1,000,000 ×', 'So often good wires of this kind can bend and come back.'],
    uses: ['❤️ Nets for the heart', '🦷 Wires for teeth', '👓 Glasses that you can sit on', '🛰️ Unfolding parts in space'],
    hard: 'It must be cooled before it works again, and that is slow. So it is strong, but no fast muscle for a robot.',
    think: 'Which thing should change its shape by itself when it gets warm: a window, a roof, a valve?',
  },
  {
    e: '🚗', name: 'The box that cleans exhaust gas', job: 'chem', wiki: 'Catalytic converter', proof: ['platinum', 'carbon monoxide', 'nitrogen', 'honeycomb'],
    draw: (t, k) => <g><Sky c="lab" /><path d="M20 104H130L160 70H300L330 104H440V146H330L300 180H160L130 146H20Z" fill="#cbd5e1" stroke="#475569" strokeWidth="4" /><S k={k[0]}>{range(6).map((i) => <circle key={i} cx={24 + loop(t * 0.25 + i / 6, 1) * 130} cy={114 + (i * 17) % 26} r={7} fill={['#ef4444', '#a16207', '#7c3aed'][i % 3]} />)}<T x={70} y={84} no>three poisons</T></S><S k={k[1]}>{range(6).map((i) => <path key={i} d={`M166 ${84 + i * 17}H296`} stroke="#fbbf24" strokeWidth="6" />)}<T x={230} y={42}>honeycomb with platinum</T></S><S k={k[2]}>{range(5).map((i) => <Glow key={i} x={180 + i * 26} y={92 + (i * 37) % 70} r={9 + sway(t * 4 + i) * 6} c="#fff" o={0.9} />)}<T x={230} y={212}>they change each other</T></S><S k={k[3]}>{range(6).map((i) => <circle key={i} cx={310 + loop(t * 0.25 + i / 6, 1) * 126} cy={114 + (i * 17) % 26} r={7} fill={['#bae6fd', '#86efac', '#e2e8f0'][i % 3]} stroke="#64748b" />)}<T x={390} y={84} ok>better air</T></S></g>,
    how: [['Three poisons come in', 'From the engine come carbon monoxide, unburnt fuel and nitrogen oxides. All three are bad for people.'], ['A honeycomb with a metal skin', 'In the box is a honeycomb with thousands of channels. On the walls lies a very thin skin of platinum and similar metals.'], ['A chemical change on the wall', 'On the metal the poisons meet and change each other into new substances. The metal helps, but it is not used up. That is a catalyst.'], ['Nitrogen, water, carbon dioxide', 'Nine of ten poison particles are gone. The CO₂ is still there: that is why we also need electric cars.']],
    num: ['2 to 3', 'So many football fields large is the surface of all channels together, in a box as big as a shoe box.'],
    uses: ['🚗 Cars and motorcycles', '🏭 Making fertiliser and plastics', '🍳 Self-cleaning ovens', '🚀 Small satellite engines'],
    hard: 'When it is cold, it does not work. The first minute after the start is the dirtiest. Also, platinum is expensive, so thieves steal the box.',
    think: 'A helper that changes others and stays the same: where would you like to have one, in chemistry or in your class?',
  },
  {
    e: '💥', name: 'An explosion that saves you', job: 'auto', wiki: 'Airbag', proof: ['sodium azide', 'accelerometer', 'milliseconds', 'nitrogen'],
    draw: (t, k) => { const u = k[3] > 0.4 ? Math.min(1, mod(t, 5) * 1.4) : 0; return <g><Sky c="lab" /><path d="M20 206Q30 130 110 130H150" stroke="#475569" strokeWidth="7" fill="none" /><g transform={`translate(${mix(0, -10, u)} 0)`}><path d="M280 206V150Q280 120 262 110" stroke="#2563eb" strokeWidth="34" strokeLinecap="round" fill="none" /><circle cx={246} cy={78} r={24} fill="#c98a55" /></g><path d="M150 150L176 100" stroke="#0f172a" strokeWidth="9" strokeLinecap="round" /><ellipse cx={mix(166, 190, u)} cy={112} rx={8 + 32 * u} ry={14 + 38 * u} fill="#f8fafc" stroke="#94a3b8" strokeWidth="3" /><S k={k[0]}><Chip x={70} y={90} n="bump!" /><T x={76} y={40}>a chip feels the crash</T></S><S k={k[1]}><Glow x={148} y={158} r={20 + sway(t, 9) * 8} c="#f97316" o={1} /><T x={130} y={226}>a spark, an igniter</T></S><S k={k[2]}><T x={360} y={120}>solid becomes gas</T><T x={360} y={150}>60 litres!</T></S><T x={350} y={34} k={k[3]} ok>full in 0.03 seconds</T></g> },
    how: [['A chip feels the crash', 'A small chip measures how hard the car brakes. In a crash it is far harder than any brake. It decides in a few thousandths of a second.'], ['Heat starts it', 'The chip sends a current to a tiny wire. It gets hot and reaches the ignition temperature of a powder.'], ['Powder becomes gas', 'The powder burns in a flash and makes much gas. A handful of solid becomes a full bag.'], ['Soft, then empty again', 'The bag is full before your head arrives. Small holes let the gas out, so that you sink in softly.']],
    num: ['0.03 s', 'You need ten times as long for one blink of your eye.'],
    uses: ['🚗 Cars', '🏍️ Jackets for motorcycle riders', '👵 Belts that protect hips in a fall', '🚀 Landing on Mars, in 1997 and 2004'],
    hard: 'It must never open by mistake, and always when needed, even after 15 years. It works only with a seat belt; without one it can hurt you.',
    think: 'Which accident in your area happens often? Could something open, close or stop there in a tenth of a second?',
  },
  {
    e: '🟦', name: 'Pulling an object out of liquid', job: 'design', wiki: 'Stereolithography', proof: ['resin', 'photopolymer', 'ultraviolet', 'layer'],
    draw: (t, k) => { const h = 20 + mod(t * 9, 80) * k[2]; return <g><Sky c="lab" /><rect x={60} y={160} width={170} height={50} rx={6} fill="#f59e0b" opacity="0.6" stroke="#92400e" strokeWidth="4" /><T x={76} y={234} k={k[0]}>liquid resin</T><S k={k[1]}><path d="M145 250L110 206H180Z" fill="#a78bfa" opacity={0.5 + sway(t, 4) * 0.4} /><T x={220} y={234}>UV light draws</T></S><S k={k[2]}><rect x={100} y={170 - h - 14} width={90} height={12} fill="#475569" /><path d={`M108 ${170 - h}H182L172 170H118Z`} fill="#fbbf24" stroke="#b45309" strokeWidth="3" /><path d={`M145 ${170 - h - 14}V20`} stroke="#475569" strokeWidth="6" /><T x={110} y={24}>it hardens and rises</T></S><S k={k[3]}><E x={360} y={110} s={64}>🦷</E><T x={360} y={44} ok>exactly your tooth</T><T x={350} y={180}>chain on chain: no way back</T></S></g> },
    how: [['A liquid that waits for light', 'In the basin is a liquid of small molecules, called resin. In the dark nothing happens.'], ['Light draws a slice', 'Ultraviolet light shines from below in the form of one slice. There the molecules join to long chains.'], ['It hardens and rises', 'Where light was, the liquid is solid now. The plate goes up a little, the next slice follows.'], ['No way back', 'It looks like freezing, but it is a chemical change: warm it, and it does not become liquid again.']],
    num: ['0.05 mm', 'So fine are the slices. You cannot feel the steps with your finger.'],
    uses: ['🦷 Teeth and braces', '👂 Hearing aids that fit exactly', '💍 Forms for jewellery', '🎬 Figures for films'],
    hard: 'The liquid is not healthy for skin and lungs, and sunlight makes many parts brittle after years. Chemists look for safer, plant-based resins.',
    think: 'Something should fit exactly to one person’s body. What would you print, and for whom?',
  },
  {
    e: '🧱', name: 'Concrete that heals itself', job: 'civil', wiki: 'Self-healing concrete', proof: ['bacteria', 'crack', 'calcium', 'water'],
    draw: (t, k) => { const h = k[3] * Math.min(1, mod(t, 6) / 4); return <g><Sky c="day" ground="#78716c" y={226} /><rect x={30} y={70} width={260} height={156} fill="#a8a29e" stroke="#57534e" strokeWidth="4" />{range(12).map((i) => <circle key={i} cx={48 + rnd(i) * 224} cy={90 + rnd(i, 2) * 120} r={6} fill="#d6d3d1" stroke="#57534e" />)}<S k={k[0]}><path d="M160 70L152 100L168 126L156 156L164 184" stroke="#1c1917" strokeWidth={9 * (1 - h) + 0.5} fill="none" /><path d="M160 70L152 100L168 126L156 156L164 184" stroke="#fef9c3" strokeWidth={9 * h} fill="none" /><T x={90} y={44} no>rain, heat: a crack</T></S><S k={k[1]}>{range(4).map((i) => <circle key={i} cx={158 + (i % 2) * 6} cy={24 + loop(t * 0.6 + i / 4, 1) * 120} r={4} fill="#0ea5e9" />)}<T x={250} y={44}>water comes in</T></S><S k={k[2]}>{range(4).map((i) => <Germ key={i} x={[128, 190, 130, 192][i]} y={[104, 130, 160, 184][i]} s={0.5} t={t} />)}<T x={376} y={110}>sleeping bacteria wake</T></S><S k={k[3]}><T x={376} y={160} ok>they make limestone</T><T x={376} y={194}>crack closed</T></S></g> },
    how: [['Weather breaks everything', 'Rain, heat and cold break rocks. That is weathering, and it breaks bridges, too. It begins with a crack thinner than a hair.'], ['Water comes in', 'Water runs through the crack to the steel inside. The steel rusts, gets thicker and breaks the concrete from inside.'], ['Sleeping bacteria wake up', 'In this concrete sleep bacteria with a little food. They can wait for a hundred years. Water wakes them.'], ['They make limestone', 'They eat, breathe and make limestone. It fills the crack. When it is dry again, they sleep on.']],
    num: ['0.8 mm', 'About so wide cracks could be closed in tests, within some weeks.'],
    uses: ['🌉 Bridges', '🚇 Tunnels', '🌊 Walls at the sea', '🚰 Water tanks'],
    hard: 'It costs more than normal concrete. A builder saves today, a city pays in 30 years. So not only chemistry decides, but also who pays.',
    think: 'Skin heals, concrete can heal. Which other thing of yours should repair itself?',
  },
]
export default PRO
