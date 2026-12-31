import type { ReactNode } from 'react'
import Clip from '../../game/Clip'
import Order from '../../game/Order'
import Pick from '../../game/Pick'
import Rush from '../../game/Rush'
import Sort from '../../game/Sort'
import TeamLevel from '../../game/TeamLevel'
import Bench from '../../game/Bench'
import { fail, good, kid } from '../../game/cast'
import { ease } from '../../game/ease'
import { Swarm } from '../../game/Particles'
import { range, spot } from '../../game/tools'
import { Txt } from '../../kit'
import type { LevelProps } from '../../types'
import Microscope from './Microscope'

// 🔬 The shrinking team. Veer believes only what he sees, Zoya thinks all germs are bad, Pappu mixes everything up,
// and Nila looks closely.

const VEER = kid('Veer', 7, '#ea580c')
const ZOYA = kid('Zoya', 3, '#db2777', true)
const PAPPU = kid('Pappu', 8, '#7c3aed')
const NILA = kid('Nila', 5, '#2563eb', true)
type End = { onEnd: () => void }

const Onion = ({ s = 1 }: { s?: number }) => (
  <g transform={`scale(${s})`}>
    {range(28).map((i) => {
      const x = -140 + (i % 7) * 42 + (Math.floor(i / 7) % 2) * 18
      const y = -56 + Math.floor(i / 7) * 28
      return <g key={i}><rect x={x} y={y} width={40} height={26} rx={5} fill="#fce7f3" stroke="#9d174d" strokeWidth="2.5" /><circle cx={x + 11 + spot(i) * 16} cy={y + 13} r={4} fill="#7e22ce" /></g>
    })}
  </g>
)

export const ZoomClip = ({ onEnd }: End) => (
  <Clip
    title="A journey into an onion peel"
    onEnd={onEnd}
    lines={[{ at: 0, text: 'An onion peel looks smooth.' }, { at: 2.5, text: 'A lens makes it look bigger. You see lines.' }, { at: 5, text: 'A microscope makes it a hundred times bigger: little rooms! They are cells.' }, { at: 8, text: 'Every living thing is made of cells. You too!' }]}
    length={10.5}
    draw={(t) => {
      const z = 0.05 + 1.6 * ease(t, 2, 7)
      return (
        <g>
          <rect width={460} height={250} fill="#0f172a" />
          <clipPath id="eyepiece"><circle cx={230} cy={125} r={112} /></clipPath>
          <circle cx={230} cy={125} r={114} fill="#fdf2f8" />
          <g clipPath="url(#eyepiece)"><g transform="translate(230 125)"><rect x={-120} y={-120} width={240} height={240} fill="#fbcfe8" opacity={1 - ease(t, 3, 6)} /><g opacity={ease(t, 2, 5)}><Onion s={z} /></g></g></g>
          <Txt x={70} y={40} size={16} fill="#fde68a">{t < 2.5 ? '👁️ 1×' : t < 5 ? '🔍 10×' : '🔬 100×'}</Txt>
        </g>
      )
    }}
  />
)

