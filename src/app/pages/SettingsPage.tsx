import { useTranslation } from 'react-i18next'

import { LanguageSelect } from '../../shared/LanguageSelect'

export const SettingsPage = () => {
  const { t } = useTranslation()

  return (
    <>
      <h1 className="text-2xl font-bold">{t('settings.title')}</h1>
      <dl className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200">
        <div className="flex items-center justify-between p-4">
          <dt className="font-medium">{t('common.language')}</dt>
          <dd>
            <LanguageSelect />
          </dd>
        </div>
        <div className="flex items-center justify-between p-4">
          <dt className="font-medium">{t('settings.currency')}</dt>
          <dd className="text-slate-600"> EUR (€)</dd>
        </div>
      </dl>
    </>
  )
}
