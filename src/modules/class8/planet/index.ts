import { lazy } from 'react'
import type { Module } from '../../types'
import { quiz } from '../../game/tools'

// 🌍 Class 8, Chapter 13: Our Home: Earth, a Unique Life Sustaining Planet.
export const PLANET_8: Module = {
  id: 'c8-ch13', grade: 8, no: 13, emoji: '🌍', title: 'Our Home: Earth, a Unique Life Sustaining Planet',
  mission: { emoji: '🌍', title: 'Looking for a second home', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: quiz([
    [0, 'The habitable zone is the distance from a star where', 'water can stay liquid', 'there is no light', 'all planets are gas', 'the star is cold', 'Not too hot and not too cold.'],
    [0, 'Which planet is in the middle of the habitable zone of our Sun?', 'Earth', 'Mercury', 'Jupiter', 'Neptune', 'Its water is liquid.'],
    [0, 'Venus is hotter than Mercury because of', 'its thick carbon dioxide atmosphere', 'its volcanoes only', 'its size', 'its moons', 'The gas traps the heat.'],
    [1, 'Why can the Earth hold its atmosphere?', 'Its gravity is strong enough', 'It is blue', 'It has a Moon', 'It spins', 'Small bodies like the Moon lose their air.'],
    [1, 'The Moon has no air to breathe because', 'its gravity is too weak to hold it', 'it is too far from the Sun', 'it is made of ice', 'people used it up', 'Gas particles escape.'],
    [1, 'If the Earth were much smaller, it would', 'lose most of its air', 'have more air', 'be hotter than the Sun', 'have two suns', 'Less mass, less gravity.'],
    [2, 'The ozone layer protects us from', 'harmful ultraviolet rays', 'rain', 'meteorites only', 'sound', 'UV can cause skin cancer.'],
    [2, 'The magnetic field of the Earth protects us from', 'harmful particles from space', 'the wind', 'moonlight', 'heat', 'It turns them away.'],
    [2, 'The beautiful polar lights appear when', 'particles from the Sun hit the air near the poles', 'ice burns', 'the Moon shines', 'planes fly', 'The magnetic field leads them there.'],
    [3, 'The greenhouse effect of the Earth', 'keeps it warm enough for life', 'is always bad', 'happens only in glass houses', 'makes it freeze', 'Without it the Earth would have about −18 °C.'],
    [3, 'Too much carbon dioxide in the air causes', 'global warming', 'an ice age at once', 'more ozone', 'less heat', 'More heat is trapped.'],
    [3, 'Climate change, loss of biodiversity and pollution together are', 'the triple planetary crisis', 'the water cycle', 'the food web', 'the leap year', 'Three big problems of today.'],
    [4, 'In asexual reproduction', 'one parent makes identical young', 'two parents are needed', 'gametes join', 'no young are made', 'Like a rose from a cutting.'],
    [4, 'In sexual reproduction the young', 'have traits of both parents', 'are exact copies', 'have no parents', 'are always plants', 'Two gametes join to form a zygote.'],
    [4, 'Why is variation useful?', 'Some can survive when the surroundings change', 'All look the same', 'It stops growth', 'It makes them heavier', 'It helps a species to adapt.'],
  ]),
  sheet: [
    'Habitable zone (Goldilocks zone): the distance where water stays liquid.',
    'The Earth has the right size: its gravity holds the atmosphere.',
    'Shields: ozone stops harmful UV rays, the magnetic field turns away harmful particles.',
    'Greenhouse effect: gases like carbon dioxide keep heat. Without it about −18 °C, with it about 15 °C. Too much: global warming.',
    'Asexual reproduction: one parent, copies. Sexual: two gametes join (fertilisation), a zygote forms, young with new mixtures of traits.',
    'Triple planetary crisis: climate change, biodiversity loss, pollution. We have only one Earth.',
  ],
}
