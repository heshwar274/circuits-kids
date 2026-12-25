import { lazy } from 'react'
import type { Module } from '../types'

// 🌍 Class 6, Chapter 11: Nature's Treasures. The chapter is a game; its code loads only when played.

export const TREASURES_6: Module = {
  id: 'c6-ch11',
  grade: 6,
  no: 11,
  emoji: '🌍',
  title: 'Nature\'s Treasures',
  mission: { emoji: '🏡', title: 'Lead the village for 100 years', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: [
    { topic: 0, question: 'Things from nature that we use are called', options: ['natural resources', 'machines', 'factories', 'toys'], answer: 0, why: 'Air, water, soil, forests, coal…' },
    { topic: 0, question: 'Which is a natural resource?', options: ['Water', 'A plastic chair', 'A phone', 'A bus'], answer: 0, why: 'Nature makes it.' },
    { topic: 0, question: 'A forest lasts if we', options: ['plant more trees than we cut', 'cut all trees at once', 'never plant', 'burn it'], answer: 0, why: 'Let it grow back.' },
    { topic: 0, question: 'Using resources so they last for the future is', options: ['sustainable use', 'wasting', 'decantation', 'evaporation'], answer: 0, why: 'Use, and leave enough.' },
    { topic: 1, question: 'Underground water is filled up by', options: ['rain soaking into the ground', 'concrete roads', 'factories', 'wells'], answer: 0, why: 'Rain seeps down.' },
    { topic: 1, question: 'Covering all the ground with concrete makes wells', options: ['dry up', 'fill up', 'salty', 'warm'], answer: 0, why: 'Rain cannot soak in.' },
    { topic: 1, question: 'Collecting rainwater in pits or tanks is called', options: ['rainwater harvesting', 'winnowing', 'threshing', 'churning'], answer: 0, why: 'It refills the ground.' },
    { topic: 2, question: 'Coal formed from', options: ['forests buried millions of years ago', 'rocks melted yesterday', 'plastic', 'sea salt'], answer: 0, why: 'Heat and pressure over millions of years.' },
    { topic: 2, question: 'Petrol and diesel are made from', options: ['petroleum', 'water', 'wood', 'sunlight'], answer: 0, why: 'Oil from deep underground.' },
    { topic: 2, question: 'Coal and petroleum are', options: ['exhaustible: they can run out', 'never-ending', 'made in a day', 'renewable in a year'], answer: 0, why: 'They take millions of years to form.' },
    { topic: 3, question: 'Which will never run out?', options: ['Sunlight', 'Coal', 'Petrol', 'Natural gas'], answer: 0, why: 'Inexhaustible.' },
    { topic: 3, question: 'A solar panel turns ___ into electricity.', options: ['sunlight', 'water', 'coal', 'sound'], answer: 0, why: 'No fuel, no smoke.' },
    { topic: 3, question: 'A windmill works best', options: ['on a windy hill', 'in a still valley', 'indoors', 'under water'], answer: 0, why: 'It needs wind.' },
    { topic: 4, question: 'Soil on a bare hill is washed away by rain because', options: ['no roots hold it', 'it is too hard', 'it is magnetic', 'it is hot'], answer: 0, why: 'Plant roots hold soil.' },
    { topic: 4, question: 'Which habit saves nature\'s treasures?', options: ['Switching off lights when leaving', 'Leaving taps running', 'Burning plastic', 'Using a car for 2 minutes'], answer: 0, why: 'Less electricity, less fuel burnt.' },
  ],
  sheet: [
    'Natural resources: air, water, sunlight, soil, forests, minerals, coal, petroleum.',
    'Forests and water are renewable only if we use them carefully and let them refill.',
    'Rain soaks into the ground to fill underground water; rainwater harvesting helps it.',
    'Coal, petroleum and natural gas are fossil fuels: formed over millions of years, exhaustible.',
    'Sunlight and wind are inexhaustible; solar panels and windmills turn them into electricity.',
    'Soil forms very slowly and plant roots hold it. Reduce, reuse, recycle to make resources last.',
  ],
}
