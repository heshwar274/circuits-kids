import { useRef, useState } from 'react'
import { useFrames } from '../../components/MagnetParts'
import { ease, mix } from '../game/ease'
import { sfx } from '../game/sfx'
import { cheer } from '../game/sounds'
import { Stage, Txt } from '../kit'
import Console from './Console'
import ControlRoom from './ControlRoom'
import { Mars, Rover } from './Rover'
import { SameSteps, ScienceStrip } from './ScienceSteps'

// 🌅 The finale closes the story: the rover is back at work. It drives on at dusk and takes a photo of the evening sky.
// In the control room the photo comes in line by line: a tiny blue dot, the Earth. Everybody cheers.
// Then the pen from the start and the rover, side by side: the same steps.

const DRIVE = 5
const RUN = DRIVE + 5.5

export default function WakeUp({ onOver }: { best?: number; onOver: () => void }) {
  const [t, setT] = useState(-1)
  const over = useRef(false)
  const [same, setSame] = useState(false)
  const cheered = useRef(false)
  useFrames((dt) => {
    if (t < 0 || over.current) return
    const n = t + dt
    setT(n)
    if (n > DRIVE + 3.5 && !cheered.current) {
      cheered.current = true
      cheer()
    }
    if (n > RUN) {
      over.current = true
      setSame(true)
    }
  })
  const room = t > DRIVE
  const x = mix(90, 270, ease(t, 0.8, 3.8))
  const flash = t > 4.1 && t < 4.4
  return (
    <div className="space-y-3">
      <ScienceStrip at="all" />
      {same && <SameSteps onOk={onOver} />}
      <Console title={room ? 'Control room' : 'Rover 1 · back at work'} state="awake">
        <Stage w={460} h={250} label={room ? 'The control room: a photo of the Earth, seen from Mars, comes in and everybody cheers' : 'The rover drives over Mars in the evening'}>
          {room ? <ControlRoom t={t - DRIVE} shot="earth" /> : (
            <g>
              <Mars w={460} h={250} ground={200} />
              <rect width={460} height={250} fill="#312e4a" opacity={0.15 + 0.4 * ease(t, 0, 3.5)} />
              <circle cx={300} cy={36} r={3} fill="#bfdbfe" opacity={ease(t, 1.5, 3.5)} />
              {t > 3 && <Txt x={300} y={62} size={14} fill="#fff">What is that?</Txt>}
              <path d={`M30 206H${x - 60}M30 214H${x - 60}`} stroke="#7c2d12" strokeWidth="3" strokeDasharray="6 5" />
              <Rover x={x} y={200} light="green" antenna={10} wheel={x / 10} />
              {t > 0.1 && t < 1.6 && <Txt x={150} y={60} size={20} fill="#fff">Beep! Good morning!</Txt>}
              {flash && <circle cx={x - 26} cy={100} r={26} fill="#fff" />}
            </g>
          )}
        </Stage>
      </Console>
      {t < 0 && <button onClick={() => { sfx('radio+send@0.7'); setT(0) }} className="min-h-14 w-full rounded-full bg-emerald-600 px-6 py-2 text-xl font-extrabold text-white shadow active:scale-95">📡 Send: “Drive on and take a photo!”</button>}
    </div>
  )
}
