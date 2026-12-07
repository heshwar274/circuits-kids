import { useScreenTheme } from '../theme'

// the 🌙 / ☀️ button on the log-in, home and classes screens
export default function ThemeButton({ className = '' }: { className?: string }) {
  const { dark, toggle } = useScreenTheme()
  return (
    <button
      onClick={toggle}
      title={dark ? 'Light theme' : 'Dark theme'}
      aria-label={dark ? 'Switch to the light theme' : 'Switch to the dark theme'}
      className={`flex h-11 w-11 items-center justify-center rounded-full bg-white text-2xl shadow transition hover:scale-110 ${className}`}
    >
      {dark ? '☀️' : '🌙'}
    </button>
  )
}
