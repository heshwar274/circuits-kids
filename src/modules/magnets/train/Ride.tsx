import { useEffect, useState } from 'react'
import { Bubble, Buddy } from '../../art/Creatures'
import { Country } from '../../art/Places'
import { ease, mix } from '../../game/ease'
import Same from '../../game/Same'
import { sfx } from '../../game/sfx'
import { cheer } from '../../game/sounds'
import { Go } from '../../game/ui'
import { useClock } from '../../game/useClock'
import { Stage } from '../../kit'
import { useVoice } from '../../voice'
import { DEV, GRANDMA, STEPS, TARA } from './cast'
import { Beam, Pill, TrainOver, Upright, TrainStrip } from './Track'

// 🏁 The ending: Tara, Dev and you ride to Grandma. 300 km in 36 minutes at 500 km/h; the old train needed 10 hours.

const TALE = { // shown and spoken
  start: { text: 'The train is ready. Everybody is inside. You start it!' },
  ride: { text: 'It floats! No noise, no rubbing. 500 kilometres in one hour!' },
  there: { text: 'Grandma! The old train needed ten hours. You needed 36 minutes.' },
}
const HOME: [string, string][] = [
  ['Same poles push the train', 'Two magnets on a table push'],
  ['The crane lifts iron', 'A magnet finds a lost pin'],
  ['Every magnet has N and S', 'The magnet in a fridge door'],
  ['Magnets drive the train', 'Magnets in a fan motor'],
  ['The compass in the fog', 'The compass in a phone'],
]
type Part = keyof typeof TALE | 'home'
function Scene({ part, onEnd }: { part: keyof typeof TALE; onEnd: () => void }) {
  const [move, setMove] = useState(0)
  const [over, setOver] = useState(false)
  const speed = (at: number) => (part === 'ride' ? 500 * ease(at, 0.4, 3.6) : 0)
  const t = useClock((dt, at) => {
    setMove(move + dt * speed(at) * 2.2)
    if (over || part !== 'ride' || at < 6.4) return
    setOver(true)
    onEnd()
  })
  if (part === 'there') return (
    <Stage w={460} h={250} label="Grandma hugs Tara and Dev at the station">
      <Country cam={[250, 145, 1.12]} front={t > 1.2 && <Bubble x={344} y={78} text="So fast!" w={100} />}>
        <Beam y={196} /><TrainOver x={mix(-240, 90, ease(t, 0, 1.6))} y={194} gap={mix(8, 1, ease(t, 1.6, 2.2))} s={0.95} t={t} />
        <Buddy p={GRANDMA} x={344} y={238} s={1.2} t={t} wave={t < 2.6} flip /><Buddy p={TARA} x={mix(200, 292, ease(t, 1.6, 2.6))} y={240} s={1} t={t} walk={t > 1.6 && t < 2.6} /><Buddy p={DEV} x={mix(170, 248, ease(t, 1.8, 2.8))} y={242} s={1} t={t} walk={t > 1.8 && t < 2.8} />
      </Country>
    </Stage>
  )
  return (
    <Stage w={460} h={250} label={`The train goes ${Math.round(speed(t))} kilometres per hour`}>
      <Country move={move} front={<Pill x={230} y={34} w={150} fill="#1f2f49" ink="#fff">{`${Math.round(speed(t) / 10) * 10} km/h`}</Pill>}>
        <Beam y={174} h={80} />{[0, 1, 2, 3].map((i) => { const x = ((((i * 150 - move) % 600) + 600) % 600) - 70; return <Upright key={i} x={x} y={208} top={x > 250 ? 'S' : 'N'} /> })}
        <TrainOver x={230} y={172} gap={part === 'start' ? 1 : mix(1, 12, ease(t, 0, 0.8)) + Math.sin(t * 4)} s={1.15} t={t} people={6} />
        {speed(t) > 200 && [0, 1, 2, 3].map((i) => <path key={i} d={`M${60 - ((t * 400 + i * 90) % 120)} ${84 + i * 24}h-60`} stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.75" />)}
      </Country>
    </Stage>
  )
}

export default function Ride({ onOver }: { best?: number; onOver: () => void }) {
  const [part, setPart] = useState<Part>('start')
  const [ready, setReady] = useState(false)
  const { say } = useVoice()
  useEffect(() => {
    if (part !== 'home') say(TALE[part].text)
    // speak once per part
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [part])
  if (part === 'home') return <><TrainStrip at={STEPS.length} /><Same title="The flying train and your home" text="Look! The magnets of the train are in your home too. In the fridge door, in the fan, and in a phone." heads={['🚄 The train', '🏠 Your home']} steps={STEPS} rows={HOME} go="🧲 I will look for magnets!" onOk={onOver} /></>
  return (
    <div className="space-y-3">
      <TrainStrip at={STEPS.length} />
      <Scene key={part} part={part} onEnd={() => setReady(true)} />
      <p role="status" className="rounded-2xl bg-white px-4 py-3 text-center text-xl font-extrabold text-slate-800">{TALE[part].text}</p>
      {part === 'start' && <Go onClick={() => { sfx('whistle+whoosh@1'); setPart('ride') }}>🚦 Start the train</Go>}
      {part === 'ride' && <Go disabled={!ready} onClick={() => { cheer(); setPart('there') }}>{ready ? '👵 Stop at Grandma’s house' : '👀 Watch…'}</Go>}
      {part === 'there' && <Go onClick={() => setPart('home')}>🏠 And in your home? ➜</Go>}
    </div>
  )
}
