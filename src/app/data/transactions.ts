import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import type { Category, TransactionRow } from '../../lib/database.types'
import { monthRange, type ISODate, type Month } from '../../lib/dates'
import type { Cents } from '../../lib/money'
import { requireSupabase } from '../../lib/supabase'

export type Transaction = TransactionRow & {
  category: Pick<Category, 'id' | 'name' | 'kind' | 'system_key'> | null
}

export type TransactionInput = {
  amount_cents: Cents
  category_id: string | null
  occurred_on: ISODate
  note: string | null
}

export const transactionKeys = {
  all: ['transactions'] as const,
  month: (month: Month) => ['transactions', month] as const,
}

const SELECT = '*, category:categories(id, name, kind, system_key)'

export const useTransactions = (month: Month) => {
  return useQuery({
    queryKey: transactionKeys.month(month),
    queryFn: async (): Promise<Transaction[]> => {
      const { from, to } = monthRange(month)
      const { data, error } = await requireSupabase()
        .from('transactions')
        .select(SELECT)
        .gte('occurred_on', from)
        .lt('occurred_on', to)
        .order('occurred_on', { ascending: false })
        .order('created_at', { ascending: false })

      if (error) throw error
      return data
    },
  })
}

const useInvalidteTransactions = () => {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: transactionKeys.all })
}

export const useCreateTransaction = () => {
  const invalidate = useInvalidteTransactions()
  return useMutation({
    mutationFn: async (input: TransactionInput) => {
      const { error } = await requireSupabase().from('transactions').insert(input)
      if (error) throw error
    },
    onSuccess: invalidate,
  })
}

export const useUpdateTransaction = () => {
  const invalidate = useInvalidteTransactions()
  return useMutation({
    mutationFn: async ({ id, ...input }: TransactionInput & { id: string }) => {
      const { error } = await requireSupabase().from('transactions').update(input).eq('id', id)
      if (error) throw error
    },
    onSuccess: invalidate,
  })
}

export const useDeleteTransaction = () => {
  const invalidate = useInvalidteTransactions()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await requireSupabase().from('transactions').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: invalidate,
  })
}

export const useSavedMovements = (range: { from: ISODate; to: ISODate } | null) => {
  return useQuery({
    queryKey: [...transactionKeys.all, 'movements', range?.from, range?.to],
    enabled: range !== null,
    queryFn: async () => {
      const { data, error } = await requireSupabase()
        .from('transactions')
        .select('occurred_on, amount_cents')
        .gte('occurred_on', range!.from)
        .lte('occurred_on', range!.to)

      if (error) throw error
      return data
    },
  })
}

const IMPORT_BATCH = 500

export const useImportTransactions = () => {
  const invalidate = useInvalidteTransactions()
  return useMutation({
    mutationFn: async (inputs: TransactionInput[]) => {
      for (let i = 0; i < inputs.length; i += IMPORT_BATCH) {
        const { error } = await requireSupabase()
          .from('transactions')
          .insert(inputs.slice(i, i + IMPORT_BATCH))

        if (error) throw error
      }
    },
    onSuccess: invalidate,
  })
}
