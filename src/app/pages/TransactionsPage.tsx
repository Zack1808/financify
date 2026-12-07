import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams, Link } from 'react-router'

import { currentMonth, monthOf, todayISO, type Month } from '../../lib/dates'

import { useTransactions, type Transaction } from '../data/transactions'

import { MonthSwitcher } from '../transactions/MonthSwitcher'
import { totals } from '../transactions/summary'
import { TotalsBar } from '../transactions/TotalsBar'
import { TransactionList } from '../transactions/TransactionList'
import { TransactionDialog } from '../transactions/TransactionDialog'

import { EmptyState } from '../components/EmptyState'

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/

export const TransactionsPage = () => {
  const { t } = useTranslation()

  const [params, setParams] = useSearchParams()
  const param = params.get('month')

  const month: Month = param && MONTH_PATTERN.test(param) ? param : currentMonth()

  const setMonth = (next: Month) => setParams({ month: next }, { replace: true })

  const { data, isPending, isError, refetch } = useTransactions(month)

  const [editing, setEditing] = useState<Transaction | 'new' | null>(null)
  const today = todayISO()

  const defaultDate = monthOf(today) === month ? today : `${month}-01`

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('transactions.title')}</h1>
        <Link
          to="/transactions/import"
          className="rounded-xl border border-slate-300 px-4 py-2 font-semibold hover:bg-slate-50"
        >
          {t('import.open')}
        </Link>
        <button
          type="button"
          onClick={() => setEditing('new')}
          className="rounded-xl bg-brand-700 px-4 py-2 font-semibold text-white shadow-sm hover:bg-brand-800"
        >
          + {t('transactions.add')}
        </button>
      </div>

      <div className="mt-4 flex justify-center">
        <MonthSwitcher month={month} onChange={setMonth} />
      </div>

      <div className="mt-4 space-y-6">
        {isPending ? (
          <p className="text-slate-500">{t('common.loading')}</p>
        ) : isError ? (
          <div role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-900">
            <p>{t('transactions.loadError')}</p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-2 font-semibold underline"
            >
              {t('common.retry')}
            </button>
          </div>
        ) : (
          <>
            <TotalsBar totals={totals(data)} currency="EUR" />
            {data.length === 0 ? (
              <EmptyState text={t('transactions.empty')} comingSoon={false} />
            ) : (
              <TransactionList transactions={data} onSelect={setEditing} />
            )}
          </>
        )}
      </div>

      {editing && (
        <TransactionDialog
          transaction={editing === 'new' ? null : editing}
          defaultDate={defaultDate}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  )
}
