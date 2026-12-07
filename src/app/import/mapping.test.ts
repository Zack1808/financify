import { describe, expect, it } from 'vitest'

import { parseCsv } from '../../lib/csv'

import { applyMapping, guessMapping, readFileText } from './mapping'

const croatianBank = parseCsv(
  [
    'Datum knjiženja;Opis plaćanja;Iznos;Valuta',
    '03.12.2026;KONZUM ZAGREB;-18,45;EUR',
    '01.12.2026;PLAĆA STUDENI;2.100,00;EUR',
    '30.11.2026;HZ PUTNIČKI;-3,00;EUR',
  ].join('\n'),
  ';',
)

const englishSplit = parseCsv(
  [
    'Date,Description,Paid out,Paid in,Balance',
    '2026-12-03,Groceries,18.45,,981.55',
    '2026-12-01,Salary,,"2,100.00",1000.00',
  ].join('\n'),
  ',',
)

describe('guessMapping', () => {
  it('finds the columns of a Croatian bank export', () => {
    expect(guessMapping(croatianBank)).toMatchObject({
      hasHeader: true,
      date: 0,
      note: 1,
      amountMode: 'single',
      amount: 2,
      dateFormat: 'DMY',
      decimal: ',',
    })
  })

  it('finds separate money-out and money-in columns', () => {
    expect(guessMapping(englishSplit)).toMatchObject({
      hasHeader: true,
      date: 0,
      note: 1,
      amountMode: 'split',
      moneyOut: 2,
      moneyIn: 3,
      dateFormat: 'YMD',
      decimal: '.',
    })
  })

  it('quesses from the values when there is no header', () => {
    const rows = parseCsv('03.12.2026,Konzum,-18.45\n01.12.2026,Salary,2100.00', ',')
    expect(guessMapping(rows)).toMatchObject({ hasHeader: false, date: 0, amount: 2, note: 1 })
  })
})

describe('applyMapping', () => {
  it('turns rows into signed amounts in cents', () => {
    const { parsed, errors } = applyMapping(croatianBank, guessMapping(croatianBank))
    expect(errors).toEqual([])
    expect(parsed).toEqual([
      { line: 2, occurred_on: '2026-12-03', amount_cents: -1845, note: 'KONZUM ZAGREB' },
      { line: 3, occurred_on: '2026-12-01', amount_cents: 210000, note: 'PLAĆA STUDENI' },
      { line: 4, occurred_on: '2026-11-30', amount_cents: -300, note: 'HZ PUTNIČKI' },
    ])
  })

  it('makes the money-out column negative', () => {
    const { parsed } = applyMapping(englishSplit, guessMapping(englishSplit))
    expect(parsed.map((r) => r.amount_cents)).toEqual([-1845, 210000])
  })

  it('reports rows it cannot read with their line number', () => {
    const rows = parseCsv('Date,Note,Amount\nsoon,x,1\n2026-12-02,y,abc\n2026-12-02,z,5', ',')
    const { parsed, errors } = applyMapping(rows, guessMapping(rows))
    expect(errors).toEqual([
      { line: 2, reason: 'date' },
      { line: 3, reason: 'amount' },
    ])
    expect(parsed).toHaveLength(1)
  })
})

describe('readFileText', () => {
  it('reads UTF-8 and falls back to Windows-1250', async () => {
    const utf8 = new Blob([new TextEncoder().encode('Plaća')])
    const legacy = new Blob([new Uint8Array([0x50, 0x6c, 0x61, 0xe6, 0x61])])

    expect(await readFileText(utf8)).toBe('Plaća')
    expect(await readFileText(legacy)).toBe('Plaća')
  })
})
