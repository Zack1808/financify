import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import type { Category, CategoryKind } from '../../lib/database.types'

import { CategoryDialog } from '../categories/CategoryDialog'

import { categoryName, sortByName } from '../categories/categoryName'

import { useCategories } from '../data/categories'

const KINDS: CategoryKind[] = ['expense', 'income']

export const CategoryPage = () => {
  const { t, i18n } = useTranslation()
  const locale = i18n.resolvedLanguage ?? 'en'

  const { data, isPending, isError, refetch } = useCategories()

  const [editing, setEditing] = useState<Category | 'new' | null>(null)

  return (
    <>
      <Link to="/settings" className="text-sm font-medium text-brand-700 hover:underline">
        ‹ {t('categories.back')}
      </Link>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="mt-2 text-2xl font-bold">{t('categories.title')}</h1>
        <button
          type="button"
          onClick={() => setEditing('new')}
          className="rounded-xl bg-brand-700 px-4 py-2 font-semibold text-white shadow-sm hover:bg-brand-800"
        >
          + {t('categories.add')}
        </button>
      </div>

      {isPending ? (
        <p className="mt-6 text-slate-500">{t('common.loading')}</p>
      ) : isError ? (
        <div role="alert" className="mt-6 rounded-2xl bg-red-50 p-4 text-sm text-red-900">
          <p>{t('categories.loadError')}</p>
          <button
            type="button"
            onClick={() => void refetch}
            className="mt-2 font-semibold underline"
          >
            {t('common.retry')}
          </button>
        </div>
      ) : (
        KINDS.map((kind) => (
          <section key={kind} className="mt-6">
            <h2 className="mb-2 text-sm font-medium text-slate-500">{t(`categories.${kind}`)}</h2>
            <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200">
              {sortByName(
                data.filter((c) => c.kind === kind),
                t,
                locale,
              ).map((category) => (
                <CategoryRow key={category.id} category={category} onSelect={setEditing} />
              ))}
            </ul>
          </section>
        ))
      )}

      {editing && (
        <CategoryDialog
          category={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  )
}

const CategoryRow = ({
  category,
  onSelect,
}: {
  category: Category
  onSelect: (category: Category) => void
}) => {
  const { t } = useTranslation()

  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <button
        type="button"
        onClick={() => onSelect(category)}
        className="flex w-full itmes-center gap-3 px-4 py-3 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600"
      >
        <span className="min-w-0 flex-1 truncate font-medium">{categoryName(category, t)}</span>
        {category.bucket && (
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {t(`categories.buckets.${category.bucket}`)}
          </span>
        )}
      </button>
    </li>
  )
}
