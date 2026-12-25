import { range } from '../../game/tools'
import type { LevelProps } from '../../types'
import Pick from '../../game/Pick'
import { Calls, CaseLevel } from './CaseTools'
import type { Helper } from './CaseTools'
import { Dive, Interviews, LineUp, Outbreak, Scanner } from './CaseScenes'
import { CellClip, CurdClip, CurdPot, ShapeClip, WhoClip, ZoomClip } from './levels'
import Microscope from './Microscope'
import { CASE_SLIDES } from './slideList'

// 🕵️ Class 8, Chapter 2 as a detective case. A village falls ill. The student acts first and gets the explanation after it.
// The germ is the cholera bacterium. It came from a leaking toilet pit into the well. The constable arrests the wrong person.

export const Panic = ({ onDone }: LevelProps) => (
  <CaseLevel no={0} onDone={onDone} steps={[
    { todo: 'People are falling ill! Close ONE place. Quick!', hint: 'Tap any place on the map.', result: { rule: 'A guess is not PROOF', saw: 'You closed one place, and people still fell ill.', means: 'A detective needs evidence. Every ill person drank from a cup like this one. Two scraps stick to it.' }, view: (win) => <Outbreak onWin={win} /> },
    { todo: 'Look at both scraps from the cup. Take a sharp photo of each.', hint: 'Turn the yellow lens to the bottom. Then turn the focus knob slowly.', patience: 70, result: { rule: 'One has little rooms, one has none', saw: 'Scrap A is smooth with scratches. Scrap B is full of little rooms.', means: 'Your eye alone could never see this.' }, view: (win) => <Microscope slides={CASE_SLIDES.slice(0, 2)} title="Evidence" near goal={2} onWin={win} /> },
    { todo: 'Which scrap was once ALIVE?', hint: 'Living things are built from little rooms.', result: { rule: 'Living things are made of CELLS', saw: 'Scrap B is a piece of onion. Scrap A is plastic.', means: 'But look beside the onion: something very tiny is moving there …' }, view: (win) => <Pick q="Tap the scrap that was once alive." options={['🅰️ Scrap A: smooth, with scratches', '🅱️ Scrap B: full of little rooms']} answer={1} hint="Living things are built from little rooms: cells." onRight={win} /> },
    { todo: 'Watch: a journey into the onion scrap.', hint: 'Watch and listen.', result: { rule: 'Cell = the brick of life', saw: 'The nearer you came, the more rooms you saw.', means: 'You have the first clue: something alive was in the cup.' }, view: (win) => <ZoomClip onEnd={win} /> },
  ]} />
)

export const Cup = ({ onDone }: LevelProps) => (
  <CaseLevel no={1} onDone={onDone} steps={[
    { todo: 'Three cells were in the cup. Set the switches, then scan!', hint: 'Look at the picture: is there a thick wall, one big dark ball, green grains?', patience: 60, result: { rule: 'No nucleus = a BACTERIUM', saw: 'A leaf cell, a cell from a mouth, and a stranger without a nucleus.', means: 'The parts of a cell tell you who it belongs to. The stranger is a bacterium!' }, view: (win) => <Scanner onWin={win} /> },
    { todo: 'Watch: what do the parts do?', hint: 'Watch and listen.', result: { rule: 'Membrane + cytoplasm + nucleus', saw: 'Animal and plant cells have these three. Plant cells also have a wall, chloroplasts and a big vacuole.', means: 'Bacteria have a wall too, but no well-defined nucleus.' }, view: (win) => <CellClip onEnd={win} /> },
  ]} />
)

