import GameMission from '../GameMission'
import type { Game } from '../GameMission'
import type { MissionProps } from '../types'
import Alive from './Alive'
import Before from './Before'
import Fifty from './Fifty'
import Homes from './Homes'
import RootsLevel from './RootsLevel'
import Stems from './Stems'
import Veins from './Veins'

// 🏝️ The game of Class 6, Chapter 2: make an empty island green again. One idea for each level, two short steps, and the
// school word only at the end. The story (Before), all levels and the ending happen on the same island.

const ISLAND: Game = {
  emoji: '🏝️',
  title: 'Make the island green again',
  intro: 'Machines pulled out nearly all the trees of our island. Then a storm washed the soil away. Now you come back with your friends and a bag of seeds. Make the island green again!',
  Before,
  levels: [
    { emoji: '🌱', title: 'Plant the island', idea: 'herbs, shrubs and trees', story: 'The island is empty. You have a goat and a bag of seeds.', Play: Stems,
      sum: { concept: 'Herbs, shrubs and trees', short: 'A herb is small and soft. A shrub has many hard stems. A tree has one thick trunk.', did: 'You planted three seeds. The goat ate the herb, the bird hid in the shrub, and the tree gave shade.', learnt: ['Herb: soft green stem.', 'Shrub: many hard stems from near the ground.', 'Tree: one thick, hard trunk.', 'Some stems are weak. Climbers (money plant) climb up something. Creepers (pumpkin) lie on the ground.'], real: 'Look around your school: grass is a herb, the rose bush a shrub, the neem a tree.' } },
    { emoji: '🌧️', title: 'Hold the soil', idea: 'roots', story: 'With few roots, the storm took the soil. It must not happen again!', Play: RootsLevel,
      sum: { concept: 'Taproot and fibrous roots', short: 'Many thin roots are fibrous roots: they hold the soil. One long main root is a taproot: it goes deep.', did: 'You pulled up two plants and found the hill that kept its soil in the rain.', learnt: ['Fibrous roots hold the soil: grass, wheat, maize.', 'A taproot goes deep to the water: neem, mango.', 'Roots hold the plant and drink water.'], real: 'Grass is planted beside roads and rivers, so the rain cannot take the soil.' } },
    { emoji: '🍃', title: 'Read the leaves', idea: 'the lines on a leaf', story: 'The wind has covered young plants with sand. Save them!', Play: Veins,
      sum: { concept: 'Leaf venation', short: 'A web on the leaf (reticulate): one long taproot. Lines side by side (parallel): many thin fibrous roots.', did: 'You read the leaves of three plants and dug the right hole for each.', learnt: ['The lines on a leaf are veins. They carry water.', 'A web of veins: reticulate venation.', 'Lines side by side: parallel venation.'], real: 'Pick up a leaf on the way home. Is it a web, or lines? Now you know the roots.' } },
    { emoji: '🐪', title: 'Bring the animals home', idea: 'every animal needs its home', story: 'The plants are tall now. The ship brings the animals back!', Play: Homes,
      sum: { concept: 'Habitat and adaptation', short: 'A habitat is the home of a living thing. An adaptation is a body part that helps it live there.', did: 'You brought four animals home and found the body part that helps each one.', learnt: ['A habitat gives food, water and shelter.', 'Thick fur helps in the cold. Gills help to breathe in water.', 'Wide feet help the camel on sand. Its hump stores fat.'], real: 'A pigeon on a roof, a fish in a pond, a dog in your street: each one is in its habitat.' } },
    { emoji: '🌺', title: 'Many kinds are strong', idea: 'why many kinds are better than one', story: 'Six fields are left. Rohan wants only mango. Is that a good idea?', Play: Fifty,
      sum: { concept: 'Biodiversity', short: 'Many kinds of plants and animals living together is biodiversity. It keeps nature strong.', did: 'You saw one sickness take all the mango trees. Then you planted many kinds, and most of them lived.', learnt: ['Only one kind: one sickness can take all.', 'Many kinds: most of them live on.', 'Different plants bring different animals.'], real: 'Farmers who grow many crops lose less when a plant sickness comes.' } },
  ],
  finale: {
    emoji: '🏝️',
    title: 'The next big storm',
    note: 'will the soil stay?',
    Play: Alive,
    sum: {
      concept: 'Diversity in the living world',
      short: 'There are many kinds of plants and animals. Together they keep the land alive.',
      did: 'You planted many kinds on an empty island. When the next storm came, the roots held the soil.',
      learnt: ['Stems: herb, shrub, tree', 'Roots and leaves belong together', 'Every animal needs its home, and many kinds are strong'],
      real: 'People really bring land back to life by planting many kinds of plants. It is called restoration.',
    },
  },
  life: {
    places: [
      ['🌿', 'Grow a mix of plants on your balcony or school garden, not just one kind.'],
      ['🏞️', 'Grass on slopes and river banks stops floods carrying the soil away.'],
      ['🍃', 'Look at a leaf: a web, or lines side by side? Now you know its roots.'],
      ['🐾', 'Leave water out in summer for birds: you help their habitat.'],
    ],
    spot: ['A herb, a shrub and a tree', 'A climber or a creeper', 'A leaf with a web of veins', 'A leaf with parallel veins', 'An animal in its habitat', 'A place with many kinds of plants'],
  },
}

export default function IslandMission(props: MissionProps) {
  return <GameMission game={ISLAND} {...props} />
}
IslandMission.game = ISLAND // (the teacher's guide reads it)
