import { useTranslation } from 'react-i18next'

import type { Mapping } from './mapping'

type Props = {
  header: string[]
  mapping: Mapping
  onChange: (mapping: Mapping) => void
}

export const ColumnMapping = ({ header, mapping, onChange }: Props) => {
  const { t } = useTranslation()
  const set = (changes: Partial<Mapping>) => onChange({ ...mapping, ...changes })

  const columnLabel = (i: number) =>
    mapping.hasHeader && header[i]?.trim()
      ? header[i]
      : `${t('import.column', { n: i + 1 })}: ${header[i] ?? ''}`.slice(0, 40)

  const field =
    'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus:border-brand-600 focus:ring-2 focus:ring-brand-100 focus:outline-none'
  const label = 'block text-sm font-medium'

  const columnSelect = (
    key: 'date' | 'amount' | 'moneyOut' | 'moneyIn' | 'note',
    optional = false,
  ) => (
    <label className={label}>
      {t(`import.${key}`)}
      <select
        value={mapping[key]}
        onChange={(e) => set({ [key]: Number(e.target.value) })}
        className={field}
      >
        {optional && <option value={-1}>{t('import.none')}</option>}
        {header.map((_, i) => (
          <option value={i} key={i}>
            {columnLabel(i)}
          </option>
        ))}
      </select>
    </label>
  )

  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold">{t('import.columnsTitle')}</h2>
      <p className="mt-1 text-sm text-slate-600">{t('import.columnsHint')}</p>

      <div className="mt-4 grid gap-4 rounded-2xl border border-slate-200 p-4 sm:grid-cols-2">
        <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2">
          <input
            type="checkbox"
            checked={mapping.hasHeader}
            onChange={(e) => set({ hasHeader: e.target.checked })}
            className="size-4 accent-brand-700"
          />
        </label>

        {columnSelect('date')}

        <label className={label}>
          {t('import.dateFormat')}
          <select
            value={mapping.dateFormat}
            onChange={(e) => set({ dateFormat: e.target.value as Mapping['dateFormat'] })}
            className={field}
          >
            {(['DMY', 'MDY', 'YMD'] as const).map((f) => (
              <option value={f} key={f}>
                {t(`import.formats.${f}`)}
              </option>
            ))}
          </select>
        </label>

        <fieldset className="sm:col-span-2">
          <legend className={label}>{t('import.amountMode')}</legend>
          <div className="mt-1 grid gap-1 rounded-xl bg-slate-100 p-1 sm:grid-cols-2">
            {(['single', 'split'] as const).map((mode) => (
              <label
                key={mode}
                className="cursor-pointer rounded-lg px-3 py-2 text-sm font-medium text-slate-600 has-checked:bg-white has-checked:text-slate-900 has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-brand-600"
              >
                <input
                  type="radio"
                  name="amountMode"
                  checked={mapping.amountMode === mode}
                  onChange={() =>
                    set({
                      amountMode: mode,
                      ...(mode === 'split' && mapping.moneyOut < 0
                        ? {
                            moneyOut: mapping.amount,
                            moneyIn: Math.min(mapping.amount + 1, header.length - 1),
                          }
                        : {}),
                      ...(mode === 'single' && mapping.amount < 0
                        ? { amount: Math.max(mapping.moneyOut, 0) }
                        : {}),
                    })
                  }
                  className="sr-only"
                />
                {t(`import.${mode}`)}
              </label>
            ))}
          </div>
        </fieldset>

        {mapping.amountMode === 'single' ? (
          columnSelect('amount')
        ) : (
          <>
            {columnSelect('moneyOut')}
            {columnSelect('moneyIn')}
          </>
        )}

        <label className={label}>
          {t('import.decimal')}
          <select
            value={mapping.decimal}
            onChange={(e) => set({ decimal: e.target.value as Mapping['decimal'] })}
            className={field}
          >
            <option value=",">1.234,56</option>
            <option value=".">1,234.56</option>
          </select>
        </label>

        {columnSelect('note')}
      </div>
    </section>
  )
}
