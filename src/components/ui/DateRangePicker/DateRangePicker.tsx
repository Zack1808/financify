import { useId, type ReactNode } from 'react'

import { cn } from '@/lib/cn'
import { todayIso, type DatePart, type DateRange, type IsoDate } from '@/lib/dates'

import { buttonStyles } from '../Button/buttonStyles'
import { DateField } from '../DatePicker/DatePicker'
import {
  defaultDateRangePresets,
  type DateRangePreset,
  type PartialDateRange,
} from './dateRangePresets'
import { FieldError, HelpText } from '../Field/Field'

export interface DateRangePickerProps {
  label: ReactNode
  value: PartialDateRange
  onChange: (value: PartialDateRange) => void
  locale: string
  presets?: readonly DateRangePreset[]
  startLabel?: ReactNode
  endLabel?: ReactNode
  orderErrorText?: string
  presetsLabel?: string
  help?: ReactNode
  error?: ReactNode
  min?: IsoDate
  max?: IsoDate
  partLetters?: Record<DatePart, string>
  calendarLabel?: string
  previousMonthLabel?: string
  nextMonthLabel?: string
  disabled?: boolean
  today?: IsoDate
  className?: string
}

const sameRange = (a: PartialDateRange, b: DateRange) => a.start === b.start && a.end === b.end

export const DateRangePicker = ({
  label,
  value,
  onChange,
  locale,
  presets = defaultDateRangePresets,
  startLabel = 'From',
  endLabel = 'To',
  orderErrorText = 'The end date is before the start date',
  presetsLabel = 'Quick ranges',
  help,
  error,
  min,
  max,
  partLetters,
  calendarLabel,
  previousMonthLabel,
  nextMonthLabel,
  disabled = false,
  today = todayIso(),
  className,
}: DateRangePickerProps) => {
  const baseId = useId()
  const helpId = `${baseId}-help`
  const errorId = `${baseId}-error`

  const outOfOrder = value.start !== null && value.end !== null && value.end < value.start
  const message = error ?? (outOfOrder ? orderErrorText : undefined)
  const hasHelp = help !== null && help !== undefined && help !== ''
  const hasError = message !== undefined && message !== ''
  const describedBy = [hasHelp && helpId, hasError && errorId].filter(Boolean).join(' ')

  const shared = {
    locale,
    min,
    max,
    partLetters,
    calendarLabel,
    previousMonthLabel,
    nextMonthLabel,
    today,
    disabled,
  }

  return (
    <fieldset
      className={cn('flex min-w-0 flex-col gap-3', className)}
      aria-describedby={describedBy || undefined}
      disabled={disabled}
    >
      <legend className="mb-1.5 text-sm font-medium text-ink">{label}</legend>
      {hasHelp && <HelpText id={helpId}>{help}</HelpText>}

      {presets.length > 0 && (
        <div role="group" aria-label={presetsLabel} className="flex flex-wrap gap-2">
          {presets.map((preset) => {
            const range = preset.range(today)
            return (
              <button
                key={preset.label}
                type="button"
                aria-pressed={sameRange(value, range)}
                onClick={() => {
                  onChange(range)
                }}
                className={buttonStyles({
                  variant: 'secondary',
                  size: 'sm',
                  className:
                    'aria-pressed:border-primary aria-pressed:bg-primary-soft aria-pressed:text-primary',
                })}
              >
                {preset.label}
              </button>
            )
          })}
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <DateField
          {...shared}
          label={startLabel}
          value={value.start}
          onChange={(start) => {
            onChange({ ...value, start })
          }}
          aria-invalid={hasError || undefined}
        />
        <DateField
          {...shared}
          label={endLabel}
          value={value.end}
          onChange={(end) => {
            onChange({ ...value, end })
          }}
          aria-invalid={hasError || undefined}
        />
      </div>
      {hasError && <FieldError id={errorId}>{message}</FieldError>}
    </fieldset>
  )
}
