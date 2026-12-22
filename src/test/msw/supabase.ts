import { http, HttpResponse, type JsonBodyType } from 'msw'

export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const authUrl = `${supabaseUrl}/auth/v1`
const restUrl = `${supabaseUrl}/rest/v1`

export interface MockUser {
  id: string
  aud: 'authenticated'
  role: 'authenticated'
  email: string
  email_confirmed_at: string | null
  user_metadata: Record<string, unknown>
  app_metadata: { provider: 'email'; providers: ['email'] }
  created_at: string
}

export const testCredentials = {
  email: 'test.user@example.com',
  password: 'correct-horse-battery-staple',
} as const

export const testUser: MockUser = {
  id: '00000000-0000-4000-8000-000000000001',
  aud: 'authenticated',
  role: 'authenticated',
  email: testCredentials.email,
  email_confirmed_at: '2026-01-01T00:00:00.000Z',
  user_metadata: {},
  app_metadata: { provider: 'email', providers: ['email'] },
  created_at: '2026-01-01T00:00:00.000Z',
}

export const testAccessToken = 'test-access-token'
const testRefreshToken = 'test-refresh-token'

const session = () => ({
  access_token: testAccessToken,
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  refresh_token: testRefreshToken,
  user: testUser,
})

const authError = (status: number, errorCode: string, msg: string) =>
  HttpResponse.json({ code: status, error_code: errorCode, msg }, { status })

const readJson = async (request: Request): Promise<Record<string, unknown>> => {
  const body: unknown = await request.json().catch(() => null)
  return typeof body === 'object' && body !== null && !Array.isArray(body)
    ? (body as Record<string, unknown>)
    : {}
}

const authHandlers = [
  http.post(`${authUrl}/token`, async ({ request }) => {
    const grantType = new URL(request.url).searchParams.get('grant_type')
    const body = await readJson(request)

    if (grantType === 'password') {
      return body.email === testCredentials.email && body.password === testCredentials.password
        ? HttpResponse.json(session())
        : authError(400, 'invalid_credentials', 'Invalid login credentials')
    }

    if (grantType === 'refresh_token') {
      return body.refresh_token === testRefreshToken
        ? HttpResponse.json(session())
        : authError(
            400,
            'refresh_token_not_found',
            'Invalid Refresh Token: Refresh Token Not Found',
          )
    }

    return authError(400, 'validation_failed', 'Unsupported grant type')
  }),

  http.post(`${authUrl}/signup`, async ({ request }) => {
    const body = await readJson(request)

    if (typeof body.email !== 'string' || typeof body.password !== 'string') {
      return authError(400, 'validation_failed', 'Email and password are required')
    }
    if (body.email === testCredentials.email) {
      return authError(422, 'user_already_exists', 'User already registered')
    }

    const user: MockUser = {
      ...testUser,
      id: crypto.randomUUID(),
      email: body.email,
      email_confirmed_at: null,
      user_metadata: (body.data as Record<string, unknown> | undefined) ?? {},
      created_at: new Date().toISOString(),
    }
    return HttpResponse.json(user)
  }),

  http.get(`${authUrl}/user`, ({ request }) =>
    request.headers.get('Authorization') === `Bearer ${testAccessToken}`
      ? HttpResponse.json(testUser)
      : authError(403, 'bad_jwt', 'invalid JWT'),
  ),

  http.post(`${authUrl}/logout`, () => new HttpResponse(null, { status: 204 })),

  http.post(`${authUrl}/recover`, () => HttpResponse.json({})),
]

export type Row = Record<string, unknown>

const tables = new Map<string, Row[]>()

export const supabaseDb = {
  seed: (table: string, rows: Row[]) => {
    tables.set(table, [...(tables.get(table) ?? []), ...rows.map((row) => ({ ...row }))])
  },
  all: (table: string): Row[] => (tables.get(table) ?? []).map((row) => ({ ...row })),
  reset: () => {
    tables.clear()
  },
}

const reservedParams = new Set(['select', 'order', 'limit', 'offset', 'on_conflict', 'columns'])

const asText = (value: unknown): string => {
  if (value === null || value === undefined) return 'null'
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return JSON.stringify(value)
}

