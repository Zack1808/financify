import { useTranslation } from 'react-i18next'

import { formatMonth, shiftMonth, type Month } from '../../lib/dates'

type Props = { month: Month; onChange: (month: Month) => void }

export const MonthSwitcher = ({ month, onChange }: Props) => {
  const { t, i18n } = useTranslation()

  const button =
    'grid size-9 place-items-center rounded-full text-slate-600 hover:bg-slate-100 hover:text-slate-900'

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        className={button}
        onClick={() => onChange(shiftMonth(month, -1))}
        aria-label={t('transactions.previousMonth')}
      >
        <span aria-hidden="true">‹</span>
      </button>

      <p className="min-w-36 text-center font-medium" aria-live="polite">
        {formatMonth(month, i18n.resolvedLanguage ?? 'en')}
      </p>

      <button
        type="button"
        className={button}
        onClick={() => onChange(shiftMonth(month, 1))}
        aria-label={t('transactions.nextMonth')}
      >
        <span aria-hidden="true">›</span>
      </button>
    </div>
  )
}
