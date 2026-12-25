import GameMission from '../GameMission'
import type { Game } from '../GameMission'
import type { MissionProps } from '../types'
import Before from './Before'
import Butter from './Butter'
import Feast from './Feast'
import Flour from './Flour'
import Salt from './Salt'
import Water from './Water'
import Wheat from './Wheat'

// 🫓 The game of Class 6, Chapter 9: a flood mixes everything in the village shop, one day before the feast. The student gets each thing
// back: wheat, flour, clean water, salt and butter, all that a roti needs. One idea for each level.

const FLOOD: Game = {
  emoji: '🌊',
  title: 'Save the flooded village',
  intro: 'Tomorrow is the big feast, and the village needs roti. But in the night a flood ran into the shop of Kaka, and now everything is mixed! Help Rani and Bablu to get each thing back, clean.',
  Before,
  levels: [
    { emoji: '🌾', title: 'Save the wheat', idea: 'threshing and winnowing', story: 'Roti needs flour, and flour needs wheat. But the grains still sit on the straw.', Play: Wheat,
      sum: { concept: 'Threshing, winnowing, handpicking', short: 'Beat the grains off, let the wind take the husk, pick the stones by hand.', did: 'You beat the wheat, chose the right wind and took out six stones.', learnt: ['Threshing: beating the grains off the straw.', 'Winnowing: the wind takes the light husk, the heavy grain falls.', 'Handpicking: good for a few pieces that you can see.'], real: 'On a farm a machine does all of it at once. It is called a combine.' } },
    { emoji: '🥣', title: 'Clean the flour', idea: 'sieving', story: 'The mill made flour, but husk and stones of the flood are in it.', Play: Flour,
      sum: { concept: 'Sieving', short: 'A sieve sorts by size: small things fall, big things stay.', did: 'You tried three sieves and found the one with the right holes.', learnt: ['The holes must be bigger than what should fall.', 'And they must be smaller than what should stay.'], real: 'Look at your tea strainer. It is a sieve too.' } },
    { emoji: '💧', title: 'Clean the water', idea: 'from brown to clear', story: 'Dough needs water. But the well is full of mud!', Play: Water,
      sum: { concept: 'Sedimentation, decantation, filtration', short: 'Let it sink, pour it off, filter it. Then boil it.', did: 'You made brown water clear, found germs in it, and boiled them dead.', learnt: ['Sedimentation: heavy things sink.', 'Decantation: pour off the water slowly.', 'Filtration: a cloth or filter paper catches small bits.', 'Clear water can still have germs. Boil it!'], real: 'Leave muddy water in a glass overnight. In the morning you see the layers.' } },
    { emoji: '🧂', title: 'Get the salt back', idea: 'evaporation', story: 'The sack of salt fell into the water. Now you cannot see the salt any more.', Play: Salt,
      sum: { concept: 'Evaporation', short: 'The water goes into the air, and the salt stays.', did: 'You saw that a filter does not hold salt, but the sun gets it back.', learnt: ['Dissolved things go through every cloth and filter paper.', 'Evaporation leaves them behind.', 'A wide, flat pan is faster than a deep pot.'], real: 'Most of our salt comes from the sea, from salt pans in Gujarat and Tamil Nadu.' } },
    { emoji: '🧈', title: 'Butter, and all the rest', idea: 'churning, and choosing the way', story: 'Kaka still has a pot of curd. A good roti needs butter!', Play: Butter,
      sum: { concept: 'Choosing the right way', short: 'Find the difference between the things. It tells you how to separate them.', did: 'You churned butter and found the way for four mixtures.', learnt: ['Churning: stir fast, and the light butter comes up.', 'A magnet takes out iron.', 'Heavy or light, big or small, magnetic, dissolved: look for the difference.'], real: 'A recycling factory sorts rubbish with magnets, sieves and wind.' } },
  ],
  finale: {
    emoji: '🏭',
    title: 'The last bucket',
    note: 'four things in one water',
    Play: Feast,
    sum: {
      concept: 'Methods of separation',
      short: 'One method for each property, in the right order.',
      did: 'You took leaves, nails, mud and salt out of one bucket, and the village had its feast.',
      learnt: ['Handpicking, threshing, winnowing, sieving', 'Sedimentation, decantation, filtration', 'Evaporation, churning, magnets'],
      real: 'The water works of a city do it in the same order: sieve, sink, filter, and kill the germs.',
    },
  },
  life: {
    places: [
      ['🍚', 'Watch someone clean rice or dal: which method do they use?'],
      ['🍵', 'Tea leaves are separated with a strainer: that is filtration.'],
      ['🧺', 'Sieve some atta and look at what stays on top.'],
      ['🧂', 'Leave a spoon of salt water in the Sun for a day. What is left?'],
    ],
    spot: ['Handpicking', 'Sieving', 'Filtration', 'Evaporation', 'Churning', 'Winnowing'],
  },
}

export default function FloodMission(props: MissionProps) {
  return <GameMission game={FLOOD} {...props} />
}
FloodMission.game = FLOOD // (the teacher's guide reads it)