const matchesFilters = (url: URL) => {
  const filters = [...url.searchParams.entries()].filter(([key]) => !reservedParams.has(key))

  return (row: Row) =>
    filters.every(([column, filter]) => {
      const dot = filter.indexOf('.')
      const operator = filter.slice(0, dot)
      const expected = filter.slice(dot + 1)
      const actual = asText(row[column])

      switch (operator) {
        case 'eq':
          return actual === expected
        case 'neq':
          return actual !== expected
        case 'in':
          return expected
            .replace(/^\(|\)$/g, '')
            .split(',')
            .includes(actual)
        case 'is':
          return actual === expected
        default:
          return false
      }
    })
}

const applySelect = (rows: Row[], url: URL): Row[] => {
  const select = url.searchParams.get('select')
  if (!select || select.includes('*') || select.includes('(')) return rows

  const columns = select.split(',').map((column) => column.trim())
  return rows.map((row) => Object.fromEntries(columns.map((column) => [column, row[column]])))
}

const applyOrderAndLimit = (rows: Row[], url: URL): Row[] => {
  const order = url.searchParams.get('order')
  let result = [...rows]

  if (order) {
    const [column = '', direction = 'asc'] = order.split('.')
    const sign = direction === 'desc' ? -1 : 1
    result.sort(
      (a, b) => asText(a[column]).localeCompare(asText(b[column]), 'en', { numeric: true }) * sign,
    )
  }

  const offset = Number(url.searchParams.get('offset') ?? 0)
  const limit = url.searchParams.get('limit')
  result = result.slice(offset, limit === null ? undefined : offset + Number(limit))
  return result
}

const wantsSingleObject = (request: Request) =>
  request.headers.get('Accept')?.includes('application/vnd.pgrst.object+json') ?? false

const wantsRepresentation = (request: Request) =>
  request.headers.get('Prefer')?.includes('return=representation') ?? false

const rowsResponse = (request: Request, rows: Row[], status: number) => {
  if (wantsSingleObject(request)) {
    return rows.length === 1
      ? HttpResponse.json(rows[0] as JsonBodyType, { status })
      : HttpResponse.json(
          {
            code: 'PGRST116',
            details: `The result contains ${String(rows.length)} rows`,
            hint: null,
            message: 'JSON object requested, multiple (or no) rows returned',
          },
          { status: 406 },
        )
  }
  return HttpResponse.json(rows as JsonBodyType, { status })
}

const writeResponse = (request: Request, rows: Row[], status: number) =>
  wantsRepresentation(request)
    ? rowsResponse(request, rows, status)
    : new HttpResponse(null, { status: status === 201 ? 201 : 204 })

const tableName = (params: Record<string, string | readonly string[] | undefined>) =>
  String(params.table)

const restHandlers = [
  http.post(`${restUrl}/rpc/:fn`, ({ params }) =>
    HttpResponse.json(
      {
        code: 'PGRST202',
        details: null,
        hint: 'Mock it in the test with server.use()',
        message: `Could not find the function public.${String(params.fn)}`,
      },
      { status: 404 },
    ),
  ),

  http.get(`${restUrl}/:table`, ({ request, params }) => {
    const url = new URL(request.url)
    const rows = supabaseDb.all(tableName(params)).filter(matchesFilters(url))
    return rowsResponse(request, applySelect(applyOrderAndLimit(rows, url), url), 200)
  }),

  http.post(`${restUrl}/:table`, async ({ request, params }) => {
    const body: unknown = await request.json()
    const input = (Array.isArray(body) ? body : [body]) as Row[]
    const inserted = input.map((row) => ({ id: crypto.randomUUID(), ...row }))
    supabaseDb.seed(tableName(params), inserted)
    return writeResponse(request, inserted, 201)
  }),

  http.patch(`${restUrl}/:table`, async ({ request, params }) => {
    const table = tableName(params)
    const changes = await readJson(request)
    const matches = matchesFilters(new URL(request.url))
    const updated: Row[] = []
    const rows = supabaseDb.all(table).map((row) => {
      if (!matches(row)) return row
      const next = { ...row, ...changes }
      updated.push(next)
      return next
    })
    tables.set(table, rows)
    return writeResponse(request, updated, 200)
  }),

  http.delete(`${restUrl}/:table`, ({ request, params }) => {
    const table = tableName(params)
    const matches = matchesFilters(new URL(request.url))
    const all = supabaseDb.all(table)
    tables.set(
      table,
      all.filter((row) => !matches(row)),
    )
    return writeResponse(request, all.filter(matches), 200)
  }),
]

export const supabaseHandlers = [...authHandlers, ...restHandlers]
