import { lazy } from 'react'
import type { Module } from '../types'

// 🍱 Class 6, Chapter 3: Mindful Eating: A Path to a Healthy Body. The chapter is a game; its code loads only when played.

export const FOOD_6: Module = {
  id: 'c6-ch3',
  grade: 6,
  no: 3,
  emoji: '🍱',
  title: 'Mindful Eating: A Path to a Healthy Body',
  mission: { emoji: '🏏', title: 'Power up a cricket team', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: [
    { topic: 0, question: 'Which food gives us the most energy?', options: ['Rice and ghee', 'Cucumber', 'Water', 'Salt'], answer: 0, why: 'Carbohydrates and fats are energy foods.' },
    { topic: 0, question: 'Carbohydrates and fats are', options: ['body-building foods', 'energy-giving foods', 'protective foods', 'not needed'], answer: 1, why: 'They give energy.' },
    { topic: 0, question: 'A balanced diet has', options: ['only rice', 'all nutrients in the right amounts', 'only fruits', 'lots of sweets'], answer: 1, why: 'A bit of every nutrient, plus water and fibre.' },
    { topic: 1, question: 'Which food is rich in protein?', options: ['Dal', 'Sugar', 'Oil', 'Cola'], answer: 0, why: 'Pulses are rich in protein.' },
    { topic: 1, question: 'Proteins help the body to', options: ['grow and repair', 'only stay warm', 'see in the dark', 'nothing'], answer: 0, why: 'They are body-building foods.' },
    { topic: 2, question: 'Night blindness is caused by too little', options: ['vitamin A', 'vitamin C', 'iron', 'iodine'], answer: 0, why: 'The eyes need vitamin A.' },
    { topic: 2, question: 'Bleeding gums (scurvy) come from too little', options: ['vitamin C', 'calcium', 'protein', 'fat'], answer: 0, why: 'Amla, lemons and oranges give vitamin C.' },
    { topic: 2, question: 'Goitre (a swollen neck) is prevented by', options: ['iodised salt', 'sugar', 'oil', 'cola'], answer: 0, why: 'Iodised salt gives iodine.' },
    { topic: 2, question: 'Anaemia (tired, pale) needs foods rich in', options: ['iron', 'fat', 'sugar', 'salt'], answer: 0, why: 'Spinach and jaggery give iron.' },
    { topic: 2, question: 'Strong bones need', options: ['calcium and vitamin D', 'only sugar', 'only fat', 'nothing'], answer: 0, why: 'Milk gives calcium; sunlight helps make vitamin D.' },
    { topic: 3, question: 'Fibre (roughage) helps us to', options: ['move food and waste through the body', 'get lots of energy', 'see better', 'grow taller'], answer: 0, why: 'It helps digestion.' },
    { topic: 3, question: 'Which is rich in fibre?', options: ['Fruits and vegetables', 'Cola', 'Sugar', 'Butter'], answer: 0, why: 'Plants foods give fibre.' },
    { topic: 4, question: 'Which is a millet?', options: ['Ragi', 'Maida', 'Sugar', 'Paneer'], answer: 0, why: 'Ragi, bajra and jowar are millets.' },
    { topic: 4, question: 'Junk food usually has too much', options: ['fat, sugar or salt', 'fibre', 'vitamins', 'protein'], answer: 0, why: 'And very few nutrients.' },
    { topic: 4, question: 'A healthy drink after playing is', options: ['Nimbu pani', 'Cola', 'Energy drink with lots of sugar', 'None'], answer: 0, why: 'It gives water and vitamin C.' },
  ],
  sheet: [
    'Nutrients: carbohydrates, fats, proteins, vitamins and minerals. We also need fibre (roughage) and water.',
    'Energy foods: carbohydrates (rice, wheat, millets) and fats (ghee, oil, nuts).',
    'Body-building foods: proteins (dal, chana, eggs, milk, paneer).',
    'Protective foods: vitamins and minerals (fruits, vegetables, milk).',
    'Deficiency diseases: night blindness (vitamin A), scurvy (vitamin C), anaemia (iron), goitre (iodine), rickets (calcium, vitamin D).',
    'Fibre and water help food and waste move through the body.',
    'A balanced diet has all nutrients in the right amounts. Millets and local foods are healthy and cheap. Junk food has too much fat, sugar or salt.',
  ],
}
