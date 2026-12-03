import { useTranslation } from 'react-i18next'
import { Navigate, Outlet, useLocation } from 'react-router'

import { useAuth } from './AuthProvider'

export const RequireAuth = () => {
  const { session, loading } = useAuth()
  const location = useLocation()
  const { t } = useTranslation()

  if (loading) return <p className="p-6 text-slate-500">{t('common.loading')}</p>
  if (!session) return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />
  return <Outlet />
}
