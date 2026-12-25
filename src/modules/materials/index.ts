import { lazy } from 'react'
import type { Module } from '../types'

// 🧱 Class 6, Chapter 6: Materials Around Us. The chapter is a game; its code loads only when played.

export const MATERIALS_6: Module = {
  id: 'c6-ch6',
  grade: 6,
  no: 6,
  emoji: '🧱',
  title: 'Materials Around Us',
  mission: { emoji: '🏫', title: 'Build the monsoon school', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: [
    { topic: 0, question: 'Which material has lustre (shine)?', options: ['Copper', 'Wood', 'Coal', 'Brick'], answer: 0, why: 'Metals like copper shine.' },
    { topic: 0, question: 'An old iron key looks dull because of', options: ['rust on top', 'it is not a metal', 'it is soft', 'it is transparent'], answer: 0, why: 'Rub off the rust and it shines.' },
    { topic: 0, question: 'Most non-metals are', options: ['dull', 'very shiny', 'transparent', 'soluble'], answer: 0, why: 'Wood, coal and brick are dull.' },
    { topic: 1, question: 'Which is the hardest?', options: ['Stone', 'Sponge', 'Chalk', 'Cotton'], answer: 0, why: 'A nail cannot scratch stone.' },
    { topic: 1, question: 'A material that is easy to scratch or press is', options: ['soft', 'hard', 'shiny', 'opaque'], answer: 0, why: 'Like a sponge or chalk.' },
    { topic: 1, question: 'A floor should be made of a', options: ['hard material', 'soft material', 'soluble material', 'transparent material'], answer: 0, why: 'It must not get dents and scratches.' },
    { topic: 2, question: 'Which is soluble in water?', options: ['Sugar', 'Sand', 'Chalk powder', 'Sawdust'], answer: 0, why: 'Sugar disappears when stirred.' },
    { topic: 2, question: 'Oil in water', options: ['floats in a layer', 'dissolves', 'turns into sugar', 'disappears'], answer: 0, why: 'Oil is insoluble in water.' },
    { topic: 2, question: 'After sugar dissolves in water, the sugar is', options: ['still there, spread out', 'gone forever', 'turned into sand', 'on the floor'], answer: 0, why: 'You can still taste it.' },
    { topic: 3, question: 'You can see clearly through', options: ['a transparent material', 'an opaque material', 'a translucent material', 'wood'], answer: 0, why: 'Like glass.' },
    { topic: 3, question: 'Butter paper is', options: ['translucent', 'transparent', 'opaque', 'a metal'], answer: 0, why: 'Some light passes, but you cannot see clearly.' },
    { topic: 3, question: 'Which is opaque?', options: ['Cardboard', 'Glass', 'Clear plastic', 'Water'], answer: 0, why: 'No light passes through it.' },
    { topic: 4, question: 'Matter is anything that', options: ['has mass and takes up space', 'can be seen', 'is heavy', 'is a solid'], answer: 0, why: 'Air is matter too, though we cannot see it.' },
    { topic: 4, question: 'Which is NOT matter?', options: ['Light', 'Air', 'Water', 'Stone'], answer: 0, why: 'Light has no mass.' },
    { topic: 4, question: 'A balloon full of air is heavier than an empty one, so air has', options: ['mass', 'colour', 'shine', 'no space'], answer: 0, why: 'Air has mass.' },
  ],
  sheet: [
    'Objects are made of materials. We choose a material by its properties.',
    'Lustre: metals shine when fresh or rubbed; rust hides it. Most non-metals are dull.',
    'Hardness: hard materials (stone, iron) are difficult to scratch or press; soft ones (sponge, chalk) are easy.',
    'Soluble materials (salt, sugar) dissolve in water; insoluble ones (sand, chalk, oil) sink or float.',
    'Transparent: see clearly through (glass). Translucent: some light, no clear view (butter paper). Opaque: no light (wood).',
    'Matter is anything that has mass and takes up space. Air is matter; light and sound are not.',
  ],
}
