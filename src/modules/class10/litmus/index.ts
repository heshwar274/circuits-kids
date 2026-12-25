import { chapter } from '../../game/build'

// 🍋 Class 10, Chapter 2: Acids, Bases and Salts.
export const LITMUS_10 = chapter(10, 2, '🍋', 'Acids, Bases and Salts', ['🧪', 'The hole in the floor'], () => import('./game'), [
  [0, 'Acid turns litmus', 'red', 'blue', 'green', 'black', 'Acid: blue to red. Base: red to blue.'],
  [0, 'Which is an indicator from the kitchen?', 'Turmeric', 'Salt', 'Sugar', 'Oil', 'It turns red-brown with a base like soap.'],
  [0, 'Phenolphthalein in a base is', 'pink', 'colourless', 'yellow', 'black', 'In acid it stays colourless.'],
  [1, 'Acid + metal gives', 'salt + hydrogen', 'salt + water', 'only water', 'base + oxygen', 'The gas burns with a pop.'],
  [1, 'Acid + sodium carbonate gives salt, water and', 'carbon dioxide', 'hydrogen', 'oxygen', 'chlorine', 'It turns lime water milky.'],
  [1, 'Acid + base gives', 'salt + water', 'salt + hydrogen', 'carbon dioxide', 'only salt', 'This is neutralisation.'],
  [2, 'Acids in water give', 'H⁺ ions', 'OH⁻ ions', 'only molecules', 'electrons', 'Bases give OH⁻ ions.'],
  [2, 'How do you dilute a strong acid?', 'Acid slowly into water', 'Water quickly into acid', 'With ice only', 'By shaking', 'Otherwise it boils and splashes.'],
  [2, 'Dry HCl gas does not change dry litmus because', 'without water there are no H⁺ ions', 'it is no acid', 'litmus is old', 'it is too cold', 'Water is needed.'],
  [3, 'A solution with pH 7 is', 'neutral', 'a strong acid', 'a strong base', 'a weak acid', 'Pure water.'],
  [3, 'pH 2 compared with pH 6 is', 'more acidic', 'less acidic', 'equal', 'a base', 'The smaller the pH, the more acidic.'],
  [3, 'Teeth begin to decay when the pH in the mouth is below', '5.5', '7', '9', '1', 'Then the enamel is attacked.'],
  [4, 'Baking soda is', 'NaHCO₃', 'Na₂CO₃', 'NaCl', 'NaOH', 'Sodium hydrogencarbonate.'],
  [4, 'Plaster of Paris is made from', 'gypsum', 'chalk', 'salt', 'sand', 'By heating it to 373 K.'],
  [4, 'Blue copper sulphate crystals turn white when heated because', 'they lose water', 'they burn', 'they melt', 'they rust', 'Water of crystallisation.'],
], [
  'Acid: blue litmus → red. Base: red litmus → blue. Phenolphthalein: pink in a base.',
  'Acid + metal → salt + hydrogen (pop!).',
  'Acid + carbonate → salt + water + CO₂ (lime water turns milky).',
  'Acid + base → salt + water: neutralisation.',
  'In water: acids give H⁺ (H₃O⁺), bases give OH⁻. Always acid INTO water.',
  'pH 0 to 14: below 7 acid, 7 neutral, above 7 base.',
  'Tooth decay below pH 5.5. Antacid against too much stomach acid.',
  'NaCl → NaOH, Cl₂, H₂ (chlor-alkali). Bleaching powder, baking soda, washing soda (Na₂CO₃·10H₂O), Plaster of Paris (CaSO₄·½H₂O).',
])
