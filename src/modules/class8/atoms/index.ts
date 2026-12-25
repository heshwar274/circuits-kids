import { lazy } from 'react'
import type { Module } from '../../types'
import { quiz } from '../../game/tools'

// ⚛️ Class 8, Chapter 8: Nature of Matter: Elements, Compounds, and Mixtures.
export const ATOMS_8: Module = {
  id: 'c8-ch8', grade: 8, no: 8, emoji: '⚗️', title: 'Nature of Matter: Elements, Compounds, and Mixtures',
  mission: { emoji: '🐋', title: 'Air for the submarine', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: quiz([
    [0, 'In a mixture the substances', 'keep their own properties', 'always react with each other', 'become one element', 'lose their mass', 'They are only mixed, not joined.'],
    [0, 'Which is a uniform mixture?', 'Salt water', 'Sprout salad', 'Sand and stones', 'Muesli', 'It looks the same everywhere.'],
    [0, 'Brass is', 'a mixture of copper and zinc', 'an element', 'a compound', 'pure copper', 'Such a mixture of metals is an alloy.'],
    [1, 'The largest part of air is', 'nitrogen', 'oxygen', 'carbon dioxide', 'water vapour', 'About 78 percent.'],
    [1, 'Air is', 'a mixture', 'an element', 'a compound', 'empty', 'Its gases are not chemically joined.'],
    [1, 'Lime water turns milky when we blow into it because of', 'carbon dioxide', 'nitrogen', 'oxygen', 'dust', 'It is part of the air we breathe out.'],
    [2, 'An element', 'cannot be broken down into simpler substances', 'is a mixture of two metals', 'has two kinds of atoms', 'is always a gas', 'Elements are the building blocks of matter.'],
    [2, 'A water molecule is made of', 'two hydrogen atoms and one oxygen atom', 'two oxygen atoms and one hydrogen atom', 'only hydrogen', 'salt and air', 'H₂O.'],
    [2, 'Passing electricity through water gives', 'hydrogen and oxygen', 'nitrogen and iron', 'salt', 'nothing', 'Water is a compound that can be split.'],
    [3, 'Iron filings and sulphur are only mixed. A magnet', 'pulls out the iron', 'does nothing', 'pulls out the sulphur', 'melts both', 'In a mixture iron keeps its properties.'],
    [3, 'Iron and sulphur are heated and form iron sulphide. It is', 'a compound', 'a mixture', 'an element', 'an alloy', 'A new substance with new properties.'],
    [3, 'In a compound the elements are joined', 'in a fixed ratio', 'in any amount', 'by glue', 'only for a day', 'Water always has the same ratio.'],
    [4, 'Which is a metal?', 'Copper', 'Sulphur', 'Oxygen', 'Carbon', 'It shines and conducts electricity.'],
    [4, 'Minerals are', 'natural solid substances in the Earth', 'only plants', 'made in factories', 'gases', 'Most are compounds, a few are elements.'],
    [4, 'Table salt is', 'a compound of sodium and chlorine', 'an element', 'a mixture of sand and water', 'a metal', 'Two dangerous elements, one harmless compound.'],
  ]),
  sheet: [
    'Mixture: substances mixed without a reaction. Each keeps its properties. Uniform (salt water, air, brass) or non-uniform (salad).',
    'Air is a mixture: about 78% nitrogen, 21% oxygen, plus argon, carbon dioxide and others.',
    'Pure substances are elements or compounds.',
    'Element: cannot be broken down into simpler substances. Metals (iron, copper) and non-metals (oxygen, sulphur).',
    'Compound: two or more elements joined chemically in a fixed ratio, with new properties: water, salt, iron sulphide.',
    'Minerals are natural solids in the Earth: most are compounds, a few (gold, sulphur) are elements.',
  ],
}
