import { mix } from '../game/ease'
import { Txt } from '../kit'
import { Board } from '../game/MeetArt'
import type { MeetPart } from '../game/Meet'
import { Space } from '../art/Space'
import { PLANETS } from './cast'
import { Planet } from './parts'

// 👋 What Class 6 Chapter 12 asks is met first: north, east and west, and five planets.
export const MEETS = {
  sides: { kind: 'meet', todo: 'North, east, west: where are they?', items: [
    { name: 'The four sides', say: 'Look to the north. East is on your right, west is on your left.', draw: () => <Board light><circle cx={230} cy={104} r={70} fill="#fff" stroke="#334155" strokeWidth="5" /><path d="M230 48L244 104H216Z" fill="#e11d48" /><path d="M230 160L244 104H216Z" fill="#94a3b8" /><Txt x={230} y={26} size={18}>north</Txt><Txt x={346} y={110} size={18}>east</Txt><Txt x={114} y={110} size={18}>west</Txt><Txt x={230} y={198} size={18}>south</Txt></Board> },
    { name: 'Sunrise', say: 'The Sun comes up in the east.', draw: (k) => <Board light><rect width={460} height={210} fill="#fdba74" /><circle cx={360} cy={mix(190, 90, k)} r={26} fill="#facc15" /><rect y={150} width={460} height={60} fill="#4d7c0f" /><Txt x={360} y={186} size={18} fill="#fff">east</Txt><Txt x={90} y={186} size={18} fill="#fff">west</Txt></Board> },
  ] },
  planets: { kind: 'meet', todo: 'Meet the planets! Look at each one.', items: [
    { name: 'Mercury', say: 'Mercury: small and grey. The nearest to the Sun.', draw: (k) => <Space><Planet i={0} x={230} y={100} s={(28 / PLANETS[0].r) * (0.8 + 0.2 * k)} c={PLANETS[0].c} r={PLANETS[0].r} /></Space> },
    { name: 'Earth', say: 'Earth: blue and green. Our home.', draw: (k) => <Space><Planet i={2} x={230} y={100} s={(46 / PLANETS[2].r) * (0.8 + 0.2 * k)} c={PLANETS[2].c} r={PLANETS[2].r} /></Space> },
    { name: 'Mars', say: 'Mars: the red planet.', draw: (k) => <Space><Planet i={3} x={230} y={100} s={(36 / PLANETS[3].r) * (0.8 + 0.2 * k)} c={PLANETS[3].c} r={PLANETS[3].r} /></Space> },
    { name: 'Jupiter', say: 'Jupiter: the giant with stripes.', draw: (k) => <Space><Planet i={4} x={230} y={100} s={(74 / PLANETS[4].r) * (0.8 + 0.2 * k)} c={PLANETS[4].c} r={PLANETS[4].r} /></Space> },
    { name: 'Saturn', say: 'Saturn: the one with big rings.', draw: (k) => <Space><Planet i={5} x={230} y={100} s={(50 / PLANETS[5].r) * (0.8 + 0.2 * k)} c={PLANETS[5].c} r={PLANETS[5].r} /></Space> },
  ] },
} satisfies Record<string, MeetPart>
