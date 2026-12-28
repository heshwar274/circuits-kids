import { mix } from '../game/ease'
import { Grip } from '../game/RealParts'
import { Board } from '../game/MeetArt'
import type { MeetPart } from '../game/Meet'
import { Grain, Husk, Jar } from './parts'

// 👋 What Class 6 Chapter 9 asks is met first: grain and husk, a sieve, three ways to clean water.
export const MEETS = {
  grain: { kind: 'meet', todo: 'What is in wheat?', items: [
    { name: 'Grain', say: 'The grain is the food. It is heavy. We make flour from it.', draw: (k) => <Board light><Grain x={230} y={96} s={5} a={-20 + 10 * k} /></Board> },
    { name: 'Husk', say: 'The husk is the dry skin around it. It is very light. We do not eat it.', draw: (k) => <Board light><Husk x={mix(200, 260, k)} y={100 - Math.sin(k * 3) * 30} s={5} a={k * 40} /></Board> },
  ] },
  sieve: { kind: 'meet', todo: 'What is a sieve?', items: [
    { name: 'A sieve', say: 'A sieve has many small holes. Small things fall through. Big things stay.', draw: (k) => <Board light><path d="M120 70H340" stroke="#64748b" strokeWidth="6" strokeDasharray="14 12" /><path d="M116 40V74M344 40V74" stroke="#8a5a33" strokeWidth="10" strokeLinecap="round" />{[160, 230, 300].map((x) => <circle key={x} cx={x} cy={52} r={14} fill="#0ea5e9" />)}{[175, 201, 253, 279].map((x) => <circle key={x} cx={x} cy={mix(56, 160, k)} r={4} fill="#f59e0b" />)}</Board> },
  ] },
  ways: { kind: 'meet', todo: 'Three ways to clean water', items: [
    { name: 'Wait', say: 'Do not touch it. Heavy things sink down.', draw: (k, t) => <Board light><Jar x={230} y={184} h={150} clear={0.7 * k} mud={22 * k} floating={1 - 0.4 * k} t={t} /></Board> },
    { name: 'Pour slowly', say: 'Tip the glass. The water leaves, and what lies at the bottom stays.', draw: (k) => <Board light><g transform={`rotate(${50 * k} 180 120)`}><path d="M140 40V150H220V40" fill="#bae6fd" stroke="#64748b" strokeWidth="4" /><rect x={142} y={130} width={76} height={18} fill="#8a5a33" /><Grip x={138} y={100} a={176} len={160} /></g><path d="M250 100Q290 110 296 170" stroke="#7dd3fc" strokeWidth="8" fill="none" opacity={k > 0.7 ? 1 : 0} /><path d="M264 150V186H330V150" fill="none" stroke="#64748b" strokeWidth="4" /></Board> },
    { name: 'Filter', say: 'Water runs through a cloth with tiny holes. Small bits stay in the cloth.', draw: (k) => <Board light><path d="M140 40H320L250 110H210Z" fill="#fff" stroke="#94a3b8" strokeWidth="4" />{[190, 214, 238, 262].map((x, i) => <circle key={x} cx={x} cy={62 + (i % 2) * 14} r={5} fill="#8a5a33" />)}{[0, 0.3, 0.6].map((i) => <circle key={i} cx={230} cy={mix(116, 180, (k * 2 + i) % 1)} r={6} fill="#38bdf8" />)}</Board> },
  ] },
} satisfies Record<string, MeetPart>
