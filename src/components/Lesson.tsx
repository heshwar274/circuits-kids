import { useState } from 'react'
import Mascot from './Mascot'
import type { LessonData, Slide } from '../missions'

// the loop the electrons run around
const LOOP_PATH = 'M 50 40 H 250 V 130 H 50 Z'

const SCENES: Record<Slide['scene'], { dots: number; dur: number; resistor: boolean; burnt: boolean }> = {
  loop: { dots: 8, dur: 4, resistor: false, burnt: false },
  resistor: { dots: 4, dur: 8, resistor: true, burnt: false },
  burnt: { dots: 16, dur: 1.5, resistor: false, burnt: true },
  ohm: { dots: 3, dur: 9, resistor: true, burnt: false },
}

function FlowScene({ scene }: { scene: Slide['scene'] }) {
  const s = SCENES[scene]
  return (
    <svg viewBox="0 0 300 170" className="mx-auto h-48 w-full max-w-sm">
      {/* wire */}
      <path d={LOOP_PATH} fill="none" stroke="#1f2937" strokeWidth="10" strokeLinejoin="round" />
      <path d={LOOP_PATH} fill="none" stroke="#86efac" strokeWidth="6" strokeLinejoin="round" />

      {/* battery */}
      <rect x="34" y="62" width="32" height="46" rx="8" fill="#f59e0b" stroke="#1f2937" strokeWidth="3" />
      <text x="50" y="82" fontSize="14" fontWeight="bold" textAnchor="middle" fill="#1f2937">+</text>
      <text x="50" y="102" fontSize="16" fontWeight="bold" textAnchor="middle" fill="#1f2937">−</text>

      {/* resistor */}
      {s.resistor && (
        <>
          <rect x="116" y="117" width="68" height="26" rx="13" fill="#fde68a" stroke="#1f2937" strokeWidth="3" />
          <rect x="132" y="118.5" width="6" height="23" fill="#dc2626" />
          <rect x="144" y="118.5" width="6" height="23" fill="#dc2626" />
          <rect x="156" y="118.5" width="6" height="23" fill="#92400e" />
        </>
      )}

      {/* bulb */}
      <circle
        cx="150"
        cy="40"
        r="20"
        fill={s.burnt ? '#4b5563' : '#fde047'}
        stroke="#1f2937"
        strokeWidth="3"
      />
      {s.burnt ? (
        <text x="150" y="48" fontSize="26" textAnchor="middle">
          💥
          <animate attributeName="opacity" values="1;0.3;1" dur="0.6s" repeatCount="indefinite" />
        </text>
      ) : (
        <circle cx="150" cy="40" r="30" fill="#fde047" opacity="0.3">
          <animate attributeName="opacity" values="0.15;0.4;0.15" dur="1.2s" repeatCount="indefinite" />
        </circle>
      )}

      {/* the electrons */}
      {Array.from({ length: s.dots }).map((_, i) => (
        <circle key={i} r="5" fill="#fde047" stroke="#f59e0b" strokeWidth="1.5">
          <animateMotion
            dur={`${s.dur}s`}
            repeatCount="indefinite"
            begin={`-${(i * s.dur) / s.dots}s`}
            path={LOOP_PATH}
          />
        </circle>
      ))}
    </svg>
  )
}

type LessonProps = {
  lesson: LessonData
  onNext?: () => void // missing on the last mission
  onFreeBuild: () => void
  onExit: () => void
}

export default function Lesson({ lesson, onNext, onFreeBuild, onExit }: LessonProps) {
  const [index, setIndex] = useState(0)
  const slide = lesson.slides[index]
  const isLast = index === lesson.slides.length - 1

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-sky-900/60 p-4">
      <div className="w-full max-w-2xl rounded-3xl border-4 border-yellow-300 bg-white p-6 shadow-2xl">
        <p className="text-center text-sm font-extrabold uppercase tracking-wide text-amber-600">
          🎓 {lesson.title}
        </p>

        <div key={index} className="mt-3 flex flex-col items-center">
          <FlowScene scene={slide.scene} />
          <h2 className="mt-2 text-2xl font-extrabold text-sky-700">{slide.title}</h2>
          {slide.formula && (
            <p className="mt-2 rounded-full bg-yellow-100 px-5 py-1 text-xl font-extrabold text-amber-700">
              {slide.formula}
            </p>
          )}
          <div className="mt-3 flex items-end gap-2">
            <Mascot happy />
            <p className="max-w-md rounded-2xl rounded-bl-none border-4 border-sky-300 bg-sky-50 px-4 py-3 text-lg font-bold text-slate-700">
              {slide.text}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <button
            onClick={() => setIndex(index - 1)}
            disabled={index === 0}
            className="rounded-full bg-slate-200 px-5 py-2 font-extrabold text-slate-600 hover:bg-slate-300 disabled:opacity-30"
          >
            ← Back
          </button>

          <div className="flex gap-2">
            {lesson.slides.map((_, i) => (
              <span
                key={i}
                className={`h-3 w-3 rounded-full ${i === index ? 'bg-sky-500' : 'bg-sky-200'}`}
              />
            ))}
          </div>

          <button
            onClick={() => setIndex(index + 1)}
            disabled={isLast}
            className="rounded-full bg-green-500 px-6 py-3 text-lg font-extrabold text-white shadow hover:bg-green-400 disabled:opacity-30"
          >
            Next →
          </button>
        </div>

        {/* choices after the last slide */}
        {isLast && (
          <div className="mt-5 flex flex-wrap justify-center gap-3 border-t-4 border-dashed border-sky-100 pt-4">
            <button
              onClick={onExit}
              className="rounded-full bg-slate-200 px-5 py-3 font-extrabold text-slate-700 shadow hover:bg-slate-300"
            >
              🏠 Exit
            </button>
            <button
              onClick={onFreeBuild}
              className="rounded-full bg-violet-500 px-5 py-3 font-extrabold text-white shadow hover:bg-violet-400"
            >
              🎨 Free Build
            </button>
            {onNext && (
              <button
                onClick={onNext}
                className="rounded-full bg-green-500 px-6 py-3 font-extrabold text-white shadow hover:bg-green-400"
              >
                Next mission ➜
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}