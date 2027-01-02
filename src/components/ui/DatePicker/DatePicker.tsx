import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'

import { cn } from '@/lib/cn'
import {
  dateInputFormat,
  formatDate,
  formatDateInput,
  parseDateInput,
  type DatePart,
  type IsoDate,
  type WeekStart,
} from '@/lib/dates'

import { iconButtonStyles } from '../Button/buttonStyles'
import { Calendar } from '../Calendar/Calendar'
import { Field } from '../Field/Field'
import { inputStyles } from '../Input/inputStyles'
import { Popover } from '../Popover/Popover'

export interface DatePickerProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'min' | 'max'
> {
  value: IsoDate | null
  onChange: (value: IsoDate | null) => void
  locale: string
  min?: IsoDate
  max?: IsoDate
  isDateDisabled?: (date: IsoDate) => boolean
  weekStartsOn?: WeekStart
  partLetters?: Record<DatePart, string>
  calendarLabel?: string
  previousMonthLabel?: string
  nextMonthLabel?: string
  today?: IsoDate
}

const DEFAULT_LETTERS: Record<DatePart, string> = { day: 'DD', month: 'MM', year: 'YYYY' }

const formatPattern = (locale: string, letters: Record<DatePart, string>) => {
  const { order, separator } = dateInputFormat(locale)
  return order.map((part) => letters[part]).join(separator)
}

const CalendarIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-4"
  >
    <rect x="2" y="3" width="12" height="11" rx="1" />
    <path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3" />
  </svg>
)

const FOCUSABLE = 'button:not([disabled]):not([tabindex="-1"]), [tabindex="0"]'

export const DatePicker = ({
  value,
  onChange,
  locale,
  min,
  max,
  isDateDisabled,
  weekStartsOn,
  partLetters = DEFAULT_LETTERS,
  calendarLabel = 'Choose date',
  previousMonthLabel,
  nextMonthLabel,
  today,
  id,
  className,
  disabled,
  onBlur,
  'aria-describedby': describedBy,
  ref,
  ...props
}: DatePickerProps) => {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const formatId = `${inputId}-format`
  const dialogId = `${inputId}-dialog`

  const [anchor, setAnchor] = useState<HTMLDivElement | null>(null)
  const [open, setOpen] = useState(false)

  const inputRef = useRef<HTMLInputElement | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  const readValue = (text: string): IsoDate | null => {
    const parsed = parseDateInput(text, locale)
    if (parsed === null) return null
    if ((min && parsed < min) || (max && parsed > max) || isDateDisabled?.(parsed)) return null
    return parsed
  }

  const toText = (date: IsoDate | null) => (date === null ? '' : formatDateInput(date, locale))

  const [text, setText] = useState(() => toText(value))
  const [shownValue, setShownValue] = useState(value)

  if (value !== shownValue) {
    setShownValue(value)
    if (value !== readValue(text)) setText(toText(value))
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value
    const nextValue = readValue(next)
    setText(next)
    setShownValue(nextValue)
    if (nextValue !== value) onChange(nextValue)
  }

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    const parsed = readValue(text)
    if (parsed !== null) setText(toText(parsed))
    onBlur?.(event)
  }

  const close = (focus: 'button' | 'input') => {
    setOpen(false)
    requestAnimationFrame(() => {
      ;(focus === 'button' ? buttonRef.current : inputRef.current)?.focus()
    })
  }

  const handleDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.defaultPrevented) return
    if (event.key === 'Escape') {
      event.preventDefault()
      close('button')
      return
    }
    if (event.key !== 'Tab') return
    const focusable = [...event.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE)]
    const first = focusable[0]
    const last = focusable[focusable.length - 1]

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last?.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first?.focus()
    }
  }

  const pattern = formatPattern(locale, partLetters)
  const buttonLabel = value
    ? `${calendarLabel}, ${formatDate(value, locale, 'full')}`
    : calendarLabel

  return (
    <div ref={setAnchor} className={cn('relative', className)}>
      <input
        {...props}
        ref={(node) => {
          inputRef.current = node
          if (typeof ref === 'function') ref(node)
          else if (ref) ref.current = node
        }}
        id={inputId}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={pattern}
        disabled={disabled}
        value={text}
        onChange={handleChange}
        onBlur={handleBlur}
        aria-describedby={[describedBy, formatId].filter(Boolean).join(' ')}
        className={inputStyles('numeric h-10 pr-11')}
      />
      <span id={formatId} hidden>
        {pattern}
      </span>
      <button
        type="button"
        ref={buttonRef}
        aria-label={buttonLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        disabled={disabled}
        onClick={() => {
          setOpen(!open)
        }}
        className={cn(
          iconButtonStyles({ variant: 'ghost', size: 'sm' }),
          'absolute top-1 right-1 text-ink-muted',
        )}
      >
        <CalendarIcon />
      </button>
      <Popover
        id={dialogId}
        role="dialog"
        aria-modal="true"
        aria-label={calendarLabel}
        open={open}
        onOpenChange={setOpen}
        anchor={anchor}
        placement="bottom-end"
        returnFocus={false}
        popupOnSmallScreens
        onKeyDown={handleDialogKeyDown}
      >
        <Calendar
          value={value}
          onSelect={(date) => {
            setText(toText(date))
            setShownValue(date)
            if (date !== value) onChange(date)
            close('input')
          }}
          locale={locale}
          min={min}
          max={max}
          isDateDisabled={isDateDisabled}
          weekStartsOn={weekStartsOn}
          previousMonthLabel={previousMonthLabel}
          nextMonthLabel={nextMonthLabel}
          today={today}
          focusOnMount
        />
      </Popover>
    </div>
  )
}

export interface DateFieldProps extends DatePickerProps {
  label: ReactNode
  help?: ReactNode
  error?: ReactNode
  optional?: boolean
  optionalText?: string
  fieldClassName?: string
}

export const DateField = ({
  label,
  help,
  error,
  optional,
  optionalText,
  fieldClassName,
  id,
  required,
  ...pickerProps
}: DateFieldProps) => (
  <Field
    label={label}
    help={help}
    error={error}
    optional={optional}
    optionalText={optionalText}
    required={required}
    id={id}
    className={fieldClassName}
  >
    {(control) => <DatePicker {...pickerProps} {...control} />}
  </Field>
)
