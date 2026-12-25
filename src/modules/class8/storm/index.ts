import { lazy } from 'react'
import type { Module } from '../../types'
import { quiz } from '../../game/tools'

// 🌀 Class 8, Chapter 6: Pressure, Winds, Storms, and Cyclones.
export const STORM_8: Module = {
  id: 'c8-ch6', grade: 8, no: 6, emoji: '🌪️', title: 'Pressure, Winds, Storms, and Cyclones',
  mission: { emoji: '🌀', title: 'The wind that turns', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: quiz([
    [0, 'Pressure is', 'force divided by area', 'force times area', 'area divided by force', 'only the force', 'The same force on a smaller area gives more pressure.'],
    [0, 'The SI unit of pressure is the', 'pascal (N/m²)', 'newton', 'kilogram', 'metre', 'One pascal is one newton per square metre.'],
    [0, 'Why do school bags have wide straps?', 'A larger area means less pressure', 'They are lighter', 'They look nice', 'To add force', 'The weight spreads over a larger area.'],
    [0, 'Why does a sharp knife cut better?', 'Its edge has a tiny area, so the pressure is high', 'It is heavier', 'It is colder', 'It has less force', 'A small area gives high pressure.'],
    [1, 'Water flows faster from a tap when the tank is', 'higher', 'wider', 'painted black', 'made of steel', 'Pressure depends on the height of the water.'],
    [1, 'Two tanks have the same water level, but one is wider. The pressure at the bottom is', 'the same', 'higher in the wide one', 'higher in the narrow one', 'zero in both', 'Only the depth counts.'],
    [1, 'A rubber sucker sticks to a smooth wall because of', 'the pressure of the air outside', 'glue', 'magnetism', 'heat', 'The air was pressed out from under it.'],
    [2, 'Wind blows from', 'high pressure to low pressure', 'low pressure to high pressure', 'north to south only', 'the ground upwards only', 'Air moves to where the pressure is lower.'],
    [2, 'Warm air', 'rises and leaves low pressure below', 'sinks', 'stands still', 'becomes water', 'It is lighter than the cool air around it.'],
    [2, 'During the day a sea breeze blows from', 'the sea to the land', 'the land to the sea', 'the sky to the sea', 'nowhere', 'The land heats up faster, and warm air rises there.'],
    [3, 'Lightning is caused by', 'electric charges in the clouds', 'fire', 'the Moon', 'the wind alone', 'Rubbing of ice and water droplets separates charges.'],
    [3, 'During lightning the best place is', 'inside a house or a closed car', 'under a tall tree', 'in a pond', 'on an open field', 'Stay away from tall things and water.'],
    [3, 'A lightning conductor', 'leads the current safely into the ground', 'makes lightning', 'stops the rain', 'stores electricity', 'A metal rod joined to the earth.'],
    [4, 'Cyclones form over', 'warm sea water', 'cold mountains', 'deserts', 'forests', 'Warm water gives heat and moisture.'],
    [4, 'The centre of a cyclone, the eye, is', 'calm with very low pressure', 'the place with the strongest wind', 'full of lightning only', 'very high pressure', 'The strongest winds blow around it.'],
  ]),
  sheet: [
    'Pressure = force ÷ area. Unit: pascal (N/m²). A small area gives a high pressure.',
    'Liquids press on the bottom and the walls. The deeper, the higher the pressure; the width does not matter.',
    'The air around us presses too: atmospheric pressure.',
    'Wind blows from high to low pressure. Warm air rises and leaves low pressure. Fast wind lowers the pressure (roofs can lift off).',
    'In storm clouds, rubbing ice and water droplets separate charges. Lightning is a huge spark. Go inside; a lightning conductor protects buildings.',
    'Cyclones grow over warm seas: vapour rises, turns into water and gives heat. The eye is calm. Follow the warnings of the IMD.',
  ],
}
