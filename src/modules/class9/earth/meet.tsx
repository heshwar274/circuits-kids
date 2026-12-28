import type { ReactNode } from 'react'
import type { Meets } from '../../game/Meet'
import { Atom, Board, Says, Way } from '../../game/MeetArt'
import { Butterfly } from '../../art/Creatures'
import { mix } from '../../game/ease'
import { Txt } from '../../kit'
import { Cloud, Coast, Globe, Lake, Rain } from './art'

const sky = (c: string, children?: ReactNode) => <g><rect width={460} height={264} fill={c} />{children}</g>
const sunAt = (x: number, y: number) => <circle cx={x} cy={y} r={24} fill="#fbbf24" />
const land = <path d="M0 150Q230 136 460 150V264H0Z" fill="#8a5a34" />
export const MEETS: Meets = {
  '1.1.1': { kind: 'meet', todo: 'The Earth has four parts, called spheres. Tap!', items: [
    { name: 'Atmosphere', say: 'The atmosphere is all the air around the Earth.', draw: () => <Board><circle cx={230} cy={94} r={84} fill="#7dd3fc" opacity="0.4" /><Globe x={230} y={94} r={62} /><Says>air</Says></Board> },
    { name: 'Hydrosphere', say: 'The hydrosphere is all the water: seas, rivers, ice and groundwater.', draw: () => sky('#d9f0fb', <><path d="M0 84Q60 72 120 84T240 84T360 84T480 84V264H0Z" fill="#0284c7" /><Says>water</Says></>) },
    { name: 'Geosphere', say: 'The geosphere is the rock and the soil, down to the centre of the Earth.', draw: () => sky('#d9f0fb', <><path d="M60 160L170 40L240 110L300 66L410 160V264H60Z" fill="#8b7355" /><rect y={158} width={460} height={106} fill="#6f4526" /><Says>rock</Says></>) },
    { name: 'Biosphere', say: 'The biosphere is all life: plants, animals, people.', draw: (_, t) => sky('#d9f0fb', <>{land}<path d="M150 150V104" stroke="#7c4a1d" strokeWidth="12" /><circle cx={150} cy={80} r={38} fill="#57a94c" /><Butterfly x={310} y={84} t={t} c="#f59e0b" /><Says>life</Says></>) },
  ] },
  '1.2.1': { kind: 'meet', todo: 'The air has layers, like a cake. Tap!', items: [
    { name: 'Troposphere', say: 'The lowest layer is the troposphere. We live in it, and the weather is in it.', draw: () => sky('#1e3a8a', <><rect y={74} width={460} height={190} fill="#7dd3fc" /><Cloud x={120} y={112} /><Cloud x={330} y={104} />{land}<Says>clouds and rain</Says></>) },
    { name: 'Stratosphere', say: 'Above it is the stratosphere. There are hardly any clouds.', draw: () => sky('#60a5fa', <><Txt x={230} y={64} size={20}>stratosphere</Txt><rect y={110} width={460} height={154} fill="#bae6fd" /><Cloud x={120} y={146} s={0.8} /><Cloud x={330} y={142} s={0.8} /><Says>troposphere</Says></>) },
  ] },
  '1.2.2': { kind: 'meet', todo: 'Light that you cannot see. Tap!', items: [
    { name: 'UV rays', say: 'The Sun also sends ultraviolet rays, UV. We cannot see them, but they burn the skin.', draw: (k) => sky('#172033', <>{sunAt(60, 50)}{[0, 1, 2].map((i) => <Way key={i} d={`M92 ${50 + i * 16}L${mix(100, 380, k)} ${mix(52 + i * 16, 92 + i * 24, k)}`} c="#a78bfa" />)}</>) },
    { name: 'Ozone', say: 'Ozone is a gas made of three oxygen atoms. High up it forms a thin layer.', draw: () => <Board><Atom x={196} y={104} r={28} c="#dc2626" a="O" /><Atom x={264} y={104} r={28} c="#dc2626" a="O" /><Atom x={230} y={66} r={28} c="#dc2626" a="O" /><Says>ozone</Says></Board> },
  ] },
  '2.1.1': { kind: 'meet', todo: 'The same light, two ways. Tap!', items: [
    { name: 'Steep light', say: 'When light falls straight down, it is steep. All of it lands on one small spot.', draw: () => sky('#172033', <><path d="M206 20H254V150H206Z" fill="#fde047" opacity="0.6" /><rect y={150} width={460} height={114} fill="#8a5a34" /><path d="M206 153H254" stroke="#fef08a" strokeWidth="8" /></>) },
    { name: 'Slanting light', say: 'When it falls at a slant, the same light spreads over more ground.', draw: () => sky('#172033', <><path d="M66 20L91 -21L375 150H282Z" fill="#fde047" opacity="0.45" /><rect y={150} width={460} height={114} fill="#8a5a34" /><path d="M282 153H375" stroke="#fef08a" strokeWidth="8" /></>) },
  ] },
  '2.1.2': { kind: 'meet', todo: 'Where does the light go? Tap!', items: [
    { name: 'Reflect', say: 'Bright things throw the light back: they reflect it. How much they reflect is the albedo.', draw: () => sky('#d9f0fb', <><rect y={140} width={460} height={124} fill="#fff" /><Way d="M110 30L222 134" c="#f59e0b" w={9} /><Way d="M238 134L340 38M340 38l-20 4M340 38l-4 20" c="#f59e0b" w={9} /><Says>snow: high albedo</Says></>) },
    { name: 'Absorb', say: 'Dark things swallow the light: they absorb it and get warm.', draw: (k) => sky('#d9f0fb', <><rect y={140} width={460} height={124} fill="#1f2937" /><Way d="M110 30L222 134" c="#f59e0b" w={9} /><ellipse cx={230} cy={150} rx={20 + 50 * k} ry={6 + 8 * k} fill="#dc2626" opacity={0.7 * k} /></>) },
  ] },
  '2.2.1': { kind: 'meet', todo: 'What happens to the heat of the ground? Tap!', items: [
    { name: 'Heat goes up', say: 'The warm ground sends out heat. Without air it goes straight into space.', draw: (k) => sky('#0b1230', <>{land}{[120, 230, 340].map((x) => <Way key={x} d={`M${x} 140V${mix(136, 24, k)}`} c="#f87171" />)}</>) },
    { name: 'Greenhouse gases', say: 'Carbon dioxide, water vapour and methane catch a part of this heat and send some back.', draw: (k) => sky('#0b1230', <><rect y={50} width={460} height={30} fill="#7dd3fc" opacity="0.6" />{land}{[120, 230, 340].map((x) => <g key={x}><Way d={`M${x} 140V${mix(136, 82, Math.min(1, k * 2))}`} c="#f87171" />{k > 0.5 && <Way d={`M${x + 26} 84V${mix(86, 138, k * 2 - 1)}`} c="#fb923c" />}</g>)}<Txt x={230} y={71} size={17}>greenhouse gases</Txt></>) },
  ] },
  '3.1.2': { kind: 'meet', todo: 'What makes the wind? Tap!', items: [
    { name: 'Warm air rises', say: 'Warm air is lighter than cool air. It goes up.', draw: (_, t) => sky('#d9f0fb', <><rect y={150} width={460} height={114} fill="#dcb468" />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={170 + i * 30} cy={146 - ((t * 46 + i * 37) % 120)} r={9} fill="#f87171" />)}</>) },
    { name: 'Wind', say: 'Cooler air flows in to take its place. This moving air is the wind.', draw: (k) => sky('#d9f0fb', <><rect y={150} width={460} height={114} fill="#dcb468" /><Way d="M330 130V40M330 40l-14 16M330 40l14 16" c="#f87171" w={9} /><Way d={`M60 126H${mix(70, 290, k)}m-14 -12l14 12l-14 12`} c="#2563eb" w={9} /></>) },
  ] },
  '3.2.1': { kind: 'meet', todo: 'You know this wind now. Tap!', items: [
    { name: 'Sea breeze', say: 'The wind from the cool sea to the hot land is the sea breeze.', draw: (_, t) => <Coast w={0.8} t={t} /> },
    { name: 'Monsoon', say: 'In summer a giant wind like this blows for months and brings the rain. This is the monsoon.', draw: (_, t) => <Coast w={1} t={t} cloud={1} /> },
  ] },
  '4.1.1': { kind: 'meet', todo: 'Water has many faces. Tap!', items: [
    { name: 'Evaporation', say: 'The sun warms the water. It goes up as vapour, which you cannot see.', draw: (_, t) => sky('#d9f0fb', <>{sunAt(390, 40)}<rect y={140} width={460} height={124} fill="#0284c7" />{[0, 1, 2, 3].map((i) => <g key={i} opacity={0.5}><Way d={`M${120 + i * 60} ${130 - ((t * 24 + i * 20) % 70)}q8 -10 0 -20t0 -20`} c="#0284c7" w={4} /></g>)}</>) },
    { name: 'Condensation', say: 'High up it is cold. The vapour turns into tiny drops: a cloud.', draw: () => sky('#93c5fd', <><Cloud x={230} y={82} s={2.2} />{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={172 + (i % 7) * 19} cy={78 + Math.floor(i / 7) * 22} r={4} fill="#0284c7" />)}</>) },
    { name: 'Precipitation', say: 'Water that falls from the sky is precipitation: rain, snow or hail.', draw: (_, t) => sky('#93c5fd', <><Cloud x={230} y={48} s={1.8} c="#64748b" /><Rain x={170} w={120} y0={80} y1={140} t={t} />{land}</>) },
    { name: 'Infiltration', say: 'The rain seeps into the soil. This is infiltration.', draw: (k) => sky('#d9f0fb', <><rect y={70} width={460} height={194} fill="#8a5a34" /><rect y={70} width={460} height={10} fill="#57a94c" />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={130 + i * 50} cy={mix(62, 120 + (i % 2) * 30, k)} r={8} fill="#38bdf8" />)}</>) },
  ] },
  '4.1.2': { kind: 'meet', todo: 'Look at a leaf from very near. Tap!', items: [
    { name: 'Stomata', say: 'A leaf has tiny openings, the stomata. Through them gases go in and out.', draw: (k) => <Board light><rect x={90} y={20} width={280} height={146} rx={20} fill="#57a94c" />{[[160, 64], [290, 60], [230, 124]].map(([x, y]) => <g key={x}><ellipse cx={x} cy={y} rx={34} ry={20} fill="#86c06c" stroke="#2f6b2a" strokeWidth="3" /><ellipse cx={x} cy={y} rx={24} ry={2 + 9 * k} fill="#14321a" /></g>)}</Board> },
  ] },
  '4.2.1': { kind: 'meet', todo: 'A gas that goes round and round. Tap!', items: [
    { name: 'Carbon dioxide, CO₂', say: 'Carbon dioxide is a gas in the air: one carbon with two oxygens.', draw: () => <Board light><Atom x={176} y={92} r={30} c="#dc2626" a="O" /><Atom x={284} y={92} r={30} c="#dc2626" a="O" /><Atom x={230} y={92} r={32} c="#334155" a="C" /><Says>CO₂</Says></Board> },
    { name: 'Photosynthesis', say: 'With light, a green leaf builds sugar from carbon dioxide and water.', draw: () => sky('#d9f0fb', <>{sunAt(70, 44)}<Way d="M100 60L176 88" c="#f59e0b" /><path d="M180 110Q240 40 330 74Q290 150 180 110Z" fill="#57a94c" /><path d="M180 110Q250 90 330 74" stroke="#2f6b2a" strokeWidth="4" fill="none" /><Txt x={250} y={102} size={20} fill="#fff">sugar</Txt><Says>light + CO₂ + water</Says></>) },
    { name: 'Burning', say: 'When wood or petrol burns, its carbon joins with oxygen from the air.', draw: (_, t) => <Board><path d="M160 144L300 158M160 158L300 144" stroke="#7c4a1d" strokeWidth="15" strokeLinecap="round" /><path d={`M190 142Q186 ${92 + Math.sin(t * 8) * 6} 226 ${40 + Math.sin(t * 6) * 6}Q274 90 270 142Z`} fill="#f97316" /><path d={`M208 142Q210 104 230 ${84 + Math.sin(t * 9) * 5}Q252 108 252 142Z`} fill="#fde047" /></Board> },
  ] },
  '5.1.1': { kind: 'meet', todo: 'A gas all around you. Tap!', items: [
    { name: 'Nitrogen, N₂', say: 'Most of the air is nitrogen. Two nitrogen atoms hold together very firmly.', draw: () => <Board light><path d="M170 78H290M170 92H290M170 106H290" stroke="#0f172a" strokeWidth="5" /><Atom x={164} y={92} r={34} c="#2563eb" a="N" /><Atom x={296} y={92} r={34} c="#2563eb" a="N" /><Says>N₂</Says></Board> },
    { name: 'What for?', say: 'Plants need nitrogen to build their green leaves. Without it they turn yellow.', draw: () => <Board light>{[['#22a045', 140, 'enough'], ['#d9b53a', 320, 'too little']].map(([c, x, a]) => <g key={a}><path d={`M${x} 150V60M${x} 130Q${Number(x) - 40} 110 ${Number(x) - 46} 74M${x} 130Q${Number(x) + 40} 110 ${Number(x) + 46} 74`} stroke={String(c)} strokeWidth="11" fill="none" strokeLinecap="round" /><Txt x={Number(x)} y={176} size={18}>{a}</Txt></g>)}</Board> },
  ] },
  '5.2.1': { kind: 'meet', todo: 'What is in the bag? Tap!', items: [
    { name: 'Fertiliser', say: 'Fertiliser is food for plants. It has nitrogen in a form that plants can use.', draw: () => <Board light><path d="M170 44Q230 32 290 44L300 158H160Z" fill="#f5e6c8" stroke="#a8763f" strokeWidth="4" /><Txt x={230} y={102} size={18}>fertiliser</Txt><Txt x={230} y={134} size={18} fill="#2563eb">nitrogen</Txt></Board> },
  ] },
  '5.2.2': { kind: 'meet', todo: 'Who else likes fertiliser? Tap!', items: [
    { name: 'Algae', say: 'Algae are tiny green water plants. With much fertiliser they grow very fast.', draw: (k, t) => <Lake algae={0.1 + 0.9 * k} t={t} /> },
    { name: 'Rotting', say: 'When algae die, bacteria rot them. The bacteria use up the oxygen in the water.', draw: (k) => sky('#3f7d4a', <>{Array.from({ length: 20 }, (_, i) => <circle key={i} cx={40 + (i % 10) * 42} cy={50 + Math.floor(i / 10) * 74 + (i % 3) * 12} r={7} fill="#7dd3fc" opacity={i / 20 < k ? 0 : 1} />)}<Says>less and less oxygen</Says></>) },
  ] },
}
