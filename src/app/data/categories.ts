import { useQuery } from '@tanstack/react-query'

import type { Category } from '../../lib/database.types'
import { requireSupabase } from '../../lib/supabase'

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
