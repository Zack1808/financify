import { describe, expect, it } from 'vitest'

import { nextOccurrence, occurrence } from './recurring'

describe('occurence', () => {
  it('keeps monthly rules on the same day, or the last day of shorter months', () => {
    expect(occurrence('2026-01-31', 'monthly', 1)).toBe('2026-02-28')
    expect(occurrence('2026-01-31', 'monthly', 2)).toBe('2026-03-31')
    expect(occurrence('2026-11-15', 'monthly', 2)).toBe('2027-01-15')
  })

  it('adds weeks and years', () => {
    expect(occurrence('2026-12-28', 'weekly', 1)).toBe('2027-01-04')
    expect(occurrence('2024-02-29', 'yearly', 1)).toBe('2025-02-28')
    expect(occurrence('2024-02-29', 'yearly', 4)).toBe('2028-02-29')
  })
})

describe('nextOccurrence', () => {
  const rent = {
    starts_on: '2026-01-31',
    frequency: 'monthly' as const,
    ends_on: null,
    added_through: null,
  }

  it('finds the next date from today', () => {
    expect(nextOccurrence(rent, '2026-12-07')).toBe('2026-12-31')
    expect(nextOccurrence({ ...rent, starts_on: '2027-03-01' }, '2026-12-07')).toBe('2027-03-01')
  })

  it('counts today until it has been added', () => {
    expect(nextOccurrence(rent, '2026-12-31')).toBe('2026-12-31')
    expect(nextOccurrence({ ...rent, added_through: '2026-12-31' }, '2026-12-31')).toBe(
      '2027-01-31',
    )
  })

  it('returns null once the rule has ended', () => {
    expect(nextOccurrence({ ...rent, ends_on: '2026-11-30' }, '2026-12-07')).toBeNull()
  })
})
