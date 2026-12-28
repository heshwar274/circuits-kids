import type { Meets } from '../../game/Meet'
import { Board, Says, Way } from '../../game/MeetArt'
import { ease, mix } from '../../game/ease'
import { Txt } from '../../kit'
import { Air } from './art'
import { wave } from './cast'

const line = (amp: number, n: number, y = 92, c = '#7c3aed') => <path d={wave(60, 400, y, amp, n)} stroke={c} strokeWidth="6" fill="none" />
const wall = <g><rect x={404} y={30} width={30} height={136} fill="#b45309" /><path d="M404 64h30M404 98h30M404 132h30" stroke="#7c2d12" strokeWidth="3" /></g>
export const MEETS: Meets = {
  '1.1.2': { kind: 'meet', todo: 'What did you see on the instruments? Tap!', items: [
    { name: 'Vibration', say: 'When something moves back and forth very fast, it vibrates.', draw: (_, t) => <Board light><rect x={60} y={86} width={110} height={70} rx={6} fill="#92602f" /><path d={`M60 90H170Q290 90 390 ${90 + Math.sin(t * 22) * 26}`} stroke="#475569" strokeWidth="9" fill="none" strokeLinecap="round" /><Says>a ruler at the edge of a table</Says></Board> },
  ] },
  '1.2.1': { kind: 'meet', todo: 'How does sound get to your ear? Tap!', items: [
    { name: 'Particles', say: 'Air is made of tiny particles. Each one pushes the next one. So the sound travels.', draw: (_, t) => <Board light><Air x0={40} x1={420} y0={30} y1={150} t={t} /></Board> },
    { name: 'Medium', say: 'The stuff that sound travels through is the medium: air, water or steel.', draw: () => <Board light>{[['air', '#bae6fd'], ['water', '#38bdf8'], ['steel', '#94a3b8']].map(([a, c], i) => <g key={a}><rect x={40 + i * 132} y={44} width={116} height={90} rx={12} fill={c} /><Txt x={98 + i * 132} y={98} size={22}>{a}</Txt></g>)}</Board> },
    { name: 'Vacuum', say: 'A place without any air or other stuff is a vacuum. Space is nearly a vacuum.', draw: () => <Board><rect x={130} y={30} width={200} height={124} rx={16} fill="none" stroke="#94a3b8" strokeWidth="5" /><Txt x={230} y={98} size={20} fill="#fff">nothing in here</Txt></Board> },
  ] },
  '2.1.2': { kind: 'meet', todo: 'The spring has two kinds of places. Air, too. Tap!', items: [
    { name: 'Compression', say: 'Where the particles are pressed close together, it is a compression.', draw: () => <Board light>{Array.from({ length: 60 }, (_, i) => <circle key={i} cx={176 + (i % 12) * 10} cy={44 + Math.floor(i / 12) * 22} r={4.5} fill="#0284c7" />)}<Says>close together</Says></Board> },
    { name: 'Rarefaction', say: 'Where they are far apart, it is a rarefaction.', draw: () => <Board light>{Array.from({ length: 20 }, (_, i) => <circle key={i} cx={110 + (i % 5) * 60} cy={46 + Math.floor(i / 5) * 30} r={4.5} fill="#0284c7" />)}<Says>far apart</Says></Board> },
  ] },
  '2.2.1': { kind: 'meet', todo: 'How long is one wave? Tap!', items: [
    { name: 'Wavelength, λ', say: 'From the middle of one compression to the middle of the next: that is one wavelength.', draw: (k) => <Board light>{Array.from({ length: 200 }, (_, i) => { const b = 40 + (i % 40) * 9.5; return <circle key={i} cx={b - Math.sin(((b - 135) / 190) * 6.283) * 20} cy={38 + Math.floor(i / 40) * 19} r={3.6} fill="#0284c7" /> })}<Way d={`M135 134V146H${mix(136, 325, k)}V134`} c="#dc2626" /><Says>λ, say: lambda</Says></Board> },
  ] },
  '2.2.2': { kind: 'meet', todo: 'Waves can move in two ways. Tap!', items: [
    { name: 'Transverse', say: 'In a shaken rope the parts move up and down, across the way of the wave.', draw: (_, t) => <Board light><path d={`M50 92${Array.from({ length: 60 }, (_, i) => `L${56 + i * 6} ${92 + Math.sin(i * 0.2 - t * 4) * 34}`).join('')}`} stroke="#b45309" strokeWidth="8" fill="none" /><Says>up and down</Says></Board> },
    { name: 'Longitudinal', say: 'In a pushed spring the parts move back and forth, along the way of the wave.', draw: (_, t) => <Board light><Air x0={40} x1={420} y0={34} y1={146} t={t} mark /><Says>back and forth</Says></Board> },
  ] },
  '3.1.3': { kind: 'meet', todo: 'How do we measure high and low? Tap!', items: [
    { name: 'Frequency', say: 'Frequency tells how many times something vibrates in one second.', draw: () => <Board light>{line(34, 4)}<Says>4 times in 1 second</Says></Board> },
    { name: 'Hertz, Hz', say: 'The unit is hertz. 4 Hz means: 4 times in one second.', draw: () => <Board light><Txt x={230} y={110} size={54}>4 Hz</Txt></Board> },
    { name: 'Pitch', say: 'How high or low a tone sounds is its pitch.', draw: () => <Board light>{line(18, 10, 54)}{line(18, 3, 128, '#ea580c')}<Txt x={230} y={24} size={17}>many hills: high tone</Txt><Txt x={230} y={172} size={17}>few hills: low tone</Txt></Board> },
  ] },
  '3.2.2': { kind: 'meet', todo: 'How big was the wave? Tap!', items: [
    { name: 'Amplitude', say: 'The height of a hill, from the middle line, is the amplitude. It shows how strong the vibration is.', draw: (k) => <Board light><path d="M60 92H400" stroke="#94a3b8" strokeWidth="3" strokeDasharray="8 7" />{line(12 + 42 * k, 4)}<Says>the height of the hill</Says></Board> },
  ] },
  '4.2.1': { kind: 'meet', todo: 'How fast is a wave? Tap!', items: [
    { name: 'v = f × λ', say: 'Speed = frequency × wavelength. 3 waves each second, each 2 metres long: 6 metres each second.', draw: (k) => <Board light><path d={wave(80, 380, 72, 26, 3)} stroke="#7c3aed" strokeWidth="6" fill="none" />{[0, 1, 2].map((i) => <g key={i}><Way d={`M${84 + i * 100} 118H${176 + i * 100}`} c="#dc2626" w={5} /><Txt x={130 + i * 100} y={142} size={17}>2 m</Txt></g>)}{k > 0.5 && <Says>3 × 2 m = 6 m in 1 second</Says>}</Board> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'What does a wall do with sound? Tap!', items: [
    { name: 'Echo', say: 'A hard wall throws the sound back. The sound that comes back is the echo.', draw: (k) => { const x = k < 0.5 ? mix(110, 392, k * 2) : mix(392, 110, k * 2 - 1), q = k < 0.5 ? 1 : -1; return <Board light>{wall}{[0, 1, 2].map((i) => <path key={i} d={`M${x - q * i * 14} ${66 + i * 6}q${q * 16} ${32 - i * 6} 0 ${64 - i * 12}`} stroke="#7c3aed" strokeWidth="6" fill="none" strokeLinecap="round" />)}<Says>{k < 0.5 ? 'there …' : '… and back'}</Says></Board> } },
  ] },
  '5.2.1': { kind: 'meet', todo: 'Why does a big hall ring on? Tap!', items: [
    { name: 'Reverberation', say: 'In an empty hall the sound is thrown back many times. It rings on: reverberation.', draw: (_, t) => { const p = [[70, 140], [180, 34], [300, 150], [400, 60], [240, 34], [120, 150]], u = (t * 1.6) % 5, i = Math.floor(u), f = ease(u - i, 0, 1); return <Board light><rect x={50} y={24} width={360} height={136} fill="#fff" stroke="#b45309" strokeWidth="9" /><Way d={`M${p.map((q) => q.join(' ')).join('L')}`} c="#c4b5fd" w={4} /><circle cx={mix(p[i][0], p[i + 1][0], f)} cy={mix(p[i][1], p[i + 1][1], f)} r={10} fill="#7c3aed" /></Board> } },
  ] },
  '5.2.2': { kind: 'meet', todo: 'There are sounds we cannot hear. Tap!', items: [
    { name: 'What we hear', say: 'People hear from 20 to 20,000 hertz.', draw: () => <Board light><rect x={130} y={70} width={200} height={44} fill="#22c55e" /><Txt x={230} y={99} size={20}>we hear this</Txt><Txt x={130} y={140} size={17}>20 Hz</Txt><Txt x={330} y={140} size={17}>20,000 Hz</Txt></Board> },
    { name: 'Infrasound', say: 'Below 20 hertz it is infrasound: too low for us.', draw: () => <Board light><rect x={130} y={70} width={200} height={44} fill="#bbf7d0" /><rect x={20} y={70} width={110} height={44} fill="#fb923c" /><Txt x={75} y={99} size={17}>infrasound</Txt><Txt x={130} y={140} size={17}>20 Hz</Txt></Board> },
    { name: 'Ultrasound', say: 'Above 20,000 hertz it is ultrasound: too high for us.', draw: () => <Board light><rect x={130} y={70} width={200} height={44} fill="#bbf7d0" /><rect x={330} y={70} width={110} height={44} fill="#c4b5fd" /><Txt x={385} y={99} size={17}>ultrasound</Txt><Txt x={330} y={140} size={17}>20,000 Hz</Txt></Board> },
  ] },
}
