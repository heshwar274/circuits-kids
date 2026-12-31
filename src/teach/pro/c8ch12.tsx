import { E } from '../../modules/game/art'
import { mix, rnd } from '../../modules/game/ease'
import { range } from '../../modules/game/tools'
import { loop, mod, sway } from '../films/tools'
import { Drone, Germ, Glow, Plant, S, Sat, Scr, Sky, T, Win } from './kit'
import type { Pro } from './types'

const PRO: Pro = [
  {
    e: '🐅', name: 'Counting tigers by their stripes', job: 'wild', wiki: 'Camera trap', proof: ['infrared', 'tiger', 'motion', 'wildlife'],
    draw: (t, k) => { const x = mix(-30, 250, loop(t * 0.14, 1)); return <g><Sky c="green" ground="#4d7c0f" y={190} />{[30, 110, 210, 280].map((q) => <E key={q} x={q} y={140} s={80}>🌳</E>)}<E x={x} y={190} s={54} flip>🐅</E><S k={k[0]}>{[60, 250].map((q) => <g key={q}><rect x={q} y={150} width={22} height={28} rx={4} fill="#1f2937" /><circle cx={q + 11} cy={160} r={5} fill="#38bdf8" /></g>)}{Math.abs(x - 90) < 14 && <Glow x={70} y={160} r={50} c="#fff" o={0.9} />}<T x={96} y={24}>warm and moving: click!</T></S><S k={k[1]}><Scr x={330} y={46} w={114} h={74}><path d="M340 60q10 10 0 24t4 28M358 56q12 14 2 30t4 26M378 58q10 12 0 26t6 30M398 58q-6 14 4 24t-2 30M418 60q8 10 -2 22t6 30" stroke="#fb923c" strokeWidth="5" fill="none" /></Scr><T x={386} y={142}>stripes = fingerprint</T></S><T x={120} y={228} k={k[2]}>seen once, seen again?</T><T x={350} y={204} k={k[3]} ok>India 2022: 3,682 tigers</T></g> },
    how: [['A camera waits', 'In the forest hang thousands of cameras, two at each place, for both sides. If something warm moves, they take a photo.'], ['Every tiger has its own stripes', 'No two tigers have the same stripes. A program compares them, like fingerprints.'], ['Seen once, seen again', 'Mark, and look how often you see the same ones again. Few new ones: you have nearly all. Many new ones: there are many more. From this one calculates.'], ['What the number tells', 'If the tiger is well, deer, grass and water are well. The one at the top shows the health of the whole ecosystem.']],
    num: ['47 million', 'So many photos did the count of 2022 bring. No person can look at them all: a program sorted out tigers from cows and leaves.'],
    uses: ['🐅 Tigers and leopards', '🐘 Which way do elephants use?', '🚨 Finding poachers', '🐦 At the village pond'],
    hard: 'Tigers leave the forest, and half of India’s forest is outside the parks. Who counts there, and who pays for the lost cow?',
    think: 'Count the crows or dogs in your area, without counting any twice. How do you recognise single ones?',
  },
  {
    e: '🚁', name: 'Drones that plant a forest', job: 'plant', wiki: 'Aerial seeding', proof: ['seed', 'drone', 'forest', 'fire'],
    draw: (t, k) => <g><Sky c="day" ground="#a16207" y={186} /><S k={k[0]}><Scr x={16} y={40} w={100} h={74}>{range(12).map((i) => <rect key={i} x={18 + (i % 4) * 24} y={42 + Math.floor(i / 4) * 23} width={23} height={22} fill={rnd(i) > 0.5 ? '#22c55e' : '#92400e'} />)}</Scr><T x={76} y={24}>map: soil, water, slope</T></S><S k={k[1]}><Drone x={180 + sway(t, 0.7) * 120} y={66} t={t} />{range(7).map((i) => <circle key={i} cx={160 + i * 24} cy={90 + mod(t * 80 + i * 41, 100)} r={5} fill="#57340a" />)}<T x={370} y={40}>balls: seed, soil, fungi</T></S><S k={k[2]}>{range(6).map((i) => <Plant key={i} x={150 + i * 30} y={194} s={0.4} k={sway(t * 0.4 + i)} />)}<T x={150} y={220}>many die, some live</T></S><T x={376} y={226} k={k[3]} ok>look again each year</T></g>,
    how: [['First the map', 'Living things need each other and the right place. Drones first map the burnt hill: soil, slope, water. The computer decides which tree fits where.'], ['Seeds in a ball', 'Each ball contains seeds, soil and helpful fungi. A drone shoots or drops one every second, also where nobody can walk.'], ['Many die', 'Ants, mice and drought eat most of them. So one mixes many kinds, and plants just before the monsoon.'], ['Look again', 'A forest is not trees in rows. Every year the drone counts what lives, and one plants again in the gaps.']],
    num: ['about 1 in 10', 'Often not even so many seeds become a tree. With the right ball it can be more.'],
    uses: ['🔥 After forest fires', '🏔️ Steep hills that slide', '🏭 Old mines', '🌊 Mangroves against storms'],
    hard: 'Counting thrown seeds makes nice news; counting trees after ten years does not. And a forest planted from one kind is no home for animals.',
    think: 'Where near you did trees disappear? Which three kinds grew there before, and who still remembers?',
  },
  {
    e: '🐦', name: 'A bird writes its diary', job: 'wild', wiki: 'Animal migration tracking', proof: ['satellite', 'tag', 'bird', 'GPS'],
    draw: (t, k) => { const u = Math.min(1, loop(t * 0.1, 1) * 1.2); return <g><Sky c="sea" /><path d="M250 20L330 10L400 40L370 90L340 160L310 100L260 70Z" fill="#a3b18a" stroke="#6b705c" strokeWidth="2" /><path d="M20 90L110 70L160 130L120 230H60L30 150Z" fill="#d6b370" stroke="#92400e" strokeWidth="2" /><path d={`M366 50Q340 150 270 140T100 170`} stroke="#ef4444" strokeWidth="3" strokeDasharray="6 5" fill="none" opacity={k[2]} /><E x={mix(366, 100, u)} y={mix(50, 170, u) + Math.sin(u * 3.14) * 36} s={34}>🦅</E><T x={300} y={196} k={k[0]}>a tag of 2 grams</T><S k={k[1]}><Sat x={200} y={36} s={0.7} /><T x={110} y={36}>place, height, heartbeat</T></S><T x={270} y={226} k={k[2]}>Nagaland → Africa</T><T x={110} y={222} k={k[3]} ok>villages protect it</T></g> },
    how: [['A very light backpack', 'Food webs do not end at a border. A small falcon carries a sensor of a few grams, with a tiny solar cell.'], ['It tells everything', 'It sends place, height and speed, sometimes even the heartbeat. A satellite passes it on.'], ['Over the ocean without a stop', 'The Amur falcon breeds in China and Siberia, rests in Nagaland and flies 3,000 kilometres over the sea to Africa.'], ['From hunters to protectors', 'In Nagaland people once caught them in nets. When they learnt what a journey it is, the villages stopped. Now guests come to see it.']],
    num: ['5 days', 'So long some fly without a stop, over water, day and night.'],
    uses: ['🦅 Finding resting places', '✈️ Warning airports', '🦠 Following bird flu', '🌋 Do animals feel earthquakes? A test'],
    hard: 'A tag must weigh less than three percent of the bird, or it harms. So the smallest birds and most insects are still a secret.',
    think: 'Which animal near you disappears for months? How would you find out where it goes?',
  },
  {
    e: '🐞', name: 'Hiring insects as farm workers', job: 'agri', wiki: 'Biological pest control', proof: ['ladybird', 'parasit', 'Trichogramma', 'predator'],
    draw: (t, k) => <g><Sky c="green" ground="#92400e" y={200} />{range(4).map((i) => <Plant key={i} x={40 + i * 60} y={204} s={1.2} />)}<S k={k[0]}>{range(4).map((i) => <E key={i} x={60 + i * 56 + sway(t + i) * 8} y={150 - (i % 2) * 20} s={24}>🐛</E>)}<T x={90} y={24} no>caterpillars eat all</T></S><S k={k[1]}>{range(6).map((i) => <g key={i} transform={`translate(${50 + i * 38 + Math.sin(t * 3 + i) * 14} ${90 + Math.cos(t * 2.4 + i * 2) * 22})`}><ellipse rx={5} ry={3} fill="#f59e0b" /><path d="M-2 -2L-6 -8M2 -2L6 -8" stroke="#94a3b8" strokeWidth="2" /></g>)}<T x={350} y={50}>wasps, smaller than a dot</T></S><S k={k[2]}><Win id="egg" x={350} y={122} r={44} c="#fef3c7"><ellipse cx={350} cy={126} rx={26} ry={20} fill="#fff" stroke="#92400e" strokeWidth="3" /><ellipse cx={350} cy={126} rx={9 + sway(t) * 4} ry={6} fill="#f59e0b" /></Win><T x={350} y={186}>their young eat the egg</T></S><T x={350} y={226} k={k[3]} ok>no poison on the food</T></g>,
    how: [['Poison helps only for a time', 'Sprays also kill the enemies of the caterpillar. After some years the caterpillars bear the poison, and the enemies are gone.'], ['Hire their enemies', 'So one breeds tiny wasps that live from caterpillars. They are smaller than a full stop and never sting people.'], ['A parasite as a helper', 'The wasp lays its egg into the egg of the moth. The young wasp eats it from inside. No caterpillar comes out.'], ['Cards in the field', 'The farmer hangs cards with thousands of eggs into the sugarcane. Indian laboratories breed them for little money.']],
    num: ['100,000', 'So many wasps for one hectare cost less than one spray.'],
    uses: ['🎋 Sugarcane, rice, cotton', '🐞 Ladybirds against plant lice', '🐟 Fish that eat mosquito larvae', '🦉 Owls against rats'],
    hard: 'A new animal from far away can become a pest itself, as the toads in Australia did. So one tests for years, and prefers the ones that already live there.',
    think: 'Who eats whom in your garden? Draw it. Which one would you like more of, and how do you invite it?',
  },
  {
    e: '🧴', name: 'Enzymes that eat plastic', job: 'bio', wiki: 'PETase', proof: ['Ideonella', 'enzyme', 'plastic', 'terephthal'],
    draw: (t, k) => { const u = k[2] * Math.min(1, mod(t, 8) / 6); return <g><Sky c="lab" /><g opacity={1 - u * 0.8}><rect x={40} y={70} width={50} height={110} rx={12} fill="#bae6fd" stroke="#0369a1" strokeWidth="4" /><rect x={54} y={54} width={22} height={16} fill="#0369a1" /></g><T x={84} y={30} k={k[0]}>PET bottle: 400 years</T><S k={k[1]}>{range(5).map((i) => <Germ key={i} x={120 + (i % 2) * 40} y={84 + i * 22} s={0.6} t={t} />)}<T x={96} y={214}>found in a rubbish heap</T></S><S k={k[2]}><path d={`M226 110${range(9).map((i) => `h12${i / 9 < u ? 'm6 0' : 'h6'}`).join('')}`} stroke="#0369a1" strokeWidth="7" /><E x={232 + u * 150} y={92} s={28}>✂️</E><T x={310} y={64}>cuts the long chain</T></S><S k={k[3]}>{range(8).map((i) => <circle key={i} cx={260 + (i % 4) * 26} cy={150 + Math.floor(i / 4) * 24} r={8} fill={i % 2 ? '#22c55e' : '#f59e0b'} />)}<T x={350} y={222} ok>pieces → a new bottle</T></S></g> },
    how: [['A substance nobody could eat', 'Decomposers eat leaves, wood and dung. Plastic is only 100 years old: nobody had learnt to eat it. A bottle stays for centuries.'], ['Somebody has learnt it', 'In 2016 Japanese researchers searched at a recycling yard. On old bottles lived a bacterium that eats PET.'], ['The scissors of the bacterium', 'It has an enzyme that cuts the long chain into its links. Engineers changed the enzyme: now it works a thousand times faster and stands heat.'], ['As good as new', 'From the links one makes new plastic, as good as the first, again and again. A first large factory is planned in France.']],
    num: ['10 hours', 'So long the best enzyme needs for nine tenths of a tonne of ground bottles, at 72 degrees.'],
    uses: ['🥤 Bottles become bottles', '👕 Clothes of polyester', '🌊 Fishing nets', '🧼 Enzymes already work in your washing powder'],
    hard: 'It eats only PET, not bags or toys. And in the sea it is too cold. The best bottle is the one that is not made.',
    think: 'What happens if such germs spread everywhere? Think of cables, pipes, hospitals. How do you keep them in the factory?',
  },
]
export default PRO
