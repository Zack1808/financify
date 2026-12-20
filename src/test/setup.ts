import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'

import { resetFactories } from './factories'
import { server } from './msw/server'
import { supabaseDb } from './msw/supabase'

import './axe'

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
})

afterEach(() => {
  cleanup()
  server.resetHandlers()
  supabaseDb.reset()
  resetFactories()
})

afterAll(() => {
  server.close()
})
