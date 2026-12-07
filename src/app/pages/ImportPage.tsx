import { useMemo, useState, type ChangeEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { detectDelimiter, parseCsv } from '../../lib/csv'
import { monthOf } from '../../lib/dates'
import { formatMoney } from '../../lib/money'
import { useImportTransactions, useSavedMovements } from '../data/transactions'
import { ColumnMapping } from '../import/ColumnMapping'
import { dateRange, splitDuplicates } from '../import/duplicate'
import { applyMapping, guessMapping, readFileText, type Mapping } from '../import/mapping'

type Loaded = { fileName: string; rows: string[][] }

const PREVIEW_ROWS = 5

function shortDate(date: string, locale: string) {
  const [y, m, d] = date.split('-').map(Number)
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(Date.UTC(y, m - 1, d))
}

export function ImportPage() {
  const { t, i18n } = useTranslation()
  const locale = i18n.resolvedLanguage ?? 'en'

  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [mapping, setMapping] = useState<Mapping | null>(null)
  const [fileError, setFileError] = useState(false)

  const [done, setDone] = useState<{ count: number; month: string } | null>(null)
  const importTransactions = useImportTransactions()

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setFileError(false)
    setDone(null)
    importTransactions.reset()
    try {
      const text = await readFileText(file)
      const rows = parseCsv(text, detectDelimiter(text))
      if (rows.length < 2 || rows[0].length < 2) throw new Error('Not a CSV table')
      setLoaded({ fileName: file.name, rows })
      setMapping(guessMapping(rows))
    } catch {
      setLoaded(null)
      setMapping(null)
      setFileError(true)
    }
  }

  const result = useMemo(
    () => (loaded && mapping ? applyMapping(loaded.rows, mapping) : null),
    [loaded, mapping],
  )

  const range = useMemo(() => (result ? dateRange(result.parsed) : null), [result])
  const saved = useSavedMovements(done ? null : range)
  const split = useMemo(
    () => (result && saved.data ? splitDuplicates(result.parsed, saved.data) : null),
    [result, saved.data],
  )

  async function onImport() {
    if (!split?.fresh.length) return
    try {
      await importTransactions.mutateAsync(
        split.fresh.map((row) => ({
          occurred_on: row.occurred_on,
          amount_cents: row.amount_cents,
          note: row.note,
          category_id: null,
        })),
      )
      const latest = split.fresh
        .map((r) => r.occurred_on)
        .sort()
        .at(-1)!
      setDone({ count: split.fresh.length, month: monthOf(latest) })
    } catch {
      // The error is shown next to the button; the preview stays so the user can retry.
    }
  }

  const resetFile = () => {
    setLoaded(null)
    setMapping(null)
    setDone(null)
  }

  return (
    <>
      <Link to="/transactions" className="text-sm font-medium text-brand-700 hover:underline">
        ‹ {t('import.back')}
      </Link>
      <h1 className="mt-2 text-2xl font-bold">{t('import.title')}</h1>
      <p className="mt-2 text-slate-600">{t('import.intro')}</p>

      {done ? (
        <div role="status" className="mt-6 rounded-2xl bg-emerald-50 p-6 text-center">
          <p className="text-lg font-semibold text-emerald-900">
            {t('import.done', { count: done.count })}
          </p>
          <p className="mt-1 text-sm text-emerald-900">{t('import.categoryHint')}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link
              to={`/transactions?month=${done.month}`}
              className="rounded-xl bg-brand-700 px-4 py-2 font-semibold text-white hover:bg-brand-800"
            >
              {t('import.viewTransactions')}
            </Link>
            <button
              type="button"
              onClick={resetFile}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 font-semibold hover:bg-slate-50"
            >
              {t('import.another')}
            </button>
          </div>
        </div>
      ) : (
        <>
          <label className="mt-6 flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-dashed border-slate-300 p-6 text-center hover:border-brand-600 hover:bg-brand-50 has-focus-visible:outline-2 has-focus-visible:outline-brand-600">
            <span className="font-semibold text-brand-700">{t('import.chooseFile')}</span>
            {loaded && <span className="text-sm text-slate-500">{loaded.fileName}</span>}
            <input
              type="file"
              accept=".csv,text/csv,text/plain"
              onChange={(e) => void onFile(e)}
              className="sr-only"
            />
          </label>

          {fileError && (
            <p role="alert" className="mt-3 rounded-2xl bg-red-50 p-4 text-sm text-red-900">
              {t('import.fileError')}
            </p>
          )}

          {loaded && mapping && result && (
            <>
              <ColumnMapping
                header={loaded.rows[0]}
                firstRow={loaded.rows[mapping.hasHeader ? 1 : 0] ?? []}
                mapping={mapping}
                onChange={setMapping}
              />

              <section className="mt-8">
                <h2 className="text-lg font-semibold">{t('import.previewTitle')}</h2>
                <p className="mt-1 text-sm text-slate-600" aria-live="polite">
                  {t('import.readable', { count: result.parsed.length })}
                </p>
                {result.errors.length > 0 && (
                  <p className="mt-1 text-sm text-amber-800">
                    {t('import.unreadable', {
                      lines: result.errors
                        .slice(0, 10)
                        .map((e) => e.line)
                        .join(', '),
                    })}
                  </p>
                )}
                <ul className="mt-3 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200">
                  {result.parsed.slice(0, PREVIEW_ROWS).map((row) => (
                    <li key={row.line} className="flex items-center gap-3 px-4 py-3">
                      <span className="w-20 shrink-0 text-sm text-slate-500 tabular-nums">
                        {shortDate(row.occurred_on, locale)}
                      </span>
                      <span className="min-w-0 flex-1 truncate">{row.note}</span>
                      <span
                        className={`font-semibold tabular-nums ${
                          row.amount_cents > 0 ? 'text-emerald-700' : 'text-slate-900'
                        }`}
                      >
                        {row.amount_cents > 0 && '+'}
                        {formatMoney(row.amount_cents, 'EUR', locale)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 space-y-2">
                  {saved.isPending ? (
                    <p className="text-sm text-slate-500">{t('import.checking')}</p>
                  ) : saved.isError ? (
                    <p role="alert" className="text-sm text-red-700">
                      {t('transactions.loadError')}
                    </p>
                  ) : split && split.fresh.length === 0 ? (
                    <p className="text-sm text-slate-600">{t('import.nothingNew')}</p>
                  ) : split ? (
                    <>
                      {split.duplicates.length > 0 && (
                        <p className="text-sm text-slate-600">
                          {t('import.duplicates', { count: split.duplicates.length })}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => void onImport()}
                        disabled={importTransactions.isPending}
                        className="w-full rounded-xl bg-brand-700 py-3 font-semibold text-white shadow-sm hover:bg-brand-800 disabled:opacity-60"
                      >
                        {t('import.confirm', { count: split.fresh.length })}
                      </button>
                      {importTransactions.isError && (
                        <p role="alert" className="text-sm text-red-700">
                          {t('import.saveError')}
                        </p>
                      )}
                    </>
                  ) : null}
                </div>
              </section>
            </>
          )}
        </>
      )}
    </>
  )
}