export const See = ({ onDone }: LevelProps) => (
  <TeamLevel
    onDone={onDone}
    expert={NILA}
    ask={{ q: 'What is the smallest living thing YOU have ever seen?', options: [{ id: 'ant', emoji: '🐜', name: 'An ant' }, { id: 'fly', emoji: '🦟', name: 'A mosquito' }, { id: 'mould', emoji: '🍞', name: 'Mould on bread' }, { id: 'micro', emoji: '🔬', name: 'Something in a microscope' }] }}
    reply={{ ant: 'A giant! About a thousand bacteria in a row are as long as the body of a small ant.', fly: 'A giant! It can even carry smaller living things that make people ill.', mould: 'Good eye! Mould is a fungus: many thin threads.', micro: 'Great! Then you have been in the invisible world already.' }}
    crewTodo="What is an onion peel made of? Everyone looks."
    turns={[
      fail(VEER, 'I just look. It is smooth. That is all.', 'The eye is not enough'),
      fail(PAPPU, 'I look into the lens from the wrong side.', 'Everything is tiny now'),
      fail(ZOYA, 'I put the whole onion under the microscope!', 'Too thick: no light comes through'),
      good(NILA, 'A very thin peel, a drop of stain, a microscope.', 'I see little rooms: cells!'),
    ]}
    clipTodo="Watch: a journey into an onion peel."
    clip={(end) => <ZoomClip onEnd={end} />}
    rule={{ rule: 'All living things are made of CELLS', saw: 'With the eye the peel was smooth. With the microscope there were many small rooms.', means: 'The cell is the basic unit of life, as a brick is the basic unit of a wall.' }}
    plays={[
      {
        todo: 'Turn the lenses, then the focus knob: big AND sharp onion cells!',
        hint: 'Turn the yellow or blue lens to the bottom. Then turn the knob slowly until the lines are sharp.',
        result: { rule: 'Big AND sharp', saw: 'You saw the walls and the dark dots inside the cells.', means: 'The dots are the nuclei. A stronger lens is not enough: the picture must be in focus too.' },
        view: (_, win) => <Microscope only="onion" goal={1} strict onWin={win} />,
      },
      {
        todo: 'Choose any 3 slides, find what is on them, and take a photo.',
        hint: 'Begin with the small lens. Drag the picture until the sample is in the middle. Then take a stronger lens and focus.',
        result: { rule: 'Small lens → middle → strong lens → focus', saw: 'Everywhere you found living cells.', means: 'Scientists work in just this order. You can look at the other slides too, before you go on.' },
        view: (_, win) => <Microscope goal={3} onWin={win} />,
      },
      {
        todo: 'Which cells have NO wall around them?',
        hint: 'Plants have a strong wall. Which one is not from a plant?',
        result: { rule: 'Plant cells have a WALL, your cells do not', saw: 'Onion and leaf cells have a wall. Cheek cells only have a thin, soft skin.', means: 'The wall makes plants stiff. In the next level you go inside a cell.' },
        view: (_, win) => <Pick q="Tap the cells without a wall." options={['🧅 Cells of an onion peel', '👄 Cells from the inside of my cheek', '🍃 Cells of a leaf']} answer={1} hint="Plants have a strong wall. Which one is not from a plant?" onRight={win} />,
      },
    ]}
  />
)

export const CellClip = ({ onEnd }: End) => (
  <Clip
    title="Inside an animal cell and a plant cell"
    length={12}
    onEnd={onEnd}
    lines={[{ at: 0, text: 'Both have a thin skin: the cell membrane. It decides what comes in and goes out.' }, { at: 3, text: 'Both are filled with cytoplasm: most of the work happens here.' }, { at: 5.5, text: 'The nucleus is the boss: it controls the cell.' }, { at: 8, text: 'Only the plant cell has a strong wall, green chloroplasts and a big water store: the vacuole.' }]}
    draw={(t) => (
      <g>
        <rect width={460} height={250} fill="#f0fdfa" />
        <circle cx={120} cy={125} r={78} fill={t > 3 ? '#fed7aa' : '#fff'} stroke="#ea580c" strokeWidth={t < 3 ? 4 + Math.sin(t * 6) * 2 : 4} />
        <rect x={265} y={42} width={165} height={166} rx={14} fill="none" stroke="#166534" strokeWidth={9 * ease(t, 8, 8.7)} />
        <rect x={272} y={49} width={151} height={152} rx={12} fill={t > 3 ? '#dcfce7' : '#fff'} stroke="#ea580c" strokeWidth={t < 3 ? 4 + Math.sin(t * 6) * 2 : 4} />
        {t > 5.5 && <g><circle cx={120} cy={125} r={24} fill="#7e22ce" /><circle cx={300} cy={80} r={20} fill="#7e22ce" /><Txt x={120} y={130} size={12} fill="#fff">boss</Txt></g>}
        {t > 8 && <g><rect x={322} y={86} width={84} height={96} rx={18} fill="#bae6fd" stroke="#0284c7" strokeWidth="2" /><Txt x={364} y={138} size={13}>vacuole</Txt>{[[296, 120], [298, 156], [345, 66], [385, 68], [300, 186]].map(([x, y]) => <ellipse key={x + y * 3} cx={x} cy={y} rx={13} ry={7} fill="#16a34a" />)}</g>}
        <Txt x={120} y={236} size={15}>animal cell</Txt><Txt x={347} y={236} size={15}>plant cell</Txt>
        {t > 3 && t < 5.5 && <Swarm n={10} x={70} y={75} w={100} h={100} t={t} speed={0.5} r={3} fill="#c2410c" />}
      </g>
    )}
  />
)

