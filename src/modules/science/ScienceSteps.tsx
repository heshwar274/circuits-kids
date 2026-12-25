import Same from '../game/Same'
import Strip from '../game/Strip'
import { Txt } from '../kit'
import { INK, Mars, Rover } from './Rover'

// 🔍 What the chapter is really about: the steps of science. The rover is only the example. The same five steps are
// shown in the story, above every level, and at the end next to the pen, so the student always sees where they are.

const STEPS = [['👀', 'Look'], ['❓', 'Ask'], ['💭', 'Guess'], ['🧪', 'Test'], ['✅', 'Answer']] as const
export type Step = 'Look' | 'Ask' | 'Guess' | 'Test' | 'Answer' | 'all'

// the strip above a level. at: the step the student is doing now; 'all': every step is done
export function ScienceStrip({ at }: { at: Step }) {
  return <Strip steps={STEPS} at={at === 'all' ? STEPS.length : STEPS.findIndex(([, name]) => name === at)} label="The steps of science" />
}

const MiniPen = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y}) rotate(35) scale(0.6)`}>
    <path d="M0 0L-7 -20H7Z" fill="#fbbf24" stroke={INK} strokeWidth="2" /><rect x={-8} y={-120} width={16} height={100} rx={3} fill="#2563eb" stroke={INK} strokeWidth="2" /><rect x={-8} y={-128} width={16} height={12} rx={3} fill="#1e3a8a" />
  </g>
)

// a scene of the story: at home on the left, Mars on the right, and one road of five steps for both
export function SciencePicture({ t }: { t: number }) {
  return (
    <g>
      <rect width={230} height={250} fill="#fef9c3" />
      {[40, 70, 100].map((y) => <path key={y} d={`M0 ${y}H230`} stroke="#93c5fd" strokeWidth="1.5" />)}
      <MiniPen x={86} y={124} />
      <svg x={230} y={0} width={230} height={150} viewBox="0 0 460 300"><Mars w={460} h={300} ground={230} /><Rover x={230} y={230} light="green" antenna={0} /></svg>
      <rect y={150} width={460} height={100} fill="#0f172a" />
      <Txt x={115} y={144} size={15}>at home</Txt><Txt x={345} y={144} size={15} fill="#fff">on Mars</Txt>
      <path d="M50 192H410" stroke="#475569" strokeWidth="5" />
      {STEPS.map(([emoji, name], i) => {
        const on = t > 0.5 + i * 0.6
        return (
          <g key={name} opacity={on ? 1 : 0.35}>
            <circle cx={50 + i * 90} cy={192} r={24} fill={on ? '#fcd34d' : '#334155'} stroke="#fff" strokeWidth="2.5" />
            <text x={50 + i * 90} y={201} fontSize="25" textAnchor="middle">{emoji}</text>
            <Txt x={50 + i * 90} y={237} size={15} fill="#fff">{name}</Txt>
          </g>
        )
      })}
    </g>
  )
}

// the end of the chapter: the pen and the rover side by side, row by row
const SAME: [pen: string, rover: string][] = [
  ['It does not write', 'It does not answer'],
  ['Why did it stop?', 'Why did it stop?'],
  ['The ink is finished', 'Dust blocks the Sun'],
  ['Put in new ink', 'Clean only the panel'],
  ['It writes again!', 'Beep! It works!'],
]
export const SameSteps = ({ onOk }: { onOk: () => void }) => (
  <Same
    title="Your pen and the rover: the same steps!"
    text="Look! Your pen and the rover: the same steps! That is science. It works at home, and even on Mars."
    heads={['🖊️ Your pen', '🤖 The rover']}
    steps={STEPS}
    rows={SAME}
    go="🔍 I can think like a scientist!"
    onOk={onOk}
  />
)
