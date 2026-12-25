import { Magnet, Maglev } from '../../art/Things'
import Strip from '../../game/Strip'
import { STEPS } from './cast'
import type { Pole } from './cast'

// 🧲 The track with its magnets, and the train above it. The train has N underneath: a red strip.

// a magnet that stands in the track; its top end is `top`
export const Upright = ({ x, y, top, s = 1 }: { x: number; y: number; top: Pole; s?: number }) => <Magnet x={x} y={y} w={52} h={30} a={top === 'N' ? -90 : 90} s={s} />
// the concrete beam; the magnets stand in it
export const Beam = ({ y, h = 60 }: { y: number; h?: number }) => <g><rect x={-60} y={y} width={580} height={h} fill="#aab6c4" /><rect x={-60} y={y} width={580} height={5} fill="#e4eaf0" /><rect x={-60} y={y + h - 8} width={580} height={8} fill="#7d8b9c" /></g>

export const TrainOver = ({ x, y, gap, s = 1, t = 0, people, tilt = 0 }: { x: number; y: number; gap: number; s?: number; t?: number; people?: number; tilt?: number }) => (
  <g transform={`translate(${x} ${y - gap}) rotate(${tilt}) scale(${s})`}><Maglev x={0} y={-9} t={t} people={people} /><rect x={-122} y={-10} width={236} height={11} rx={3} fill="#e11d48" />{[-96, -48, 0, 48, 96].map((d) => <text key={d} x={d} y={-1} fontSize={10.5} fontWeight={800} textAnchor="middle" fill="#fff">N</text>)}</g>
)
// arrows that show the push (up) or the pull (down) between track and train
export const Force = ({ x, y, up, t }: { x: number; y: number; up: boolean; t: number }) => <g opacity={0.6 + Math.sin(t * 6) * 0.3} transform={`translate(${x} ${y}) scale(1 ${up ? 1 : -1})`}><path d="M0 9V-6M-6 -1L0 -8L6 -1" stroke={up ? '#facc15' : '#38bdf8'} strokeWidth="4.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>

export { Pill } from '../../game/ui'
export const TrainStrip = ({ at }: { at: number }) => <Strip steps={STEPS} at={at} label="How the flying train is built" />
