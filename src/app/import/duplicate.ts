import type { ISODate } from '../../lib/dates'
import type { Cents } from '../../lib/money'

type Movement = { occurred_on: ISODate; amount_cents: Cents }

const key = (m: Movement) => `${m.occurred_on}|${m.amount_cents}`

export const splitDuplicates = <T extends Movement>(
  rows: T[],
  existing: Movement[],
): { fresh: T[]; duplicates: T[] } => {
  const saved = new Map<string, number>()

  for (const m of existing) saved.set(key(m), (saved.get(key(m)) ?? 0) + 1)

  const fresh: T[] = []
  const duplicates: T[] = []

  for (const row of rows) {
    const left = saved.get(key(row)) ?? 0
    if (left > 0) {
      saved.set(key(row), left - 1)
      duplicates.push(row)
    } else {
      fresh.push(row)
    }
  }

  return { fresh, duplicates }
}

export const dateRange = (rows: Movement[]): { from: ISODate; to: ISODate } | null => {
  if (!rows.length) return null
  const dates = rows.map((r) => r.occurred_on).sort()
  return { from: dates[0], to: dates[dates.length - 1] }
}
