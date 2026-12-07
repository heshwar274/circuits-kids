import { create } from 'zustand'

// Light or dark look for the screens around the board (log in, home, classes).
// The board has its own 🌙 switch; this one is remembered separately.
const KEY = 'screen-theme'

type ScreenTheme = { dark: boolean; toggle: () => void }

export const useScreenTheme = create<ScreenTheme>((set, get) => ({
  dark: localStorage.getItem(KEY) === 'dark',
  toggle: () => {
    const dark = !get().dark
    localStorage.setItem(KEY, dark ? 'dark' : 'light')
    set({ dark })
  },
}))
