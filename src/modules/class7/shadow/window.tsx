import type { MakePart } from '../../game/Make'
import { ease, mix } from '../../game/ease'
import { Buddy } from '../../art/Creatures'
import { SAI } from './cast'

// 🪟 Build a window from three materials. A friend stands behind it with a torch.
const LOOK: Record<string, { c: string; o: number; line: string }> = { glass: { c: '#8fdcff', o: 0.22, line: '#3aa5d8' }, butter: { c: '#fdf8e8', o: 0.86, line: '#d6c9a0' }, card: { c: '#a5774a', o: 1, line: '#7a4a1d' } }
const pane = (id: string) => <rect x={-20} y={-22} width={40} height={44} rx={3} fill={LOOK[id].c} fillOpacity={Math.max(0.5, LOOK[id].o)} stroke={LOOK[id].line} strokeWidth="4" />

export const WINDOW: MakePart = {
  kind: 'make', sfx: 'put', todo: 'Sai waves behind the window, with a torch in the hand. Put in all three things, one after the other. What can you see?', hint: 'Choose one, then tap the button. Do it with all three.',
  see: 'Through glass you saw Sai clearly. Through butter paper you saw only light and a shape. Through cardboard you saw nothing!',
  slots: [{ items: [{ id: 'glass', name: 'Glass', art: pane('glass') }, { id: 'butter', name: 'Butter paper', art: pane('butter') }, { id: 'card', name: 'Cardboard', art: pane('card') }] }],
  go: '🔧 Put it in the window', secs: 2, need: ['glass', 'butter', 'card'],
  result: ([id]) => ({ id, ...({
    glass: { short: 'glass: clear', tell: 'You see Sai very clearly. All the light comes through. Try the next one.' },
    butter: { short: 'butter paper: a little', tell: 'You see light and a soft shape, but no face. Only some light comes straight through. Try the next one.' },
    card: { short: 'cardboard: nothing', tell: 'You see nothing! No light comes through. Try the next one.' },
  } as Record<string, { short: string; tell: string }>)[id] }),
  draw: ([id], s, t) => {
    const k = ease(s, 0.1, 0.9)
    const l = LOOK[id]
    return (
      <g>
        <defs><filter id="sh-soft"><feGaussianBlur stdDeviation={id === 'butter' ? 7 * k : 0} /></filter><clipPath id="sh-win"><rect x={130} y={34} width={200} height={186} /></clipPath></defs>
        <rect width={460} height={264} fill="#f3dfc0" /><rect y={226} width={460} height={40} fill="#c08a5a" />
        <g clipPath="url(#sh-win)"><rect x={130} y={34} width={200} height={186} fill="#22315c" />
          <g filter={id === 'butter' && k > 0 ? 'url(#sh-soft)' : undefined}><circle cx={284} cy={106} r={34} fill="#ffe27a" opacity="0.55" /><Buddy p={SAI} x={222} y={236} s={1.55} t={t} wave /><circle cx={284} cy={106} r={13} fill="#fff6c8" /></g>
          {l && <rect x={130} y={mix(-160, 34, k)} width={200} height={186} fill={l.c} opacity={l.o} />}
          {id === 'glass' && k === 1 && <path d="M150 190L226 60M176 204L262 56" stroke="#fff" strokeWidth="6" opacity="0.4" />}
        </g>
        <rect x={130} y={34} width={200} height={186} fill="none" stroke="#7a4a1d" strokeWidth="12" /><rect x={112} y={218} width={236} height={14} rx={3} fill="#8f5a2a" />
      </g>
    )
  },
}
