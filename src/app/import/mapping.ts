import {
  detectDateFormat,
  detectDecimalMark,
  parseCsvAmount,
  parseDate,
  type DateFormat,
  type DecimalMark,
} from '../../lib/csv'
import type { ISODate } from '../../lib/dates'
import type { Cents } from '../../lib/money'

export type Mapping = {
  hasHeader: boolean
  date: number
  amountMode: 'single' | 'split'
  amount: number
  moneyOut: number
  moneyIn: number
  note: number
  dateFormat: DateFormat
  decimal: DecimalMark
}

export type ParsedRow = {
  line: number
  occurred_on: ISODate
  amount_cents: Cents
  note: string | null
}

export type RowError = { line: number; reason: 'date' | 'amount' }

const HEADERS = {
  date: [
    'date',
    'datum',
    'booking date',
    'buchungstag',
    'valuta',
    'datum knjiženja',
    'datum izvršenja',
  ],
  amount: ['amount', 'iznos', 'betrag', 'value'],
  moneyOut: ['debit', 'isplata', 'terećenje', 'soll', 'out', 'withdrawal', 'paid out'],
  moneyIn: ['credit', 'uplata', 'odobrenje', 'haben', 'in', 'deposit', 'paid in'],
  note: [
    'description',
    'opis',
    'details',
    'payee',
    'note',
    'verwendungszweck',
    'primatelj',
    'reference',
    'name',
    'opis plaćanja',
  ],
}

const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ')

const bestDateFormat = (samples: string[]): DateFormat | null => {
  const filled = samples.filter((s) => s.trim())
  let best: DateFormat | null = null
  let bestCount = 0

  for (const format of ['YMD', 'DMY', 'MDY'] as const) {
    const count = filled.filter((s) => parseDate(s, format)).length
    if (count > bestCount) {
      best = format
      bestCount = count
    }
  }

  return bestCount * 2 >= filled.length && bestCount > 0 ? best : null
}

const findColumn = (
  header: string[],
  words: string[],
  skip: number[] = [],
  accept: (column: number) => boolean = () => true,
): number => {
  const cells = header.map(normalize)

  for (const exact of [true, false]) {
    for (const word of words) {
      const i = cells.findIndex(
        (c, index) =>
          !skip.includes(index) && (exact ? c === word : c.includes(word)) && accept(index),
      )

      if (i >= 0) return i
    }
  }

  return -1
}

export const guessMapping = (rows: string[][]): Mapping => {
  const first = rows[0] ?? []
  const columns = first.length
  const sample = (column: number, from: number) =>
    rows.slice(from, from + 20).map((r) => r[column] ?? '')

  const looksLikeData = first.some((c) => detectDateFormat([c]) || /^-?[\d.,]+$/.test(c.trim()))
  const hasHeader = !looksLikeData
  const from = hasHeader ? 1 : 0

  const holdsDate = (i: number) => bestDateFormat(sample(i, from)) !== null
  let date = hasHeader ? findColumn(first, HEADERS.date, [], holdsDate) : -1

  if (date < 0) {
    date = Array.from({ length: columns }, (_, i) => i).find(holdsDate) ?? 0
  }

  let amount = hasHeader ? findColumn(first, HEADERS.amount, [date]) : -1
  const moneyOut = hasHeader ? findColumn(first, HEADERS.moneyOut, [date]) : -1
  const moneyIn = hasHeader ? findColumn(first, HEADERS.moneyIn, [date]) : -1
  const amountMode = amount < 0 && moneyOut >= 0 && moneyIn >= 0 ? 'split' : 'single'

  if (amount < 0 && amountMode === 'single') {
    for (let i = columns - 1; i >= 0; i--) {
      const values = sample(i, from).filter((v) => v.trim())
      if (
        i !== date &&
        values.length &&
        values.every((v) => /^[-+(−]?[\d.,\s]+\)?-?(\s?\D{1,3})?$/.test(v.trim()))
      ) {
        amount = i
        break
      }
    }
  }

  const used = [date, amount, moneyOut, moneyIn]
  let note = hasHeader ? findColumn(first, HEADERS.note, used) : -1

  if (note < 0) {
    let longest = 0
    for (let i = 0; i < columns; i++) {
      if (used.includes(i)) continue
      const length = sample(i, from).reduce((sum, v) => sum + v.length, 0)
      if (length > longest) {
        longest = length
        note = i
      }
    }
  }

  const amountSamples =
    amountMode === 'split'
      ? [...sample(moneyOut, from), ...sample(moneyIn, from)]
      : sample(Math.max(amount, 0), from)

  return {
    hasHeader,
    date,
    amountMode,
    amount: Math.max(amount, amountMode === 'single' ? 0 : 1),
    moneyOut,
    moneyIn,
    note,
    dateFormat: bestDateFormat(sample(date, from)) ?? 'DMY',
    decimal: detectDecimalMark(amountSamples),
  }
}

export const applyMapping = (
  rows: string[][],
  mapping: Mapping,
): { parsed: ParsedRow[]; errors: RowError[] } => {
  const parsed: ParsedRow[] = []
  const errors: RowError[] = []
  const from = mapping.hasHeader ? 1 : 0

  rows.slice(from).forEach((row, index) => {
    const line = index + from + 1
    const occurred_on = parseDate(row[mapping.date] ?? '', mapping.dateFormat)

    if (!occurred_on) return errors.push({ line, reason: 'date' })

    let amount: Cents | null

    if (mapping.amountMode === 'single') {
      amount = parseCsvAmount(row[mapping.amount] ?? '', mapping.decimal)
    } else {
      const out = parseCsvAmount(row[mapping.moneyOut] ?? '', mapping.decimal)
      const into = parseCsvAmount(row[mapping.moneyIn] ?? '', mapping.decimal)
      amount = out ? -Math.abs(out) : into ? Math.abs(into) : null
    }

    if (!amount) return errors.push({ line, reason: 'amount' })

    const note = mapping.note >= 0 ? (row[mapping.note] ?? '').trim().slice(0, 200) : ''

    parsed.push({ line, occurred_on, amount_cents: amount, note: note || null })
  })

  return { parsed, errors }
}

export const readFileText = async (file: Blob): Promise<string> => {
  const buffer = await file.arrayBuffer()
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer)
  } catch {
    return new TextDecoder('windows-1250').decode(buffer)
  }
}
