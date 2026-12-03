import { useTranslation } from 'react-i18next'

import { EmptyState } from '../components/EmptyState'

export const PlanPage = () => {
  const { t } = useTranslation()

  return (
    <>
      <h1 className="text-2xl font-bold">{t('plan.title')}</h1>
      <EmptyState text={t('plan.empty')} />
    </>
  )
}
