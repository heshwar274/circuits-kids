import type { Game } from '../../GameMission'
import { Cup, Inside, Panic, Parade, Prisoner } from './CaseLevels'
import { StopIt } from './CaseScenes'

// 🕵️ The detective game: its levels and words.
export const CASE: Game = {
  emoji: '🕵️',
  title: 'The case of the sick village',
  intro: 'Chandpur is ill, and nobody knows why. You are the detective! Find the germ, find where it hides, and stop it.',
  levels: [
    { emoji: '🚨', title: 'Panic in Chandpur', idea: 'microscope and cells', story: 'This morning 5 people were ill. Now there are more.', Play: Panic,
      sum: { concept: 'The cell', short: 'All living things are made of cells, the basic unit of life.', did: 'You looked at two scraps from a cup and found out which one was once alive.', learnt: ['Cells are too small for the naked eye.', 'A microscope makes them big and sharp.', 'You are made of cells too.'], real: 'Doctors look at blood cells in a microscope to find an illness.' } },
    { emoji: '🥤', title: 'Three cells in a cup', idea: 'parts of a cell', story: 'Three cells swim in the cup. One of them does not belong there.', Play: Cup,
      sum: { concept: 'Parts of a cell', short: 'Membrane, cytoplasm, nucleus. Plants also have a wall, chloroplasts and a large vacuole.', did: 'You scanned three cells by their parts and found a stranger: a bacterium.', learnt: ['The membrane controls what goes in and out.', 'The nucleus controls the cell.', 'Bacteria have no well-defined nucleus.'], real: 'Vegetables go limp when their cells lose water.' } },
    { emoji: '🤢', title: 'Inside the patient', idea: 'shape and job, cell to body', story: 'Where in the body does the germ hide?', Play: Inside,
      sum: { concept: 'Shape fits the job', short: 'Cells have shapes that suit their work. Cells make tissues, organs and systems.', did: 'You dived into Sunil’s body and sent the right cells to help.', learnt: ['Nerve cells are long: they carry messages.', 'Cell → tissue → organ → organ system → organism.'], real: 'A message from your toe reaches your brain along nerve cells.' } },
    { emoji: '🔬', title: 'The line-up', idea: 'kinds of microorganisms', story: 'The germ came with food or drink. Three samples are on your table.', Play: Parade,
      sum: { concept: 'Microorganisms', short: 'Bacteria, fungi, protozoa and tiny algae. Viruses multiply only inside a host.', did: 'You found the germ in the well and asked questions until one suspect was left.', learnt: ['Moulds are fungi, Amoeba is a protozoan.', 'Viruses are different from the others.'], real: 'Doctors test which kind of germ it is, because each kind needs a different treatment.' } },
    { emoji: '⛓️', title: 'The wrong prisoner', idea: 'useful microorganisms', story: 'Bina sells curd. Now she sits in a cell. Is she guilty?', Play: Prisoner,
      sum: { concept: 'Helpful microorganisms', short: 'Lactobacillus makes curd, yeast makes bread rise, Rhizobium feeds plants.', did: 'You asked 8 people, freed Bina, and brought the helpful germs back.', learnt: ['Warmth and food make them grow.', 'Heat kills many, cold slows them.', 'They also turn waste into manure.'], real: 'A fridge keeps food fresh because the cold slows germs.' } },
  ],
  finale: { emoji: '🏁', title: 'Stop the germ!', note: 'save the village', Play: StopIt,
    sum: { concept: 'The invisible living world', short: 'Tiny living things are everywhere. Many help us, some harm us.', did: 'You stopped the germ at its source, and the village is healthy again.', learnt: ['All living things are made of cells', 'Boiled water has no living cholera germs', 'Evidence comes before blame'], real: 'In London in 1854, Doctor John Snow asked where the ill people got their water, and found the bad pump.' } },
  life: {
    places: [['💧', 'Drink clean water. If you are not sure, boil it first.'], ['🧼', 'Wash your hands with soap after the toilet and before you eat.'], ['🚽', 'A toilet pit must be far away from a well.'], ['🥣', 'Help to make curd tonight. What temperature does the milk need?'], ['🧂', 'Someone has loose motions? Give ORS, and go to a doctor.']],
    spot: ['Curd', 'Bread with holes', 'A water filter', 'Soap near the tap', 'A bean plant', 'Food kept cold'],
  },
}
