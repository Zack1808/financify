import {
  addDays,
  addMonths,
  addYears,
  endOfMonth,
  endOfWeek,
  endOfYear,
  getMonth,
  getYear,
  isSameMonth,
  max as latest,
  min as earliest,
  setMonth,
  setYear,
  startOfMonth,
  startOfWeek,
  startOfYear,
} from 'date-fns'
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import {
  firstDayOfWeek,
  formatDate,
  formatMonth,
  fromIsoDate,
  monthNames,
  toIsoDate,
  todayIso,
  weekdayNames,
  type IsoDate,
  type WeekStart,
} from '@/lib/dates'
import { iconButtonStyles } from '../Button/buttonStyles'

export interface CalendarProps {
  value: IsoDate | null
  onSelect: (date: IsoDate) => void
  locale: string
  weekStartsOn?: WeekStart
  min?: IsoDate
  max?: IsoDate
  isDateDisabled?: (date: IsoDate) => boolean
  focusOnMount?: boolean
  today?: IsoDate
  previousMonthLabel?: string
  nextMonthLabel?: string
  chooseMonthLabel?: string
  chooseYearLabel?: string
  previousYearLabel?: string
  nextYearLabel?: string
  previousYearsLabel?: string
  nextYearsLabel?: string
  className?: string
}

type View = 'days' | 'months' | 'years'

const YEARS_PER_PAGE = 12
const PICKER_COLUMNS = 3

const yearPageStart = (year: number) =>
  year - (((year % YEARS_PER_PAGE) + YEARS_PER_PAGE) % YEARS_PER_PAGE)

const ChevronLeft = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-4"
  >
    <path d="m10 4-4 4 4 4" />
  </svg>
)

const ChevronDown = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-3.5 text-ink-muted"
  >
    <path d="m4 6 4 4 4-4" />
  </svg>
)

const ChevronRight = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-4"
  >
    <path d="m6 4 4 4-4 4" />
  </svg>
)

const clamp = (date: Date, min?: IsoDate, max?: IsoDate): Date => {
  let result = date
  if (min) result = latest([result, fromIsoDate(min)])
  if (max) result = earliest([result, fromIsoDate(max)])
  return result
}

const monthWeeks = (month: Date, weekStartsOn: WeekStart): (Date | null)[][] => {
  const first = startOfWeek(startOfMonth(month), { weekStartsOn })
  const last = endOfWeek(endOfMonth(month), { weekStartsOn })
  const weeks: (Date | null)[][] = []
  for (let day = first; day <= last; day = addDays(day, 7)) {
    weeks.push(
      Array.from({ length: 7 }, (_, offset) => {
        const date = addDays(day, offset)
        return isSameMonth(date, month) ? date : null
      }),
    )
  }
  return weeks
}

