import { describe, expect, it } from 'vitest'
import { formatMoney, splitByPercent, toCents } from './money'

describe('toCents', () => {
  it('converts decimal strings, including comma decimals', () => {
    expect(toCents('12.34')).toBe(1234)
    expect(toCents('12,34')).toBe(1234)
    expect(toCents(0.1 + 0.2)).toBe(30)
  })

  it('rejects invalid input', () => {
    expect(() => toCents('abc')).toThrow()
  })
})

describe('formatMoney', () => {
  it('formats euros per locale', () => {
    expect(formatMoney(123456, 'EUR', 'en')).toBe('€1,234.56')
    expect(formatMoney(123456, 'EUR', 'de')).toMatch(/1\.234,56\s€/)
  })
})

describe('splitByPercent', () => {
  it('splits a paycheck 50/30/20 without losing cents', () => {
    const parts = splitByPercent(100001, [50, 30, 20])
    expect(parts.reduce((a, b) => a + b, 0)).toBe(100001)
    expect(parts).toEqual([50001, 30000, 20000])
  })

  it('requires percentages to add up to 100', () => {
    expect(() => splitByPercent(1000, [50, 30])).toThrow()
  })
})
