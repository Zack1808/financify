import { createFactory, testUuid } from './factory'

export type AccountType = 'checking' | 'savings' | 'cash' | 'credit_card' | 'loan'

export interface TestAccount {
  id: string
  user_id: string
  name: string
  type: AccountType
  currency: string
  opening_balance_cents: number
  archived: boolean
  created_at: string
}

export const accountFactory = createFactory<TestAccount>((n) => ({
  id: testUuid(2, n),
  user_id: testUuid(1, 1),
  name: `Account ${String(n)}`,
  type: 'checking',
  currency: 'EUR',
  opening_balance_cents: 100_000,
  archived: false,
  created_at: '2026-01-01T09:00:00.000Z',
}))