export const Calendar = ({
  value,
  onSelect,
  locale,
  weekStartsOn: weekStartsOnProp,
  min,
  max,
  isDateDisabled,
  focusOnMount = false,
  today = todayIso(),
  previousMonthLabel = 'Previous month',
  nextMonthLabel = 'Next month',
  chooseMonthLabel = 'choose month',
  chooseYearLabel = 'choose year',
  previousYearLabel = 'Previous year',
  nextYearLabel = 'Next year',
  previousYearsLabel = 'Earlier years',
  nextYearsLabel = 'Later years',
  className,
}: CalendarProps) => {
  const headingId = useId()
  const weekStartsOn = weekStartsOnProp ?? firstDayOfWeek(locale)
  const [focused, setFocused] = useState<Date>(() => clamp(fromIsoDate(value ?? today), min, max))
  const [view, setView] = useState<View>('days')
  const rootRef = useRef<HTMLDivElement>(null)
  const moveFocus = useRef(focusOnMount)

  const [shownValue, setShownValue] = useState(value)
  if (value !== shownValue) {
    setShownValue(value)
    if (value) setFocused(fromIsoDate(value))
  }

  const focusedIso = toIsoDate(focused)
  useEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    rootRef.current?.querySelector<HTMLButtonElement>('[data-active="true"]')?.focus()
  }, [focusedIso, view])

  const isDisabled = (iso: IsoDate) =>
    (min !== undefined && iso < min) ||
    (max !== undefined && iso > max) ||
    isDateDisabled?.(iso) === true

  const outOfRange = (start: Date, end: Date) =>
    (min !== undefined && toIsoDate(end) < min) || (max !== undefined && toIsoDate(start) > max)

  const goTo = (date: Date, nextView: View = view) => {
    moveFocus.current = true
    setFocused(clamp(date, min, max))
    setView(nextView)
  }

  const handleDayKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      Home: () => startOfWeek(focused, { weekStartsOn }),
      End: () => endOfWeek(focused, { weekStartsOn }),
      PageUp: () => (event.shiftKey ? addYears(focused, -1) : addMonths(focused, -1)),
      PageDown: () => (event.shiftKey ? addYears(focused, 1) : addMonths(focused, 1)),
    }
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    goTo(move())
  }

  const backToDays = (event: KeyboardEvent<HTMLButtonElement>): boolean => {
    if (view === 'days' || event.key !== 'Escape') return false
    event.preventDefault()
    event.stopPropagation()
    goTo(focused, 'days')
    return true
  }

  const handlePickerKeyDown = (event: KeyboardEvent<HTMLButtonElement>, unit: 'month' | 'year') => {
    const add = unit === 'month' ? addMonths : addYears
    const steps: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -PICKER_COLUMNS,
      ArrowDown: PICKER_COLUMNS,
    }
    if (backToDays(event)) return
    const step = steps[event.key]
    if (step === undefined) return
    event.preventDefault()
    goTo(add(focused, step))
  }

  const month = startOfMonth(focused)
  const year = getYear(focused)
  const monthLabels = monthNames(locale)
  const liveText =
    view === 'days'
      ? formatMonth(focusedIso, locale)
      : view === 'months'
        ? String(year)
        : `${String(yearPageStart(year))}–${String(yearPageStart(year) + YEARS_PER_PAGE - 1)}`

  const navButton = (label: string, disabled: boolean, onClick: () => void, icon: ReactNode) => (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      onKeyDown={backToDays}
      className={iconButtonStyles({ variant: 'ghost', size: 'sm' })}
    >
      {icon}
    </button>
  )

  const headerButton = (text: string, srText: string, nextView: View) => (
    <button
      type="button"
      onClick={() => {
        goTo(focused, nextView)
      }}
      onKeyDown={backToDays}
      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xs px-2 text-sm font-medium text-ink hover:bg-surface-sunken focus-visible:focus-ring"
    >
      {text}
      <span className="sr-only">, {srText}</span>
      <ChevronDown />
    </button>
  )

  return (
    <div ref={rootRef} className={cn('flex w-max flex-col gap-2 p-3', className)}>
      <div id={headingId} aria-live="polite" className="sr-only">
        {liveText}
      </div>

      {view === 'days' && (
        <>
          <div className="flex items-center justify-between gap-1">
            {navButton(
              previousMonthLabel,
              min !== undefined && toIsoDate(addDays(month, -1)) < min,
              () => {
                setFocused(clamp(addMonths(focused, -1), min, max))
              },
              <ChevronLeft />,
            )}
            <div className="flex items-center">
              {headerButton(monthLabels[getMonth(focused)] ?? '', chooseMonthLabel, 'months')}
              {headerButton(String(year), chooseYearLabel, 'years')}
            </div>
            {navButton(
              nextMonthLabel,
              max !== undefined && toIsoDate(addMonths(month, 1)) > max,
              () => {
                setFocused(clamp(addMonths(focused, 1), min, max))
              },
              <ChevronRight />,
            )}
          </div>
          <DayGrid
            labelledBy={headingId}
            month={month}
            weekStartsOn={weekStartsOn}
            locale={locale}
            focusedIso={focusedIso}
            value={value}
            today={today}
            isDisabled={isDisabled}
            onKeyDown={handleDayKeyDown}
            onChoose={(day, disabled) => {
              setFocused(day)
              if (!disabled) onSelect(toIsoDate(day))
            }}
          />
        </>
      )}

      {view === 'months' && (
        <>
          <div className="flex items-center justify-between gap-1">
            {navButton(
              previousYearLabel,
              min !== undefined && toIsoDate(endOfYear(addYears(focused, -1))) < min,
              () => {
                setFocused(clamp(addYears(focused, -1), min, max))
              },
              <ChevronLeft />,
            )}
            {headerButton(String(year), chooseYearLabel, 'years')}
            {navButton(
              nextYearLabel,
              max !== undefined && toIsoDate(startOfYear(addYears(focused, 1))) > max,
              () => {
                setFocused(clamp(addYears(focused, 1), min, max))
              },
              <ChevronRight />,
            )}
          </div>
          <div role="group" aria-labelledby={headingId} className="grid w-70 grid-cols-3 gap-1">
            {monthLabels.map((name, index) => {
              const start = setMonth(startOfMonth(focused), index)
              return (
                <PickerButton
                  key={name}
                  label={name}
                  active={index === getMonth(focused)}
                  disabled={outOfRange(start, endOfMonth(start))}
                  onChoose={() => {
                    goTo(setMonth(focused, index), 'days')
                  }}
                  onKeyDown={(event) => {
                    handlePickerKeyDown(event, 'month')
                  }}
                />
              )
            })}
          </div>
        </>
      )}

      {view === 'years' && (
        <>
          <div className="flex items-center justify-between gap-1">
            {navButton(
              previousYearsLabel,
              min !== undefined && String(yearPageStart(year) - 1) < min.slice(0, 4),
              () => {
                setFocused(clamp(addYears(focused, -YEARS_PER_PAGE), min, max))
              },
              <ChevronLeft />,
            )}
            <span aria-hidden="true" className="text-sm font-medium text-ink">
              {liveText}
            </span>
            {navButton(
              nextYearsLabel,
              max !== undefined && String(yearPageStart(year) + YEARS_PER_PAGE) > max.slice(0, 4),
              () => {
                setFocused(clamp(addYears(focused, YEARS_PER_PAGE), min, max))
              },
              <ChevronRight />,
            )}
          </div>
          <div role="group" aria-labelledby={headingId} className="grid w-70 grid-cols-3 gap-1">
            {Array.from({ length: YEARS_PER_PAGE }, (_, offset) => {
              const pageYear = yearPageStart(year) + offset
              const start = setYear(startOfYear(focused), pageYear)
              return (
                <PickerButton
                  key={pageYear}
                  label={String(pageYear)}
                  active={pageYear === year}
                  disabled={outOfRange(start, endOfYear(start))}
                  onChoose={() => {
                    goTo(setYear(focused, pageYear), 'months')
                  }}
                  onKeyDown={(event) => {
                    handlePickerKeyDown(event, 'year')
                  }}
                />
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

interface PickerButtonProps {
  label: string
  active: boolean
  disabled: boolean
  onChoose: () => void
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void
}

const PickerButton = ({ label, active, disabled, onChoose, onKeyDown }: PickerButtonProps) => (
  <button
    type="button"
    tabIndex={active ? 0 : -1}
    data-active={active || undefined}
    aria-pressed={active}
    disabled={disabled}
    onClick={onChoose}
    onKeyDown={onKeyDown}
    className={cn(
      'h-10 cursor-pointer rounded-xs px-2 text-sm text-ink capitalize hover:bg-surface-sunken focus:focus-ring',
      active && 'bg-primary text-on-primary hover:bg-primary-hover',
      'disabled:cursor-not-allowed disabled:text-ink-muted disabled:hover:bg-transparent',
    )}
  >
    {label}
  </button>
)

interface DayGridProps {
  labelledBy: string
  month: Date
  weekStartsOn: WeekStart
  locale: string
  focusedIso: IsoDate
  value: IsoDate | null
  today: IsoDate
  isDisabled: (iso: IsoDate) => boolean
  onKeyDown: (event: KeyboardEvent<HTMLTableElement>) => void
  onChoose: (day: Date, disabled: boolean) => void
}

const DayGrid = ({
  labelledBy,
  month,
  weekStartsOn,
  locale,
  focusedIso,
  value,
  today,
  isDisabled,
  onKeyDown,
  onChoose,
}: DayGridProps) => {
  const shortNames = weekdayNames(locale, weekStartsOn, 'short')
  const longNames = weekdayNames(locale, weekStartsOn, 'long')
  return (
    <table
      // eslint-disable-next-line jsx-a11y-x/no-noninteractive-element-to-interactive-role
      role="grid"
      aria-labelledby={labelledBy}
      onKeyDown={onKeyDown}
      className="border-collapse"
    >
      <thead>
        <tr>
          {shortNames.map((name, index) => (
            <th
              key={name}
              scope="col"
              abbr={longNames[index]}
              className="size-10 text-center text-xs font-medium text-ink-muted"
            >
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {monthWeeks(month, weekStartsOn).map((week) => (
          <tr key={toIsoDate(week.find((day) => day !== null) ?? month)}>
            {week.map((day, index) => {
              if (!day) return <td key={`empty-${String(index)}`} />
              const iso = toIsoDate(day)
              const selected = iso === value
              const disabled = isDisabled(iso)
              return (
                <td key={iso} aria-selected={selected} className="p-0 text-center">
                  <button
                    type="button"
                    data-date={iso}
                    data-active={iso === focusedIso || undefined}
                    tabIndex={iso === focusedIso ? 0 : -1}
                    aria-label={formatDate(iso, locale, 'full')}
                    aria-current={iso === today ? 'date' : undefined}
                    aria-disabled={disabled || undefined}
                    onClick={() => {
                      onChoose(day, disabled)
                    }}
                    className={cn(
                      'numeric inline-flex size-10 cursor-pointer items-center justify-center rounded-xs text-sm text-ink',
                      'hover:bg-surface-sunken focus:focus-ring',
                      iso === today && 'font-semibold text-primary',
                      selected && 'bg-primary text-on-primary hover:bg-primary-hover',
                      disabled &&
                        'cursor-not-allowed text-ink-muted line-through hover:bg-transparent',
                    )}
                  >
                    {day.getDate()}
                  </button>
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
