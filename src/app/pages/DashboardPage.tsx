import { useTranslation } from 'react-i18next'

import { EmptyState } from '../components/EmptyState'

export const DashboardPage = () => {
  const { t } = useTranslation()

  return (
    <>
      <h1 className="text-2xl font-bold">{t('dashboard.title')}</h1>
      <EmptyState text={t('dashboard.empty')} />
    </>
  )
}
