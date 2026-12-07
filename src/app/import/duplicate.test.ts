import { describe, expect, it } from 'vitest'

import { dateRange, splitDuplicates } from './duplicate'

const coffee = { occurred_on: '2026-12-04', amount_cents: -320 }
const salary = { occurred_on: '2026-12-01', amount_cents: 210000 }

describe('splitDuplicates', () => {
  it('skips rows that are already saved', () => {
    const { fresh, duplicates } = splitDuplicates([coffee, salary], [salary])
    expect(fresh).toEqual([coffee])
    expect(duplicates).toEqual([salary])
  })

  it('counts matches, so repeated purchases on one day are kept', () => {
    const { fresh, duplicates } = splitDuplicates([coffee, { ...coffee }], [coffee])
    expect(fresh).toHaveLength(1)
    expect(duplicates).toHaveLength(1)
  })

  it('imports everything into an empty account', () => {
    expect(splitDuplicates([coffee, salary], []).fresh).toHaveLength(2)
  })
})

describe('dateRange', () => {
  it('finds the first and last  date', () => {
    expect(dateRange([coffee, salary])).toEqual({ from: '2026-12-01', to: '2026-12-04' })
    expect(dateRange([])).toBeNull()
  })
})
