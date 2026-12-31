import { Buddy } from '../art/Creatures'
import { Paint } from '../art/Nature'
import { Room } from '../art/Places'
import { EarthBall, MoonBall, Space } from '../art/Space'
import Clip from '../game/Clip'
import { ease, mix } from '../game/ease'
import { Pill } from '../game/ui'
import { Txt } from '../kit'
import { SAM } from './cast'
import { Bolt, Hand, Ruler } from './parts'

// 🎬 One short clip for each level.
type P = { onEnd?: () => void }

// 🖐️ "5 hands": the door that comes is too big
export function DoorClip({ onEnd }: P) {
  return (
    <Clip
      title="A door of 5 hands"
      onEnd={onEnd}
      length={7.4}
      lines={[{ at: 0, text: 'They order a door of 5 hands.' }, { at: 2.4, text: 'But the door maker has very big hands!' }, { at: 5, text: 'The door does not fit.' }]}
      draw={(t) => (
        <Room floor={204} shelf={false}>
          {t < 5 ? (
            <g>
              <Pill x={300} y={52} w={210}>Door: 5 hands</Pill><rect x={30} y={112} width={400} height={20} rx={3} fill="url(#i2-orange)" />
              {[0, 1, 2, 3, 4].map((i) => t > 2.4 + i * 0.4 && <Hand key={i} x={70 + i * 80} y={140} w={78} skin="#8d5524" sleeve="#334155" />)}
            </g>
          ) : (
            <g>
              <rect x={150} y={84} width={150} height={128} rx={10} fill="url(#i2-yellow)" /><rect x={186} y={104} width={78} height={108} rx={6} fill="#14284b" />
              <g transform={`translate(${mix(420, 268, ease(t, 5, 5.7)) + (t > 5.7 && t < 6.6 ? Math.sin(t * 30) * 3 : 0)} 98)`}><rect width={128} height={114} rx={6} fill="url(#i2-orange)" /><circle cx={18} cy={60} r={5} fill="#fff" /></g>
              {t > 5.8 && <Pill x={230} y={46} w={130} fill="#e11d48" ink="#fff">Too wide!</Pill>}
            </g>
          )}
        </Room>
      )}
    />
  )
}
// 👁️ from the side the end seems to stand at another mark
export function EyeClip({ onEnd }: P) {
  return (
    <Clip
      title="Where is your eye?"
      onEnd={onEnd}
      length={7}
      lines={[{ at: 0, text: 'From the side, the end of the bolt seems to be at 7.' }, { at: 3.4, text: 'From straight above, you see the right mark: 6.' }]}
      draw={(t) => { const k = ease(t, 3.4, 4.4); const ex = mix(118, 268, k); const ey = mix(58, 38, k); const hit = mix(304, 268, k); return <g><Paint /><rect width={460} height={250} fill="url(#i2-wall)" /><Ruler x={52} y={168} px={36} /><Bolt x={52} y={150} w={216} /><path d={`M${ex} ${ey + 10}L${hit} 168`} stroke={k > 0.9 ? '#16a34a' : '#e11d48'} strokeWidth="3.6" strokeDasharray="8 6" /><Eye x={ex} y={ey} />{t > 1 && <circle cx={hit} cy={195} r={19} fill="none" stroke={k > 0.9 ? '#16a34a' : '#e11d48'} strokeWidth="4.4" />}</g> }}
    />
  )
}
export const Eye = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><path d="M-26 0Q0 -24 26 0Q0 24 -26 0Z" fill="#fff" stroke="#334155" strokeWidth="3" /><circle r={10} fill="#0f8bd8" /><circle r={4.6} fill="#0b1220" /><circle cx={3} cy={-3} r={2.4} fill="#fff" /></g>

// 🔢 the ladder of units
export function LadderClip({ onEnd }: P) {
  const rows = [['1 kilometre', '1000 metres', 300], ['1 metre', '100 centimetres', 170], ['1 centimetre', '10 millimetres', 70]] as const
  return (
    <Clip
      title="Big and small units"
      onEnd={onEnd}
      length={7.4}
      lines={[{ at: 0, text: 'One kilometre is 1000 metres.' }, { at: 2.6, text: 'One metre is 100 centimetres.' }, { at: 5, text: 'One centimetre is 10 millimetres.' }]}
      draw={(t) => <g><Paint /><rect width={460} height={250} fill="url(#i2-night)" />{rows.map(([a, b, w], i) => { const at = [0, 2.6, 5][i]; return (i === 0 || t > at) && <g key={a} opacity={i ? ease(t, at, at + 0.4) : 1} transform={`translate(0 ${18 + i * 78})`}><rect x={24} y={0} width={412} height={64} rx={14} fill="#fff" /><Txt x={42} y={26} size={20} anchor="start">{a}</Txt><Txt x={418} y={26} size={20} anchor="end" fill="#be123c">{`= ${b}`}</Txt><rect x={42} y={38} width={w * ease(t, at + 0.3, at + 1.2) * 1.25} height={14} rx={3} fill="url(#i2-yellow)" /></g> })}</g>}
    />
  )
}
// 🎢 the same Sam: still for the seat, moving for the Moon
export function FrameClip({ onEnd }: P) {
  return (
    <Clip
      title="Is Sam moving?"
      onEnd={onEnd}
      length={7}
      lines={[{ at: 0, text: 'Look at the seat. Sam stays in his place. He does not move.' }, { at: 3.4, text: 'Look at the Moon. Sam comes nearer and nearer. He moves!' }]}
      draw={(t) => t < 3.4 ? (
        <g><Paint /><rect width={460} height={250} fill="#d7e1ec" /><rect x={286} y={34} width={140} height={110} rx={55} fill="#0b1220" /><circle cx={372} cy={86} r={20} fill="#d9dee6" /><path d="M96 122Q96 104 114 104H142V206H96Z" fill="#334155" /><rect x={96} y={186} width={118} height={26} rx={10} fill="#475569" /><Buddy p={SAM} x={168} y={236} s={1.3} t={t} /><path d="M146 156L196 186" stroke="#f2b530" strokeWidth="9" strokeLinecap="round" /><Pill x={150} y={48} w={190} fill="#16a34a" ink="#fff">seat: he stays</Pill></g>
      ) : (
        <Space t={t}><EarthBall x={40} y={210} r={44} /><MoonBall x={400} y={92} r={mix(34, 84, ease(t, 3.4, 7))} /><g transform={`translate(${mix(110, 236, ease(t, 3.4, 7))} ${mix(170, 128, ease(t, 3.4, 7))}) rotate(68)`}><path d="M-20 34V-26Q-18 -52 0 -60Q18 -52 20 -26V34Z" fill="url(#i2-white)" /><circle cy={-16} r={11} fill="url(#i2-glass)" /><path d={`M-9 34Q0 ${60 + Math.sin(t * 40) * 6} 9 34Z`} fill="#ff9d2e" /></g><Pill x={130} y={40} w={190} fill="#e11d48" ink="#fff">Moon: he moves</Pill></Space>
      )}
    />
  )
}
