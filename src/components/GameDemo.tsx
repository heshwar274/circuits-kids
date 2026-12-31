import { lazy, Suspense } from 'react'
import type { Module } from '../modules/types'

const ModulePage = lazy(() => import('../modules/ModulePage'))

// 📽️ A chapter game as the students see it, but every level is open and nothing is saved
export default function GameDemo({ module: m, level, exitLabel = '⬅ Back to my page', onClose }: { module: Module; level: number; exitLabel?: string; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-sky-100">
      <Suspense fallback={<p className="p-8 text-center text-xl font-extrabold text-sky-700">Opening the chapter…</p>}>
        <ModulePage module={m} player="" demo={{ level }} exitLabel={exitLabel} onExit={onClose} />
      </Suspense>
    </div>
  )
}
