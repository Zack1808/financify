import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

import type { Category } from '../../lib/database.types'

import {
  CategoryNameTakenError,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from '../data/categories'

import {
  BUCKETS,
  categoryFormSchema,
  toChanges,
  toFormValues,
  toNewCategory,
  type CategoryFormValues,
} from './categoryForm'

type Props = {
  category: Category | null
  onClose: () => void
}

export const CategoryDialog = ({ category, onClose }: Props) => {
  const { t } = useTranslation()

  const dialogRef = useRef<HTMLDialogElement>(null)

  const create = useCreateCategory()
  const update = useUpdateCategory()
  const remove = useDeleteCategory()
  const saving = create.isPending || update.isPending

  const [confirmingDelete, setConfirmingDelete] = useState<boolean>(false)

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: category ? toFormValues(category, t) : { name: '', kind: 'expense', bucket: '' },
  })

  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  const kind = watch('kind')

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (category) await update.mutateAsync(toChanges(category, values, t))
      else await create.mutateAsync(toNewCategory(values))
      onClose()
    } catch (error) {
      setError('root', {
        message: error instanceof CategoryNameTakenError ? 'nameTaken' : 'saveError',
      })
    }
  })

  const onDelete = async () => {
    if (!category) return
    if (!confirmingDelete) {
      setConfirmingDelete(true)
      return
    }
    try {
      await remove.mutateAsync(category.id)
      onClose()
    } catch {
      setConfirmingDelete(false)
    }
  }

  const rootError = errors.root?.message
  const label = 'block text-sm font-medium'
  const field =
    'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus:border-brand-600 focus:ring-2 focus:ring-brand-100 focus:outline-none aria-invalid:border-red-500'

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="category-dialog-title"
      className="m-0 mt-auto w-full max-w-none rounded-2xl bg-white p-0 shadow-xl backdrop:bg-slate-900/40 sm:m-auto sm:max-w-md sm:rounded-2xl"
    >
      <form onSubmit={(e) => void onSubmit(e)} noValidate className="space-y-4 p-5">
        <div className="flex items-center justify-between">
          <h2 id="category-dialog-title" className="text-lg font-semibold">
            {category ? t('categories.form.editTitle') : t('categories.form.addTitle')}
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

        {!category && (
          <fieldset>
            <legend className={label}>{t('categories.form.type')}</legend>
            <div className="mt-1 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
              {(['expense', 'income'] as const).map((value) => (
                <label
                  key={value}
                  className="cursor-pointer rounded-lg py-2 text-center text-sm font-medium text-slate-600 has-checked:bg-white has-checked:text-slate-900 has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:oultine-brand-600"
                >
                  <input type="radio" value={value} {...register('kind')} className="sr-only" />
                  {t(`categories.${value}`)}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <label className={label}>
          {t('categories.form.name')}
          <input
            autoComplete="off"
            maxLength={50}
            aria-invalid={Boolean(errors.name || rootError === 'nameTaken')}
            {...register('name')}
            className={field}
          />
          {errors.name?.message && (
            <span className="mt-1 block text-sm text-red-700">
              {t(`categories.form.errors.${errors.name.message}`)}
            </span>
          )}
        </label>

        {kind === 'expense' && (
          <label className={label}>
            {t('categories.form.bucket')}
            <select {...register('bucket')} className={field}>
              <option value="">{t('categories.form.noBucket')}</option>
              {BUCKETS.map((bucket) => (
                <option key={bucket} value={bucket}>
                  {t(`categories.buckets.${bucket}`)}
                </option>
              ))}
            </select>
            <span className="mt-1 block text-sm font-normal text-slate-500">
              {t('categories.form.bucketHint')}
            </span>
          </label>
        )}

        {rootError && (
          <p role="alert" className="text-sm text-red-700">
            {rootError === 'nameTaken'
              ? t('categories.form.errors.nameTaken')
              : t('categories.form.saveError')}
          </p>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="flex-1 rounded-xl border border-slate-300 py-2.5 font-semibold hover:bg-slate-50"
          >
            {t('common.close')}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 rounded-xl bg-brand-700 py-2.5 font-semibold text-white hover:bg-brand-800 disabled:opacity-60"
          >
            {t('common.save')}
          </button>
        </div>

        {category && (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => void onDelete()}
              onBlur={() => setConfirmingDelete(false)}
              disabled={saving}
              className={`w-full rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60 ${
                confirmingDelete ? 'bg-red-600 text-white' : 'text-red-700 hover:bg-red-50'
              }`}
            >
              {confirmingDelete ? t('categories.form.confirmDelete') : t('categories.form.delete')}
            </button>
            {confirmingDelete && (
              <p className="text-center text-sm text-slate-600">
                {t('categories.form.deleteHint')}
              </p>
            )}
            {remove.isError && (
              <p role="alert" className="text-center text-sm text-red-700">
                {t('categories.form.deleteError')}
              </p>
            )}
          </div>
        )}
      </form>
    </dialog>
  )
}
