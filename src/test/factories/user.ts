import { createFactory, testUuid } from './factory'

export type Locale = 'en' | 'hr' | 'de'

export interface TestUser {
  id: string
  email: string
  display_name: string
  currency: string
  locale: Locale
  created_at: string
}

export const userFactory = createFactory<TestUser>((n) => ({
  id: testUuid(1, n),
  email: `user${String(n)}@example.com`,
  display_name: `Test User ${String(n)}`,
  currency: 'EUR',
  locale: 'en',
  created_at: '2026-01-01T09:00:00.000Z',
}))
