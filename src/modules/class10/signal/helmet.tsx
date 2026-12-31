import type { MakePart } from '../../game/Make'
import { ease, mix, rnd } from '../../game/ease'
import { Kitchen } from './art'

// 🍉 Build a helmet from a shell and a filling, put it on a melon and drop it.
const NONE = <path d="M-16 -16L16 16M16 -16L-16 16" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
const cap = <path d="M-32 -8Q-26 -38 2 -38Q30 -36 32 -8H48V-2H-32Z" fill="#2563eb" />
const shell = (o = 1) => <path d="M-40 2Q-41 -43 0 -43Q41 -43 40 2Z" fill="#f59e0b" stroke="#92400e" strokeWidth="4" opacity={o} />
const foam = <path d="M-36 0Q-36 -38 0 -38Q36 -38 36 0H29Q29 -29 0 -29Q-29 -29 -29 0Z" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="2" />

export const HELMET: MakePart = {
  kind: 'make', sfx: 'whoosh+thump@0.9', todo: 'The melon is your head. Build a helmet for it: what goes outside, and what goes inside? Then let it fall!', hint: 'One layer must be hard. One layer must be soft and swallow the hit.',
  slots: [
    { name: 'Outside', items: [{ id: 'none', name: 'Nothing', art: NONE }, { id: 'cap', name: 'A cloth cap', art: <g transform="translate(-4 14) scale(0.8)">{cap}</g> }, { id: 'shell', name: 'A hard shell', art: <g transform="translate(0 16) scale(0.75)">{shell()}</g> }] },
    { name: 'Inside', cols: 2, items: [{ id: 'none', name: 'Nothing', art: NONE }, { id: 'foam', name: 'Thick foam', art: <g transform="translate(0 16) scale(0.8)">{foam}</g> }] },
  ],
  go: '🍉 Let it fall', secs: 2.6, need: ['broke', 'whole'],
  result: ([out, inn]) => out === 'shell' && inn === 'foam'
    ? { id: 'whole', short: '😀 whole', sfx: 'tock', tell: 'The melon is whole! The shell spreads the hit, and the foam swallows it. Now drop it with less on, and compare.' }
    : { id: 'broke', short: '💥 broken', sfx: 'crack', tell: out === 'shell' ? 'The shell is hard, but the hit goes straight through to the melon. What is missing inside?' : inn === 'foam' ? 'The foam alone breaks open on the hard floor. What is missing outside?' : 'Crack! The melon is broken. Build a better helmet.' },
  draw: ([out, inn], s) => {
    const y = mix(74, 192, Math.min(1, Math.max(0, (s - 0.3) / 0.7)) ** 2)
    const good = out === 'shell' && inn === 'foam'
    const some = out === 'shell' || inn === 'foam' // it only cracks
    const hit = s >= 1
    const hop = good && hit ? Math.abs(Math.sin((s - 1) * 6)) * 16 * Math.max(0, 1 - (s - 1) / 1.1) : 0
    const wear = <g>{inn === 'foam' && foam}{out === 'cap' && cap}{out === 'shell' && shell(inn === 'foam' ? 0.72 : 0.85)}</g>
    return (
      <Kitchen>
        {hit && !some ? <g>
          {[-1, 1].map((d) => <path key={d} transform={`translate(${230 + d * mix(4, 46, ease(s, 1, 1.4))} 202) rotate(${d * 40 * ease(s, 1, 1.4)})`} d="M-30 0A30 30 0 0 1 30 0Z" fill="#ef4444" stroke="#15803d" strokeWidth="7" />)}
          {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={mix(230, 150 + rnd(i) * 160, ease(s, 1, 1.4))} cy={206 - rnd(i, 2) * 40 * Math.sin(Math.min(1, (s - 1) / 0.5) * 3.14)} r={4} fill="#ef4444" />)}
          {out === 'cap' && <g transform="translate(346 214)">{cap}</g>}
        </g> : <g transform={`translate(230 ${y - hop})`}>
          <circle r={30} fill="#22c55e" stroke="#15803d" strokeWidth="3" /><path d="M-12 -28Q-20 0 -12 28M12 -28Q20 0 12 28" stroke="#15803d" strokeWidth="4" fill="none" />
          {hit && !good && <path d="M-26 8L-12 2L-4 14L8 4L16 16L27 9" stroke="#ef4444" strokeWidth="6" fill="none" strokeLinejoin="round" />}
          {wear}
        </g>}
      </Kitchen>
    )
  },
}
