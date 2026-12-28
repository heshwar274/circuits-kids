import type { Meets } from '../../game/Meet'
import { Animal } from '../../art/Creatures'
import { Board, Says, Way } from '../../game/MeetArt'
import { mix } from '../../game/ease'
import { Body, Cow, Lungs } from './art'

export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'Who works in the mouth? Tap!', items: [
    { name: 'Saliva', say: 'Saliva is the water in your mouth. It makes the food wet.', draw: (_, t) => <Board light><path d="M130 60Q230 20 330 60Q320 150 230 154Q140 150 130 60Z" fill="#8f2936" /><path d="M170 130Q230 96 290 130Q230 160 170 130Z" fill="#f28b8b" />{[0, 1, 2, 3].map((i) => <circle key={i} cx={176 + i * 36} cy={62 + ((t * 24 + i * 15) % 56)} r={7} fill="#7dd3fc" />)}</Board> },
    { name: 'Digestion', say: 'The body breaks food into tiny parts that it can use. This is digestion.', draw: (k) => <Board light>{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={230 + ((i % 4) - 1.5) * mix(16, 66, k)} cy={92 + (Math.floor(i / 4) - 1.5) * mix(16, 34, k)} r={12 - k * 4} fill="#d99a4e" />)}</Board> },
  ] },
  '2.1.1': { kind: 'meet', todo: 'Where are you now? Tap!', items: [
    { name: 'Stomach', say: 'The stomach is a bag of muscle. It kneads the food.', draw: () => <Body on="stomach" /> },
    { name: 'Acid', say: 'An acid is a sour liquid. The stomach makes a strong one.', draw: () => <Board light><path d="M176 40H284M196 40V84L164 146H296L264 84V40" fill="none" stroke="#64748b" strokeWidth="6" /><path d="M184 110H276L294 144H166Z" fill="#bef264" /><Says>sour and strong</Says></Board> },
  ] },
  '2.2.1': { kind: 'meet', todo: 'A big helper beside the stomach. Tap!', items: [
    { name: 'Liver', say: 'The liver is the big dark red organ. It makes a green juice: bile.', draw: (_, t) => <Board light><path d="M110 70Q170 26 330 56Q340 92 250 108Q160 146 120 122Q100 96 110 70Z" fill="#8b2f22" />{[0, 1, 2].map((i) => <circle key={i} cx={250} cy={114 + ((t * 26 + i * 18) % 52)} r={7} fill="#65a30d" />)}</Board> },
  ] },
  '3.1.1': { kind: 'meet', todo: 'The next part of the way. Tap!', items: [
    { name: 'Small intestine', say: 'Behind the stomach comes a long, thin, folded tube: the small intestine.', draw: () => <Body on="small" /> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'A cow has a special stomach. Tap!', items: [
    { name: 'Rumen', say: 'A cow’s stomach has four parts. The biggest is the rumen, a store for grass.', draw: (_, t) => <Board light><Cow x={230} y={164} s={0.95} t={t} /></Board> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'What helps you to breathe? Tap!', items: [
    { name: 'Lungs', say: 'You have two lungs in your chest. Air goes in and out.', draw: (_, t) => <Board light><g transform="translate(60 24) scale(0.74)"><Lungs x={230} y={70} k={0.5 + Math.sin(t * 1.6) * 0.5} /></g></Board> },
    { name: 'Diaphragm', say: 'Under them lies a flat, strong muscle: the diaphragm.', draw: (_, t) => { const y = 100 + Math.sin(t * 1.6) * 16; return <Board light><path d="M130 30V150M330 30V150" stroke="#c98a6a" strokeWidth="6" /><path d={`M130 136Q230 ${y - 20} 330 136`} stroke="#7a2843" strokeWidth="14" fill="none" /></Board> } },
  ] },
  '5.2.2': { kind: 'meet', todo: 'Not everybody has lungs. Tap!', items: [
    { name: 'Gills', say: 'Gills are red folds behind a fish’s head. Water flows through them.', draw: (_, t) => <Board light><rect width={460} height={264} fill="#5ab6e4" /><Animal id="fish" x={230} y={92} s={1.9} t={t} /><Says>behind the head</Says></Board> },
    { name: 'Wet skin', say: 'Some small animals take in air through their wet skin.', draw: (_, t) => <Board light><Way d={`M130 ${100 + Math.sin(t * 2) * 4}Q180 70 230 100T330 98`} c="#e39a8c" w={22} />{[150, 210, 270].map((x, i) => <circle key={x} cx={x} cy={40 + ((t * 22 + i * 12) % 34)} r={6} fill="#38bdf8" />)}</Board> },
  ] },
}
