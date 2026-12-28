import type { Meets } from '../../game/Meet'
import { Board, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { EarthBall } from '../../art/Space'
import { Txt } from '../../kit'
import { Hill, Lit, Phase, Sat, Sun } from './art'

const row = (from: number, to: number, t: number, a: string, b: string) => <Hill t={t}>{[0, 1, 2, 3].map((i) => <Phase key={i} x={74 + i * 104} y={76} r={34} p={mix(from, to, i / 3)} glow={false} />)}<Txt x={230} y={148} size={19} fill="#fff">{a}</Txt><Says>{b}</Says></Hill>
export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'Three faces of the Moon. Tap!', items: [
    { name: 'New Moon', say: 'At new Moon you see no Moon at all.', draw: (_, t) => <Hill t={t}><Phase x={230} y={86} r={54} p={0} glow={false} /></Hill> },
    { name: 'Half Moon', say: 'About a week later you see one half.', draw: (_, t) => <Hill t={t}><Phase x={230} y={86} r={54} p={0.25} /></Hill> },
    { name: 'Full Moon', say: 'After about two weeks you see the whole circle.', draw: (_, t) => <Hill t={t}><Phase x={230} y={86} r={54} p={0.5} /></Hill> },
  ] },
  '1.1.2': { kind: 'meet', todo: 'Four words for two halves of the month. Tap!', items: [
    { name: 'Waxing', say: 'To wax means to grow. In India these two weeks are Shukla Paksha.', draw: (_, t) => row(0.06, 0.5, t, 'waxing', 'Shukla Paksha') },
    { name: 'Waning', say: 'To wane means to get smaller. These two weeks are Krishna Paksha.', draw: (_, t) => row(0.5, 0.94, t, 'waning', 'Krishna Paksha') },
  ] },
  '1.2.1': { kind: 'meet', todo: 'Two special days. Tap!', items: [
    { name: 'Purnima', say: 'Purnima is the day of the full Moon.', draw: (_, t) => <Hill t={t}><Phase x={230} y={80} r={52} p={0.5} /><Says>full Moon</Says></Hill> },
    { name: 'Amavasya', say: 'Amavasya is the day of the new Moon.', draw: (_, t) => <Hill t={t}><Phase x={230} y={80} r={52} p={0} glow={false} /><Says>new Moon</Says></Hill> },
  ] },
  '2.1.1': { kind: 'meet', todo: 'Look at the whole thing from space. Tap!', items: [
    { name: 'The Moon’s way', say: 'The Moon goes round the Earth. Its way is called an orbit.', draw: (_, t) => <Board><circle cx={230} cy={92} r={76} fill="none" stroke="#64748b" strokeWidth="3" strokeDasharray="7 7" /><EarthBall x={230} y={92} r={26} /><Lit x={230 + Math.cos(-t) * 76} y={92 + Math.sin(-t) * 76} r={12} /></Board> },
    { name: 'Its light', say: 'The Moon makes no light. The Sun shines on one half of it. The other half is dark.', draw: (_, t) => <Board><Sun x={40} y={92} r={34} t={t} />{[70, 92, 114].map((y) => <Way key={y} d={`M96 ${y}h120m-12 -8l12 8l-12 8`} c="#fde047" w={4} />)}<Lit x={310} y={92} r={48} from={-1} /></Board> },
  ] },
  '4.2.2': { kind: 'meet', todo: 'The Earth moves in two ways. Tap!', items: [
    { name: 'It turns', say: 'The Earth turns round itself, like a top. Here you look at it from above.', draw: (_, t) => <Board><g transform={`translate(230 86) rotate(${-t * 40})`}><circle r={56} fill="#0284c7" /><path d="M-8 -48Q28 -50 40 -24Q26 -8 10 -20ZM-50 -10Q-34 -30 -22 -12Q-26 12 -42 20ZM8 30Q30 18 40 30Q24 52 6 50Z" fill="#4ade80" /><circle r={13} fill="#fff" /></g><Way d="M150 122Q230 190 310 122m-18 -1l18 1l-1 18" c="#facc15" w={5} /></Board> },
    { name: 'It travels', say: 'And it travels round the Sun, on a long way.', draw: (_, t) => <Board><ellipse cx={230} cy={92} rx={170} ry={70} fill="none" stroke="#64748b" strokeWidth="3" /><Sun x={230} y={92} r={24} t={t} /><EarthBall x={230 + Math.cos(-t * 0.8) * 170} y={92 + Math.sin(-t * 0.8) * 70} r={13} /></Board> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'What is six hours? Tap!', items: [
    { name: 'A quarter day', say: 'A day has 24 hours. 6 hours are one quarter of a day.', draw: (k) => <Board light><circle cx={230} cy={92} r={64} fill="#fff" stroke="#334155" strokeWidth="5" />{k > 0.3 && <path d="M230 92V28A64 64 0 0 1 294 92Z" fill="#f59e0b" />}<Says>6 of 24 hours</Says></Board> },
  ] },
  '5.2.1': { kind: 'meet', todo: 'What flies up there? Tap!', items: [
    { name: 'Satellite', say: 'A satellite goes round a planet. The Moon is one, made by nature.', draw: (_, t) => <Board><circle cx={230} cy={92} r={74} fill="none" stroke="#64748b" strokeWidth="3" strokeDasharray="7 7" /><EarthBall x={230} y={92} r={28} /><Lit x={230 + Math.cos(-t) * 74} y={92 + Math.sin(-t) * 74} r={12} /></Board> },
    { name: 'Made by people', say: 'People send up machines that go round the Earth, too. They look down and pass on calls.', draw: () => <Board><EarthBall x={230} y={250} r={130} /><Sat x={230} y={62} s={1.2} /></Board> },
  ] },
}
