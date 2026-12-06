import type { ISODate } from './dates'
import type { Cents } from './money'

export type Delimiter = ',' | ';' | '\t'

export const detectDelimiter = (text: string): Delimiter => {
  const lines = text
    .split(/\r?\n/)
    .filter((l) => l.trim())
    .slice(0, 5)

  let best: Delimiter = ','
  let bestScore = -1

  for (const d of [',', ';', '\t'] as const) {
    const counts = lines.map((l) => parseCsv(l, d)[0]?.length ?? 0)
    const consistent = counts.every((c) => c === counts[0])
    const score = consistent ? counts[0] : 0
    if (score > bestScore && score > 1) {
      best = d
      bestScore = score
    }
  }

  return best
}

export const parseCsv = (text: string, delimiter: Delimiter): string[][] => {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  const input = text.replace(/^\uFEFF/, '')

  for (let i = 0; i < input.length; i++) {
    const char = input[i]

    if (quoted) {
      if (char === '"' && input[i + 1] === '"') {
        cell += '"'
        i++
      } else if (char === '"') {
        quoted = false
      } else {
        cell += char
      }
    } else if (char === '"') {
      quoted = true
    } else if (char === delimiter) {
      row.push(cell)
      cell = ''
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && input[i + 1] === '\n') i++
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else {
      cell += char
    }
  }

  if (cell || row.length) {
    row.push(cell)
    rows.push(row)
  }

  return rows.filter((r) => r.some((c) => c.trim()))
}

export type DateFormat = 'DMY' | 'MDY' | 'YMD'

const DATE_PARTS = /^(\d{1,4})[./-](\d{1,2})[./-](\d{1,4})\.?$/

export const parseDate = (text: string, format: DateFormat): ISODate | null => {
  const match = DATE_PARTS.exec(text.trim().split(/\s/)[0])

  if (!match) return null

  const [a, b, c] = match.slice(1).map(Number)
  const [y, m, d] = format === 'YMD' ? [a, b, c] : format === 'DMY' ? [c, b, a] : [c, a, b]

  const year = y < 1000 ? 2000 + y : y
  const date = new Date(Date.UTC(year, m - 1, d))

  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d)
    return null

  return date.toISOString().slice(0, 10)
}

export const detectDateFormat = (samples: string[]): DateFormat | null => {
  const filled = samples.filter((s) => s.trim())

  if (!filled.length) return null

  for (const format of ['YMD', 'MDY', 'DMY'] as const) {
    if (filled.every((s) => parseDate(s, format))) return format
  }

  return null
}

export type DecimalMark = ',' | '.'

export const parseCsvAmount = (text: string, decimal: DecimalMark): Cents | null => {
  let s = text.trim().replace(/−/g, '-')
  if (!s) return null

  let negative = false
  if (/^\(.*\)$/.test(s)) {
    negative = true
    s = s.slice(1, -1)
  }

  s = s.replace(/[^\d.,+-]/g, '')
  if (s.endsWith('-')) {
    negative = true
    s = s.slice(0, -1)
  }
  if (s.startsWith('-')) {
    negative = !negative
    s = s.slice(1)
  } else if (s.startsWith('+')) {
    s = s.slice(1)
  }

  const thousands = decimal === ',' ? '.' : ','
  const [whole, fraction, ...rest] = s.split(decimal)
  if (rest.length || (fraction !== undefined && !/^\d{1,2}$/.test(fraction))) return null

  const grouped = new RegExp(`^\\d{1,3}(\\${thousands}\\d{3})+$`)
  if (!/^\d+$/.test(whole) && !grouped.test(whole)) return null

  s = whole.split(thousands).join('') + (fraction === undefined ? '' : `.${fraction}`)
  const cents = Math.round(Number(s) * 100)

  return negative ? -cents : cents
}

export const detectDecimalMark = (samples: string[]): DecimalMark => {
  let comma = 0
  let dot = 0

  for (const s of samples) {
    const match = /([.,])\d{1,2}\D*$/.exec(s.trim())
    if (match?.[1] === ',') comma++
    else if (match?.[1] === '.') dot++
  }

  return comma > dot ? ',' : '.'
}
