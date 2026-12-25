import { useState } from 'react'
import { useFrames } from '../../components/MagnetParts'
import Ask from '../game/Ask'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import Order from '../game/Order'
import { Kid, Says } from '../game/People'
import { click } from '../game/sounds'
import { useSteps } from '../game/useSteps'
import { Stage, Txt } from '../kit'
import { useRest } from '../score'
import type { LevelProps } from '../types'
import { RadioClip } from './clips'
import { CREW, crew, YOU } from './crew'
import { INK, Rover } from './Rover'
import { ScienceStrip } from './ScienceSteps'

// 📨 Level 5 (boss): the rover works again, and scientists from all over the world want to know how. Each engineer
// speaks on the stage; only a report with evidence is accepted. Then you speak. The clip shows how the beep of the
// rover flies to Earth.
// Then: a problem in YOUR home, and your plan to solve it like a scientist.

const REPORTS: Record<string, { text: string; ok: boolean; reply: string }> = {
  tara: { text: 'It was aliens!', ok: false, reply: '❌ Where is your evidence?' },
  dev: { text: 'We changed everything and now it works.', ok: false, reply: '❌ Which change did it? Test again.' },
  om: { text: 'Bad luck. Nothing we can do.', ok: false, reply: '❌ Luck is not a reason.' },
  nisha: { text: 'Observed dust → guessed dust → cleaned only the panel → it charged. Conclusion: dust.', ok: true, reply: '✅ Accepted! Clear steps and evidence.' },
}
const HOME = [
  { id: 'torch', emoji: '🔦', name: 'A torch that does not light' },
  { id: 'plant', emoji: '🌱', name: 'A plant that is dying' },
  { id: 'charger', emoji: '📱', name: 'A phone that does not charge' },
  { id: 'cycle', emoji: '🚲', name: 'A bicycle that feels slow' },
  { id: 'fan', emoji: '🌀', name: 'A fan that makes a noise' },
]
const PLAN: Record<string, [string, string, string]> = {
  torch: ['Look: does the bulb glow at all? Are the batteries in the right way?', 'Guess: the batteries are dead.', 'Test: put in new batteries, and change nothing else.'],
  plant: ['Look: are the leaves dry? Is the soil wet? Does it get sun?', 'Guess: it gets too little water.', 'Test: water only this plant for a week, same place, same pot.'],
  charger: ['Look: does the charging sign show? Is the cable bent?', 'Guess: the cable is broken.', 'Test: try another cable in the SAME plug.'],
  cycle: ['Look: are the tyres soft? Is the chain dry?', 'Guess: the tyres need air.', 'Test: pump only the tyres, then ride the same road.'],
  fan: ['Look and listen: when does it make the noise? Is something loose?', 'Guess: a blade is loose.', 'Test: ask an adult to tighten only the blade screws.'],
}
const EACH = 2.2

// the stage: a speaker, the rover on the big screen, and the scientists who listen
function Hall({ who }: { who: string }) {
  const p = who === 'you' ? YOU : crew(who)
  return (
    <Stage w={460} h={190} label={`${p.name} on the stage, in front of the scientists`}>
      <rect width={460} height={190} fill="#312e81" />
      <path d="M0 0H52Q34 80 52 150H0ZM460 0H408Q426 80 408 150H460Z" fill="#9f1239" />
      <rect x={150} y={12} width={230} height={104} rx={4} fill="#fde2c6" stroke="#e2e8f0" strokeWidth="4" />
      <rect x={152} y={92} width={226} height={22} fill="#c2410c" />
      <g transform="translate(265 98) scale(0.6)"><Rover x={0} y={0} light="green" antenna={10} /></g>
      <rect y={136} width={460} height={54} fill="#78350f" />
      <Kid p={p} x={102} y={152} s={0.95} />
      <path d="M84 104H122L117 156H89Z" fill="#b45309" stroke={INK} strokeWidth="2" /><path d="M103 104V94" stroke={INK} strokeWidth="2.5" /><circle cx={103} cy={91} r={4} fill={INK} />
      <rect x={160} y={122} width={210} height={26} rx={12} fill="#fff" stroke={INK} strokeWidth="2" /><Txt x={265} y={140} size={15}>🎤 {p.id === 'you' ? 'Your turn!' : `${p.name} speaks`}</Txt>
      {Array.from({ length: 13 }, (_, i) => <g key={i}><circle cx={18 + i * 36} cy={172} r={11} fill={i % 3 ? '#1f2937' : '#475569'} /><path d={`M${2 + i * 36} 192Q${18 + i * 36} 174 ${34 + i * 36} 192Z`} fill={['#0f766e', '#be185d', '#1d4ed8', '#a16207'][i % 4]} /></g>)}
    </Stage>
  )
}

