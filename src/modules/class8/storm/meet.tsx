import type { Meets } from '../../game/Meet'
import { Board, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'
import { Cloud, Shore, Spin } from './art'

const ground = <rect y={140} width={460} height={124} fill="#d9b06c" />
export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'What does “area” mean? Tap!', items: [
    { name: 'Area', say: 'The area is how much ground a thing touches.', draw: () => <Board light>{ground}<rect x={80} y={60} width={110} height={80} rx={6} fill="#a5672a" /><path d="M290 60H350L320 140Z" fill="#a5672a" /><path d="M80 142H190M316 142H324" stroke="#ef4444" strokeWidth="8" /><Txt x={135} y={176} size={18}>large area</Txt><Txt x={320} y={176} size={18}>small area</Txt></Board> },
    { name: 'Pressure', say: 'Pressure tells how much force falls on each bit of area.', draw: () => <Board light>{ground}<path d="M196 90H264V140H196Z" fill="#a5672a" />{[208, 230, 252].map((x) => <Way key={x} d={`M${x} 30V78m-8 -10l8 10l8 -10`} c="#ef4444" w={5} />)}<Says>force on an area</Says></Board> },
  ] },
  '1.2.1': { kind: 'meet', todo: 'The unit of pressure. Tap!', items: [
    { name: 'Pascal, Pa', say: '1 pascal means: 1 newton on 1 square metre. That is very little.', draw: () => <Board light><path d="M140 140L190 80H340L290 140Z" fill="#bae6fd" stroke="#0284c7" strokeWidth="4" /><Way d="M240 24V96m-10 -12l10 12l10 -12" c="#ef4444" /><Txt x={300} y={52} size={20}>1 N</Txt><Txt x={212} y={166} size={18}>1 m × 1 m</Txt></Board> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'What does air do when it gets warm? Tap!', items: [
    { name: 'Warm air rises', say: 'Warm air is lighter than cool air. So it goes up, as over a fire.', draw: (_, t) => <Board light>{ground}<path d={`M206 140Q210 ${100 + Math.sin(t * 7) * 5} 230 86Q252 104 254 140Z`} fill="#f97316" />{[0, 1, 2].map((i) => <circle key={i} cx={212 + i * 18} cy={84 - ((t * 34 + i * 22) % 66)} r={7} fill="#f87171" />)}</Board> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'What is hidden in the cloud? Tap!', items: [
    { name: 'Charges', say: 'There are two kinds of charge: plus and minus. Rubbing can separate them.', draw: (k) => <Board>{[-1, 1].map((q) => [0, 1, 2].map((i) => <g key={`${q}${i}`}><circle cx={180 + i * 50} cy={92 + q * mix(18, 46, k)} r={16} fill={q < 0 ? '#ef4444' : '#0284c7'} /><Txt x={180 + i * 50} y={98 + q * mix(18, 46, k)} size={20} fill="#fff">{q < 0 ? '+' : '−'}</Txt></g>))}</Board> },
    { name: 'Discharge', say: 'When the charges jump back together, there is a spark. This is a discharge.', draw: (k) => <Board><circle cx={130} cy={92} r={30} fill="#ef4444" /><circle cx={330} cy={92} r={30} fill="#0284c7" />{k > 0.4 && <Way d="M162 92L200 74L224 106L258 78L298 92" c="#fde047" w={8} />}</Board> },
  ] },
  '4.2.2': { kind: 'meet', todo: 'How does the bolt find its way? Tap!', items: [
    { name: 'Conductor', say: 'Metal lets current through easily. It is a conductor. Wood is not a good one.', draw: (_, t) => <Board><Way d="M70 66H390" c="#cbd5e1" w={16} />{[0, 1, 2, 3].map((i) => <circle key={i} cx={80 + ((t * 70 + i * 75) % 300)} cy={66} r={6} fill="#fde047" />)}<Way d="M70 130H390" c="#a5672a" w={16} /><circle cx={70} cy={130} r={7} fill="#fde047" /><Txt x={230} y={44} size={17} fill="#fff">metal</Txt><Txt x={230} y={164} size={17} fill="#fff">wood</Txt></Board> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'What is a cyclone made of? Tap!', items: [
    { name: 'Vapour', say: 'The sun turns sea water into vapour. You cannot see it. It goes up with the warm air.', draw: (_, t) => <Shore t={t} house={false}>{[0, 1, 2].map((i) => <Way key={i} d={`M${50 + i * 36} ${136 - ((t * 22 + i * 18) % 50)}q9 -10 0 -20t0 -20`} c="#fff" w={5} />)}</Shore> },
    { name: 'Cloud', say: 'High up the vapour gets cold and turns into tiny drops: a cloud.', draw: (k, t) => <Shore t={t} house={false}><g opacity={k}><Cloud x={160} y={62} s={0.9} c="#f8fafc" /></g></Shore> },
    { name: 'Cyclone', say: 'A cyclone is a giant wheel of wind and clouds. You see it here from above.', draw: (_, t) => <Board><rect width={460} height={264} fill="#1d6fb8" /><Spin x={230} y={94} r={86} t={t} /></Board> },
  ] },
}
