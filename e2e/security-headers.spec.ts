import { expect, test } from './fixtures'

const expectedHeaders = {
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'cross-origin-opener-policy': 'same-origin',
}

const requiredCspDirectives = [
  "default-src 'self'",
  "script-src 'self' https://challenges.cloudflare.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
]

const pages = ['/', '/app/']

test.describe('security headers', () => {
  for (const path of pages) {
    test(`${path} sends every security header`, async ({ page }) => {
      const response = await page.goto(path)
      expect(response, `no response for ${path}`).not.toBeNull()
      const headers = (await response?.allHeaders()) ?? {}

      expect(headers).toMatchObject(expectedHeaders)

      const permissions = headers['permissions-policy'] ?? ''
      for (const feature of ['camera', 'microphone', 'geolocation', 'payment']) {
        expect(permissions).toContain(`${feature}=()`)
      }

      const csp = (headers['content-security-policy'] ?? '').split(';').map((part) => part.trim())
      expect(csp).toEqual(expect.arrayContaining(requiredCspDirectives))
      expect(csp.join(';')).not.toMatch(/'unsafe-inline'|'unsafe-eval'/)
    })

    test(`${path} runs without breaking the content security policy`, async ({ page }) => {
      const violations: string[] = []
      page.on('console', (message) => {
        if (message.text().includes('Content Security Policy')) violations.push(message.text())
      })

      await page.goto(path)
      await page.waitForLoadState('networkidle')

      expect(violations).toEqual([])
    })
  }
})
