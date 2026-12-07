import { createBrowserRouter } from 'react-router'

import { AppLayout } from './components/AppLayout'

import { DashboardPage } from './pages/DashboardPage'
import { LearnPage } from './pages/LearnPage'
import { PlanPage } from './pages/PlanPage'
import { SettingsPage } from './pages/SettingsPage'
import { TransactionsPage } from './pages/TransactionsPage'
import { CategoryPage } from './pages/CategoriesPage'
import { ImportPage } from './pages/ImportPage'

import { SignInPage } from './auth/SignInPage'
import { RequireAuth } from './auth/RequireAuth'

export const router = createBrowserRouter(
  [
    { path: '/sign-in', element: <SignInPage /> },
    {
      element: <RequireAuth />,
      children: [
        {
          element: <AppLayout />,
          children: [
            { index: true, element: <DashboardPage /> },
            { path: 'transactions', element: <TransactionsPage /> },
            { path: 'transactions/import', element: <ImportPage /> },
            { path: 'plan', element: <PlanPage /> },
            { path: 'learn', element: <LearnPage /> },
            { path: 'settings', element: <SettingsPage /> },
            { path: 'settings/categories', element: <CategoryPage /> },
          ],
        },
      ],
    },
  ],
  {
    basename: '/app',
  },
)
