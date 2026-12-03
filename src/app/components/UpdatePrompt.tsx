import { useTranslation } from 'react-i18next'
import { useRegisterSW } from 'virtual:pwa-register/react'

export const UpdatePrompt = () => {
  const { t } = useTranslation()
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW()

  if (!needRefresh && !offlineReady) return null

  const close = () => {
    setNeedRefresh(false)
    setOfflineReady(false)
  }

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-24 z-20 mx-auto flex max-w-md items-center gap-3 rounded-xl bg-slate-900 p-4 text-sm text-white shadow-lg md:bottom-6"
    >
      <span className="flex-1">
        {needRefresh ? t('pwa.updateAvailable') : t('pwa.offlineReady')}
      </span>
      {needRefresh && (
        <button
          onClick={() => void updateServiceWorker(true)}
          className="rounded-lg bg-brand-600 px-3 py-1.5 font-semibold"
        >
          {t('pwa.reload')}
        </button>
      )}
      <button onClick={close} className="rounded-lg px-2 py-1.5 text-slate-300 hover:text-white">
        {t('pwa.dismiss')}
      </button>
    </div>
  )
}
