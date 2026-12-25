import { lazy } from 'react'
import type { Module } from '../../types'
import { quiz } from '../../game/tools'

// 🛡️ Class 8, Chapter 3: Health: The Ultimate Treasure.
export const HEALTH_8: Module = {
  id: 'c8-ch3', grade: 8, no: 3, emoji: '❤️', title: 'Health: The Ultimate Treasure',
  mission: { emoji: '🛡️', title: 'The city that fell ill', levels: 5, load: () => import('./game'), Play: lazy(() => import('./game')) },
  topics: [],
  test: quiz([
    [0, 'Health means', 'physical, mental and social well-being', 'only not being ill', 'being strong', 'being thin', 'It is more than the absence of disease.'],
    [0, 'Which habit helps your health?', 'Regular sleep and play outside', 'Screens until midnight', 'Skipping breakfast', 'Never meeting friends', 'Body and mind both need rest and movement.'],
    [1, 'Fever measured with a thermometer is a', 'sign', 'symptom', 'cause', 'vaccine', 'Signs can be seen or measured.'],
    [1, 'Pain that only you can feel is a', 'symptom', 'sign', 'germ', 'cure', 'Symptoms are what we feel.'],
    [1, 'Which disease cannot spread from person to person?', 'Diabetes', 'Flu', 'Chickenpox', 'Tuberculosis', 'It is non-communicable.'],
    [1, 'Asthma and diabetes are', 'non-communicable diseases', 'caused by mosquitoes', 'always spread by water', 'vaccines', 'No germ carries them to others.'],
    [2, 'Malaria spreads through', 'mosquito bites', 'handshakes', 'cold air', 'books', 'So we use nets and remove standing water.'],
    [2, 'Typhoid spreads mostly through', 'dirty water and food', 'mosquitoes', 'loud noise', 'sunlight', 'Drink boiled or clean water.'],
    [2, 'Covering your mouth when you cough stops', 'droplets with germs', 'mosquitoes', 'diabetes', 'worms', 'Flu and TB travel in droplets.'],
    [3, 'A vaccine', 'trains the immune system before the germ comes', 'kills germs in the water', 'is a kind of food', 'cures every disease', 'The body remembers and reacts quickly.'],
    [3, 'What may a vaccine contain?', 'Dead, weakened or harmless parts of a germ', 'Strong living germs', 'Only sugar', 'Antibiotics', 'They teach, but do not make you ill.'],
    [3, 'When most people are vaccinated,', 'a disease cannot spread easily', 'everybody falls ill', 'germs grow faster', 'nobody needs water', 'The germ finds hardly anyone to infect.'],
    [4, 'Antibiotics work against', 'bacteria', 'viruses', 'mosquitoes', 'diabetes', 'They do not help against flu or a cold.'],
    [4, 'Taking antibiotics wrongly can lead to', 'bacteria that resist the medicine', 'stronger bones', 'better sleep', 'no change at all', 'This is called antibiotic resistance.'],
    [4, 'Who decides if you need an antibiotic?', 'A doctor', 'A friend', 'An advertisement', 'You alone', 'Then take it exactly as told.'],
  ]),
  sheet: [
    'Health: complete physical, mental and social well-being, not just the absence of disease.',
    'Healthy habits: balanced food, movement, sleep, little screen time, clean surroundings, friends.',
    'Symptoms are felt (pain). Signs are seen or measured (fever, rash).',
    'Communicable diseases are caused by pathogens and spread by air, touch, water, food or insects. Non-communicable ones (diabetes, asthma) do not spread.',
    'Vaccines train the immune system before the germ comes. Prevention is better than cure.',
    'Antibiotics work only against bacteria. Wrong use makes bacteria resistant.',
  ],
}
