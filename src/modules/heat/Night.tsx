import { useEffect, useState } from 'react'
import { Bubble, Buddy } from '../art/Creatures'
import { ease, mix } from '../game/ease'
import Same from '../game/Same'
import { beep, cheer, thud } from '../game/sounds'
import { Cards, Go, Note, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { Stage, Txt } from '../kit'
import { useVoice } from '../voice'
import { ARIF, DAD, MUM, SARA, STEPS } from './cast'
import { Bed, Bowl, Clinic, Digital, Hand, NightStrip } from './parts'

// 🌙 The ending: midnight. The student measures alone: the right thermometer, wait for the beep, tell the doctor number AND unit. The
// doctor decides about the medicine; the line on the chart goes down, and in the morning Mini is well.

const TALE = { // shown and spoken
  tool: { text: 'Midnight! Doctor Sara is on the way. She calls: how hot is Mini now? What do you take?' },
  wait: { text: 'It is under the tongue. Take it out at the right time!' },
  say: { text: 'It shows 40.1. What do you tell the doctor?' },
  come: { text: 'Now she knows exactly what to do. She comes and gives the right medicine.' },
  down: { text: 'You measure every hour. Look, the line goes down!' },
  well: { text: 'Good morning, Mini! 37 degrees. You did not guess, you measured!' },
}
type Part = keyof typeof TALE | 'home'
const HOME: [string, string][] = [
  ['The three bowls', 'The bath water feels different'],
  ['The red line climbs', 'The thermometer in your school'],
  ['Wait for the beep', 'When you have fever'],
  ['Hot soup: laboratory', 'The oven at the bakery'],
  ['The fever chart', 'The weather on the phone'],
]
const TOOLS = [{ id: 'hand', name: 'My hand', art: <Hand x={0} y={6} s={0.5} /> }, { id: 'clinical', name: 'Clinical', art: <Digital x={-33} y={0} s={0.48} shows="" /> }, { id: 'lab', name: 'Laboratory', art: <g transform="rotate(72)"><rect x={-5} y={-32} width={10} height={54} rx={5} fill="#fff" stroke="#94a3b8" strokeWidth="2" /><path d="M0 22V-8" stroke="#e11d48" strokeWidth="3" /><circle cy={25} r={7} fill="#e11d48" /></g> }]
const TELL = [{ id: 'very', name: 'Very hot!' }, { id: 'number', name: '40.1' }, { id: 'right', name: '40.1 °C' }]
const NO: Record<string, string> = { hand: 'A hand can be wrong. Remember Mum and Dad!', lab: 'The laboratory thermometer is for water and soup, not for a body.', very: 'Very hot is not a number. The doctor needs to know exactly.', number: '40.1 what? Celsius or Fahrenheit? Say the unit too.' }
const LINE = [40.1, 39.4, 38.5, 37.6, 37]
export default function Night({ onOver }: { best?: number; onOver: () => void }) {
  const [part, setPart] = useState<Part>('tool')
  const [s, setS] = useState(0)
  const [note, setNote] = useState('')
  const { say } = useVoice()
  const go = (p: Part) => { setPart(p); setS(0); setNote('') }
  const t = useClock((dt) => {
    const n = s + dt
    setS(n)
    if (part === 'wait' && s < 5 && n >= 5) beep()
    if (part === 'come' && n >= 6) go('down')
    if (part === 'down' && n >= 6) { cheer(); go('well') }
  })
  const text = part === 'home' ? '' : TALE[part].text
  useEffect(() => {
    if (text) say(text)
    // speak when the words change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])
  const wrong = (id: string) => { thud(); setNote(NO[id]); say(NO[id]) }
  if (part === 'home') return <><NightStrip at={STEPS.length} /><Same title="The clinic and you" text="You can help at home too. Do not guess how hot it is. Measure it!" heads={['🌙 The clinic', '🏠 You']} steps={STEPS} rows={HOME} go="🌡️ I will measure!" onOk={onOver} /></>
  const v = mix(35, 40.1, ease(s, 0, 5) ** 0.8)
  const walk = mix(520, 330, ease(s, 0.6, 2.8))
  return (
    <div className="space-y-3">
      <NightStrip at={STEPS.length} />
      <p role="status" className="rounded-2xl bg-white px-4 py-3 text-center text-xl font-extrabold text-slate-800">{text}</p>
      <Stage w={460} h={250} label={text}>
        <Clinic morning={part === 'well'}>
          <Bed x={24} y={236} t={t} s={1.1} hot={part !== 'well'} feel={part === 'well' ? 'happy' : part === 'down' ? 'tired' : 'sad'} />
          {(part === 'tool' || part === 'wait' || part === 'say') && <Buddy p={ARIF} x={404} y={242} s={1.3} t={t} feel={part === 'say' ? 'wow' : 'think'} />}
          {(part === 'wait' || part === 'say') && <><Digital x={76} y={164} s={0.5} a={12} shows="" /><Digital x={150} y={82} s={1.45} shows={part === 'say' ? '40.1' : v.toFixed(1)} beep={part === 'say' || s > 5} /></>}
          {part === 'come' && <><Buddy p={SARA} x={walk} y={242} s={1.4} t={t} walk={s < 2.8} flip point={s > 2.8} /><g transform={`translate(${walk + 26} 218)`}><rect x={-4} y={-20} width={34} height={26} rx={5} fill="#e11d48" /><path d="M13 -14v14M6 -7h14" stroke="#fff" strokeWidth="4.4" /></g>{s > 3 && <Bubble x={330} y={48} text="Good work!" w={124} />}</>}
          {part === 'down' && <g transform="translate(226 34)"><rect width={218} height={158} rx={12} fill="#fff" /><rect x={12} y={126} width={194} height={7} fill="#86efac" /><path d={LINE.map((q, i) => `${i ? 'L' : 'M'}${24 + i * 42} ${130 - (q - 37) * 36}`).join('')} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(s, 0.4, 5)} stroke="#e11d48" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />{LINE.map((q, i) => s > 0.4 + i * 1.1 && <circle key={q} cx={24 + i * 42} cy={130 - (q - 37) * 36} r={7} fill="#e11d48" />)}<Txt x={148} y={30} size={18} fill="#15803d">37 = healthy</Txt></g>}
          {part === 'well' && <><Buddy p={MUM} x={270} y={242} s={1.35} t={t} wave /><Buddy p={DAD} x={338} y={242} s={1.4} t={t} wave /><Buddy p={SARA} x={408} y={242} s={1.35} t={t} wave /><Pill x={160} y={118} w={96} fill="#16a34a" ink="#fff">37 °C</Pill><Bowl x={222} y={196} w={44} c="#f0a04a" steam t={t} /></>}
        </Clinic>
      </Stage>
      {part === 'tool' && <Cards ask={{ right: 'clinical' }} items={TOOLS} onPick={(id) => (id === 'clinical' ? (cheer(), go('wait')) : wrong(id))} />}
      {part === 'wait' && <Go onClick={() => { if (s < 5) { thud(); setS(0); setNote('Too early! Wait for the beep.'); return say('Too early! Wait for the beep.') } cheer(); go('say') }}>✋ Take it out</Go>}
      {part === 'say' && <Cards ask={{ right: 'right' }} items={TELL.map((x) => ({ ...x, art: <g><path d="M-30 -24H30Q34 -24 34 -18V8Q34 14 28 14H2L-10 26V14H-28Q-34 14 -34 8V-18Q-34 -24 -30 -24Z" fill="#dbeafe" /><path d="M-18 -10H18M-18 0H8" stroke="#1d4ed8" strokeWidth="4" strokeLinecap="round" /></g> }))} onPick={(id) => (id === 'right' ? (cheer(), go('come')) : wrong(id))} />}
      <Note>{note}</Note>
      {part === 'well' && <Go onClick={() => go('home')}>🏠 And at your home? ➜</Go>}
    </div>
  )
}
