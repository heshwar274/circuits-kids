import { lazy } from 'react'
import type { Module } from '../../types'
import { quiz } from '../../game/tools'

// 🏗️ Class 8, Chapter 4: Electricity: Magnetic and Heating Effects.
export const POWER_8: Module = {
  id: 'c8-ch4', grade: 8, no: 4, emoji: '⚡', title: 'Electricity: Magnetic and Heating Effects',
  mission: { emoji: '⚡', title: 'One battery after the storm', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: quiz([
    [0, 'A compass needle turns when it is near', 'a wire with a current', 'a wire without a current', 'a wooden stick', 'a glass of water', 'A current makes a magnetic field around the wire.'],
    [0, 'Who noticed that a current moves a compass needle?', 'Hans Christian Oersted', 'Isaac Newton', 'Edward Jenner', 'Archimedes', 'He saw it in 1820.'],
    [0, 'When the current is switched off, the magnetic field of the wire', 'disappears', 'gets stronger', 'stays for ever', 'turns into heat', 'No current, no field.'],
    [1, 'A coil of wire with a current behaves like', 'a magnet', 'a battery', 'a lamp', 'a resistor only', 'It is an electromagnet.'],
    [1, 'What makes an electromagnet stronger?', 'More turns and an iron core', 'A plastic core', 'Fewer turns', 'A shorter day', 'The iron core strengthens the field.'],
    [1, 'Why do scrapyards use electromagnets?', 'They can be switched off to drop the load', 'They look better', 'They lift plastic', 'They need no electricity', 'A normal magnet would never let go.'],
    [2, 'A wire gets warm when a current flows. This is the', 'heating effect of electric current', 'magnetic effect', 'chemical effect', 'cooling effect', 'Heaters, irons and toasters use it.'],
    [2, 'Heating coils are often made of', 'nichrome', 'copper', 'wood', 'silver', 'It gives more heat for the same current and stands high temperatures.'],
    [2, 'Which device works mainly by the heating effect?', 'Electric iron', 'Fan', 'Lifting magnet', 'Doorbell', 'A hot coil heats its plate.'],
    [3, 'A Voltaic cell needs', 'two different metals and an electrolyte', 'two equal metals', 'only water', 'a magnet', 'A chemical reaction pushes the current.'],
    [3, 'In a lemon cell the juice is the', 'electrolyte', 'electrode', 'lamp', 'magnet', 'The liquid that lets the current flow inside.'],
    [3, 'Three cells one behind the other give', 'more push than one cell', 'less push', 'no current', 'only heat', 'Their voltages add up.'],
    [4, 'A dry cell is called dry because', 'its electrolyte is a moist paste, not a liquid', 'it has no chemicals', 'it must be kept in the Sun', 'it is empty', 'So it does not spill.'],
    [4, 'Which can be used again and again?', 'A lithium-ion battery in a phone', 'A normal dry cell', 'A burnt match', 'A lemon cell for ever', 'Charging reverses the change inside.'],
    [4, 'Where do old batteries belong?', 'In a special collection box', 'In the fire', 'In the river', 'In the garden', 'They contain harmful, but also valuable materials.'],
  ]),
  sheet: [
    'A current in a wire makes a magnetic field around it: magnetic effect of electric current (Oersted).',
    'A coil with a current is an electromagnet. More turns, more current and an iron core make it stronger. Switch off, and it is no magnet.',
    'A current heats a wire: heating effect. Nichrome gets much hotter than copper. Uses: iron, heater, toaster.',
    'A Voltaic cell: two different metals (electrodes) in an electrolyte. A chemical reaction makes the current.',
    'A dry cell has a moist paste inside and can be used only once.',
    'Rechargeable batteries (phone, inverter, electric car) can be used many times. Give old ones to e-waste collection.',
  ],
}