export const Parts = ({ onDone }: LevelProps) => (
  <TeamLevel
    onDone={onDone}
    expert={NILA}
    ask={{ q: 'A plant has no bones. What keeps it standing, do YOU think?', options: [{ id: 'bones', emoji: '🦴', name: 'Hidden bones' }, { id: 'wall', emoji: '🧱', name: 'Tiny walls' }, { id: 'water', emoji: '💧', name: 'Water inside' }, { id: 'soil', emoji: '🟤', name: 'The soil' }] }}
    reply={{ bones: 'No bones! Every plant cell has a wall around it.', wall: 'Yes! Every plant cell has a wall around it.', water: 'Yes, that helps: cells full of water are firm. And they have walls!', soil: 'The soil holds the roots. The stem stands because every plant cell has a wall.' }}
    crewTodo="They build a model of a cell. Who is right?"
    turns={[
      fail(PAPPU, 'I put chloroplasts into an animal cell.', 'Then we could eat sunlight!'),
      fail(VEER, 'A cell is just an empty bag.', 'It is full of cytoplasm'),
      fail(ZOYA, 'I leave out the nucleus, it is so small.', 'Nobody controls the cell'),
      good(NILA, 'Membrane, cytoplasm, nucleus. For a plant: also a wall, chloroplasts and a big vacuole.', 'Both cells work'),
    ]}
    clipTodo="Watch: what is inside a cell?"
    clip={(end) => <CellClip onEnd={end} />}
    rule={{ rule: 'Membrane + cytoplasm + nucleus', saw: 'Animal and plant cells share three parts. The plant cell has three more.', means: 'The wall makes plant cells firm, chloroplasts make food with sunlight, and the big vacuole stores water.' }}
    plays={[{
      todo: 'Build both cells: which parts go where?',
      hint: 'Only plants make food from sunlight and have firm walls.',
      result: { rule: 'Plant cell = 3 parts more', saw: 'Wall, chloroplast and large vacuole belong to the plant cell.', means: 'Bacteria are different again: they have a wall, but no well-defined nucleus.' },
      view: (_, win) => <Sort onSorted={win} seed={4} bins={[{ id: 'both', emoji: '🐘🌿', label: 'Animal AND plant cells' }, { id: 'plant', emoji: '🌿', label: 'Only plant cells' }]} items={[
        { id: '1', emoji: '⭕', name: 'Cell membrane', bin: 'both', hint: 'Every cell needs a skin.' },
        { id: '2', emoji: '🧠', name: 'Nucleus', bin: 'both', hint: 'Both need a boss.' },
        { id: '3', emoji: '🍮', name: 'Cytoplasm', bin: 'both', hint: 'Both are filled with it.' },
        { id: '4', emoji: '🧱', name: 'Cell wall', bin: 'plant', hint: 'It makes a stem firm. You are soft!' },
        { id: '5', emoji: '🟢', name: 'Chloroplast', bin: 'plant', hint: 'It makes food from sunlight.' },
        { id: '6', emoji: '💧', name: 'One large vacuole', bin: 'plant', hint: 'A big water store.' },
      ]} />,
    }]}
  />
)

export const ShapeClip = ({ onEnd }: End) => (
  <Clip
    title="Shapes that fit the job"
    onEnd={onEnd}
    lines={[{ at: 0, text: 'A nerve cell is long, with branches: it carries a message far, very fast.' }, { at: 3.6, text: 'A muscle cell is thin and pointed: it can shorten and pull.' }, { at: 6.8, text: 'Cheek cells are flat, like tiles: they cover and protect.' }]}
    draw={(t) => (
      <g>
        <rect width={460} height={250} fill="#fff7ed" />
        {t < 3.6 && <g stroke="#7c3aed" strokeWidth="6" fill="none"><path d="M100 125H370M100 125L60 80M100 125L56 125M100 125L64 175M370 125L410 95M370 125L412 155" /><circle cx={100} cy={125} r={20} fill="#c4b5fd" /><circle cx={100 + ((t * 150) % 280)} cy={125} r={10} fill="#facc15" stroke="none" /></g>}
        {t >= 3.6 && t < 6.8 && range(3).map((i) => { const k = 0.75 + 0.25 * Math.cos((t - 3.6) * 4); return <g key={i} transform={`translate(230 ${75 + i * 52}) scale(${k} ${1.2 / (k + 0.2)})`}><path d="M-170 0Q0 -34 170 0Q0 34 -170 0Z" fill="#fca5a5" stroke="#b91c1c" strokeWidth="3" /><circle r={7} fill="#7e22ce" /></g> })}
        {t >= 6.8 && range(20).map((i) => <g key={i}><path d={`M${70 + (i % 5) * 66 + (Math.floor(i / 5) % 2) * 20} ${40 + Math.floor(i / 5) * 48}l40 -8l24 20l-10 28l-44 4l-20 -22z`} fill="#fbcfe8" stroke="#be185d" strokeWidth="2.5" /><circle cx={96 + (i % 5) * 66 + (Math.floor(i / 5) % 2) * 20} cy={58 + Math.floor(i / 5) * 48} r={5} fill="#7e22ce" /></g>)}
      </g>
    )}
  />
)

