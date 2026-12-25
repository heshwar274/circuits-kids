import { lazy } from 'react'
import type { Module } from '../../types'
import { quiz } from '../../game/tools'

// 🥞 Class 8, Chapter 1: Exploring the Investigative World of Science. The book asks why a puri puffs up: so do we.
export const PURI_8: Module = {
  id: 'c8-ch1', grade: 8, no: 1, emoji: '🧪', title: 'Exploring the Investigative World of Science',
  mission: { emoji: '🥞', title: 'The flat puri', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: quiz([
    [0, 'Which question can be tested with an experiment?', 'Does hotter oil make a puri puff faster?', 'Are puris the best food?', 'Is cooking beautiful?', 'Why is everything as it is?', 'You can change the oil and measure the time.'],
    [0, 'A good scientific question names', 'something to change and something to observe', 'only a person', 'the answer', 'a favourite', 'Then you know what to do and what to look at.'],
    [0, '"What happens if…?" is a good way to', 'start an investigation', 'end an investigation', 'avoid work', 'copy an answer', 'It leads to a test.'],
    [1, 'You test whether oil temperature matters. What do you change?', 'Only the oil temperature', 'The flour', 'The thickness', 'Everything', 'One change shows one cause.'],
    [1, 'In that test, the time to puff up is what you', 'measure', 'change', 'keep the same', 'ignore', 'It is the result.'],
    [1, 'In that test, the thickness of the dough must be', 'kept the same', 'changed each time', 'forgotten', 'guessed', 'Otherwise you cannot tell what caused the result.'],
    [2, 'Hot oil with thin dough puffed faster than warm oil with thick dough. What caused it?', 'We cannot say: two things changed', 'The oil', 'The dough', 'The pan', 'It was not a fair test.'],
    [2, 'A fair test changes', 'one thing at a time', 'nothing', 'two things at a time', 'everything', 'Then you know the cause.'],
    [2, 'Which pair is a fair test for thickness?', '180 °C, 2 mm and 180 °C, 4 mm', '180 °C, 2 mm and 200 °C, 4 mm', '160 °C, 2 mm and 180 °C, 2 mm', '200 °C, 3 mm and 160 °C, 5 mm', 'Only the thickness is different.'],
    [3, 'Why measure three times?', 'One measurement can be wrong by chance', 'Three is a lucky number', 'To use more oil', 'To be slower', 'Small mistakes even out.'],
    [3, 'Times of 5 s, 6 s and 4 s. The average is', '5 s', '15 s', '6 s', '4 s', '(5 + 6 + 4) ÷ 3 = 5.'],
    [3, 'Why write notes during an experiment?', 'To remember exactly what happened', 'To fill the book', 'Because it looks nice', 'To hide mistakes', 'Memory is not reliable.'],
    [4, 'Your result does not agree with your guess. You should', 'report the real result', 'change the numbers', 'hide it', 'stop doing science', 'A wrong guess teaches you something.'],
    [4, 'At 160 °C a puri needs 9 s, at 180 °C 6 s, at 200 °C 3 s. At 190 °C it probably needs about', '4 to 5 s', '9 s', '20 s', '0 s', 'Between 6 s and 3 s.'],
    [4, 'After an investigation, scientists often', 'have new questions', 'know everything', 'never test again', 'throw the notes away', 'Every answer opens new questions.'],
  ]),
  sheet: [
    'Science starts with looking closely and asking "what happens if…?".',
    'A question we can test names something to change and something to observe or measure.',
    'Fair test: change only one thing at a time and keep the other conditions the same.',
    'Observations can be yes or no (did it puff up?) or a number (how many seconds?).',
    'Repeat a measurement and take the average. Write down everything you see.',
    'Say only what your results show. New questions come after every experiment.',
  ],
}
