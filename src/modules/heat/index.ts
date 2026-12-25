import { lazy } from 'react'
import type { Module } from '../types'

// 🌡️ Class 6, Chapter 7: Temperature and its Measurement. The chapter is a game; its code loads only when played.

export const HEAT_6: Module = {
  id: 'c6-ch7',
  grade: 6,
  no: 7,
  emoji: '🌡️',
  title: 'Temperature and its Measurement',
  mission: { emoji: '🩺', title: 'Night doctor', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: [
    { topic: 0, question: 'Why can we not trust touch to tell how hot something is?', options: ['Our skin feels heat flowing, and can be fooled', 'Hands are always cold', 'Touch is always right', 'Only feet can feel heat'], answer: 0, why: 'A hot hand feels lukewarm water as cold.' },
    { topic: 0, question: 'Heat flows from', options: ['a hotter thing to a colder thing', 'a colder thing to a hotter thing', 'nowhere', 'only the Sun'], answer: 0, why: 'Always from hotter to colder.' },
    { topic: 0, question: 'Temperature is measured in', options: ['degrees Celsius (°C)', 'metres', 'kilograms', 'litres'], answer: 0, why: 'The symbol is °C.' },
    { topic: 1, question: 'In a clinical thermometer, one small mark is', options: ['0.1 °C', '1 °C', '10 °C', '0.5 °C'], answer: 0, why: 'There are 10 small marks between two numbers.' },
    { topic: 1, question: 'Normal body temperature is about', options: ['37 °C', '30 °C', '42 °C', '100 °C'], answer: 0, why: 'About 37 °C.' },
    { topic: 1, question: 'The liquid rises in a thermometer because it', options: ['expands when warmed', 'is pushed by air', 'is magnetic', 'gets lighter'], answer: 0, why: 'It takes more space when warm.' },
    { topic: 2, question: 'Before using a clinical thermometer, you should', options: ['shake it below 35 °C', 'heat it', 'put it in ice', 'break it'], answer: 0, why: 'This removes the old reading.' },
    { topic: 2, question: 'Keep it under the tongue for about', options: ['one minute', 'one second', 'one hour', 'one day'], answer: 0, why: 'Heat needs time to flow into the bulb.' },
    { topic: 2, question: 'While reading, hold the thermometer by', options: ['the far end', 'the bulb', 'the middle with your fist', 'your teeth'], answer: 0, why: 'Your hand would warm the bulb.' },
    { topic: 3, question: 'A clinical thermometer reads from', options: ['35 to 42 °C', '−10 to 110 °C', '0 to 1000 °C', '50 to 100 °C'], answer: 0, why: 'Only body temperatures.' },
    { topic: 3, question: 'To measure boiling water, use a', options: ['laboratory thermometer', 'clinical thermometer', 'hand', 'ruler'], answer: 0, why: 'A clinical one would break.' },
    { topic: 3, question: 'The kink in a clinical thermometer', options: ['keeps the reading after you take it out', 'makes it pretty', 'cools it', 'measures length'], answer: 0, why: 'So you can read it calmly.' },
    { topic: 4, question: 'Water boils at', options: ['100 °C', '37 °C', '0 °C', '42 °C'], answer: 0, why: 'And ice melts at 0 °C.' },
    { topic: 4, question: '37 °C is the same as', options: ['98.6 °F', '37 °F', '100 °F', '0 °F'], answer: 0, why: 'A healthy body temperature.' },
    { topic: 4, question: 'A fever chart shows readings going 38, 38.6, 39.2, 39.8 °C. The fever is', options: ['rising', 'falling', 'normal', 'gone'], answer: 0, why: 'Each reading is higher.' },
  ],
  sheet: [
    'Touch only tells hotter or colder than our skin, and it can be fooled. Heat flows from hotter to colder.',
    'Temperature tells how hot something is. It is measured in degrees Celsius (°C) with a thermometer.',
    'The liquid in a thermometer expands when warmed and rises in the thin tube.',
    'Clinical thermometer: 35 to 42 °C, each small mark 0.1 °C, a kink keeps the reading. Normal body temperature is about 37 °C (98.6 °F).',
    'Use it right: wash, shake below 35 °C, under the tongue for 1 minute, hold the far end, read at eye level.',
    'Laboratory thermometer: about −10 to 110 °C, for water and other things. Water freezes at 0 °C and boils at 100 °C.',
  ],
}
