import { spot } from '../../game/tools'

// 🔬 The slides of the microscope. Sizes: 1 unit = 1 dot on the screen at 400×. Tiny things (blood, bacteria) are drawn bigger than real.

export type SlideId = 'onion' | 'cheek' | 'leaf' | 'pond' | 'curd' | 'mould' | 'blood' | 'plastic' | 'peel' | 'well' | 'shop'
export type Slide = {
  id: SlideId
  emoji: string
  name: string
  need: number // the weakest lens that shows it: 0, 1 or 2
  thick: number // moves the sharp point of the focus a little
  find: string // what to look for
  saw: string // after a good photo
  must?: { w: number; h: number; at: [number, number][] } // the special thing that must be in the photo: its places in the tile that repeats
}
export const LENSES = [
  { x: 4, ring: '#dc2626', scale: 0.1, sharp: 62, exact: 6, blur: 0.4 },
  { x: 10, ring: '#eab308', scale: 0.25, sharp: 55, exact: 4, blur: 0.6 },
  { x: 40, ring: '#2563eb', scale: 1, sharp: 48, exact: 2.5, blur: 1 },
]
export const SAMPLE = 900 // the sample is a round patch on the glass

export const SLIDES: Slide[] = [
  { id: 'onion', emoji: '🧅', name: 'Onion peel', need: 1, thick: 0, find: 'Long rooms, side by side like bricks', saw: 'Cells like bricks! Each has a strong wall and a dark dot: the nucleus.' },
  { id: 'cheek', emoji: '👄', name: 'Inside of my cheek', need: 2, thick: -5, find: 'Thin, flat cells with one dot', saw: 'These are cells of a human! Soft edges, no wall, one nucleus in each.' },
  { id: 'leaf', emoji: '🍃', name: 'Skin of a leaf', need: 2, thick: 5, find: 'Tiny green mouths', saw: 'The little mouths are stomata. Through them the leaf takes in air and gives off water vapour.', must: { w: 360, h: 300, at: [[80, 75], [265, 145], [130, 240]] } },
  { id: 'pond', emoji: '💧', name: 'Pond water', need: 1, thick: 8, find: 'Something that swims', saw: 'A whole world in one drop! Most swimmers are only ONE cell. The green thread is a chain of many cells.' },
  { id: 'curd', emoji: '🥛', name: 'Curd', need: 2, thick: -8, find: 'Tiny rods and chains', saw: 'Lactobacillus and other good bacteria. They turned the milk into curd. (Drawn bigger than real.)' },
  { id: 'mould', emoji: '🍞', name: 'Bread mould', need: 1, thick: 10, find: 'Threads with dark balls', saw: 'Mould is a fungus. The balls are full of spores that fly to the next bread.' },
  { id: 'blood', emoji: '🔴', name: 'Blood', need: 2, thick: -3, find: 'Red cells, and one that is different', saw: 'Red cells carry oxygen. The purple one is a white cell: it fights germs. (Drawn bigger than real.)', must: { w: 288, h: 288, at: [[150, 140]] } },
]

// the samples of the detective game: the names must not tell what is on them
export const CASE_SLIDES: Slide[] = [
  { id: 'plastic', emoji: '🅰️', name: 'Scrap A', need: 1, thick: 0, find: 'Little rooms, side by side', saw: 'Only scratches. No rooms at all!' },
  { id: 'peel', emoji: '🅱️', name: 'Scrap B', need: 1, thick: 3, find: 'Little rooms, side by side', saw: 'Little rooms, side by side! These are cells.' },
  { id: 'well', emoji: '💧', name: 'Water from the well', need: 2, thick: 6, find: 'The wanted shape, a little comma', saw: 'Little curved rods, like commas. That is the wanted shape! (Drawn bigger than real.)' },
  { id: 'shop', emoji: '🥣', name: 'Curd from Bina’s shop', need: 2, thick: -8, find: 'The wanted shape, a little comma', saw: 'Straight rods and chains. Bacteria too, but not the wanted shape! (Drawn bigger than real.)' },
  { id: 'mould', emoji: '🍞', name: 'Old bread from the bakery', need: 1, thick: 10, find: 'The wanted shape, a little comma', saw: 'Long threads with dark balls: a mould. Not the wanted shape!' },
]

// the swimmers in the pond water: where is number i at the time t?
export const SWIMMERS = 16
export const swimmer = (i: number, t: number) => {
  const a = spot(i) * 6.28
  const r = 780 * Math.sqrt(spot(i, 2))
  const v = 0.12 + spot(i, 3) * 0.18
  return { x: Math.cos(a) * r + Math.cos(t * v + i) * 110, y: Math.sin(a) * r + Math.sin(t * v * 1.3 + i) * 80, turn: Math.sin(t * v + i * 2) * 60 + a * 57, kind: i % 4 }
}
