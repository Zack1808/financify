import type { TFunction } from 'i18next'
import { z } from 'zod'

import type { Bucket, Category } from '../../lib/database.types'

import type { CategoryChanges, NewCategory } from '../data/categories'

import { categoryName } from './categoryName'

export const BUCKETS: Bucket[] = ['needs', 'wants', 'savings', 'debt']

export const categoryFormSchema = z.object({
  name: z.string().trim().min(1, 'nameRequired').max(50, 'nameTooLong'),
  kind: z.enum(['expense', 'income']),
  bucket: z.enum(['', 'needs', 'wants', 'savings', 'debt']),
})

export type CategoryFormValues = z.infer<typeof categoryFormSchema>

export const toFormValues = (category: Category, t: TFunction): CategoryFormValues => {
  return { name: categoryName(category, t), kind: category.kind, bucket: category.bucket ?? '' }
}

export const toNewCategory = (values: CategoryFormValues): NewCategory => {
  return {
    name: values.name.trim(),
    kind: values.kind,
    bucket: values.kind === 'expense' && values.bucket ? values.bucket : null,
  }
}

export const toChanges = (
  category: Category,
  values: CategoryFormValues,
  t: TFunction,
): CategoryChanges => {
  const name = values.name.trim()
  return {
    id: category.id,
    name: name === categoryName(category, t) ? undefined : name,
    bucket: category.kind === 'expense' && values.bucket ? values.bucket : null,
  }
}
