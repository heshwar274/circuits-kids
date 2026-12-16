import { useState } from 'react'
import { chapterItems } from '../badges'
import { CHAPTERS } from '../path'
import MissionDemo from './MissionDemo'
import type { DemoMode } from './MissionDemo'
import { Popup, btnMain, btnSoft, input } from './staff'

// 🔧 The teacher picks any mission to show to the class (also ones that are not open for it yet)
export default function MissionPicker({ onClose }: { onClose: () => void }) {
  const [find, setFind] = useState('')
  const [show, setShow] = useState<{ id: string; mode: DemoMode } | null>(null)
  const words = find.trim().toLowerCase()

  const chapters = CHAPTERS.map((ch, ci) => ({
    ch,
    missions: chapterItems(ci).filter((p) => p.kind === 'mission' && (!words || `${p.title} ${ch.title}`.toLowerCase().includes(words))),
  })).filter((c) => c.missions.length)

  return (
    <>
      <Popup title="🔧 Show a mission" onClose={onClose}>
        <p className="mb-3 text-sm font-semibold text-slate-500">
          Show any mission on the projector. <b>🔨 Build</b> starts like the students’ version and you build it step by step. <b>✨ Finished</b> has the parts, wires and
          code ready: press Start and explain. Nothing is saved, and it does not open the mission for your class.
        </p>
        <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="🔎 Find a mission, e.g. traffic" aria-label="Find a mission" className={`${input} mb-3 w-full`} />
        <div className="space-y-2">
          {chapters.map(({ ch, missions }) => (
            <details key={`${ch.from}${words ? 'found' : ''}`} open={!!words} className="rounded-xl p-3 ring-1 ring-slate-200">
              <summary className="cursor-pointer font-extrabold text-slate-800">
                {ch.emoji} {ch.title} <span className="text-sm text-slate-500">{missions.length} mission{missions.length === 1 ? '' : 's'}</span>
              </summary>
              <div className="mt-2 divide-y divide-slate-100">
                {missions.map((p) => (
                  <div key={p.id} className="flex flex-wrap items-center gap-2 py-2">
                    <p className="mr-auto font-bold text-slate-800">{p.title}</p>
                    <button onClick={() => setShow({ id: p.id, mode: 'build' })} className={btnSoft}>
                      🔨 Build
                    </button>
                    <button onClick={() => setShow({ id: p.id, mode: 'finished' })} className={btnMain}>
                      ✨ Finished
                    </button>
                  </div>
                ))}
              </div>
            </details>
          ))}
          {!chapters.length && <p className="py-4 text-center font-bold text-slate-500">No mission found. Try another word.</p>}
        </div>
      </Popup>
      {show && <MissionDemo id={show.id} mode={show.mode} exitLabel="← Back to the missions" onClose={() => setShow(null)} />}
    </>
  )
}
