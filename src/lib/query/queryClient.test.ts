import { describe, it, expect } from 'vitest'

import { createQueryClient, retryDelay, shouldRetry } from './queryClient'

describe('shouldRetry', () => {
  it('retries network errors and server errors', () => {
    expect(shouldRetry(0, new TypeError('Failed to fetch'))).toBe(true)
    expect(shouldRetry(0, { status: 500 })).toBe(true)
    expect(shouldRetry(1, { status: 503 })).toBe(true)
  })

  it('retries timeouts and rate limits', () => {
    expect(shouldRetry(0, { status: 408 })).toBe(true)
    expect(shouldRetry(0, { status: 429 })).toBe(true)
  })

  it('never retries client errors such as bad input or no permissions', () => {
    for (const status of [400, 401, 403, 404, 406, 409, 422]) {
      expect(shouldRetry(0, { status })).toBe(false)
    }
  })

  it('gives up after two retries', () => {
    expect(shouldRetry(2, { status: 500 })).toBe(false)
    expect(shouldRetry(2, new Error('offline'))).toBe(false)
  })

  it('treats errors without a numeric status as network errors', () => {
    expect(shouldRetry(0, null)).toBe(true)
    expect(shouldRetry(0, { status: '500' })).toBe(true)
  })
})

describe('retryDelay', () => {
  it('doubles the wait and caps it at ten seconds', () => {
    expect([0, 1, 2, 3, 4, 10].map(retryDelay)).toEqual([1000, 2000, 4000, 8000, 10_000, 10_000])
  })
})

describe('createQueryClient', () => {
  it('uses the app defaults', () => {
    const { queries, mutations } = createQueryClient().getDefaultOptions()

    expect(queries?.staleTime).toBe(30_000)
    expect(queries?.gcTime).toBe(300_000)
    expect(queries?.retry).toBe(shouldRetry)
    expect(mutations?.retry).toBe(false)
  })

  it('creates a separate cache each time', () => {
    expect(createQueryClient().getQueryCache()).not.toBe(createQueryClient().getQueryCache())
  })
})
