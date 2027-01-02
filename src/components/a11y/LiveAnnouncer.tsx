import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnnouncerContext, type Announce, type Politeness } from './announcerContext'

const ANNOUNCE_DELAY_MS = 50
const CLEAR_AFTER_MS = 7000

export const LiveAnnouncerProvider = ({ children }: { children: ReactNode }) => {
  const [messages, setMessages] = useState<Record<Politeness, string>>({
    polite: '',
    assertive: '',
  })
  const timers = useRef<number[]>([])

  useEffect(
    () => () => {
      timers.current.forEach((timer) => {
        window.clearTimeout(timer)
      })
    },
    [],
  )

  const announce = useCallback<Announce>((message, politeness = 'polite') => {
    setMessages((current) => ({ ...current, [politeness]: '' }))
    timers.current.push(
      window.setTimeout(() => {
        setMessages((current) => ({ ...current, [politeness]: message }))
      }, ANNOUNCE_DELAY_MS),
      window.setTimeout(() => {
        setMessages((current) =>
          current[politeness] === message ? { ...current, [politeness]: '' } : current,
        )
      }, ANNOUNCE_DELAY_MS + CLEAR_AFTER_MS),
    )
  }, [])

  return (
    <AnnouncerContext value={announce}>
      {children}
      <div className="sr-only">
        <div aria-live="polite" aria-atomic="true" data-testid="announcer-polite">
          {messages.polite}
        </div>
        <div aria-live="assertive" aria-atomic="true" data-testid="announcer-assertive">
          {messages.assertive}
        </div>
      </div>
    </AnnouncerContext>
  )
}
