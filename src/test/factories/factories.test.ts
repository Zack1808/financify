import { describe, expect, expectTypeOf, it } from 'vitest'
import {
  accountFactory,
  createFactory,
  resetFactories,
  testUuid,
  transactionFactory,
  userFactory,
  type TestTransaction,
} from '.'

describe('userFactory', () => {
  it('builds unique, predictable users', () => {
    const [first, second] = userFactory.buildList(2)

    expect(first).toEqual({
      id: '00000000-0000-4000-8001-000000000001',
      email: 'user1@example.com',
      display_name: 'Test User 1',
      currency: 'EUR',
      locale: 'en',
      created_at: '2026-01-01T09:00:00.000Z',
      updated_at: '2026-01-01T09:00:00.000Z',
    })
    expect(second?.email).toBe('user2@example.com')
    expect(second?.id).not.toBe(first?.id)
  })

  it('applies overrides', () => {
    expect(userFactory.build({ locale: 'hr', currency: 'USD' })).toMatchObject({
      locale: 'hr',
      currency: 'USD',
    })
  })
})

describe('accountFactory', () => {
  it('builds accounts owned by the first user, with cents as integers', () => {
    const user = userFactory.build()
    const account = accountFactory.build()

    expect(account.user_id).toBe(user.id)
    expect(Number.isInteger(account.opening_balance_cents)).toBe(true)
  })

  it('applies overrides to every account in a list', () => {
    const accounts = accountFactory.buildList(3, { type: 'savings' })
    expect(accounts.map((account) => account.type)).toEqual(['savings', 'savings', 'savings'])
    expect(new Set(accounts.map((account) => account.id)).size).toBe(3)
  })
})

describe('transactionFactory', () => {
  it('links transactions to the first user and account and spaces them a day apart', () => {
    const [first, second] = transactionFactory.buildList(2)

    expect(first).toMatchObject({
      user_id: testUuid(1, 1),
      account_id: testUuid(2, 1),
      type: 'expense',
      amount_cents: 1000,
      occurred_on: '2026-01-01',
    })
    expect(second).toMatchObject({ amount_cents: 2000, occurred_on: '2026-01-02' })
  })

  it('rejects amounts that are not positive whole cents', () => {
    expect(() => transactionFactory.build({ amount_cents: 12.5 })).toThrow(/whole number/)
    expect(() => transactionFactory.build({ amount_cents: 0 })).toThrow(/positive/)
    expect(() => transactionFactory.buildList(1, { amount_cents: -100 })).toThrow(/positive/)
  })

  it('is typed with the transaction columns', () => {
    expectTypeOf(transactionFactory.build()).toEqualTypeOf<TestTransaction>()
  })
})

describe('createFactory', () => {
  it('restarts sequences after every test', () => {
    expect(userFactory.build().email).toBe('user1@example.com')
    expect(transactionFactory.build().occurred_on).toBe('2026-01-01')
  })

  it('restarts sequences on demand', () => {
    const notes = createFactory((n) => ({ title: `Note ${String(n)}` }))
    notes.build()
    resetFactories()
    expect(notes.build().title).toBe('Note 1')
  })
})
