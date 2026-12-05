import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

import type { ISODate } from '../../lib/dates'

import { useCategories } from '../data/categories'
import {
  useCreateTransaction,
  useUpdateTransaction,
  useDeleteTransaction,
  type Transaction,
} from '../data/transactions'

import {
  toInput,
  toFormValues,
  type TransactionFormValues,
  transactionFormSchema,
  decimalSeparator,
} from './transactionForm'

import { categoryName, sortByName } from '../categories/categoryName'

type Props = {
  transaction: Transaction | null
  defaultDate: ISODate
  onClose: () => void
}

export const TransactionDialog = ({ transaction, defaultDate, onClose }: Props) => {
  const { t, i18n } = useTranslation()
  const locale = i18n.resolvedLanguage ?? 'en'

  const dialogRef = useRef<HTMLDialogElement>(null)

  const { data: categories = [] } = useCategories()
  const create = useCreateTransaction()
  const update = useUpdateTransaction()
  const remove = useDeleteTransaction()
  const saving = create.isPending || update.isPending
  const saveFailed = create.isError || update.isError

  const [confirmDelete, setConfirmDelete] = useState<boolean>(false)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: transaction
      ? toFormValues(transaction)
      : { kind: 'expense', amount: '', category_id: '', occurred_on: defaultDate, note: '' },
  })

  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  const kind = watch('kind')
  const categoriesOfKind = sortByName(
    (categories ?? []).filter((c) => c.kind === kind),
    t,
    locale,
  )

  const onSubmit = handleSubmit(async (values) => {
    const input = toInput(values)

    try {
      if (transaction) await update.mutateAsync({ id: transaction.id, ...input })
      else await create.mutateAsync(input)
      onClose()
    } catch {
      // the error message is shown below the form; the dialog stays open to try again
    }
  })

  const onDelete = async () => {
    if (!transaction) return
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    try {
      await remove.mutateAsync(transaction.id)
      onClose()
    } catch {
      setConfirmDelete(false)
    }
  }

  const errorText = (key?: string) => key && t(`transactions.form.errors.${key}`)
  const label = 'block text-sm font-medium'
  const field =
    'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus:border-brand-600 focus:ring-2 focus:ring-brand-100 focus:outline-none aria-invalid:border-red-500'

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="transaction-dialog-title"
      className="m-0 mt-auto w-full max-w-none rounded-t-2xl bg-white p-0 shadow-xl backdrop:bg-slate-900/40 sm:m-auto sm:max-w-md sm:rounded-2xl"
    >
      <form onSubmit={(e) => void onSubmit(e)} noValidate className="space-y-4 p-5">
        <div className="flex items-center justify-between">
          <h2 id="transaction-dialog-title" className="text-lg font-semibold">
            {transaction ? t('transactions.form.editTitle') : t('transactions.form.addTitle')}
          </h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="rounded-full px-2 py-1 text-slate-500 hover:bg-slate-100"
            aria-label={t('common.close')}
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>

        <fieldset className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
          {(['expense', 'income'] as const).map((value) => (
            <label
              key={value}
              className="cursor-pointer rounded-lg py-2 text-center text-sm font-medium text-slate-600 has-checked:bg-white has-checked:text-slate-900 has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-brand-600"
            >
              <input
                type="radio"
                value={value}
                {...register('kind', {
                  onChange: () => setValue('category_id', ''),
                })}
                className="sr-only"
              />
              {t(`transactions.form.${value}`)}
            </label>
          ))}
        </fieldset>

        <label className={label}>
          {t('transactions.form.amount')}
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3 mt-0.5 -translate-y-1/2 text-slate-500">
              €
            </span>
            <input
              inputMode="decimal"
              autoComplete="off"
              placeholder={`0${decimalSeparator(locale)}00`}
              aria-invalid={Boolean(errors.amount)}
              {...register('amount')}
              className={`${field} pl-7 text-lg tabular-nums`}
            />
          </div>
          {errors.amount && (
            <span className="mt-1 block text-sm text-red-700">
              {errorText(errors.amount.message)}
            </span>
          )}
        </label>

        <label className={label}>
          {t('transactions.form.category')}
          {categories ? (
            <select {...register('category_id')} className={field}>
              <option value="">{t('transactions.uncategorized')}</option>
              {categoriesOfKind.map((c) => (
                <option key={c.id} value={c.id}>
                  {categoryName(c, t)}
                </option>
              ))}
            </select>
          ) : (
            <select {...register('category_id')} className={field}>
              <option value="">{t('common.loading')}</option>
            </select>
          )}
        </label>

        <label className={label}>
          {t('transactions.form.date')}
          <input
            type="date"
            aria-invalid={Boolean(errors.occurred_on)}
            {...register('occurred_on')}
            className={field}
          />
          {errors.occurred_on && (
            <span className="mt-1 block text-sm text-red-700">
              {errorText(errors.occurred_on.message)}
            </span>
          )}
        </label>

        <label className={label}>
          {t('transactions.form.note')}
          <input
            placeholder={t('transactions.form.notePlaceholder')}
            maxLength={200}
            aria-invalid={Boolean(errors.note)}
            {...register('note')}
            className={field}
          />
          {errors.note && (
            <span className="mt-1 block text-sm text-red-700">
              {errorText(errors.note.message)}
            </span>
          )}
        </label>

        {remove.isError && (
          <p role="alert" className="text-sm text-red-700">
            {t('transactions.form.deleteError')}
          </p>
        )}

        {saveFailed && (
          <p role="alert" className="text-sm text-red-700">
            {t('transactions.form.saveError')}
          </p>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="flex-1 rounded-xl border border-slate-300 py-2.5 font-semibold hover:bg-slate-50"
          >
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 rounded-xl bg-brand-700 py-2.5 font-semibold text-white hover:bg-brand-800 disabled:opacity-60"
          >
            {t('common.save')}
          </button>
        </div>

        {transaction && (
          <button
            type="button"
            onClick={() => void onDelete()}
            onBlur={() => setConfirmDelete(false)}
            disabled={saving}
            className={`w-full rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60 ${
              confirmDelete ? 'bg-red-600 text-white' : 'text-red-700 hover:bg-red-50'
            }`}
          >
            {confirmDelete ? t('transactions.form.confirmDelete') : t('transactions.form.delete')}
          </button>
        )}
      </form>
    </dialog>
  )
}
