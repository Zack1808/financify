import { describe, it, expect } from 'vitest'

import {
  addMinor,
  allocateMinor,
  currencyDecimals,
  currencySymbolPosition,
  formatAmount,
  formatMoney,
  fromMinor,
  multiplyMinor,
  parseMoney,
  percentOfMinor,
  subtractMinor,
  toMinor,
} from './money'

const plain = (text: string) => text.replace(/[\u00a0\u202f]/g, ' ')

describe('minor unit maths', () => {
  it('add, and subtracts without floating-point errors', () => {
    expect(addMinor(10, 20)).toBe(30)
    expect(addMinor(1999, 1, -500)).toBe(1500)
    expect(subtractMinor(1000, 1999)).toBe(-999)
  })

  it('refuses amounts that are not whole minor numbers', () => {
    expect(() => addMinor(0.1, 0.2)).toThrow(RangeError)
    expect(() => subtractMinor(Number.MAX_SAFE_INTEGER + 2, 1)).toThrow(RangeError)
  })

  it('multiplies and rounds half away from zero', () => {
    expect(multiplyMinor(1000, 3)).toBe(3000)
    expect(multiplyMinor(5, 0.5)).toBe(3)
    expect(multiplyMinor(-5, 0.5)).toBe(-3)
    expect(percentOfMinor(1999, 20)).toBe(400)
  })

  it('splits an amount so the parts always add up to the total', () => {
    expect(allocateMinor(1000, [1, 1, 1])).toEqual([334, 333, 333])
    expect(allocateMinor(100, [50, 30, 20])).toEqual([50, 30, 20])
    expect(allocateMinor(-1000, [1, 1, 1])).toEqual([-334, -333, -333])
    expect(allocateMinor(5, [1, 0, 1])).toEqual([3, 0, 2])
    const parts = allocateMinor(123457, [3, 7, 11, 13])
    expect(parts.reduce((sum, part) => sum + part, 0)).toBe(123457)
  })

  it('refuses ratios it cannot split by', () => {
    expect(() => allocateMinor(100, [])).toThrow(RangeError)
    expect(() => allocateMinor(100, [0, 0])).toThrow(RangeError)
    expect(() => allocateMinor(100, [2, -1])).toThrow(RangeError)
  })
})

describe('currencies', () => {
  it('knows how many decimals a currency has', () => {
    expect(currencyDecimals('EUR')).toBe(2)
    expect(currencyDecimals('JPY')).toBe(0)
    expect(currencyDecimals('KWD')).toBe(3)
  })

  it('converts between decimal amounts and minor units', () => {
    expect(toMinor(12.34, 'EUR')).toBe(1234)
    expect(toMinor(1.005, 'EUR')).toBe(101)
    expect(toMinor(0.1 + 0.2, 'EUR')).toBe(30)
    expect(toMinor(1500, 'JPY')).toBe(1500)
    expect(fromMinor(1234, 'EUR')).toBe(12.34)
    expect(fromMinor(1234, 'KWD')).toBe(1.234)
  })

  it('knows where the locale puts the symbol', () => {
    expect(currencySymbolPosition('EUR', 'hr')).toBe('after')
    expect(currencySymbolPosition('USD', 'en-US')).toBe('before')
  })
})

describe('formatMoney', () => {
  it.each([
    [123456, 'EUR', 'hr', '1.234,56 €'],
    [123456, 'EUR', 'de-DE', '1.234,56 €'],
    [123456, 'USD', 'en-US', '$1,234.56'],
    [123456, 'GBP', 'en-GB', '£1,234.56'],
    [1500, 'JPY', 'en-US', '¥1,500'],
    [-4218, 'EUR', 'en-IE', '-€42.18'],
  ])('formats %s %s in %s as %s', (value, currency, locale, expected) => {
    expect(plain(formatMoney(value, currency, locale))).toBe(expected)
  })

  it('can always show the sign and use the currency code', () => {
    expect(plain(formatMoney(245000, 'EUR', 'en-IE', { signDisplay: 'always' }))).toBe('+€2,450.00')
    expect(plain(formatMoney(1000, 'EUR', 'en-US', { currencyDisplay: 'code' }))).toBe('EUR 10.00')
  })

  it('formats amounts for an input without the symbol', () => {
    expect(plain(formatAmount(123456, 'EUR', 'hr'))).toBe('1.234,56')
    expect(formatAmount(5, 'USD', 'en-US')).toBe('0.05')
  })
})

describe('parseMoney', () => {
  it.each([
    ['1.234,56 €', 'EUR', 'hr', 123456],
    ['1234,56', 'EUR', 'hr', 123456],
    ['1.234', 'EUR', 'hr', 123400],
    ['12,5', 'EUR', 'hr', 1250],
    ['12.5', 'EUR', 'hr', 1250],
    ['0,05', 'EUR', 'de-DE', 5],
    ['$1,234.56', 'USD', 'en-US', 123456],
    ['1234.5', 'USD', 'en-US', 123450],
    ['1,234', 'USD', 'en-US', 123400],
    ['EUR 10', 'EUR', 'en-IE', 1000],
    ['-42,18', 'EUR', 'hr', -4218],
    ['\u221242,18 €', 'EUR', 'hr', -4218],
    ['1 500', 'JPY', 'en-US', 1500],
    ['1.234', 'KWD', 'en-US', 1234],
    ["1'234.50", 'CHF', 'de-CH', 123450],
  ])('reads %j (%s, %s) as %s', (input, currency, locale, expected) => {
    expect(parseMoney(input, currency, locale)).toBe(expected)
  })

  it.each([
    ['', 'EUR', 'hr'],
    ['abc', 'EUR', 'hr'],
    ['12,345', 'EUR', 'hr'],
    ['1,23', 'USD', 'en-US'],
    ['1.2.3', 'EUR', 'hr'],
    ['12.50', 'JPY', 'en-US'],
    ['--5', 'EUR', 'hr'],
    ['5-', 'EUR', 'hr'],
  ])('rejects %j (%s %s)', (input, currency, locale) => {
    expect(parseMoney(input, currency, locale)).toBeNull()
  })

  it('reads back what formatMoney wrote', () => {
    for (const [currency, locale] of [
      ['EUR', 'hr'],
      ['EUR', 'de-DE'],
      ['USD', 'en-US'],
      ['JPY', 'ja-JP'],
    ] as const) {
      for (const value of [0, 5, 99, 123456, -987654321]) {
        expect(parseMoney(formatMoney(value, currency, locale), currency, locale)).toBe(value)
      }
    }
  })
})
