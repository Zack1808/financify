import i18n from '../../i18n'
import { beforeAll, describe, expect, it } from 'vitest'

import en from '../../i18n/locales/en.json'
import hr from '../../i18n/locales/hr.json'

import { categoryName, sortByName } from './categoryName'

const t = i18n.getFixedT('hr')

beforeAll(async () => {
  await i18n.init({
    lng: 'hr',
    resources: { en: { translation: en }, hr: { translation: hr } },
  })
})

describe('categoryName', () => {
  it('translates default categories', () => {
    expect(categoryName({ name: 'Groceries', system_key: 'groceries' }, t)).toBe('Namirnice')
  })

  it('keeps the name of categories the user made', () => {
    expect(categoryName({ name: 'Cat food', system_key: null }, t)).toBe('Cat food')
  })

  it('falls back to the stored name for an unknown key', () => {
    expect(categoryName({ name: 'Pets', system_key: 'pets' }, t)).toBe('Pets')
  })

  it('sorts by the translated name', () => {
    const sorted = sortByName(
      [
        { name: 'Groceries', system_key: 'groceries' },
        { name: 'Housing', system_key: 'housing' },
        { name: 'Bills', system_key: 'bills' },
      ],
      t,
      'hr',
    )
    expect(sorted.map((c) => categoryName(c, t))).toEqual(['Bills', 'Namirnice', 'Stanovanje'])
  })
})
