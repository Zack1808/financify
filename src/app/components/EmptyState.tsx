import { useTranslation } from 'react-i18next'

export const EmptyState = ({ text }: { text: string }) => {
  const { t } = useTranslation()

  return (
    <div className="mt-6 rounded-2xl border border-dashed border-slate-300 p-8 text-center">
      <p className="text-slate-600">{text}</p>
      <p className="mt-2 text-sm font-medium tracking-wide text-slate-400 uppercase">
        {t('common.comingSoon')}
      </p>
    </div>
  )
}