const CELLS: Helper[] = [
  { id: 'nerve', name: 'Long, with branches', oops: 'This cell can only carry messages. It gets into a knot.', draw: (t) => <g stroke="#7c3aed" strokeWidth="4" fill="none"><path d="M-28 0H36M-28 0L-44 -18M-28 0H-48M-28 0L-42 18M36 0L48 -14M36 0L48 14" /><circle cx={-28} r={9} fill="#c4b5fd" /><circle cx={-28 + ((t * 60) % 64)} r={5} fill="#facc15" stroke="none" /></g> },
  { id: 'muscle', name: 'Thin and pointed', oops: 'This cell can only shorten and pull. It pulls, and nothing gets better.', draw: (t) => <g transform={`scale(${0.85 + 0.15 * Math.cos(t * 5)} 1)`}>{range(3).map((i) => <g key={i} transform={`translate(0 ${i * 17 - 17})`}><path d="M-46 0Q0 -13 46 0Q0 13 -46 0Z" fill="#fca5a5" stroke="#b91c1c" strokeWidth="2.5" /><circle r={3.5} fill="#7e22ce" /></g>)}</g> },
  { id: 'red', name: 'Round and flat, red', oops: 'This cell can only carry oxygen. It just rolls away.', draw: (t) => <g>{range(3).map((i) => <g key={i} transform={`translate(${i * 27 - 27} ${Math.sin(t * 4 + i) * 4})`}><circle r={13} fill="#f87171" stroke="#dc2626" strokeWidth="2" /><circle r={6} fill="#fecaca" /></g>)}</g> },
  { id: 'white', name: 'Changes its shape', oops: 'This cell can only hunt germs. It looks for a germ and finds none.', draw: (t) => { const b = Math.sin(t * 3) * 5; return <g><path d={`M-26 ${b}Q-30 -22 -8 -18Q4 ${-28 - b} 14 -16Q${34 + b} -14 24 4Q30 22 6 20Q-20 26 -26 ${b}Z`} fill="#ede9fe" stroke="#8b5cf6" strokeWidth="3" /><path d="M-9 -4a7 7 0 1 1 10 5a7 7 0 1 1 -10 -5Z" fill="#6d28d9" /></g> } },
]
export const Inside = ({ onDone }: LevelProps) => (
  <CaseLevel no={2} onDone={onDone} steps={[
    { todo: 'Sunil’s belly hurts. Dive in and find the germ!', hint: 'Read the clue under the picture. Then tap that part.', result: { rule: 'You → system → organ → tissue → CELL', saw: 'You went from the whole boy down to one single cell.', means: 'Cells build tissues, tissues build organs, and organs work together as a system.' }, view: (win) => <Dive onWin={win} /> },
    { todo: 'The body calls for help. Send the cell with the right shape!', hint: 'Long for messages. Pointed for pulling. Flat and round slips through thin blood vessels. One can grab.', patience: 60, result: { rule: 'SHAPE fits the JOB', saw: 'Every cell could do only its own job.', means: 'Cells look different because they do different work.' }, view: (win) => (
      <Calls onWin={win} helpers={CELLS} calls={[
        { emoji: '🤢', bad: '😵', good: '🧠', text: 'The belly must tell the brain: “I am ill!”', right: 'nerve', ok: 'The long cell carries the message far, very fast.' },
        { emoji: '🦠', bad: '😈', good: '✨', text: 'Germs! Somebody must catch them!', right: 'white', ok: 'It flows around the germ and eats it.' },
        { emoji: '🥱', bad: '😴', good: '😃', text: 'Sunil is weak. His cells need oxygen!', right: 'red', ok: 'Small and flat: it slips through the thinnest blood vessels.' },
        { emoji: '🛌', bad: '😴', good: '🚶', text: 'Sunil wants to stand up and walk to the doctor!', right: 'muscle', ok: 'The cells shorten together and pull his legs.' },
      ]} />
    ) },
    { todo: 'Watch three cells at work.', hint: 'Watch and listen.', result: { rule: 'Different job = different shape', saw: 'Nerve cells are long, muscle cells are pointed, cheek cells are flat.', means: 'Third clue: the germ sits in the small intestine. So it came with food or drink!' }, view: (win) => <ShapeClip onEnd={win} /> },
  ]} />
)

export const Parade = ({ onDone }: LevelProps) => (
  <CaseLevel no={3} onDone={onDone} steps={[
    { todo: 'The germ came with food or drink. Search all three samples!', hint: 'Small lens, drag the sample into the middle, then a stronger lens and the focus knob.', patience: 90, result: { rule: 'Only the WELL has the wanted shape', saw: 'Commas in the well water. Straight rods in the curd. Threads on the bread.', means: 'Now be sure: what kind of living thing is it?' }, view: (win) => <Microscope slides={CASE_SLIDES.slice(2)} title="Samples" goal={3} onWin={win} /> },
    { todo: 'The line-up! Ask 3 questions, until only one suspect is left.', hint: 'Ask what most suspects would answer differently. A virus needs a host.', patience: 60, result: { rule: 'Bacteria · fungi · protozoa · algae … and viruses', saw: 'Your questions sent four suspects home.', means: 'The germ from the well is a bacterium: it causes cholera.' }, view: (win) => <LineUp onWin={win} /> },
    { todo: 'Watch: meet the invisible zoo.', hint: 'Watch and listen.', result: { rule: '🚨 The constable arrests BINA!', saw: '“Your curd is full of bacteria! You made the village ill!”', means: 'Is he right? In the next level you find out.' }, view: (win) => <WhoClip onEnd={win} /> },
  ]} />
)

