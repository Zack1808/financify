import type { ISODate } from '../../lib/dates'
import type { Cents } from '../../lib/money'

type HasAmount = { amount_cents: Cents }
type HasDate = { occurred_on: ISODate }

export type Totals = { income: Cents; spending: Cents; net: Cents }

export const totals = (items: HasAmount[]): Totals => {
  let income = 0
  let spending = 0
  for (const { amount_cents } of items) {
    if (amount_cents > 0) income += amount_cents
    else spending -= amount_cents
  }

  return { income, spending, net: income - spending }
}

export const groupByDay = <T extends HasDate>(items: T[]): { day: ISODate; items: T[] }[] => {
  const groups: { day: ISODate; items: T[] }[] = []
  for (const item of items) {
    const last = groups.at(-1)
    if (last && last.day === item.occurred_on) last.items.push(item)
    else groups.push({ day: item.occurred_on, items: [item] })
  }
  return groups
}
