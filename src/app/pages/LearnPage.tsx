import { useTranslation } from 'react-i18next'

import { EmptyState } from '../components/EmptyState'

export const LearnPage = () => {
  const { t } = useTranslation()

  return (
    <>
      <h1 className="text-2xl font-bold">{t('learn.title')}</h1>
      <EmptyState text={t('learn.empty')} />
    </>
  )
}
