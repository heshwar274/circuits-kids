import type { ReactNode } from 'react'
import { Buddy } from '../../art/Creatures'
import { Paint } from '../../art/Nature'
import { ease, mix } from '../../game/ease'
import type { Person } from '../../game/People'
import { Txt } from '../../kit'
import { fmt } from './cast'
import { Truck } from './art'

// ⛽ Under the wing: the lorry, its hose, the worker on the steps, the filling point in the wing. The fuel runs only while the hose is locked.
const WORKER: Person = { id: 'worker', name: 'Worker', no: 4, jersey: '#f97316', skin: '#e8b890', hair: '#6b4423', girl: false, look: 'cap' }
const [FEET, S, REACH] = [262, 0.5, -152] // where the worker stands, its size, the arm that reaches the wing
const hand = (x: number, y: number, turn: number) => { const a = (turn * Math.PI) / 180; return [x + S * (13 + 7 * Math.cos(a) - 27 * Math.sin(a)), y + S * (-64 + 7 * Math.sin(a) + 27 * Math.cos(a))] }
// at: 0 = the worker stands by the lorry with the hose, 1 = the hose is locked in the wing. flow: does fuel run? n: the meter of the lorry
export function Fuelling({ at, flow, n, unit = '', t, who = WORKER, children }: { at: number; flow: boolean; n: number; unit?: string; t: number; who?: Person; children?: ReactNode }) {
  const walk = at > 0 && at < 1
  const [x, y] = [mix(186, FEET, at), at < 0.35 ? 232 : mix(232, 142, (at - 0.35) / 0.65)]
  const turn = mix(-40, REACH, ease(at, 0.75, 1))
  const [hx, hy] = hand(x, y, turn)
  const hose = `M150 196C${mix(158, 176, at)} 250 ${mix(170, 226, at)} ${mix(250, 236, at)} ${hx - 5} ${hy + mix(10, 62, at)}Q${hx} ${hy + 14} ${hx} ${hy}`
  return <g><Paint /><rect width={460} height={264} fill="url(#i2-day)" /><path d="M0 176Q160 164 300 174T460 170V264H0Z" fill="#7cb35e" /><rect y={196} width={460} height={68} fill="#64748b" />
    <ellipse cx={300} cy={238} rx={170} ry={10} fill="#334155" opacity="0.35" />
    <path d="M400 -4H460V150Q418 144 404 104Q396 50 400 -4Z" fill="#f1f5f9" /><path d="M400 62H460" stroke="#dc2626" strokeWidth="7" />
    <path d="M424 112V218" stroke="#94a3b8" strokeWidth="11" /><circle cx={412} cy={220} r={17} fill="#1f2937" /><circle cx={440} cy={220} r={17} fill="#1f2937" /><circle cx={412} cy={220} r={6} fill="#94a3b8" /><circle cx={440} cy={220} r={6} fill="#94a3b8" />
    <path d="M344 100L352 124" stroke="#94a3b8" strokeWidth="13" /><rect x={312} y={118} width={78} height={50} rx={22} fill="#e2e8f0" /><path d="M334 118Q316 143 334 168Q312 168 312 143Q312 118 334 118Z" fill="#475569" />
    <path d="M460 52L212 78Q194 84 214 90L460 114Z" fill="#cbd5e1" /><path d="M214 90L460 114V102L206 85Z" fill="#94a3b8" /><rect x={262} y={86} width={24} height={9} rx={2} fill="#334155" />
    <path d="M206 232L250 144H292V232M250 144V232" stroke="#eab308" strokeWidth="4" fill="none" /><path d="M213 218H250M221 202H250M229 186H250M237 170H250M245 154H250M250 188H292" stroke="#eab308" strokeWidth="3" /><path d="M292 144V120" stroke="#eab308" strokeWidth="3" />
    <g transform="translate(100 224) scale(1.9)"><Truck x={0} y={0} /></g>
    <rect x={18} y={146} width={104} height={36} rx={6} fill="#0f172a" stroke="#e2e8f0" strokeWidth="3" /><Txt x={70} y={172} size={unit ? 19 : 22} fill="#4ade80">{`${fmt(n)}${unit && ` ${unit}`}`}</Txt>
    <rect x={140} y={184} width={20} height={20} rx={4} fill="#475569" />
    <Buddy p={who} x={x} y={y} s={S} t={t} walk={walk} feel="happy" armTurn={turn} />
    <path d={hose} stroke="#111827" strokeWidth="9" fill="none" strokeLinecap="round" />{flow && <path d={hose} stroke="#fbbf24" strokeWidth="4.4" fill="none" strokeDasharray="10 9" strokeDashoffset={-t * 60} />}
    <rect x={hx - 6} y={hy - 9} width={12} height={13} rx={2} fill={at === 1 ? '#22c55e' : '#e2e8f0'} stroke="#334155" strokeWidth="1.6" /><circle cx={hx} cy={hy + 5} r={3.4} fill={who.skin} />
    {children}</g>
}
