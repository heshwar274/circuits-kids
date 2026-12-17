import { useEffect, useState } from 'react'

// true while a CSS media query matches (updates when the phone turns or the window resizes)
function useMedia(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = () => setMatches(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [query])
  return matches
}

// a phone held upright: narrow screen (the same size where Tailwind's md: starts)
export const usePhone = () => useMedia('(max-width: 767px)')

// a phone turned sideways: very little height
export const useShortScreen = () => useMedia('(max-height: 500px)')

// the main pointer is a finger (phones and tablets)
export const useTouchScreen = () => useMedia('(pointer: coarse)')
