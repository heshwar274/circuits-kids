import { lazy } from 'react'
import type { Module } from '../types'

// 📏 Class 6, Chapter 5: Measurement of Length and Motion. The chapter is a game; its code loads only when played.

export const MOTION_6: Module = {
  id: 'c6-ch5',
  grade: 6,
  no: 5,
  emoji: '📏',
  title: 'Measurement of Length and Motion',
  mission: { emoji: '🚀', title: 'Land on the Moon', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: [
    { topic: 0, question: 'Why is a handspan not a good unit?', options: ['It is different for different people', 'It is too long', 'It is too short', 'Hands are dirty'], answer: 0, why: 'Every hand has a different size.' },
    { topic: 0, question: 'The SI unit of length is the', options: ['metre', 'kilogram', 'second', 'litre'], answer: 0, why: 'Its symbol is m.' },
    { topic: 0, question: '1 metre is', options: ['100 cm', '10 cm', '1000 cm', '1 cm'], answer: 0, why: '100 centimetres make one metre.' },
    { topic: 1, question: 'When you read a scale, your eye should be', options: ['straight above the mark', 'to the left', 'to the right', 'closed'], answer: 0, why: 'Looking from the side gives a wrong reading.' },
    { topic: 1, question: 'The zero of your ruler is broken. A pencil goes from 1 cm to 8 cm. Its length is', options: ['7 cm', '8 cm', '9 cm', '1 cm'], answer: 0, why: '8 − 1 = 7 cm.' },
    { topic: 1, question: 'Which answer is written correctly?', options: ['12 cm', '12', 'twelve', 'cm 12 maybe'], answer: 0, why: 'A number needs its unit.' },
    { topic: 2, question: 'To measure a curved line, you use', options: ['a thread and a scale', 'only a ruler', 'your eyes', 'a clock'], answer: 0, why: 'The thread follows the curve; then measure it straight.' },
    { topic: 2, question: 'A curvy path compared with the straight line between its ends is', options: ['longer', 'shorter', 'the same', 'zero'], answer: 0, why: 'The bends add length.' },
    { topic: 3, question: '2 km is', options: ['2000 m', '200 m', '20 m', '2 m'], answer: 0, why: '1 km = 1000 m.' },
    { topic: 3, question: '30 mm is', options: ['3 cm', '30 cm', '300 cm', '0.3 cm'], answer: 0, why: '10 mm = 1 cm.' },
    { topic: 3, question: '250 cm is', options: ['2.5 m', '25 m', '0.25 m', '2500 m'], answer: 0, why: 'Divide by 100.' },
    { topic: 4, question: 'You sit in a moving train. Compared with your seat, you are', options: ['not moving', 'moving fast', 'moving slowly', 'flying'], answer: 0, why: 'Your position does not change compared with the seat.' },
    { topic: 4, question: 'A swing moves in', options: ['oscillatory motion', 'linear motion', 'circular motion', 'no motion'], answer: 0, why: 'It goes to and fro.' },
    { topic: 4, question: 'The blades of a running fan move in', options: ['circular motion', 'linear motion', 'oscillatory motion', 'no motion'], answer: 0, why: 'They go round a centre.' },
    { topic: 4, question: 'A ball dropped from a roof moves in', options: ['linear motion', 'circular motion', 'oscillatory motion', 'no motion'], answer: 0, why: 'It falls in a straight line.' },
  ],
  sheet: [
    'Body parts like the handspan, cubit and foot are different for every person, so we use standard units.',
    'The SI unit of length is the metre (m). 10 mm = 1 cm, 100 cm = 1 m, 1000 m = 1 km.',
    'Reading a scale: eye straight above the mark; if the zero is broken, start at another full mark and subtract it; always write the unit.',
    'A curved line is measured with a thread, then the straightened thread on a scale.',
    'An object is in motion if its position changes compared with a reference point.',
    'Linear motion: along a straight line. Circular motion: round a centre. Oscillatory motion: to and fro about a fixed position.',
  ],
}
