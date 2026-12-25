import { useId, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { useFrames } from '../../../components/MagnetParts'
import { cheer, click, thud } from '../../game/sounds'
import { range, within } from '../../game/tools'
import { Stage, Txt } from '../../kit'
import { useScore } from '../../score'
import Specimen from './Specimen'
import { LENSES, SAMPLE, SLIDES, SWIMMERS, swimmer } from './slideList'
import type { Slide, SlideId } from './slideList'

// 🔬 A microscope to use with the hands: turn the lenses, turn the focus knob, move the slide, take a photo.

const STEP = 45 // degrees between two lenses
const VIEW = { x: 145, y: 146, r: 134 }
const HEAD = { x: 368, y: 100 } // the lenses turn around this point
const KNOB = { x: 368, y: 338 }

type Point = { x: number; y: number }
const spotOf = (e: PointerEvent<SVGGElement>): Point => {
  const m = e.currentTarget.ownerSVGElement?.getScreenCTM()
  return m ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()) : { x: 0, y: 0 }
}
const near = (d: number, size: number) => d - Math.round(d / size) * size // the distance to the nearest repeat of a tile
const short = (d: number) => ((d + 540) % 360) - 180 // the short way round

// Turn something around its middle with a finger or the mouse. turn() gets the degrees since the last move.
function useTurn(mid: Point, turn: (deg: number) => void, end?: (at: number, moved: boolean) => void) {
  const last = useRef<number | null>(null)
  const sum = useRef(0)
  const angle = (e: PointerEvent<SVGGElement>) => { const p = spotOf(e); return (Math.atan2(p.x - mid.x, p.y - mid.y) * 180) / Math.PI } // 0 = down, + = to the right
  const stop = (e: PointerEvent<SVGGElement>) => {
    if (last.current === null) return
    last.current = null
    end?.(angle(e), sum.current > 6)
  }
  return {
    style: { cursor: 'grab' },
    onPointerDown: (e: PointerEvent<SVGGElement>) => { e.currentTarget.setPointerCapture(e.pointerId); last.current = angle(e); sum.current = 0 },
    onPointerMove: (e: PointerEvent<SVGGElement>) => {
      if (last.current === null) return
      const a = angle(e)
      const d = short(a - last.current)
      last.current = a
      sum.current += Math.abs(d)
      turn(d)
    },
    onPointerUp: stop,
    onPointerCancel: stop,
  }
}

type Props = { only?: SlideId; slides?: Slide[]; title?: string; near?: boolean; goal: number; strict?: boolean; onWin: () => void } // slides: another set of slides. near: the sample lies in the middle already. goal: how many different photos; strict: a bad photo costs a slip

