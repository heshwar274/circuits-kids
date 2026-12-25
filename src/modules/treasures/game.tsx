import GameMission from '../GameMission'
import type { Game } from '../GameMission'
import type { MissionProps } from '../types'
import Before from './Before'
import CoalHeap from './CoalHeap'
import Forest from './Forest'
import Hundred from './Hundred'
import Soil from './Soil'
import SunWind from './SunWind'
import Well from './Well'

// 🏡 The game of Class 6, Chapter 11: a rich village empties its well in 30 years. The student goes back to year 1 and leads it better:
// forest, well, coal, sun and wind, soil. One idea for each level.

const VILLAGE: Game = {
  emoji: '🏡',
  title: 'Lead the village for 100 years',
  intro: 'The village of Raghu was rich: a forest, a full well, coal and good soil. After 30 years the bucket came up empty. Go back to year 1 with Gauri and Imran, and lead the village for 100 years!',
  Before,
  levels: [
    { emoji: '🌳', title: 'The forest', idea: 'use it, and let it grow back', story: 'Year 1. The forest is still full, and everybody wants wood.', Play: Forest,
      sum: { concept: 'Natural resources', short: 'Everything we use comes from nature. Take only what grows back.', did: 'You found out where four things come from, and led the forest for 50 years.', learnt: ['Air, water, soil, sunlight, forests, rocks, coal and oil are natural resources.', 'Forest and water are renewable: they come back if we let them.', 'Sustainable use: use it, and leave enough for later.'], real: 'Paper, pencils and furniture come from trees. Metal comes from rocks.' } },
    { emoji: '💧', title: 'The well', idea: 'where its water comes from', story: 'The forest is safe. Now the well: the water is lower every year!', Play: Well,
      sum: { concept: 'Water as a resource', short: 'Rain goes through the soil and fills the water under the ground.', did: 'You saw rain on soil and on concrete, and saved the well with four jobs.', learnt: ['Groundwater: the water under the ground.', 'Concrete stops the rain from going down.', 'Rainwater harvesting: collect the rain in pits and tanks.'], real: 'Close the tap while you brush your teeth: about 10 litres stay in the well.' } },
    { emoji: '⚫', title: 'The coal heap', idea: 'fuels that run out', story: 'The village cooks and makes power with one heap of coal.', Play: CoalHeap,
      sum: { concept: 'Fossil fuels', short: 'Coal, petroleum and natural gas needed millions of years. They run out.', did: 'You made coal from old trees, layer by layer, and found out how it lasts longer.', learnt: ['Coal: from forests that were buried.', 'Petrol and diesel are made from petroleum, the oil in the ground.', 'Exhaustible: once it is used, it is gone.'], real: 'Buses, scooters and gas stoves use fossil fuels.' } },
    { emoji: '☀️', title: 'Sun and wind', idea: 'power that never runs out', story: 'Imran has an idea: the sun shines every day, for free!', Play: SunWind,
      sum: { concept: 'Inexhaustible resources', short: 'Sunlight and wind never run out. Panels and windmills make electricity from them.', did: 'You put panels on sunny roofs and a windmill on the windy hill.', learnt: ['Panels need sun, windmills need wind.', 'No fuel and no smoke.', 'Inexhaustible: it does not run out.'], real: 'Look for solar panels on roofs and on street lights.' } },
    { emoji: '🟫', title: 'The soil', idea: 'roots, and good habits', story: 'Dark clouds! The big rain comes to the hill of the village.', Play: Soil,
      sum: { concept: 'Soil and conservation', short: 'Plants hold the soil with their roots. Small habits save nature every day.', did: 'You planted the hill before the rain and found three good habits.', learnt: ['Soil grows very slowly.', 'Without roots the rain washes it away.', 'Reduce, reuse, recycle.'], real: 'On hills farmers make steps for their fields. The steps keep the soil.' } },
  ],
  finale: {
    emoji: '🏆',
    title: '100 years as the leader',
    note: 'four big decisions',
    Play: Hundred,
    sum: {
      concept: 'Nature\'s treasures',
      short: 'Use renewable resources carefully, use exhaustible ones less, and use the Sun and wind.',
      did: 'You made four big decisions, and after 100 years the bucket came up full.',
      learnt: ['Natural resources', 'Renewable and exhaustible', 'Sunlight and wind', 'Sustainable use'],
      real: 'Your choices today decide what people have in 100 years.',
    },
  },
  life: {
    places: [
      ['🚰', 'Turn off the tap while brushing.'],
      ['💡', 'Switch off fans and lights when you leave a room.'],
      ['🛍️', 'Carry a cloth bag to the shop.'],
      ['🏠', 'Find solar panels or a rain pit near your home.'],
    ],
    spot: ['Natural resource', 'Renewable', 'Exhaustible', 'Fossil fuel', 'Solar energy', 'Groundwater'],
  },
}

export default function VillageMission(props: MissionProps) {
  return <GameMission game={VILLAGE} {...props} />
}
VillageMission.game = VILLAGE // (the teacher's guide reads it)