const SMALL = (c: string) => (t: number) => <g>{range(5).map((i) => <rect key={i} x={-9} y={-4} width={18} height={8} rx={4} fill={c} stroke="#1e293b" strokeWidth="1.5" transform={`translate(${(i - 2) * 18} ${(i % 2 ? 9 : -9) + Math.sin(t * 5 + i) * 3}) rotate(${i * 50})`} />)}</g>
const WORKERS: Helper[] = [
  { id: 'lacto', name: 'Lactobacillus', oops: 'This one makes things sour. It wants milk!', draw: SMALL('#a78bfa') },
  { id: 'yeast', name: 'Yeast', oops: 'This one makes gas bubbles. It wants dough!', draw: (t) => <g>{range(4).map((i) => <g key={i} transform={`translate(${i * 24 - 36} ${Math.sin(t * 4 + i) * 4})`}><ellipse rx={12} ry={10} fill="#fde68a" stroke="#b45309" strokeWidth="2" /><circle cx={9} cy={-10} r={5} fill="#fde68a" stroke="#b45309" strokeWidth="2" /></g>)}</g> },
  { id: 'rhizo', name: 'Rhizobium', oops: 'This one lives in the roots of peas and beans. It wants roots!', draw: SMALL('#4ade80') },
  { id: 'rot', name: 'Soil fungi and bacteria', oops: 'These eat dead leaves and peels. They want waste!', draw: () => <g>{range(5).map((i) => <path key={i} d={`M${i * 18 - 36} 22Q${i * 18 - 44 + (i % 2) * 16} 2 ${i * 18 - 36} -14`} stroke="#78716c" strokeWidth="3.5" fill="none" />)}{range(5).map((i) => <circle key={i} cx={i * 18 - 36} cy={-17} r={6} fill="#57534e" />)}</g> },
]
export const Prisoner = ({ onDone }: LevelProps) => (
  <CaseLevel no={4} onDone={onDone} steps={[
    { todo: 'Is it Bina’s curd? Ask all 8 people. Then find the cause!', hint: 'What did every ill person have, and no healthy person?', patience: 60, result: { rule: 'All the ill drank WELL water', saw: 'Ravi ate curd and is healthy. Meena ate no curd and is ill.', means: 'Bina is innocent! But her curd IS full of bacteria. How can that be?' }, view: (win) => <Interviews onWin={win} /> },
    { todo: 'Watch: what do the bacteria do in Bina’s milk?', hint: 'Watch and listen.', result: { rule: 'These bacteria HELP us', saw: 'They doubled again and again, and made the milk thick and sour.', means: 'Only a few kinds of microorganisms make us ill.' }, view: (win) => <CurdClip onEnd={win} /> },
    { todo: 'The constable doubts it. Make curd in front of him!', hint: 'As warm as your hand feels comfortable, and a whole night.', patience: 60, result: { rule: 'Warm + food + time = curd', saw: 'About 40 °C and one night: thick, fresh curd.', means: 'Boiling kills the bacteria, the fridge slows them.' }, view: (win) => <CurdPot onWin={win} /> },
    { todo: 'Oh no! The constable killed ALL the germs. Bring the right helper back!', hint: 'Yeast makes bubbles, Rhizobium lives in bean roots, soil fungi eat waste.', patience: 60, result: { rule: 'Most germs are HELPERS', saw: 'Without them: no curd, no soft bread, weak beans, and heaps of waste.', means: 'So do not fight all germs. Stop the one that harms.' }, view: (win) => (
      <Calls onWin={win} helpers={WORKERS} calls={[
        { emoji: '🧱', bad: '🧱', good: '🍞', text: 'The bread is as flat and hard as a brick!', right: 'yeast', ok: 'Yeast makes gas. The dough rises.' },
        { emoji: '🗑️', bad: '🤮', good: '🌿', text: 'Old leaves and peels pile up. Nothing rots!', right: 'rot', ok: 'They turn the waste into manure.' },
        { emoji: '🥀', bad: '🥀', good: '🌱', text: 'The bean plants are weak and yellow!', right: 'rhizo', ok: 'Rhizobium traps nitrogen from the air for the plant.' },
        { emoji: '🥛', bad: '🥛', good: '🥣', text: 'Next morning the milk is still milk!', right: 'lacto', ok: 'Lactobacillus turns the milk into curd.' },
      ]} />
    ) },
  ]} />
)
