import { http, HttpResponse } from 'msw'
import { afterEach, describe, expect, it } from 'vitest'
import { server } from '@/test/msw/server'
import { supabaseDb, supabaseUrl, testCredentials, testUser } from '@/test/msw/supabase'
import { supabase } from './client'

afterEach(async () => {
  await supabase.auth.signOut({ scope: 'local' })
})

describe('supabase client', () => {
  it('signs in with email and password', async () => {
    const { data, error } = await supabase.auth.signInWithPassword(testCredentials)

    expect(error).toBeNull()
    expect(data.user?.id).toBe(testUser.id)
    expect(data.session?.access_token).toBeTruthy()
  })

  it('reports wrong credentials as an error, not a session', async () => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: testCredentials.email,
      password: 'wrong-password',
    })

    expect(data.session).toBeNull()
    expect(error?.code).toBe('invalid_credentials')
  })

  it('reads typed rows from a table', async () => {
    supabaseDb.seed('profiles', [
      { id: testUser.id, display_name: 'Ana', currency: 'EUR', locale: 'hr' },
    ])

    const { data, error } = await supabase.from('profiles').select('currency, locale').single()

    expect(error).toBeNull()
    expect(data).toEqual({ currency: 'EUR', locale: 'hr' })
  })

  it('calls database functions', async () => {
    server.use(
      http.post(`${supabaseUrl}/rest/v1/rpc/keep_alive`, () =>
        HttpResponse.json('2026-12-21T09:00:00+00:00'),
      ),
    )

    const { data, error } = await supabase.rpc('keep_alive')

    expect(error).toBeNull()
    expect(data).toBe('2026-12-21T09:00:00+00:00')
  })
})
