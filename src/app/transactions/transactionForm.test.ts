import { describe, expect, it } from 'vitest'

import { decimalSeparator, toFormValues, toInput, transactionFormSchema } from './transactionForm'

const valid = {
  kind: 'expense' as const,
  amount: '18,45',
  category_id: 'c2',
  occurred_on: '2026-12-03',
  note: '  Konzum  ',
}

describe('transaction form', () => {
  it('turns an expense into a negative amount in cents', () => {
    expect(toInput(transactionFormSchema.parse(valid))).toEqual({
      amount_cents: -1845,
      category_id: 'c2',
      occurred_on: '2026-12-03',
      note: 'Konzum',
    })
  })

  it('keeps income positive and stores empty fields as null', () => {
    expect(toInput({ ...valid, kind: 'income', category_id: '', note: ' ' })).toMatchObject({
      amount_cents: 1845,
      category_id: null,
      note: null,
    })
  })

  it('rejects an invalid amount wiht a translateable message key', () => {
    const result = transactionFormSchema.safeParse({ ...valid, amount: '0' })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0].message).toBe('amountInvalid')
  })

  it('round-trips an existing transaction', () => {
    const tx = {
      id: 't1',
      user_id: 'u1',
      category_id: null,
      amount_cents: 210000,
      currency: 'EUR',
      occurred_on: '2026-12-01',
      note: null,
      recurring_id: null,
      created_at: '',
      category: null,
    }
    expect(toInput(toFormValues(tx))).toEqual({
      amount_cents: 210000,
      category_id: null,
      occurred_on: '2026-12-01',
      note: null,
    })
  })

  it('shows amounts with the decimal separator of the language', () => {
    expect(decimalSeparator('en')).toBe('.')
    expect(decimalSeparator('hr')).toBe(',')
    expect(decimalSeparator('de')).toBe(',')
  })
})
