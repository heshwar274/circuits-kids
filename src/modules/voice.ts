import { useCallback, useEffect, useRef, useState } from 'react'
import { canSpeak, narrate, splitSentences } from '../narrator'

// 🗣️ Many students do not read: they start playing. So the important lines are also spoken.
const isMuted = () => localStorage.getItem('sound-muted') === 'yes'

// say something out loud; a new line stops the old one
export function useVoice() {
  const stop = useRef<(() => void) | null>(null)
  const [quiet, setQuiet] = useState(isMuted)
  useEffect(() => () => stop.current?.(), [])
  const say = (text: string, onEnd: () => void = () => {}) => {
    stop.current?.()
    stop.current = null
    if (!canSpeak || quiet) return onEnd()
    stop.current = narrate(splitSentences(text), 0, false, () => {}, onEnd, 'skip')
  }
  // for moving pictures: tells how long each sentence takes. Without sound, each gets the time to read it.
  const tell = useCallback((sentences: string[], onLength: (i: number, seconds: number) => void, onEnd: () => void) => {
    stop.current?.()
    stop.current = narrate(sentences, 0, isMuted(), () => {}, onEnd, 'show', onLength)
  }, [])
  const toggle = () => {
    stop.current?.()
    const next = !quiet
    localStorage.setItem('sound-muted', next ? 'yes' : 'no')
    setQuiet(next)
  }
  return { say, tell, quiet, toggle }
}

// say the task aloud when it appears
export function useSaid(text: string) {
  const { say } = useVoice()
  useEffect(() => say(text), [text]) // eslint-disable-line react-hooks/exhaustive-deps
}
