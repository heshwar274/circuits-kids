import type { Meets } from '../../game/Meet'
import { Board, Says } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Buddy } from '../../art/Creatures'
import { Drops, Germ, Guard, Needle, Rods, Ward } from './art'
import { KIRAN, MEERA, RAHI, SUNNY } from './cast'

export const MEETS: Meets = {
  '2.1.1': { kind: 'meet', todo: 'How does a doctor find out what you have? Tap!', items: [
    { name: 'Symptom', say: 'What only you can feel is a symptom. You must tell it to the doctor.', draw: (_, t) => <Ward><Buddy p={SUNNY} x={230} y={186} s={1.2} t={t} feel="tired" /><Says>I feel sick</Says></Ward> },
    { name: 'Sign', say: 'What others can see or measure is a sign.', draw: (_, t) => <Ward><Buddy p={SUNNY} x={160} y={186} s={1.2} t={t} feel="tired" /><Buddy p={KIRAN} x={310} y={186} s={1.3} t={t} feel="think" /><Says>I can see it</Says></Ward> },
  ] },
  '2.2.1': { kind: 'meet', todo: 'Why do some diseases spread? Tap!', items: [
    { name: 'Germ', say: 'A germ is a tiny thing that can make you ill. It can travel to other people.', draw: (k, t) => <Ward><Buddy p={RAHI} x={110} y={186} s={1.1} t={t} feel="tired" /><Buddy p={MEERA} x={350} y={186} s={1.1} t={t} />{[0, 1, 2].map((i) => <Germ key={i} x={mix(140, 300, k) + i * 16} y={90 + (i % 2) * 20} s={0.5} t={t} />)}</Ward> },
    { name: 'No germ', say: 'Some diseases have no germ. They cannot jump to anybody.', draw: (_, t) => <Ward><Buddy p={RAHI} x={170} y={186} s={1.1} t={t} feel="tired" /><Buddy p={MEERA} x={290} y={186} s={1.1} t={t} feel="happy" /></Ward> },
  ] },
  '3.2.1': { kind: 'meet', todo: 'Germs use different roads. Tap!', items: [
    { name: 'Droplets', say: 'When you cough, tiny drops fly out. Germs fly with them.', draw: (_, t) => <Ward><Buddy p={RAHI} x={130} y={186} s={1.3} t={t} feel="tired" /><Drops x={168} y={84} t={t} /></Ward> },
    { name: 'Water and food', say: 'Some germs sit in dirty water or food. You swallow them.', draw: (_, t) => <Board light><path d="M170 30L184 150H276L290 30" fill="none" stroke="#64748b" strokeWidth="6" /><path d="M175 60L184 147H276L285 60Z" fill="#c2a574" />{[0, 1, 2].map((i) => <Germ key={i} x={206 + i * 26} y={90 + (i % 2) * 26} s={0.5} t={t} />)}</Board> },
    { name: 'Insects', say: 'Some mosquitoes carry germs from one person to the next when they bite.', draw: (_, t) => <Board light><g transform={`translate(${230 + Math.sin(t * 3) * 30} ${84 + Math.sin(t * 5) * 8}) scale(2)`}><path d="M-4 -4Q-30 -26 -18 -2ZM4 -4Q26 -28 20 -3Z" fill="#bae6fd" stroke="#64748b" /><ellipse rx={15} ry={5} fill="#334155" /><circle cx={-18} r={5} fill="#334155" /><path d="M-22 1L-34 8M-6 4L-12 18M0 4L2 19M7 4L14 17" stroke="#334155" strokeWidth="2" fill="none" /></g></Board> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'Your body has guards. Tap!', items: [
    { name: 'Immune system', say: 'Guard cells in your blood catch germs. Together they are your immune system.', draw: (_, t) => <Board light><Guard x={150} y={92} s={1.6} awake /><Germ x={310} y={92} s={0.9} t={t} /></Board> },
    { name: 'Vaccine', say: 'A vaccine shows the guards a harmless part of the germ. So they learn how it looks.', draw: () => <Board light><Needle x={130} y={92} s={1.3} /><Guard x={320} y={92} s={1.6} awake /></Board> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'Two kinds of germs, and one medicine. Tap!', items: [
    { name: 'Bacteria', say: 'Bacteria are tiny living cells.', draw: (_, t) => <Board light><Rods x={160} y={80} s={1.8} t={t} /><Rods x={300} y={110} s={1.8} t={t} /></Board> },
    { name: 'Virus', say: 'A virus is no cell. It is built in quite another way.', draw: (_, t) => <Board light><Germ x={230} y={92} s={1.7} t={t} /></Board> },
    { name: 'Antibiotic', say: 'An antibiotic is a medicine that breaks parts which only bacteria have.', draw: () => <Board light><g transform="translate(230 92) rotate(-25)"><rect x={-64} y={-24} width={128} height={48} rx={24} fill="#fff" stroke="#64748b" strokeWidth="4" /><path d="M0 -24H40Q64 -24 64 0T40 24H0Z" fill="#ef4444" /></g></Board> },
  ] },
}
