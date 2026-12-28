import { useState } from 'react'
import { useScore } from '../score'
import Coach from '../game/Coach'
import type { Result } from '../game/Coach'
import { Says } from '../game/People'
import { click, thud } from '../game/sounds'
import { useSteps } from '../game/useSteps'
import type { LevelProps } from '../types'
import { SuspectsClip } from './clips'
import Console from './Console'
import { crew, YOU } from './crew'
import { Stage } from '../kit'
import { Mars, Rover } from './Rover'
import { ChainTap, TorchParts } from './TapParts'
import { ScienceStrip } from './ScienceSteps'
import { MEETS } from './meet'

// 💭 Level 2: a good guess can be tested. Each engineer gives a guess: stamp it testable or not.
// Then: a torch at home, cut open: tap the part you suspect. The clip shows where each suspect would break the power
// chain, and the student taps the place where the light stops.

const IDEAS = [
  { who: 'tara', text: 'Aliens took its brain!', test: false, why: 'How would you ever check for aliens? You cannot test it.' },
  { who: 'nisha', text: 'Dust blocks the sunlight on the panel.', test: true, why: 'Clean the panel and watch the battery: that is a test.' },
  { who: 'om', text: 'Mars does not like robots. Bad luck.', test: false, why: 'There is no experiment for luck or for what Mars likes.' },
  { who: 'dev', text: 'The antenna turned, or the battery froze!', test: true, why: 'You can turn the antenna, or warm the battery, and check.' },
]
const TORCH: Record<string, string> = { battery: '🔋 The batteries are dead', bulb: '💡 The bulb is broken', switch: '🔘 The switch is loose' }
const TEST: Record<string, string> = {
  battery: 'A good guess! Test it: put in new batteries, and change nothing else.',
  bulb: 'A good guess! Test it: put in a new bulb, and change nothing else.',
  switch: 'A good guess! Test it: press the switch firmly, or clean it, and watch.',
}

function Stamp({ onDone }: { onDone: () => void }) {
  const [stamped, setStamped] = useState<number[]>([])
  const [wrong, setWrong] = useState<number | null>(null)
  const { miss } = useScore()
  const stamp = (i: number, yes: boolean) => {
    if (stamped.includes(i)) return
    if (IDEAS[i].test !== yes) {
      thud()
      miss(`“${IDEAS[i].text}” ${IDEAS[i].why}`)
      setWrong(i)
      return
    }
    click()
    setWrong(null)
    const all = [...stamped, i]
    setStamped(all)
    if (all.length === IDEAS.length) setTimeout(onDone, 700)
  }
  return (
    <div className="space-y-3">
      {IDEAS.map((x, i) => (
        <div key={x.who} className="space-y-1">
          <Says p={crew(x.who)} mood={stamped.includes(i) && !x.test ? 'sad' : 'happy'}>{x.text}</Says>
          {stamped.includes(i) ? (
            <p className={`pop-in ml-14 inline-block rounded-xl border-4 px-3 py-1 text-lg font-extrabold ${x.test ? 'border-emerald-600 text-emerald-700' : 'border-rose-500 text-rose-600'}`}>{x.test ? '🧪 CAN BE TESTED' : '🚫 CANNOT BE TESTED'}</p>
          ) : (
            <div className="ml-14 flex flex-wrap gap-2">
              <button onClick={() => stamp(i, true)} className="min-h-12 rounded-full bg-emerald-600 px-4 text-lg font-extrabold text-white shadow active:scale-95">🧪 We can test it</button>
              <button onClick={() => stamp(i, false)} className="min-h-12 rounded-full bg-rose-500 px-4 text-lg font-extrabold text-white shadow active:scale-95">🚫 Cannot test</button>
            </div>
          )}
          {wrong === i && <p role="status" className="ml-14 text-lg font-bold text-rose-700">{x.why}</p>}
        </div>
      ))}
    </div>
  )
}

export default function Guess({ onDone }: LevelProps) {
  const { step, done, finish, next } = useSteps(2, onDone)
  const [phase, setPhase] = useState<'stamp' | 'ask' | 'reply'>('stamp')
  const [torch, setTorch] = useState<string | null>(null)
  const [clip, setClip] = useState(true)
  const results: Result[] = [
    { rule: 'A good guess can be TESTED', saw: `Nisha's dust idea and Dev's antenna idea can be checked. Tara's aliens and Om's bad luck cannot. Your torch guess can be tested too!`, means: 'A guess that you can test is called a hypothesis. Science only works with guesses you can test.' },
    { rule: 'Clues → the best guess', saw: 'You saw dust on the panel, and you found the place where the light stops: on the dust.', means: 'A good hypothesis comes from your observations. Now it must be tested.' },
  ]
  const todo = step === 0
    ? { stamp: 'Each engineer has a guess. Can we TEST it?', ask: 'Your torch at home does not light. Tap the part you suspect.', reply: 'Can your guess be tested?' }[phase]
    : clip ? 'Watch: where could the power chain break?' : 'Follow the light. Tap the place where it stops.'
  return (
    <>
    <ScienceStrip at="Guess" />
    <Coach
      meet={{ 0: MEETS.test }}
      step={step}
      steps={2}
      todo={todo}
      hint={step === 0 ? 'Could you check it with an experiment? Then we can test it.' : 'Start at the Sun and follow the yellow dots.'}
      result={done ? results[step] : null}
      last="⭐ Finish the level"
      onNext={next}
    >
      {step === 0 && phase === 'stamp' && (
        <Console title="Why is the rover silent?" state="silent">
          <Stage w={460} h={120} top={20} label="The silent rover on the screen of the control room">
            <Mars w={460} h={120} ground={104} />
            <g transform="translate(230 104) scale(0.72)"><Rover x={0} y={0} dust={1} sunk /></g>
          </Stage>
        </Console>
      )}
      {step === 0 && phase === 'stamp' && <Stamp onDone={() => setPhase('ask')} />}
      {step === 0 && phase === 'ask' && <TorchParts onPick={(id) => { setTorch(id); setPhase('reply') }} />}
      {step === 0 && phase === 'reply' && torch && (
        <div className="space-y-3">
          <Says p={YOU}>{TORCH[torch]}.</Says>
          <Says p={crew('nisha')}>{TEST[torch]}</Says>
          <button onClick={() => { click(); finish(0) }} className="min-h-12 w-full rounded-full bg-fuchsia-600 px-6 py-2 text-xl font-extrabold text-white shadow active:scale-95">👍 Got it</button>
        </div>
      )}
      {step === 1 && clip && <SuspectsClip onEnd={() => setClip(false)} />}
      {step === 1 && !clip && <Console title="Inside the rover" state="silent"><ChainTap onRight={() => finish(1)} /></Console>}
    </Coach>
    </>
  )
}
