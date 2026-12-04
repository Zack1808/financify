import { useTranslation } from 'react-i18next'

import { formatMoney } from '../../lib/money'

import type { Totals } from './summary'

export const TotalsBar = ({ totals, currency }: { totals: Totals; currency: string }) => {
  const { t, i18n } = useTranslation()
  const locale = i18n.resolvedLanguage ?? 'en'

  const items = [
    { label: t('transactions.income'), value: totals.income, className: 'text-emerald-700' },
    { label: t('transactions.spending'), value: totals.spending, className: 'text-emerald-900' },
    {
      label: t('transactions.net'),
      value: totals.net,
      className: totals.net < 0 ? 'text-emerald-700' : 'text-emerald-900',
    },
  ]

  return (
    <dl className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-50 p-4">
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-xs text-slate-500">{item.label}</dt>
          <dd className={`mt-1 font-semibold tabular-nums ${item.className}`}>
            {formatMoney(item.value, currency, locale)}
          </dd>
        </div>
      ))}
    </dl>
  )
}
