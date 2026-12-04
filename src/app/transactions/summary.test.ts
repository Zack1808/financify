import { describe, expect, it } from 'vitest'

import { groupByDay, totals } from './summary'

describe('totals', () => {
  it('adds up money in and money out separately', () => {
    expect(
      totals([{ amount_cents: 250000 }, { amount_cents: -1250 }, { amount_cents: -750 }]),
    ).toEqual({
      income: 250000,
      spending: 2000,
      net: 248000,
    })
  })

  it('is zero for no transactions', () => {
    expect(totals([])).toEqual({ income: 0, spending: 0, net: 0 })
  })
})

describe('groupByDay', () => {
  it('groups consecutive transactions on the same day', () => {
    const groups = groupByDay([
      { id: 'a', occurred_on: '2026-12-03' },
      { id: 'b', occurred_on: '2026-12-03' },
      { id: 'c', occurred_on: '2026-12-01' },
    ])

    expect(groups.map((g) => [g.day, g.items.map((i) => i.id)])).toEqual([
      ['2026-12-03', ['a', 'b']],
      ['2026-12-01', ['c']],
    ])
  })
})
