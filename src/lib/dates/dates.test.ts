import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  addMonthsIso,
  dateInputFormat,
  firstDayOfWeek,
  formatDate,
  formatDateInput,
  formatMonth,
  fromIsoDate,
  isInRange,
  isIsoDate,
  lastMonth,
  monthNames,
  monthRange,
  parseDateInput,
  previousMonth,
  toIsoDate,
  todayIso,
  weekdayNames,
  yearRange,
} from './dates'

describe('ISO dates', () => {
  it('turns a local Date into YYYY-MM-DD and back', () => {
    const date = new Date(2026, 0, 5, 23, 30)
    expect(toIsoDate(date)).toBe('2026-01-05')
    expect(fromIsoDate('2026-01-05')).toEqual(new Date(2026, 0, 5))
    expect(todayIso(date)).toBe('2026-01-05')
  })

  it('accepts only real dates', () => {
    expect(isIsoDate('2028-02-29')).toBe(true)
    expect(isIsoDate('2026-02-29')).toBe(false)
    expect(isIsoDate('2026-1-5')).toBe(false)
    expect(isIsoDate('05.01.2026')).toBe(false)
    expect(() => fromIsoDate('2026-13-01')).toThrow(RangeError)
  })

  it('uses today when no date is given', () => {
    expect(todayIso()).toBe(toIsoDate(new Date()))
  })
})

describe('ranges', () => {
  it('covers the whole montH', () => {
    expect(monthRange('2026-02-14')).toEqual({ start: '2026-02-01', end: '2026-02-28' })
    expect(monthRange('2028-02-14')).toEqual({ start: '2028-02-01', end: '2028-02-29' })
  })

  it('covers the last months up to and including this one', () => {
    expect(lastMonth('2026-03-14', 3)).toEqual({ start: '2026-01-01', end: '2026-03-31' })
    expect(lastMonth('2026-01-31', 2)).toEqual({ start: '2025-12-01', end: '2026-01-31' })
    expect(() => lastMonth('2026-01-01', 0)).toThrow(RangeError)
    expect(() => lastMonth('2026-01-01', 1.5)).toThrow(RangeError)
  })

  it('finds the previous mont and the year', () => {
    expect(previousMonth('2026-01-15')).toEqual({ start: '2025-12-01', end: '2025-12-31' })
    expect(yearRange('2026-06-01')).toEqual({ start: '2026-01-01', end: '2026-12-31' })
  })

  it('adds months without running past the month end', () => {
    expect(addMonthsIso('2026-01-31', 1)).toBe('2026-02-28')
    expect(addMonthsIso('2026-03-15', -3)).toBe('2025-12-15')
  })

  it('tells wheter a date is in a range, both ends includes', () => {
    const range = { start: '2026-01-01', end: '2026-01-31' }
    expect(isInRange('2026-01-01', range)).toBe(true)
    expect(isInRange('2026-01-31', range)).toBe(true)
    expect(isInRange('2026-02-01', range)).toBe(false)
  })
})

describe('week start', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('starts on Monday in Europe, Sunday in the US and Saturday in Egypt', () => {
    expect(firstDayOfWeek('hr')).toBe(1)
    expect(firstDayOfWeek('de-DE')).toBe(1)
    expect(firstDayOfWeek('en-GB')).toBe(1)
    expect(firstDayOfWeek('en-US')).toBe(0)
    expect(firstDayOfWeek('en')).toBe(0)
    expect(firstDayOfWeek('ar-EG')).toBe(6)
  })

  it("uses the browser's week data where it has it", () => {
    const proto = Intl.Locale.prototype as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number }
    }
    const original = proto.getWeekInfo
    proto.getWeekInfo = () => ({ firstDay: 7 })
    try {
      expect(firstDayOfWeek('hr')).toBe(0)
    } finally {
      if (original) proto.getWeekInfo = original
      else delete proto.getWeekInfo
    }
  })

  it('names the weekdays in week order', () => {
    expect(weekdayNames('en-US', 0)).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])
    expect(weekdayNames('en-GB', 1, 'long')[0]).toBe('Monday')
    expect(weekdayNames('en-GB', 1, 'long')[6]).toBe('Sunday')
    expect(weekdayNames('de-DE', 1, 'narrow')).toHaveLength(7)
  })
})

describe('formatting', () => {
  it('writes dates in the user languages without shifting the day', () => {
    expect(formatDate('2026-01-05', 'en-GB')).toBe('5 January 2026')
    expect(formatDate('2026-01-05', 'en-US', 'medium')).toBe('Jan 5, 2026')
    expect(formatDate('2026-12-31', 'de-DE', 'short')).toBe('31.12.26')
    expect(() => formatDate('2026-02-30', 'hr')).toThrow(RangeError)
  })

  it('names the months, long or short', () => {
    expect(monthNames('en-GB')).toHaveLength(12)
    expect(monthNames('en-GB')[0]).toBe('January')
    expect(monthNames('en-GB', 'short')[11]).toBe('Dec')
    expect(monthNames('de-DE')[2]).toBe('März')
  })

  it('writes the month and year for calendar headings', () => {
    expect(formatMonth('2026-01-05', 'en-GB')).toBe('January 2026')
    expect(formatMonth('2026-03-01', 'de-DE')).toBe('März 2026')
  })
})

describe('typed dates', () => {
  it('knowns the order and separator of each locale', () => {
    expect(dateInputFormat('hr')).toEqual({ order: ['day', 'month', 'year'], separator: '.' })
    expect(dateInputFormat('de-DE')).toEqual({ order: ['day', 'month', 'year'], separator: '.' })
    expect(dateInputFormat('en-US')).toEqual({ order: ['month', 'day', 'year'], separator: '/' })
    expect(dateInputFormat('ja-JP')).toEqual({ order: ['year', 'month', 'day'], separator: '/' })
  })

  it('formats for the input', () => {
    expect(formatDateInput('2026-01-05', 'hr')).toBe('05.01.2026')
    expect(formatDateInput('2026-01-05', 'en-US')).toBe('01/05/2026')
    expect(formatDateInput('2026-01-05', 'ja-JP')).toBe('2026/01/05')
  })

  it.each([
    ['05.01.2026', 'hr', '2026-01-05'],
    ['5. 1. 2026.', 'hr', '2026-01-05'],
    ['5.1.26', 'de-DE', '2026-01-05'],
    ['5-1-2026', 'de-DE', '2026-01-05'],
    ['1/5/2026', 'en-US', '2026-01-05'],
    ['2026/1/5', 'ja-JP', '2026-01-05'],
    ['2026-01-05', 'en-US', '2026-01-05'],
    ['29.02.2028', 'hr', '2028-02-29'],
  ])('reads %j in %s as %s', (text, locale, expected) => {
    expect(parseDateInput(text, locale)).toBe(expected)
  })

  it.each([
    ['', 'hr'],
    ['31.02.2026', 'hr'],
    ['13/01/2026', 'en-US'],
    ['5.1', 'hr'],
    ['5.1.2026.7', 'hr'],
    ['a.b.cccc', 'hr'],
    ['5.1.202', 'hr'],
  ])('rejects %j in %s', (text, locale) => {
    expect(parseDateInput(text, locale)).toBeNull()
  })
})
