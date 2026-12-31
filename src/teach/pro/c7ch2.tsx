import { E, Beaker } from '../../modules/game/art'
import { rnd } from '../../modules/game/ease'
import { range } from '../../modules/game/tools'
import { loop, mod, sway } from '../films/tools'
import { Bars, Chip, Flow, Num, S, Sat, Scr, Sky, T } from './kit'
import type { Pro } from './types'

const PRO: Pro = [
  {
    e: '🧪', name: 'A glass bulb that feels acid', job: 'chemist', wiki: 'Glass electrode', proof: ['pH', 'ion', 'potential', 'membrane'],
    draw: (t, k) => <g><Sky c="lab" /><Beaker x={110} y={214} w={130} h={110} level={0.7} c="#bef264" /><path d="M96 30H124V140A20 20 0 1 1 96 140Z" fill="#e0f2fe" stroke="#475569" strokeWidth="3" /><path d="M110 40V150" stroke="#94a3b8" strokeWidth="4" /><T x={186} y={24} k={k[0]}>a very thin glass bulb</T><S k={k[1]}>{range(10).map((i) => <circle key={i} cx={110 + Math.cos(i * 0.63 + t * 0.3) * (28 + sway(t * 2 + i) * 5)} cy={156 + Math.sin(i * 0.63 + t * 0.3) * 26} r={5} fill="#ef4444" />)}<T x={262} y={190}>acid parts press on it</T></S><S k={k[2]}><Flow d="M110 36V20H300V84" t={t} w={3} /><Chip x={300} y={106} n="volts" /></S><S k={k[3]}><Scr x={344} y={80} w={96} h={56}><Num x={392} y={117} s={26} c="#4ade80">{`pH ${(3.4 + Math.sin(t) * 0.05).toFixed(1)}`}</Num></Scr><T x={376} y={222} ok>a number, no colour</T></S></g>,
    how: [['A bulb of very thin glass', 'Litmus says only acidic or basic. This stick says how much. At its end is a bulb of glass, thinner than paper.'], ['Acid parts gather on the glass', 'Every acid has tiny charged parts, hydrogen ions. They gather on the glass. More acid, more of them.'], ['Charge makes a voltage', 'Outside and inside are not equal now. So a small voltage appears between the two sides of the glass.'], ['The voltage becomes a number', 'A chip turns it into the pH: 7 is neutral, below is acidic, above is basic. The next pupil gets the same number.']],
    num: ['10 times', 'One step on the pH scale means ten times more acid. From 7 to 4 it is a thousand times.'],
    uses: ['🥛 Is the milk still fresh?', '🐟 Water in fish ponds', '💊 Medicines', '🌧️ Measuring acid rain'],
    hard: 'The glass gets old, dries out and gets dirty. So before every measurement you test it with two liquids whose pH is known.',
    think: 'Which ten liquids at home would you measure, and which result would surprise your family?',
  },
  {
    e: '🧫', name: 'The strip that finds an illness', job: 'lab', wiki: 'Lateral flow test', proof: ['antibod', 'capillary', 'line', 'pregnancy'],
    draw: (t, k) => { const u = k[1] * loop(t * 0.25, 1); return <g><Sky c="body" /><rect x={40} y={90} width={380} height={60} rx={8} fill="#fff" stroke="#475569" strokeWidth="4" /><rect x={52} y={102} width={356} height={36} fill="#f1f5f9" /><S k={k[0]}><circle cx={76} cy={120} r={13} fill="#7dd3fc" /><path d={`M76 ${50 + sway(t, 2) * 10}q8 12 0 16q-8 -4 0 -16`} fill="#38bdf8" /><T x={76} y={30}>one drop</T></S><S k={k[1]}><rect x={76} y={102} width={320 * u} height={36} fill="#7dd3fc" opacity="0.45" />{range(6).map((i) => <circle key={i} cx={80 + 320 * u - i * 9} cy={110 + (i % 3) * 10} r={4} fill="#dc2626" />)}<T x={170} y={174}>red helpers ride along</T></S><S k={k[2]}><rect x={262} y={104} width={7} height={32} fill="#dc2626" /><T x={262} y={66}>test line: caught it!</T></S><S k={k[3]}><rect x={344} y={104} width={7} height={32} fill="#dc2626" /><T x={366} y={174}>control line</T><T x={230} y={222} ok>two lines: positive</T></S></g> },
    how: [['Put one drop on it', 'Turmeric changes colour with soap. This strip changes colour with an illness. You need one drop from the nose or the finger.'], ['The paper pulls the drop along', 'The paper soaks up the liquid, like a towel. On the way tiny red balls ride along. They can hold only one thing: a part of the germ.'], ['The first line catches them', 'If the germ is there, the red balls get stuck at the first line. Many together look red to us.'], ['The second line is the control', 'It must always become red. If it stays white, the test is broken. A good test tests itself.']],
    num: ['15 min', 'So long it takes, without a laboratory, without electricity.'],
    uses: ['🦠 Covid-19 and flu', '🦟 Malaria in villages', '🤰 Pregnancy', '🥛 Bad substances in milk'],
    hard: 'At the beginning of an illness there are few germs. Then the test says “no” although it is “yes”. So one negative test does not prove you are well.',
    think: 'Which question would you like to answer with a paper strip in 15 minutes?',
  },
  {
    e: '🏭', name: 'Washing the smoke of a power station', job: 'env', wiki: 'Flue-gas desulfurization', proof: ['limestone', 'gypsum', 'sulfur dioxide', 'scrubber'],
    draw: (t, k) => <g><Sky c="day" ground="#a8a29e" y={214} /><S k={k[0]}><Flow d="M14 180H130" t={t} c="#a16207" w={16} v={60} /><T x={70} y={148} no>acid smoke</T></S><rect x={130} y={50} width={110} height={164} rx={10} fill="#e2e8f0" stroke="#475569" strokeWidth="5" /><S k={k[1]}><path d="M146 74H224" stroke="#475569" strokeWidth="6" />{range(15).map((i) => <circle key={i} cx={150 + (i % 5) * 18} cy={82 + loop(t * 0.7 + i * 0.21, 1) * 116} r={4} fill="#fff" stroke="#94a3b8" />)}<T x={186} y={26}>rain of lime water</T></S><S k={k[2]}><Flow d="M240 196H296" t={t} c="#fff" /><path d="M296 212L340 166L384 212Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="3" /><T x={346} y={234}>gypsum for walls</T></S><S k={k[3]}><path d="M240 80H290V20" stroke="#cbd5e1" strokeWidth="18" fill="none" />{range(3).map((i) => <circle key={i} cx={296 + i * 34 + mod(t * 12, 30)} cy={24 - i * 3 + 10} r={14} fill="#fff" opacity="0.8" />)}<T x={380} y={74} ok>clean: mostly steam</T></S></g>,
    how: [['The smoke is an acid', 'Coal contains sulphur. When it burns, a gas appears that makes acid with water. It bites lungs, trees and old buildings.'], ['A base rains on it', 'The smoke goes through a tower. In it rains water with ground limestone, a base. Acid meets base: neutralisation.'], ['Salt and water come out', 'As in your test tube a salt appears. It is gypsum, and people make wall boards from it.'], ['Only steam leaves', 'More than nine tenths of the acid gas stay in the tower. What you see above is mostly steam.']],
    num: ['95 %', 'So much of the acid gas a good tower catches.'],
    uses: ['🏭 Power stations', '🚢 Big ships', '🗑️ Burning waste', '🏛️ Protecting marble such as the Taj Mahal'],
    hard: 'The tower is expensive and needs electricity and water. Many stations do not have one yet. And it does not catch CO₂.',
    think: 'Dirty air has a price that nobody sees on the bill. Who should pay for the tower?',
  },
  {
    e: '🚜', name: 'A pH map of the field', job: 'agri', wiki: 'Precision agriculture', proof: ['GPS', 'variable rate', 'soil', 'fertilizer'],
    draw: (t, k) => <g><Sky c="green" ground="#a16207" y={70} />{range(24).map((i) => <rect key={i} x={20 + (i % 6) * 44} y={82 + Math.floor(i / 6) * 34} width={42} height={32} fill={k[1] > 0.4 ? ['#ef4444', '#facc15', '#22c55e'][Math.floor(rnd(i) * 3)] : '#ca8a04'} stroke="#713f12" />)}<S k={k[0]}><E x={40 + mod(t, 5) * 46} y={100} s={34} flip>🚜</E><T x={96} y={24}>drives and measures</T></S><T x={150} y={232} k={k[1]}>red = too acidic</T><S k={k[2]}><Sat x={380} y={42} s={0.7} /><path d="M330 120H400L386 150H344Z" fill="#94a3b8" stroke="#334155" strokeWidth="3" />{range(8).map((i) => <circle key={i} cx={350 + (i % 4) * 10} cy={154 + loop(t * 0.8 + i * 0.3, 1) * 36} r={3} fill="#fff" />)}<T x={372} y={96}>lime only where needed</T></S><T x={376} y={220} k={k[3]} ok>less cost, more grain</T></g>,
    how: [['Drive and measure', 'Plants do not like soil that is too acidic. The farmer knows it, but where exactly? A tractor pushes a pH sensor into the soil every few metres.'], ['Make a map', 'With GPS every number gets its place. The map shows: red is too acidic, green is good.'], ['Neutralise only where needed', 'The spreader reads the map. Over red it gives much lime, over green none. By itself, while driving.'], ['Less cost, more grain', 'The farmer saves lime and fertiliser, less runs into the river, and more grows.']],
    num: ['2 cm', 'So exactly a modern tractor can drive, with help from satellites.'],
    uses: ['🌾 Lime and fertiliser', '💧 Water only where it is dry', '🐛 Spraying only sick plants', '📱 The soil health card in India, in a simpler form'],
    hard: 'Most Indian fields are small, and such a tractor is expensive. Farmers can share one, or use a cheap sensor in the hand.',
    think: 'How could ten small farmers get one good map together? Who owns the numbers?',
  },
  {
    e: '👃', name: 'A nose made of chips', job: 'ai', wiki: 'Electronic nose', proof: ['sensor', 'odor', 'pattern', 'food'],
    draw: (t, k) => <g><Sky c="lab" /><E x={52} y={150} s={52}>🧅</E><S k={k[0]}>{range(4).map((i) => <path key={i} d={`M${70 + loop(t * 0.3 + i / 4, 1) * 70} ${130 - i * 8}q8 -10 16 0t16 0`} stroke="#a855f7" strokeWidth="4" fill="none" />)}<T x={74} y={70}>smell = tiny particles</T></S><S k={k[1]}><rect x={166} y={80} width={96} height={100} rx={8} fill="#1e293b" />{range(9).map((i) => <circle key={i} cx={186 + (i % 3) * 28} cy={102 + Math.floor(i / 3) * 28} r={10} fill={`hsl(${i * 40} 80% ${35 + 35 * sway(t * 1.4 + i)}%)`} />)}<T x={200} y={206}>many different sensors</T></S><S k={k[2]}><Bars x={286} y={86} w={150} h={80} v={[0.8, 0.3, 0.6, 0.15, 0.9, 0.45]} c={['#a855f7']} /><T x={362} y={56}>a pattern, like a fingerprint</T></S><T x={376} y={204} k={k[3]} ok>onion: 97 %</T><T x={360} y={236} k={k[3]}>bad fish? gas? illness?</T></g>,
    how: [['Smell is made of particles', 'Onion and vanilla smell because tiny particles fly into your nose. In an acid or a base this smell can change.'], ['Many sensors, all different', 'The electronic nose has many small sensors. Each one reacts to several smells, but each a little differently.'], ['They make a pattern', 'One sensor alone knows little. All together they make a pattern, like a fingerprint of the smell. Your brain does the same.'], ['A computer knows the pattern', 'People first let it smell many known things. Then it recognises: onion, bad fish, leaking gas.']],
    num: ['about 400', 'So many kinds of smell sensors a human nose has. A dog has about twice as many, and far more of each.'],
    uses: ['🐟 Fresh or bad food', '⛽ Leaking gas', '🏥 Illness in the breath: still research', '☕ The same taste in every packet'],
    hard: 'Damp air and warmth change the sensors, and after months they “forget”. A real nose renews its cells every few weeks.',
    think: 'What would you like a phone to smell for you?',
  },
]
export default PRO
