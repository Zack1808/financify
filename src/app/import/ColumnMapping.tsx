import { useTranslation } from 'react-i18next'
import { parseCsvAmount, parseDate } from '../../lib/csv'
import { formatMoney } from '../../lib/money'
import type { Mapping } from './mapping'

type Props = {
  header: string[]
  firstRow: string[]
  mapping: Mapping
  onChange: (mapping: Mapping) => void
}

type ColumnKey = 'date' | 'amount' | 'moneyOut' | 'moneyIn' | 'note'

const longDate = (date: string, locale: string) => {
  const [y, m, d] = date.split('-').map(Number)
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(Date.UTC(y, m - 1, d))
}

export const ColumnMapping = ({ header, firstRow, mapping, onChange }: Props) => {
  const { t, i18n } = useTranslation()
  const locale = i18n.resolvedLanguage ?? 'en'
  const set = (changes: Partial<Mapping>) => onChange({ ...mapping, ...changes })

  const columnName = (i: number) =>
    mapping.hasHeader && header[i]?.trim() ? header[i] : t('import.column', { n: i + 1 })

  const columnLabel = (i: number) =>
    mapping.hasHeader && header[i]?.trim()
      ? header[i]
      : `${t('import.column', { n: i + 1 })}: ${firstRow[i] ?? ''}`.slice(0, 40)

  const readAs = (key: ColumnKey, value: string): string | null => {
    if (key === 'date') {
      const date = parseDate(value, mapping.dateFormat)
      return date && longDate(date, locale)
    }
    if (key === 'note') return null
    const cents = parseCsvAmount(value, mapping.decimal)
    if (cents === null) return null
    const signed =
      key === 'moneyOut' ? -Math.abs(cents) : key === 'moneyIn' ? Math.abs(cents) : cents
    return formatMoney(signed, 'EUR', locale)
  }

  const field =
    'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus:border-brand-600 focus:ring-2 focus:ring-brand-100 focus:outline-none'
  const label = 'block text-sm font-medium'
  const help = 'mt-0.5 block text-xs font-normal text-slate-500'

  const example = (key: ColumnKey) => {
    const value = firstRow[mapping[key]]?.trim()
    if (!value) return null
    const reading = key === 'note' ? undefined : readAs(key, value)
    return (
      <span className="mt-1.5 block rounded-lg bg-slate-50 px-3 py-2 text-xs font-normal">
        <span className="block text-slate-600">{t('import.example', { value })}</span>
        {reading !== undefined &&
          (reading ? (
            <span className="block font-medium text-brand-700">
              {t('import.readsAs', { value: reading })}
            </span>
          ) : (
            <span className="block font-medium text-amber-700">{t('import.fieldUnreadable')}</span>
          ))}
      </span>
    )
  }

  const columnSelect = (key: ColumnKey, optional = false) => (
    <label className={label}>
      {t(`import.${key}`)}
      <span className={help}>{t(`import.${key}Help`)}</span>
      <select
        value={mapping[key]}
        onChange={(e) => set({ [key]: Number(e.target.value) })}
        className={field}
      >
        {optional && <option value={-1}>{t('import.none')}</option>}
        {header.map((_, i) => (
          <option key={i} value={i}>
            {columnLabel(i)}
          </option>
        ))}
      </select>
      {example(key)}
    </label>
  )

  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold">{t('import.columnsTitle')}</h2>
      <p className="mt-1 text-sm text-slate-600">{t('import.columnsHint')}</p>

      <div className="mt-4">
        <h3 className="text-sm font-medium">{t('import.fileRowTitle')}</h3>
        <div className="mt-1 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                {header.map((_, i) => (
                  <th key={i} scope="col" className="px-3 py-2 font-medium whitespace-nowrap">
                    {columnName(i)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {header.map((_, i) => (
                  <td key={i} className="px-3 py-2 whitespace-nowrap">
                    {firstRow[i]}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-4 grid gap-5 rounded-2xl border border-slate-200 p-4 sm:grid-cols-2">
        <label className="flex items-start gap-2 text-sm font-medium sm:col-span-2">
          <input
            type="checkbox"
            checked={mapping.hasHeader}
            onChange={(e) => set({ hasHeader: e.target.checked })}
            className="mt-0.5 size-4 accent-brand-700"
          />
          <span>
            {t('import.hasHeader')}
            <span className={help}>{t('import.hasHeaderHelp')}</span>
          </span>
        </label>

        {columnSelect('date')}

        <label className={label}>
          {t('import.dateFormat')}
          <span className={help}>{t('import.dateFormatHelp')}</span>
          <select
            value={mapping.dateFormat}
            onChange={(e) => set({ dateFormat: e.target.value as Mapping['dateFormat'] })}
            className={field}
          >
            {(['DMY', 'MDY', 'YMD'] as const).map((f) => (
              <option key={f} value={f}>
                {t(`import.formats.${f}`)}
              </option>
            ))}
          </select>
        </label>

        <fieldset className="sm:col-span-2">
          <legend className={label}>
            {t('import.amountMode')}
            <span className={help}>{t('import.amountModeHelp')}</span>
          </legend>
          <div className="mt-1 grid gap-1 rounded-xl bg-slate-100 p-1 sm:grid-cols-2">
            {(['single', 'split'] as const).map((mode) => (
              <label
                key={mode}
                className="cursor-pointer rounded-lg px-3 py-2 text-center text-sm font-medium text-slate-600 has-checked:bg-white has-checked:text-slate-900 has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-brand-600"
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
          <span className={help}>{t('import.decimalHelp')}</span>
          <select
            value={mapping.decimal}
            onChange={(e) => set({ decimal: e.target.value as Mapping['decimal'] })}
            className={field}
          >
            <option value=",">1.234,56</option>
            <option value=".">1,234.56</option>
          </select>
        </label>

        {columnSelect('note', true)}
      </div>
    </section>
  )
}
