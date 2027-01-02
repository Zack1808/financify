import { useSyncExternalStore } from 'react'

export const SMALL_SCREEN_QUERY = '(max-width: 639px)'

const subscribe = (onChange: () => void) => {
  if (typeof window.matchMedia !== 'function') return () => undefined
  const query = window.matchMedia(SMALL_SCREEN_QUERY)
  query.addEventListener('change', onChange)
  return () => {
    query.removeEventListener('change', onChange)
  }
}

const isSmallScreen = () =>
  typeof window.matchMedia === 'function' && window.matchMedia(SMALL_SCREEN_QUERY).matches

export const useSmallScreen = (): boolean =>
  useSyncExternalStore(subscribe, isSmallScreen, () => false)
