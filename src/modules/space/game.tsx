import GameMission from '../GameMission'
import type { Game } from '../GameMission'
import type { MissionProps } from '../types'
import Before from './Before'
import Dark from './Dark'
import Dream from './Dream'
import Family from './Family'
import North from './North'
import Sun from './Sun'
import Turn from './Turn'

// 🔭 The game of Class 6, Chapter 12: the power goes off, and the sky is full of stars. Were they always there? From the roof the student
// learns to see, to find the north, to understand the turning sky, the Sun and its planets; and at the end flies in a dream.

const SKY: Game = {
  emoji: '🔭',
  title: 'From your roof to the galaxy',
  intro: 'Anaya, Kabir and Nani sit on the roof in the town and see only 3 stars. Then the power goes off, and suddenly there are thousands! Find out where they came from. At the end a dream takes you to the galaxy.',
  Before,
  levels: [
    { emoji: '🌃', title: 'Count the stars', idea: 'why we see so few', story: 'The power is back, and the lamps are on again. Now you can test it.', Play: Dark,
      sum: { concept: 'Seeing the night sky', short: 'The light of the town hides the stars. In the dark, after some time, you see many more.', did: 'You put out five lamps and gave your eyes 10 minutes.', learnt: ['Light pollution: too much light at night.', 'The pupil of the eye opens wide in the dark.', 'Without a telescope we can see up to about 3000 stars at one time.'], real: 'In Hanle, Ladakh, people keep the nights dark on purpose, so that everybody can see the stars.' } },
    { emoji: '🧭', title: 'Find the Pole star', idea: 'star patterns show the way', story: 'Nani points up: look, seven friends! My father found his way home with them.', Play: North,
      sum: { concept: 'Constellations and the Pole star', short: 'Constellations are patterns of stars. The two pointers of Saptarishi lead to the Pole star in the north.', did: 'You joined the seven stars and found the Pole star with the pointers.', learnt: ['Saptarishi is also called the Big Dipper.', 'Orion, the hunter, is another constellation.', 'The Pole star is not the brightest star.', 'You see Saptarishi best from about March to July.'], real: 'Before there were phones and maps, ships found the north with this star.' } },
    { emoji: '🔄', title: 'Do the stars move?', idea: 'the Earth turns', story: 'After two hours Kabir looks up again. Saptarishi is not in its place any more!', Play: Turn,
      sum: { concept: 'The spinning Earth', short: 'The Earth turns from west to east. So the sky seems to turn from east to west.', did: 'You took a photo of the whole night and found the star that stands still.', learnt: ['The Sun and the stars come up in the east and go down in the west.', 'The Earth turns once in 24 hours.', 'The Pole star stands over the axis of the Earth.'], real: 'Put a stick into the ground and look at its shadow each hour. You see the Earth turning!' } },
    { emoji: '☀️', title: 'Is the Sun a star?', idea: 'near and far', story: 'Kabir says: the Sun is big and the stars are tiny. So they cannot be the same!', Play: Sun,
      sum: { concept: 'The Sun is a star', short: 'The Sun is our nearest star. Other stars look tiny because they are very far away.', did: 'You walked away from a lamp until it was a dot, and found out how long light travels.', learnt: ['Light from the Sun needs about 8 minutes to us.', 'The next star after the Sun is about 4 light-years away.', 'Many stars are bigger than the Sun.', 'Never look straight into the Sun!'], real: 'You see the Sun as it was 8 minutes ago.' } },
    { emoji: '🪐', title: 'The family of the Sun', idea: 'planets, rocks, comets', story: 'One bright point in the sky is no star at all. It is a planet!', Play: Family,
      sum: { concept: 'The solar system', short: 'The Sun, 8 planets, and many small things like asteroids and comets.', did: 'You found five planets, the belt of rocks, and the right tail of a comet.', learnt: ['Rocky: Mercury, Venus, Earth, Mars.', 'Giants: Jupiter, Saturn, Uranus, Neptune.', 'The asteroid belt is between Mars and Jupiter.', 'The tail of a comet points away from the Sun.', 'Pluto is a dwarf planet.'], real: 'Venus is the bright evening star, or morning star. But it is a planet!' } },
  ],
  finale: {
    emoji: '🚀',
    title: 'A dream flight to the galaxy',
    note: '4 stops, and the way home',
    Play: Dream,
    sum: {
      concept: 'Beyond Earth',
      short: 'From the stars above your roof to the planets and our galaxy, the Milky Way.',
      did: 'In a dream you flew past the Moon, Mars, the rocks and Saturn, and saw our galaxy.',
      learnt: ['Stars and constellations', 'The Pole star and the spinning Earth', 'The Sun as a star', 'The solar system'],
      real: 'India\'s Chandrayaan and Mangalyaan made trips like this!',
    },
  },
  life: {
    places: [
      ['🌃', 'Switch off lights tonight and count stars after 10 minutes.'],
      ['✨', 'Find Saptarishi and follow its pointers.'],
      ['🌅', 'Look for Venus near sunset or sunrise.'],
      ['🌙', 'Draw the Moon every night for a week.'],
    ],
    spot: ['Constellation', 'Pole star', 'Planet', 'Asteroid', 'Comet', 'Light pollution'],
  },
}

export default function SkyMission(props: MissionProps) {
  return <GameMission game={SKY} {...props} />
}
SkyMission.game = SKY // (the teacher's guide reads it)