function CrewReports({ onDone }: { onDone: () => void }) {
  useRest()
  const [t, setT] = useState(0)
  const [over, setOver] = useState(false)
  useFrames((dt) => {
    if (over) return
    const n = t + dt
    setT(n)
    if (n > CREW.length * EACH + 0.3) {
      setOver(true)
      onDone()
    }
  })
  return (
    <div className="space-y-3">
      <Hall who={CREW[Math.min(CREW.length - 1, Math.floor(t / EACH))].id} />
      {CREW.map((p, i) => {
        const local = t - i * EACH
        if (local < 0) return null
        const r = REPORTS[p.id]
        return (
          <div key={p.id} className="space-y-1">
            <Says p={p} mood={local > 1.2 ? (r.ok ? 'happy' : 'sad') : 'happy'}>📨 {r.text}</Says>
            {local > 1.2 && <p className={`pop-in ml-14 inline-block rounded-xl border-4 px-3 py-1 text-lg font-extrabold ${r.ok ? 'border-emerald-600 text-emerald-700' : 'border-rose-500 text-rose-600'}`}>{r.reply}</p>}
          </div>
        )
      })}
    </div>
  )
}

export default function Report({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [phase, setPhase] = useState<'crew' | 'order'>('crew')
  const [clip, setClip] = useState(true)
  const [home, setHome] = useState<string | null>(null)
  const results: Result[] = [
    { rule: 'Observe → Question → Guess → Test → Result → Conclusion', saw: 'The scientists turned down the reports with no evidence. Your report has all six steps, in order, like Nisha\'s.', means: 'This is the scientific method. Scientists everywhere work like this, so others can check their work.' },
    { rule: 'Share what you found', saw: `The beep of the rover needs about 12 minutes to reach us, but it came! ${home ? 'And now you have a plan for your own home!' : ''}`, means: 'Scientists share their work, so others can check it and use it. The same steps work for any problem.' },
  ]
  const todo = step === 0
    ? phase === 'crew' ? 'Listen to the crew. Whose report will the scientists accept?' : 'Now you are on the stage. Tap your 6 steps in order.'
    : clip ? 'Watch: how does the beep of the rover reach us?' : !home ? 'Pick a problem in YOUR home.' : 'Here is your plan. Will you try it?'
  return (
    <>
    <ScienceStrip at="all" />
    <Coach
      step={step}
      steps={2}
      todo={todo}
      hint={step === 0 ? 'What did you do first, in level 1? You looked!' : 'Tap one of the problems.'}
      result={done ? results[step] : null}
      last="⭐ Finish the level"
      onNext={next}
    >
      {step === 0 && phase === 'crew' && <CrewReports onDone={() => setTimeout(() => setPhase('order'), 1500)} />}
      {step === 0 && phase === 'order' && <Hall who="you" />}
      {step === 0 && phase === 'order' && (
        <Order
          cards={[
            { id: 'o', emoji: '👀', text: 'Observe: the panel is dusty', hint: 'First you looked at the rover.' },
            { id: 'q', emoji: '❓', text: 'Question: why is the rover silent?', hint: 'After looking, you asked a question.' },
            { id: 'h', emoji: '💭', text: 'Hypothesis: dust blocks the sunlight', hint: 'Then you made a guess that can be tested.' },
            { id: 't', emoji: '🧪', text: 'Test: clean only the panel', hint: 'You tested the guess, one change at a time.' },
            { id: 'r', emoji: '📊', text: 'Result: the rover beeps again', hint: 'The test gave a result.' },
            { id: 'c', emoji: '✅', text: 'Conclusion: the dust stopped the rover', hint: 'The conclusion comes last, from the result.' },
          ]}
          onDone={() => finish(0)}
          seed={5}
        />
      )}
      {step === 1 && clip && <RadioClip onEnd={() => setClip(false)} />}
      {step === 1 && !clip && !home && <Ask q="Which problem in YOUR home will you solve like a scientist?" options={HOME} onAnswer={([id]) => setHome(id)} />}
      {step === 1 && !clip && home && (
        <div className="space-y-2 rounded-3xl border-4 border-fuchsia-300 bg-white p-4 shadow">
          <p className="text-xl font-extrabold text-slate-800">{HOME.find((h) => h.id === home)?.emoji} My plan: {HOME.find((h) => h.id === home)?.name.toLowerCase()}</p>
          {PLAN[home].map((line, i) => <p key={i} className="pop-in rounded-xl bg-fuchsia-50 px-3 py-2 text-lg font-bold text-slate-700">{['👀', '💭', '🧪'][i]} {line}</p>)}
          <Says p={crew('nisha')}>Change only one thing, and you will KNOW the cause. Good luck, scientist!</Says>
          {!done && <button onClick={() => { click(); finish(1) }} className="min-h-12 w-full rounded-full bg-fuchsia-600 px-6 py-2 text-xl font-extrabold text-white shadow active:scale-95">👍 I will try it at home</button>}
        </div>
      )}
    </Coach>
    </>
  )
}
