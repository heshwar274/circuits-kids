import { EarthBall } from '../../modules/art/Space'
import { E, Flame, Sun } from '../../modules/game/art'
import { rnd } from '../../modules/game/ease'
import { range } from '../../modules/game/tools'
import { loop, sway } from '../films/tools'
import { Bars, Flow, Gear, Line, Num, Phone, Ray, S, Sat, Scr, Sky, Stack, T, Tank, Tower } from './kit'
import type { Pro } from './types'

const PRO: Pro = [
  {
    e: '🌲', name: 'A forest that calls for help', job: 'data', wiki: 'Wireless sensor network', proof: ['node', 'forest fire', 'temperature', 'battery'],
    draw: (t, k) => { const p: [number, number][] = [[50, 150], [120, 110], [196, 156], [262, 104]]; return <g><Sky c="green" ground="#3f6212" y={200} />{[30, 90, 150, 224, 286].map((x, i) => <E key={x} x={x} y={168 + (i % 2) * 14} s={62}>🌲</E>)}<S k={k[0]}>{p.map(([x, y]) => <g key={x}><rect x={x - 9} y={y - 12} width={18} height={24} rx={4} fill="#fff" stroke="#0f172a" strokeWidth="2.5" /><circle cx={x} cy={y - 3} r={3.5} fill="#22c55e" /></g>)}<T x={74} y={28}>boxes smell the air</T></S><S k={k[1]}><Flame x={44} y={206} s={0.9} t={t} />{range(3).map((i) => <circle key={i} cx={50 + sway(t + i) * 12} cy={130 - loop(t * 0.4 + i / 3, 1) * 50} r={8 + i * 2} fill="#94a3b8" opacity="0.6" />)}<T x={74} y={230} no>first smoke</T></S><S k={k[2]}>{p.slice(1).map(([x, y], i) => <Flow key={x} d={`M${p[i][0]} ${p[i][1]}L${x} ${y}`} t={t} c="#ef4444" w={3} />)}<Flow d="M262 104L350 84" t={t} c="#ef4444" w={3} /><Tower x={362} y={160} /><T x={250} y={56}>from box to box</T></S><S k={k[3]}><Phone x={420} y={130} s={0.9}><E x={0} y={0} s={26}>🔥</E></Phone><T x={376} y={28} ok>help in minutes</T></S></g> },
    how: [['Small boxes smell the air', 'Hundreds of small boxes hang in the forest. They measure smoke gas, warmth and dampness. A tiny solar cell gives them power.'], ['They notice the first smoke', 'A fire begins small, on the ground. The box notices the gas long before a flame is visible from far away.'], ['From box to box', 'There is no phone network. So each box whispers its message to the next one, until it reaches a tower.'], ['Help comes in minutes', 'The ranger sees the place on the phone. A small fire is put out by a few people. A big one by nobody.']],
    num: ['a few minutes', 'So fast a sensor can warn. A satellite passes only some times a day.'],
    uses: ['🔥 Forest fires', '🪓 Hearing people who cut trees at night', '🌾 Damp soil on big fields', '🏔️ Hills that begin to slide'],
    hard: 'The battery must last for years, monkeys take the boxes, and farmers burn leaves. A box that calls too often is not believed any more.',
    think: 'You have 20 such boxes. Where in your district do you hang them, and what do they measure?',
  },
  {
    e: '🛰️', name: 'Weighing water from space', job: 'space', wiki: 'GRACE and GRACE-FO', proof: ['gravity', 'groundwater', 'satellites', 'India'],
    draw: (t, k) => { const w = Math.sin(t * 0.9) * 10 * k[1]; return <g><Sky c="night" /><EarthBall x={130} y={330} r={190} /><g><Sat x={86 - w} y={70} s={0.8} /><Sat x={236 + w} y={70} s={0.8} /></g><T x={160} y={24} k={k[0]}>two satellites, one path</T><S k={k[1]}><Ray d={`M${112 - w} 70H${210 + w}`} c="#4ade80" w={4} /><T x={160} y={104}>they measure the gap</T></S><S k={k[2]}><path d="M96 170Q130 156 170 170" stroke="#38bdf8" strokeWidth="14" fill="none" /><T x={110} y={226}>much water pulls more</T></S><S k={k[3]}><Scr x={326} y={60} w={120} h={110}><Line x={334} y={70} w={104} h={88} f={(u) => 0.9 - u * 0.65 + 0.07 * Math.sin(u * 40)} c="#f87171" /></Scr><T x={380} y={196} no>groundwater falls</T><T x={370} y={232} ok>now we know it</T></S></g> },
    how: [['Two satellites, one path', 'Groundwater is under the soil. Nobody sees how much is left. Two satellites fly one behind the other and find out.'], ['They measure the gap', 'About 220 kilometres lie between them. They measure this gap to less than the width of a hair.'], ['More water pulls more', 'Water has mass, and mass pulls. Over a place with much water the first satellite is pulled forward a little. The gap grows.'], ['A map of the hidden water', 'Month after month we get a map: where the water becomes less. In the north-west of India it falls clearly.']],
    num: ['220 km', 'So far apart they fly, and they notice when the gap changes by a thousandth of a millimetre.'],
    uses: ['🚰 Seeing where groundwater is running out', '🧊 Weighing the ice of Greenland', '🌊 Finding why the sea rises', '🌵 Warning of a drought'],
    hard: 'The picture is very coarse: only areas as big as several districts are seen. For one village you still need a measured well.',
    think: 'Water that you cannot see is easily forgotten. How would you show your village each month how much is left?',
  },
  {
    e: '🧱', name: 'Bricks that no fire has seen', job: 'civil', wiki: 'Geopolymer cement', proof: ['fly ash', 'CO2', 'Portland cement', 'slag'],
    draw: (t, k) => <g><Sky c="lab" /><S k={k[0]}><path d="M20 180L70 96L120 180Z" fill="#9ca3af" /><E x={70} y={64} s={30}>🏭</E><T x={76} y={214}>ash from power stations</T></S><S k={k[1]}><Flow d="M118 150H150" t={t} /><rect x={154} y={104} width={84} height={76} rx={10} fill="#e2e8f0" stroke="#475569" strokeWidth="4" /><g transform={`rotate(${t * 90} 196 142)`}><path d="M172 142H220M196 118V166" stroke="#475569" strokeWidth="7" /></g><T x={200} y={70}>a salty liquid wakes it up</T></S><S k={k[2]}>{range(6).map((i) => <rect key={i} x={268 + (i % 2) * 48} y={106 + Math.floor(i / 2) * 26} width={44} height={22} rx={2} fill="#a8a29e" stroke="#57534e" strokeWidth="2.5" />)}<T x={320} y={204}>hard without a fire</T></S><S k={k[3]}><Bars x={384} y={90} w={66} h={86} v={[0.95, 0.3]} n={['old', 'new']} c={['#ef4444', '#22c55e']} /><T x={400} y={34} ok>less CO₂</T></S></g>,
    how: [['Begin with waste', 'Rocks and clay for bricks are resources that do not come back. But power stations have mountains of ash that nobody wants.'], ['A liquid wakes it up', 'The ash is mixed with a strong, salty liquid. Now its atoms can join in a new way.'], ['It gets hard without fire', 'Normal cement needs an oven of 1,450 degrees. This mixture gets hard at room temperature or in warm air.'], ['Strong, and better for the air', 'The blocks are as strong as others, but far less CO₂ goes into the air.']],
    num: ['8 %', 'About so much of all CO₂ made by people comes from cement. It is hidden in every wall.'],
    uses: ['🧱 Bricks and paving stones', '🛣️ Roads', '🔥 Parts that must stand fire', '🌊 Pipes for salty water'],
    hard: 'Ash is different in every power station. Today strong, tomorrow weak: a builder cannot live with that. So every load must be tested.',
    think: 'Which waste lies around in your area in large amounts? Could it become a building material, and how would you test it?',
  },
  {
    e: '🥝', name: 'Solar cells of dye and light', job: 'green', wiki: 'Perovskite solar cell', proof: ['silicon', 'efficiency', 'tandem', 'stability'],
    draw: (t, k) => <g><Sky c="day" /><Sun x={60} y={52} r={24} t={t} />{range(4).map((i) => <Ray key={i} d={`M${84 + i * 8} 70L${130 + i * 34} 112`} k={k[0]} c={['#fde047', '#38bdf8', '#f97316', '#4ade80'][i]} w={4} />)}<Stack x={110} y={114} w={170} h={24} k={k[1]} rows={[['glass', '#e0f2fe'], ['new crystal layer', '#7c2d12'], ['silicon', '#1e3a8a'], ['metal', '#94a3b8']]} /><T x={76} y={226} k={k[1]}>printed, thin</T><T x={196} y={40} k={k[0]}>sunlight: many colours</T><S k={k[2]}><Flow d="M280 126H330V194H280" t={t} c="#4ade80" /><T x={340} y={226}>each layer takes its colours</T></S><S k={k[3]}><Bars x={350} y={70} w={96} h={90} v={[0.55, 0.85]} n={['one', 'two']} c={['#1e3a8a', '#22c55e']} /><T x={396} y={40} ok>more power</T></S></g>,
    how: [['Sunlight has many colours', 'The sun is a resource that never ends. But a normal solar cell of silicon uses red light well and wastes a part of the blue.'], ['Print a second layer', 'A new kind of crystal can be mixed like ink and printed very thin on top of the silicon.'], ['Each layer takes its colours', 'The upper layer takes the blue and green light, the lower one takes the red. Nothing is doubled, little is wasted.'], ['More power from the same roof', 'Two layers together make clearly more electricity than one. That saves land and material.']],
    num: ['over 30 %', 'So much of the sunlight the best two-layer cells turn into electricity in the laboratory. Normal roofs reach about 20 %.'],
    uses: ['🏠 Small roofs in cities', '🚗 Cars and buses', '⛺ Tents and bags', '🛰️ Satellites'],
    hard: 'Rain, air and heat destroy the new crystal quickly. Silicon works for 25 years. Also, many of these cells contain a little lead, which must never get out.',
    think: 'If every window could make electricity, which building in your town would you begin with?',
  },
  {
    e: '🔋', name: 'Mining old phones', job: 'battery', wiki: 'Battery recycling', proof: ['lithium', 'cobalt', 'hydrometallurg', 'nickel'],
    draw: (t, k) => <g><Sky c="lab" /><S k={k[0]}>{range(4).map((i) => <g key={i} transform={`translate(${42 + (i % 2) * 44} ${100 + Math.floor(i / 2) * 60}) rotate(${i * 25 - 30}) scale(0.7)`}><Phone x={0} y={0} /></g>)}<T x={66} y={34}>dead phones</T></S><S k={k[1]}><Flow d="M112 134H140" t={t} /><Gear x={164} y={124} r={20} t={t} /><Gear x={196} y={124} r={20} t={-t} />{range(14).map((i) => <circle key={i} cx={150 + rnd(i) * 62} cy={156 + loop(t * 0.6 + rnd(i, 2), 1) * 40} r={3} fill="#1f2937" />)}<T x={180} y={218}>black powder</T></S><S k={k[2]}><Flow d="M218 170H246" t={t} /><Tank x={250} y={96} w={70} h={96} k={0.7} c="#a78bfa" t={t} /><T x={286} y={66}>acid dissolves metals</T></S><S k={k[3]}><Flow d="M322 150H346" t={t} />{([['Li', '#e2e8f0'], ['Co', '#3b82f6'], ['Ni', '#4ade80']] as const).map(([n, c], i) => <g key={n}><rect x={352} y={92 + i * 36} width={80} height={28} rx={5} fill={c} stroke="#334155" strokeWidth="2.5" /><Num x={392} y={112 + i * 36} s={15}>{n}</Num></g>)}<T x={376} y={226} ok>a new battery</T></S></g>,
    how: [['Collect what sleeps in drawers', 'In old phones and scooters lie metals that were dug out far away, at a high price. They do not renew themselves.'], ['Empty it and grind it', 'The batteries are emptied first, or they burn. Then machines grind them to a black powder.'], ['Dissolve and separate', 'Acid dissolves the metals. Then one metal after the other is taken out: separation of substances, as you know it.'], ['A new battery', 'Lithium, cobalt and nickel are as good as new. They can go around again and again.']],
    num: ['95 %', 'So much of cobalt and nickel good factories get back. In a rubbish heap it is zero.'],
    uses: ['🔋 New batteries', '🥇 Gold from old computers', '🔌 Copper from cables', '🧲 Magnets from old hard disks'],
    hard: 'Many people burn old electronics in the open to get the metal. That poisons them. Collecting it safely is harder than the chemistry.',
    think: 'How many dead phones and batteries lie in the houses of your class? How would you collect them all?',
  },
]
export default PRO
