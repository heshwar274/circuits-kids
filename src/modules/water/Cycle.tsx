import { useEffect, useState } from 'react'
import { Buddy } from '../art/Creatures'
import { Country } from '../art/Places'
import { ease, mix } from '../game/ease'
import Same from '../game/Same'
import { cheer, thud } from '../game/sounds'
import { Cards, Go, Note, Pill } from '../game/ui'
import { useClock } from '../game/useClock'
import { Stage } from '../kit'
import { useVoice } from '../voice'
import { LATA, STEPS, TINKU } from './cast'
import { Bindu, Boat, DropStrip, Puddle } from './parts'

// 🔄 The ending: Bindu goes the whole way: sea → vapour → cloud → snow → river → sea → vapour → cloud → rain, and falls into the very
// yard where the puddle was. At each place the student says what is needed: heat or cold.

const WAY: { text: string; need: 'heat' | 'cold'; no: string; from: [number, number]; to: [number, number]; as: 'ice' | 'water' | 'vapour'; then: 'ice' | 'water' | 'vapour' }[] = [
  { text: 'Bindu is in the sea. How does Bindu get into the air?', need: 'heat', no: 'Cold water stays in the sea. Think of the puddle and the sun!', from: [70, 214], to: [120, 96], as: 'water', then: 'vapour' },
  { text: 'Bindu is vapour, high in the air. How does it become a cloud?', need: 'cold', no: 'Heat keeps it vapour. Think of the cold juice glass!', from: [120, 96], to: [226, 48], as: 'vapour', then: 'water' },
  { text: 'The cloud is over the peak. How does it become snow?', need: 'cold', no: 'Heat makes no snow. Water must get colder than zero degrees.', from: [226, 48], to: [366, 92], as: 'water', then: 'ice' },
  { text: 'Bindu lies as snow on the peak. How does Bindu get into the river?', need: 'heat', no: 'In the cold it stays snow. What melts it?', from: [366, 92], to: [286, 214], as: 'ice', then: 'water' },
]
const TALE = { // shown and spoken
  rain: { text: 'The river brings Bindu to the sea, the sun lifts it again… and look where it rains now!' },
  end: { text: 'The puddle is back! No water was lost. It only went on a journey, again and again.' },
}
const HOME: [string, string][] = [
  ['Ice, water, vapour', 'Freezer, tap and hot kettle'],
  ['The dry puddle', 'Your clothes on the line'],
  ['The cloud', 'A wet cold bottle'],
  ['Snow and river', 'Ice cream in the sun'],
  ['The clay pot', 'Your sweat and the fan'],
]
const Land = () => <g><path d="M280 214L366 62L462 200V214Z" fill="#7388a3" /><path d="M366 62L334 112L352 104L366 122L382 102L400 112Z" fill="#fff" /><path d="M350 124Q300 160 290 200Q280 226 200 232" stroke="#3f9fd8" strokeWidth="16" fill="none" strokeLinecap="round" /><path d="M-60 206Q0 196 60 206T170 210Q214 222 200 290H-60Z" fill="#3f9fd8" /></g>
export default function Cycle({ onOver }: { best?: number; onOver: () => void }) {
  const [at, setAt] = useState(0)
  const [s, setS] = useState(-1) // seconds of the move to the next place
  const [part, setPart] = useState<'way' | 'rain' | 'end' | 'home'>('way')
  const [note, setNote] = useState('')
  const { say } = useVoice()
  const t = useClock((dt) => {
    if (s < 0) return
    const n = s + dt
    setS(n)
    if (part === 'way' && n >= 2.2) {
      if (at < WAY.length - 1) { setAt(at + 1); setS(-1) } else { setPart('rain'); setS(0) }
    }
    if (part === 'rain' && n >= 7) { cheer(); setPart('end') }
  })
  const w = WAY[at]
  const text = part === 'way' ? w.text : part === 'home' ? '' : TALE[part].text
  useEffect(() => {
    if (text) say(text)
    // speak when the words change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])
  if (part === 'home') return <><DropStrip at={STEPS.length} /><Same title="Bindu and your home" text="The same thing happens in your home every day. Look for it!" heads={['💧 Bindu', '🏠 Your home']} steps={STEPS} rows={HOME} go="🔍 I will look for it!" onOk={onOver} /></>
  const k = s < 0 ? 0 : ease(s, 0, 2)
  return (
    <div className="space-y-3">
      <DropStrip at={STEPS.length} />
      <p role="status" className="rounded-2xl bg-white px-4 py-3 text-center text-xl font-extrabold text-slate-800">{text}</p>
      <Stage w={460} h={250} label={text}>
        {part === 'way' ? (
          <Country ground={206} houses={false} move={0}><Land /><g fill="#fff" opacity="0.95"><circle cx={196} cy={44} r={20} /><circle cx={226} cy={34} r={27} /><circle cx={258} cy={44} r={20} /><rect x={178} y={42} width={98} height={22} rx={11} /></g>
            <Bindu x={mix(w.from[0], w.to[0], k)} y={mix(w.from[1], w.to[1], k)} s={0.82} t={t} as={k > 0.4 ? w.then : w.as} feel={s >= 0 ? 'wow' : 'think'} />
            {s >= 0 && s < 1.6 && <Pill x={w.from[0] + (w.from[0] > 300 ? -74 : 84)} y={w.from[1] - 4} w={84} fill={w.need === 'heat' ? '#ff9d2e' : '#8fd3f5'}>{w.need === 'heat' ? 'heat' : 'cold'}</Pill>}
          </Country>
        ) : (
          <Country ground={186} mood={part === 'end' ? 'day' : 'grey'}><rect x={-60} y={186} width={580} height={90} fill="#c4ccd6" /><Puddle x={230} y={224} k={part === 'end' ? 1 : ease(s, 2, 6.6)} w={150} />{part === 'rain' && Array.from({ length: 40 }, (_, i) => { const y = ((t * 360 + i * 97) % 260) - 20; return <path key={i} d={`M${((i * 0.618) % 1) * 470} ${y}v12`} stroke="#e6f5fd" strokeWidth="2.6" strokeLinecap="round" /> })}
            {part === 'rain' && <Bindu x={230} y={mix(-40, 196, ease(s, 1.4, 3))} s={1} t={t} />}{part === 'end' && <><Bindu x={186} y={196} s={0.9} t={t} /><Boat x={280} y={218 + Math.sin(t * 3) * 2} a={Math.sin(t * 3) * 3} /><Buddy p={LATA} x={62} y={232} s={1.2} t={t} wave /><Buddy p={TINKU} x={404} y={232} s={1.2} t={t} wave flip /></>}
          </Country>
        )}
      </Stage>
      {part === 'way' && <Cards ask={{ right: w.need, row: { n: WAY.indexOf(w), sizes: WAY.map(() => 2) } }} cols={2} disabled={s >= 0} items={[{ id: 'heat', name: 'Heat!', art: <path d="M0 24Q-22 20 -16 -2Q-10 4 -8 -4Q-6 -20 4 -28Q2 -12 12 -4Q24 12 0 24Z" fill="#ff8a2a" /> }, { id: 'cold', name: 'Cold!', art: <path d="M0 -26V26M-22 -13L22 13M-22 13L22 -13" stroke="#38a3e8" strokeWidth="6" strokeLinecap="round" /> }]} onPick={(id) => { if (id !== w.need) { thud(); setNote(w.no); return say(w.no) } cheer(); setNote(''); setS(0) }} />}
      <Note>{note}</Note>
      {part === 'end' && <Go onClick={() => setPart('home')}>🏠 And in your home? ➜</Go>}
    </div>
  )
}
