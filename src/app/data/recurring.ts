import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'

import type { Category, Frequency, RecurringRow } from '../../lib/database.types'
import { todayISO, type ISODate } from '../../lib/dates'
import type { Cents } from '../../lib/money'
import { requireSupabase } from '../../lib/supabase'

import { transactionKeys } from './transactions'

export type Recurring = RecurringRow & {
  category: Pick<Category, 'id' | 'name' | 'kind' | 'system_key'> | null
}

export type RecurringInput = {
  amount_cents: Cents
  category_id: string | null
  note: string | null
  frequency: Frequency
  starts_on: ISODate
  ends_on: ISODate | null
}

export const recurringKeys = {
  all: ['recurring'] as const,
}

export const useRecurring = () => {
  return useQuery({
    queryKey: recurringKeys.all,
    queryFn: async (): Promise<Recurring[]> => {
      const { data, error } = await requireSupabase()
        .from('recurring_transactions')
        .select('*, category:categories(id, name, kind, system_key)')
        .order('starts_on')

      if (error) throw error
      return data
    },
  })
}

const addDue = async (queryClient: ReturnType<typeof useQueryClient>) => {
  const { data: added, error } = await requireSupabase().rpc('add_due_recurring', {
    today: todayISO(),
  })
  if (error) throw error
  await queryClient.invalidateQueries({ queryKey: recurringKeys.all })
  if (added > 0) await queryClient.invalidateQueries({ queryKey: transactionKeys.all })
  return added
}

export const useAddDueRecurringOnOpen = () => {
  const queryClient = useQueryClient()
  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    addDue(queryClient).catch(() => {})
  }, [queryClient])
}

export const useCreateRecurring = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: RecurringInput) => {
      const { error } = await requireSupabase().from('recurring_transactions').insert(input)
      if (error) throw error

      await addDue(queryClient)
    },
  })
}

export const useUpdateRecurring = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...input }: RecurringInput & { id: string }) => {
      const { error } = await requireSupabase()
        .from('recurring_transactions')
        .update(input)
        .eq('id', id)

      if (error) throw error

      await addDue(queryClient)
    },
  })
}

export const useDeleteRecurring = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await requireSupabase().from('recurring_transactions').delete().eq('id', id)

      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: recurringKeys.all }),
  })
}
