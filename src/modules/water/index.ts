import { lazy } from 'react'
import type { Module } from '../types'

// 💧 Class 6, Chapter 8: A Journey through States of Water. The chapter is a game; its code loads only when played.

export const WATER_6: Module = {
  id: 'c6-ch8',
  grade: 6,
  no: 8,
  emoji: '💧',
  title: 'A Journey through States of Water',
  mission: { emoji: '💧', title: 'You are a drop of water', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: [
    { topic: 0, question: 'Ice is water in which state?', options: ['Solid', 'Liquid', 'Gas', 'None'], answer: 0, why: 'Ice is solid water.' },
    { topic: 0, question: 'Ice melts at', options: ['0 °C', '100 °C', '50 °C', '-50 °C'], answer: 0, why: 'Ice melts and water freezes at 0 °C.' },
    { topic: 0, question: 'Water boils at', options: ['100 °C', '0 °C', '37 °C', '10 °C'], answer: 0, why: 'At 100 °C water turns into vapour quickly.' },
    { topic: 0, question: 'In which state do particles fly far apart?', options: ['Gas (vapour)', 'Solid', 'Liquid', 'All'], answer: 0, why: 'A gas spreads out to fill any space.' },
    { topic: 1, question: 'Wet clothes dry fastest', options: ['in the sun and wind, spread out', 'folded in the shade', 'in a closed bag', 'on a humid day'], answer: 0, why: 'Heat, wind and more surface speed up evaporation.' },
    { topic: 1, question: 'Why do clothes dry slowly in the rainy season?', options: ['The air is humid', 'The sun is too hot', 'Clothes are heavier', 'Wind is strong'], answer: 0, why: 'Humid air already holds lots of water vapour.' },
    { topic: 1, question: 'Salt is made from seawater by', options: ['evaporation', 'freezing', 'condensation', 'melting'], answer: 0, why: 'The water evaporates and leaves the salt.' },
    { topic: 2, question: 'Water drops on the outside of a cold glass come from', options: ['water vapour in the air', 'the glass leaking', 'the ice melting through', 'nowhere'], answer: 0, why: 'Vapour condenses on the cold glass.' },
    { topic: 2, question: 'Clouds are made of', options: ['tiny drops of water', 'smoke', 'cotton', 'dust only'], answer: 0, why: 'Vapour condenses into tiny drops.' },
    { topic: 2, question: 'Dew on grass in the morning is', options: ['condensation', 'evaporation', 'melting', 'boiling'], answer: 0, why: 'Vapour condenses on cool grass.' },
    { topic: 3, question: 'Water falls as snow when the cloud is', options: ['below 0 °C', 'above 50 °C', 'at 100 °C', 'very windy'], answer: 0, why: 'Below 0 °C the drops freeze.' },
    { topic: 3, question: 'Many rivers have water even without rain because', options: ['snow and glaciers melt', 'fish make water', 'the sea pushes it up', 'of wind'], answer: 0, why: 'Melting snow feeds rivers.' },
    { topic: 4, question: 'Water in a clay pot (matka) stays cool because', options: ['water evaporates from its outside', 'clay is cold', 'it has ice inside', 'the lid is closed'], answer: 0, why: 'Evaporation takes heat away.' },
    { topic: 4, question: 'We feel cool when sweat dries because', options: ['evaporation takes heat from the skin', 'sweat is cold', 'we stop moving', 'the sun hides'], answer: 0, why: 'Evaporation cools.' },
    { topic: 4, question: 'The water cycle is', options: ['evaporation, condensation, rain, flowing back, again and again', 'water only going down', 'water staying in the sea', 'only rain'], answer: 0, why: 'Water keeps moving around and around.' },
  ],
  sheet: [
    'Water exists in three states: solid (ice), liquid (water) and gas (water vapour).',
    'Melting (0 °C): ice to water. Freezing (0 °C): water to ice. Boiling (100 °C): water to vapour.',
    'Evaporation: water to vapour at any temperature. Faster with heat, wind and a larger surface; slower in humid air.',
    'Condensation: vapour to water when it cools: clouds, dew, drops on a cold glass.',
    'Precipitation: rain, snow and hail falling from clouds.',
    'Cooling by evaporation: matka, sweating, wet cloth, desert coolers.',
    'Water cycle: evaporation → condensation → precipitation → rivers and ground water → sea, again and again.',
  ],
}
