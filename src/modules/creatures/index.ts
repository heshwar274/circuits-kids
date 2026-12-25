import { lazy } from 'react'
import type { Module } from '../types'

// 🐞 Class 6, Chapter 10: Living Creatures: Exploring their Characteristics. The chapter is a game; its code loads only when played.

export const CREATURES_6: Module = {
  id: 'c6-ch10',
  grade: 6,
  no: 10,
  emoji: '🐞',
  title: 'Living Creatures: Exploring their Characteristics',
  mission: { emoji: '🌱', title: 'The time-machine garden', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: [
    { topic: 0, question: 'Which of these is a living thing?', options: ['A seed', 'A toy car', 'A cloud', 'A stone'], answer: 0, why: 'Given water, it grows.' },
    { topic: 0, question: 'A toy car moves. Is it alive?', options: ['No, it does not grow, eat or breathe', 'Yes, it moves', 'Only when new', 'Only on batteries'], answer: 0, why: 'Moving alone does not mean alive.' },
    { topic: 0, question: 'Which is NOT a sign of life?', options: ['Being shiny', 'Growing', 'Breathing', 'Reproducing'], answer: 0, why: 'Shiny things can be non-living.' },
    { topic: 1, question: 'When a seed starts to grow, it is called', options: ['germination', 'evaporation', 'decantation', 'reproduction'], answer: 0, why: 'The seed wakes up.' },
    { topic: 1, question: 'Seeds need ___ to germinate.', options: ['water, air and warmth', 'only light', 'salt', 'darkness and cold'], answer: 0, why: 'Light is not needed to start.' },
    { topic: 1, question: 'Seeds under a lot of water rot because they get no', options: ['air', 'light', 'soil', 'salt'], answer: 0, why: 'They need air to breathe.' },
    { topic: 1, question: 'A germinating seed gets its first food from', options: ['food stored inside it', 'the Sun', 'the soil only', 'insects'], answer: 0, why: 'A packed lunch inside the seed.' },
    { topic: 2, question: 'Leaves of the touch-me-not fold when', options: ['touched', 'watered', 'it is noon', 'sung to'], answer: 0, why: 'A response to touch.' },
    { topic: 2, question: 'A plant near a window bends', options: ['towards the light', 'away from the light', 'down', 'nowhere'], answer: 0, why: 'A response to light.' },
    { topic: 3, question: 'After running, we breathe', options: ['faster', 'slower', 'not at all', 'the same'], answer: 0, why: 'The body needs more air for energy.' },
    { topic: 3, question: 'Fish breathe with', options: ['gills', 'lungs', 'leaves', 'fins'], answer: 0, why: 'Gills take air from water.' },
    { topic: 3, question: 'Plants take in air through', options: ['tiny pores in leaves', 'flowers only', 'their bark only', 'they do not breathe'], answer: 0, why: 'All living things breathe.' },
    { topic: 4, question: 'Mosquitoes lay eggs in', options: ['still water', 'dry sand', 'flowers', 'clouds'], answer: 0, why: 'Larva and pupa live in water.' },
    { topic: 4, question: 'The right order in a frog\'s life cycle is', options: ['egg, tadpole, froglet, frog', 'frog, egg, froglet, tadpole', 'tadpole, egg, frog, froglet', 'egg, frog, tadpole, froglet'], answer: 0, why: 'It changes shape as it grows.' },
    { topic: 4, question: 'The best way to stop mosquitoes breeding is to', options: ['empty still water every week', 'poison ponds', 'water pots more', 'swat a few'], answer: 0, why: 'No still water, no life cycle.' },
  ],
  sheet: [
    'Living things grow, need food and water, breathe, respond, get rid of waste and reproduce.',
    'Moving is not enough to be alive; watch over time for all the signs.',
    'Seeds germinate with water, air and the right warmth; stored food feeds the baby plant.',
    'Living things respond: touch-me-not leaves fold, shoots bend to light.',
    'All living things breathe: lungs, gills, tiny pores in leaves. Activity makes us breathe faster.',
    'Life cycles: mosquito egg, larva, pupa, adult in still water; frog egg, tadpole, froglet, frog.',
  ],
}
