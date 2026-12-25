import { useState } from 'react'
import { useFrames } from '../../components/MagnetParts'
import Hot from '../game/Hot'
import { click, thud } from '../game/sounds'
import { Stage, Txt } from '../kit'
import { useScore } from '../score'
import { Earth } from './clips'
import { INK } from './Rover'

// 👆 Level 2: two pictures in which the student taps the real part, instead of picking a sentence.

// a torch, cut open: which part do you suspect?
export function TorchParts({ onPick }: { onPick: (id: string) => void }) {
  const pick = (id: string) => { click(); onPick(id) }
  return (
    <Stage w={460} h={190} label="A torch, cut open: batteries, switch and bulb">
      <rect width={460} height={190} fill="#e0f2fe" />
      <path d="M330 62L390 38V142L330 118Z" fill="#cbd5e1" stroke={INK} strokeWidth="3" />
      <path d="M390 38Q402 90 390 142Z" fill="#f8fafc" stroke={INK} strokeWidth="2" />
      <rect x={60} y={62} width={272} height={56} rx={10} fill="#fff" stroke={INK} strokeWidth="3" />
      {[74, 178].map((x) => <g key={x}><rect x={x} y={72} width={94} height={36} rx={5} fill="#22c55e" stroke={INK} strokeWidth="2" /><rect x={x + 94} y={82} width={7} height={16} fill="#94a3b8" stroke={INK} strokeWidth="1.5" /><Txt x={x + 16} y={96} size={18} fill="#fff">−</Txt><Txt x={x + 80} y={96} size={18} fill="#fff">+</Txt></g>)}
      <rect x={196} y={48} width={48} height={14} rx={5} fill="#dc2626" stroke={INK} strokeWidth="2" />
      <path d="M286 90H342" stroke="#b45309" strokeWidth="4" />
      <circle cx={354} cy={90} r={14} fill="#e2e8f0" stroke={INK} strokeWidth="2.5" /><path d="M348 96L352 84L356 96L360 84" stroke={INK} strokeWidth="1.8" fill="none" />
      <Txt x={122} y={146} size={15}>batteries</Txt><Txt x={220} y={30} size={15}>switch</Txt><Txt x={360} y={166} size={15}>bulb</Txt>
      <Hot x={122} y={90} r={34} label="The batteries" onTap={() => pick('battery')} />
      <Hot x={220} y={54} r={24} label="The switch" onTap={() => pick('switch')} />
      <Hot x={354} y={90} r={30} label="The bulb" onTap={() => pick('bulb')} />
    </Stage>
  )
}

// the way of the power in the dusty rover: where does it stop?
const WRONG: Record<string, string> = {
  battery: 'The battery is whole. It is only empty: nothing comes in. Look one step earlier!',
  antenna: 'The antenna is not broken. It gets no power. Go back along the wire!',
}
export function ChainTap({ onRight }: { onRight: () => void }) {
  const [t, setT] = useState(0)
  const [right, setRight] = useState(false)
  const { miss } = useScore()
  useFrames((dt) => setT(t + dt))
  const tap = (id: string) => {
    if (right) return
    if (id === 'panel') {
      click()
      setRight(true)
      return onRight()
    }
    thud()
    miss(WRONG[id])
  }
  return (
    <>
      <Stage w={460} h={210} label="From the Sun to the Earth: panel, battery, antenna. The light stops on the dust">
        <rect width={460} height={210} fill="#fde2c6" />
        <circle cx={40} cy={36} r={20} fill="#facc15" stroke="#f59e0b" strokeWidth="3" />
        {[0, 1, 2, 3, 4].map((i) => { const f = (t * 0.7 + i / 5) % 1; const ex = 74 + i * 22; return <circle key={i} cx={52 + (ex - 52) * f} cy={48 + (98 - 48) * f} r={4} fill="#facc15" stroke="#a16207" strokeWidth="1" /> })}
        <rect x={62} y={102} width={110} height={12} fill="#92400e" />
        {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={70 + i * 19} cy={102} r={6} fill="#92400e" />)}
        <rect x={62} y={114} width={110} height={12} fill="#1e3a8a" stroke={INK} strokeWidth="2" />
        <path d="M117 126V146H232M274 146H352V128" stroke="#94a3b8" strokeWidth="5" fill="none" strokeDasharray="8 6" />
        <rect x={232} y={112} width={42} height={60} rx={6} fill="#fff" stroke={INK} strokeWidth="3" /><rect x={245} y={104} width={16} height={8} fill={INK} /><rect x={237} y={161} width={32} height={6} fill="#ef4444" />
        <path d="M352 128L334 98H370Z" fill="#d1d5db" stroke={INK} strokeWidth="2.5" />
        <Earth x={428} y={36} r={20} />
        <Txt x={428} y={76} size={14} fill="#b91c1c">no beep</Txt>
        <Txt x={117} y={196} size={15}>panel</Txt><Txt x={253} y={196} size={15}>battery</Txt><Txt x={352} y={196} size={15}>antenna</Txt>
        {!right && <><Hot x={117} y={112} r={38} label="The panel" onTap={() => tap('panel')} /><Hot x={253} y={140} r={36} label="The battery" onTap={() => tap('battery')} /><Hot x={352} y={114} r={32} label="The antenna" onTap={() => tap('antenna')} /></>}
        {right && <g><circle cx={117} cy={112} r={42} fill="none" stroke="#dc2626" strokeWidth="5" /><rect x={176} y={14} width={186} height={30} rx={14} fill="#dc2626" /><Txt x={269} y={35} size={15} fill="#fff">⛔ The light stops here</Txt></g>}
      </Stage>
    </>
  )
}
