import type { Meets } from '../../game/Meet'
import { Says } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { standAt } from '../../game/grip'
import { Reach } from '../../game/RealParts'
import { Arrow, Balance, Crate, Deck, Hull, Moony, Sea } from './art'
import { APPU, RAJU } from './cast'

const PULL = 25 // half a crate
export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'What is a force? Tap!', items: [
    { name: 'Push', say: 'A push is a force. The arrow shows where it goes.', draw: (k, t) => { const x = mix(200, 330, k); return <Deck t={t}><Crate x={x} y={206} s={1.1} /><Reach p={RAJU} x={standAt(x - PULL - 6, 1.2, 8)} y={206} s={1.2} t={t} lean={8} walk={k > 0 && k < 1} /><Arrow x={x + 40} y={150} w={60} /></Deck> } },
    { name: 'Pull', say: 'A pull is a force, too.', draw: (k, t) => { const x = mix(110, 230, k); return <Deck t={t}><Crate x={x} y={206} s={1.1} /><path d={`M${x + 24} 178H${x + 70}`} stroke="#a16207" strokeWidth="6" /><Reach p={APPU} x={standAt(x + 70, 1.2, -8, true)} y={206} s={1.2} t={t} lean={-8} flip walk={k > 0 && k < 1} /></Deck> } },
  ] },
  '1.3.1': { kind: 'meet', todo: 'How do two forces work together? Tap!', items: [
    { name: 'Newton, N', say: 'We measure a force in newtons, N. A bigger number means a stronger push.', draw: (_, t) => <Deck t={t}><Arrow x={130} y={90} w={50} /><Arrow x={130} y={140} w={190} /><Says y={186}>10 N and 40 N</Says></Deck> },
    { name: 'Balanced', say: 'Two equal forces against each other are balanced. Nothing starts to move.', draw: (_, t) => <Deck t={t}><Crate x={230} y={206} s={1.2} /><Arrow x={110} y={176} w={70} /><Arrow x={350} y={176} w={-70} c="#2563eb" /><Says y={50}>equal: it stays</Says></Deck> },
  ] },
  '2.1.1': { kind: 'meet', todo: 'What brakes a crate? Tap!', items: [
    { name: 'Friction', say: 'When two things rub, a force brakes them. This force is friction.', draw: (k, t) => { const x = mix(110, 330, 1 - (1 - k) * (1 - k)); return <Deck t={t}><Crate x={x} y={206} s={1.1} />{k < 1 && <Arrow x={x - 30} y={198} w={-50} />}<Says y={50}>it brakes</Says></Deck> } },
  ] },
  '3.2.1': { kind: 'meet', todo: 'Two forces that need no hand. Tap!', items: [
    { name: 'Gravity', say: 'The Earth pulls everything down. This pull is gravity.', draw: (k, t) => <Deck t={t}><circle cx={230} cy={mix(30, 192, k * k)} r={14} fill="#dc2626" /><Arrow x={300} y={80} w={-60} up c="#7c3aed" /></Deck> },
    { name: 'Charge', say: 'Rubbing can charge a thing. A charged thing pulls small bits of paper from afar.', draw: (k, t) => <Deck t={t}><rect x={130} y={70} width={200} height={16} rx={5} fill="#f59e0b" />{[0, 1, 2, 3].map((i) => <rect key={i} x={170 + i * 34} y={mix(196, 90, k)} width={12} height={9} fill="#fff" stroke="#64748b" />)}</Deck> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'How do you measure a pull? Tap!', items: [
    { name: 'Spring balance', say: 'A spring balance has a spring inside. The stronger the pull, the longer it gets.', draw: (k, t) => <Deck t={t}><Balance x={230} y={10} n={mix(100, 500, k)} name="" /></Deck> },
  ] },
  '4.1.2': { kind: 'meet', todo: 'Two words that people often mix up. Tap!', items: [
    { name: 'Mass', say: 'Mass is how much matter is in a thing. We measure it in kilograms, kg.', draw: () => <Moony><Crate x={230} y={206} name="1 kg" s={1.4} /></Moony> },
    { name: 'Weight', say: 'Weight is how strongly a thing is pulled down. We measure it in newtons, N.', draw: () => <Moony><Crate x={200} y={206} name="1 kg" s={1.4} /><Arrow x={290} y={116} w={-80} up /></Moony> },
  ] },
  '5.2.1': { kind: 'meet', todo: 'What happens when a thing goes into water? Tap!', items: [
    { name: 'Pushed away', say: 'A thing in water needs room. It pushes water away, so the water rises.', draw: (k, t) => <Sea y={mix(120, 104, k)} t={t}><circle cx={230} cy={mix(40, 150, k)} r={34} fill="#64748b" /></Sea> },
    { name: 'Upthrust', say: 'The water pushes back, from below. This push is the upthrust.', draw: (_, t) => <Sea y={100} t={t}><Hull x={230} y={100} w={130} /><Arrow x={230} y={186} w={40} up c="#2563eb" /></Sea> },
  ] },
}
