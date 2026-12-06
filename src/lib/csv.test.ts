import { describe, expect, it } from 'vitest'

import {
  detectDateFormat,
  detectDecimalMark,
  detectDelimiter,
  parseCsv,
  parseCsvAmount,
  parseDate,
} from './csv'

describe('parseCsv', () => {
  it('handles quotes, escaped quotes, line breaks and a byte order mark', () => {
    const text =
      '\uFEFFDate,Note,Amount\r\n03.12.2026,"Konzum, Zagreb",-18.45\n04.12.2026,"Say ""hi""\nthere",5\n\n'

    expect(parseCsv(text, ',')).toEqual([
      ['Date', 'Note', 'Amount'],
      ['03.12.2026', 'Konzum, Zagreb', '-18.45'],
      ['04.12.2026', 'Say "hi"\nthere', '5'],
    ])
  })

  it('uses the given separator', () => {
    expect(parseCsv('a;b;"c;d"', ';')).toEqual([['a', 'b', 'c;d']])
  })
})

describe('detectDelimiter', () => {
  it('detects semicolons used by European banks', () => {
    expect(detectDelimiter('Datum;Opis;Iznos\n03.12.2026;Konzum;-18.45')).toBe(';')
  })

  it('detects commas', () => {
    expect(detectDelimiter('Date,Description,Amount\n2026-12-03,"Shop; Zagreb",-18.45')).toBe(',')
  })

  it('detects tabs', () => {
    expect(detectDelimiter('Date\tAmount\n2026-12-03\t-1')).toBe('\t')
  })
})

describe('dates', () => {
  it('reads the common formats', () => {
    expect(parseDate('03.12.2026', 'DMY')).toBe('2026-12-03')
    expect(parseDate('3.12.2026', 'DMY')).toBe('2026-12-03')
    expect(parseDate('2026-12-03', 'YMD')).toBe('2026-12-03')
    expect(parseDate('12/03/2026', 'MDY')).toBe('2026-12-03')
    expect(parseDate('03/12/2026', 'DMY')).toBe('2026-12-03')
    expect(parseDate('2026-12-03 14:22', 'YMD')).toBe('2026-12-03')
  })

  it('rejects dates that do not exist', () => {
    expect(parseDate('31.02.2026', 'DMY')).toBeNull()
    expect(parseDate('13/13/2026', 'MDY')).toBeNull()
    expect(parseDate('Konzum', 'DMY')).toBeNull()
  })

  it('detects the format from samples', () => {
    expect(detectDateFormat(['2026-12-03', '2026-11-30'])).toBe('YMD')
    expect(detectDateFormat(['03.12.2026', '30.11.2026'])).toBe('DMY')
    expect(detectDateFormat(['12/03/2026', '11/30/2026'])).toBe('MDY')
    expect(detectDateFormat(['abc'])).toBeNull()
  })
})

describe('amounts', () => {
  it('reads European and English number formats', () => {
    expect(parseCsvAmount('-1.234,56', ',')).toBe(-123456)
    expect(parseCsvAmount('1,234.56', '.')).toBe(123456)
    expect(parseCsvAmount('18,45 EUR', ',')).toBe(1845)
    expect(parseCsvAmount('€ -7.90', '.')).toBe(-790)
    expect(parseCsvAmount('2100', '.')).toBe(210000)
  })

  it('reads the other ways banks write negative numbers', () => {
    expect(parseCsvAmount('(12.50)', '.')).toBe(-1250)
    expect(parseCsvAmount('12,50-', ',')).toBe(-1250)
    expect(parseCsvAmount('-12.50', '.')).toBe(-1250)
    expect(parseCsvAmount('+5', '.')).toBe(500)
  })

  it('rejects text and emtpy cells', () => {
    expect(parseCsvAmount('', '.')).toBeNull()
    expect(parseCsvAmount('n/a', '.')).toBeNull()
    expect(parseCsvAmount('1.2.3', ',')).toBeNull()
  })

  it('detects the decimal mark', () => {
    expect(detectDecimalMark(['-18,45', '1.234,56', '2100'])).toBe(',')
    expect(detectDecimalMark(['-18.45', '1,234.56'])).toBe('.')
  })
})
