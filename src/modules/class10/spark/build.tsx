import type { ReactNode } from 'react'
import type { MakePart } from '../../game/Make'
import { Pill } from '../../game/ui'
import { Wire } from './art'

// 🔌 Two things to build: a wire (length and thickness), and a circuit with three lamps.
const bar = (w: number, h: number) => <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill="#c2703a" />

export const WIRES: MakePart = {
  kind: 'make', sfx: 'switch', todo: 'Build a copper wire that lets a LOT of current through. Then build the worst one!', hint: 'Choose the length and the thickness. Then measure the current.',
  slots: [
    { name: 'Length', cols: 2, items: [{ id: 'short', name: 'Short', art: bar(24, 9) }, { id: 'long', name: 'Long', art: bar(58, 9) }] },
    { name: 'Thickness', cols: 2, items: [{ id: 'thin', name: 'Thin', art: bar(46, 5) }, { id: 'thick', name: 'Thick', art: bar(46, 20) }] },
  ],
  go: '🔌 Measure the current', secs: 2.4, need: ['best', 'worst'],
  result: ([len, thick]) => len === 'short' && thick === 'thick' ? { id: 'best', short: '🏆 short + thick: 8 A', tell: '8 amperes, the best wire! The way is short, and there is a lot of room. Now build the worst one.' }
    : len === 'long' && thick === 'thin' ? { id: 'worst', short: '🐌 long + thin: 1 A', tell: 'Only 1 ampere: the worst wire! A long way, and hardly any room. Now build the best one.' }
      : len === 'short' ? { id: 'short', short: 'short + thin: 4 A', tell: '4 amperes. The way is short, but the wire is thin. What can you change?' }
        : { id: 'thick', short: 'long + thick: 2 A', tell: '2 amperes. There is a lot of room, but the way is long. What can you change?' },
  draw: ([len, thick], s, t) => {
    const amp = (len === 'short' ? 4 : 1) * (thick === 'thick' ? 2 : 1)
    const on = s > 0
    return (
      <g>
        <rect width={460} height={264} fill="#172033" />
        {len && thick ? <Wire y={104} len={len === 'short' ? 100 : 340} thick={thick === 'thick' ? 44 : 22} speed={on ? 14 + amp * 14 : 0} t={t} />
          : <rect x={60} y={90} width={340} height={28} rx={14} fill="none" stroke="#94a3b8" strokeWidth="3" strokeDasharray="8 7" />}
        <circle cx={230} cy={204} r={42} fill="#fff" stroke="#94a3b8" strokeWidth="6" /><path d="M200 212A32 32 0 0 1 260 212" stroke="#1e3a5f" strokeWidth="3" fill="none" />
        <path d="M0 0V-32" transform={`translate(230 218) rotate(${-62 + (on ? (124 * amp) / 8 : 0) * Math.min(1, s / 0.7)})`} stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
        {s > 0.7 && <Pill x={340} y={206} w={86} fill="#ffd23f">{`${amp} A`}</Pill>}
      </g>
    )
  },
}

export const circuit = (Lamps: (p: { par: boolean; out: boolean; t: number }) => ReactNode): MakePart => ({
  kind: 'make', sfx: 'click', todo: 'Join three lamps in both ways. Then take the middle lamp out. What do the others do?', hint: 'Choose a way to join them, then take out the lamp. Then try the other way.',
  see: 'In one row all lamps went dark. Side by side the others kept shining!',
  slots: [{ cols: 2, items: [
    { id: 'row', name: 'In one row (series)', art: <g><path d="M-32 0H32" stroke="#c2703a" strokeWidth="4" />{[-20, 0, 20].map((x) => <circle key={x} cx={x} r={7} fill="#fbbf24" stroke="#92400e" strokeWidth="2" />)}</g> },
    { id: 'side', name: 'Side by side (parallel)', art: <g><path d="M-30 -20H20M-30 20H20M-20 -20V20M0 -20V20M20 -20V20" stroke="#c2703a" strokeWidth="4" />{[-20, 0, 20].map((x) => <circle key={x} cx={x} r={7} fill="#fbbf24" stroke="#92400e" strokeWidth="2" />)}</g> },
  ] }],
  go: '👋 Take out the middle lamp', secs: 1.8, need: ['row', 'side'],
  result: ([id]) => id === 'row' ? { id, short: 'one row: all dark', sfx: 'switch', tell: 'All lamps are dark! There is only one way, and now it has a gap. Try the other way.' }
    : { id, short: 'side by side: the others shine', tell: 'The other two keep shining! Each lamp has its own way to the battery. Try the other way, too.' },
  draw: ([id], s, t) => id ? Lamps({ par: id === 'side', out: s > 0.4, t }) : <g><rect width={460} height={264} fill="#172033" /><rect x={36} y={80} width={52} height={60} rx={6} fill="#16a34a" />{[170, 270, 370].map((x) => <circle key={x} cx={x} cy={110} r={26} fill="none" stroke="#94a3b8" strokeWidth="3" strokeDasharray="7 6" />)}</g>,
})
