import { QueryClient } from '@tanstack/react-query'

const MAX_RETRIES = 2

const statusOf = (error: unknown): number | undefined => {
  if (typeof error !== 'object' || error === null) return undefined
  const { status } = error as { status?: unknown }
  return typeof status === 'number' ? status : undefined
}

export const shouldRetry = (failureCount: number, error: unknown): boolean => {
  if (failureCount >= MAX_RETRIES) return false
  const status = statusOf(error)
  if (status === undefined) return true
  return status === 408 || status === 429 || status >= 500
}

export const retryDelay = (attemptIndex: number): number =>
  Math.min(1000 * 2 ** attemptIndex, 10_000)

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        retry: shouldRetry,
        retryDelay,
        refetchOnWindowFocus: true,
      },
      mutations: {
        retry: false,
      },
    },
  })
