import { http, HttpResponse } from 'msw'
import { describe, it, expect } from 'vitest'

import { server } from '@/test/msw/server'

import { supabase } from './client'

import { anyOf, containsPattern, escapedLike, quoteFilterValue, startsWithPattern } from './filters'

describe('escapeLike', () => {
  it('escapes the LIKE wildcards and the escape character', () => {
    expect(escapedLike('50%_off\\now')).toBe('50\\%\\_off\\\\now')
  })

  it('leaves ordinary text alone', () => {
    expect(escapedLike('Groceries, Zagreb (Konzum)')).toBe('Groceries, Zagreb (Konzum)')
  })
})

describe('containsPattern and startsWithPattern', () => {
  it('wraps the escaped text in wildcards', () => {
    expect(containsPattern('100%')).toBe('%100\\%%')
    expect(startsWithPattern('a_b')).toBe('a\\_b%')
  })
})

describe('quoteFilterValues', () => {
  it('quotes the value so separators lose their meaning', () => {
    expect(quoteFilterValue('a,b.c(d)')).toBe('"a,b.c(d)"')
  })

  it('escapes quotes and backslashes inside the value', () => {
    expect(quoteFilterValue('say "hi" \\o/')).toBe('"say \\"hi\\" \\\\o/"')
  })

  it('accepts numbers and booleans', () => {
    expect(quoteFilterValue(42)).toBe('"42"')
    expect(quoteFilterValue(false)).toBe('"false"')
  })
})

describe('anyOf', () => {
  it('joins quoted conditions with commas', () => {
    expect(
      anyOf([
        { column: 'display_name', operator: 'ilike', value: containsPattern('ana') },
        { column: 'currency', operator: 'eq', value: 'EUR' },
      ]),
    ).toBe('display_name.ilike."%ana%",currency.eq."EUR"')
  })

  it('keeps an injection attempt inside one value', () => {
    const search = 'x",id.neq.0,display_name.eq."y'
    expect(anyOf([{ column: 'display_name', operator: 'eq', value: search }])).toBe(
      'display_name.eq."x\\",id.neq.0,display_name.eq.\\"y"',
    )
  })

  it('writes is conditions without qoutes', () => {
    expect(anyOf([{ column: 'archived_at', operator: 'is', value: null }])).toBe(
      'archived_at.is.null',
    )
  })

  it.each([
    ['a column with punctuation', { column: 'name,id', operator: 'eq', value: 'x' }],
    ['an unknown operator', { column: 'name', operator: 'in', value: 'x' }],
    ['is with a string', { column: 'name', operator: 'is', value: 'x' }],
    ['null without is', { column: 'name', operator: 'eq', value: null }],
  ] as const)('rejects %s', (_name, condition) => {
    expect(() => anyOf([condition as Parameters<typeof anyOf>[0][number]])).toThrow()
  })

  it('needs at leaset one condition', () => {
    expect(() => anyOf([])).toThrow()
  })

  it('reaches PostgREST as a single or filter', async () => {
    let sent: string | null = null
    server.use(
      http.get('*/rest/v1/profiles', ({ request }) => {
        sent = new URL(request.url).searchParams.get('or')
        return HttpResponse.json([])
      }),
    )

    await supabase
      .from('profiles')
      .select('id')
      .or(anyOf([{ column: 'display_name', operator: 'ilike', value: containsPattern('a,b') }]))

    expect(sent).toBe('(display_name.ilike."%a,b%")')
  })
})
