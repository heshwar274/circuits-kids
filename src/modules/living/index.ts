import { lazy } from 'react'
import type { Module } from '../types'

// 🌿 Class 6, Chapter 2: Diversity in the Living World. The chapter is a game; its code loads only when played.

export const LIVING_6: Module = {
  id: 'c6-ch2',
  grade: 6,
  no: 2,
  emoji: '🌿',
  title: 'Diversity in the Living World',
  mission: { emoji: '🏝️', title: 'Make the island green again', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: [
    { topic: 0, question: 'A plant has a soft, green stem that bends easily. It is a', options: ['herb', 'shrub', 'tree', 'climber'], answer: 0, why: 'Herbs have soft green stems.' },
    { topic: 0, question: 'A rose plant, with many hard stems from near the ground, is a', options: ['herb', 'shrub', 'tree', 'creeper'], answer: 1, why: 'Shrubs branch near the ground and have hard stems.' },
    { topic: 0, question: 'A money plant climbs up a wall. It is a', options: ['creeper', 'tree', 'climber', 'shrub'], answer: 2, why: 'Climbers need support to grow up.' },
    { topic: 0, question: 'Which plant is a creeper?', options: ['Neem', 'Pumpkin', 'Rose', 'Mango'], answer: 1, why: 'A pumpkin plant spreads on the ground.' },
    { topic: 1, question: 'One long main root with small side roots is a', options: ['fibrous root', 'taproot', 'stem', 'leaf'], answer: 1, why: 'That is a taproot.' },
    { topic: 1, question: 'Why is grass planted on slopes?', options: ['It looks nice', 'Its fibrous roots hold the soil', 'It needs no water', 'It grows fruit'], answer: 1, why: 'Fibrous roots grip the soil and stop it washing away.' },
    { topic: 1, question: 'Which plant can reach water deep in the ground?', options: ['Grass', 'A neem tree with a taproot', 'Wheat', 'Maize'], answer: 1, why: 'A taproot grows deep.' },
    { topic: 2, question: 'A leaf with a web of veins has', options: ['parallel venation', 'reticulate venation', 'no veins', 'fibrous venation'], answer: 1, why: 'A web of veins is reticulate venation.' },
    { topic: 2, question: 'A banana leaf has veins side by side. Its roots are', options: ['taproot', 'fibrous roots', 'no roots', 'climbing roots'], answer: 1, why: 'Parallel veins go with fibrous roots.' },
    { topic: 2, question: 'A mango leaf has a web of veins. Its roots are', options: ['fibrous roots', 'a taproot', 'in the air', 'none'], answer: 1, why: 'Reticulate venation goes with a taproot.' },
    { topic: 3, question: 'The place where a living thing lives is its', options: ['adaptation', 'habitat', 'food', 'family'], answer: 1, why: 'That is its habitat.' },
    { topic: 3, question: 'Thick fur helps a yak live', options: ['in the sea', 'on cold mountains', 'in a hot desert', 'in a pond'], answer: 1, why: 'Fur keeps it warm in the cold.' },
    { topic: 3, question: 'Fish breathe in water with their', options: ['lungs', 'gills', 'fins', 'tails'], answer: 1, why: 'Gills take oxygen from water.' },
    { topic: 4, question: 'Many different kinds of plants and animals living together is called', options: ['habitat', 'biodiversity', 'venation', 'adaptation'], answer: 1, why: 'That is biodiversity.' },
    { topic: 4, question: 'Why is a field with only one crop risky?', options: ['One disease can kill it all', 'It grows too fast', 'Animals love it', 'It needs no water'], answer: 0, why: 'A disease of that crop spreads through the whole field.' },
  ],
  sheet: [
    'Herbs: soft green stems. Shrubs: hard stems that branch near the ground. Trees: one thick woody trunk branching high.',
    'Climbers need support to grow up (money plant, grapevine). Creepers spread on the ground (pumpkin, watermelon).',
    'Taproot: one main root with side roots (mango, neem). Fibrous roots: many thin roots of the same size (grass, wheat, maize).',
    'Reticulate venation (a web of veins) → usually a taproot. Parallel venation (lines side by side) → usually fibrous roots.',
    'Habitat: the place where a living thing lives; it gives food, water and shelter.',
    'Adaptation: a body feature that helps a living thing survive in its habitat (camel hump, yak fur, fish gills).',
    'Biodiversity: many different kinds of living things together. It keeps nature strong.',
  ],
}
