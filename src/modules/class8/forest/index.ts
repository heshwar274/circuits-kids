import { lazy } from 'react'
import type { Module } from '../../types'
import { quiz } from '../../game/tools'

// 🌳 Class 8, Chapter 12: How Nature Works in Harmony.
export const FOREST_8: Module = {
  id: 'c8-ch12', grade: 8, no: 12, emoji: '🌳', title: 'How Nature Works in Harmony',
  mission: { emoji: '🐍', title: 'The year without snakes', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: quiz([
    [0, 'Which is an abiotic (non-living) part of a habitat?', 'Sunlight', 'A frog', 'A mushroom', 'Grass', 'Light, water, air and soil are abiotic.'],
    [0, 'All living and non-living parts that act together in a place form', 'an ecosystem', 'a food chain', 'a population', 'a decomposer', 'A pond or a forest is an ecosystem.'],
    [0, 'All the deer of one forest are', 'a population', 'a community', 'an ecosystem', 'a habitat', 'One kind of living being in one place.'],
    [1, 'Many frogs are caught in a village. What happens to the insects?', 'They increase', 'They decrease', 'They disappear', 'Nothing', 'Fewer frogs eat them.'],
    [1, 'More insects in the field means', 'less harvest', 'more harvest', 'more frogs at once', 'more rain', 'They eat the crop.'],
    [1, 'Too much pesticide also harms', 'frogs, bees and the soil', 'only bad insects', 'nothing', 'only stones', 'Useful living beings die, too.'],
    [2, 'A food chain begins with', 'a producer', 'a carnivore', 'a decomposer', 'a tiger', 'Green plants make their own food.'],
    [2, 'Many food chains joined together form', 'a food web', 'a habitat', 'a population', 'a forest fire', 'Most animals eat more than one thing.'],
    [2, 'In grass → grasshopper → frog → snake, the frog is', 'a consumer', 'a producer', 'a decomposer', 'abiotic', 'It eats other living beings.'],
    [3, 'A bee gets nectar and the flower gets pollinated. This is', 'mutualism', 'parasitism', 'competition', 'commensalism', 'Both gain.'],
    [3, 'A tick sucks blood from a dog. This is', 'parasitism', 'mutualism', 'commensalism', 'friendship', 'One gains, the other is harmed.'],
    [3, 'An orchid sits on a branch and does not harm the tree. This is', 'commensalism', 'parasitism', 'competition', 'predation', 'One gains, the other is not affected.'],
    [4, 'Fungi and bacteria that break down dead matter are', 'decomposers', 'producers', 'predators', 'parasites only', 'They give nutrients back to the soil.'],
    [4, 'Without decomposers', 'dead leaves would pile up', 'plants would grow faster', 'the Sun would go out', 'there would be no stones', 'Nutrients would not return to the soil.'],
    [4, 'Which harms an ecosystem?', 'Cutting down the forest', 'Planting local trees', 'Protecting ponds', 'Making compost', 'Animals lose their habitat.'],
  ]),
  sheet: [
    'Biotic: living parts (plants, animals, microbes). Abiotic: non-living parts (light, water, air, soil, temperature). Together: an ecosystem.',
    'Population: one kind in one place. Community: all kinds in one place.',
    'Food chain: producer → herbivore → carnivore. Many chains make a food web. Each step is a trophic level.',
    'If one part changes, all others change: fewer frogs → more insects → less harvest.',
    'Mutualism: both gain. Commensalism: one gains, the other is not affected. Parasitism: one gains, one is harmed. Competition: both want the same thing.',
    'Decomposers (fungi, bacteria) turn dead matter into nutrients for plants.',
  ],
}
