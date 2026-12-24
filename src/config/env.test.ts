import { describe, expect, it } from 'vitest'

import { env, parseEnv } from './env'

const valid = {
  VITE_SUPABASE_URL: 'https://abcdefghijklmnop.supabase.co',
  VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_123',
}

describe('parseEnv', () => {
  it('returns the variables when they are valid', () => {
    expect(parseEnv(valid)).toEqual(valid)
  })

  it('accepts a local http Supabase URL', () => {
    const local = { ...valid, VITE_SUPABASE_URL: 'http://127.0.0.1:54321' }
    expect(parseEnv(local).VITE_SUPABASE_URL).toBe('http://127.0.0.1:54321')
  })

  it('drops variables the app does not use', () => {
    const result = parseEnv({ ...valid, NOTE: 'test', VITE_OTHER: 'x' })
    expect(Object.keys(result).sort()).toEqual([
      'VITE_SUPABASE_PUBLISHABLE_KEY',
      'VITE_SUPABASE_URL',
    ])
  })

  it('trims whitespace around the key', () => {
    const result = parseEnv({ ...valid, VITE_SUPABASE_PUBLISHABLE_KEY: '   key   ' })
    expect(result.VITE_SUPABASE_PUBLISHABLE_KEY).toBe('key')
  })

  it('fails when the URL is missing', () => {
    expect(() => parseEnv({ VITE_SUPABASE_PUBLISHABLE_KEY: 'key' })).toThrow(/VITE_SUPABASE_URL/)
  })

  it('fails when the key is missing', () => {
    expect(() => parseEnv({ VITE_SUPABASE_URL: valid.VITE_SUPABASE_URL })).toThrow(
      /VITE_SUPABASE_PUBLISHABLE_KEY: is missing/,
    )
  })

  it('fails when the key is blank', () => {
    expect(() => parseEnv({ ...valid, VITE_SUPABASE_PUBLISHABLE_KEY: '    ' })).toThrow(
      /VITE_SUPABASE_PUBLISHABLE_KEY: must not be empty/,
    )
  })

  it('lists every problem in one error and points to .env.example', () => {
    expect(() => parseEnv({})).toThrow(
      /VITE_SUPABASE_URL[\s\S]*VITE_SUPABASE_PUBLISHABLE_KEY[\s\S]*\.env\.example/,
    )
  })
})

describe('env', () => {
  it('is parsed from import.meta.env', () => {
    expect(env).toEqual({
      VITE_SUPABASE_URL: 'http://127.0.0.1:54321',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'test-publishable-key',
    })
  })
})
