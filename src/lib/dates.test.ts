import { describe, expect, it } from 'vitest'

import { currentMonth, formatMonth, monthRange, shiftMonth, todayISO } from './dates'

describe('dates', () => {
  it('formats today in local time', () => {
    expect(todayISO(new Date(2026, 11, 3, 23, 30))).toBe('2026-12-03')
    expect(currentMonth(new Date(2026, 0, 31))).toBe('2026-01')
  })

  it('shifts months across year boundaries', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
    expect(shiftMonth('2026-01', -1)).toBe('2025-12')
    expect(shiftMonth('2026-06', -18)).toBe('2024-12')
  })

  it('gives a half-open range for a month', () => {
    expect(monthRange('2026-12')).toEqual({ from: '2026-12-01', to: '2027-01-01' })
  })

  it('names months per language', () => {
    expect(formatMonth('2026-12', 'en')).toBe('December 2026')
    expect(formatMonth('2026-12', 'de')).toBe('Dezember 2026')
  })
})
