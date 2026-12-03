import { useTranslation } from 'react-i18next'

import { EmptyState } from '../components/EmptyState'

export const TransactionsPage = () => {
  const { t } = useTranslation()

  return (
    <>
      <h1 className="font-bold text-2xl">{t('transactions.title')}</h1>
      <EmptyState text={t('transactions.empty')} />
    </>
  )
}
