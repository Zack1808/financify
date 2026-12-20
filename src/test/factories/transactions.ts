import { createFactory, testUuid } from './factory'

export type TransactionType = 'income' | 'expense' | 'transfer'

export interface TestTransaction {
  id: string
  user_id: string
  account_id: string
  category_id: string | null
  type: TransactionType
  amount_cents: number
  occurred_on: string
  payee: string
  note: string | null
  created_at: string
}

const transactions = createFactory<TestTransaction>((n) => ({
  id: testUuid(3, n),
  user_id: testUuid(1, 1),
  account_id: testUuid(2, 1),
  category_id: null,
  type: 'expense',
  amount_cents: 1_000 * n,
  occurred_on: new Date(Date.UTC(2026, 0, n)).toISOString().slice(0, 10),
  payee: `Payee ${String(n)}`,
  note: null,
  created_at: '2026-01-01T09:00:00.000Z',
}))

const assertValid = (transaction: TestTransaction) => {
  if (!Number.isSafeInteger(transaction.amount_cents) || transaction.amount_cents <= 0) {
    throw new Error(
      `amount_cents must be a positive whole number of cents, got ${String(transaction.amount_cents)}`,
    )
  }

  return transaction
}

export const transactionFactory: typeof transactions = {
  build: (overrides) => assertValid(transactions.build(overrides)),
  buildList: (count, overrides) => transactions.buildList(count, overrides).map(assertValid),
}
