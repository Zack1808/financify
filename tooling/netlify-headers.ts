import { parse } from 'smol-toml'

interface HeaderRule {
  for: string
  values: Record<string, string>
}

const isHeaderRule = (value: unknown): value is HeaderRule => {
  if (typeof value !== 'object' || value === null) return false
  const rule = value as Record<string, unknown>
  return (
    typeof rule.for === 'string' &&
    typeof rule.values === 'object' &&
    rule.values !== null &&
    Object.values(rule.values).every((header) => typeof header === 'string')
  )
}

export const siteWideHeaders = (netlifyToml: string): Record<string, string> => {
  const config = parse(netlifyToml)
  const rules: unknown[] = Array.isArray(config.headers) ? config.headers : []
  const headers: Record<string, string> = {}
  for (const rule of rules) {
    if (isHeaderRule(rule) && rule.for === '/*') Object.assign(headers, rule.values)
  }
  return headers
}

export const parseCsp = (policy: string): Map<string, string[]> =>
  new Map(
    policy
      .split(';')
      .map((directive) => directive.trim().split(/\s+/))
      .filter(([name]) => name !== undefined && name !== '')
      .map(([name = '', ...sources]) => [name, sources]),
  )
