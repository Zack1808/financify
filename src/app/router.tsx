import { createBrowserRouter } from 'react-router'
import { AppLayout } from './components/AppLayout'
import { DashboardPage } from './pages/DashboardPage'
import { LearnPage } from './pages/LearnPage'
import { PlanPage } from './pages/PlanPage'
import { SettingsPage } from './pages/SettingsPage'
import { TransactionsPage } from './pages/TransactionsPage'

export const router = createBrowserRouter(
  [
    {
      element: <AppLayout />,
      children: [
        { index: true, element: <DashboardPage /> },
        { path: 'transactions', element: <TransactionsPage /> },
        { path: 'plan', element: <PlanPage /> },
        { path: 'learn', element: <LearnPage /> },
        { path: 'settings', element: <SettingsPage /> },
      ],
    },
  ],
  {
    basename: '/app',
  },
)
