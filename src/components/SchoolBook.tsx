import ThemeButton from './ThemeButton'
import { useScreenTheme } from '../theme'

// 📖 School book: empty for now. Later: board → class → chapter → missions.
export default function SchoolBook({ onHome }: { onHome: () => void }) {
  const dark = useScreenTheme((s) => s.dark)
  return (
    <div className={`h-dvh overflow-y-auto bg-sky-100 px-4 py-6 sm:px-6 sm:py-8 ${dark ? 'screen-dark' : ''}`}>
      <div className="mx-auto flex max-w-4xl flex-col items-center">
        <div className="flex w-full items-center justify-between">
          <button onClick={onHome} className="rounded-full bg-white px-4 py-2 font-extrabold text-slate-600 shadow hover:bg-slate-100">
            ⬅ Home
          </button>
          <ThemeButton />
        </div>
        <h1 className="text-center text-4xl font-extrabold text-sky-700">📖 My school book</h1>
      </div>
    </div>
  )
}
