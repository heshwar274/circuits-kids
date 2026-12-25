import { Magnet } from '../../art/Things'
import { Paint } from '../../art/Nature'
import { Country, Room } from '../../art/Places'
import Clip from '../../game/Clip'
import { ease, mix } from '../../game/ease'
import { Txt } from '../../kit'
import { Beam, Pill, TrainOver, Upright } from './Track'

// 🎬 One short clip for each level.

type P = { onEnd?: () => void }
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

// 🧲 N and S pull, N and N push
export function PushClip({ onEnd }: P) {
  return (
    <Clip
      title="Two magnets meet"
      onEnd={onEnd}
      length={6.6}
      lines={[{ at: 0, text: 'Red and blue, N and S: they pull each other.' }, { at: 3.3, text: 'Red and red, N and N: they push each other away!' }]}
      draw={(t) => {
        const second = t >= 3.3
        const u = second ? t - 3.3 : t
        const d = second ? mix(74, 132, ease(u, 0.9, 1.5)) + Math.sin(t * 30) * (u > 0.6 && u < 1 ? 1.5 : 0) : mix(128, 58, ease(u, 0.8, 1.4) ** 2)
        return (
          <Room>
            <ellipse cx={230} cy={206} rx={200} ry={12} fill="#10240f" opacity="0.12" />
            <Magnet x={230 - d} y={166} w={116} h={48} /><Magnet x={230 + d} y={166} w={116} h={48} a={second ? 180 : 0} />
            {u > 1 && range(3).map((i) => { const f = (t * 1.2 + i / 3) % 1; return <path key={i} d={second ? `M${230 - 8 - f * 34} ${156 + i * 10}h-10M${230 + 8 + f * 34} ${156 + i * 10}h10` : ''} stroke="#e11d48" strokeWidth="5" strokeLinecap="round" opacity={1 - f} /> })}
            {!second && u > 1.4 && <path d="M230 128v-20M212 134l-14 -14M248 134l14 -14" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />}
            {u > 1.4 && <Pill x={230} y={82} w={120} fill={second ? '#e11d48' : '#2563eb'} ink="#fff">{second ? 'PUSH' : 'PULL'}</Pill>}
          </Room>
        )
      }}
    />
  )
}

// ✂️ iron powder shows where a magnet is strong
export function PoleClip({ onEnd }: P) {
  return (
    <Clip
      title="Iron powder on a magnet"
      onEnd={onEnd}
      length={6.2}
      lines={[{ at: 0, text: 'Iron powder falls on the magnet.' }, { at: 2.6, text: 'Most of it goes to the two ends. The ends are called poles.' }]}
      draw={(t) => (
        <g>
          <Paint /><rect width={460} height={250} fill="#f8fafc" /><Magnet x={230} y={132} w={250} h={58} letters />
          {range(170).map((i) => {
            const side = i % 2 ? 1 : -1
            const a = ((i * 137) % 180) - 90
            const r = 8 + ((i * 53) % 46)
            const mid = i % 17 === 0
            const x1 = mid ? 230 + ((i * 7) % 120) - 60 : 230 + side * (112 + Math.cos((a * Math.PI) / 180) * r)
            const y1 = mid ? 101 : 132 + Math.sin((a * Math.PI) / 180) * (r + 12)
            const k = ease(t, 0.3 + (i % 20) * 0.05, 1.8 + (i % 20) * 0.05)
            const x = mix((i * 83) % 460, x1, k)
            const y = mix(-20 - (i % 30), y1, k)
            return <path key={i} d="M-6 0H6" stroke="#4b5563" strokeWidth="2" strokeLinecap="round" transform={`translate(${x} ${y}) rotate(${mid ? 0 : side * a})`} />
          })}
          {t > 2.8 && [64, 396].map((x) => <g key={x} opacity={ease(t, 2.8, 3.2)}><Pill x={x} y={218} w={86}>pole</Pill></g>)}
        </g>
      )}
    />
  )
}

// 🚄 pull in front, push behind
export function DriveClip({ onEnd }: P) {
  return (
    <Clip
      title="Why does it move?"
      onEnd={onEnd}
      length={7.4}
      lines={[{ at: 0, text: 'The magnet in front pulls. The magnet behind pushes.' }, { at: 3.4, text: 'Then all magnets switch, and it goes on. Electricity does this very fast.' }]}
      draw={(t) => {
        const move = t < 1 ? 0 : (t - 1) * (60 + t * 34)
        const flip = Math.floor(move / 150) % 2 === 0
        return (
          <Country move={move}>
            <Beam y={190} />
            {range(5).map((i) => { const x = ((((i * 150 - move) % 750) + 750) % 750) - 90; return <Upright key={i} x={x} y={222} top={x > 230 ? 'S' : 'N'} s={0.95} /> })}
            <TrainOver x={230} y={188} gap={7 + Math.sin(t * 4)} s={0.98} t={t} />
            <Pill x={388} y={36} w={104} fill="#2563eb" ink="#fff">pull ➜</Pill><Pill x={76} y={36} w={112} fill="#e11d48" ink="#fff">push ➜</Pill>
            {flip && t > 3.4 && <circle cx={230} cy={222} r={26} fill="#facc15" opacity="0.4" />}
          </Country>
        )
      }}
    />
  )
}

// 🧭 the whole Earth is a magnet
export function EarthClip({ onEnd }: P) {
  return (
    <Clip
      title="Why does the needle turn?"
      onEnd={onEnd}
      length={6.6}
      lines={[{ at: 0, text: 'The Earth is a giant magnet.' }, { at: 2.4, text: 'It turns every compass needle. The red end shows north.' }]}
      draw={(t) => (
        <g>
          <Paint /><rect width={460} height={250} fill="url(#i2-night)" />{range(26).map((i) => <circle key={i} cx={(i * 71) % 460} cy={(i * 47) % 250} r={1.4 + (i % 3) * 0.5} fill="#fff" opacity="0.8" />)}
          {[1, 1.45, 1.9].map((k) => [-1, 1].map((d) => <path key={`${k}${d}`} d={`M230 38C${230 + d * 170 * k} ${20 - k * 16} ${230 + d * 170 * k} ${230 + k * 16} 230 212`} stroke="#7dd3fc" strokeWidth="2.4" fill="none" strokeDasharray="7 7" strokeDashoffset={-t * 20} opacity={ease(t, 0.6, 1.6) * 0.8} />))}
          <circle cx={230} cy={125} r={80} fill="url(#i2-seaDay)" /><path d="M180 82Q206 58 240 70Q262 92 236 108Q214 104 208 128Q186 126 180 82ZM246 126Q288 112 292 146Q276 184 252 176Q240 152 246 126Z" fill="#5fae62" /><path d="M200 54Q230 42 260 54Q230 64 200 54Z" fill="#fff" />
          <Txt x={230} y={24} size={18} fill="#fff">North</Txt>
          {([[92, 118], [368, 118]] as const).map(([x, y], i) => { const a = mix(i ? 120 : -100, 0, ease(t, 2.4, 3.8)) + (t > 3.8 ? Math.sin(t * 5) * 4 * Math.max(0, 5 - t) : 0); return <g key={x} transform={`translate(${x} ${y})`}><circle r={36} fill="#fff" stroke="#c9a24a" strokeWidth="6" /><g transform={`rotate(${a})`}><path d="M-7 0L0 -27L7 0Z" fill="#e11d48" /><path d="M-7 0L0 27L7 0Z" fill="#64748b" /></g><circle r={3.4} fill="#1f2937" /></g> })}
        </g>
      )}
    />
  )
}
