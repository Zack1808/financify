import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import type { Category, Bucket, CategoryKind } from '../../lib/database.types'
import { requireSupabase } from '../../lib/supabase'

import { transactionKeys } from './transactions'

export const categoryKeys = {
  all: ['categories'] as const,
}

export const useCategories = () => {
  return useQuery({
    queryKey: categoryKeys.all,
    queryFn: async (): Promise<Category[]> => {
      const { data, error } = await requireSupabase().from('categories').select('*').order('name')
      if (error) throw error
      return data
    },
    staleTime: 5 * 60_000,
  })
}

export class CategoryNameTakenError extends Error {}

const UNIQUE_VIOLATION = '23505'

const toError = (error: { code?: string; message: string }): Error => {
  return error.code === UNIQUE_VIOLATION
    ? new CategoryNameTakenError(error.message)
    : new Error(error.message)
}

const useInvalidateCategories = () => {
  const queryClient = useQueryClient()
  return () => {
    Promise.all([
      queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
      queryClient.invalidateQueries({ queryKey: transactionKeys.all }),
    ])
  }
}

export type NewCategory = { name: string; kind: CategoryKind; bucket: Bucket | null }

export const useCreateCategory = () => {
  const invalidate = useInvalidateCategories()
  return useMutation({
    mutationFn: async (input: NewCategory) => {
      const { error } = await requireSupabase().from('categories').insert(input)
      if (error) throw toError(error)
    },
    onSuccess: invalidate,
  })
}

export type CategoryChanges = { id: string; name?: string; bucket: Bucket | null }

export const useUpdateCategory = () => {
  const invalidate = useInvalidateCategories()
  return useMutation({
    mutationFn: async ({ id, name, bucket }: CategoryChanges) => {
      const changes = name === undefined ? { bucket } : { name, bucket, system_key: null }
      const { error } = await requireSupabase().from('categories').update(changes).eq('id', id)
      if (error) throw toError(error)
    },
    onSuccess: invalidate,
  })
}

export const useDeleteCategory = () => {
  const invalidate = useInvalidateCategories()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await requireSupabase().from('categories').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: invalidate,
  })
}
