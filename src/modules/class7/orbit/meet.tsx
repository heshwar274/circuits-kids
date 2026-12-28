import type { Meets } from '../../game/Meet'
import { Board, Says } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { EarthBall } from '../../art/Space'
import { Txt } from '../../kit'
import { Luna, Sky, Sol, Specs, Top } from './art'

export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'How will you see the Earth? Tap!', items: [
    { name: 'From above', say: 'You look at the Earth from above. The white point is the North Pole.', draw: (_, t) => <Sky><Top x={230} y={92} r={62} hour={12 + t * 0.6} /></Sky> },
    { name: 'Light and dark', say: 'The Sun can only shine on one side. The other side is dark.', draw: (_, t) => <Sky><Sol x={60} y={92} r={36} t={t} /><Top x={310} y={92} r={56} hour={12} /></Sky> },
  ] },
  '2.2.1': { kind: 'meet', todo: 'Pictures in the sky. Tap!', items: [
    { name: 'Constellation', say: 'People see pictures in groups of stars. Orion is a hunter with a belt of three stars.', draw: () => <Sky><path d="M190 34L212 88L194 150M270 38L248 82L268 146M212 88L230 85L248 82M190 34L270 38M194 150L268 146" stroke="#64748b" strokeWidth="2" fill="none" />{[[190, 34], [270, 38], [212, 88], [230, 85], [248, 82], [194, 150], [268, 146]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={6} fill="#fff" />)}</Sky> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'The Earth does not stand straight. Tap!', items: [
    { name: 'Axis', say: 'Imagine a stick through both poles. The Earth turns round it. This is its axis.', draw: () => <Sky><g transform="rotate(23 230 92)"><path d="M230 8V176" stroke="#facc15" strokeWidth="6" /><EarthBall x={230} y={92} r={52} /></g></Sky> },
    { name: 'Straight and slanted light', say: 'Straight light falls on a small spot: hot. Slanted light spreads out: less warm.', draw: () => <Board><path d="M90 20H140V140H90Z" fill="#fde047" opacity="0.7" /><path d="M250 20H300L420 140H320Z" fill="#fde047" opacity="0.4" /><path d="M40 143H430" stroke="#a5672a" strokeWidth="8" /><Txt x={115} y={174} size={18} fill="#fff">hot</Txt><Txt x={370} y={174} size={18} fill="#fff">less warm</Txt></Board> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'What can the Moon do? Tap!', items: [
    { name: 'A shadow in space', say: 'The Moon is a ball of rock. The Sun shines on it, so it has a shadow behind it.', draw: (_, t) => <Sky><Sol x={60} y={92} r={40} t={t} /><path d="M230 66L420 86V98L230 118Z" fill="#000" opacity="0.8" /><Luna x={230} y={92} r={26} dark /></Sky> },
  ] },
  '4.2.1': { kind: 'meet', todo: 'Special glasses. Tap!', items: [
    { name: 'Eclipse glasses', say: 'They are almost black. Only a tiny bit of sunlight comes through.', draw: () => <Board light><g transform="translate(230 92) scale(2.2)"><Specs c="#0b1020" /></g><Says>almost black</Says></Board> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'The Earth has a shadow, too. Tap!', items: [
    { name: 'The big shadow', say: 'Behind the Earth lies a long, dark shadow in space.', draw: (k, t) => <Sky><Sol x={50} y={92} r={40} t={t} /><path d={`M230 48L${mix(230, 450, k)} ${mix(48, 64, k)}V${mix(136, 120, k)}L230 136Z`} fill="#000" opacity="0.85" /><EarthBall x={230} y={92} r={44} /></Sky> },
  ] },
}