export const Shapes = ({ onDone }: LevelProps) => (
  <TeamLevel
    onDone={onDone}
    expert={NILA}
    ask={{ q: 'Touch a hot cup: how fast do YOU pull your hand back?', options: [{ id: 'at', emoji: '⚡', name: 'At once' }, { id: 's', emoji: '⏱️', name: 'After a second' }, { id: 'think', emoji: '🤔', name: 'I think first' }, { id: 'no', emoji: '🧤', name: 'I use a cloth' }] }}
    reply={{ at: 'Your nerve cells sent the message along your arm in a flash!', s: 'It was faster than you think: nerve cells are very quick.', think: 'Your hand moved before you thought! Nerve cells are very quick.', no: 'Clever! And without the cloth, your nerve cells would save you.' }}
    crewTodo="Which cell for which job in the body?"
    turns={[
      fail(PAPPU, 'All cells are round balls. The same for every job.', 'A ball cannot carry a message far'),
      fail(VEER, 'Flat cells for the nerves.', 'The message goes nowhere'),
      fail(ZOYA, 'Long nerve cells as skin.', 'Full of holes'),
      good(NILA, 'Long for messages, thin and pointed for pulling, flat for covering.', 'Every shape fits its job'),
    ]}
    clipTodo="Watch three cells at work."
    clip={(end) => <ShapeClip onEnd={end} />}
    rule={{ rule: 'SHAPE fits the JOB', saw: 'Long nerve cells carry messages, muscle cells pull, flat cells cover.', means: 'Cells differ in shape and size because they have different work to do.' }}
    plays={[{
      todo: 'From one cell to a whole you: put them in order, smallest first.',
      hint: 'Many cells make a tissue. Many tissues make an organ.',
      result: { rule: 'Cell → tissue → organ → system → YOU', saw: 'You built a body from the smallest part to the whole.', means: 'You started as one single cell. Some living things stay one cell all their life.' },
      view: (_, win) => <Order onDone={win} seed={5} cards={[
        { id: 'c', emoji: '🔵', text: 'One muscle cell', hint: 'Start with the smallest part.' },
        { id: 't', emoji: '🥓', text: 'Muscle tissue', hint: 'Many cells of the same kind.' },
        { id: 'o', emoji: '❤️', text: 'The heart, an organ', hint: 'Tissues together make an organ.' },
        { id: 's', emoji: '🔄', text: 'Blood circulation, an organ system', hint: 'Organs that work together.' },
        { id: 'y', emoji: '🧒', text: 'You, an organism', hint: 'The whole comes last.' },
      ]} />,
    }]}
  />
)

