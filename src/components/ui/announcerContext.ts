import { createContext, useContext } from 'react'

export type Politeness = 'polite' | 'assertive'

export type Announce = (message: string, politeness?: Politeness) => void

export const AnnouncerContext = createContext<Announce | null>(null)

export const useAnnounce = (): Announce => {
  const announce = useContext(AnnouncerContext)
  if (!announce) {
    throw new Error('useAnnounce needs a LiveAnnouncerProvider above it in the tree')
  }
  return announce
}
