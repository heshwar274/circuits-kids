import { lazy } from 'react'
import type { Module } from '../../types'
import { quiz } from '../../game/tools'

// 🧂 Class 8, Chapter 9: The Amazing World of Solutes, Solvents, and Solutions.
export const LAKE_8: Module = {
  id: 'c8-ch9', grade: 8, no: 9, emoji: '🧂', title: 'The Amazing World of Solutes, Solvents, and Solutions',
  mission: { emoji: '🧂', title: 'The boy who did not sink', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: quiz([
    [0, 'In salt water, the salt is the', 'solute', 'solvent', 'solution', 'container', 'The solute is dissolved in the solvent.'],
    [0, 'A solution is', 'a uniform mixture', 'a non-uniform mixture', 'an element', 'always solid', 'It is the same everywhere.'],
    [0, 'In air, the solvent is', 'nitrogen', 'oxygen', 'argon', 'water', 'It is present in the largest amount.'],
    [1, 'A solution that cannot dissolve more solute at that temperature is', 'saturated', 'unsaturated', 'dilute', 'empty', 'The extra solute stays at the bottom.'],
    [1, 'Most solids dissolve better in water that is', 'warmer', 'colder', 'coloured', 'in a taller glass', 'Their solubility rises with temperature.'],
    [1, 'More solute in the same amount of solvent makes the solution', 'more concentrated', 'more dilute', 'colder', 'lighter', 'Less solute means dilute.'],
    [2, 'Oxygen dissolves better in water that is', 'cold', 'hot', 'boiling', 'salty and hot', 'Gases leave warm water.'],
    [2, 'Fish breathe', 'oxygen dissolved in water', 'the oxygen of H₂O', 'nitrogen', 'no gas at all', 'Their gills take it from the water.'],
    [2, 'Bubbles come out of a warm soda bottle because', 'gases dissolve less in warm liquid', 'soda boils', 'the bottle is broken', 'sugar turns into gas', 'Carbon dioxide leaves.'],
    [3, 'Density is', 'mass divided by volume', 'mass times volume', 'volume divided by mass', 'the same as weight', 'It tells how much mass fits into each cubic centimetre.'],
    [3, 'A stone raises the water from 50 mL to 70 mL. Its volume is', '20 cm³', '50 cm³', '70 cm³', '120 cm³', '70 − 50 = 20, and 1 mL = 1 cm³.'],
    [3, 'A body has a mass of 60 g and a volume of 20 cm³. Its density is', '3 g/cm³', '40 g/cm³', '80 g/cm³', '1200 g/cm³', '60 ÷ 20 = 3.'],
    [4, 'An egg sinks in tap water but floats in very salty water because salty water', 'has a higher density', 'has a lower density', 'is colder', 'is sticky', 'Salt adds mass to the water.'],
    [4, 'Ice floats on water because it is', 'less dense', 'denser', 'colder', 'salty', 'Water expands when it freezes.'],
    [4, 'Oil floats on water. So the density of oil is', 'lower', 'higher', 'the same', 'zero', 'The less dense liquid is on top.'],
  ]),
  sheet: [
    'Solute + solvent = solution. The solvent is usually the part in the larger amount.',
    'Saturated: no more solute dissolves at this temperature. Unsaturated: it still can.',
    'Solubility: the most that dissolves in a fixed amount of solvent. For most solids it rises with temperature.',
    'For gases it is the opposite: warm water holds less oxygen.',
    'Density = mass ÷ volume (g/cm³). Volume of a stone: how far the water rises.',
    'Less dense things float on denser liquids. Ice (0.92) floats on water (1.0). Salt makes water denser.',
  ],
}
