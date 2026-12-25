import { lazy } from 'react'
import type { Module } from '../types'

// 🧺 Class 6, Chapter 9: Methods of Separation in Everyday Life. The chapter is a game; its code loads only when played.

export const SEPARATE_6: Module = {
  id: 'c6-ch9',
  grade: 6,
  no: 9,
  emoji: '🧺',
  title: 'Methods of Separation in Everyday Life',
  mission: { emoji: '🌊', title: 'Save the flooded village', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: [
    { topic: 0, question: 'Picking a few stones out of dal by hand is called', options: ['handpicking', 'winnowing', 'sieving', 'filtration'], answer: 0, why: 'Good for a few big pieces.' },
    { topic: 0, question: 'Beating stalks to free the grains is', options: ['threshing', 'churning', 'evaporation', 'decantation'], answer: 0, why: 'The grains come loose.' },
    { topic: 0, question: 'Winnowing separates', options: ['light husk from heavy grain', 'salt from water', 'mud from water', 'iron from sand'], answer: 0, why: 'The wind carries the husk.' },
    { topic: 1, question: 'A sieve separates things by their', options: ['size', 'colour', 'smell', 'taste'], answer: 0, why: 'Small passes, big stays.' },
    { topic: 1, question: 'To remove husk and stones from flour, use', options: ['a sieve', 'a magnet', 'evaporation', 'churning'], answer: 0, why: 'Flour is finer than the holes.' },
    { topic: 2, question: 'When muddy water is left still, the mud sinks. This is', options: ['sedimentation', 'evaporation', 'winnowing', 'threshing'], answer: 0, why: 'Heavy particles settle.' },
    { topic: 2, question: 'Pouring off the clear water from the top is', options: ['decantation', 'filtration', 'sieving', 'churning'], answer: 0, why: 'The mud stays behind.' },
    { topic: 2, question: 'Filtered water that looks clear', options: ['may still have germs', 'is always safe', 'has no water', 'is salt water'], answer: 0, why: 'Boil it to kill germs.' },
    { topic: 2, question: 'Tea leaves are removed from tea by', options: ['filtration with a strainer', 'evaporation', 'winnowing', 'a magnet'], answer: 0, why: 'A strainer is a filter.' },
    { topic: 3, question: 'Salt is obtained from sea water by', options: ['evaporation', 'filtration', 'sieving', 'handpicking'], answer: 0, why: 'The water leaves, the salt stays.' },
    { topic: 3, question: 'Salt dissolved in water cannot be removed by a filter because', options: ['its particles are too tiny', 'it is too heavy', 'it is magnetic', 'it floats'], answer: 0, why: 'They pass through the holes.' },
    { topic: 4, question: 'Butter is separated from curd by', options: ['churning', 'sieving', 'winnowing', 'evaporation'], answer: 0, why: 'The fat comes together and floats.' },
    { topic: 4, question: 'Iron nails mixed with sand are best removed with', options: ['a magnet', 'a sieve', 'water', 'wind'], answer: 0, why: 'Iron is attracted by a magnet.' },
    { topic: 4, question: 'Which method uses the wind?', options: ['Winnowing', 'Filtration', 'Churning', 'Decantation'], answer: 0, why: 'Wind blows away the light part.' },
    { topic: 4, question: 'We separate mixtures to', options: ['remove useless or harmful parts, or get useful ones', 'make them dirtier', 'waste time', 'add colour'], answer: 0, why: 'Like clean grain, clean water and salt.' },
  ],
  sheet: [
    'We separate mixtures to remove what is useless or harmful, or to get what is useful.',
    'Handpicking: a few big pieces. Threshing: beating stalks to free grain. Winnowing: wind blows away light husk.',
    'Sieving separates particles by size.',
    'Sedimentation: heavy particles settle. Decantation: pouring off the liquid on top. Filtration: a filter catches fine particles.',
    'Evaporation removes water and leaves dissolved substances like salt behind.',
    'Churning separates butter from curd or cream. A magnet separates iron from other materials.',
  ],
}
