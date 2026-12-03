import { useTranslation } from 'react-i18next'

import { formatDay } from '../../lib/dates'
import { formatMoney } from '../../lib/money'

import type { Transaction } from '../data/transactions'

import { groupByDay } from './summary'

export const TransactionList = ({ transactions }: { transactions: Transaction[] }) => {
  const { t, i18n } = useTranslation()

  const locale = i18n.resolvedLanguage ?? 'en'

  return (
    <div className="space-y-6">
      {groupByDay(transactions).map(({ day, items }) => (
        <section key={day}>
          <h2 className="mb-2 text-sm font-medium text-slate-500">{formatDay(day, locale)}</h2>
          <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
            {items.map((tx) => (
              <li key={tx.id} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">
                    {tx.category?.name ?? t('transactions.uncategorized')}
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
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
