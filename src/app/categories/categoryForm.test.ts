import i18n from '../../i18n'
import { beforeAll, describe, expect, it } from 'vitest'

import en from '../../i18n/locales/en.json'
import hr from '../../i18n/locales/hr.json'

import type { Category } from '../../lib/database.types'

import { categoryFormSchema, toChanges, toFormValues, toNewCategory } from './categoryForm'

const t = i18n.getFixedT('hr')

beforeAll(async () => {
  await i18n.init({ lng: 'hr', resources: { en: { transaltion: en }, hr: { translation: hr } } })
})

const groceries: Category = {
  id: 'c2',
  user_id: 'u1',
  name: 'Groceries',
  kind: 'expense',
  bucket: 'needs',
  system_key: 'groceries',
  created_at: '',
}

describe('category form', () => {
  it('starts with the translated name of a default category', () => {
    expect(toFormValues(groceries, t)).toEqual({
      name: 'Namirnice',
      kind: 'expense',
      bucket: 'needs',
    })
  })

  it('does not rename a default category when only the bucket changes', () => {
    expect(
      toChanges(groceries, { name: 'Namirnice', kind: 'expense', bucket: 'wants' }, t),
    ).toEqual({
      id: 'c2',
      name: undefined,
      bucket: 'wants',
    })
  })

  it('sends the new name when the user renames it', () => {
    expect(toChanges(groceries, { name: 'Hrana', kind: 'expense', bucket: 'needs' }, t).name).toBe(
      'Hrana',
    )
  })

  it('drops the bucket for income categories', () => {
    expect(toNewCategory({ name: 'Freelance', kind: 'income', bucket: 'needs' })).toEqual({
      name: 'Freelance',
      kind: 'income',
      bucket: null,
    })
  })

  it('requires a name', () => {
    const result = categoryFormSchema.safeParse({ name: '    ', kind: 'expense', bucket: '' })
    expect(result.error?.issues[0].message).toBe('nameRequired')
  })
})
