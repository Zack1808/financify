import type { TFunction } from 'i18next'

import type { Category } from '../../lib/database.types'

type Named = Pick<Category, 'name' | 'system_key'>

export const categoryName = (category: Named, t: TFunction): string => {
  if (!category.system_key) return category.name
  return t(`categories.defaults.${category.system_key}`, { defaultValue: category.name })
}

export const sortByName = <T extends Named>(categories: T[], t: TFunction, locale: string): T[] => {
  const collator = new Intl.Collator(locale)
  return [...categories].sort((a, b) => collator.compare(categoryName(a, t), categoryName(b, t)))
}