const Germ = ({ kind, x, y, t }: { kind: 'bac' | 'fun' | 'pro' | 'vir'; x: number; y: number; t: number }): ReactNode => (
  <g transform={`translate(${x} ${y})`}>
    {kind === 'bac' && <g transform={`rotate(${Math.sin(t * 3) * 12})`}><rect x={-30} y={-13} width={60} height={26} rx={13} fill="#86efac" stroke="#15803d" strokeWidth="3" /><path d={`M30 0q12 ${Math.sin(t * 12) * 12} 26 0`} stroke="#15803d" strokeWidth="3" fill="none" /></g>}
    {kind === 'fun' && <g>{range(4).map((i) => <path key={i} d={`M${-24 + i * 16} 34V${-10 - (i % 2) * 14}`} stroke="#57534e" strokeWidth="3" />)}{range(4).map((i) => <circle key={i} cx={-24 + i * 16} cy={-14 - (i % 2) * 14} r={8} fill="#292524" />)}</g>}
    {kind === 'pro' && <path d={`M-34 0Q${-40 + Math.sin(t * 2) * 10} -30 -8 -26Q20 ${-40 + Math.cos(t * 2) * 10} 34 -8Q${46 + Math.sin(t * 2.4) * 8} 20 12 24Q-20 38 -34 0Z`} fill="#fde68a" stroke="#b45309" strokeWidth="3" />}
    {kind === 'pro' && <circle r={8} fill="#7e22ce" />}
    {kind === 'vir' && <g transform={`rotate(${t * 30})`}>{range(8).map((i) => <path key={i} d="M0 -14V-26" stroke="#be123c" strokeWidth="4" transform={`rotate(${i * 45})`} />)}<circle r={16} fill="#fda4af" stroke="#be123c" strokeWidth="3" /></g>}
  </g>
)

export const WhoClip = ({ onEnd }: End) => (
  <Clip
    title="Who lives in a drop?"
    length={12}
    onEnd={onEnd}
    lines={[{ at: 0, text: 'Bacteria: one tiny cell, without a real nucleus.' }, { at: 3, text: 'Fungi: moulds with threads, or single cells like yeast.' }, { at: 6, text: 'Protozoa: one cell that moves and hunts, like Amoeba.' }, { at: 9, text: 'Viruses are far smaller. They can multiply only inside the cells of another living thing.' }]}
    draw={(t) => (
      <g>
        <rect width={460} height={250} fill="#ecfeff" />
        {(['bac', 'fun', 'pro', 'vir'] as const).map((k, i) => (i === 0 || t > i * 3) && <g key={k} opacity={i ? ease(t, i * 3, i * 3 + 0.6) : 1}><Germ kind={k} x={65 + i * 110} y={115} t={t} /><Txt x={65 + i * 110} y={190} size={15}>{['Bacteria', 'Fungi', 'Protozoa', 'Virus'][i]}</Txt></g>)}
        <Txt x={230} y={30} size={12} fill="#64748b">not drawn to scale</Txt>
      </g>
    )}
  />
)

export const Who = ({ onDone }: LevelProps) => (
  <TeamLevel
    onDone={onDone}
    expert={NILA}
    ask={{ q: 'Where do YOU think most germs live?', options: [{ id: 'toilet', emoji: '🚽', name: 'Only in toilets' }, { id: 'phone', emoji: '📱', name: 'On my phone' }, { id: 'me', emoji: '🧒', name: 'In and on me' }, { id: 'all', emoji: '🌍', name: 'Everywhere' }] }}
    reply={{ toilet: 'There too. But also in soil, water, air, and inside you!', phone: 'True! And in soil, water, air, and inside you.', me: 'True! Trillions live in your gut, and many help you.', all: 'Exactly: in soil, water, air, hot springs, ice, and inside you.' }}
    crewTodo="A drop of pond water! Who swims in it?"
    turns={[
      fail(VEER, 'I see nothing. So nothing is there.', 'Invisible does not mean empty'),
      fail(ZOYA, 'Germs! Kill them all!', 'Most of them do no harm'),
      fail(PAPPU, 'They are all the same: small dots.', 'Look again'),
      good(NILA, 'Bacteria, fungi, protozoa, tiny algae. And viruses are different again.', 'A whole zoo in one drop'),
    ]}
    clipTodo="Watch: meet the invisible zoo."
    clip={(end) => <WhoClip onEnd={end} />}
    rule={{ rule: 'Invisible, but ALIVE', saw: 'One drop had many kinds of tiny living things.', means: 'Microorganisms can have one cell or many. Viruses are different: they multiply only inside a host.' }}
    plays={[{
      todo: 'Put each one with its family.',
      hint: 'Mould and yeast are fungi. Amoeba hunts with one cell.',
      result: { rule: 'Bacteria · fungi · protozoa · viruses', saw: 'You sorted eight tiny ones.', means: 'Knowing the family matters: a medicine against bacteria does nothing against a virus.' },
      view: (_, win) => <Sort onSorted={win} seed={9} bins={[{ id: 'b', emoji: '🟢', label: 'Bacteria' }, { id: 'f', emoji: '🍄', label: 'Fungi' }, { id: 'p', emoji: '🟡', label: 'Protozoa' }, { id: 'v', emoji: '🔴', label: 'Viruses' }]} items={[
        { id: '1', emoji: '🥛', name: 'Lactobacillus in curd', bin: 'b', hint: 'Listen to the name: lacto-BACILLUS is a bacterium.' },
        { id: '2', emoji: '🌱', name: 'Rhizobium in pea roots', bin: 'b', hint: 'It is a bacterium that traps nitrogen.' },
        { id: '3', emoji: '🍞', name: 'Mould on bread', bin: 'f', hint: 'It grows threads, like a tiny mushroom.' },
        { id: '4', emoji: '🥖', name: 'Yeast in dough', bin: 'f', hint: 'It is a relative of mould, with one cell.' },
        { id: '5', emoji: '💧', name: 'Amoeba in a pond', bin: 'p', hint: 'One cell that crawls and eats.' },
        { id: '6', emoji: '🥿', name: 'Paramecium', bin: 'p', hint: 'One cell that swims with tiny hairs.' },
        { id: '7', emoji: '🤧', name: 'The one that causes flu', bin: 'v', hint: 'It multiplies inside your cells.' },
      ]} />,
    }]}
  />
)

