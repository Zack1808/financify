import { useTranslation } from 'react-i18next'

import { formatDay } from '../../lib/dates'
import { formatMoney } from '../../lib/money'

import { categoryName } from '../categories/categoryName'

import type { Transaction } from '../data/transactions'

import { groupByDay } from './summary'

type Props = {
  transactions: Transaction[]
  onSelect: (transaction: Transaction) => void
}

export const TransactionList = ({ transactions, onSelect }: Props) => {
  const { t, i18n } = useTranslation()

  const locale = i18n.resolvedLanguage ?? 'en'

  return (
    <div className="space-y-6">
      {groupByDay(transactions).map(({ day, items }) => (
        <section key={day}>
          <h2 className="mb-2 text-sm font-medium text-slate-500">{formatDay(day, locale)}</h2>
          <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
            {items.map((tx) => (
              <li key={tx.id}>
                <button
                  type="button"
                  onClick={() => onSelect(tx)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">
                      {tx.category ? categoryName(tx.category, t) : t('transactions.uncategorized')}
                    </p>
                    {tx.note && <p className="truncate text-sm text-slate-500">{tx.note}</p>}
                  </div>

                  <p
                    className={`font-semibold tabular-nums ${
                      tx.amount_cents > 0 ? 'text-emerald-700' : 'text-slate-900'
                    }`}
                  >
                    {tx.amount_cents > 0 && '+'}
                    {formatMoney(tx.amount_cents, tx.currency, locale)}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
