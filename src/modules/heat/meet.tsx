import { ease, mix } from '../game/ease'
import { Txt } from '../kit'
import { Board } from '../game/MeetArt'
import type { MeetPart } from '../game/Meet'
import { Glass } from './parts'

// 👋 What Class 6 Chapter 7 asks is met first: the small marks, a chart.
export const MEETS = {
  marks: { kind: 'meet', todo: 'How to read the red line', items: [
    { name: 'Big marks', say: 'Each big mark has a number. Here the line stops at 36.', draw: (k) => <Board light><Glass x={210} y={176} h={142} lo={35} hi={37} every={0.1} at={mix(35, 36, k)} w={26} wide={1.5} /></Board> },
    { name: 'Small marks', say: '10 small marks make 1 degree. So one small mark is 0.1. Three marks more: 36.3!', draw: (k) => <Board light><Glass x={210} y={176} h={142} lo={35} hi={37} every={0.1} at={mix(36, 36.3, k)} w={26} wide={1.5} /><Txt x={360} y={90} size={26} fill="#be123c">{(36 + Math.round(k * 3) / 10).toFixed(1)}</Txt></Board> },
  ] },
  chart: { kind: 'meet', todo: 'What is a fever chart?', items: [
    { name: 'A chart', say: 'Below is the time. On the left is the heat. One dot for each time you measure.', draw: (k) => <Board light><path d="M120 24V156H370" stroke="#334155" strokeWidth="5" fill="none" /><Txt x={84} y={60} size={16}>38</Txt><Txt x={84} y={130} size={16}>37</Txt><Txt x={190} y={180} size={16}>1 pm</Txt><Txt x={300} y={180} size={16}>2 pm</Txt><circle cx={190} cy={54} r={ease(k, 0, 0.3) * 10} fill="#e11d48" /><circle cx={300} cy={124} r={ease(k, 0.5, 0.8) * 10} fill="#e11d48" /></Board> },
  ] },
} satisfies Record<string, MeetPart>
