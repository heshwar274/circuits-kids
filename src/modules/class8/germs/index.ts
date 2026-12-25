import { lazy } from 'react'
import type { Module } from '../../types'
import { quiz } from '../../game/tools'

// 🦠 Class 8, Chapter 2: The Invisible Living World: Beyond Our Naked Eye.
export const GERMS_8: Module = {
  id: 'c8-ch2', grade: 8, no: 2, emoji: '🦠', title: 'The Invisible Living World: Beyond Our Naked Eye',
  mission: { emoji: '🦠', title: 'The secret of the drop', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: quiz([
    [0, 'Which tool shows us the cells of an onion peel?', 'A microscope', 'Spectacles', 'A mirror', 'A telescope', 'Cells are too small for the naked eye.'],
    [0, 'The basic unit of life is the', 'cell', 'atom', 'organ', 'tissue', 'All living things are made of cells.'],
    [1, 'Which part surrounds every cell and lets things in and out?', 'Cell membrane', 'Cell wall', 'Nucleus', 'Chloroplast', 'It is the thin outer skin of the cell.'],
    [1, 'Which part does a plant cell have, but an animal cell does not?', 'Cell wall', 'Nucleus', 'Cytoplasm', 'Cell membrane', 'The wall makes plant cells firm.'],
    [1, 'The nucleus', 'controls what the cell does', 'makes food from sunlight', 'is outside the cell', 'is found in bacteria', 'It directs the activities of the cell.'],
    [1, 'Bacteria do not have', 'a well-defined nucleus', 'a cell membrane', 'cytoplasm', 'a cell wall', 'Their genetic material lies free in the cell.'],
    [2, 'Why is a nerve cell long with branches?', 'To carry messages over a distance', 'To store fat', 'To make food', 'To be heavy', 'The shape fits the job.'],
    [2, 'Which order is right?', 'cell → tissue → organ → organ system', 'tissue → cell → organ → organ system', 'organ → cell → tissue → organ system', 'cell → organ → tissue → organ system', 'Many cells make a tissue, many tissues an organ.'],
    [3, 'Yeast and bread mould are', 'fungi', 'bacteria', 'protozoa', 'viruses', 'Both belong to the fungi.'],
    [3, 'A virus can reproduce only', 'inside a living host', 'in clean water', 'in dry air', 'on a stone', 'That makes it different from other microorganisms.'],
    [3, 'Amoeba is a', 'protozoan', 'fungus', 'virus', 'plant', 'It has only one cell.'],
    [4, 'Which microorganism turns milk into curd?', 'Lactobacillus', 'Amoeba', 'Yeast', 'A virus', 'It is a bacterium.'],
    [4, 'Why does bread dough rise?', 'Yeast makes carbon dioxide gas', 'The flour grows', 'Water leaves', 'The oven pulls it', 'The gas bubbles make the dough light.'],
    [4, 'Rhizobium in the roots of peas and beans', 'traps nitrogen from the air', 'eats the plant', 'makes the plant ill', 'stops the rain', 'The soil becomes more fertile.'],
    [4, 'Kitchen waste becomes manure because', 'microorganisms break it down', 'the Sun burns it', 'it dissolves in air', 'worms paint it', 'They turn waste into simple substances.'],
  ]),
  sheet: [
    'Lenses and microscopes show things that the naked eye cannot see.',
    'The cell is the basic unit of life. It has a membrane, cytoplasm and (in plants and animals) a nucleus.',
    'Plant cells also have a cell wall, chloroplasts in the green parts, and a large vacuole.',
    'The shape of a cell fits its job. Cells → tissues → organs → organ systems → organism.',
    'Microorganisms: bacteria, fungi, protozoa and some algae. Viruses are different: they reproduce only inside a host.',
    'Helpers: Lactobacillus (curd), yeast (bread, idli), Rhizobium (nitrogen), decomposers (manure). Some others cause disease.',
  ],
}
