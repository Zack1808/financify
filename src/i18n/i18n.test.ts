import { describe, expect, it } from 'vitest'
import de from './locales/de.json'
import en from './locales/en.json'
import hr from './locales/hr.json'

const keys = (obj: object, prefix = ''): string[] =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' ? keys(v, `${prefix}${k}`) : [`${prefix}${k}`],
  )

describe('translations', () => {
  const expected = keys(en).sort()

  it.each([
    ['hr', hr],
    ['de', de],
  ])('%s has exactly the same keys as English', (_, locale) => {
    expect(keys(locale).sort()).toEqual(expected)
  })
})
