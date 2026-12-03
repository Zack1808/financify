import { useTranslation } from 'react-i18next'

import { LanguageSelect } from '../shared/LanguageSelect'

const FEATURES = ['track', 'split', 'learn'] as const

export const HomePage = () => {
  const { t } = useTranslation()

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4">
        <a href="/" className="flex items-center gap-2 font-semibold text-brand-800">
          <img src="/favicon.svg" alt="" className="size-8" />
          {t('common.appName')}
        </a>
        <LanguageSelect />
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 pt-12 pb-16 sm:pt-20">
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-balance sm:text-5xl">
            {t('home.heroTitle')}
          </h1>
          <p className="mt-4 max-w-xl text-lg text-slate-600">{t('home.heroText')}</p>

          <a
            href="/app/"
            className="mt-8 inline-flex rounded-xl bg-brand-700 px-6 py-3 font-semibold text-white shadow-sm hover:bg-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
          >
            {t('home.openApp')}
          </a>
          <p className="mt-3 text-sm text-slate-500">{t('home.installHint')}</p>
        </section>

        <section className="bg-brand-50">
          <div className="mx-auto max-w-5xl px-4 py-16">
            <h2 className="text-2xl font-bold">{t('home.featuresTitle')}</h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-3">
              {FEATURES.map((key) => (
                <li key={key} className="rounded-2xl bg-white p-6 shadow-sm">
                  <h3 className="font-semibold text-brand-800">
                    {t(`home.features.${key}.title`)}
                  </h3>
                  <p className="mt-2 text-slate-600">{t(`home.features.${key}.text`)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-5xl px-4 py-8 text-sm text-slate-500">
        © {new Date().getFullYear()} {t('common.appName')}. {t('home.footer')}
      </footer>
    </div>
  )
}
