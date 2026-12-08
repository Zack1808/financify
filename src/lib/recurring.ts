import type { Frequency } from './database.types'
import type { ISODate } from './dates'

const pad = (n: number) => String(n).padStart(2, '0')

export const occurrence = (startsOn: ISODate, frequency: Frequency, n: number): ISODate => {
  const [y, m, d] = startsOn.split('-').map(Number)
  if (frequency === 'weekly') {
    const date = new Date(Date.UTC(y, m - 1, d + 7 * n))
    return date.toISOString().slice(0, 10)
  }
  const months = frequency === 'monthly' ? n : 12 * n
  const index = y * 12 + (m - 1) + months

  const year = Math.floor(index / 12)
  const month = (index % 12) + 1
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate()

  return `${year}-${pad(month)}-${pad(Math.min(d, lastDay))}`
}

type Rule = {
  starts_on: ISODate
  frequency: Frequency
  ends_on: ISODate | null
  added_through: ISODate | null
}

export const nextOccurrence = (rule: Rule, today: ISODate): ISODate | null => {
  for (let n = 0; ; n++) {
    const date = occurrence(rule.starts_on, rule.frequency, n)
    if (rule.ends_on && date > rule.ends_on) return null
    if (date >= today && (!rule.added_through || date > rule.added_through)) return date
  }
}
