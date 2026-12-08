import { useTranslation } from 'react-i18next'
import { NavLink, Outlet } from 'react-router'
import { useAddDueRecurringOnOpen } from '../data/recurring'

const NAV = [
  { to: '/', key: 'nav.dashboard', icon: 'M3 12l9-9 9 9M5 10v10h14V10' },
  { to: '/transactions', key: 'nav.transactions', icon: 'M4 6h16M4 12h16M4 18h10' },
  { to: '/plan', key: 'nav.plan', icon: 'M12 3v18M3 12h18' },
  { to: '/learn', key: 'nav.learn', icon: 'M4 5h7v14H4zM13 5h7v14h-7z' },
  { to: '/settings', key: 'nav.settings', icon: 'M12 8a4 4 0 100 8 4 4 0 000-8z' },
] as const

function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d={d} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function AppLayout() {
  const { t } = useTranslation()
  useAddDueRecurringOnOpen()
  const link = ({ isActive }: { isActive: boolean }) =>
    `flex flex-col items-center gap-1 rounded-lg px-3 py-2 text-xs font-medium md:flex-row md:gap-3 md:text-sm ${
      isActive ? 'text-brand-700 md:bg-brand-50' : 'text-slate-500 hover:text-slate-900'
    }`

  return (
    <div className="min-h-dvh md:flex">
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:static md:w-56 md:border-t-0 md:border-r md:p-4"
      >
        <div className="mb-6 hidden items-center gap-2 font-semibold text-brand-800 md:flex">
          <img src="/favicon.svg" alt="" className="size-8" />
          {t('common.appName')}
        </div>
        <ul className="flex justify-around md:flex-col md:gap-1">
          {NAV.map((item) => (
            <li key={item.to}>
              <NavLink to={item.to} end={item.to === '/'} className={link}>
                <Icon d={item.icon} />
                {t(item.key)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-6 pb-24 md:pb-8">
        <Outlet />
      </main>
    </div>
  )
}
