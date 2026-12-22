import type { Tables } from '@/types/database.types'
import { createFactory, testUuid } from './factory'

export type Locale = 'en' | 'de' | 'hr'

export type TestUser = Tables<'profiles'> & { email: string; locale: Locale }

export const userFactory = createFactory<TestUser>((n) => ({
  id: testUuid(1, n),
  email: `user${String(n)}@example.com`,
  display_name: `Test User ${String(n)}`,
  currency: 'EUR',
  locale: 'en',
  created_at: '2026-01-01T09:00:00.000Z',
  updated_at: '2026-01-01T09:00:00.000Z',
}))
