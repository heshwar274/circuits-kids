import { chapter } from '../../game/build'

// 🌿 Class 10, Chapter 8: Heredity.
export const GENE_10 = chapter(10, 8, '🧬', 'Heredity', ['🌱', 'The man who counted peas'], () => import('./game'), [
  [0, 'Heredity means', 'traits are passed from parents to children', 'children are exact copies', 'traits come from food', 'traits never change', 'But with small variations.'],
  [0, 'Which kind of reproduction gives more variation?', 'Sexual', 'Asexual', 'Budding', 'Fission', 'Two plans are mixed.'],
  [0, 'Which trait can you inherit?', 'Free or attached earlobes', 'A tattoo', 'Knowing English', 'A broken arm', 'What you learn or get later is not in the germ cells.'],
  [1, 'Mendel crossed tall (TT) with short (tt) peas. The children were', 'all tall', 'all short', 'medium', 'half and half', 'Tall is dominant.'],
  [1, 'A trait that hides behind another is called', 'recessive', 'dominant', 'acquired', 'variation', 'It can come back in the grandchildren.'],
  [1, 'A plant Tt is', 'tall', 'short', 'medium', 'dead', 'One T is enough.'],
  [2, 'Tt × Tt gives tall and short in the ratio', '3 : 1', '1 : 1', '1 : 3', '9 : 1', 'TT, Tt, tT, tt.'],
  [2, 'Out of Tt × Tt: how many of 100 plants are short, roughly?', '25', '50', '75', '0', 'One quarter: tt.'],
  [2, 'Two tall peas have some short children. The parents are', 'Tt and Tt', 'TT and TT', 'TT and Tt', 'tt and tt', 'Both hide a t.'],
  [3, 'Round yellow × wrinkled green, second generation:', '9 : 3 : 3 : 1', '3 : 1', '1 : 1', '1 : 2 : 1', 'Two traits are inherited separately.'],
  [3, 'A new combination in the grandchildren shows that', 'traits are inherited independently', 'traits stick together', 'peas make mistakes', 'colour is not inherited', 'For example round and green.'],
  [3, 'A gene is', 'a piece of DNA that tells how to make a protein', 'a cell', 'a hormone', 'a seed', 'The protein makes the trait.'],
  [4, 'Girls have the chromosomes', 'XX', 'XY', 'YY', 'X only', 'Boys have XY.'],
  [4, 'Who decides by chance if it is a boy or a girl?', 'The sperm cell of the father', 'The egg cell', 'The food', 'The mother’s wish', 'It carries X or Y.'],
  [4, 'The chance for a girl is about', '1 out of 2', '1 out of 4', '3 out of 4', '0', 'Half of the sperm cells carry X.'],
], [
  'Heredity: traits pass from parents to children. Sexual reproduction mixes: more variation.',
  'Each trait has two copies of a gene, one from each parent.',
  'Dominant (T) shows itself with one copy. Recessive (t) only with two.',
  'TT × tt → all Tt (tall). Tt × Tt → 3 tall : 1 short (genes 1 TT : 2 Tt : 1 tt).',
  'Two traits: 9 : 3 : 3 : 1. They are inherited independently.',
  'Gene = piece of DNA → protein → trait.',
  'Mother XX gives X. Father XY gives X (girl) or Y (boy). In some reptiles the temperature decides.',
])
