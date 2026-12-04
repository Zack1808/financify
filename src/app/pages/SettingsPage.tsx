import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { supabase } from '../../lib/supabase'

import { LanguageSelect } from '../../shared/LanguageSelect'
import { useAuth } from '../auth/AuthProvider'

export const SettingsPage = () => {
  const { t } = useTranslation()
  const { session } = useAuth()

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
        <div>
          <dt className="sr-only">{t('settings.categories')}</dt>
          <dd>
            <Link
              to="/settings/categories"
              className="flex items-center justify-between p-4 hover:bg-slate-50"
            >
              <span>
                <span className="block font-medium">{t('settings.categories')}</span>
                <span className="block text-sm text-slate-500">{t('settings.categoriesHint')}</span>
              </span>
              <span aria-hidden="true" className="text-slate-400">
                ›
              </span>
            </Link>
          </dd>
        </div>
        {session && (
          <div className="flex items-center justify-between p-4">
            <dt className="truncate text-slate-600">{session.user.email}</dt>
            <dd>
              <button
                onClick={() => void supabase?.auth.signOut()}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
              >
                {t('auth.signOut')}
              </button>
            </dd>
          </div>
        )}
      </dl>
    </>
  )
}
