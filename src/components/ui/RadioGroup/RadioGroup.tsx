import { useId, type ReactNode } from 'react'

import { cn } from '@/lib/cn'

import { FieldError, HelpText } from '../Field/Field'

export interface RadioOption<T extends string = string> {
  value: T
  label: ReactNode
  help?: ReactNode
  disabled?: boolean
}

export interface RadioGroupProps<T extends string = string> {
  label: ReactNode
  options: readonly RadioOption<T>[]
  value: T | null
  onChange: (value: T) => void
  name?: string
  help?: ReactNode
  error?: ReactNode
  required?: boolean
  disabled?: boolean
  orientation?: 'vertical' | 'horizontal'
  className?: string
  onBlur?: () => void
}

export const RadioGroup = <T extends string = string>({
  label,
  options,
  value,
  onChange,
  name,
  help,
  error,
  required = false,
  disabled = false,
  orientation = 'vertical',
  className,
  onBlur,
}: RadioGroupProps<T>) => {
  const baseId = useId()
  const groupName = name ?? baseId
  const helpId = `${baseId}-help`
  const errorId = `${baseId}-error`
  const hasHelp = help !== undefined && help !== null && help !== ''
  const hasError = error !== undefined && error !== null && error !== '' && error !== false
  const describedBy = [hasHelp && helpId, hasError && errorId].filter(Boolean).join(' ')

  return (
    <fieldset
      className={cn('flex min-w-0 flex-col gap-2', className)}
      aria-describedby={describedBy || undefined}
      disabled={disabled}
    >
      <legend className="mb-1.5 text-sm font-medium text-ink">{label}</legend>
      {hasHelp && <HelpText id={helpId}>{help}</HelpText>}
      <div
        className={cn(
          'flex gap-x-6 gap-y-2',
          orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap',
        )}
      >
        {options.map((option, index) => {
          const optionId = `${baseId}-${String(index)}`
          const optionHelpId = `${optionId}-help`
          return (
            <div key={option.value} className="flex items-start gap-3">
              <input
                type="radio"
                id={optionId}
                name={groupName}
                value={option.value}
                checked={value === option.value}
                onChange={() => {
                  onChange(option.value)
                }}
                onBlur={onBlur}
                disabled={option.disabled}
                required={required}
                data-invalid={hasError || undefined}
                aria-describedby={option.help ? optionHelpId : undefined}
                className={cn(
                  'mt-0.5 size-5 shrink-0 cursor-pointer appearance-none rounded-full border border-control bg-surface transition-[border] duration-150',
                  'checked:border-[6px] checked:border-primary',
                  'focus-visible:focus-ring data-invalid:border-danger data-invalid:checked:border-primary',
                  'disabled:cursor-not-allowed disabled:opacity-50',
                )}
              />
              <div className="flex flex-col gap-0.5">
                <label
                  htmlFor={optionId}
                  className={cn(
                    'cursor-pointer text-sm text-ink',
                    (disabled || option.disabled) && 'cursor-not-allowed text-ink-muted',
                  )}
                >
                  {option.label}
                </label>
                {option.help && <HelpText id={optionHelpId}>{option.help}</HelpText>}
              </div>
            </div>
          )
        })}
      </div>
      {hasError && <FieldError id={errorId}>{error}</FieldError>}
    </fieldset>
  )
}