export const CurdClip = ({ onEnd }: End) => (
  <Clip
    title="How does milk turn into curd?"
    onEnd={onEnd}
    lines={[{ at: 0, text: 'A spoon of curd brings Lactobacillus bacteria into the milk.' }, { at: 3, text: 'In warm milk they feed and double, again and again.' }, { at: 6.5, text: 'They make an acid. The milk becomes thick and sour: curd!' }]}
    draw={(t) => {
      const n = Math.min(60, Math.floor(3 * 2 ** (t * 0.6)))
      const k = ease(t, 6.5, 9)
      return (
        <g>
          <rect width={460} height={250} fill="#fff7ed" />
          <path d="M100 50H360L340 220H120Z" fill="#fff" stroke="#334155" strokeWidth="4" />
          <path d="M106 90H354L339 217H121Z" fill="#fef9c3" opacity={0.3 + 0.7 * k} />
          {range(n).map((i) => <rect key={i} x={130 + spot(i) * 190} y={100 + spot(i, 2) * 100} width={16} height={7} rx={3.5} fill="#16a34a" transform={`rotate(${spot(i, 3) * 180} ${138 + spot(i) * 190} ${103 + spot(i, 2) * 100})`} />)}
          <Txt x={230} y={34} size={16}>{k > 0 ? '🥣 thick and sour' : `🦠 ${n} … and doubling`}</Txt>
        </g>
      )
    }}
  />
)

export const CurdPot = ({ onWin }: { onWin: () => void }) => (
  <Bench
    label="A pot of milk with a spoon of curd"
    go="🌙 Leave it overnight"
    controls={[{ kind: 'turn', x: 408, y: 166, r: 26, color: '#b91c1c', id: 'c', label: 'Milk', min: 5, max: 95, step: 5, start: 90, show: (v) => `${v} °C` }, { kind: 'turn', x: 52, y: 110, r: 28, color: '#1d4ed8', id: 'h', label: 'Time', min: 1, max: 24, start: 2, show: (v) => `${v} hours` }]}
    judge={(v) => (v.c > 50 ? [false, 'Too hot: the bacteria died. It is still milk.'] : v.c < 30 ? [false, 'Too cold: they hardly grew. It is still milk.'] : v.h < 5 ? [false, 'Too short: the milk is only a little thick.'] : v.h > 12 ? [false, 'Too long in the warm: very sour! Put it in the fridge earlier.'] : [true, 'Thick, fresh curd. The bacteria did it!'])}
    draw={(v, k) => {
      const alive = v.c > 50 ? 0 : v.c < 30 ? 0.12 : 1
      const n = Math.round(4 + 70 * k * alive * Math.min(1, v.h / 7))
      return (
        <g>
          <rect width={460} height={220} fill={k > 0 && k < 1 ? '#1e1b4b' : '#fff7ed'} />
          <path d="M110 40H350L330 200H130Z" fill="#fff" stroke="#64748b" strokeWidth="4" />
          <path d="M115 76H345L329 197H131Z" fill="#fef08a" opacity={k * alive * Math.min(1, v.h / 7) * 0.9} />
          {range(n).map((i) => <rect key={i} x={140 + spot(i) * 170} y={84 + spot(i, 2) * 98} width={14} height={6} rx={3} fill={v.c > 50 && k > 0.2 ? '#94a3b8' : '#16a34a'} />)}
          {v.c > 60 && range(3).map((i) => <text key={i} x={180 + i * 45} y={34} fontSize="20">〰️</text>)}
          <Txt x={410} y={112} size={18} fill={k > 0 && k < 1 ? '#fff' : '#334155'}>{v.c} °C</Txt>
        </g>
      )
    }}
    onWin={onWin}
  />
)

