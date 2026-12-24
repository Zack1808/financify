import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from './server'
import { supabaseDb, supabaseUrl, testAccessToken, testCredentials, testUser } from './supabase'

const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  fetch(`${supabaseUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })

describe('supabase auth mock', () => {
  it('signs in with the test credentials', async () => {
    const response = await post('/auth/v1/token?grant_type=password', testCredentials)
    const body = (await response.json()) as { access_token: string; user: { id: string } }

    expect(response.status).toBe(200)
    expect(body.access_token).toBe(testAccessToken)
    expect(body.user.id).toBe(testUser.id)
  })

  it('rejects a wrong password', async () => {
    const response = await post('/auth/v1/token?grant_type=password', {
      email: testCredentials.email,
      password: 'wrong-password',
    })

    expect(response.status).toBe(400)
    expect(await response.json()).toMatchObject({ error_code: 'invalid_credentials' })
  })

  it('refreshes a session', async () => {
    const response = await post('/auth/v1/token?grant_type=refresh_token', {
      refresh_token: 'test-refresh-token',
    })
    expect(response.status).toBe(200)

    const invalid = await post('/auth/v1/token?grant_type=refresh_token', { refresh_token: 'x' })
    expect(invalid.status).toBe(400)
  })

  it('rejects an unsupported grant type', async () => {
    const response = await post('/auth/v1/token?grant_type=magic', {})
    expect(response.status).toBe(400)
  })

  it('signs up a new user without a session until the email is confirmed', async () => {
    const response = await post('/auth/v1/signup', {
      email: 'new.user@example.com',
      password: 'a-long-enough-password',
      data: { locale: 'hr' },
    })
    const user = (await response.json()) as Record<string, unknown>

    expect(response.status).toBe(200)
    expect(user).toMatchObject({
      email: 'new.user@example.com',
      email_confirmed_at: null,
      user_metadata: { locale: 'hr' },
    })
    expect(user).not.toHaveProperty('access_token')
  })

  it('refuses to sign up an existing email or a missing password', async () => {
    expect((await post('/auth/v1/signup', testCredentials)).status).toBe(422)
    expect((await post('/auth/v1/signup', { email: 'a@example.com' })).status).toBe(400)
  })

  it('returns the current user only for a valid token', async () => {
    const valid = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { Authorization: `Bearer ${testAccessToken}` },
    })
    expect(await valid.json()).toMatchObject({ id: testUser.id })

    const invalid = await fetch(`${supabaseUrl}/auth/v1/user`)
    expect(invalid.status).toBe(403)
  })

  it('signs out and sends password reset emails', async () => {
    expect((await post('/auth/v1/logout', {})).status).toBe(204)
    expect((await post('/auth/v1/recover', { email: testCredentials.email })).status).toBe(200)
  })
})

describe('supabase rest mock', () => {
  const accounts = [
    { id: 'a1', user_id: 'u1', name: 'Checking', balance_cents: 1200 },
    { id: 'a2', user_id: 'u1', name: 'Savings', balance_cents: 50000 },
    { id: 'a3', user_id: 'u2', name: 'Cash', balance_cents: 300 },
  ]

  it('lists rows and filters with eq, neq, in and is', async () => {
    supabaseDb.seed('accounts', accounts)
    const get = async (query: string) =>
      (await (await fetch(`${supabaseUrl}/rest/v1/accounts?select=*&${query}`)).json()) as {
        id: string
      }[]

    expect((await get('user_id=eq.u1')).map((row) => row.id)).toEqual(['a1', 'a2'])
    expect((await get('user_id=neq.u1')).map((row) => row.id)).toEqual(['a3'])
    expect((await get('id=in.(a1,a3)')).map((row) => row.id)).toEqual(['a1', 'a3'])
    expect(await get('name=is.null')).toEqual([])
    expect(await get('name=like.C*')).toEqual([])
  })

  it('returns only the selected columns', async () => {
    supabaseDb.seed('accounts', accounts)
    const response = await fetch(
      `${supabaseUrl}/rest/v1/accounts?select=name,balance_cents&id=eq.a1`,
    )
    expect(await response.json()).toEqual([{ name: 'Checking', balance_cents: 1200 }])
  })

  it('orders, limits and offsets rows', async () => {
    supabaseDb.seed('accounts', accounts)
    const response = await fetch(
      `${supabaseUrl}/rest/v1/accounts?order=balance_cents.desc&limit=2&offset=1`,
    )
    const rows = (await response.json()) as { id: string }[]
    expect(rows.map((row) => row.id)).toEqual(['a1', 'a3'])
  })

  it('returns a single object when asked, or a PGRST116 error', async () => {
    supabaseDb.seed('accounts', accounts)
    const single = (query: string) =>
      fetch(`${supabaseUrl}/rest/v1/accounts?${query}`, {
        headers: { Accept: 'application/vnd.pgrst.object+json' },
      })

    expect(await (await single('id=eq.a2')).json()).toMatchObject({ name: 'Savings' })

    const many = await single('user_id=eq.u1')
    expect(many.status).toBe(406)
    expect(await many.json()).toMatchObject({ code: 'PGRST116' })
  })

  it('inserts rows, adding an id when none is given', async () => {
    const response = await post(
      '/rest/v1/accounts',
      [{ name: 'Wallet' }, { id: 'given', name: 'Card' }],
      { Prefer: 'return=representation' },
    )
    const rows = (await response.json()) as { id: string; name: string }[]

    expect(response.status).toBe(201)
    expect(rows[0]?.id).toMatch(/^[0-9a-f-]{36}$/)
    expect(rows[1]?.id).toBe('given')
    expect(supabaseDb.all('accounts')).toHaveLength(2)

    const minimal = await post('/rest/v1/accounts', { name: 'Third' })
    expect(minimal.status).toBe(201)
    expect(await minimal.text()).toBe('')
  })

  it('updates matching rows', async () => {
    supabaseDb.seed('accounts', accounts)
    const response = await fetch(`${supabaseUrl}/rest/v1/accounts?id=eq.a1`, {
      method: 'PATCH',
      headers: { Prefer: 'return=representation', 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Main account' }),
    })

    expect(await response.json()).toEqual([{ ...accounts[0], name: 'Main account' }])
    expect(supabaseDb.all('accounts').map((row) => row.name)).toEqual([
      'Main account',
      'Savings',
      'Cash',
    ])
  })

  it('deletes matching rows', async () => {
    supabaseDb.seed('accounts', accounts)
    const response = await fetch(`${supabaseUrl}/rest/v1/accounts?user_id=eq.u1`, {
      method: 'DELETE',
    })

    expect(response.status).toBe(204)
    expect(supabaseDb.all('accounts').map((row) => row.id)).toEqual(['a3'])
  })

  it('starts every test with an empty database', () => {
    expect(supabaseDb.all('accounts')).toEqual([])
  })

  it('reports unmocked database functions, and lets a test mock one', async () => {
    const missing = await post('/rest/v1/rpc/keep_alive', {})
    expect(missing.status).toBe(404)

    server.use(http.post(`${supabaseUrl}/rest/v1/rpc/keep_alive`, () => HttpResponse.json('ok')))
    expect(await (await post('/rest/v1/rpc/keep_alive', {})).json()).toBe('ok')
  })
})

describe('mock network', () => {
  it('fails any request that has no mock, so tests never reach a real server', async () => {
    await expect(fetch('https://example.com/not-mocked')).rejects.toThrow()
  })
})
