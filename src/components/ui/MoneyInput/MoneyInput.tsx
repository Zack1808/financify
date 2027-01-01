import {
  useId,
  useState,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type FocusEvent,
  type ReactNode,
} from 'react'
import { cn } from '@/lib/cn'
import {
  currencySymbol,
  currencySymbolPosition,
  formatAmount,
  parseMoney,
  type MinorUnits,
} from '@/lib/money'
import { Field } from '../Field/Field'
import { inputStyles } from '../Input/inputStyles'

export interface MoneyInputProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'type'
> {
  value: MinorUnits | null
  onChange: (value: MinorUnits | null) => void
  currency: string
  locale: string
  allowNegative?: boolean
}

const toText = (value: MinorUnits | null, currency: string, locale: string): string =>
  value === null ? '' : formatAmount(value, currency, locale)

const readValue = (
  text: string,
  currency: string,
  locale: string,
  allowNegative: boolean,
): MinorUnits | null => {
  const parsed = parseMoney(text, currency, locale)
  if (parsed === null || (!allowNegative && parsed < 0)) return null
  return parsed
}

export const MoneyInput = ({
  value,
  onChange,
  currency,
  locale,
  allowNegative = false,
  className,
  onBlur,
  'aria-describedby': describedBy,
  ...props
}: MoneyInputProps) => {
  const currencyId = useId()
  const [text, setText] = useState(() => toText(value, currency, locale))
  const [shownValue, setShownValue] = useState(value)

  if (value !== shownValue) {
    setShownValue(value)
    if (value !== readValue(text, currency, locale, allowNegative)) {
      setText(toText(value, currency, locale))
    }
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value
    const nextValue = readValue(next, currency, locale, allowNegative)
    setText(next)
    setShownValue(nextValue)
    if (nextValue !== value) onChange(nextValue)
  }

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    const parsed = readValue(text, currency, locale, allowNegative)
    if (parsed !== null) setText(toText(parsed, currency, locale))
    onBlur?.(event)
  }

  const symbol = currencySymbol(currency, locale)
  const symbolFirst = currencySymbolPosition(currency, locale) === 'before'

  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-y-0 flex items-center text-ink-muted',
          symbolFirst ? 'left-3' : 'right-3',
        )}
      >
        {symbol}
      </span>
      <span id={currencyId} hidden>
        {currency}
      </span>
      <input
        {...props}
        type="text"
        inputMode={allowNegative ? 'text' : 'decimal'}
        autoComplete="off"
        value={text}
        onChange={handleChange}
        onBlur={handleBlur}
        aria-describedby={[describedBy, currencyId].filter(Boolean).join(' ')}
        className={cn(
          inputStyles('h-10 text-right numeric'),
          symbolFirst ? 'pl-8' : 'pr-10',
          symbol.length > 1 && (symbolFirst ? 'pl-12' : 'pr-14'),
          className,
        )}
      />
    </div>
  )
}

export interface MoneyFieldProps extends MoneyInputProps {
  label: ReactNode
  help?: ReactNode
  error?: ReactNode
  optional?: boolean
  optionalText?: string
  fieldClassName?: string
}

export const MoneyField = ({
  label,
  help,
  error,
  optional,
  optionalText,
  fieldClassName,
  id,
  required,
  ...inputProps
}: MoneyFieldProps) => (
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
    {(control) => <MoneyInput {...inputProps} {...control} />}
  </Field>
)