export const Helpers = ({ onDone }: LevelProps) => (
  <TeamLevel
    onDone={onDone}
    expert={NILA}
    ask={{ q: 'Which of these did YOU eat last?', options: [{ id: 'curd', emoji: '🥣', name: 'Curd or lassi' }, { id: 'idli', emoji: '🍚', name: 'Idli or dosa' }, { id: 'bread', emoji: '🍞', name: 'Bread or cake' }, { id: 'none', emoji: '🍎', name: 'None of them' }] }}
    reply={{ curd: 'Made by bacteria! Lactobacillus turned the milk into curd.', idli: 'Made with helpers! Microorganisms fill the batter with gas overnight.', bread: 'Made by yeast! It fills the dough with gas bubbles.', none: 'Even your fruit had helpers: microorganisms keep the soil fertile.' }}
    crewTodo="Everyone makes curd for tomorrow."
    turns={[
      fail(VEER, 'I put the starter into boiling milk.', 'Too hot: the bacteria died'),
      fail(ZOYA, 'Bacteria? I put in no starter!', 'Still milk in the morning'),
      fail(PAPPU, 'I put it in the fridge at once.', 'Too cold: they hardly grow'),
      good(NILA, 'Warm milk, one spoon of curd, a warm place overnight.', 'Thick curd!'),
    ]}
    clipTodo="Watch: what do the bacteria do?"
    clip={(end) => <CurdClip onEnd={end} />}
    rule={{ rule: 'Warm + food = they grow', saw: 'Boiling killed them, the fridge slowed them, warm milk was perfect.', means: 'Many microorganisms help us: curd, bread, idli, manure, fertile soil. Cold slows them: that is why food lasts longer in a fridge.' }}
    plays={[{
      todo: 'Your turn: make curd for breakfast!',
      hint: 'As warm as your hand feels comfortable, and a whole night.',
      result: { rule: 'About 40 °C, one night', saw: 'Your curd became thick, not watery and not too sour.', means: 'Now you know what the tiny workers need: warmth, food and time.' },
      view: (_, win) => (
        <CurdPot onWin={win} />
      ),
    }]}
  />
)

export const Patrol = ({ onOver }: { best?: number; onOver: () => void }) => (
  <Rush
    start="🔬 Start the germ patrol"
    intro="8 reports. Is the germ a helper or a danger?"
    won="The town is safe, and dinner is ready!"
    need={6}
    bg="#134e4a"
    options={[{ id: 'help', label: '💚 Helper: let it work' }, { id: 'harm', label: '🚨 Danger: stop it' }]}
    cases={[
      { emoji: '🍂', text: 'Fungi and bacteria are eating dead leaves in the compost pit.', right: 'help', why: 'They make manure for the garden' },
      { emoji: '🍗', text: 'Bacteria grow in food that stood in the heat all day.', right: 'harm', why: 'It can cause food poisoning' },
      { emoji: '🥖', text: 'Yeast is making gas in the baker’s dough.', right: 'help', why: 'The bread becomes soft' },
      { emoji: '🚰', text: 'Typhoid bacteria are in the drinking water.', right: 'harm', why: 'Boil the water and repair the pipe' },
      { emoji: '🌱', text: 'Rhizobium lives in small balls on the bean roots.', right: 'help', why: 'It traps nitrogen for the plant' },
      { emoji: '🟢', text: 'Tiny algae in the sea are making oxygen in the sunlight.', right: 'help', why: 'They give a large part of the oxygen we breathe' },
      { emoji: '🦟', text: 'A mosquito carries the malaria protozoan.', right: 'harm', why: 'Use a net, and leave no standing water' },
      { emoji: '🍞', text: 'Green mould covers the bread you want to eat.', right: 'harm', why: 'Throw it away: some moulds make poisons' },
    ]}
    onOver={onOver}
  />
)
