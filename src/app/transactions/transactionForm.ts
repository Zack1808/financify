import { z } from 'zod'

import { parseAmount } from '../../lib/money'
import type { Transaction, TransactionInput } from '../data/transactions'

export const transactionFormSchema = z.object({
  kind: z.enum(['expense', 'income']),
  amount: z.string().refine((value) => parseAmount(value) !== null, 'amountInvalid'),
  category_id: z.string(),
  occurred_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'dateInvalid'),
  note: z.string().max(200, 'noteTooLong'),
})

export type TransactionFormValues = z.infer<typeof transactionFormSchema>

export const toInput = (values: TransactionFormValues): TransactionInput => {
  const cents = parseAmount(values.amount)!
  return {
    amount_cents: values.kind === 'expense' ? -cents : cents,
    category_id: values.category_id || null,
    occurred_on: values.occurred_on,
    note: values.note.trim() || null,
  }
}

export const decimalSeparator = (locale: string): string => {
  return (
    new Intl.NumberFormat(locale).formatToParts(1.5).find((p) => p.type === 'decimal')?.value ?? '.'
  )
}

export const toFormValues = (tx: Transaction, locale = 'en'): TransactionFormValues => {
  return {
    kind: tx.amount_cents < 0 ? 'expense' : 'income',
    amount: (Math.abs(tx.amount_cents) / 100).toFixed(2).replace('.', decimalSeparator(locale)),
    category_id: tx.category_id ?? '',
    occurred_on: tx.occurred_on,
    note: tx.note ?? '',
  }
}
