import { Component } from 'react'
import type { ReactNode } from 'react'
import Mascot from './Mascot'
import { useScreenTheme } from '../theme'

// ======================================================================
// 🔧 The crash screen. When a page or a game breaks, the student sees Volt and a way back, not an empty white page.
// (It catches errors while drawing a page. An error inside a click or a timer does not empty the page, so it is not shown.)
// ======================================================================

type Crash = { text: string; at: string }
type Props = {
  children: ReactNode
  small?: boolean // only this part of the page broke
  onRetry?: () => void // before the page is drawn again
  onHome?: () => void // left out on the pages for grown-ups: there the second button opens the page again
  homeLabel?: string
}

// part of the website did not arrive (no internet, or a new version came out while the page was open)
const NOT_LOADED = /dynamically imported module|importing a module script|unable to preload/i

const words = (error: unknown) => {
  try {
    return (error instanceof Error ? `${error.name}: ${error.message}` : String(error)).slice(0, 300)
  } catch {
    return 'Unknown error'
  }
}

type ScreenProps = { crash: Crash; again: boolean; small?: boolean; adults: boolean; homeLabel: string; onRetry: () => void; onHome: () => void }
function CrashScreen({ crash, again, small, adults, homeLabel, onRetry, onHome }: ScreenProps) {
  const dark = useScreenTheme((s) => s.dark)
  const notLoaded = NOT_LOADED.test(crash.text)
  const card = (
    <div role="alert" className="mx-auto flex w-full max-w-lg flex-col items-center rounded-3xl bg-white p-6 text-center shadow-lg">
      <Mascot />
      <h1 className="mt-3 text-2xl font-extrabold text-sky-800">{notLoaded ? 'This page did not load' : 'Oops! Something broke'}</h1>
      <p className="mt-2 text-lg font-bold text-slate-700">
        {notLoaded ? 'Check the internet. Then try again.' : adults ? 'Saved work is safe. Try again, or open the page again.' : again ? 'It broke again. Go back, and tell your teacher.' : 'It is not your fault. Your stars are safe.'}
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <button onClick={onRetry} className="min-h-12 rounded-full bg-sky-600 px-6 py-2 text-lg font-extrabold text-white shadow active:scale-95">
          🔁 Try again
        </button>
        <button onClick={onHome} className="min-h-12 rounded-full border-2 border-slate-300 bg-white px-6 py-2 text-lg font-extrabold text-slate-700 active:scale-95">
          {homeLabel}
        </button>
      </div>
      <details className="mt-5 w-full text-left text-sm font-bold text-slate-500">
        <summary className="min-h-8 cursor-pointer text-center">For grown-ups</summary>
        <p className="mt-2 break-words">{crash.text}</p>
        <p>{window.location.pathname} · {crash.at}</p>
      </details>
    </div>
  )
  if (small) return card
  return <div className={`flex h-dvh overflow-y-auto bg-sky-100 p-4 ${dark ? 'screen-dark' : ''}`}><div className="m-auto w-full">{card}</div></div>
}

export default class CrashGuard extends Component<Props, { crash: Crash | null; tries: number }> {
  state = { crash: null as Crash | null, tries: 0 }

  static getDerivedStateFromError(error: unknown) {
    return { crash: { text: words(error), at: new Date().toLocaleString() } }
  }

  retry = () => {
    const { crash, tries } = this.state
    if (crash && NOT_LOADED.test(crash.text)) return window.location.reload() // (a part that failed to load stays failed until then)
    this.props.onRetry?.()
    this.setState({ crash: null, tries: tries + 1 })
  }

  home = () => {
    const { onHome } = this.props
    if (!onHome) return window.location.reload()
    onHome()
    this.setState({ crash: null, tries: 0 })
  }

  render() {
    const { crash, tries } = this.state
    const { children, small, onHome, homeLabel } = this.props
    if (!crash) return children
    return <CrashScreen crash={crash} again={tries > 0} small={small} adults={!onHome} homeLabel={homeLabel ?? (onHome ? '🏠 Go home' : '🔄 Open the page again')} onRetry={this.retry} onHome={this.home} />
  }
}