export default function Microscope({ only, slides, title = 'My slide collection', near: inside, goal, strict, onWin }: Props) {
  const uid = useId().replace(/[^a-z0-9]/gi, '')
  const { miss } = useScore()
  const tray = slides ?? (only ? SLIDES.filter((s) => s.id === only) : SLIDES.filter((s) => s.id !== 'onion'))
  const [slide, setSlide] = useState<Slide>(tray[0])
  const [rot, setRot] = useState(0) // degrees of the lens wheel
  const [held, setHeld] = useState(false)
  const [focus, setFocus] = useState(20)
  const [pan, setPan] = useState<Point>(only || inside ? { x: 0, y: 0 } : { x: 900, y: -450 }) // the place on the slide in the middle of the view
  const [used, setUsed] = useState({ lens: false, knob: false })
  const [photos, setPhotos] = useState<SlideId[]>([])
  const [say, setSay] = useState<{ ok: boolean; text: string } | null>(null)
  const [flash, setFlash] = useState(false)
  const [t, setT] = useState(0)
  const won = useRef(false)
  useFrames((dt) => { if (slide.id === 'pond') setT((v) => v + dt) })

  const at = within(Math.round(rot / STEP), 0, 2)
  const lens = LENSES[at]
  const between = Math.abs(rot - at * STEP) > 14 // no lens over the hole: no light comes through
  const off = Math.abs(focus - lens.sharp - slide.thick)
  const blur = off <= lens.exact ? 0 : Math.min(15, (off - lens.exact) * lens.blur + 0.8)
  const reach = VIEW.r / lens.scale

  const setLens = (i: number) => {
    click()
    setRot(i * STEP)
    setUsed((u) => ({ ...u, lens: true }))
    setSay(null)
  }
  const wheel = useTurn(HEAD, (d) => { setHeld(true); setSay(null); setRot((r) => within(r - d, -12, 2 * STEP + 12)) }, (a, moved) => {
    setHeld(false)
    setLens(within(Math.round((moved ? rot : rot + a) / STEP), 0, 2))
  })
  const turnFocus = (d: number) => {
    setSay(null)
    setUsed((u) => ({ ...u, knob: true }))
    setFocus((f) => within(f + d, 0, 100))
  }
  const knob = useTurn(KNOB, (d) => turnFocus(-d / 9)) // clockwise = up. One round = 40 steps
  const keys = (change: (n: number) => void) => (e: KeyboardEvent) => {
    const n = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
    if (!n) return
    e.preventDefault()
    change(n)
  }
  const grab = useRef<{ p: Point; pan: Point } | null>(null)
  const go = (x: number, y: number) => { setSay(null); setPan({ x: within(x, -1500, 1500), y: within(y, -1500, 1500) }) }
  const slideDrag = {
    tabIndex: 0,
    style: { cursor: 'grab' },
    onPointerDown: (e: PointerEvent<SVGGElement>) => { e.currentTarget.setPointerCapture(e.pointerId); grab.current = { p: spotOf(e), pan } },
    onPointerMove: (e: PointerEvent<SVGGElement>) => { const g = grab.current; if (!g) return; const p = spotOf(e); go(g.pan.x - (p.x - g.p.x) / lens.scale, g.pan.y - (p.y - g.p.y) / lens.scale) },
    onPointerUp: () => { grab.current = null },
    onPointerCancel: () => { grab.current = null },
    onKeyDown: (e: KeyboardEvent<SVGGElement>) => { const w = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (w) { e.preventDefault(); go(pan.x + (w[0] * 24) / lens.scale, pan.y + (w[1] * 24) / lens.scale) } },
  }
  const change = (s: Slide) => {
    click()
    setSlide(s)
    setRot(0)
    setFocus(s.thick > 0 ? 92 : 30)
    setPan(inside ? { x: 0, y: 0 } : { x: s.thick % 2 ? 900 : -900, y: s.thick > 0 ? 450 : -450 })
    setSay(null)
  }

  const photo = () => {
    click()
    setFlash(true)
    setTimeout(() => setFlash(false), 160)
    const bad = (text: string) => { setSay({ ok: false, text }); thud(); if (strict) miss(text) }
    if (Math.hypot(pan.x, pan.y) > SAMPLE - 40) return bad('Only glass in the middle! Take the small lens, drag the picture until the sample is in the middle, then look closer.')
    if (at < slide.need) return bad('Too small. Turn a stronger lens into place.')
    if (blur > 0) return bad(off < 12 ? 'Nearly sharp! Turn the focus knob very slowly.' : 'Blurry! Turn the focus knob until the lines are sharp.')
    if (slide.must && !slide.must.at.some(([x, y]) => Math.hypot(near(pan.x - x, slide.must!.w), near(pan.y - y, slide.must!.h)) < reach * 0.75)) return bad(`Sharp! But something is missing. Drag the picture and look for: ${slide.find.toLowerCase()}.`)
    if (slide.id === 'pond' && !range(SWIMMERS).some((i) => { const s = swimmer(i, t); return Math.hypot(s.x - pan.x, s.y - pan.y) < reach * 0.85 })) return bad('Nobody is swimming here. Drag the picture and look for them!')
    cheer()
    setSay({ ok: true, text: slide.saw })
    const all = photos.includes(slide.id) ? photos : [...photos, slide.id]
    setPhotos(all)
    if (all.length >= goal && !won.current) {
      won.current = true
      setTimeout(onWin, only ? 1300 : 2600)
    }
  }
  const lift = (focus - 50) * -0.16 // the table goes up and down with the knob

  return (
    <div className="space-y-3">
      <Stage w={460} h={402} label="A microscope">
        <rect width={460} height={402} fill="#0f172a" />
        {/* what the eye sees */}
        <clipPath id={`${uid}-eye`}><circle cx={VIEW.x} cy={VIEW.y} r={VIEW.r} /></clipPath>
        <g {...slideDrag} role="img" aria-label={`${slide.name} at ${lens.x * 10} times. ${blur ? 'Blurry' : 'Sharp'}. Drag to move the slide.`}>
          <circle cx={VIEW.x} cy={VIEW.y} r={VIEW.r} fill={between ? '#020617' : '#f8fafc'} />
          {!between && <g clipPath={`url(#${uid}-eye)`}><g style={{ filter: blur ? `blur(${blur}px)` : undefined }}><g transform={`translate(${VIEW.x} ${VIEW.y}) scale(${lens.scale}) translate(${-pan.x} ${-pan.y})`}><Specimen id={slide.id} uid={uid} t={t} /></g></g></g>}
          {flash && <circle cx={VIEW.x} cy={VIEW.y} r={VIEW.r} fill="#fff" opacity="0.9" />}
          <circle cx={VIEW.x} cy={VIEW.y} r={VIEW.r} fill="none" stroke="#475569" strokeWidth="6" />
        </g>
        <Txt x={72} y={336} size={44} fill="#fde68a">{between ? '…' : `${lens.x * 10}×`}</Txt>
        <Txt x={72} y={368} size={19} fill="#cbd5e1">10 × {lens.x}</Txt>
        <g transform="translate(142 304) scale(1.05)"><rect width={134} height={42} rx={4} fill="#e0f2fe" opacity="0.9" /><rect x={46} y={4} width={42} height={34} fill="#fff" opacity="0.8" /><text x={67} y={31} fontSize="25" textAnchor="middle">{slide.emoji}</text></g>
        <Txt x={212} y={374} size={17} fill="#fff">slide</Txt>

        {/* the microscope */}
        <path d="M440 262Q470 150 398 62L380 78Q428 150 404 262Z" fill="#475569" /><rect x={300} y={262} width={150} height={16} rx={6} fill="#475569" />
        <rect x={352} y={8} width={32} height={62} rx={5} fill="#64748b" /><rect x={346} y={4} width={44} height={14} rx={5} fill="#94a3b8" />
        <circle cx={HEAD.x} cy={244} r={13} fill="#fde047" /><path d={`M${HEAD.x - 9} 240L${HEAD.x - 4} ${206 + lift}H${HEAD.x + 4}L${HEAD.x + 9} 240Z`} fill="#fde047" opacity="0.5" />
        <g transform={`translate(0 ${lift})`}><rect x={308} y={196} width={112} height={11} rx={3} fill="#94a3b8" /><rect x={336} y={190} width={64} height={6} fill="#bae6fd" /><circle cx={HEAD.x} cy={192} r={3.5} fill="#f472b6" /></g>
        <g {...wheel} tabIndex={0} role="slider" aria-label="Lens" aria-valuemin={0} aria-valuemax={2} aria-valuenow={at} aria-valuetext={`${lens.x} times`} onKeyDown={keys((n) => setLens(within(at + n, 0, 2)))}>
          <circle cx={HEAD.x} cy={HEAD.y} r={86} fill="#fff" opacity="0" />
          <g transform={`translate(${HEAD.x} ${HEAD.y})`}>
            <g style={{ transform: `rotate(${rot}deg)`, transition: held ? 'none' : 'transform 0.25s' }}>
              {LENSES.map((l, i) => { const long = 44 + i * 11; return (
                <g key={l.x} transform={`rotate(${-i * STEP})`}><rect x={-13} y={14} width={26} height={long} rx={4} fill="#cbd5e1" stroke="#1e293b" strokeWidth="2" /><rect x={-13} y={30} width={26} height={8} fill={l.ring} /><rect x={-8} y={14 + long} width={16} height={8} rx={2} fill="#64748b" /><Txt x={0} y={52} size={12} fill="#0f172a">{l.x}×</Txt></g>
              ) })}
            </g>
            <circle r={23} fill="#334155" stroke="#94a3b8" strokeWidth="4" />
          </g>
          {!used.lens && <text fontSize="28" textAnchor="middle" pointerEvents="none">👆<animateMotion dur="2.4s" repeatCount="indefinite" path={`M${HEAD.x + 62} ${HEAD.y + 74}Q${HEAD.x + 34} ${HEAD.y + 104} ${HEAD.x} ${HEAD.y + 104}`} /></text>}
        </g>

        {/* the focus knob */}
        <g {...knob} tabIndex={0} role="slider" aria-label="Focus" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(focus)} onKeyDown={keys(turnFocus)}>
          <circle cx={KNOB.x} cy={KNOB.y} r={58} fill="#1e293b" />
          <g transform={`translate(${KNOB.x} ${KNOB.y}) rotate(${focus * 9})`}><circle r={47} fill="#64748b" stroke="#cbd5e1" strokeWidth="3" />{range(24).map((i) => <path key={i} d="M0 -46V-38" stroke="#1e293b" strokeWidth="4" transform={`rotate(${i * 15})`} />)}<circle r={29} fill="#475569" /><circle cy={-19} r={7} fill="#fde047" /></g>
          <Txt x={KNOB.x} y={KNOB.y + 5} size={13} fill="#fff">FOCUS</Txt>
          {used.lens && !used.knob && <text fontSize="28" textAnchor="middle" pointerEvents="none">👆<animateMotion dur="2.6s" repeatCount="indefinite" path={`M${KNOB.x} ${KNOB.y - 28}A40 40 0 0 1 ${KNOB.x} ${KNOB.y + 52}`} /></text>}
        </g>
      </Stage>

      <p className="rounded-2xl bg-white px-4 py-2 text-lg font-bold text-slate-800">{slide.emoji} {slide.name}. 👀 Look for: {slide.find.toLowerCase()}</p>
      <button onClick={photo} className="min-h-14 w-full rounded-full bg-emerald-600 px-6 py-2 text-xl font-extrabold text-white shadow active:scale-95">📸 Take a photo</button>
      {say && <p role="status" className={`rounded-2xl bg-white px-4 py-2 text-lg font-bold ${say.ok ? 'text-emerald-700' : 'text-rose-700'}`}>{say.text}</p>}

      {!only && (
        <div className="rounded-2xl bg-white p-3">
          <p className="mb-2 text-lg font-extrabold text-slate-800">🗂️ {title}: {photos.length} of {tray.length}</p>
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="Slides">
            {tray.map((s) => (
              <button key={s.id} aria-pressed={s.id === slide.id} onClick={() => change(s)} className={`flex min-h-20 flex-col items-center justify-center rounded-2xl border-4 px-1 py-1 active:scale-95 ${s.id === slide.id ? 'border-fuchsia-600' : 'border-slate-200'} bg-white`}>
                {photos.includes(s.id) ? (
                  <svg viewBox="-40 -40 80 80" className="h-12 w-12" aria-hidden="true"><clipPath id={`${uid}-p-${s.id}`}><circle r={39} /></clipPath><g clipPath={`url(#${uid}-p-${s.id})`}><g transform={`scale(${s.need === 1 ? 0.24 : 0.5})`}><Specimen id={s.id} uid={`${uid}p`} t={3} /></g></g></svg>
                ) : <span className="text-3xl">{s.emoji}</span>}
                <span className="text-sm font-extrabold leading-tight text-slate-700">{photos.includes(s.id) ? '✅ ' : ''}{s.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
