import type { Meets } from '../../game/Meet'
import { Board, Says } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Mini, Shield } from './art'

const lake = (k: 'plankton' | 'fish' | 'eagle', y: number, s: number, t: number, w: string) => <g><rect width={460} height={264} fill="#bfe3ff" /><rect y={90} width={460} height={174} fill="#3b82c4" /><g transform={`translate(230 ${y + Math.sin(t * 2) * 5})`}><circle r={46} fill="#fff" opacity="0.85" /><Mini k={k} x={0} y={0} s={s} /></g><Says x={380} y={40} w={130}>{w}</Says></g>
export const MEETS: Meets = {
  '3.1.1': { kind: 'meet', todo: 'We measure energy in joule. How much is that? Tap!', items: [
    { name: '1 joule, J', say: '1 joule lifts a small apple one metre high.', draw: (k) => <Board light><path d="M130 180H330" stroke="#64748b" strokeWidth="5" /><path d="M320 180V50" stroke="#94a3b8" strokeWidth="4" /><path d="M310 50H330M310 180H330" stroke="#94a3b8" strokeWidth="4" /><Says x={390} y={110} w={90}>1 m</Says><circle cx={220} cy={mix(162, 60, k)} r={20} fill="#dc2626" /><path d={`M220 ${mix(142, 40, k)}q2 -10 10 -12`} stroke="#166534" strokeWidth="4" fill="none" /><rect x={196} y={mix(182, 80, k)} width={48} height={8} rx={4} fill="#b5743a" /><path d={`M220 ${mix(188, 86, k)}V230`} stroke="#b5743a" strokeWidth="13" /></Board> },
  ] },
  '4.2.1': { kind: 'meet', todo: 'Who lives in the lake? And what flowed in? Tap!', items: [
    { name: 'Plankton', say: 'Plankton: tiny living things that float in the water.', draw: (_k, t) => lake('plankton', 140, 1, t, 'tiny') },
    { name: 'Fish', say: 'A fish eats a lot of plankton.', draw: (_k, t) => lake('fish', 140, 1, t, 'eats plankton') },
    { name: 'Eagle', say: 'The fish eagle eats many fish.', draw: (_k, t) => lake('eagle', 60, 1, t, 'eats fish') },
    { name: 'Pesticide', say: 'A pesticide is a poison against insects on the fields. Rain can wash it into the lake.', draw: (k) => <g><rect width={460} height={264} fill="#bfe3ff" /><path d="M0 70L200 110V264H0Z" fill="#7cb35e" /><rect x={200} y={124} width={260} height={140} fill="#3b82c4" />{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={mix(40 + i * 14, 210 + i * 26, k)} cy={mix(82 + i * 3, 130 + (i % 3) * 18, k)} r={6} fill="#dc2626" />)}</g> },
  ] },
  '4.2.2': { kind: 'meet', todo: 'Now look up, high into the air. Tap!', items: [
    { name: 'UV rays', say: 'The Sun also sends UV rays. You cannot see them. Too many harm skin and eyes.', draw: (_k, t) => <Board><circle cx={60} cy={50} r={34} fill="#fde047" />{[0, 1, 2].map((i) => <path key={i} d={`M${110 + i * 20} ${90 - i * 30}${Array.from({ length: 9 }, (_, j) => `q8 ${j % 2 ? 9 : -9} 17 6`).join('')}`} stroke="#c084fc" strokeWidth="5" fill="none" strokeDasharray="20 6" strokeDashoffset={-t * 40} />)}</Board> },
    { name: 'Ozone layer', say: 'High above us lies a layer with ozone gas. It stops most of the UV rays.', draw: (_k, t) => <Shield hole={0} t={t} /> },
  ] },
  '5.1.2': { kind: 'meet', todo: 'How do bacteria eat? Tap!', items: [
    { name: 'Enzyme', say: 'Bacteria cut their food with enzymes. An enzyme fits only one kind of food, like a key fits one lock.', draw: (k) => <Board><path d="M250 60H370V150H250V122H282V88H250Z" fill="#a16207" /><path d={`M${mix(80, 170, k)} 60H${mix(150, 248, k)}V88H${mix(182, 280, k)}V122H${mix(150, 248, k)}V150H${mix(80, 170, k)}Z`} fill="#8b5cf6" /><Says>{k > 0.9 ? 'it fits' : 'enzyme and food'}</Says></Board> },
  ] },
}
