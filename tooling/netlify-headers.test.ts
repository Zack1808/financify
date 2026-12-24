// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, it, expect } from 'vitest'

import { parseCsp, siteWideHeaders } from './netlify-headers.ts'

const netlifyToml = readFileSync(new URL('../netlify.toml', import.meta.url), 'utf-8')
const headers = siteWideHeaders(netlifyToml)
const csp = parseCsp(headers['Content-Security-Policy'] ?? '')

describe('siteWideHeaders', () => {
  it('returns only the headers set for every path', () => {
    const toml = `
[[headers]]
  for = "/*"
  [headers.values]
    X-Test = "everywhere"

[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "immutable"
`
    expect(siteWideHeaders(toml)).toEqual({ 'X-Test': 'everywhere' })
  })

  it('returns no headers when the file has none', () => {
    expect(siteWideHeaders('[build]\ncommand = "npm run build"')).toEqual({})
  })
})

describe('parseCsp', () => {
  it('splits directives and their sources', () => {
    expect(parseCsp("default-src 'self'; img-src 'self' data: ;")).toEqual(
      new Map([
        ['default-src', ["'self'"]],
        ['img-src', ["'self'", 'data:']],
      ]),
    )
  })
})

describe('netlify.toml security headers', () => {
  it('sets every security header', () => {
    expect(headers).toMatchObject({
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Cross-Origin-Opener-Policy': 'same-origin',
    })
  })

  it('switches off camera, microphone, location and payment', () => {
    const policy = headers['Permissions-Policy'] ?? ''
    for (const feature of ['camera', 'microphone', 'geolocation', 'payment']) {
      expect(policy).toContain(`${feature}=()`)
    }
  })

  it('forbids framing, plugins and foreign base URLs', () => {
    expect(csp.get('frame-ancestors')).toEqual(["'none'"])
    expect(csp.get('object-src')).toEqual(["'none'"])
    expect(csp.get('base-uri')).toEqual(["'self'"])
    expect(csp.get('default-src')).toEqual(["'self'"])
  })

  it('never allows inline or evaluated code', () => {
    for (const sources of csp.values()) {
      expect(sources).not.toContain("'unsafe-inline'")
      expect(sources).not.toContain("'unsafe-eval'")
      expect(sources).not.toContain('*')
    }
  })

  it('only lets scripts come from the site and the captcha', () => {
    expect(csp.get('script-src')).toEqual(["'self'", 'https://challenges.cloudflare.com'])
  })

  it('only lets the browser talk to the site and Supabase', () => {
    expect(csp.get('connect-src')).toEqual([
      "'self'",
      'https://*.supabase.co',
      'wss://*.supabase.co',
    ])
  })
})
