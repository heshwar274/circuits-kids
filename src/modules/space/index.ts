import { lazy } from 'react'
import type { Module } from '../types'

// 🌌 Class 6, Chapter 12: Beyond Earth. The chapter is a game; its code loads only when played.

export const SPACE_6: Module = {
  id: 'c6-ch12',
  grade: 6,
  no: 12,
  emoji: '🌌',
  title: 'Beyond Earth',
  mission: { emoji: '🔭', title: 'From your roof to the galaxy', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: [
    { topic: 0, question: 'We see fewer stars in cities because of', options: ['light pollution', 'too many trees', 'the Moon only', 'cold air'], answer: 0, why: 'City lights wash out faint stars.' },
    { topic: 0, question: 'To see more stars you should', options: ['go somewhere dark and wait', 'use a phone torch', 'look for one second', 'look at a street lamp'], answer: 0, why: 'Eyes need time in the dark.' },
    { topic: 1, question: 'A group of stars forming a pattern is a', options: ['constellation', 'planet', 'comet', 'galaxy'], answer: 0, why: 'Like Saptarishi or Orion.' },
    { topic: 1, question: 'Saptarishi is also called', options: ['the Big Dipper', 'the Milky Way', 'the Pole star', 'the asteroid belt'], answer: 0, why: 'Seven stars, like a ladle.' },
    { topic: 1, question: 'The pointer stars of Saptarishi point to', options: ['the Pole star', 'the Moon', 'the Sun', 'Mars'], answer: 0, why: 'Follow the line from the two end stars.' },
    { topic: 1, question: 'The Pole star shows the direction', options: ['north', 'south', 'east', 'west'], answer: 0, why: 'It is above the north.' },
    { topic: 2, question: 'Stars seem to move across the sky because', options: ['the Earth spins', 'the stars run', 'clouds push them', 'the Moon pulls them'], answer: 0, why: 'The Earth spins from west to east.' },
    { topic: 2, question: 'The star that seems to stay still is', options: ['the Pole star', 'the brightest star', 'the Sun', 'every star'], answer: 0, why: 'It is above the Earth\'s axis.' },
    { topic: 3, question: 'The Sun is a', options: ['star', 'planet', 'moon', 'comet'], answer: 0, why: 'Our nearest star.' },
    { topic: 3, question: 'Stars look tiny because they are', options: ['very far away', 'very small', 'cold', 'made of glass'], answer: 0, why: 'Distance makes them look like dots.' },
    { topic: 3, question: 'Sunlight reaches the Earth in about', options: ['8 minutes', '8 years', '1 second', '8 days'], answer: 0, why: 'Light is fast, but the Sun is far.' },
    { topic: 4, question: 'How many planets are in our solar system?', options: ['8', '5', '9', '12'], answer: 0, why: 'Mercury to Neptune.' },
    { topic: 4, question: 'The biggest planet is', options: ['Jupiter', 'Earth', 'Saturn', 'Mars'], answer: 0, why: 'About 11 Earths wide.' },
    { topic: 4, question: 'The asteroid belt lies between', options: ['Mars and Jupiter', 'Earth and Mars', 'the Sun and Mercury', 'Saturn and Uranus'], answer: 0, why: 'Rocks circling the Sun.' },
    { topic: 4, question: 'A comet\'s tail points', options: ['away from the Sun', 'towards the Sun', 'always down', 'towards Earth'], answer: 0, why: 'Sunlight and solar wind push it.' },
  ],
  sheet: [
    'Light pollution hides faint stars; in the dark our eyes adjust and we see many more.',
    'Constellations are patterns of stars, like Saptarishi (Big Dipper) and Orion.',
    'Saptarishi\'s two pointer stars lead to the Pole star, which shows north.',
    'The Earth spins west to east, so stars seem to move east to west around the Pole star.',
    'The Sun is a star; other stars look small because they are very far away.',
    'The solar system: the Sun, 8 planets (4 rocky, 4 giant), dwarf planets, asteroids and comets.',
  ],
}
